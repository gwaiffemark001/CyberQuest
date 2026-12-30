# SOC Analyst: network IDS/IPS engineering with Suricata and Snort

**Execution boundary:** use saved PCAPs created by your private CyberQuest lab or a live sensor attached only to the isolated VM network. Do not place an IDS sensor on a shared home/work interface without consent and a clear collection scope. The practical creates one harmless local HTTP user-agent marker and a benign negative control.

## Short forms you may see in this module

You do not need to know these before you begin. Use this table when a short form appears in the instructions. The [CyberQuest beginner dictionary](../../docs/BEGINNER_GLOSSARY.md) explains more terms.

| Short form | Full name and simple meaning |
|---|---|
| **AD** | **Active Directory** — Microsoft's system for managing users, computers and access in a Windows domain. |
| **AP** | **Access Point** — A device that provides Wi-Fi connectivity. |
| **DNS** | **Domain Name System** — The service that looks up computer names and finds their network addresses. |
| **HTTP** | **Hypertext Transfer Protocol** — The rules browsers and websites use to exchange requests and responses. |
| **IDS** | **Intrusion Detection System** — A tool that watches activity and reports events that may be suspicious. |
| **IPS** | **Intrusion Prevention System** — A tool that can block traffic it identifies as malicious. |
| **JSON** | **JavaScript Object Notation** — A text format for storing and exchanging structured information. |
| **PCAP** | **Packet Capture** — A saved record of network packets that can be examined later. |
| **SHA-256** | **Secure Hash Algorithm 256-bit** — A hash function that produces a 256-bit result to help check whether data has changed. |
| **SOC** | **Security Operations Center** — The team that monitors activity and investigates security alerts. |
| **TLS** | **Transport Layer Security** — The protocol that encrypts data sent between systems and helps verify the server. |
| **VLAN** | **Virtual Local Area Network** — A way to separate devices into different logical networks. |
| **VM** | **Virtual Machine** — A computer created in software that runs inside another computer. |

## Learning outcomes

By the end of this module you will be able to:
1. distinguish network IDS, inline IPS, firewall, flow monitoring and packet capture;
2. explain sensor placement, capture interfaces, asymmetric routing and network visibility gaps;
3. inspect Suricata EVE JSON and Snort alert output;
4. understand signature anatomy, SID/revision, flow direction, buffers and content matching;
5. validate a custom rule against a known-positive and benign-negative PCAP;
6. tune HOME_NET, variables, thresholds and false positives without suppressing useful evidence;
7. explain why encrypted traffic limits application-layer visibility;
8. distinguish a rule match from a confirmed incident;
9. document sensor version, ruleset version, packet capture hash and expected/actual results.

## Technical model

### IDS versus IPS

- **IDS (Intrusion Detection System):** passively observes traffic and emits alerts/metadata. It does not intentionally block the traffic.
- **IPS (Intrusion Prevention System):** runs inline and may drop/reject traffic based on policy. A false positive can interrupt a legitimate service.
- **Firewall:** applies network access policy, commonly based on addresses, ports, protocols, connection state and zones.
- **NDR/flow monitoring:** analyses connection and protocol metadata over time. It may not retain full packet payload.
- **Packet capture:** preserves packets for protocol-level analysis. A PCAP is raw evidence; an IDS alert is an analytic result derived from that evidence.

CyberQuest begins with offline PCAP analysis and passive IDS. Do not configure inline blocking until the student understands the packet path, rollback and false-positive impact.

### Sensor placement and visibility

A sensor only sees traffic delivered to its capture interface. A host-local sensor may see traffic that a network tap does not; a switch SPAN port may omit traffic if the mirror is oversubscribed; asymmetric routing can cause the sensor to see only one direction. VLAN tags, tunnel encapsulation, offloading and capture filters also affect interpretation.

For the first practical, capture only loopback traffic between the SOC analyst VM and the local Juice Shop bound to 127.0.0.1:3000. This keeps the traffic local and gives the learner a known request.

### Suricata

Suricata can perform packet inspection, protocol parsing and signature matching. EVE JSON is a structured event output that can include alert, flow, DNS, HTTP, TLS, file-info and other event types depending on configuration. A rule match is one analytic event; it does not prove the endpoint is compromised.

