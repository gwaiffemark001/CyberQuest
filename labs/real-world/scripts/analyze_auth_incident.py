#!/usr/bin/env python3
"""Analyze the CyberQuest synthetic OpenSSH/Nginx incident evidence.

This parser is intentionally scoped to the documented training formats. It does
not attribute activity to a person, infer compromise, or modify source evidence.
"""
from __future__ import annotations
import argparse
import collections
import json
import re
from pathlib import Path

FAILED = re.compile(r"Failed password for (?:(?:invalid user) )?(?P<user>\S+) from (?P<ip>\S+) port (?P<port>\d+)")
ACCEPTED = re.compile(r"Accepted (?P<method>\S+) for (?P<user>\S+) from (?P<ip>\S+) port (?P<port>\d+)")
NGINX = re.compile(r'^(?P<ip>\S+) \S+ \S+ \[(?P<time>[^]]+)\] "(?P<request>[^"]*)" (?P<status>\d{3}) (?P<size>\S+)')

def parse_auth(path: Path) -> dict:
    by_ip = collections.Counter()
    by_user = collections.Counter()
    failed_events = []
    accepted_events = []
    unmatched = []
    for number, line in enumerate(path.read_text(encoding="utf-8").splitlines(), 1):
        match = FAILED.search(line)
        if match:
            event = {"line": number, **match.groupdict()}
            failed_events.append(event)
            by_ip[event["ip"]] += 1
            by_user[event["user"]] += 1
            continue
        match = ACCEPTED.search(line)
        if match:
            accepted_events.append({"line": number, **match.groupdict()})
        elif "sshd[" in line and any(token in line for token in ("Failed password", "Accepted ")):
            unmatched.append({"line": number, "text": line})
    return {
        "failed_total": len(failed_events),
        "failed_by_source": dict(sorted(by_ip.items(), key=lambda item: (-item[1], item[0]))),
        "failed_by_account": dict(sorted(by_user.items(), key=lambda item: (-item[1], item[0]))),
        "failed_events": failed_events,
        "accepted_events": accepted_events,
        "unparsed_auth_events": unmatched,
    }

def parse_nginx(path: Path) -> dict:
    statuses = collections.Counter()
    by_ip = collections.Counter()
    suspicious_paths = []
    unparsed = []
    for number, line in enumerate(path.read_text(encoding="utf-8").splitlines(), 1):
        match = NGINX.match(line)
        if not match:
            unparsed.append({"line": number, "text": line})
            continue
        event = match.groupdict()
        status = int(event["status"])
        statuses[str(status)] += 1
        by_ip[event["ip"]] += 1
        request = event["request"]
        if status >= 400 or any(path_token in request for path_token in ("/.env", "/wp-admin", "/phpmyadmin")):
            suspicious_paths.append({"line": number, **event})
    return {
        "requests_total": sum(statuses.values()),
        "status_counts": dict(sorted(statuses.items())),
        "requests_by_source": dict(sorted(by_ip.items(), key=lambda item: (-item[1], item[0]))),
        "review_candidates": suspicious_paths,
        "unparsed_lines": unparsed,
    }

def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--auth", type=Path, required=True, help="OpenSSH auth.log file")
    parser.add_argument("--nginx", type=Path, required=True, help="Nginx access log file")
    parser.add_argument("--output", type=Path, required=True, help="New JSON report path")
    args = parser.parse_args()
    report = {
        "case": "CQ-IR-004",
        "evidence_type": "synthetic_training_data",
        "auth": parse_auth(args.auth),
        "nginx": parse_nginx(args.nginx),
        "interpretation_limits": [
            "Source IP addresses do not identify people.",
            "Failed authentication does not prove account compromise.",
            "An HTTP status in an access log does not prove application-level impact.",
            "Syslog timestamps in this sample omit year and timezone; use case metadata for context and verify clocks in real investigations.",
            "Parsers are scoped to the documented formats; inspect all unparsed events.",
        ],
    }
    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(json.dumps(report, indent=2) + "\n", encoding="utf-8")
    print(f"Wrote {args.output}")
    print(f"Failed SSH attempts: {report['auth']['failed_total']}")
    print(f"Accepted SSH authentications: {len(report['auth']['accepted_events'])}")
    print(f"HTTP review candidates: {len(report['nginx']['review_candidates'])}")
    return 0

if __name__ == "__main__":
    raise SystemExit(main())
