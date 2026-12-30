# Offline IOC matching practical

This directory contains a standard-library Python IOC matcher and synthetic test data. The tool performs no network lookups and sends no indicators or event records to external services.

## Files

- ioc_hunt.py — validates and matches local IOCs against local JSON Lines events.
- synthetic-indicators.json — synthetic domain, documentation-IP and SHA-256 indicators with confidence and validity windows.
- synthetic-events.jsonl — one event containing the synthetic matches, one benign control and one expired-indicator control.

All IP addresses are from documentation ranges and all domains use the reserved example.invalid suffix. The feed is training material, not a real threat feed.

## Run the hunt

From the CyberQuest repository root:

~~~bash
python3 labs/soc/threat_intel/ioc_hunt.py \
  --indicators labs/soc/threat_intel/synthetic-indicators.json \
  --events labs/soc/threat_intel/synthetic-events.jsonl \
  --as-of 2026-12-30T10:00:00Z
~~~

The output is CSV. Event CQ-EVENT-001 should match the active domain, IP and SHA-256 indicators. CQ-EVENT-002 is the benign control. CQ-EVENT-003 contains an expired indicator and must not match at the selected analysis time.

Set a confidence floor:

~~~bash
python3 labs/soc/threat_intel/ioc_hunt.py \
  --indicators labs/soc/threat_intel/synthetic-indicators.json \
  --events labs/soc/threat_intel/synthetic-events.jsonl \
  --as-of 2026-12-30T10:00:00Z \
  --min-confidence 85
~~~

The 75-confidence SHA-256 record should be filtered out, while the higher-confidence domain and IP records remain. This is a workflow control, not a claim that 85 is a universal threshold.

Write the result to a case file:

~~~bash
python3 labs/soc/threat_intel/ioc_hunt.py \
  --indicators labs/soc/threat_intel/synthetic-indicators.json \
  --events labs/soc/threat_intel/synthetic-events.jsonl \
  --as-of 2026-12-30T10:00:00Z \
  --output evidence/CQ-IR-001/working/ioc-matches.csv
sha256sum evidence/CQ-IR-001/working/ioc-matches.csv
~~~

## How it matches

- Domain: canonical lower-case domain comparison, with exact/subdomain matching controlled by match_subdomains.
- IP: exact parsed IPv4/IPv6 address equality.
- SHA-256: exact comparison of a complete 64-character hexadecimal digest.
- Validity: only indicators where valid_from <= analysis time < valid_until are active.
- Confidence: --min-confidence can exclude low-confidence entries for a particular hunt.

The script rejects malformed feeds, timezone-free validity dates, invalid hashes, unknown IOC types and invalid confidence values. Malformed event fields are ignored rather than treated as valid matches.

## Limitations

This is a teaching tool, not a production intelligence platform. It does not parse STIX/TAXII, perform DNS resolution, follow URL redirects, expand CIDR ranges, infer file relationships, enrich indicators or contact reputation services. Add those capabilities only with explicit data governance, provenance, network policy, test coverage and review.