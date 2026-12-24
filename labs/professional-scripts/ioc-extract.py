#!/usr/bin/env python3
"""Extract candidate IPs, domains and URLs from a local text file.

No DNS resolution, HTTP requests, reputation checks or external lookups are made.
Each indicator count represents distinct evidence lines, not duplicate matches
within the same line. Every result must still be manually validated.
"""
from __future__ import annotations

import argparse
import csv
import ipaddress
import re
from pathlib import Path
from urllib.parse import urlsplit

URL_RE = re.compile(r"""https?://[^\s<>"']+""", re.IGNORECASE)
IPV4_RE = re.compile(r"(?<![0-9A-Fa-f:.])(?:[0-9]{1,3}\.){3}[0-9]{1,3}(?![0-9A-Fa-f:.])")
IPV6_RE = re.compile(r"(?<![0-9A-Fa-f:])(?:[0-9A-Fa-f]{0,4}:){2,7}[0-9A-Fa-f]{0,4}(?![0-9A-Fa-f:])")
DOMAIN_RE = re.compile(r"(?<![A-Za-z0-9_.-])(?:[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?\.)+[A-Za-z]{2,63}(?![A-Za-z0-9_.-])")
TRAILING = ".,;:!?)]}>'\""


def clean_token(value: str) -> str:
    return value.rstrip(TRAILING)


def add(items: dict, kind: str, value: str, line_no: int) -> None:
    key = (kind, value)
    if key not in items:
        items[key] = {"count": 0, "lines": set()}
    if line_no not in items[key]["lines"]:
        items[key]["count"] += 1
        items[key]["lines"].add(line_no)


def extract(path: Path) -> list[dict]:
    items: dict = {}
    for line_no, line in enumerate(path.read_text(encoding="utf-8", errors="replace").splitlines(), 1):
        url_matches = list(URL_RE.finditer(line))
        url_spans = [(match.start(), match.end()) for match in url_matches]
        for match in url_matches:
            url = clean_token(match.group(0))
            add(items, "url", url, line_no)
            try:
                host = urlsplit(url).hostname
            except ValueError:
                host = None
            if host:
                try:
                    address = str(ipaddress.ip_address(host))
                    add(items, "ip", address, line_no)
                except ValueError:
                    add(items, "domain", host.lower().rstrip("."), line_no)

        for pattern in (IPV4_RE, IPV6_RE):
            for match in pattern.finditer(line):
                token = clean_token(match.group(0))
                try:
                    add(items, "ip", str(ipaddress.ip_address(token)), line_no)
                except ValueError:
                    continue

        for match in DOMAIN_RE.finditer(line):
            if any(start <= match.start() < end for start, end in url_spans):
                continue
            domain = clean_token(match.group(0)).lower().rstrip(".")
            if domain:
                add(items, "domain", domain, line_no)

    rows = []
    order = {"ip": 0, "domain": 1, "url": 2}
    for (kind, value), details in sorted(items.items(), key=lambda item: (order[item[0][0]], item[0][1])):
        rows.append({
            "indicator_type": kind,
            "indicator": value,
            "count": details["count"],
            "evidence_lines": ";".join(str(number) for number in sorted(details["lines"])),
        })
    return rows


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("input", type=Path, help="Local log or text file; it is read only.")
    parser.add_argument("--output", type=Path, default=Path("indicators.csv"))
    args = parser.parse_args()
    if not args.input.is_file():
        parser.error(f"Input file not found: {args.input}")
    rows = extract(args.input)
    args.output.parent.mkdir(parents=True, exist_ok=True)
    with args.output.open("w", newline="", encoding="utf-8") as handle:
        writer = csv.DictWriter(handle, fieldnames=("indicator_type", "indicator", "count", "evidence_lines"))
        writer.writeheader()
        writer.writerows(rows)
    print(f"Candidate indicators: {len(rows)}")
    print(f"CSV report: {args.output}")
    print("No network lookups were made. Validate each candidate and preserve the source evidence.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
