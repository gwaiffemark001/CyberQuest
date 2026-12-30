#!/usr/bin/env python3
"""Offline IOC matcher for CyberQuest SOC exercises.

Reads only local JSON/JSONL files. It makes no network calls and never sends
indicators or event records to an external enrichment service.
"""
from __future__ import annotations

import argparse
import csv
import ipaddress
import json
import re
import sys
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Iterable

SHA256_RE = re.compile(r"^[0-9a-fA-F]{64}$")
OUTPUT_FIELDS = (
    "event_id",
    "event_timestamp",
    "host",
    "indicator_id",
    "indicator_type",
    "indicator_value",
    "confidence",
    "source",
)


class IOCError(ValueError):
    """Raised for malformed local feeds or event records."""


def parse_timestamp(value: str, label: str) -> datetime:
    if not isinstance(value, str) or not value.strip():
        raise IOCError(f"{label} must be a non-empty ISO 8601 timestamp.")
    text = value.strip()
    if text.endswith("Z"):
        text = text[:-1] + "+00:00"
    try:
        parsed = datetime.fromisoformat(text)
    except ValueError as error:
        raise IOCError(f"{label} is not a valid ISO 8601 timestamp: {value}") from error
    if parsed.tzinfo is None or parsed.utcoffset() is None:
        raise IOCError(f"{label} must include a timezone, such as Z or +00:00.")
    return parsed.astimezone(timezone.utc)


def normalize_domain(value: str) -> str:
    if not isinstance(value, str):
        raise IOCError("Domain indicator/event value must be text.")
    candidate = value.strip().rstrip(".").lower()
    if not candidate or "/" in candidate or "@" in candidate or " " in candidate:
        raise IOCError(f"Invalid domain value: {value!r}")
    try:
        ascii_domain = candidate.encode("idna").decode("ascii")
    except UnicodeError as error:
        raise IOCError(f"Invalid internationalized domain: {value!r}") from error
    if "." not in ascii_domain or len(ascii_domain) > 253:
        raise IOCError(f"Domain must be fully qualified: {value!r}")
    labels = ascii_domain.split(".")
    label_pattern = re.compile(r"^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$")
    if any(not label_pattern.fullmatch(label) for label in labels):
        raise IOCError(f"Invalid DNS label in domain: {value!r}")
    return ascii_domain


def normalize_ip(value: str) -> str:
    try:
        return str(ipaddress.ip_address(str(value).strip()))
    except ValueError as error:
        raise IOCError(f"Invalid IP address: {value!r}") from error


def normalize_sha256(value: str) -> str:
    text = str(value).strip().lower()
    if not SHA256_RE.fullmatch(text):
        raise IOCError("SHA-256 indicator must contain exactly 64 hexadecimal characters.")
    return text


def normalize_indicator(indicator: dict[str, Any]) -> dict[str, Any]:
    required = ("id", "type", "value", "confidence", "valid_from", "valid_until")
    missing = [field for field in required if field not in indicator]
    if missing:
        raise IOCError("Indicator is missing required fields: " + ", ".join(missing))

    kind = str(indicator["type"]).strip().lower()
    if kind == "domain":
        value = normalize_domain(indicator["value"])
    elif kind == "ip":
        value = normalize_ip(indicator["value"])
    elif kind == "sha256":
        value = normalize_sha256(indicator["value"])
    else:
        raise IOCError(f"Unsupported indicator type: {kind}")

    indicator_id = str(indicator["id"]).strip()
    if not indicator_id:
        raise IOCError("Indicator ID must not be empty.")

    confidence = indicator["confidence"]
    if isinstance(confidence, bool) or not isinstance(confidence, int) or not 0 <= confidence <= 100:
        raise IOCError(f"Indicator {indicator_id} confidence must be an integer from 0 to 100.")

    match_subdomains = indicator.get("match_subdomains", True)
    if not isinstance(match_subdomains, bool):
        raise IOCError(f"Indicator {indicator_id} match_subdomains must be true or false.")

    valid_from = parse_timestamp(indicator["valid_from"], f"{indicator_id} valid_from")
    valid_until = parse_timestamp(indicator["valid_until"], f"{indicator['id']} valid_until")
    if valid_from >= valid_until:
        raise IOCError(f"Indicator {indicator['id']} valid_from must be earlier than valid_until.")

    return {
        "id": indicator_id,
        "type": kind,
        "value": value,
        "confidence": confidence,
        "valid_from": valid_from,
        "valid_until": valid_until,
        "source": str(indicator.get("source", "unspecified")),
        "match_subdomains": match_subdomains,
        "context": str(indicator.get("context", "")),
    }


