# SOC Analyst: network detection with Wireshark, TShark and Zeek

**Execution boundary:** capture only loopback traffic to the local CyberQuest Juice Shop or traffic between your own Kali VM and the isolated CyberQuest VM subnet. Do not collect household, office, school or public-network traffic. Do not capture other users' traffic.

## Learning outcomes

You will:
1. choose a capture point and explain what it can and cannot see;
2. distinguish libpcap capture filters from Wireshark display filters;
3. capture and hash a bounded PCAP;
4. interpret Ethernet, IP, TCP, UDP, DNS, HTTP and TLS metadata;
5. inspect TCP handshakes, retransmissions, resets and connection conversations;
6. follow a TCP stream without confusing encrypted application data with readable HTTP;
7. use TShark to extract fields and compare packet evidence with application logs;
8. run Zeek against a saved PCAP and interpret conn, dns, http and ssl logs;
9. correlate network events with endpoint/user evidence and document visibility gaps.

## Technical model — a packet is evidence from one observation point

A packet capture contains frames visible at a particular interface and capture point. It may omit:
- traffic switched directly between other devices;
- traffic on another VLAN or physical interface;
- packets hidden by VPN routing or hardware offload;
- traffic that occurred before or after the capture window;
- application content protected by TLS encryption.

A PCAP does not automatically identify the person who generated a connection. Correlate addresses with DHCP/asset records, process telemetry, user sessions and time.

### Capture filters versus display filters

**Capture filter** syntax is used by libpcap tools such as tcpdump. It reduces packets before they are written to the file. Example: tcp port 3000.

**Display filter** syntax is used by Wireshark and TShark. It selects packets from an existing capture without modifying that capture. Example: tcp.flags.syn == 1 && tcp.flags.ack == 0.

The syntaxes are different. Do not paste a Wireshark display filter into tcpdump.

### TCP fields and connection state

- Source/destination IP and port identify the network endpoints as observed at that capture point.
- SYN begins a TCP handshake.
- SYN/ACK replies to the initial SYN.
- ACK completes the handshake.
- FIN closes a connection gracefully.
- RST resets a connection.
- Retransmission indicates a segment was sent again; causes include loss, congestion, capture artifacts or asymmetric visibility.

A SYN scan, a normal browser connection and a failed application request can all produce TCP handshake patterns. The payload and endpoint context are needed to interpret the activity.

### DNS, HTTP and TLS

DNS records show queries and responses where the resolver traffic is visible. HTTP requests may expose method, host, URI and headers on a plaintext connection. HTTPS protects application content; a passive capture can still show IP/port, timing, packet sizes and some TLS handshake metadata such as SNI where not encrypted or otherwise hidden. Do not claim to read encrypted HTTP content from a normal TLS PCAP.

## Lesson 1 — Plan, capture and preserve a PCAP

### 1.1 Confirm the local target

From the CyberQuest repository root:

~~~bash
docker compose -f labs/juice-shop/compose.yaml ps
curl -sS -D - -o /dev/null http://127.0.0.1:3000/
~~~

The Compose command reports container state. curl -D - prints response headers and -o /dev/null discards the body. The local target should answer on loopback port 3000. If the service is not running, start it using the lab's own README. Do not substitute a public website.

### 1.2 Identify the interface

~~~bash
ip -br addr
ip route
ip route get 127.0.0.1
~~~

For the local Juice Shop request, loopback interface lo is the capture point. For a separate disposable VM, identify the correct host-only/private interface from ip -br addr and the route. Never guess an interface name.

### 1.3 Capture only the local application traffic

Create a private evidence folder:

~~~bash
umask 077
mkdir -p evidence/CQ-NET-001/original
mkdir -p evidence/CQ-NET-001/working
~~~

In Terminal 1, capture a bounded number of packets on loopback:

~~~bash
sudo tcpdump -ni lo -s 0 -U -c 250 -w evidence/CQ-NET-001/original/juice-shop-local.pcap 'tcp port 3000'
~~~

- -n prevents DNS/name resolution.
- -i lo selects loopback.
- -s 0 captures the full packet rather than truncating payload to a smaller snap length.
- -U flushes packet output promptly.
- -c 250 stops after 250 packets.
- -w writes raw packets to the named PCAP.
- tcp port 3000 is the capture filter.

In Terminal 2, generate a few known requests:

~~~bash
curl -sS -o /dev/null -w 'GET / returned HTTP %{http_code}\n' http://127.0.0.1:3000/
curl -sS -o /dev/null -w 'GET /?cq_marker=one returned HTTP %{http_code}\n' 'http://127.0.0.1:3000/?cq_marker=one'
curl -sS -o /dev/null -w 'GET /?cq_marker=two returned HTTP %{http_code}\n' 'http://127.0.0.1:3000/?cq_marker=two'
~~~

