# SOC Analyst: threat intelligence, MITRE ATT&CK and hypothesis-driven hunting

**Execution boundary:** query CyberQuest lab logs, your own endpoint telemetry or specifically authorised datasets. The practical uses reserved example domains and documentation-only IP addresses. It makes no external network connections and sends no indicators to a reputation service. Do not upload customer or employer indicators to a public service without approval.

## Learning outcomes

By the end of this module you will be able to:
1. distinguish threat intelligence, indicators of compromise, observables, behaviours, detections and incidents;
2. evaluate indicator provenance, type, confidence, context, first-seen, last-seen, validity and handling restrictions;
3. canonicalise domains, IP addresses and hashes without broadening their meaning;
4. explain STIX and TAXII and the importance of feed governance;
5. map a validated behaviour to MITRE ATT&CK without treating the mapping as proof;
6. write a testable hunt hypothesis and identify its necessary data sources;
7. run the CyberQuest local-only IOC matcher and inspect its CSV output;
8. correlate identity, endpoint, DNS and process events;
9. interpret a zero-hit hunt as a possible collection/query gap until the telemetry path is verified;
10. document evidence, benign alternatives, confidence and follow-up actions.

## Technical model

### Threat intelligence is contextual information

Threat intelligence is information about a threat or risk that has source, context, confidence, relevance, validity and a handling policy. It may include:
- an indicator of compromise (IOC);
- an observable such as a DNS query or process execution;
- a behaviour or technique;
- infrastructure relationships;
- malware characteristics;
- actor or campaign assessments;
- defensive recommendations.

An IOC is not automatically malicious. An IP address may belong to a cloud provider, VPN, shared proxy, scanner or legitimate service. A domain can be reassigned. A file hash identifies exact bytes, not behaviour or intent. A value from a low-quality feed can create false positives if it is used as a block rule without validation.

### Indicator provenance and lifecycle

A useful indicator record includes:
- stable ID and type;
- canonical value;
- source organisation/feed and source reference;
- first-seen and last-seen;
- valid-from and valid-until;
- confidence and the method used to assign it;
- context and relationships;
- handling/distribution restrictions;
- action, owner, review date and expiry process.

Confidence is not severity. Severity describes the impact of a confirmed event; confidence describes how strongly the available evidence supports the indicator assessment. An indicator can be high-confidence but low-impact, or low-confidence but worth a cautious hunt.

Validity windows stop old indicators from matching new events indefinitely. Keep the import date separate from first-seen/last-seen. If a source does not provide an expiry, define and document your review policy rather than assuming that the indicator remains valid forever.

### Canonicalisation and matching

- **Domain:** lower-case, normalise IDN representation and compare whole labels. A match for example.invalid may include api.example.invalid when subdomain matching is enabled. It must not match notexample.invalid.
- **IP address:** compare parsed IPv4/IPv6 addresses exactly unless the feed explicitly defines a network range. One address does not justify blocking an entire subnet.
- **File hash:** compare the complete digest and algorithm. A SHA-256 value is not interchangeable with an MD5 or SHA-1 value.
- **URL:** scheme, host, port, path, query and redirect behaviour can all matter. Do not reduce a URL to its hostname unless the analytic is intentionally domain-based.

Normalisation should make equivalent values comparable without turning a narrow indicator into a broader one. For example, exact IP matching should not silently become CIDR matching.

### STIX and TAXII

STIX is a structured language for describing cyber threat intelligence objects and their relationships. TAXII is a protocol for exchanging threat-intelligence collections. They help tools exchange structured data, but a feed still needs provenance, confidence, validity, deduplication, access control, review and expiry before it becomes an automated alert or block rule.

Do not place private/customer indicators in a public repository. Respect the source's traffic-light protocol or other handling markings. A public reputation lookup is itself a data disclosure because it sends the queried indicator to an external service.

### MITRE ATT&CK

ATT&CK is a knowledge base for describing adversary tactics, techniques and sub-techniques. Start with observed behaviour, then choose a mapping that fits the evidence. A tool name, command string or alert title alone is not enough to claim that a technique occurred. ATT&CK mapping helps organise hypotheses and detection coverage; it is not evidence by itself.

### Hypothesis-driven hunting

