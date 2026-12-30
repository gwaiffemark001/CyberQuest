#!/usr/bin/env python3
"""Check recent Zeek and Suricata JSON exports for one CyberQuest HTTP marker."""
from __future__ import annotations

import argparse
import hashlib
import json
import os
import re
import stat
import sys
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Any

DEFAULT_MARKER = "CQ-SOC-LIVE-MARKER"
MAX_INPUT_BYTES = 512 * 1024 * 1024
MAX_WINDOW_SECONDS = 86400
FUTURE_TOLERANCE_SECONDS = 30


class SensorAcceptanceError(ValueError):
    """Raised when sensor evidence is invalid or cannot be safely read."""


def parse_event_time(value: Any) -> datetime | None:
    if isinstance(value, (int, float)) and not isinstance(value, bool):
        try:
            return datetime.fromtimestamp(float(value), timezone.utc)
        except (OverflowError, OSError, ValueError):
            return None
    if not isinstance(value, str) or not value.strip():
        return None
    text = value.strip()
    if text.endswith("Z"):
        text = text[:-1] + "+00:00"
    try:
        result = datetime.fromisoformat(text)
    except ValueError:
        return None
    if result.tzinfo is None or result.utcoffset() is None:
        return None
    return result.astimezone(timezone.utc)


def secure_input(path: Path) -> Path:
    try:
        info = path.lstat()
    except OSError as error:
        raise SensorAcceptanceError(f"Cannot inspect input {path}: {error}") from error
    if stat.S_ISLNK(info.st_mode) or not stat.S_ISREG(info.st_mode):
        raise SensorAcceptanceError(f"Input must be a regular non-symlink file: {path}")
    if info.st_size > MAX_INPUT_BYTES:
        raise SensorAcceptanceError(f"Input exceeds the 512 MiB limit: {path}")
    return path.resolve(strict=True)


