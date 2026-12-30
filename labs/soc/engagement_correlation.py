#!/usr/bin/env python3
"""Correlate a manifest-driven PenTest web run with Zeek HTTP JSONL records."""
from __future__ import annotations

import argparse
import hashlib
import ipaddress
import json
import os
import re
import stat
import sys
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

MARKER = re.compile(r"CQ-RUN=([0-9a-f]{12});CQ-PROBE=(\d{2})")


class EngagementCorrelationError(ValueError):
    """Raised when evidence files or correlation scope are invalid."""


def parse_time(value: Any) -> datetime | None:
    if isinstance(value, (int, float)) and not isinstance(value, bool):
        try:
            return datetime.fromtimestamp(float(value), timezone.utc)
        except (OverflowError, OSError, ValueError):
            return None
    if not isinstance(value, str) or not value.strip():
        return None
    raw = value.strip()
    if raw.endswith("Z"):
        raw = raw[:-1] + "+00:00"
    try:
        parsed = datetime.fromisoformat(raw)
    except ValueError:
        return None
    if parsed.tzinfo is None or parsed.utcoffset() is None:
        return None
    return parsed.astimezone(timezone.utc)


def read_regular(path: Path, label: str) -> bytes:
    try:
        info = path.lstat()
    except OSError as error:
        raise EngagementCorrelationError(f"Cannot inspect {label}: {error}") from error
    if stat.S_ISLNK(info.st_mode) or not stat.S_ISREG(info.st_mode):
        raise EngagementCorrelationError(f"{label} must be a regular non-symlink file.")
    if info.st_size > 256 * 1024 * 1024:
        raise EngagementCorrelationError(f"{label} exceeds the 256 MiB limit.")
    try:
        return path.read_bytes()
    except OSError as error:
        raise EngagementCorrelationError(f"Cannot read {label}: {error}") from error


def validate_assessment(value: Any) -> tuple[str, dict[int, dict[str, Any]], set[str], int, str]:
    if not isinstance(value, dict) or value.get("schema_version") != 2 or value.get("scope") != "authorised-engagement-manifest":
        raise EngagementCorrelationError("Expected a schema_version 2 authorised-engagement web assessment.")
    for field in ("engagement_id", "authorization_reference", "target_id", "target"):
        if not isinstance(value.get(field), str) or not value[field].strip():
            raise EngagementCorrelationError(f"Assessment is missing {field}.")
    run_id = value.get("assessment_id")
    if not isinstance(run_id, str) or not re.fullmatch(r"[0-9a-f]{12}", run_id):
        raise EngagementCorrelationError("Assessment ID is malformed.")
    raw_ips = value.get("destination_ips")
    if not isinstance(raw_ips, list) or not raw_ips:
        raise EngagementCorrelationError("Assessment must contain its pinned destination_ips.")
    try:
        ips = {str(ipaddress.ip_address(item)) for item in raw_ips}
    except (TypeError, ValueError) as error:
        raise EngagementCorrelationError("Assessment contains an invalid destination IP.") from error
    port = value.get("destination_port")
    if isinstance(port, bool) or not isinstance(port, int) or not 1 <= port <= 65535:
        raise EngagementCorrelationError("Assessment destination_port is invalid.")
    probes = value.get("probes")
    if not isinstance(probes, list) or not probes or len(probes) > 90:
        raise EngagementCorrelationError("Assessment must contain 1 to 90 probe records.")
    expected = {}
    for item in probes:
        if not isinstance(item, dict):
            raise EngagementCorrelationError("Every assessment probe must be an object.")
        number = item.get("probe_number")
        if isinstance(number, bool) or not isinstance(number, int) or not 1 <= number <= 90 or number in expected:
            raise EngagementCorrelationError("Probe numbers must be unique integers between 1 and 90.")
        marker = f"CQ-RUN={run_id};CQ-PROBE={number:02d}"
        if item.get("request_marker") != marker:
            raise EngagementCorrelationError(f"Probe {number} marker does not match the assessment ID.")
        method = item.get("method")
        path = item.get("path")
        path_digest = item.get("request_target_sha256")
        timestamp = parse_time(item.get("observed_at_utc"))
        if not isinstance(method, str) or not re.fullmatch(r"GET|HEAD|OPTIONS|POST|PUT|PATCH|DELETE", method):
            raise EngagementCorrelationError(f"Probe {number} has an invalid method.")
        if not isinstance(path, str) or not path.startswith("/") or path.startswith("//"):
            raise EngagementCorrelationError(f"Probe {number} has an invalid path.")
        if not isinstance(path_digest, str) or not re.fullmatch(r"[0-9a-f]{64}", path_digest):
            raise EngagementCorrelationError(f"Probe {number} has no valid request-target SHA-256.")
        if timestamp is None:
            raise EngagementCorrelationError(f"Probe {number} has no timezone-aware timestamp.")
        expected[number] = {"method": method, "path": path, "path_sha256": path_digest, "time": timestamp,
                            "observed_at_utc": timestamp.isoformat().replace("+00:00", "Z")}
    if sorted(expected) != list(range(1, len(expected) + 1)):
        raise EngagementCorrelationError("Probe numbers must be contiguous and start at 1.")
    return run_id, expected, ips, port, value["target"]


