#!/usr/bin/env python3
"""Correlate the synthetic IR-2026-014 SSH, Nginx, application and DNS evidence.

This is a deterministic training parser, not an attribution or compromise detector.
It preserves evidence references and reports malformed records rather than silently
discarding them. Syslog year/timezone come from explicit case metadata.
"""
from __future__ import annotations

import argparse
import csv
import ipaddress
import json
import re
from collections import defaultdict
from datetime import datetime, timedelta, timezone
from pathlib import Path

FAILED = re.compile(r"Failed password for (?:invalid user )?(\S+) from (\S+)")
ACCEPTED = re.compile(r"Accepted (?:password|publickey) for (\S+) from (\S+)")
NGINX = re.compile(r'^(?P<ip>\S+) \S+ \S+ \[(?P<time>[^\]]+)\] "(?P<method>\S+) (?P<path>\S+) HTTP/[^"]+" (?P<status>\d{3})')
DNS = re.compile(r"^(?P<time>\S+) resolver=(?P<resolver>\S+) client=(?P<client>\S+) query=(?P<query>\S+) type=(?P<type>\S+) answer=(?P<answer>\S+) rcode=(?P<rcode>\S+)$")


def valid_ip(value: str) -> str:
    return str(ipaddress.ip_address(value))


def syslog_time(line: str, year: int, timezone_name: str) -> datetime:
    if timezone_name != "UTC":
        raise ValueError("This training parser currently accepts only explicit UTC case metadata.")
    return datetime.strptime(f"{year} {line[:15]}", "%Y %b %d %H:%M:%S").replace(tzinfo=timezone.utc)


def parse_auth(path: Path, year: int, timezone_name: str):
    events, malformed = [], 0
    for line_no, line in enumerate(path.read_text(encoding="utf-8").splitlines(), 1):
        match = FAILED.search(line)
        kind = "ssh_failure"
        if not match:
            match = ACCEPTED.search(line)
            kind = "ssh_success"
        if not match:
            continue
        try:
            user, address = match.groups()
            events.append({
                "timestamp": syslog_time(line, year, timezone_name),
                "source_ip": valid_ip(address),
                "username": user,
                "event_type": kind,
                "evidence": f"logs/auth.log:{line_no}",
            })
        except (ValueError, OverflowError):
            malformed += 1
    return events, malformed


def parse_nginx(path: Path):
    events, malformed = [], 0
    for line_no, line in enumerate(path.read_text(encoding="utf-8").splitlines(), 1):
        match = NGINX.match(line)
        if not match:
            malformed += 1
            continue
        try:
            row = match.groupdict()
            timestamp = datetime.strptime(row["time"], "%d/%b/%Y:%H:%M:%S %z").astimezone(timezone.utc)
            status = int(row["status"])
            events.append({
                "timestamp": timestamp, "source_ip": valid_ip(row["ip"]),
                "username": "unknown", "event_type": "http_denial" if status in (401, 403) else "http_request",
                "method": row["method"], "path": row["path"], "status": status,
                "evidence": f"logs/nginx_access.log:{line_no}",
            })
        except (ValueError, OverflowError):
            malformed += 1
    return events, malformed


def parse_jsonl(path: Path):
    events, malformed = [], 0
    for line_no, line in enumerate(path.read_text(encoding="utf-8").splitlines(), 1):
        try:
            row = json.loads(line)
            raw_time = datetime.fromisoformat(row["timestamp"].replace("Z", "+00:00"))
            if raw_time.tzinfo is None:
                raise ValueError("timestamp has no timezone")
            events.append({
                "timestamp": raw_time.astimezone(timezone.utc),
                "source_ip": valid_ip(row["source_ip"]),
                "username": str(row.get("username", "unknown")),
                "event_type": "application_event",
                "action": str(row.get("event", "unknown")),
                "result": str(row.get("result", "unspecified")),
                "path": str(row.get("path", "")),
                "evidence": f"logs/application.jsonl:{line_no}",
            })
        except (json.JSONDecodeError, KeyError, TypeError, ValueError):
            malformed += 1
    return events, malformed


def parse_dns(path: Path):
    events, malformed = [], 0
    for line_no, line in enumerate(path.read_text(encoding="utf-8").splitlines(), 1):
        match = DNS.match(line)
        if not match:
            malformed += 1
            continue
        try:
            row = match.groupdict()
            timestamp = datetime.fromisoformat(row["time"].replace("Z", "+00:00"))
            if timestamp.tzinfo is None:
                raise ValueError("DNS timestamp has no timezone")
            answer = row["answer"]
            try:
                answer = valid_ip(answer)
            except ValueError:
                pass  # DNS may legitimately return a name or non-address RDATA.
            events.append({
                "timestamp": timestamp.astimezone(timezone.utc),
                "source_ip": valid_ip(row["client"]),
                "username": "unknown",
                "event_type": "dns_query",
                "resolver": row["resolver"],
                "query": row["query"],
                "record_type": row["type"],
                "answer": answer,
                "rcode": row["rcode"],
                "evidence": f"logs/dns_queries.log:{line_no}",
            })
        except (ValueError, OverflowError):
            malformed += 1
    return events, malformed


def load_assets(path: Path) -> dict:
    assets = {}
    with path.open(newline="", encoding="utf-8") as handle:
        for row in csv.DictReader(handle):
            address = valid_ip(row["address"])
            assets[address] = {
                "asset_id": row.get("asset_id", ""),
                "hostname": row.get("hostname", ""),
                "role": row.get("role", ""),
                "owner": row.get("owner", ""),
                "environment": row.get("environment", ""),
            }
    return assets