A hunt begins with a testable statement:
- what behaviour might be present;
- why it might occur;
- which assets and identities could be involved;
- what data source should contain evidence;
- which fields and time range are required;
- what observation would support or weaken the hypothesis;
- what benign activity could create the same pattern.

A hunt with no hits may mean the behaviour did not happen, but it may also mean the source was not collected, the parser failed, a query field is wrong, the time range is wrong, a NAT boundary hid the source or retention expired. Verify telemetry before interpreting a negative result.

## Lesson 1 — Evaluate and match indicators

### Command walkthrough — inspect the synthetic feed

From the repository root:

~~~bash
python3 --version
python3 -m json.tool labs/soc/threat_intel/synthetic-indicators.json
sed -n '1,20p' labs/soc/threat_intel/synthetic-events.jsonl
~~~

The feed is explicitly synthetic. It uses example.invalid domains and documentation-only IP addresses. The event data is designed to demonstrate exact and subdomain matching; it is not a real threat report.

### Run the local IOC matcher

~~~bash
python3 labs/soc/threat_intel/ioc_hunt.py \
  --indicators labs/soc/threat_intel/synthetic-indicators.json \
  --events labs/soc/threat_intel/synthetic-events.jsonl \
  --as-of 2026-12-30T10:00:00Z
~~~

The utility:
- reads a local JSON indicator feed and a local JSON Lines event file;
- validates IDs, indicator types, IP/domain/hash values, confidence and timezone-aware validity;
- checks whether each indicator is active at the selected analysis time;
- supports domain, IP and SHA-256 values;
- compares IP addresses and hashes exactly;
- matches domains exactly or against subdomains only when match_subdomains is true;
- prints event/indicator matches as CSV;
- performs no DNS resolution, reputation lookup or other network request.

At the selected timestamp, CQ-EVENT-001 should match the active domain, IP and SHA-256 records. CQ-EVENT-002 is the benign control. CQ-EVENT-003 contains an expired indicator and should not match. The exact console summary is produced by the tool; do not copy an invented output into your evidence.

### Apply a confidence floor

~~~bash
python3 labs/soc/threat_intel/ioc_hunt.py \
  --indicators labs/soc/threat_intel/synthetic-indicators.json \
  --events labs/soc/threat_intel/synthetic-events.jsonl \
  --as-of 2026-12-30T10:00:00Z \
  --min-confidence 85
~~~

The SHA-256 record with confidence 75 should be excluded, while the active domain and IP records remain. A value of 85 is a classroom filter for this dataset, not a recommended universal threshold. Explain what information is lost when you filter lower-confidence indicators.

### Save and hash a result set

~~~bash
mkdir -p evidence/CQ-THREAT-001
python3 labs/soc/threat_intel/ioc_hunt.py \
  --indicators labs/soc/threat_intel/synthetic-indicators.json \
  --events labs/soc/threat_intel/synthetic-events.jsonl \
  --as-of 2026-12-30T10:00:00Z \
  --output evidence/CQ-THREAT-001/ioc-matches.csv
sha256sum evidence/CQ-THREAT-001/ioc-matches.csv
~~~

The output file is a derived analytic result. Preserve the source feed and event file separately, and record the command, analysis time, minimum confidence and tool version.

### Guided practical — test match boundaries

Use a private copy of the events file and make one controlled change at a time:
1. change api.beacon.example.invalid to beacon.example.invalid; it should still match exactly;
2. change it to notbeacon.example.invalid; it should not match;
3. change the destination address by one digit; the exact IP indicator should not match;
4. change the SHA-256 by one character; the hash indicator should not match;
5. analyse after the validity window; the expired record should not match;
6. set the confidence floor to 90; the lower-confidence domain and hash indicators should be excluded.

Record each expected result and actual result. Do not edit the source feed while preserving the original case; use a copy and hash it.

### Intelligence assessment worksheet

For every match, record:
- indicator ID/type/value;
- feed/source and provenance;
- confidence and context;
- first/last-seen and valid window;
- affected event/host/account;
- whether the match is exact or a subdomain match;
- benign explanations;
- disposition: context-only, hunt pivot, alert for review or approved block;
- owner and expiry/review date.

Never automatically block an address solely because the local IOC tool matched it.

## Lesson 2 — Map behaviour and choose data sources

### Command walkthrough — inspect actual endpoint telemetry

