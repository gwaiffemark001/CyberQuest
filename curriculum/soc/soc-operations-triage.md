# SOC Analyst: operations, alert triage and case management

**Execution boundary:** use the CyberQuest synthetic incident data and your own disposable endpoints. The commands in Lesson 1 are read-only. The live exercise in Lesson 2 uses only cq-linux-target and synthetic user cq-ir-demo. Do not isolate a real host, disable a real account or block a production address as a learning exercise.

## Short forms you may see in this module

You do not need to know these before you begin. Use this table when a short form appears in the instructions. The [CyberQuest beginner dictionary](../../docs/BEGINNER_GLOSSARY.md) explains more terms.

| Short form | Full name and simple meaning |
|---|---|
| **AD** | **Active Directory** — Microsoft's system for managing users, computers and access in a Windows domain. |
| **DNS** | **Domain Name System** — The service that looks up computer names and finds their network addresses. |
| **EVTX** | Windows Event Log file format — The file format Windows uses to store exported event logs. |
| **IP** | **Internet Protocol** — The addressing system used to send data between computers and networks. |
| **JSON** | JavaScript Object Notation — A text format for storing and exchanging structured information. |
| **JSONL** | **JSON Lines** — A text format where each line contains a separate JSON record. |
| **NAT** | Network Address Translation — A method a router can use to translate addresses between networks. |
| **PCAP** | **Packet Capture** — A saved record of network packets that can be examined later. |
| **SIEM** | **Security Information and Event Management** — A system that collects security records from many computers so analysts can search them. |
| **SOC** | **Security Operations Center** — The team that monitors activity and investigates security alerts. |
| **SSH** | **Secure Shell** — A secure way to sign in to and manage another computer over a network. |
| **TCP** | **Transmission Control Protocol** — A network method that establishes a connection and checks that data arrives in order. |
| **UDP** | **User Datagram Protocol** — A network method that sends packets without setting up a TCP-style connection. |
| **UTC** | **Coordinated Universal Time** — A common time reference used to compare events across locations. |
| **VM** | **Virtual Machine** — A computer created in software that runs inside another computer. |
| **XML** | Extensible Markup Language — A structured text format that uses named tags to store data. |

## Learning outcomes

By the end of the module you will be able to:
1. describe the SOC function, analyst responsibilities, escalation and evidence handoff;
2. distinguish telemetry, raw events, normalized events, detections, alerts and incidents;
3. validate an alert by tracing it to its source event and checking parsing, time and asset context;
4. build an evidence-backed timeline using host, user, network and process identifiers;
5. prioritize work using impact, asset criticality, identity privilege, exposure and confidence;
6. create, update, escalate and close a case with reproducible notes;
7. distinguish confirmed facts, assumptions, hypotheses and unknowns;
8. carry out a controlled triage investigation on a disposable endpoint and restore it to baseline.

## Technical model — how a SOC works

A Security Operations Centre is a people, process and technology function. A SIEM is one tool in that function, not the SOC itself.

A typical workflow is:

1. **Telemetry generation:** endpoints, identity providers, applications, cloud platforms and network sensors emit records.
2. **Collection:** agents, APIs, syslog forwarders and sensors gather the records.
3. **Transport:** events move to the SIEM, data lake or log platform.
4. **Normalization:** parsers map vendor-specific fields to consistent fields.
5. **Detection:** rules, correlation, thresholds and threat context identify suspicious patterns.
6. **Alert triage:** an analyst validates the alert, checks context and decides what to investigate.
7. **Case management:** evidence, decisions, ownership, escalation and status are recorded.
8. **Response:** authorised responders contain, eradicate and recover.
9. **Improvement:** detection logic, data coverage and playbooks are updated from the findings.

An agent marked Active does not prove that the expected event channel is configured or that events reach the indexer. A rule that parses successfully does not prove that it detects the right behaviour. An alert is an analytic result, not a conclusion about intent.

### L1, L2 and incident-response responsibilities

The titles vary by employer, but a common division is:

