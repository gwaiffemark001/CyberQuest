# SOC Analyst: IDS/IPS engineering with Suricata and Snort

**Execution boundary:** use a PCAP created from loopback traffic to the local CyberQuest Juice Shop or from the isolated CyberQuest VM network. The required exercise is offline analysis. Do not enable inline blocking on a home/work interface. Do not attach an IPS to a shared network as a training exercise.

## Learning outcomes

You will:
1. distinguish passive IDS monitoring from inline IPS enforcement;
2. explain sensor placement, packet visibility and capture loss;
3. validate a Suricata configuration and identify loaded rules;
4. process a saved PCAP and interpret EVE JSON;
5. write a narrow Suricata rule with protocol, flow, sticky buffer, content, SID and revision;
6. test positive and negative captures and explain false positives;
7. understand Snort rule structure and how to keep vendor/tool-specific syntax separate;
8. correlate IDS alerts with PCAP, endpoint and application evidence;
9. document rule version, performance, test results and rollback.

## Technical model

### IDS versus IPS

An **Intrusion Detection System (IDS)** observes traffic and reports activity that matches rules or behavioural logic. It does not normally block the flow.

An **Intrusion Prevention System (IPS)** is placed inline or connected to a blocking control. It can drop, reject or modify traffic. A false positive can interrupt a legitimate service. Start with offline PCAP analysis and passive monitoring. Inline mode is outside this lesson's required practical.

### Sensor placement and visibility

A network sensor only analyses packets it can see:
- a sensor on a VM bridge sees traffic traversing that bridge;
- a loopback capture sees local host traffic routed through loopback;
- a switch mirror/SPAN port sees only the configured mirrored traffic;
- a sensor on one side of NAT sees translated addresses while the other side may see private addresses;
- TLS encryption hides application contents from a passive sensor unless an approved decryption design exists.

Document interface, VLAN, direction, capture filter, packet drop count, time range and known blind spots. An empty alert file may mean no rule matched, no traffic was captured or the sensor could not decode the protocol.

### Suricata EVE JSON

EVE JSON is Suricata's structured event output. Depending on configuration, event_type may include alert, flow, dns, http, tls, fileinfo, anomaly or stats. An alert contains a signature ID, message, category, severity and flow/packet context. A rule match is an analytic decision, not proof of an incident.

### Rule anatomy

A simple rule includes:
- action: alert, drop, reject or pass;
- protocol: tcp, udp, icmp, http or another supported protocol;
- source address/port and destination address/port;
- direction operator -> or bidirectional <> ;
- options inside parentheses: message, flow state, content, metadata, SID and revision.

Use a local SID range that does not collide with vendor/community rules. The example below uses 1000001 as a CyberQuest local training SID. Confirm it does not already exist in your local ruleset.

### Snort and Suricata are not identical

Many rule options are shared because both use the Snort rule language heritage, but protocol keywords, application-layer buffers, configuration files and command-line options can differ by engine/version. Validate a rule with the actual engine; do not assume that successful Suricata validation proves that the same file behaves identically in Snort.

## Lesson 1 — Validate Suricata and process an existing PCAP

### Command walkthrough — identify engine and configuration

On Kali:

~~~bash
suricata --build-info
suricata --list-runmodes
command -v suricata
test -r /etc/suricata/suricata.yaml && echo "Default Suricata configuration found"
grep -n 'default-rule-path\|rule-files\|eve-log' /etc/suricata/suricata.yaml | head -n 40
~~~

- --build-info reports compilation options and supported features.
- --list-runmodes lists capture/run modes built into the package.
- command -v identifies the executable path.
- test -r checks whether the configuration file can be read.
- grep -n prints matching line numbers so you can inspect the active rule path, rule files and EVE settings.

Do not edit the system-wide configuration yet. First read the local values and identify the rule files that the installation already loads.

### Test the configuration

~~~bash
sudo suricata -T -c /etc/suricata/suricata.yaml
~~~

-T runs a configuration test and exits. A successful run reports that the configuration and loaded rules are valid. It does not prove that the sensor sees packets or that every rule detects the intended behaviour.

### Process a saved capture offline

Use the PCAP created in the Network Traffic Analysis module:

~~~bash
mkdir -p evidence/CQ-NET-001/working/suricata-baseline
suricata -r evidence/CQ-NET-001/original/juice-shop-local.pcap \
  -c /etc/suricata/suricata.yaml \
  -l evidence/CQ-NET-001/working/suricata-baseline
~~~

- -r tells Suricata to read an existing PCAP.
- -c selects the YAML configuration.
- -l selects the output directory.
- No inline blocking is enabled by this offline workflow.

Inspect EVE output:

~~~bash
test -f evidence/CQ-NET-001/working/suricata-baseline/eve.json
jq -c 'select(.event_type == "alert")' evidence/CQ-NET-001/working/suricata-baseline/eve.json
jq -c 'select(.event_type == "http")' evidence/CQ-NET-001/working/suricata-baseline/eve.json
jq -c 'select(.event_type == "flow")' evidence/CQ-NET-001/working/suricata-baseline/eve.json | head -n 10
~~~

If no alert records appear, do not call the run a failure. The traffic may be benign and may not match the installed signatures. Check whether flow/http events exist and whether the sensor decoded the traffic.

## Lesson 2 — Write and test a harmless local Suricata rule

### 2.1 Create a focused rule file

Create labs/soc/rules/cyberquest-suricata.rules with:

~~~text
alert http any any -> any any (msg:"CyberQuest local HTTP training marker"; flow:established,to_server; http.uri; content:"CQ-SURICATA-MARKER"; sid:1000001; rev:1;)
~~~

