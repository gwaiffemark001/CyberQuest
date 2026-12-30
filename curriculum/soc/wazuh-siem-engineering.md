# SOC Analyst: SIEM architecture, Wazuh deployment and investigation

**Execution boundary:** deploy the SIEM on a dedicated SOC VM or isolated lab host. Do not install a full SIEM stack on the daily Kali host without checking disk, RAM and CPU needs. Enrol only CyberQuest lab endpoints. Keep manager credentials, indexer certificates and agent keys out of Git.

## Short forms you may see in this module

You do not need to know these before you begin. Use this table when a short form appears in the instructions. The [CyberQuest beginner dictionary](../../docs/BEGINNER_GLOSSARY.md) explains more terms.

| Short form | Full name and simple meaning |
|---|---|
| **ATT&CK** | **Adversarial Tactics, Techniques, and Common Knowledge** — MITRE's knowledge base of behaviours used by real-world attackers. |
| **CPU** | Central Processing Unit — The main processor that executes program instructions. |
| **EVTX** | **Windows Event Log file format** — The format Windows uses for saved event logs. |
| **HTTP** | **Hypertext Transfer Protocol** — The rules browsers and websites use to exchange requests and responses. |
| **JSON** | **JavaScript Object Notation** — A text format for storing and exchanging structured information. |
| **KQL** | **Kusto Query Language** — A query language used by some security and log-analysis platforms. |
| **OS** | **Operating System** — The main software that manages a computer and its applications. |
| **SIEM** | **Security Information and Event Management** — A system that collects security records from many computers so analysts can search them. |
| **SOC** | **Security Operations Center** — The team that monitors activity and investigates security alerts. |
| **VM** | **Virtual Machine** — A computer created in software that runs inside another computer. |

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

### Beginner checkpoint — decide where the SIEM belongs before installing it

**Where:** a dedicated SOC VM or isolated lab host, not the daily Kali workstation unless its RAM, CPU and disk meet the documented requirements. The preflight commands identify the computer, available memory, disk, CPUs and private network route. `free -h` should show total/available memory; `df -h` shows available storage; `nproc` prints the number of processing units. Compare these values with the pinned deployment guide.

The Wazuh lab uses three central components: manager, indexer and dashboard. The Docker Compose status should show all expected containers running/healthy before endpoint enrollment. A running container alone does not prove agents can connect. Keep the dashboard bound to loopback and allow enrollment/agent ports only from the CyberQuest private network. Do not paste API passwords, certificates or enrollment tokens into Git or shell history.

### Size the monitoring computer before installing anything

A SIEM (Security Information and Event Management) system collects security records from other computers so an analyst can search and compare them. In this course, Wazuh supplies the monitoring server, storage/indexing service and dashboard. These parts use memory, processor time and disk space, so check the dedicated SOC virtual machine before installation.

Run the commands inside the SOC VM:

~~~bash
hostnamectl
free -h
df -h
nproc
ip -br addr
ip route
date -Is
~~~

- hostnamectl identifies the SOC computer.
- free -h shows used and available memory in readable units.
- df -h shows used and available disk space for mounted filesystems.
- nproc shows the number of available processing units.
- ip -br addr lists its network connections and addresses.
- ip route shows how it reaches other networks.
- date -Is prints the local date and time in ISO format.

Record the actual values in the architecture worksheet. Do not copy example memory or disk numbers from another computer. The preflight checks should identify a dedicated lab host, working network and enough disk space for the planned endpoints and retention. If the machine is short of resources, reduce the training deployment or assign a larger dedicated VM before installing the stack.

The deployment section installs the server components. Follow the version-specific Wazuh guide linked by the lesson. A successful installation command is not the same as a healthy monitoring system; later lessons require the dashboard, manager and indexer to be reachable and working.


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

### Beginner checkpoint — enrol one disposable endpoint and prove ingestion

**Where:** install the agent inside cq-linux-target or CQ-WIN01; run central service checks on the SOC host; use the dashboard only after the agent is connected. On Linux, `systemctl status wazuh-agent` should show the service state and `journalctl -u wazuh-agent` shows agent diagnostics. On Windows, `Get-Service WazuhSvc` should show the Wazuh agent service state.

An agent reporting active is not enough. Generate the harmless marker described by the lesson on the endpoint, record its time and host identity, then search the Wazuh dashboard for the exact marker. Confirm the agent name, timestamp and event fields match the source endpoint. If the event is present locally but absent in the dashboard, check agent configuration, channel/file collection, connection logs, time range and indexer ingestion before concluding that collection works.

### Connect one endpoint and prove its events arrive

An agent is a small program installed on a computer being monitored. It reads selected logs and sends them to the Wazuh manager. The manager receives and analyses events; the indexer stores searchable records; the dashboard is where the analyst searches and views them.

On the Linux endpoint, the commands inspect the agent:

~~~bash
sudo systemctl status wazuh-agent --no-pager
sudo journalctl -u wazuh-agent -n 50 --no-pager
sudo systemctl is-enabled wazuh-agent
hostnamectl
date -Is
~~~