def sha256_file(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as stream:
        for chunk in iter(lambda: stream.read(1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest()


def read_jsonl(path: Path) -> tuple[list[dict[str, Any]], list[int]]:
    records: list[dict[str, Any]] = []
    malformed: list[int] = []
    try:
        stream = path.open("r", encoding="utf-8")
    except OSError as error:
        raise SensorAcceptanceError(f"Cannot read JSONL {path}: {error}") from error
    with stream:
        for number, line in enumerate(stream, start=1):
            if not line.strip():
                continue
            try:
                event = json.loads(line)
            except json.JSONDecodeError:
                malformed.append(number)
                continue
            if isinstance(event, dict):
                records.append(event)
            else:
                malformed.append(number)
    return records, malformed


def _fresh_matches(events: list[dict[str, Any]], predicate, timestamp_field: str,
                   now: datetime, window_seconds: int) -> tuple[int, int, int]:
    matched = fresh = unverifiable = 0
    earliest = now - timedelta(seconds=window_seconds)
    latest = now + timedelta(seconds=FUTURE_TOLERANCE_SECONDS)
    for event in events:
        if not predicate(event):
            continue
        matched += 1
        timestamp = parse_event_time(event.get(timestamp_field))
        if timestamp is None:
            unverifiable += 1
        elif earliest <= timestamp <= latest:
            fresh += 1
    return matched, fresh, unverifiable


def assess(zeek_events: list[dict[str, Any]], suricata_events: list[dict[str, Any]],
           *, marker: str = DEFAULT_MARKER, zeek_malformed: list[int] | None = None,
           suricata_malformed: list[int] | None = None,
           window_seconds: int = 600,
           now: datetime | None = None) -> dict[str, Any]:
    if not isinstance(marker, str) or not re.fullmatch(r"[A-Za-z0-9_.:-]{8,96}", marker):
        raise SensorAcceptanceError("Marker must be 8-96 safe ASCII characters.")
    if isinstance(window_seconds, bool) or not isinstance(window_seconds, int) or not 30 <= window_seconds <= MAX_WINDOW_SECONDS:
        raise SensorAcceptanceError("window_seconds must be an integer from 30 to 86400.")
    instant = now or datetime.now(timezone.utc)
    if instant.tzinfo is None or instant.utcoffset() is None:
        raise SensorAcceptanceError("now must be timezone-aware.")
    instant = instant.astimezone(timezone.utc)
    zeek_predicate = lambda event: isinstance(event.get("user_agent"), str) and marker in event["user_agent"]
    suricata_predicate = lambda event: (
        isinstance(event.get("alert"), dict)
        and event["alert"].get("signature") == "CyberQuest SOC live sensor HTTP marker"
    )
    zeek_total, zeek_fresh, zeek_unverifiable = _fresh_matches(
        zeek_events, zeek_predicate, "ts", instant, window_seconds
    )
    suricata_total, suricata_fresh, suricata_unverifiable = _fresh_matches(
        suricata_events, suricata_predicate, "timestamp", instant, window_seconds
    )
    zeek_bad = zeek_malformed or []
    suricata_bad = suricata_malformed or []
    integrity_ok = not zeek_bad and not suricata_bad and not zeek_unverifiable and not suricata_unverifiable
    if not integrity_ok:
        status = "fail"
    elif zeek_fresh and suricata_fresh:
        status = "pass"
    elif zeek_fresh or suricata_fresh:
        status = "partial"
    else:
        status = "fail"
    return {
        "schema_version": 1,
        "status": status,
        "marker": marker,
        "generated_at_utc": instant.isoformat().replace("+00:00", "Z"),
        "freshness_window_seconds": window_seconds,
        "zeek": {
            "records_read": len(zeek_events), "marker_candidates": zeek_total,
            "fresh_marker_matches": zeek_fresh, "unverifiable_timestamps": zeek_unverifiable,
            "malformed_lines": zeek_bad,
        },
        "suricata": {
            "records_read": len(suricata_events), "marker_candidates": suricata_total,
            "fresh_marker_alerts": suricata_fresh, "unverifiable_timestamps": suricata_unverifiable,
            "malformed_lines": suricata_bad,
        },
        "checks": [
            {"name": "zeek_recent_http_marker", "status": "pass" if zeek_fresh else "fail"},
            {"name": "suricata_recent_eve_marker_alert", "status": "pass" if suricata_fresh else "fail"},
            {"name": "jsonl_and_timestamp_integrity", "status": "pass" if integrity_ok else "fail"},
        ],
        "limitations": [
            "A pass confirms only that recent supplied Zeek HTTP and Suricata EVE records contain the training marker.",
            "A stale candidate does not satisfy the live check; an old log entry cannot make a sensor deployment appear healthy.",
            "A missing marker may indicate capture-interface visibility, packet loss, parser configuration, a disabled rule, or a log-export/collection problem.",
            "The report contains counts and hashes only; inspect original restricted sensor logs for investigation details.",
        ],
    }


def write_report(path: Path, report: dict[str, Any]) -> dict[str, Any]:
    path.parent.mkdir(parents=True, exist_ok=True, mode=0o700)
    if path.parent.is_symlink() or not path.parent.is_dir():
        raise SensorAcceptanceError("Output parent must be an ordinary directory.")
    if path.exists() or path.is_symlink():
        raise SensorAcceptanceError(f"Refusing to overwrite output: {path}")
    payload = json.dumps(report, indent=2, sort_keys=True) + "\n"
    try:
        fd = os.open(path, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600)
    except OSError as error:
        raise SensorAcceptanceError(f"Cannot create evidence report: {error}") from error
    try:
        with os.fdopen(fd, "w", encoding="utf-8") as stream:
            stream.write(payload)
            stream.flush()
            os.fsync(stream.fileno())
    except Exception:
        path.unlink(missing_ok=True)
        raise
    report["report_sha256"] = sha256_file(path)
    return report


def run(zeek_path: Path, suricata_path: Path, output: Path, marker: str,
        window_seconds: int = 600, now: datetime | None = None) -> dict[str, Any]:
    zeek_path = secure_input(zeek_path)
    suricata_path = secure_input(suricata_path)
    output_absolute = output.absolute()
    if output_absolute in (zeek_path, suricata_path):
        raise SensorAcceptanceError("Output must not overwrite a source sensor log.")
    zeek_events, zeek_malformed = read_jsonl(zeek_path)
    suricata_events, suricata_malformed = read_jsonl(suricata_path)
    report = assess(zeek_events, suricata_events, marker=marker,
                    zeek_malformed=zeek_malformed, suricata_malformed=suricata_malformed,
                    window_seconds=window_seconds, now=now)
    report["sources"] = {
        "zeek_http_sha256": sha256_file(zeek_path),
        "suricata_eve_sha256": sha256_file(suricata_path),
    }
    return write_report(output_absolute, report)


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(description="Verify recent CyberQuest HTTP marker events in Zeek and Suricata JSON logs.")
    parser.add_argument("--zeek-http", type=Path, required=True, help="Zeek JSON HTTP log file")
    parser.add_argument("--suricata-eve", type=Path, required=True, help="Suricata eve.json file")
    parser.add_argument("--marker", default=DEFAULT_MARKER)
    parser.add_argument("--window-seconds", type=int, default=600,
                        help="Accept marker events no older than this interval (30-86400 seconds)")
    parser.add_argument("--output", type=Path, default=Path("evidence/soc/sensor-acceptance.json"))
    return parser


def main(argv: list[str] | None = None) -> int:
    os.umask(0o077)
    args = build_parser().parse_args(argv)
    try:
        report = run(args.zeek_http, args.suricata_eve, args.output, args.marker, args.window_seconds)
    except (OSError, SensorAcceptanceError) as error:
        print(f"ERROR: {error}", file=sys.stderr)
        return 2
    print(f"Sensor acceptance: {report['status']}")
    print(f"Fresh Zeek HTTP marker matches: {report['zeek']['fresh_marker_matches']}")
    print(f"Fresh Suricata marker alerts: {report['suricata']['fresh_marker_alerts']}")
    print(f"Evidence: {args.output}")
    return 0 if report["status"] == "pass" else 1


if __name__ == "__main__":
    raise SystemExit(main())