def correlate(assessment: Any, zeek_lines: list[str], window_seconds: int = 120) -> dict[str, Any]:
    if isinstance(window_seconds, bool) or not isinstance(window_seconds, int) or not 1 <= window_seconds <= 3600:
        raise EngagementCorrelationError("Correlation window must be between 1 and 3600 seconds.")
    run_id, expected, destination_ips, destination_port, target = validate_assessment(assessment)
    matches: dict[int, list[float]] = {number: [] for number in expected}
    malformed = []
    marker_records = 0
    wrong_destination = 0
    wrong_request = 0
    untimed = 0
    unrelated = 0
    for line_number, line in enumerate(zeek_lines, 1):
        if not line.strip():
            continue
        try:
            event = json.loads(line)
        except json.JSONDecodeError:
            malformed.append(line_number)
            continue
        if not isinstance(event, dict):
            malformed.append(line_number)
            continue
        agent = event.get("user_agent") or event.get("http.user_agent")
        if not isinstance(agent, str):
            continue
        marker = MARKER.search(agent)
        if not marker or marker.group(1) != run_id:
            unrelated += 1
            continue
        marker_records += 1
        number = int(marker.group(2))
        if number not in expected:
            wrong_request += 1
            continue
        raw_destination = event.get("id.resp_h")
        try:
            destination = str(ipaddress.ip_address(str(raw_destination)))
        except ValueError:
            destination = ""
        try:
            port = int(event.get("id.resp_p"))
        except (TypeError, ValueError):
            port = None
        if destination not in destination_ips or port != destination_port:
            wrong_destination += 1
            continue
        probe = expected[number]
        method = event.get("method")
        path = event.get("uri")
        path_digest = hashlib.sha256(path.encode("utf-8")).hexdigest() if isinstance(path, str) else None
        if method != probe["method"] or path_digest != probe["path_sha256"]:
            wrong_request += 1
            continue
        observed = parse_time(event.get("ts"))
        if observed is None:
            untimed += 1
            continue
        delta = abs((observed - probe["time"]).total_seconds())
        if delta <= window_seconds:
            matches[number].append(round(delta * 1000, 2))

    probe_results = []
    missing = []
    duplicates = []
    for number, probe in sorted(expected.items()):
        count = len(matches[number])
        state = "observed" if count == 1 else "not_observed" if count == 0 else "duplicate_sensor_records"
        if count == 0:
            missing.append(number)
        if count > 1:
            duplicates.append(number)
        probe_results.append({
            "probe_number": number, "method": probe["method"], "path": probe["path"],
            "zeek_record_count": count, "time_delta_ms": sorted(matches[number]), "status": state,
        })
    failed = bool(malformed or wrong_destination or wrong_request or untimed or duplicates)
    status = "fail" if failed else "partial" if missing else "pass"
    return {
        "schema_version": 1, "status": status, "assessment_id": run_id,
        "engagement_id": assessment["engagement_id"],
        "authorization_reference": assessment["authorization_reference"],
        "target_id": assessment["target_id"], "target": target,
        "destination_ips": sorted(destination_ips), "destination_port": destination_port,
        "correlation_window_seconds": window_seconds,
        "assessment_probe_count": len(expected), "zeek_records_with_run_marker": marker_records,
        "unrelated_zeek_records": unrelated, "probes_observed": len(expected) - len(missing),
        "probes_not_observed": missing, "duplicate_probes": duplicates,
        "wrong_destination_records": wrong_destination, "wrong_request_records": wrong_request,
        "untimed_marker_records": untimed, "malformed_zeek_lines": malformed,
        "probe_results": probe_results,
        "limitations": [
            "A missing Zeek record is not proof that the request did not occur; sensor placement, loopback visibility and protocol logging affect coverage.",
            "A marker match proves sensor observation of the request metadata, not application vulnerability or impact.",
            "The report does not store raw Zeek records, source IPs, connection UIDs, user-agent values, cookies or body contents.",
        ],
    }


