# SOC Analyst: SIEM architecture, Wazuh deployment and investigation

**Execution boundary:** deploy the SIEM on a dedicated SOC VM or isolated lab host. Do not install a full SIEM stack on the daily Kali host without checking disk, RAM and CPU needs. Enrol only CyberQuest lab endpoints. Keep manager credentials, indexer certificates and agent keys out of Git.

## Learning outcomes

You will explain the collection and analysis pipeline; choose a single-node or distributed topology; install a version-matched Wazuh stack; enrol Linux and Windows lab endpoints; verify raw event arrival and parser output; write and test saved searches and custom rules; and document data coverage and failure modes.

## Technical model: from endpoint to alert

A SIEM workflow contains several distinct stages:

1. **Generation:** an operating system, application, identity provider or network sensor creates an event.
2. **Collection:** an agent, syslog forwarder or sensor reads the source.
3. **Transport:** the event is sent across a configured channel.
4. **Decoding/parsing:** the receiver identifies the format and extracts fields.
5. **Enrichment:** asset, identity, reputation or business context may be attached.
6. **Detection:** rules correlate fields, sequences, thresholds and context.
7. **Storage/search:** events and alerts are indexed with timestamps and retention.
8. **Triage:** an analyst validates the alert against raw evidence and surrounding activity.
9. **Case/response:** the analyst records decisions, containment and recovery.

A green agent status proves only part of this path. It does not prove that the correct log channel is enabled, that an event is arriving, that fields are parsed correctly or that a detection rule is effective.

### Wazuh components

- **Agent:** collects configured logs, file-integrity events, security configuration and other endpoint telemetry.
- **Manager:** receives agent events, decodes them, applies rules and manages agent communication.
- **Indexer:** stores and indexes alerts/events for search.
- **Dashboard:** supports health checks, event review, queries and configuration.
- **Integration points:** Sysmon, Windows Event Channels, Linux journald/auditd, syslog, vulnerability detection and other supported sources.

The supported components and installation workflow change by release. Choose a version, record it, and use the matching official Wazuh installation and compatibility documentation. Never mix version-specific commands from different releases.

## Lesson 1 — Size and isolate the SOC deployment

### Real deployment practical

Follow [labs/soc/WAZUH_DOCKER_LAB.md](../../labs/soc/WAZUH_DOCKER_LAB.md) to deploy the version-pinned Wazuh 5.0.0 manager, indexer and dashboard. It includes real Linux and Windows agent enrollment, certificates, port restrictions, event verification and cleanup. Complete the host preflight before starting Docker; the minimum single-node requirement is a real resource constraint, not a suggestion for a low-memory workstation.


### Command walkthrough — measure the SOC VM before deployment

Run these checks inside the dedicated SOC VM before installing components. They report local capacity, interfaces and time; they do not install or modify the SIEM. Save the actual output as your preflight evidence and compare it with the selected Wazuh release's official requirements.


### Preflight — SOC VM

~~~bash
hostnamectl
free -h
df -h
nproc
ip -br addr
ip route
date -Is
~~~

Record hostname, memory, disk capacity, CPU count, addresses, routes and clock. The initial CyberQuest planning estimate is 4 vCPU and 8–16 GB RAM for a small learning deployment; this is not a guarantee of sufficient capacity. Actual requirements depend on endpoint count, event rate, enabled services and retention. Keep the SOC VM on the private CyberQuest network.

### Architecture worksheet

Draw the manager, indexer, dashboard, agent endpoints, management network and data paths. Label:
- which endpoint emits each source event;
- which service collects it;
- transport protocol and required destination port;
- which interface is reachable from each subnet;
- which certificate or agent identity authenticates the connection;
- which retention period applies;
- how the stack is backed up and restored.

Bind management interfaces to a private address or localhost. Do not expose the dashboard or indexer directly to the internet.

### Deployment

Use the current official installation workflow for the selected Wazuh release:
https://documentation.wazuh.com/current/quickstart.html

Before installation, verify the documented OS, memory, disk and port requirements. Record package versions, image digests (if containers are used), certificate fingerprints and component health. Keep generated credentials in a password manager or private lab secret store, never in a repository or screenshot.

### Guided practical

Deploy one supported topology and document every service. Verify manager, indexer and dashboard independently. Capture service health output and confirm each component is reachable only on the intended lab interfaces.

## Lesson 2 — Agent enrolment and prove ingestion

### Linux endpoint

Install the agent using the selected version's official package instructions. Then inspect:

~~~bash
sudo systemctl status wazuh-agent --no-pager
sudo journalctl -u wazuh-agent -n 50 --no-pager
sudo systemctl is-enabled wazuh-agent
hostnamectl
date -Is
~~~

If the unit name differs for the package version, inspect installed unit files rather than guessing. Review the agent configuration to confirm the manager address and the log sources enabled for this lesson. Do not publish the agent key.

### Windows endpoint

In elevated PowerShell on CQ-WIN01:

