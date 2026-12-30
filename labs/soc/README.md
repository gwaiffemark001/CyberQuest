# SOC stack: Wazuh, Zeek, Suricata and real endpoint telemetry

This is the defensive environment for the SOC career path. It should receive telemetry from the owned CyberQuest Linux/Windows targets and private lab traffic, not unrelated home/work devices.

## Architecture

A full deployment may use:
- **Wazuh agents** on Linux/Windows endpoints to collect configured logs and security state.
- **Wazuh manager** to receive agent events, decode/normalise them and apply detection rules.
- **Wazuh indexer** to store and index events.
- **Wazuh dashboard** for searches, alert review, endpoint inventory and configuration.

Zeek provides structured network metadata such as connection, DNS, HTTP and TLS logs. Suricata provides IDS/IPS alerts and EVE JSON event records. Wireshark/TShark are used for packet-level investigation. These tools complement one another; none sees every event.

## Resource planning

A SIEM consumes more resources than the browser course. For a small lab, use a dedicated VM with at least 4 vCPU, 8–16 GB RAM and fast disk as a starting point. Actual Wazuh sizing depends on endpoint count, event rate, indexing/retention and enabled modules. Do not run a full SIEM, two Windows VMs and multiple target containers on a low-memory laptop at the same time. Start the SOC VM only when its modules require it.

## Wazuh deployment

Use the current official Wazuh Docker guide and version-matched instructions. The complete [Wazuh 5.0.0 single-node practical](WAZUH_DOCKER_LAB.md) provides the actual deployment workflow: host preflight, Docker Compose, port restrictions, certificates, credentials, manager/indexer/dashboard health checks, Linux and Windows agent enrollment, real telemetry validation, offline preparation and teardown.

The official Docker documentation currently specifies at least 4 CPU cores, 8 GB RAM and 50 GB disk for a single-node stack. On Linux, vm.max_map_count must be at least 262144. The lab uses Wazuh Docker tag v5.0.0 and 5.x agents; it does not mix 4.x agents or ports into the exercise. A small laptop may need a separate SOC VM or sequential lab schedule.

Never commit generated credentials, enrollment tokens, CA private keys or agent keys. Bind management ports only to the private lab interface and keep the dashboard/API on loopback unless you have a specific, protected management requirement.

Official versioned Docker guide: https://documentation.wazuh.com/current/deployment-options/docker/wazuh-container.html

## Verify the components

On the relevant Wazuh server VM, inspect service states using the unit names documented for the installed version. From the dashboard, confirm the manager, indexer and agents are healthy. On the Linux endpoint, check the agent service and its journal. On Windows, confirm the Wazuh service and event collection.

An agent reporting “active” does not prove useful event ingestion. Generate a harmless test event, find it in the manager/indexer and compare the raw event with the parsed fields.

## Query and detection engineering workbook

Complete [QUERY_WORKBOOK.md](QUERY_WORKBOOK.md) after the first agent is connected. It contains step-by-step investigations and examples for:
- Wazuh event review and custom-rule validation;
- Splunk SPL failed-logon and success-after-failure searches;
- Microsoft Sentinel KQL examples;
- Elastic KQL filters and the distinction from ES|QL aggregations;
- Windows group-change and process telemetry;
- Zeek DNS and Suricata EVE JSON queries;
- positive/negative detection tests, false positives and data-coverage gaps.

The workbook labels product-specific syntax and warns that field names must be verified against your own raw events. Do not copy a query into a different SIEM and assume it will work unchanged.

## Zeek on owned lab traffic

Zeek may be run from a saved PCAP produced by your own lab. Check the installed version and syntax with zeek -h. A common offline workflow is:

~~~bash
mkdir -p evidence/zeek
cd evidence/zeek
zeek -r ../cq-local-traffic.pcap
head -n 10 dns.log
~~~

Zeek writes structured logs to the current output directory. Inspect connection, DNS, HTTP and TLS logs, then correlate the rows with the original PCAP. The capture path is an example; use the actual file you created and preserve its original digest.