def load_feed(path: Path) -> list[dict[str, Any]]:
    try:
        raw = json.loads(path.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as error:
        raise IOCError(f"Unable to read indicator feed {path}: {error}") from error
    if not isinstance(raw, dict) or not isinstance(raw.get("indicators"), list):
        raise IOCError("Indicator feed must be a JSON object with an indicators array.")
    if not all(isinstance(item, dict) for item in raw["indicators"]):
        raise IOCError("Every indicator in the feed must be a JSON object.")
    normalized = [normalize_indicator(item) for item in raw["indicators"]]
    ids = [item["id"] for item in normalized]
    if len(set(ids)) != len(ids):
        raise IOCError("Indicator IDs must be unique within one feed.")
    return normalized


def load_events(path: Path) -> list[dict[str, Any]]:
    events: list[dict[str, Any]] = []
    try:
        lines = path.read_text(encoding="utf-8").splitlines()
    except OSError as error:
        raise IOCError(f"Unable to read events file {path}: {error}") from error

    for line_number, line in enumerate(lines, start=1):
        if not line.strip():
            continue
        try:
            event = json.loads(line)
        except json.JSONDecodeError as error:
            raise IOCError(f"Invalid JSON on events line {line_number}: {error}") from error
        if not isinstance(event, dict):
            raise IOCError(f"Events line {line_number} must contain a JSON object.")
        event.setdefault("event_id", f"line-{line_number}")
        event.setdefault("timestamp", "")
        event.setdefault("host", "")
        events.append(event)
    return events


def event_values(event: dict[str, Any], kind: str) -> Iterable[str]:
    fields = {
        "domain": ("domain", "dns_query"),
        "ip": ("source_ip", "destination_ip", "remote_ip"),
        "sha256": ("file_sha256", "sha256"),
    }[kind]
    for field in fields:
        raw = event.get(field)
        if raw is None:
            continue
        values = raw if isinstance(raw, list) else [raw]
        for value in values:
            if isinstance(value, str) and value.strip():
                yield value.strip()


def indicator_matches(indicator: dict[str, Any], event: dict[str, Any]) -> bool:
    kind = indicator["type"]
    for raw_value in event_values(event, kind):
        try:
            if kind == "domain":
                value = normalize_domain(raw_value)
                if value == indicator["value"]:
                    return True
                if indicator["match_subdomains"] and value.endswith("." + indicator["value"]):
                    return True
            elif kind == "ip" and normalize_ip(raw_value) == indicator["value"]:
                return True
            elif kind == "sha256" and normalize_sha256(raw_value) == indicator["value"]:
                return True
        except IOCError:
            # Ignore malformed event fields; malformed feed indicators are fatal.
            continue
    return False


def match_events(
    indicators: list[dict[str, Any]],
    events: list[dict[str, Any]],
    as_of: datetime,
    minimum_confidence: int = 0,
) -> list[dict[str, str | int]]:
    if as_of.tzinfo is None or as_of.utcoffset() is None:
        raise IOCError("Analysis time must include a timezone.")
    if (
        isinstance(minimum_confidence, bool)
        or not isinstance(minimum_confidence, int)
        or not 0 <= minimum_confidence <= 100
    ):
        raise IOCError("Minimum confidence must be an integer from 0 to 100.")
    instant = as_of.astimezone(timezone.utc)
    matches: list[dict[str, str | int]] = []

    for event in events:
        for indicator in indicators:
            active = indicator["valid_from"] <= instant < indicator["valid_until"]
            if not active or indicator["confidence"] < minimum_confidence:
                continue
            if indicator_matches(indicator, event):
                matches.append(
                    {
                        "event_id": str(event.get("event_id", "")),
                        "event_timestamp": str(event.get("timestamp", "")),
                        "host": str(event.get("host", "")),
                        "indicator_id": indicator["id"],
                        "indicator_type": indicator["type"],
                        "indicator_value": indicator["value"],
                        "confidence": indicator["confidence"],
                        "source": indicator["source"],
                    }
                )
    return matches


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        description="Match local CyberQuest JSON events against a time-bounded IOC feed."
    )
    parser.add_argument("--indicators", required=True, type=Path, help="Local JSON feed")
    parser.add_argument("--events", required=True, type=Path, help="Local JSON Lines event file")
    parser.add_argument("--as-of", help="Analysis time in ISO 8601 with timezone; defaults to current UTC")
    parser.add_argument("--min-confidence", type=int, default=0)
    parser.add_argument("--output", type=Path, help="Optional CSV output path")
    return parser


def main(argv: list[str] | None = None) -> int:
    args = build_parser().parse_args(argv)
    if not 0 <= args.min_confidence <= 100:
        print("ERROR: --min-confidence must be from 0 to 100.", file=sys.stderr)
        return 2

    try:
        as_of = (
            parse_timestamp(args.as_of, "--as-of")
            if args.as_of
            else datetime.now(timezone.utc)
        )
        indicators_path = args.indicators.resolve(strict=True)
        events_path = args.events.resolve(strict=True)
        if args.output:
            output_path = args.output.resolve(strict=False)
            if output_path in (indicators_path, events_path):
                raise IOCError("CSV output must not overwrite the indicator feed or event source.")
        indicators = load_feed(indicators_path)
        events = load_events(events_path)
        matches = match_events(indicators, events, as_of, args.min_confidence)

        output_stream = None
        try:
            if args.output:
                args.output.parent.mkdir(parents=True, exist_ok=True)
                output_stream = args.output.open("w", encoding="utf-8", newline="")
            else:
                output_stream = sys.stdout
            writer = csv.DictWriter(output_stream, fieldnames=OUTPUT_FIELDS)
            writer.writeheader()
            writer.writerows(matches)
        finally:
            if args.output and output_stream:
                output_stream.close()

        print(
            f"IOC hunt complete: {len(events)} events, {len(indicators)} indicators, "
            f"{len(matches)} matches; analysis time {as_of.isoformat()}",
            file=sys.stderr,
        )
        return 0
    except (OSError, IOCError) as error:
        print(f"ERROR: {error}", file=sys.stderr)
        return 2


if __name__ == "__main__":
    raise SystemExit(main())