The outputs show the HTTP status from your local application. Exact status codes depend on the target's current state and route. The query values are harmless training markers.

If tcpdump does not reach 250 packets, stop it with Ctrl+C after the test requests are complete. The capture is still valid if it contains the complete test sequence.

### 1.4 Record capture metadata and integrity

~~~bash
capinfos evidence/CQ-NET-001/original/juice-shop-local.pcap
sha256sum evidence/CQ-NET-001/original/juice-shop-local.pcap
stat evidence/CQ-NET-001/original/juice-shop-local.pcap
~~~

capinfos reports packet count, capture time span, file size and link type where supported. sha256sum records the exact byte digest. stat reports file metadata. Preserve the original file and perform analysis on a working copy.

### Expected capture observations

A loopback HTTP capture may show:
- TCP connection setup;
- packets from 127.0.0.1 to 127.0.0.1;
- destination port 3000;
- HTTP request method, URI and host;
- an HTTP response status and data packets.

The capture may show a different number of packets from the number of curl requests because TCP segments, ACKs, retransmissions and connection reuse all contribute packets.

## Lesson 2 — Inspect packet fields, streams and protocol behaviour

### 2.1 Read the packet summary

~~~bash
tshark -r evidence/CQ-NET-001/original/juice-shop-local.pcap
~~~

-r selects an existing capture file. The default summary includes frame number, time, source, destination, protocol, length and protocol-specific information. Record the first and last frame containing your test request.

### 2.2 Filter the TCP handshake

~~~bash
tshark -r evidence/CQ-NET-001/original/juice-shop-local.pcap -Y 'tcp.flags.syn == 1 && tcp.flags.ack == 0'
tshark -r evidence/CQ-NET-001/original/juice-shop-local.pcap -Y 'tcp.flags.syn == 1 && tcp.flags.ack == 1'
tshark -r evidence/CQ-NET-001/original/juice-shop-local.pcap -Y 'tcp.flags.reset == 1'
~~~

- -Y applies a Wireshark display filter.
- tcp.flags.syn == 1 selects packets with SYN set.
- tcp.flags.ack == 0 excludes packets with ACK set.
- tcp.flags.reset == 1 selects TCP resets.

A SYN without ACK is commonly the first handshake packet. A SYN with ACK is commonly the server's reply. A reset may represent a refused or aborted connection. These flags do not prove an attack.

### 2.3 Extract HTTP request metadata

~~~bash
tshark -r evidence/CQ-NET-001/original/juice-shop-local.pcap -Y 'http.request' -T fields -e frame.time -e ip.src -e ip.dst -e http.request.method -e http.host -e http.request.uri
~~~

- -T fields outputs selected fields rather than the full packet summary.
- -e chooses one protocol field.
- frame.time is packet time.
- http.request.method is the HTTP method.
- http.host is the Host header.
- http.request.uri is the request URI.

The marker query should be visible if the capture contains plaintext HTTP and the dissector recognises the request. If the output is empty, confirm the packet has HTTP decoded, then inspect the protocol tree in Wireshark rather than assuming the request was not sent.

### 2.4 Inspect TCP conversations

~~~bash
tshark -r evidence/CQ-NET-001/original/juice-shop-local.pcap -q -z conv,tcp
~~~

This conversation summary groups TCP traffic by endpoint pair and reports frames/bytes and duration. The output helps identify which connection carried the application request. It does not tell you which process owned the socket; obtain that from endpoint telemetry.

### 2.5 Follow one TCP stream

Open the capture in Wireshark:
1. apply display filter http.request;
2. select one request frame;
3. right-click and choose Follow → TCP Stream;
4. note the stream index and the client/server directions;
5. compare the request URI with the curl command and application log.

If you use TShark, first list stream indexes:

~~~bash
tshark -r evidence/CQ-NET-001/original/juice-shop-local.pcap -T fields -e tcp.stream | sort -nu
~~~

Then replace STREAM_INDEX with a value present in that output:

~~~bash
tshark -r evidence/CQ-NET-001/original/juice-shop-local.pcap -q -z follow,tcp,ascii,STREAM_INDEX
~~~

The stream reconstruction is a convenience view; the original packets remain the primary network evidence. A TLS stream is not readable application text unless the capture and approved decryption material support decryption.

### 2.6 Inspect protocol-specific anomalies

~~~bash
tshark -r evidence/CQ-NET-001/original/juice-shop-local.pcap -Y 'tcp.analysis.retransmission'
tshark -r evidence/CQ-NET-001/original/juice-shop-local.pcap -Y 'tcp.analysis.duplicate_ack'
tshark -r evidence/CQ-NET-001/original/juice-shop-local.pcap -Y 'http.response'
~~~