Do not capture an unrelated interface or network. Record which sensor/interface saw the traffic and what was outside visibility.

## Suricata on owned lab traffic

Suricata can analyse a saved PCAP without enabling inline blocking:

~~~bash
mkdir -p evidence/suricata
suricata -r evidence/cq-local-traffic.pcap -l evidence/suricata
jq -c 'select(.event_type == "alert")' evidence/suricata/eve.json
~~~

The command reads a local capture and writes derived events into the selected output directory. The PCAP may produce no alerts; that can be a valid result if the capture contains no traffic matching the installed ruleset. Do not infer that the network is secure from an empty alert file.

## Use telemetry created by the Pentest path

When a lesson runs an Nmap scan, web request, Linux permission change, Windows/AD test or wireless duplicate-SSID observation, collect the corresponding logs/PCAP and investigate them here. Record:
- which source emitted the event;
- which fields were actually present;
- which rule or query matched;
- what benign activity might look similar;
- what telemetry was missing;
- the finding, confidence and next action.

Prepared datasets elsewhere in the repository are labelled as training examples. Do not describe them as events from your machine.

## Cleanup and data handling

Stop sensors and temporary captures when finished. Protect Wazuh credentials, certificates, agent keys, EVTX, PCAP and authentication logs. Never commit these secrets or personal/customer records to Git. Keep the SOC VM on the private network and shut it down when not in use.

## Incident response tabletop and live exercise

Use [IR_TABLETOP.md](IR_TABLETOP.md) for an incident-response decision record, synthetic event sequence and a separate live exercise on the disposable cq-linux-target VM. The practical uses reversible account lock/unlock and optional libvirt interface isolation, followed by eradication, telemetry verification and recovery. Synthetic tabletop records are explicitly labelled and are not presented as real endpoint logs.


## Threat-intelligence IOC matching

Use [threat_intel/README.md](threat_intel/README.md) to execute the local-only IOC matcher against a synthetic feed and event set. It handles domain, IP and SHA-256 values, confidence and validity windows without external lookups.


## Digital forensics and evidence acquisition

Use [DFIR_WORKBOOK.md](DFIR_WORKBOOK.md) for Windows EVTX export, Linux journal collection, lab-scoped PCAP capture, powered-off VM disk preservation, The Sleuth Kit, Plaso timelines, Volatility 3 memory analysis, correlation and reporting. The standard-library [case_manifest.py](forensics/case_manifest.py) utility hashes an evidence folder and detects later changes, missing files and unlisted additions.


## Network traffic investigation practical

Complete the [network traffic analysis module](../../curriculum/soc/network-traffic-analysis.md) to capture a bounded local PCAP, inspect TCP/HTTP fields with TShark, follow a TCP stream and create Zeek connection/application metadata. It uses the local Juice Shop instance and loopback only.

## IDS/IPS engineering practical

Complete the [Suricata and Snort module](../../curriculum/soc/suricata-snort.md) to validate the sensor configuration, analyse the saved PCAP, add a narrow local HTTP marker rule, run positive and negative tests and inspect EVE JSON. The required exercise is passive/offline; it does not enable inline blocking.


## Suricata/Snort IDS practical

The signature [rules/cyberquest-http-marker.rules](rules/cyberquest-http-marker.rules) matches one harmless local HTTP User-Agent marker. Follow the three-lesson IDS module to generate positive/negative PCAPs from the loopback Juice Shop service, validate the rule offline in Suricata, inspect EVE JSON and compare Snort 3 parser behaviour. The test must use only the local 127.0.0.1:3000 application.


## Exported telemetry acceptance gate

A running agent is not enough. After you have verified an event in Wazuh, export the relevant JSON Lines data to a private evidence folder and run the standard-library acceptance tool. This checks record shape, timestamp parsing, optional freshness, and optional positive/negative marker evidence. It does not send data anywhere and never rewrites the source file.

For Wazuh, use a bounded export from the SOC VM. Keep the source private because it may contain usernames, hostnames, addresses and security events:

~~~bash
mkdir -p evidence/soc
chmod 700 evidence evidence/soc
sudo cp /var/ossec/logs/alerts/alerts.json evidence/soc/wazuh-alerts.jsonl
sudo chown "$USER":"$(id -gn)" evidence/soc/wazuh-alerts.jsonl
chmod 600 evidence/soc/wazuh-alerts.jsonl
python3 labs/soc/telemetry_acceptance.py \
  --source wazuh \
  --input evidence/soc/wazuh-alerts.jsonl \
  --output evidence/soc/wazuh-acceptance.json \
  --max-age-hours 24
~~~

The Wazuh adapter requires an event timestamp, agent name/ID and rule ID/level. Add the positive-marker option only when your custom rule is expected to turn that harmless marker into an alert. A raw event that is not configured to trigger an alert may correctly be absent from alerts.json; do not interpret that as proof that the agent failed to collect it.

For a Suricata EVE JSON export:

~~~bash
python3 labs/soc/telemetry_acceptance.py \
  --source suricata \
  --input evidence/soc/eve.json \
  --output evidence/soc/suricata-acceptance.json \
  --max-age-hours 24
~~~

The Suricata adapter validates timestamps and event types, and requires alert signature/severity fields on alert records. For Zeek JSON exports, select zeek-conn, zeek-dns or zeek-http; native TSV logs are not accepted as JSONL and must not be renamed to pretend they are JSON.

A successful result means the exported records passed the selected schema and requested checks. It does **not** prove complete log-source coverage, correct sensor placement, perfect detection or absence of threats. Compare the source event, parsed event, alert/rule, endpoint identity and sensor time window manually. Keep raw exports outside Git and preserve the JSON report/hash separately.


## Run the actual YARA marker rule

The local rule and positive/negative sample pair can be executed with the real YARA engine instead of relying only on a static file check:

~~~bash
python3 labs/soc/detection_validation.py \
  --output evidence/soc/yara-validation.json
~~~

This invokes YARA against only the fixed CyberQuest training assets. It reports the engine version and rule/sample hashes, and fails if the positive marker does not match or the benign negative also matches. Missing YARA is reported as a prerequisite failure rather than simulated success. The result validates this small training rule only; it is not evidence of malware coverage or production readiness.
## Cross-source SOC case triage

`case_triage.py` is an offline, analyst-facing first-pass case builder for JSONL exports from Wazuh, Suricata EVE, Zeek conn/dns/http, Sysmon, Windows Security, Linux authentication and auditd. It normalises useful metadata, applies explicit training heuristics, and adds nearby events from the same host or an intersecting network address to a five-minute investigation timeline.

Example (only include exports that exist in your lab):

```bash
python3 labs/soc/case_triage.py \
  --input wazuh=evidence/soc/wazuh-alerts.jsonl \
  --input suricata=evidence/soc/eve.json \
  --input zeek-conn=evidence/zeek/conn.jsonl \
  --input zeek-dns=evidence/zeek/dns.jsonl \
  --input zeek-http=evidence/zeek/http.jsonl \
  --input sysmon=evidence/windows/sysmon.jsonl \
  --input windows-security=evidence/windows/security.jsonl \
  --input windows-system=evidence/windows/system.jsonl \
  --input linux-auth=evidence/linux/ssh-auth.jsonl \
  --input auditd=evidence/linux/auditd.jsonl \
  --output evidence/soc/shift-triage.json
```

Inputs are JSON Lines (one JSON object per line); Zeek must be configured/exported in JSON mode and Suricata EVE must be in JSON Lines format. Export Windows events into normalised JSON Lines with timestamp, host, event_code, user, source_ip, process and command_line fields. Linux journal JSON is accepted, including OpenSSH messages and journal microsecond timestamps. Wazuh exports should preserve `@timestamp`, `agent.name`, `rule.level`, `rule.id`, `data.srcip` and identity fields.

