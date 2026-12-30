# SOC Analyst: IDS/IPS engineering with Suricata and Snort

**Execution boundary:** use a saved PCAP created in the private CyberQuest lab or a live sensor attached only to the isolated VM network. Do not place an IDS sensor on a shared home/work interface without consent and a clear collection scope.

## Learning outcomes

Explain IDS versus IPS, sensor placement, signature/rule anatomy, Suricata EVE JSON, offline PCAP analysis, false-positive tuning and detection coverage.

## Technical model

An IDS observes traffic and reports suspicious events. An IPS may block or modify traffic and therefore has a direct service-impact risk. Sensor visibility depends on placement: a sensor on one interface may see only one side of a conversation, and encrypted TLS payloads remain unavailable without approved decryption.

Suricata can produce EVE JSON events including alerts, anomalies, flow, DNS, HTTP, TLS and file/protocol metadata. EVE is structured telemetry, not a verdict by itself. Rule matches can be false positives, and absence of an alert does not prove that no attack occurred.

A signature usually contains an action, protocol, source/destination address/port expression, direction and option block. Options may describe message, flow state, content, metadata, thresholds and references. A rule must be tested against both a positive sample and benign traffic before production use.

## Lesson 1 — Understand sensor placement and capture source


### Command walkthrough

Run each check in the environment named by the lesson. Confirm the endpoint, sensor and capture source before execution. Compare service state with actual event ingestion, and distinguish a missing alert from a missing sensor, absent event source or rule that did not match. Preserve the original evidence file.

### Check installed tools — Kali host

~~~bash
suricata --build-info
suricata --list-runmodes
tshark --version
ip -br addr
~~~

Record the Suricata version and supported run modes. Identify the private lab interface. Do not enable promiscuous capture on a shared interface unless the owner has approved it.

### Guided practical

Capture traffic between Kali and the Juice Shop/VM target. Record which interface sees both directions. Compare packet counts from tcpdump with the target/service logs and note any offload or capture limitations.

## Lesson 2 — Inspect EVE JSON and alerts

### Offline PCAP workflow

~~~bash
mkdir -p evidence/suricata
suricata -r evidence/cq-local-traffic.pcap -l evidence/suricata
jq -c 'select(.event_type == "alert")' evidence/suricata/eve.json
jq -r 'select(.event_type == "dns") | [.timestamp,.src_ip,.dest_ip,.dns.rrname] | @tsv' evidence/suricata/eve.json
~~~

- -r tells Suricata to process a saved PCAP rather than bind to a live interface.
- -l selects the output directory.
- jq filters JSON records.
- event_type selects the category of EVE event.
- @tsv prints selected values as tab-separated text.

The local capture may produce no alerts because it contains only ordinary web traffic and the current ruleset may not include a matching signature. That is a useful negative result, not a failed test.

### Guided practical

Run Suricata against the lab PCAP. Compare alert, flow, DNS and HTTP event totals. Identify a rule ID if one fires, inspect the rule and correlate the packet. If no alert fires, document visibility and detection coverage gaps.

## Lesson 3 — Rule testing and false-positive tuning

### Independent task

Create or select a harmless local training rule that matches an explicit marker in a controlled test packet/PCAP. Test it against:
- a positive PCAP containing the marker;
- a benign PCAP without it;
- an empty or incomplete capture.

Record true/false results, rule version and any field mismatch. Do not deploy experimental rules to production without review.

### Defensive connection

Suricata detections should complement endpoint, identity and application telemetry. A suspicious packet signature is a lead; a SOC analyst should validate source/destination, protocol context, host process, user and business activity before declaring an incident.

### Evidence and cleanup

Keep the original PCAP read-only, hash it and store derived EVE output separately. Stop any live sensor and remove temporary rule files after exporting the lesson notes.
