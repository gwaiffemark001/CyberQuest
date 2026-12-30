# SOC Analyst: network detection with Wireshark, TShark and Zeek

**Execution boundary:** capture only traffic on your own loopback interface or the isolated CyberQuest VM network. Do not collect traffic from household/office Wi-Fi users or public networks.

## Learning outcomes

Plan a capture point, use capture/display filters, interpret TCP/DNS/HTTP/TLS flows, preserve PCAP integrity and correlate packet evidence with Zeek logs.

## Technical model

A packet capture records frames visible at the selected interface and capture point. It may omit traffic hidden by switching, VPNs, hardware offload or encryption. A PCAP is not a full record of every action on a host. Record interface, capture filter, time range, snap length, packet drops and timezone.

Capture filters reduce what is stored and use a different syntax from Wireshark display filters. Display filters select packets from an existing capture without changing the saved file. TCP streams can be reassembled, but encrypted TLS application content usually remains unreadable unless the analyst has authorised decryption material.

Zeek analyses network traffic and writes structured logs such as conn.log, dns.log, http.log and ssl.log. These logs are useful for hunting and correlation, but a missing log can mean traffic was not visible, parsing failed or the protocol was not detected.

## Lesson 1 — Capture planning and PCAP integrity

### Kali host — loopback only

~~~bash
sudo tcpdump -ni lo -c 100 -w evidence/cq-local-traffic.pcap 'tcp port 8000'
~~~

- -n disables name resolution.
- -i lo selects the loopback interface.
- -c 100 stops after 100 packets.
- -w writes packet bytes to a capture file.
- The filter limits capture to TCP port 8000.

Open CyberQuest in another terminal and reload a page. The capture may show local HTTP traffic. If nothing appears, check the interface, service port and capture permissions. Stop with Ctrl+C when the task is complete.

Hash the capture:

~~~bash
sha256sum evidence/cq-local-traffic.pcap
capinfos evidence/cq-local-traffic.pcap
~~~

capinfos reports basic capture metadata when installed. Record the hash and packet count. A hash detects later byte changes; it does not prove acquisition authenticity.

## Lesson 2 — Wireshark and TShark filters

### Command walkthrough — read your saved capture

~~~bash
tshark -r evidence/cq-local-traffic.pcap -Y 'tcp.flags.syn == 1 && tcp.flags.ack == 0'
tshark -r evidence/cq-local-traffic.pcap -Y dns
tshark -r evidence/cq-local-traffic.pcap -T fields -e frame.time -e ip.src -e ip.dst -e tcp.srcport -e tcp.dstport
~~~

- -r reads a capture file.
- -Y applies a Wireshark display filter.
- -T fields emits selected fields instead of the full packet summary.
- -e selects each field to print.

The first filter selects TCP SYN packets without ACK; the second selects DNS packets. The field output includes timestamps, IP addresses and ports where those fields exist. Exact output depends on your own capture.

### Guided practical

Open the capture in Wireshark. Identify a TCP handshake and follow the stream. Compare packet time with the local web server log. Explain any clock or capture-point limitation.

## Lesson 3 — Zeek metadata and multi-source correlation

Run Zeek on a saved PCAP using the installed version's supported offline syntax. A common workflow is to create an output directory, enter it and run Zeek against the PCAP. Review zeek -h and the local package documentation first because command syntax and package layout can differ.

Inspect conn.log and dns.log with Zeek's JSON output mode or the packaged Zeek reader. Correlate source/destination IP, ports, connection state, DNS query and time. Do not assume an IP is a person; use asset and DHCP context.

### Independent task

Correlate one local web request with its TCP flow and service log. State which facts are visible in packets, which are visible in application logs and which remain unknown.

### Defensive connection

Penetration Testing activities such as Nmap discovery, ffuf content discovery and controlled web validation can create detectable flow patterns. SOC analysts should preserve PCAP, build a timeline and validate the behaviour with endpoint/application telemetry.

### Evidence and cleanup

Close live captures, preserve only the authorised PCAP, record hash/interface/filter/time range and remove temporary output after exporting notes.