- **Tier 1 / first-line analyst:** validate alert quality, enrich asset/user context, remove obvious false positives, create a case and escalate unresolved or high-impact activity.
- **Tier 2 / investigator:** correlate multiple sources, scope affected assets and identities, investigate process/network activity, identify likely root cause and recommend containment.
- **Incident responder / lead:** coordinate response decisions, evidence collection, containment, eradication, recovery and communications.
- **Detection engineer:** improves rules, field mappings, thresholds and coverage using positive and negative tests.

Do not confuse job title with authority. A Tier 1 analyst may recommend account suspension without having permission to perform it. The case must state who approved and who executed the action.

### Alert triage: the seven checks

For every alert, answer:

1. **Source:** which sensor, agent, channel, parser and rule produced it?
2. **Event:** can you locate the original raw record, not just the alert card?
3. **Asset:** which device, owner, network segment and business service are involved?
4. **Identity:** which account, role, session and source address are involved?
5. **Time:** what is the source time, timezone, ingestion time and possible clock drift?
6. **Behaviour:** what happened before and after the event, and what benign explanation exists?
7. **Decision:** what is known, what remains unknown, what is the impact, and who owns the next action?

### Priority is not the same as alert severity

A SIEM vendor severity is a property of its rule. Case priority should also consider the actual asset and business context. Use the following classroom scheme as a consistent exercise, not as a substitute for an employer's incident policy:

| Priority | Typical interpretation | Required analyst action |
|---|---|---|
| P1 Critical | Credible ongoing compromise of a critical service, privileged identity or safety-critical system | Immediate escalation to incident lead; preserve evidence and follow the approved response plan |
| P2 High | Strong evidence of harmful activity or significant exposure, but no confirmed critical-service impact | Prompt investigation and escalation to the service/security owner |
| P3 Medium | Suspicious or policy-relevant activity with limited known impact or material uncertainty | Investigate during the current shift and document gaps |
| P4 Low | Informational, low-impact or likely benign activity requiring a record or tuning | Document, close or tune after validation |

A high alert count does not automatically mean high priority. One credible event on a domain controller may deserve more attention than many failed logons on an isolated practice VM.

## Lesson 1 — Validate an alert and reconstruct the first timeline

### Beginner checkpoint — identify the analyst host and collect context, not conclusions

**Where:** Kali/analyst VM for Linux records; use PowerShell on the disposable Windows VM for Windows Security events. The first commands record UTC time, timezone, hostname and network addresses. `journalctl --utc --since "30 minutes ago"` reads recent journal entries in UTC; `-u ssh` limits them to the SSH service. `last -ai) lists recorded sign-in sessions, and `who) shows users currently logged in.

