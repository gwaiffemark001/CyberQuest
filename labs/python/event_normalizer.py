#!/usr/bin/env python3
"""Normalise synthetic JSONL events and redact sensitive fields locally.

The utility uses only the Python standard library. It does not make network
requests. Input files are read-only; output files are written separately.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import os
import sys
from collections import Counter
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

DEFAULT_REDACT = (
    "password",
    "passwd",
    "token",
    "authorization",
    "cookie",
    "secret",
    "api_key",
    "private_key",
)
TIME_FIELDS = ("timestamp", "@timestamp", "time", "event_time")


class EventFileError(ValueError):
    """Raised when a local event file cannot be safely processed."""


def sha256_file(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as stream:
        for chunk in iter(lambda: stream.read(1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest()


def redact_value(value: Any, sensitive_names: tuple[str, ...]) -> Any:
    """Recursively redact values whose key names contain a sensitive label."""
    if isinstance(value, dict):
        cleaned = {}
        for key, item in value.items():
            key_text = str(key).lower().replace("-", "_")
            if any(secret_name in key_text for secret_name in sensitive_names):
                cleaned[key] = "[REDACTED]"
            else:
                cleaned[key] = redact_value(item, sensitive_names)
        return cleaned
    if isinstance(value, list):
        return [redact_value(item, sensitive_names) for item in value]
    return value


def normalise_timestamp(event: dict[str, Any]) -> dict[str, Any]:
    """Add timestamp_utc only when a source timestamp includes a timezone."""
    result = dict(event)
    for field in TIME_FIELDS:
        raw = result.get(field)
        if not isinstance(raw, str) or not raw.strip():
            continue
        text = raw.strip()
        if text.endswith("Z"):
            text = text[:-1] + "+00:00"
        try:
            parsed = datetime.fromisoformat(text)
        except ValueError:
            result["timestamp_normalisation"] = "invalid_iso8601"
            return result
        if parsed.tzinfo is None or parsed.utcoffset() is None:
            result["timestamp_normalisation"] = "timezone_missing"
            return result
        result["timestamp_utc"] = parsed.astimezone(timezone.utc).isoformat().replace("+00:00", "Z")
        result["timestamp_normalisation"] = "normalised"
        return result
    result["timestamp_normalisation"] = "not_present"
    return result


def load_jsonl(path: Path) -> tuple[list[dict[str, Any]], list[dict[str, Any]]]:
    events: list[dict[str, Any]] = []
    errors: list[dict[str, Any]] = []
    try:
        source = path.open("r", encoding="utf-8")
    except OSError as error:
        raise EventFileError(f"Unable to open input file: {error}") from error

    with source:
        for line_number, line in enumerate(source, start=1):
            if not line.strip():
                continue
            try:
                item = json.loads(line)
            except json.JSONDecodeError as error:
                errors.append(
                    {
                        "line": line_number,
                        "error": "invalid_json",
                        "detail": error.msg,
                    }
                )
                continue
            if not isinstance(item, dict):
                errors.append(
                    {
                        "line": line_number,
                        "error": "not_an_object",
                        "detail": "Each JSON Lines record must be an object.",
                    }
                )
                continue
            events.append(item)
    return events, errors


def write_jsonl(path: Path, rows: list[dict[str, Any]]) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    temporary = path.with_name(path.name + ".tmp")
    try:
        with temporary.open("w", encoding="utf-8", newline="\n") as stream:
            for row in rows:
                stream.write(json.dumps(row, ensure_ascii=False, sort_keys=True) + "\n")
            stream.flush()
            os.fsync(stream.fileno())
        temporary.replace(path)
    except Exception:
        temporary.unlink(missing_ok=True)
        raise


def write_json(path: Path, data: dict[str, Any]) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    temporary = path.with_name(path.name + ".tmp")
    try:
        with temporary.open("w", encoding="utf-8") as stream:
            json.dump(data, stream, ensure_ascii=False, indent=2, sort_keys=True)
            stream.write("\n")
            stream.flush()
            os.fsync(stream.fileno())
        temporary.replace(path)
    except Exception:
        temporary.unlink(missing_ok=True)
        raise


def process_file(
    input_path: Path,
    output_path: Path,
    summary_path: Path,
    errors_path: Path | None,
    sensitive_names: tuple[str, ...] = DEFAULT_REDACT,
) -> dict[str, Any]:
    source = input_path.resolve(strict=True)
    output = output_path.resolve(strict=False)
    summary = summary_path.resolve(strict=False)
    error_output = errors_path.resolve(strict=False) if errors_path else None

    if not source.is_file():
        raise EventFileError("Input path is not a regular file.")
    destinations = [output, summary]
    if error_output:
        destinations.append(error_output)
    if source in destinations:
        raise EventFileError("Output paths must not overwrite the input file.")
    if len(set(destinations)) != len(destinations):
        raise EventFileError("Output, summary and error paths must be different.")

    raw_events, errors = load_jsonl(source)
    sanitised = [
        normalise_timestamp(redact_value(event, sensitive_names))
        for event in raw_events
    ]
    counts = Counter(
        str(event.get("event_type", "unknown"))
        for event in sanitised
    )
    write_jsonl(output, sanitised)
    if error_output:
        write_jsonl(error_output, errors)

    summary_data = {
        "input_file": source.name,
        "input_sha256": sha256_file(source),
        "output_file": output.name,
        "output_sha256": sha256_file(output),
        "events_processed": len(raw_events),
        "malformed_records": len(errors),
        "event_type_counts": dict(sorted(counts.items())),
        "redacted_field_patterns": list(sensitive_names),
        "generated_at_utc": datetime.now(timezone.utc).isoformat().replace("+00:00", "Z"),
    }
    write_json(summary, summary_data)
    return summary_data


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        description="Normalise and redact a local CyberQuest JSON Lines event file."
    )
    parser.add_argument("--input", required=True, type=Path, help="Source JSONL file")
    parser.add_argument("--output", required=True, type=Path, help="Sanitised JSONL output")
    parser.add_argument("--summary", required=True, type=Path, help="JSON processing summary")
    parser.add_argument("--errors", type=Path, help="Optional JSONL parse-error report")
    parser.add_argument(
        "--redact-fields",
        default=",".join(DEFAULT_REDACT),
        help="Comma-separated case-insensitive key-name fragments to redact",
    )
    return parser


def main(argv: list[str] | None = None) -> int:
    os.umask(0o077)
    args = build_parser().parse_args(argv)
    patterns = tuple(
        item.strip().lower().replace("-", "_")
        for item in args.redact_fields.split(",")
        if item.strip()
    )
    if not patterns:
        print("ERROR: at least one redaction field pattern is required.", file=sys.stderr)
        return 2
    try:
        result = process_file(
            args.input,
            args.output,
            args.summary,
            args.errors,
            patterns,
        )
    except (OSError, EventFileError) as error:
        print(f"ERROR: {error}", file=sys.stderr)
        return 2

    print(
        "Processed {events_processed} events; {malformed_records} malformed records. "
        "Output SHA-256: {output_sha256}".format(**result)
    )
    return 1 if result["malformed_records"] else 0


if __name__ == "__main__":
    raise SystemExit(main())
