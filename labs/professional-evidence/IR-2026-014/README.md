# IR-2026-014 — suspicious access to a training web host

This case is made entirely from deterministic synthetic evidence.

**Evidence window:** 18 November 2026, 08:00–08:10 UTC.  
**Authorized scope:** this evidence folder and the packaged CyberQuest internal-only ranges.  
**Out of scope:** public hosts, any real organization, and all systems outside CyberQuest.

## Supplied evidence

| File | Format | Purpose |
|---|---|---|
| logs/auth.log | OpenSSH/syslog-style text | Failed and accepted SSH events, PAM session records, sudo command |
| logs/nginx_access.log | Nginx combined access | Requests, client addresses, paths, user agents, response codes |
| logs/application.jsonl | JSON Lines | Authentication challenges, sessions and privileged-action events |
| logs/dns_queries.log | Resolver-style text | DNS queries and answers |
| host/asset_inventory.csv | CSV | Fictional asset and ownership inventory |
| network/IR-2026-014.pcap | Ethernet PCAP | Nine frames covering DNS, TCP and HTTP only |

All IP addresses use RFC 5737 documentation ranges (192.0.2.0/24, 198.51.100.0/24 and 203.0.113.0/24); the example DNS name ends in .test. These values are not real targets. Do not attempt to reach them outside the packaged lab.

## Investigation question

Determine whether the supplied records show a sequence worth investigating across SSH authentication, web access and application telemetry. Build a UTC timeline and separate observed facts, hypotheses, confidence and missing evidence.

## Evidence handling

1. Inventory the evidence before analysis.
2. Create a SHA-256 manifest outside this evidence directory.
3. Never rewrite, sort or normalize the source logs in place.
4. Store reports in /tmp/reports/IR-2026-014.
5. Cite filenames and line numbers in your findings.
6. The syslog records omit year/timezone. This case explicitly states 2026 UTC; in real work, obtain and document this information from the source system or collection metadata.

## Expected observations

The case contains four failed SSH password attempts from 198.51.100.35 and a later accepted public-key login for deploy from that same synthetic source. The same address made two HTTP 401 requests to /admin. Application telemetry records a session and a privileged service-status action. This correlation is a lead for further investigation, not proof the key or session was unauthorized.

The PCAP contains a DNS exchange, a TCP handshake and two HTTP requests with 401 and 404 responses. It contains no SSH packets. The absence of SSH from this small capture is not evidence that SSH did not occur.

## Required report

- Scope and collection assumptions.
- Inventory and SHA-256 manifest.
- SSH analysis.
- Web access analysis.
- DNS/packet analysis.
- UTC-normalized cross-source timeline.
- Observations versus hypotheses.
- Confidence and limitations.
- Additional evidence needed (for example key ownership, approved changes, endpoint process telemetry, source network ownership).
- Proportionate next actions.