The outputs depend on which services ran and which logs are retained. An empty journal query does not prove that no login happened. Confirm the real SSH unit name (`ssh` or `sshd)), choose a time window that includes your test and inspect the Windows Security log separately. For Windows, IDs 4624 and 4625 represent successful and failed logons. Record the source, time, account, host and exact message; do not treat the alert's wording as a confirmed fact until the source record supports it.

### First understand what an alert is asking you to check

A security alert is a warning that a monitoring tool noticed something worth checking. It is not automatically proof of an attack. Your first job is to find the original record and check the time, computer, account and activity.

Start on the analyst computer (the computer where you are reading the evidence):

~~~bash
date -u --iso-8601=seconds
timedatectl status
hostnamectl
ip -br addr
~~~

These commands record when and where the analyst's notes are being made. UTC means Coordinated Universal Time, a common time reference. It helps you compare records from different computers that may use different local timezones.

The next commands read recent Linux activity:

~~~bash
journalctl --utc --since "30 minutes ago" --no-pager
journalctl -u ssh --since "30 minutes ago" --no-pager
last -ai | head -n 20
who
~~~

- journalctl reads the system journal.
- --utc asks it to display times in UTC.
- --since limits the output to the recent time window.
- -u ssh selects messages for the SSH service.
- last -ai shows recent sign-in records and the remote address where available.
- who shows users currently signed in.
- head -n 20 limits the display to the first twenty lines.

Look for the time, username, remote address and whether the event says accepted or failed. A failed login is a fact; it does not by itself mean an attacker succeeded.

The Windows example uses Get-WinEvent to read Security events 4624 (successful logon) and 4625 (failed logon). -MaxEvents 30 limits the number returned. Select-Object shows the time, event ID, computer and message. Run it only inside the disposable Windows VM. If no matching entries appear, check whether the Security log has recent events and whether the query time window is correct. Never invent a log entry to fill a gap.


### Command walkthrough — confirm the analyst host and source data

On the analyst VM:

~~~bash
date -u --iso-8601=seconds
timedatectl status
hostnamectl
ip -br addr
~~~

- date -u records UTC wall-clock time. --iso-8601=seconds selects an unambiguous timestamp format.
- timedatectl status reports timezone and time synchronisation details.
- hostnamectl identifies the analyst workstation.
- ip -br addr lists addresses in brief form. It does not scan the network.

On the Linux endpoint under investigation, inspect the source journal without changing it:

~~~bash
hostnamectl
date -u --iso-8601=seconds
journalctl --utc --since "30 minutes ago" --no-pager
journalctl -u ssh --since "30 minutes ago" --no-pager
last -ai | head -n 20
who
~~~

- --utc displays timestamps in UTC.
- --since "30 minutes ago" bounds the query.
- --no-pager prints directly instead of opening an interactive pager.
- -u ssh filters records from the SSH service unit. Some distributions name it sshd; check the actual unit with systemctl list-units.
- last -a includes the remote host column and -i displays numeric addresses where available.
- who displays currently logged-in sessions.

On Windows CQ-WIN01, inspect recent authentication records:

~~~powershell
hostname
Get-Date -Format o
Get-TimeZone
Get-WinEvent -FilterHashtable @{LogName='Security'; Id=4624,4625} -MaxEvents 30 |
  Select-Object TimeCreated,Id,MachineName,Message
~~~

- Get-Date -Format o prints an ISO 8601 timestamp.
- Get-TimeZone identifies the configured time zone.
- Get-WinEvent filters the Security channel by event IDs 4624 and 4625.
- -MaxEvents bounds the result set.
- Select-Object chooses the most relevant fields for the first review.

A 4624 event is a successful logon and 4625 is a failed logon. Inspect the logon type, target account, source address and status/substatus in the raw event. The event IDs alone do not tell you whether the activity was authorised.

### Worked triage example

Suppose the dashboard shows:
- several failed logons for cq-ir-demo;
- one later successful logon;
- a process event on the same host;
- a DNS event from a second endpoint.

That sequence is a hypothesis, not proof of compromise. The analyst must verify:
- the events come from the same host and identity;
- the source IP is accurate and not a proxy/NAT address;
- the process event belongs to the same logon session;
- the DNS event is causally related rather than merely close in time;
- the account belongs to the lab and not a real person;
- clocks and ingestion delays are understood.

### Guided practical — trace one alert to source evidence

Use the synthetic incident records in labs/soc/incident-scenario/synthetic-events.jsonl and the live endpoints only where the practical explicitly asks.

1. Open one event from the JSONL file and record its event_id, timestamp, host, account and event_type.
2. Find the matching source record on the actual VM only if that event came from a live test. The synthetic file does not represent real endpoint telemetry.
3. Record source time and timezone separately from ingestion time.
4. Identify one benign explanation that could produce the same event.
5. Decide what extra event or data source would strengthen or disprove the hypothesis.

### Evidence classification

Mark each statement in your notes with one of these labels:
- **Observed:** directly present in a raw event, packet or file.
- **Corroborated:** independently supported by more than one source.
- **Inferred:** a logical interpretation based on the available facts.
- **Unverified:** plausible but not yet supported.
- **Unknown:** evidence is unavailable or insufficient.

Never rewrite an inference as an observed fact.

## Lesson 2 — Prioritise, open a case and perform controlled triage

### Beginner checkpoint — preserve a bounded window before opening a case

**Where:** analyst VM for evidence exports; use only the case ID and synthetic incident source in this module. The `journalctl --since ... --until ...` command should use the actual test window and writes a private copy to the named evidence file. `sha256sum) prints the digest; `stat) shows size and timestamps. An empty or zero-byte file means the time range/source may be wrong, so inspect it before case creation.

The PowerShell `wevtutil epl) command exports the Windows Security channel into an EVTX copy; `Get-FileHash) records its SHA-256 value. These are copies: neither command clears the source log. Preserve the original export separately from any redacted working copy. A case priority is a decision based on impact, likelihood, confidence and business context; it is not the same as the severity number attached to one alert.

### Open a case and collect only the required time window

A case is the record where an analyst tracks one investigation. It should identify the alert, target computer, time window, evidence, current status, decisions and next owner.

The Linux export command creates a private folder, saves journal records between the stated start and end times, calculates a file fingerprint and shows its metadata:

~~~bash
umask 077
mkdir -p evidence/CQ-TRIAGE-001/original
journalctl --utc --since "2026-12-30 08:00:00" --until "2026-12-30 08:30:00" --output=short-iso-precise > evidence/CQ-TRIAGE-001/original/linux-window.log
sha256sum evidence/CQ-TRIAGE-001/original/linux-window.log
stat evidence/CQ-TRIAGE-001/original/linux-window.log
~~~

- umask 077 makes new files private by default.
- mkdir creates the case folder.
- --since and --until select the exact collection window.
- --output=short-iso-precise asks for precise timestamps.
- > writes the records to the named file.
- sha256sum calculates its digital fingerprint.
- stat shows the file's size, owner and modification time.

The file may be empty if no journal records match that time range. Check the system clock and whether the time window is correct; do not widen it without documenting why.

The Windows example uses wevtutil to export the Security event channel to an EVTX file. EVTX is the Windows Event Log file format. Get-FileHash then calculates a SHA-256 fingerprint for that exported file. The /ow:true option allows the named output file to be overwritten, so use a new private case folder and confirm the path before running it. Do not export logs from a personal or production computer for this exercise.

When prioritising an alert, state what is confirmed, what is suspected and what is unknown. Severity should reflect the affected asset, account privileges, evidence of success and possible impact. Do not label every failed login as a confirmed compromise.


### Case record fields

A useful case record includes:
- case ID, analyst, opened time, current status and priority;
- alert name, rule ID/version, source and detection time;
- asset identifier, hostname, owner, business function and exposure;
- account, role, session and source/destination address;
- original event references and evidence hashes;
- investigation questions, actions and results;
- confirmed facts, hypotheses, unknowns and benign explanations;
- decision owner, escalation path and containment approval;
- remediation, retest, closure reason and lessons learned.

### Command walkthrough — collect only the evidence window

On Linux, create a small evidence export without altering the source journal:

~~~bash
umask 077
mkdir -p evidence/CQ-TRIAGE-001/original
journalctl --utc --since "2026-12-30 08:00:00" --until "2026-12-30 08:30:00" --output=short-iso-precise > evidence/CQ-TRIAGE-001/original/linux-window.log
sha256sum evidence/CQ-TRIAGE-001/original/linux-window.log
stat evidence/CQ-TRIAGE-001/original/linux-window.log
~~~

Replace the example time window with the actual case interval. umask 077 creates owner-only files by default. The export is a copy of selected records, not the original journal database. Hash the export and record the acquisition time.

On Windows, export the relevant channel without clearing it:

~~~powershell
New-Item -ItemType Directory -Path C:\CQ-TRIAGE-001 -Force
wevtutil epl Security C:\CQ-TRIAGE-001\Security.evtx /ow:true
Get-FileHash C:\CQ-TRIAGE-001\Security.evtx -Algorithm SHA256
~~~

wevtutil epl exports an Event Log channel to EVTX. /ow:true permits overwriting an earlier export file. It does not clear the Security log. Never use wevtutil cl for this exercise.

### Guided practical — case cq-ir-demo

Use cq-linux-target and the synthetic account cq-ir-demo. Do not create this account on your daily Kali host.

1. Confirm the hostname and VM identity.
2. Generate one failed login and one successful login using the lab's own test account.
3. Inspect the journal/authentication records.
4. Create a case record and assign P3 or another priority with a written reason.
5. Check whether any successful logon is followed by a sudo action or new process.
6. Record evidence gaps, such as missing auditd records or missing source IP.
7. Recommend one next action and name the role that must approve it.

Do not disable the account during this lesson. The account-lock action is covered separately in the Incident Response module.

### Case status and escalation

Use explicit case states so another analyst can understand what remains:
- New: alert not yet validated.
- Triage: source and context being checked.
- Investigating: a hypothesis is being tested across sources.
- Escalated: a decision or specialist action is required.
- Contained: an approved containment action has been completed and verified.
- Remediating: root cause is being corrected.
- Monitoring: recovery is complete but recurrence is being watched.
- Closed: evidence, decision and closure reason are recorded.

A closed case must still preserve its evidence references and lessons. Do not close a case merely because the alert stopped firing; the source may have stopped reporting.

## Lesson 3 — Correlate events and hand over the case

### Beginner checkpoint — create a defensible handoff from multiple sources

**Where:** analyst VM for Linux process/socket inspection; use the relevant Windows/Sysmon/Zeek/Suricata JSONL inputs from the lab for the correlation tool. `ps -eo pid,ppid,user,lstart,cmd --forest) prints process IDs and their parent-child relationships; `ss -tupna) shows current TCP/UDP sockets and process information where permitted; `systemctl --type=service --state=running) lists running services.