- systemctl status shows whether the agent service is running.
- journalctl reads recent messages from the agent service.
- -n 50 limits the display to the last 50 entries.
- is-enabled checks whether the agent is configured to start automatically.
- hostnamectl and date record the endpoint identity and time.

A running service is only one check. It does not prove the manager has received events.

On Windows, Get-Service WazuhSvc checks the agent service. Get-WinEvent reads a few Security events. Compare the endpoint hostname and time with what appears in the Wazuh dashboard.

To prove ingestion, create a harmless marker event on the disposable endpoint, then search the dashboard for the same hostname, event source, event ID and time. If the event appears locally but not in Wazuh, inspect the agent log, connection to the manager, collection channel and time range. Do not say the endpoint is monitored until you can find its records centrally.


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

This lesson also includes two optional specialist extensions near the end: validating an exported telemetry file and confirming that live network-sensor records reach Wazuh. They remain part of Lesson 3 rather than adding untracked lessons.

### Beginner checkpoint — search, test and validate data quality

**Where:** Wazuh dashboard and the SOC host, using only synthetic CyberQuest logs. Search the exact marker/time window first, then inspect parsed fields and rule matches. A raw event is a collected record; an alert is an event that matched a detection rule. It is possible to have a raw event and no alert, and that is not automatically an ingestion failure.

The telemetry-acceptance command checks a saved JSONL export and writes an acceptance report. Its `--source`, `--input`, `--output` and `--max-age-hours` options identify the source type, evidence file, report path and accepted age. A passing result means the export met those checks; it does not prove all endpoint events were captured. Preserve manager/agent logs, input hash, report hash and the exact time window.

### Search an event and test a detection carefully

A detection rule is a condition that tells the monitoring system when a record deserves attention. Before enabling an alert, understand which log source it reads, which fields it expects and what normal activity looks like.

Start by finding the raw event in the dashboard. Search for the endpoint name and a narrow time period. Open the event and identify the original event source, timestamp, account, computer and message. A blank field may mean that the source does not provide that information.

The lesson then tests a synthetic marker rule. A positive test is an event deliberately created to match the rule. A negative test is normal activity that should not match. Both matter: a rule that alerts on every ordinary action is not useful.

Sigma is a common format for writing detections that can later be converted for a particular search platform. The local conversion step does not prove that the resulting rule is running in Wazuh. After conversion, check the backend field names and run the corresponding query against the actual ingested records.

The telemetry acceptance tool in the later section checks a supplied export for freshness, required fields and malformed records. Its --source option identifies the data source, --input selects the export file, --output selects the acceptance report and --max-age-hours sets the maximum allowed age. A pass means the file met those checks; it does not prove every endpoint event is reaching the dashboard. The live network sensor lesson adds a separate packet-visibility and manager-ingestion check.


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

### Optional extension — Validate exported telemetry as evidence

### Validate a saved telemetry export

The telemetry acceptance script checks a file exported from Wazuh. It does not generate events; it reads the supplied evidence and reports whether the expected fields and timestamps are present.

Run it from the CyberQuest repository root:

~~~bash
python3 labs/soc/telemetry_acceptance.py \
  --source wazuh \
  --input evidence/soc/wazuh-alerts.jsonl \
  --output evidence/soc/wazuh-acceptance.json \
  --max-age-hours 24
~~~

- python3 runs the Python script.
- --source wazuh labels the input as coming from Wazuh.
- --input selects the exported JSON Lines file. JSON Lines means one JSON record per line.
- --output chooses where the acceptance report is saved.
- --max-age-hours 24 rejects evidence older than 24 hours.

A successful run creates the report file. Read its status, counts, timestamp coverage and warnings. If the input file is missing, the command cannot validate it. If events are stale or malformed, record that result and collect a fresh, valid export rather than editing the timestamps.

### Live network sensor ingestion

The live sensor extension adds Zeek and Suricata on the Ubuntu virtualisation host. First, the lab guide asks you to confirm that the selected bridge actually sees the test traffic. A bridge is a virtual network switch connecting virtual machines. It does not necessarily show every frame sent between two guests.

Only after the packet visibility test passes should the sensor be installed and the Wazuh agent configured to read the sensor logs. The acceptance step requires a fresh harmless HTTP marker in both sensor outputs, followed by a separate check that the matching records appear in the Wazuh dashboard. A local log file alone is not proof of full ingestion.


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


### Optional extension — Live network sensor ingestion



The [live Zeek/Suricata deployment practical](../../labs/soc/sensor/README.md) adds a real host-side sensor point and Wazuh collection path. It installs Zeek JSON logging and Suricata EVE JSON on the Ubuntu libvirt hypervisor, adds two JSON localfile readers to the enrolled Wazuh agent and checks that a harmless HTTP marker reaches both sensor files inside a recent time window.

The first validation is a bounded tcpdump on the chosen bridge. If the bridge does not see the guest-to-guest test packet, the exercise must stop until an explicit mirror/TAP or different routed capture point is configured. Do not report a sensor as covering traffic it cannot observe. The final acceptance report is counts and hashes only; inspect the original restricted logs and the Wazuh dashboard to validate parsed ingestion.