The default training heuristics create review cases for Wazuh rule levels 10+, Suricata alert severity 1–2, three or more authentication failures followed by success for the same host/account/source within ten minutes, Windows privileged-group membership events, and selected process command-line patterns. The JSON case records include source file hashes, event IDs, timeline metadata, priority, confidence, rationale and analyst next steps. Full messages and command lines are not copied into the report.

The five-minute host/IP correlation is context, not proof of causation. A case is a hypothesis for an analyst to validate against raw source records, asset criticality, time zones, collection health and benign explanations. The tool never isolates a host, blocks an address, disables an account, kills a process or modifies source evidence. Reports are created with owner-only permissions.

## Correlate authorised PenTest activity with Zeek

The original `pentest_correlation.py` correlates the legacy loopback baseline. For an authorised manifest-driven assessment (schema 2), use:

```bash
python3 labs/soc/engagement_correlation.py \
  --assessment evidence/pentest-web/authorised-web-RUN.json \
  --zeek evidence/zeek/http.jsonl \
  --output evidence/soc/authorised-web-correlation.json \
  --window-seconds 120
```

Replace the example assessment filename with the actual report name printed by the web runner. The correlation checks run/probe markers, HTTP method/path, pinned destination addresses/port and timestamps. It stores only match counts and report hashes, not raw Zeek records, UIDs, addresses, user-agent values, cookies or bodies. A missing Zeek row means the sensor did not provide matching visibility; it is not proof that the HTTP request never happened.


## Live Zeek + Suricata on the lab network

The optional [live sensor deployment practical](sensor/README.md) installs Zeek and Suricata on the Ubuntu libvirt hypervisor, captures the named `virbr77` lab bridge, and forwards their JSON logs through an enrolled Wazuh 5.x agent to the SIEM manager. It includes a bounded packet-visibility preflight, a harmless HTTP User-Agent marker rule, the Wazuh localfile configuration and a freshness-gated acceptance command that requires both sensors to observe the same recent marker.

Do not assume that a Linux bridge exposes every guest-to-guest unicast frame to a host capture socket. The practical requires a tcpdump visibility check first and documents a mirror/TAP alternative where needed. A running sensor or agent is not proof of end-to-end event ingestion.


## Repeatable Windows endpoint telemetry deployment

Use the Windows endpoint telemetry practical at windows/README.md to install the scoped Sysmon configuration and add Sysmon plus PowerShell Operational event channels to the Wazuh agent on the disposable cq-lab.test Windows guests. The install helper validates the Microsoft signature and Sysmon schema, while the Wazuh helper backs up ossec.conf, disables XML DTD resolution, avoids duplicate channel entries and restarts the agent only when a change is needed. Confirm fresh marker events in the Wazuh dashboard; a running service is not evidence of successful ingestion.


## Detection-engineering regression and release capstone

Complete the [detection-engineering capstone](DETECTION_ENGINEERING_CAPSTONE.md) after the Sigma/YARA lessons. It adds Windows Security group-change, Windows System service-install and Sysmon encoded-PowerShell analytics alongside the original harmless marker rule. The synthetic regression dataset and focused unittest validate the local multi-source case-triage heuristics and include benign process controls. They do not claim that a SIEM received or matched the events; verify raw event ingestion and generated alerts separately.

For a real lab export, include the sources that you actually collected when running labs/soc/case_triage.py. The tool now accepts the windows-system source for Event ID 7045 and records group/member, service and parent-process context without copying full process command lines into reports. An ordinary security-group change is kept distinct from a known privileged-group change.

## Approval-gated incident casebook

Use the [incident-response playbook practical](IR_PLAYBOOK_WORKBOOK.md) with labs/soc/ir_casebook.py. The standard-library utility creates a private case folder, appends a hash-chained JSONL decision ledger, records evidence-file hashes, enforces proposed -> approved -> executed -> verified containment records, and blocks resolved closure until eradication, recovery and lessons are recorded. It never performs a containment command or changes a host. Preserve the final ledger head hash separately and verify the evidence before closing the case.