What each part means:
- alert: create an alert event but do not block the traffic.
- http: apply to traffic that Suricata decodes as HTTP.
- any any -> any any: no address/port restriction for this small offline training capture.
- msg: the analyst-facing message.
- flow:established,to_server: match an established client-to-server request direction.
- http.uri: inspect the HTTP URI buffer, not every byte in the packet.
- content: require the unique marker text.
- sid: local rule identifier.
- rev: revision number, incremented when the rule changes.

This rule is designed for the explicitly named local test marker. It is not a general-purpose exploit detector.

### 2.2 Validate only this rule file

~~~bash
suricata -T -c /etc/suricata/suricata.yaml \
  -S labs/soc/rules/cyberquest-suricata.rules
~~~

-S loads the specified signature file for this test. If validation reports an unsupported keyword or configuration issue, inspect the Suricata version and rule syntax. Do not silently replace the rule with a broader content match.

### 2.3 Generate positive and negative traffic

Start the local Juice Shop instance and capture only its loopback HTTP traffic. In Terminal 1:

~~~bash
sudo tcpdump -ni lo -s 0 -U -w evidence/CQ-NET-001/working/suricata-marker-tests.pcap 'tcp port 3000'
~~~

In Terminal 2 generate a positive request and a benign control:

~~~bash
curl -sS -o /dev/null 'http://127.0.0.1:3000/?q=CQ-SURICATA-MARKER'
curl -sS -o /dev/null 'http://127.0.0.1:3000/'
~~~

Stop tcpdump with Ctrl+C after both requests. The capture should contain only local requests to the training application.

### 2.4 Run the custom rule against the capture

~~~bash
mkdir -p evidence/CQ-NET-001/working/suricata-marker-results
suricata -r evidence/CQ-NET-001/working/suricata-marker-tests.pcap \
  -c /etc/suricata/suricata.yaml \
  -S labs/soc/rules/cyberquest-suricata.rules \
  -l evidence/CQ-NET-001/working/suricata-marker-results
jq -c 'select(.event_type == "alert")' evidence/CQ-NET-001/working/suricata-marker-results/eve.json
~~~

Expected positive result: an alert with signature_id 1000001 and message CyberQuest local HTTP training marker. The benign request without the marker should not trigger that rule.

If no alert appears:
1. verify the PCAP contains the positive HTTP request with TShark;
2. confirm the request URI contains the marker;
3. verify Suricata decoded the flow as HTTP;
4. confirm the custom rule loaded successfully;
5. inspect EVE flow and stats events.

A successful configuration test alone does not prove the rule matched. A missing alert should be traced through packet capture, protocol decoder and signature matching.

### Guided practical — tune without losing specificity

Create a second harmless marker with a different value. Predict whether the rule should match. Run a separate PCAP test and compare results. Change exactly one rule element at a time:
- message text;
- URI buffer;
- content string;
- flow direction;
- destination port constraint.

After every change, increment rev, validate the rule and rerun positive and negative tests. Do not broaden the rule until it matches unrelated traffic.

## Lesson 3 — Interpret alerts, tune coverage and compare Snort

### 3.1 Inspect a full EVE alert

For an alert, record:
- timestamp and sensor;
- src_ip/src_port and dest_ip/dest_port;
- protocol and application protocol;
- signature_id, rev, category, severity and message;
- flow_id and packet number where present;
- direction and URI buffer that matched;
- original PCAP hash and exact capture window.

An EVE alert is not a substitute for the original packet. Retain the PCAP and the rule source so another analyst can reproduce the match.

### 3.2 Snort rule comparison

Snort 3 uses the same general rule-header structure but may use different application-buffer keywords and configuration options. A comparable local rule can be written with Snort 3's HTTP URI sticky buffer syntax, then validated only with the installed Snort 3 engine.

Before running Snort, inspect the version and local configuration:

~~~bash
snort -V
snort --help | head -n 60
test -r /etc/snort/snort.lua && echo "Snort 3 configuration found"
~~~

Do not use a Snort 2 configuration with a Snort 3 binary. For a Snort 3 installation whose packaged config is /etc/snort/snort.lua, test the chosen configuration and rule file using that release's documented command options.

### 3.3 IDS/IPS deployment decision

Before turning passive IDS into IPS enforcement, document:
- traffic path and fail-open/fail-closed behaviour;
- bypass/rollback method;
- expected latency and throughput;
- false-positive consequences;
- management/SSH access path if the IPS blocks traffic;
- rule review and change approval;
- health monitoring and emergency disable procedure.

The CyberQuest required lab stops at offline PCAP analysis and passive alerts. Do not enable inline prevention as part of this worksheet.

### Independent task

Create a detection test report with:
1. Suricata version and configuration hash;
2. custom rule file and SID/revision;
3. PCAP hash and capture point;
4. expected positive and negative results;
5. actual EVE alerts and flow records;
6. packet-level proof for each match;
7. false-positive reasoning;
8. coverage and encryption limitations;
9. safe rollback steps.

### Defensive connection

Nmap, web application tests, Windows process execution and wireless association all create observable network activity. Correlate IDS alerts with host process, identity and application telemetry before drawing a conclusion. An alert can be true as a rule match and still be benign as an incident.

### Evidence and cleanup

Keep the original PCAP read-only. Store custom rules and derived EVE output separately. Remove temporary captures only after evidence is preserved. Do not modify the host-wide sensor configuration or enable inline IPS for this exercise.

## References

- Suricata user guide: https://docs.suricata.io/
- Snort documentation: https://docs.snort.org/
- Wireshark display filters: https://www.wireshark.org/docs/man-pages/wireshark-filter.html