These filters identify retransmissions, duplicate acknowledgements and HTTP responses where those protocols are decoded. A retransmission in a short loopback capture may be caused by capture timing or stack behaviour. Validate before calling it packet loss.

### Guided practical — compare request, packet and server evidence

For each of the three curl requests:
- identify the request frame and URI;
- locate the response and HTTP status;
- identify source/destination and TCP stream;
- compare request time with the application/server log;
- record what the packet capture cannot reveal.

Do not use HTTP response length alone as proof that a server-side vulnerability exists.

## Lesson 3 — Use Zeek metadata and correlate multiple sources

### 3.1 Run Zeek against the preserved capture

Check the installed version:

~~~bash
zeek --version
zeek -h | head -n 40
~~~

Create a separate output directory and run Zeek against the original PCAP:

~~~bash
mkdir -p evidence/CQ-NET-001/working/zeek
cd evidence/CQ-NET-001/working/zeek
zeek -r ../../original/juice-shop-local.pcap
ls -lh
~~~

Zeek normally writes tab-separated logs such as conn.log, http.log and ssl.log into the current directory when those protocols are observed. The actual set depends on the capture and Zeek configuration.

### 3.2 Read Zeek connection and HTTP fields

~~~bash
zeek-cut ts id.orig_h id.orig_p id.resp_h id.resp_p proto service conn_state < conn.log | head -n 20
~~~

zeek-cut selects columns from a Zeek TSV log. The fields describe timestamp, originator/responder endpoints, protocol, inferred service and connection state.

When http.log exists:

~~~bash
zeek-cut ts id.orig_h id.resp_h method host uri status_code < http.log | head -n 20
~~~

If a requested field does not exist in the installed Zeek log schema, inspect the header with head -n 8 http.log and select the field names actually present.

### 3.3 Understand what Zeek adds

- conn.log summarises connections and their duration, bytes and state.
- http.log records request/response metadata when HTTP is visible.
- dns.log records queries and responses when DNS traffic is captured.
- ssl.log records TLS session metadata when parsed.

Zeek produces derived metadata; preserve the original PCAP and hash. A missing Zeek row may mean that the traffic was not visible, the parser did not recognise it, or the protocol did not occur in the capture.

### 3.4 Correlate with endpoint and application records

For one test request, correlate:
- packet timestamp and TCP stream;
- HTTP host, method and URI;
- server application log;
- endpoint process/socket evidence;
- client identity and VM address;
- Wazuh alert or raw event, if configured.

Record which facts are observed directly and which are inferred from timing or address relationships. IP addresses identify network endpoints, not human users.

### Independent task — produce a network-investigation note

Create a one-page report containing:
1. capture interface and reason it was selected;
2. exact capture filter and time window;
3. original PCAP hash and packet count;
4. TCP handshake and HTTP request/response evidence;
5. Zeek conn/http output and relevant fields;
6. application/endpoint evidence used for correlation;
7. encryption, capture-point and clock limitations;
8. conclusion and what remains unknown.

### Defensive connection

Nmap discovery, web proxy requests, wireless association and service enumeration create different network patterns. The SOC analyst should understand the capture point, decode the protocol and correlate the flow with endpoint/process identity. A packet signature or unusual port does not establish malicious intent by itself.

### Evidence and cleanup

Keep the original PCAP unchanged. Store Zeek/TShark output in the working directory and record the tool versions and commands. Remove only derived temporary files when the evidence owner approves. Do not capture an unrelated interface or network.

## References

- Wireshark display filters: https://www.wireshark.org/docs/man-pages/wireshark-filter.html
- TShark reference: https://www.wireshark.org/docs/man-pages/tshark.html
- tcpdump manual: https://www.tcpdump.org/manpages/tcpdump.1.html
- Zeek documentation: https://docs.zeek.org/


## Practical — instrumented HTTP traffic and sensor coverage

Start the loopback Juice Shop target and run the fixed Pentest HTTP baseline. Record the assessment ID printed in its JSON and Markdown report. The runner inserts a per-request marker into the HTTP User-Agent, not into a password or application record.

Capture only your local lab traffic. Configure Zeek to write JSON logs and locate http.log. Search for the exact assessment ID:

~~~bash
grep -F 'CQ-RUN=ASSESSMENT_ID' http.log
~~~

Replace ASSESSMENT_ID with the 12-character value from the Pentest report. If Zeek logs are JSON, run the Pentest-to-SOC correlation utility documented in labs/soc/README.md. Compare the request count with the Zeek-observed count and explain each missing probe.

This is a sensor-coverage exercise: a request marker in Zeek proves that the sensor recorded the request metadata. It does not prove that the application was vulnerable, that a response was successful or that every relevant packet was captured. A missing event may indicate loopback capture limitations, parser configuration, packet loss or log filtering. Preserve the PCAP and log hashes, and never present an unobserved request as a negative test result.