On the Linux lab endpoint:

~~~bash
sudo journalctl --utc --since "1 hour ago" --no-pager | tail -n 40
sudo ss -tupna
hostnamectl
date -Is
~~~

On the Windows lab endpoint, list the event channels that are available and enabled:

~~~powershell
Get-WinEvent -ListLog * |
  Where-Object { $_.LogName -match 'Security|Sysmon|PowerShell' } |
  Select-Object LogName,IsEnabled,RecordCount
~~~

Do not write a hunt before opening at least one raw event. Record its event provider, channel, timestamp, host, principal, source address, process and original field names. If a field is missing, label the data gap; do not invent a value.

### Map one observed behaviour to ATT&CK

Choose a known CyberQuest lab action: a harmless process marker from the Sigma practical, a service restart, a controlled authentication test or a local Juice Shop request. Write:

1. observed fact, supported by a raw source event;
2. source system and exact field values;
3. initial hypothesis;
4. candidate ATT&CK tactic/technique, if the behaviour fits;
5. benign alternative explanations;
6. further telemetry needed;
7. confidence and remaining uncertainty.

Do not map a technique solely because a tool name appears in a command. The same administrative command may be used for routine maintenance, testing or malicious activity.

### Guided practical — build a data-source matrix

For one hypothesis, list the evidence required from:
- endpoint process and command line;
- authentication and identity;
- DNS/network flow or PCAP;
- application logs;
- asset inventory and owner;
- time synchronisation and timezone;
- SIEM collection, parsing and indexing.

For every source, select one state: collected and validated; partially collected; unavailable; not configured; or not yet tested. The states have different meanings. For example, "not configured" is a known visibility gap, while "not yet tested" means collection has not been proven.

## Lesson 3 — Execute and report a hypothesis-driven hunt

### Example hypothesis: failed logons followed by a success and new process

Hypothesis: a synthetic lab account may have experienced an unusual sequence of failed authentication, a later success and process creation on the same endpoint.

Required observations:
- authentication failures with account, host and source;
- successful authentication for the same account;
- process-creation event with a user/session relationship;
- consistent source time and timezone;
- asset ownership and expected user activity.

Use the query patterns in [QUERY_WORKBOOK.md](../../labs/soc/QUERY_WORKBOOK.md) as a starting point. Adapt the fields only after inspecting raw events. Correlate by account, endpoint, session where available and a defined time window. A source IP alone may be insufficient behind NAT, VPN or a shared proxy.

### Hunt workflow

1. State the hypothesis and the expected observation.
2. Define the host/account scope and a time window.
3. Confirm each required log source is enabled.
4. Inspect raw event samples and confirm field mappings.
5. Run a baseline query and record the event count.
6. Add one correlation condition at a time.
7. Review matched raw events, duplicates and benign alternatives.
8. Run a benign control query or test event.
9. Record missing telemetry, parser errors and retention limits.
10. State whether the hypothesis is supported, weakened or inconclusive.

### Independent task

Choose one hunt hypothesis and run it against actual CyberQuest lab telemetry. Include:
- hypothesis and expected behaviour;
- query and product/index/table;
- exact time range and timezone;
- event count and relevant raw records;
- correlation keys and join/window logic;
- benign control and false-positive review;
- ATT&CK mapping, if justified;
- result, confidence and limitations;
- next collection or detection improvement.

If the hunt returns no results, prove that the endpoint generated the expected event, the agent/sensor collected it, the parser extracted the required fields and the index retained it before calling the result negative.

### Defensive connection

Pentest exercises create known ground truth. A strong SOC workflow verifies whether an event was generated, collected, parsed, indexed, queried and triaged. An IOC hit or ATT&CK label alone does not prove compromise.

### Evidence and cleanup

Save the source feed version, event file hash, IOC match CSV, validity window, confidence threshold, query, time range, raw-source references, benign control, analyst disposition and limitations. Keep private/customer indicators in approved locations only. Remove temporary exports after the approved retention period. Do not upload CyberQuest indicators or private indicator sets to external enrichment services as part of this lesson.

## References

- MITRE ATT&CK: https://attack.mitre.org/
- STIX 2.1: https://docs.oasis-open.org/cti/stix/v2.1/
- TAXII 2.1: https://docs.oasis-open.org/cti/taxii/v2.1/