A process tree or socket snapshot is current-state evidence, not proof of what happened earlier. Compare the timestamps, account, PID, executable path and endpoint address with event records. The triage tool should produce a JSON report in the output directory named in the command. Open that report and verify each case points back to its input source and line/event. The handoff should state confirmed facts, the next unanswered question, who owns it, and what evidence is missing.

### Correlate the records and write a useful handoff

Correlation means comparing separate records to see whether they describe the same activity. For example, a failed sign-in, a later successful sign-in and a new process may be related if they involve the same account and computer within a short time window.

The process command displays a tree:

~~~bash
ps -eo pid,ppid,user,lstart,cmd --forest | head -n 40
ss -tupna
systemctl --type=service --state=running --no-pager
~~~

- ps lists running processes.
- -e selects all processes.
- -o chooses the columns: process ID, parent process ID, user, start time and command.
- --forest draws parent/child relationships with indentation.
- ss displays network sockets; -t selects TCP, -u selects UDP, -p shows process information and -n displays numeric addresses.
- systemctl lists running services.

The parent process ID helps you find which program started another program. A listening port identifies a program waiting for a connection; it does not prove that a connection was successful.

The case_triage.py command combines local evidence sources into one summary. Each --input option names a source and file. --output chooses where the summary is saved. The resulting JSON report groups related records and provides case context. Counts may be zero if the input file is missing or no record matches. Read warnings and source coverage before deciding that nothing happened.