def write_private(path: Path, report: dict[str, Any]) -> None:
    path.parent.mkdir(parents=True, exist_ok=True, mode=0o700)
    payload = json.dumps(report, indent=2, sort_keys=True) + "\n"
    try:
        descriptor = os.open(path, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600)
    except FileExistsError as error:
        raise EngagementCorrelationError(f"Refusing to overwrite output: {path}") from error
    try:
        with os.fdopen(descriptor, "w", encoding="utf-8", newline="\n") as stream:
            stream.write(payload)
            stream.flush()
            os.fsync(stream.fileno())
    except Exception:
        path.unlink(missing_ok=True)
        raise


def run_file(assessment_path: Path, zeek_path: Path, output: Path,
             window_seconds: int = 120) -> dict[str, Any]:
    assessment_bytes = read_regular(assessment_path, "assessment report")
    zeek_bytes = read_regular(zeek_path, "Zeek export")
    if output.resolve(strict=False) in {assessment_path.resolve(), zeek_path.resolve()}:
        raise EngagementCorrelationError("Output must not overwrite either source evidence file.")
    try:
        assessment = json.loads(assessment_bytes.decode("utf-8"))
        zeek_text = zeek_bytes.decode("utf-8")
    except (UnicodeDecodeError, json.JSONDecodeError) as error:
        raise EngagementCorrelationError(f"Evidence file is not valid UTF-8 JSON: {error}") from error
    report = correlate(assessment, zeek_text.splitlines(), window_seconds)
    report["assessment_file"] = assessment_path.name
    report["assessment_sha256"] = hashlib.sha256(assessment_bytes).hexdigest()
    report["zeek_file"] = zeek_path.name
    report["zeek_sha256"] = hashlib.sha256(zeek_bytes).hexdigest()
    report["generated_at_utc"] = datetime.now(timezone.utc).isoformat().replace("+00:00", "Z")
    write_private(output, report)
    report["report_file"] = output.name
    report["report_sha256"] = hashlib.sha256(output.read_bytes()).hexdigest()
    return report


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(description="Correlate authorised Pentest web evidence with Zeek HTTP JSONL records.")
    parser.add_argument("--assessment", required=True, type=Path)
    parser.add_argument("--zeek", required=True, type=Path)
    parser.add_argument("--output", required=True, type=Path)
    parser.add_argument("--window-seconds", type=int, default=120)
    return parser


def main(argv: list[str] | None = None) -> int:
    os.umask(0o077)
    args = build_parser().parse_args(argv)
    try:
        report = run_file(args.assessment, args.zeek, args.output, args.window_seconds)
    except (OSError, EngagementCorrelationError) as error:
        print(f"ERROR: {error}", file=sys.stderr)
        return 2
    print(f"Engagement correlation: {report['status'].upper()}")
    print(f"Probes observed: {report['probes_observed']}/{report['assessment_probe_count']}")
    print(f"Report: {report['report_file']} ({report['report_sha256']})")
    return 0 if report["status"] == "pass" else 1


if __name__ == "__main__":
    raise SystemExit(main())