### Snort

Snort is a rule-based network IDS/IPS engine. Snort 3 uses a Lua configuration file and retains familiar rule concepts such as action, protocol, source/destination, direction, options and SID. Rule-option compatibility differs across engine versions. Validate the exact rule with the installed engine before relying on it.

### Rule anatomy

A rule generally expresses:
- action (alert, drop, reject or pass depending on engine/mode);
- protocol;
- source/destination addresses and ports;
- direction;
- message and classification;
- flow/state requirements;
- content or protocol-buffer matches;
- unique SID and revision number.

The CyberQuest signature is intentionally narrow: it matches the unique HTTP User-Agent string created by the lesson and only in traffic going to the local training web application. It is a training signature, not a general attack detector.

### Encrypted traffic and protocol parsing

TLS encrypts application payload. A passive sensor may still observe connection metadata, TLS handshake fields and sometimes SNI/certificate metadata, but cannot normally inspect encrypted HTTP headers unless it has authorised decryption or endpoint telemetry. Do not interpret absence of an HTTP signature as proof that no HTTP activity occurred.

## Lesson 1 — Prepare the sensor and capture a known request

### Beginner checkpoint — create separate positive and benign PCAP files

**Where:** Kali/analyst VM; the local Juice Shop must answer only on loopback port 3000. Open Terminal 1 for `tcpdump` and Terminal 2 for `curl`. The `timeout 30 tcpdump ... -w` command captures for up to 30 seconds, writes packets to the named PCAP, and exits automatically. Run the curl request in the second terminal while capture is active.

The positive request uses the harmless User-Agent marker `CQ-IDS-TRAINING`; the negative request uses `CQ-IDS-BENIGN`. The two capture files must be non-empty. `capinfos` should print packet count, capture start/end and file size; `sha256sum` prints a digest for each file. If there are zero packets, check the loopback interface and container status. Do not move the sensor to your household Wi-Fi to obtain traffic.

### Prepare the local test and capture a known request

An Intrusion Detection System (IDS) watches network traffic and raises alerts when a rule matches. An Intrusion Prevention System (IPS) may also block traffic. This lesson uses a passive sensor and harmless requests to the local Juice Shop website.

Check the versions of the tools and confirm the local target:

~~~bash
suricata --build-info
suricata -V
tcpdump --version
curl --version
docker compose -f labs/juice-shop/compose.yaml ps
~~~

These commands print version/build details and container status. They do not test a third-party host. Start the Juice Shop container and send the ordinary local request using curl. A normal response shows that the training application is available.

The lesson then makes two captures: a positive example containing the harmless training marker, and a negative example with an ordinary user-agent string. The tcpdump command uses timeout 30 so it stops after 30 seconds, -i to select the loopback interface, -nn to avoid name lookups, -s 0 to capture full packets and -w to save the capture file.

Open the local website once during the positive capture and once during the benign control. Keep the two PCAP files in separate folders. A PCAP is a saved packet capture. The positive file should contain the marker request; the benign file should not.

Calculate a SHA-256 fingerprint for each capture. These fingerprints help you detect later changes to the saved evidence. Do not edit the original captures.


### Command walkthrough — verify tools and target

On the CyberQuest analyst VM:

~~~bash
suricata --build-info
suricata -V
tcpdump --version
curl --version
docker compose -f labs/juice-shop/compose.yaml ps
~~~

If Juice Shop is not running, start the local target:

~~~bash
docker compose -f labs/juice-shop/compose.yaml up -d
curl -sS -D - -o /dev/null http://127.0.0.1:3000/
~~~

The only target in this practical is the local loopback service. Confirm that it is bound to 127.0.0.1, not to a public interface. If the container publishes a different port or is not healthy, resolve that before capturing.

### Capture the positive HTTP request

Open Terminal A and start a short loopback capture:

~~~bash
mkdir -p evidence/CQ-IDS-001/pcap evidence/CQ-IDS-001/suricata-positive evidence/CQ-IDS-001/suricata-negative
sudo timeout 30 tcpdump -i lo -nn -s 0 -w evidence/CQ-IDS-001/pcap/http-marker-positive.pcap 'tcp port 3000'
~~~