~~~powershell
Get-Service WazuhSvc
Get-WinEvent -LogName Security -MaxEvents 10 | Select-Object TimeCreated,Id,ProviderName,MachineName
Get-Date -Format o
~~~

Confirm that the Wazuh service is running and that the Security log contains the event source you intend to collect. Configure channels using the official agent procedure for the selected release.

### Prove the whole pipeline

1. Confirm the endpoint appears in the manager with the expected name and address.
2. Generate a harmless event in a source channel configured for collection.
3. Record the event's source timestamp and event identifier locally.
4. Search for that event in the dashboard/indexer.
5. Open the raw event and the parsed fields.
6. Compare source time, manager time and indexed time.
7. Record missing fields, parser errors, clock offset or delay.

A service reporting active does not prove event ingestion. A dashboard event without a known source record is not yet a validated end-to-end test.

### Guided practical

Create one Linux authentication event using the lab account and one Windows process or logon event on the lab client. Find both raw events in the SIEM. Record source, host, user, event ID, time, parser and field mapping. Do not generate repeated failed logons against shared accounts.

## Lesson 3 — Search, detection rules and quality assurance

### Search before alerting

Use the SOC query workbook:
- labs/soc/QUERY_WORKBOOK.md

It contains worked Wazuh investigation steps and examples for Splunk SPL, Microsoft Sentinel KQL, Elastic KQL/ES|QL, Zeek and Suricata. These examples are deliberately labelled by product because the languages and field names are not interchangeable.

Start from one raw event. Confirm the exact index/data view, source table, event provider, timestamp, hostname, principal and source address. Then write the smallest query that selects that event. Add grouping or correlation only after the field names are verified.

### Detection engineering process

For every analytic:
1. Write a hypothesis in plain language.
2. Identify the source event and required fields.
3. Create one harmless positive test case.
4. Create one benign negative test case.
5. Write the query or rule.
6. Run both cases and inspect raw events.
7. Tune threshold and time window with a stated reason.
8. Document false positives, blind spots, owner and version.
9. Define the next analyst action.

### Guided practical — synthetic marker rule

Use a dedicated training log configured for collection. Add the narrow CQ-SOC-TRAINING-MARKER custom rule from labs/soc/QUERY_WORKBOOK.md after checking the rule ID is unused and validating syntax with the official tool for your Wazuh version. Generate one positive marker line, confirm the raw event and alert, then generate a benign line without the marker. The benign line must not trigger the rule.

### Independent task

Build a correlation hypothesis for three events in your lab: a failed authentication, a successful authentication for the same synthetic account, and a process event on the same endpoint. State which fields join the events, what time interval is defensible and what could create false correlation. Do not write an alert until raw field availability is verified.

## Data quality and failure modes

A missing event can mean:
- the endpoint did not generate it;
- the local audit policy/channel is disabled;
- the agent does not collect the source;
- the agent is disconnected;
- transport is blocked or delayed;
- the manager decoder does not recognise the format;
- the indexer rejected or delayed the event;
- the dashboard query uses the wrong index, time range or field;
- a retention policy has removed it.

An empty alert search is not proof that the network is safe. It may show that there was no matching traffic, no visibility, no collection, no parser or no rule.

## Defensive connection

Use telemetry created by the Penetration Testing path: local Nmap discovery, web requests to Juice Shop, a harmless Windows group change, Linux permission repair and the owned wireless lab. The SOC task is to determine what the endpoint and sensors actually observed. Correlate application, endpoint, identity and network events. Avoid treating an ATT&CK technique label as evidence.

## Evidence and cleanup

Record Wazuh version, topology, endpoint IDs, source channel, test event identifier, raw/parsed comparison, query/rule version, positive and negative test results, false positives, blind spots and cleanup. Keep credentials, certificates, agent keys, identity inventories, EVTX and customer logs outside Git. Stop the stack before snapshotting the VM.

## Lesson 4 — Validate exported telemetry as evidence

Use the local telemetry acceptance gate documented in labs/soc/README.md after the source event is visible. Export a representative Wazuh alert, Suricata EVE JSON or Zeek JSON dataset and run labs/soc/telemetry_acceptance.py using the matching adapter. It checks required fields, explicit/valid timestamps, optional event freshness and positive/negative training markers. It writes a private JSON summary with source hash and does not store raw events in the report.

A pass confirms only that the supplied export meets the selected schema and checks. It does not prove that every endpoint channel is enabled, every event arrived, a detection is effective or the sensor can see all traffic. Document missing event sources, disabled channels, clock drift, parsing differences, false positives and blind spots in the SOC handover.

Example for the Wazuh alert export:

~~~bash
python3 labs/soc/telemetry_acceptance.py \
  --source wazuh \
  --input evidence/soc/wazuh-alerts.jsonl \
  --output evidence/soc/wazuh-acceptance.json \
  --max-age-hours 24
~~~

Do not add the positive-marker option unless the lab rule is configured to generate an alert for that marker. Store raw exports and reports locally with restricted permissions; never commit endpoint telemetry or credentials to Git.