The final handoff should include the alert, relevant timeline, original evidence names and hashes, confirmed facts, assumptions, missing data, current case status and the next person responsible. A good handoff tells the next analyst exactly what to check next without overstating the conclusion.


### Technical model

Correlation uses stable context:
- hostname or agent ID;
- user or security identifier;
- process GUID or PID plus creation time;
- source/destination address and port;
- session/logon ID;
- event time and timezone;
- request ID, transaction ID or trace ID where available.

PID values can be reused. Similar usernames on different systems may represent different identities. IP addresses may be shared through NAT or proxies. Correlation should retain the original field values so an analyst can audit the join.

### Command walkthrough — inspect a process tree and listening sockets

On Linux cq-linux-target:

~~~bash
ps -eo pid,ppid,user,lstart,cmd --forest | head -n 40
ss -tupna
systemctl --type=service --state=running --no-pager
~~~

- ps -e selects all processes; -o chooses columns; --forest draws the parent/child tree.
- ss -tupna lists TCP/UDP sockets, numeric addresses and all states; process information may require sudo.
- systemctl lists running service units.

Use these outputs as a live triage snapshot. They are not historical records. Record the acquisition time.

### Guided practical — evidence-led handoff

Prepare a handoff containing:
1. case ID and priority;
2. one-sentence incident question;
3. affected endpoint and synthetic account;
4. a five-row UTC timeline with the original source time preserved;
5. the strongest confirmed fact;
6. the leading hypothesis and one benign alternative;
7. missing telemetry and the next evidence request;
8. the next action, responsible role and approval required.