def summarize(events, window_minutes: int, assets: dict):
    grouped = defaultdict(list)
    for event in events:
        grouped[event["source_ip"]].append(event)
    window = timedelta(minutes=window_minutes)
    rows = []
    for source, items in sorted(grouped.items()):
        items.sort(key=lambda event: event["timestamp"])
        failures = [event for event in items if event["event_type"] == "ssh_failure"]
        successes = [event for event in items if event["event_type"] == "ssh_success"]
        best_count, best_start, best_end, success_after = 0, None, None, False
        for left in range(len(failures)):
            right = left
            while right < len(failures) and failures[right]["timestamp"] - failures[left]["timestamp"] <= window:
                right += 1
            count = right - left
            end_time = failures[right - 1]["timestamp"]
            if count > best_count:
                best_count, best_start, best_end = count, failures[left]["timestamp"], end_time
            if count >= 3 and any(end_time <= event["timestamp"] <= end_time + window for event in successes):
                success_after = True
        rows.append({
            "source_ip": source,
            "asset_context": assets.get(source),
            "ssh_failures": len(failures),
            "ssh_successes": len(successes),
            "max_ssh_failures_in_window": best_count,
            "max_burst_start": best_start.isoformat().replace("+00:00", "Z") if best_start else None,
            "max_burst_end": best_end.isoformat().replace("+00:00", "Z") if best_end else None,
            "success_after_three_or_more_failures": success_after,
            "http_denials": sum(event["event_type"] == "http_denial" for event in items),
            "http_requests": sum(event["event_type"] == "http_request" for event in items),
            "dns_queries": sum(event["event_type"] == "dns_query" for event in items),
            "application_events": sum(event["event_type"] == "application_event" for event in items),
            "accounts_seen": sorted({event["username"] for event in items if event["username"] != "unknown"}),
            "evidence_refs": [event["evidence"] for event in items],
        })
    return rows


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    default_evidence = Path(__file__).resolve().parents[1] / "professional-evidence" / "IR-2026-014"
    parser.add_argument("--evidence", type=Path, default=default_evidence)
    parser.add_argument("--year", type=int, default=2026, help="Year for syslog timestamps from case metadata.")
    parser.add_argument("--timezone", choices=["UTC"], default="UTC", help="Explicit timezone for yearless syslog records.")
    parser.add_argument("--window-minutes", type=int, default=10)
    parser.add_argument("--output-dir", type=Path, default=Path("/tmp/reports/IR-2026-014"))
    args = parser.parse_args()
    if not 1 <= args.window_minutes <= 1440:
        parser.error("--window-minutes must be between 1 and 1440")

    base = args.evidence
    auth, bad_auth = parse_auth(base / "logs/auth.log", args.year, args.timezone)
    web, bad_web = parse_nginx(base / "logs/nginx_access.log")
    app, bad_app = parse_jsonl(base / "logs/application.jsonl")
    dns, bad_dns = parse_dns(base / "logs/dns_queries.log")
    assets = load_assets(base / "host/asset_inventory.csv")
    events = sorted(auth + web + app + dns, key=lambda event: event["timestamp"])
    rows = summarize(events, args.window_minutes, assets)
    timeline = []
    for event in events:
        item = dict(event)
        item["timestamp"] = item["timestamp"].isoformat().replace("+00:00", "Z")
        item["asset_context"] = assets.get(event["source_ip"])
        timeline.append(item)

    result = {
        "case_id": "IR-2026-014",
        "event_count": len(events),
        "source_summary": rows,
        "asset_inventory": assets,
        "data_quality": {
            "malformed_auth": bad_auth, "malformed_nginx": bad_web,
            "malformed_jsonl": bad_app, "malformed_dns": bad_dns,
        },
        "interpretation": (
            "Cross-source correlation is an investigation lead, not proof of compromise or attribution. "
            "Validate key ownership, approved changes, endpoint evidence, source ownership and collection completeness."
        ),
        "timeline": timeline,
    }
    args.output_dir.mkdir(parents=True, exist_ok=True)
    (args.output_dir / "correlation.json").write_text(json.dumps(result, indent=2) + "\n", encoding="utf-8")
    lines = [
        "# IR-2026-014 cross-source correlation", "",
        f"Parsed events: {len(events)}", "",
        "| Source | Asset context | SSH failures | SSH successes | Max failures/window | HTTP denials | DNS queries | App events | Success after burst |",
        "|---|---|---:|---:|---:|---:|---:|---:|---|",
    ]
    for row in rows:
        asset = row["asset_context"]["hostname"] if row["asset_context"] else "not in inventory"
        lines.append(
            f"| {row['source_ip']} | {asset} | {row['ssh_failures']} | {row['ssh_successes']} | "
            f"{row['max_ssh_failures_in_window']} | {row['http_denials']} | {row['dns_queries']} | "
            f"{row['application_events']} | {'review' if row['success_after_three_or_more_failures'] else 'no'} |"
        )
    lines.extend(["", "## Data quality", "", json.dumps(result["data_quality"], sort_keys=True), "",
                  "## Interpretation", "", result["interpretation"], "",
                  "## Timeline", "", "| UTC | Source | Type | Evidence |", "|---|---|---|---|"])
    for event in timeline:
        lines.append(f"| {event['timestamp']} | {event['source_ip']} | {event['event_type']} | {event['evidence']} |")
    (args.output_dir / "correlation-summary.md").write_text("\n".join(lines) + "\n", encoding="utf-8")
    print(f"Parsed {len(events)} events (SSH, HTTP, application and DNS).")
    for row in rows:
        print(
            f"{row['source_ip']}: SSH failures={row['ssh_failures']}, "
            f"DNS={row['dns_queries']}, HTTP denials={row['http_denials']}, "
            f"application={row['application_events']}"
        )
    print(result["interpretation"])
    print(f"Reports written to {args.output_dir}")


if __name__ == "__main__":
    main()
