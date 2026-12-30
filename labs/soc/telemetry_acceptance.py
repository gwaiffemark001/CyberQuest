#!/usr/bin/env python3
"""Validate exported Wazuh, Suricata or Zeek JSONL telemetry offline.

The validator is read-only with respect to the source file and makes no network
requests. Its report contains counts, schema checks and hashes, not raw events.
It is an evidence-quality gate, not a replacement for reviewing the SIEM UI.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import os
import sys
from collections import Counter
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Any

SOURCES = ("wazuh", "suricata", "zeek-conn", "zeek-dns", "zeek-http")


class TelemetryError(ValueError):
    """Raised when a local telemetry export cannot be safely assessed."""


def value_at(event: dict[str, Any], dotted_path: str) -> Any:
    # Zeek JSON uses flat keys such as "id.orig_h"; Wazuh uses nested objects.
    if dotted_path in event:
        return event[dotted_path]
    value: Any = event
    for part in dotted_path.split("."):
        if not isinstance(value, dict) or part not in value:
            return None
        value = value[part]
    return value


def parse_timestamp(value: Any) -> datetime | None:
    if isinstance(value, (int, float)) and not isinstance(value, bool):
        try:
            return datetime.fromtimestamp(float(value), tz=timezone.utc)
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


def timestamp_field(source: str) -> str:
    return "ts" if source.startswith("zeek-") else "timestamp"


def required_fields(source: str) -> tuple[str, ...]:
    if source == "wazuh":
        return ("timestamp", "agent.name", "agent.id", "rule.id", "rule.level")
    if source == "suricata":
        return ("timestamp", "event_type")
    if source == "zeek-conn":
        return ("ts", "uid", "id.orig_h", "id.resp_h", "proto")
    if source == "zeek-dns":
        return ("ts", "uid", "id.orig_h", "id.resp_h", "query")
    if source == "zeek-http":
        return ("ts", "uid", "id.orig_h", "id.resp_h", "id.resp_p", "method", "host", "uri", "user_agent")
    raise TelemetryError(f"Unsupported source adapter: {source}")


def load_jsonl(path: Path) -> tuple[list[dict[str, Any]], list[int]]:
    records: list[dict[str, Any]] = []
    malformed_lines: list[int] = []
    try:
        stream = path.open("r", encoding="utf-8")
    except OSError as error:
        raise TelemetryError(f"Cannot open JSONL input: {error}") from error
    with stream:
        for line_number, line in enumerate(stream, start=1):
            if not line.strip():
                continue
            try:
                event = json.loads(line)
            except json.JSONDecodeError:
                malformed_lines.append(line_number)
                continue
            if not isinstance(event, dict):
                malformed_lines.append(line_number)
                continue
            records.append(event)
    return records, malformed_lines


def sha256_file(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as stream:
        for chunk in iter(lambda: stream.read(1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest()


def assess_records(
    records: list[dict[str, Any]],
    source: str,
    malformed_lines: list[int] | None = None,
    now: datetime | None = None,
    max_age_hours: float | None = None,
    expect_marker: str | None = None,
    reject_marker: str | None = None,
) -> dict[str, Any]:
    required = required_fields(source)
    reference_time = now or datetime.now(timezone.utc)
    if reference_time.tzinfo is None:
        raise TelemetryError("The assessment reference time must include a timezone.")
    reference_time = reference_time.astimezone(timezone.utc)

    missing_counts = Counter()
    event_types = Counter()
    agents = set()
    timestamps = []
    alert_count = 0
    marker_matches = 0
    forbidden_matches = 0
    complete = 0
    stale = 0
    future = 0
    for event in records:
        missing = [field for field in required if value_at(event, field) in (None, "")]
        if source == "suricata" and value_at(event, "event_type") == "alert":
            missing.extend(
                field for field in ("alert.signature", "alert.severity")
                if value_at(event, field) in (None, "")
            )
        missing_counts.update(missing)
        if not missing:
            complete += 1
        event_time = parse_timestamp(value_at(event, timestamp_field(source)))
        if event_time is not None:
            timestamps.append(event_time)
            if max_age_hours is not None:
                age = reference_time - event_time
                if age > timedelta(hours=max_age_hours):
                    stale += 1
                elif age < timedelta(minutes=-5):
                    future += 1
        if source == "wazuh":
            agents.add(str(value_at(event, "agent.name") or ""))
            if value_at(event, "rule.id") not in (None, "", "0", 0):
                alert_count += 1
        elif source == "suricata":
            event_type = str(value_at(event, "event_type") or "unknown")
            event_types[event_type] += 1
            if event_type == "alert":
                alert_count += 1
        elif source.startswith("zeek-"):
            event_types[source] += 1

        serialised = json.dumps(event, ensure_ascii=False, sort_keys=True).lower()
        if expect_marker and expect_marker.lower() in serialised:
            marker_matches += 1
        if reject_marker and reject_marker.lower() in serialised:
            forbidden_matches += 1

    valid_count = len(records)
    malformed = malformed_lines or []
    schema_incomplete = valid_count - complete
    checks = [
        {
            "name": "valid_jsonl_records",
            "status": "pass" if valid_count else "fail",
            "detail": f"{valid_count} valid object records",
        },
        {
            "name": "source_schema",
            "status": "pass" if valid_count and schema_incomplete == 0 else "fail",
            "detail": f"{complete}/{valid_count} records contain all required fields",
        },
        {
            "name": "timestamp_parse",
            "status": "pass" if valid_count and len(timestamps) == valid_count else "fail",
            "detail": f"{len(timestamps)}/{valid_count} timestamps parse with an explicit timezone or Zeek epoch",
        },
    ]
    if malformed:
        checks.append(
            {
                "name": "malformed_lines",
                "status": "fail",
                "detail": f"{len(malformed)} malformed/non-object JSONL lines",
            }
        )
    if max_age_hours is not None:
        checks.append(
            {
                "name": "freshness",
                "status": "pass" if valid_count and stale == 0 and future == 0 else "fail",
                "detail": f"{stale} stale and {future} future-dated records; maximum age {max_age_hours:g} hours",
            }
        )
    if expect_marker:
        checks.append(
            {
                "name": "positive_marker",
                "status": "pass" if marker_matches else "fail",
                "detail": f"marker found in {marker_matches} event(s)",
            }
        )
    if reject_marker:
        checks.append(
            {
                "name": "negative_control",
                "status": "pass" if forbidden_matches == 0 else "fail",
                "detail": f"forbidden marker found in {forbidden_matches} event(s)",
            }
        )
    failed = any(check["status"] == "fail" for check in checks)
    return {
        "schema_version": 1,
        "source_adapter": source,
        "status": "fail" if failed else "pass",
        "records_valid_json": valid_count,
        "records_malformed": len(malformed),
        "malformed_line_numbers": malformed,
        "records_schema_complete": complete,
        "records_schema_incomplete": schema_incomplete,
        "required_fields": list(required),
        "missing_field_counts": dict(sorted(missing_counts.items())),
        "timestamped_records": len(timestamps),
        "oldest_event_utc": min(timestamps).isoformat().replace("+00:00", "Z") if timestamps else None,
        "newest_event_utc": max(timestamps).isoformat().replace("+00:00", "Z") if timestamps else None,
        "stale_records": stale,
        "future_records": future,
        "agents_seen": sorted(agent for agent in agents if agent),
        "event_type_counts": dict(sorted(event_types.items())),
        "alert_records": alert_count,
        "positive_marker_matches": marker_matches if expect_marker else None,
        "negative_control_matches": forbidden_matches if reject_marker else None,
        "checks": checks,
        "limitations": [
            "Passing means the exported records meet this adapter's schema and requested checks; it does not prove complete endpoint coverage.",
            "A rule/alert count is not proof that the rule is correct or that all attacks would be detected.",
            "Review source logs, dashboard searches, sensor placement, clock synchronisation and false-positive/false-negative cases.",
        ],
    }


def write_report(path: Path, report: dict[str, Any]) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    temporary = path.with_name(path.name + ".tmp")
    try:
        descriptor = os.open(temporary, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600)
        with os.fdopen(descriptor, "w", encoding="utf-8") as stream:
            json.dump(report, stream, indent=2, sort_keys=True)
            stream.write("\n")
            stream.flush()
            os.fsync(stream.fileno())
        temporary.replace(path)
    except Exception:
        temporary.unlink(missing_ok=True)
        raise


def run_file_assessment(
    input_path: Path,
    output_path: Path,
    source: str,
    max_age_hours: float | None = None,
    expect_marker: str | None = None,
    reject_marker: str | None = None,
    now: datetime | None = None,
) -> dict[str, Any]:
    source_path = input_path.resolve(strict=True)
    destination = output_path.resolve(strict=False)
    if not source_path.is_file():
        raise TelemetryError("Input must be a regular file.")
    if source_path == destination:
        raise TelemetryError("Output must not overwrite the source evidence.")
    if max_age_hours is not None and max_age_hours <= 0:
        raise TelemetryError("--max-age-hours must be greater than zero.")
    records, malformed = load_jsonl(source_path)
    report = assess_records(
        records,
        source,
        malformed,
        now=now,
        max_age_hours=max_age_hours,
        expect_marker=expect_marker,
        reject_marker=reject_marker,
    )
    report["input_file"] = source_path.name
    report["input_sha256"] = sha256_file(source_path)
    report["generated_at_utc"] = datetime.now(timezone.utc).isoformat().replace("+00:00", "Z")
    write_report(destination, report)
    report["report_file"] = destination.name
    report["report_sha256"] = sha256_file(destination)
    return report


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        description="Offline schema, freshness and marker checks for exported SOC JSONL telemetry."
    )
    parser.add_argument("--source", required=True, choices=SOURCES)
    parser.add_argument("--input", required=True, type=Path, help="Local JSON Lines export")
    parser.add_argument("--output", required=True, type=Path, help="New JSON acceptance report")
    parser.add_argument("--max-age-hours", type=float, help="Optional maximum age for event timestamps")
    parser.add_argument("--expect-marker", help="Optional positive-control marker that must appear")
    parser.add_argument("--reject-marker", help="Optional negative-control marker that must not appear")
    return parser


def main(argv: list[str] | None = None) -> int:
    os.umask(0o077)
    args = build_parser().parse_args(argv)
    try:
        report = run_file_assessment(
            args.input,
            args.output,
            args.source,
            args.max_age_hours,
            args.expect_marker,
            args.reject_marker,
        )
    except (OSError, TelemetryError) as error:
        print(f"ERROR: {error}", file=sys.stderr)
        return 2
    print(f"Acceptance status: {report['status'].upper()}")
    print(f"Valid records: {report['records_valid_json']}")
    print(f"Schema complete: {report['records_schema_complete']}/{report['records_valid_json']}")
    print(f"Alerts: {report['alert_records']}")
    print(f"Input SHA-256: {report['input_sha256']}")
    print(f"Report: {report['report_file']}")
    print(f"Report SHA-256: {report['report_sha256']}")
    return 0 if report["status"] == "pass" else 1


if __name__ == "__main__":
    raise SystemExit(main())
