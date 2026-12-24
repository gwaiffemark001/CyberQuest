# SOC / Security Operations Analyst — Offline Career Pack

> Original offline curriculum. This is education, not a certification or guarantee of job readiness. Use only fictional datasets or systems explicitly assigned to you.

## Purpose of the role
A SOC analyst turns streams of system and network events into careful, explainable investigations. The job is not to label every alert as an attack. It is to decide what the evidence supports, what remains unknown and what action is safe.

## Complete learning sequence

### 1. Build observability foundations
Understand Windows Event Logs, Linux journald/syslog, DNS, DHCP, proxy, firewall, endpoint and identity events. Learn timestamps, time zones, host identifiers, usernames, source addresses, event IDs and retention. Trace one known action from the endpoint into its local log. A log line is a record from a particular source, not an unquestionable statement of truth.

### 2. Learn triage and correlation
Normalize time while preserving original timestamps. Group related events by host, account, session and time window. A successful login after repeated failures can be suspicious, but it can also be a forgotten password followed by a correct attempt. Seek independent evidence before concluding. Keep the event time separate from collection time and ingestion time.

### 3. Engineer detections
Write a plain-language detection specification before writing a query. Define data source, fields, grouping key, threshold, time window, suppression, expected benign behavior and triage context. Test against labelled positive and benign datasets. Track false positives and missing telemetry rather than tuning solely to reduce alert counts.

### 4. Investigate and respond
Create an evidence timeline, identify likely scope, preserve relevant artifacts, use approved containment procedures and document who approved each action. Recovery and lessons learned matter as much as initial alert handling. An alert is a lead to investigate, not proof of compromise.

### 5. Improve operations
Measure alert quality, false positives, missed coverage, time to triage and repeat incidents. Metrics need definitions and denominators. A lower alert count is not automatically better if visibility was lost. Keep detections versioned and review them when systems or normal user behavior changes.

## Offline practical assignments
- [ ] Triage the bundled fictional authentication log and report failed sign-ins by source and account.
- [ ] Correlate authentication, endpoint and DNS records into a normalized timeline.
- [ ] Write and test a detection for repeated failures followed by a success; include benign tests.
- [ ] Create an incident handoff with facts, hypotheses, confidence, unresolved questions and next steps.
- [ ] Write a small Python report generator and test empty input, malformed lines, duplicate events and timezone offsets.

## Tools and responsible use
Start with the local logs and CSV/JSON files before installing a SIEM. Understand the event fields first. Later, optional tools include Wazuh, Windows Event Viewer, `journalctl`, Wireshark and Python. Do not send real logs or personal data to external services without authorization. MITRE ATT&CK is a vocabulary for describing observed behavior: map a technique only when the evidence supports it.

## Portfolio evidence
A parser with automated tests; a detection specification; a tested alert query; an evidence timeline; a one-page incident report; and a runbook that explains escalation and containment approval.

## Included CyberQuest materials
This pack and the sample logs work offline. Use `labs/python/EXPLANATIONS.md`, `labs/python/sample_auth.log`, `labs/python/training_events.csv`, and Expert Track modules `operator-services-logs`, `python-log-engineering`, `defender-detection-engineering` and `defender-incident-timeline`. The bundled OWASP Logging Cheat Sheet provides additional defensive guidance.

## Study method
For every new term, write a plain-language definition, technical mechanism, realistic example, evidence source, common limitation and defensive action. Try the exercise before reading a solution. Keep original data unchanged and save outputs separately.


## Detailed specialist curriculum

### A. Understand telemetry before alerts

Learn the difference between an event, an alert, an incident, a detection and an indicator. An event is a recorded observation. An alert is a rule or analytic's decision that something deserves attention. An incident is a managed security event with a response process. An indicator is an observable clue, not proof on its own. Learn timestamps, time zones, host identifiers, usernames, process IDs, parent processes, source/destination addresses, ports, event IDs and log-source limitations.

**Offline task:** use the bundled `sample_auth.log`, `training_events.csv` and fictional JSON inventory. Build a field dictionary. Normalize timestamps to UTC, preserve the raw value, group events by account and source, and report what the dataset cannot tell you.

### B. Triage with a repeatable method

1. Read the alert's rule name, logic, severity and data source.
2. Confirm the asset and account are real within the fictional case; check time range and timezone.
3. Build a small event sequence around the alert.
4. Compare with a baseline or known-good activity.
5. Ask what evidence supports and contradicts the alert.
6. Decide whether to close, monitor, escalate or start incident handling according to the supplied playbook.
7. Record your rationale and missing telemetry.

Never label activity malicious only because it is unusual. Consider scheduled jobs, administrative work, shared NAT addresses, service accounts and clock drift.

### C. Detection engineering

Write a detection specification before a query: data source, event fields, match condition, exclusions, grouping window, expected false positives, severity rationale and response action. Create positive and negative test cases. Keep test data synthetic. If using Sigma or another portable rule format, document the backend conversion and validate that required fields actually exist in your events.

**Portfolio artifact:** detection rule, field mapping, positive/negative test table, alert explanation, analyst runbook and a tuning note.

### D. Investigation and response

Construct a timeline from authentication, process, network and application events. Preserve source records. Distinguish first observed time from the actual start of activity. Propose containment only within the fictional exercise and explain service impact. After containment, identify recovery checks and lessons learned.

## Practical lab sequence

| Lab | Input | Your output |
|---|---|---|
| Authentication triage | `sample_auth.log` | Grouped failures, affected account, caveats |
| Event normalization | `training_events.csv` | Normalized CSV plus field dictionary |
| IOC review | `sample_iocs.txt` | Counts, sources and confidence labels |
| Detection test | Your own synthetic events | Rule and true/false positive evidence |
| Incident timeline | Combined synthetic case | Timestamped timeline and response recommendation |

## Competency rubric

A strong analyst can explain the alert logic, quote the exact supporting event fields, correlate independent sources, state alternative benign explanations, explain missing visibility, and produce a concise incident record another analyst can continue. Tool screenshots without an interpretation are insufficient.

## Offline references already in the project

Use the CyberQuest security foundations, networking, Windows events, Python log engineering and Expert Track modules `defender-detection-engineering`, `defender-incident-timeline` and `dfir-evidence-acquisition`. MITRE ATT&CK is a taxonomy reference; tactics describe an adversary's goal and techniques describe ways the goal may be achieved. The supplied curriculum can be studied offline; live threat-intelligence feeds and cloud SIEM accounts are optional, not prerequisites.


## Professional workstation and portfolio practice

Start with the [professional toolkit](../PROFESSIONAL_TOOLKIT.md) and the SOC workflow in [professional workflows](../labs/professional-workflows/README.md). Use the analyst workstation to inventory tools, preserve evidence, summarize SSH/Nginx events, extract candidate IOCs with source-line references, inspect a saved PCAP and correlate the four synthetic evidence sources. Treat every indicator and alert as a lead until corroborated. For an interview-ready artifact, submit an incident timeline, evidence references, relevant Sigma-style detection logic (Sigma is optional and not bundled), false-positive analysis and a concise report using the incident-report template.