A receiving analyst should be able to continue the investigation without asking you to explain what your notes meant.

### Independent task

Build a timeline from one Linux authentication event, one sudo/audit event and one process event. If you lack one of these sources, show the gap and propose how to enable the appropriate telemetry. Do not invent a missing row.

### Defensive connection

The Penetration Testing path produces known activity through Nmap, SSH, Linux permission changes, Windows/AD actions, wireless assessment and web testing. The SOC analyst should trace those actions through the correct source, parser, query and case workflow. The aim is not to label every test as malicious; it is to identify what happened and explain the security context.

### Evidence and cleanup

Keep redacted case notes, original event references, export hashes, query text, tool versions and final decision. Do not store passwords, cookies, private keys or unrelated personal records. Remove only temporary exports when the retention/cleanup plan allows it. Preserve original source logs.

## Independent task — full alert-triage assessment

Using a new synthetic scenario or a known benign Pentest action, submit:
- alert/source/asset/identity summary;
- raw event and parser field comparison;
- UTC timeline with time zone notes;
- priority and justification;
- a false-positive hypothesis;
- missing telemetry;
- next action, decision owner and escalation path;
- closure criteria and evidence retention plan.
## Practical extension — build a triage case from multiple event sources

Use `labs/soc/case_triage.py` to build an offline first-pass case set from your own exported JSONL records. Supported source labels are `wazuh`, `suricata`, `zeek-conn`, `zeek-dns`, `zeek-http`, `sysmon`, `windows-security`, `linux-auth` and `auditd`. Each input is one JSON object per line; Zeek and Suricata should be configured for JSON output. Do not pass raw EVTX, PCAP or a JSON array to this JSONL reader.

Example with Windows and network data:

~~~bash
python3 labs/soc/case_triage.py \
  --input windows-security=evidence/windows/security.jsonl \
  --input sysmon=evidence/windows/sysmon.jsonl \
  --input zeek-conn=evidence/zeek/conn.jsonl \
  --input suricata=evidence/soc/eve.json \
  --output evidence/soc/shift-triage.json
~~~

For Windows exports, build normalised JSONL records from selected event XML data rather than saving full rendered messages. A record may include `timestamp`, `host`, `event_code`, `user`, `source_ip`, `process` and `command_line`. The tool accepts common Windows Security/Sysmon field names and Linux journal JSON. For Linux, an SSH journal export can be created without modifying the endpoint:

~~~bash
journalctl --utc -u ssh --since "2 hours ago" --output=json > evidence/linux/ssh-auth.jsonl
~~~

On systems where the unit is named `sshd`, substitute that unit. Journal microsecond timestamps and common OpenSSH failed/accepted login messages are recognised. Use a copy in the analyst evidence folder, not the live log file.

Default detections are intentionally transparent: high Wazuh level, high/medium Suricata severity, repeated authentication failures followed by success, Windows privileged group membership changes, and selected encoded/download-execution process patterns. Cases receive surrounding events from the same host or intersecting IP in a five-minute window. The timeline is investigative context; temporal proximity is not proof of causation. Each case includes confidence, rationale, related event IDs and next steps. Reports omit raw messages and full command lines and are written with owner-only permissions.

The tool does not contain or remediate a host, block an address, disable an account, terminate a process or change firewall rules. The analyst must validate raw evidence, asset/identity context, clock synchronisation, sensor coverage and benign explanations, then follow the organisation's approval/escalation process. “No detections” means no match in this small selected rule set, not “no incident”.