- -i lo selects the loopback interface.
- -nn disables address and port name resolution.
- -s 0 captures the full packet.
- -w writes a PCAP file.
- tcp port 3000 limits capture to the local Juice Shop port.
- timeout 30 stops capture after 30 seconds.

While Terminal A is capturing, open Terminal B and send the unique marker:

~~~bash
curl -sS -o /dev/null -A 'CQ-IDS-TRAINING' http://127.0.0.1:3000/
~~~

Wait for the capture to stop or stop it with Ctrl+C. The HTTP request is local and includes no account credentials. Record the response status separately if you need to show the application answered.

### Capture a benign negative request

Repeat the capture using another file, then use a different User-Agent string:

~~~bash
sudo timeout 30 tcpdump -i lo -nn -s 0 -w evidence/CQ-IDS-001/pcap/http-marker-negative.pcap 'tcp port 3000'
~~~

In another terminal:

~~~bash
curl -sS -o /dev/null -A 'CQ-IDS-BENIGN' http://127.0.0.1:3000/
~~~

The negative PCAP should contain ordinary local HTTP traffic without the unique training marker.

### Inspect and hash the PCAPs

~~~bash
capinfos evidence/CQ-IDS-001/pcap/http-marker-positive.pcap
capinfos evidence/CQ-IDS-001/pcap/http-marker-negative.pcap
sha256sum evidence/CQ-IDS-001/pcap/*.pcap
~~~

A zero-packet or very small capture may mean the request was not made during the capture window, the wrong interface was selected or the filter was incorrect. Do not report an empty capture as proof that traffic did not occur.

## Lesson 2 — Validate a Suricata signature and inspect EVE JSON

### Beginner checkpoint — validate the rule, then inspect EVE JSON

**Where:** Kali/analyst VM, processing the saved positive and negative PCAPs offline. `suricata -T` checks configuration parsing; successful validation should print a success message and exit without creating a live sensor. The `-r` option tells Suricata to read a saved PCAP, `-c` selects the configuration, `-S` loads the specified rule file and `-l` chooses where output logs are written.

After the positive PCAP run, the EVE JSON should contain an alert with the CyberQuest HTTP marker rule signature. The jq command selects only records whose `event_type` is `alert` and prints timestamp, endpoints, signature, SID and severity. The negative PCAP should produce an empty alert selection; that is the benign negative control. If the positive does not alert, inspect the PCAP for the marker first, then check the rule, HTTP parsing and EVE configuration. Do not claim detection success without the actual alert record.

### Test the Suricata rule before trusting its alert

Suricata rules describe traffic patterns the sensor should recognise. The CyberQuest marker rule looks for a harmless request marker in the local practice traffic. Read the rule first: the source/destination direction, protocol, port, content and signature identifier each affect what it matches.

The command **suricata -T** tests whether the configuration can be loaded. The -c option selects the main configuration file and -S selects the additional rule file. A successful test reports that the configuration loaded; it does not prove the rule matched any traffic.

The offline analysis command uses **-r** to read a saved PCAP and **-l** to choose the log output folder. It does not need to send traffic. The positive capture should produce an alert for the marker rule. The negative capture should not produce the same alert.

EVE JSON is Suricata's structured event log. The jq command filters lines whose event_type is alert and prints selected fields such as timestamp, source/destination address, signature and severity. If jq returns nothing, check whether the file contains any alerts and whether the rule loaded. A missing alert is not automatically proof that the traffic did not occur.

Compare the positive and negative results. A useful detection should match the intended marker and avoid ordinary requests. If both files alert, the rule is too broad or the benign capture contains the marker. If neither alerts, verify packet capture, rule configuration and the HTTP marker field.


### Read the CyberQuest rule

Open the rule:

~~~bash
sed -n '1,160p' labs/soc/rules/cyberquest-http-marker.rules
~~~

The rule is expected to include:
- action alert;
- HTTP protocol;
- direction toward the server;
- a requirement for an established flow;
- the HTTP User-Agent buffer;
- the literal marker CQ-IDS-TRAINING;
- a local SID and revision.

The rule should not match the benign CQ-IDS-BENIGN request. Do not remove the unique marker condition and turn this into a broad alert on every HTTP request.

### Test the signature configuration

Use your installed Suricata configuration path. The default Kali/Debian path is often /etc/suricata/suricata.yaml; confirm it exists:

~~~bash
test -r /etc/suricata/suricata.yaml && echo "Suricata config found"
suricata -T -c /etc/suricata/suricata.yaml -S labs/soc/rules/cyberquest-http-marker.rules
~~~

-T tests the configuration and rule loading without starting packet inspection. If the configuration path differs, use the actual installed path. Resolve parse errors before analysis.

### Analyse the positive PCAP offline

~~~bash
suricata -r evidence/CQ-IDS-001/pcap/http-marker-positive.pcap \
  -c /etc/suricata/suricata.yaml \
  -S labs/soc/rules/cyberquest-http-marker.rules \
  -l evidence/CQ-IDS-001/suricata-positive
~~~

- -r reads a saved PCAP; it does not sniff a live interface.
- -c selects the configuration file.
- -S loads the specified rule file.
- -l selects the output directory.

Inspect the generated alert events:

~~~bash
jq -c 'select(.event_type == "alert") |
  {timestamp,src_ip,dest_ip,src_port,dest_port,signature:.alert.signature,sid:.alert.signature_id,severity:.alert.severity}' \
  evidence/CQ-IDS-001/suricata-positive/eve.json
~~~

Expected observation: at least one alert with the CyberQuest rule message and the local source/destination. Exact timestamps, port numbers and alert metadata depend on the capture and Suricata version.

### Analyse the negative PCAP

~~~bash
suricata -r evidence/CQ-IDS-001/pcap/http-marker-negative.pcap \
  -c /etc/suricata/suricata.yaml \
  -S labs/soc/rules/cyberquest-http-marker.rules \
  -l evidence/CQ-IDS-001/suricata-negative
jq -c 'select(.event_type == "alert")' evidence/CQ-IDS-001/suricata-negative/eve.json
~~~

Expected result: the custom CyberQuest marker rule should not alert on the benign User-Agent. Other installed rules may produce unrelated alerts; identify the SID and message rather than assuming every event came from your custom rule.

### Understand EVE JSON

Common EVE event types include:
- alert: a signature/rule match and metadata;
- flow: connection-level information;
- dns: DNS questions/answers where parsed;
- http: HTTP transaction metadata where visible;
- tls: TLS handshake/certificate metadata where available;
- fileinfo: file transfer metadata where configured.

A PCAP may produce no alert because no installed rule matched. It may still produce flow/protocol events. Inspect the original PCAP and EVE output separately.

## Lesson 3 — Tune, compare Snort and operate a passive sensor

### Beginner checkpoint — compare Snort and keep live monitoring passive

**Where:** Kali/analyst VM for offline Snort/Suricata PCAP replay. `snort -V` prints the installed version; `snort --help` shows supported options. The Snort 3 command reads a saved file with `-r`, loads a config with `-c`, loads a rule with `-R`, writes fast alerts with `-A alert_fast` and stores logs under `-l`. Output depends on Snort version and rule compatibility; a rule that Suricata accepts may need syntax changes for Snort.

For live monitoring, use only the explicitly named isolated CyberQuest interface and the passive sensor process. First verify the interface with `ip -br addr` and `ip route`. Do not enable inline blocking/IPS mode during the beginner practical. Stop the sensor and preserve the PCAP/EVE/log hashes when finished.

### Compare Snort and monitor traffic without disrupting it

Snort is another network detection tool. The lesson checks its version, reads the rule and runs the same positive capture through Snort in offline mode.

The Snort command uses -c to select its configuration, -R to load the CyberQuest marker rule, -r to read the saved PCAP, -A alert_fast to choose a compact alert format and -l to select the output folder. The positive capture should produce the marker alert if the rule syntax and fields match. The negative capture should not produce the same alert.

For passive live monitoring, the lesson first checks the selected lab interface with ip -br addr and ip route. Replace the interface placeholder only with the exact CyberQuest isolated interface identified by the exercise. Do not select your household Wi-Fi adapter or a public-facing interface. The sensor command then listens on the chosen private interface and uses the named rule file.

A passive sensor observes traffic; it should not be configured to block it in this beginner exercise. Stop it after the planned test window and check that the service is no longer capturing.

Your evidence package should include the rule version, configuration test result, positive and negative capture hashes, alerts generated, normal traffic that did not alert and any limitation in sensor visibility. A rule matching one saved PCAP proves only that test case; it does not prove complete network coverage.


### Guided practical — positive, negative and edge-case test matrix

Test and record:

| Test | Input | Expected custom rule result |
|---|---|---|
| Positive | User-Agent CQ-IDS-TRAINING | Alert |
| Negative | User-Agent CQ-IDS-BENIGN | No alert |
| Case variation | User-Agent cq-ids-training | No alert unless rule is intentionally case-insensitive |
| Missing buffer | Non-HTTP traffic to another protocol | No alert |
| Truncated capture | Capture missing HTTP header packets | No reliable conclusion; document incomplete reassembly |

This matrix checks rule specificity, not general network security.

### Snort 3 validation

Check the installed engine and configuration:

~~~bash
snort -V
snort --help
~~~

Snort 3 normally uses a Lua configuration file such as /etc/snort/snort.lua. Use the configuration path and rule-loading syntax documented for the exact installed version. A common offline pattern is:

~~~bash
snort -c /etc/snort/snort.lua \
  -R labs/soc/rules/cyberquest-http-marker.rules \
  -r evidence/CQ-IDS-001/pcap/http-marker-positive.pcap \
  -A alert_fast \
  -l evidence/CQ-IDS-001/snort-positive
~~~

Rule option names and supported HTTP buffers can differ between Snort and Suricata releases. Validate the rule with Snort's parser and adapt it to the Snort 3 rule syntax if required; do not claim cross-engine compatibility solely because a rule file loads in Suricata.

### Passive live monitoring on the isolated lab interface

Offline PCAP analysis is preferred for the first practical. Once you understand the capture path, you may run a passive sensor on the named CyberQuest virtual interface:

~~~bash
ip -br addr
ip route
sudo suricata -c /etc/suricata/suricata.yaml -i <LAB_INTERFACE> -S labs/soc/rules/cyberquest-http-marker.rules
~~~

Use only the interface attached to the isolated CyberQuest lab network. Do not select wlan0, eth0 or another physical interface unless the lab inventory explicitly identifies it as the isolated CyberQuest interface. Stop the sensor with Ctrl+C and verify output files. Do not configure inline IPS or packet dropping in this lesson.

### Rule tuning and alert quality

For every rule, record:
- hypothesis and protocol/flow assumptions;
- source/destination scope;
- buffer/content match and case sensitivity;
- unique SID/revision and owner;
- positive, negative and edge-case test;
- alert count and false positives;
- sensor interface and traffic visibility;
- performance impact and capture drops;
- known encrypted/unsupported traffic gaps;
- change history and rollback.

Avoid suppressing an alert before understanding it. If a rule is noisy, narrow the protocol buffer, flow direction, destination scope or content condition, then rerun the complete test matrix.

### Independent task

Create one additional signature for a second benign marker in the local lab. Assign a new unused SID, explain each rule option, test with a positive and a benign negative PCAP, and compare Suricata and Snort parser behaviour. Record any engine-specific change.

### Defensive connection

Nmap, Juice Shop, Linux privilege exercises, Windows/AD tasks and the owned wireless AP lab can produce network events. An IDS analyst should correlate packet evidence with host logs and user/process context. A signature match alone is not proof of compromise, and absence of a match is not proof of safety.

### Evidence and cleanup

Preserve original PCAPs and SHA-256 hashes. Keep Suricata EVE and Snort alerts as derived evidence, linked to the source capture and rule version. Stop live sensors, remove only temporary output copies after evidence retention approval and shut down the local Juice Shop container when the practical is complete. Do not commit PCAPs from personal/customer networks.

## References

- Suricata documentation: https://docs.suricata.io/
- Snort 3 documentation: https://docs.snort.org/
- libpcap/tcpdump documentation: https://www.tcpdump.org/manpages/tcpdump.1.html