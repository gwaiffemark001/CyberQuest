# Python security libraries and packet/data engineering

**Execution boundary:** use the practice virtual environment. PCAP examples must be captures from your own lab or public teaching captures with clear permission. Live packet sending/sniffing is a separate, explicitly scoped exercise.

## Learning outcomes

Use Requests for HTTP clients, Scapy for packet dissection/crafting in a lab, PyShark for TShark-backed analysis, python-evtx for Windows event files, pandas for tabular analysis and cryptographic hashes for evidence integrity. Understand when not to use a library.

## Technical model

Libraries wrap real operating-system and protocol functions. Requests sends real HTTP requests; a wrong URL can contact a real service. Scapy can send crafted packets; a wrong interface or destination can affect a real network. PyShark delegates protocol decoding to TShark; parsing a PCAP is safer than starting a live capture. python-evtx reads Windows Event Log files; treat those files as sensitive evidence.

A Python venv separates the project's dependencies from Kali's system Python. It does not isolate network access or make a program safe. A Python script run as root has the same broad privilege risks as any other root process.

## Lesson 1 — Requests, HTTP clients and safe automation


### Command walkthrough

Run each example in the environment named by the lesson. Confirm the machine identity and target before execution. Read the options, run one command at a time, and record the actual output; do not broaden the target scope to resolve an error.

Install in the active venv:

```bash
python -m pip install requests
python -m pip show requests
```

### Worked example — loopback target only

```python
import requests

url = "http://127.0.0.1:3000/"
response = requests.get(url, timeout=5, allow_redirects=False)

print("status:", response.status_code)
print("content-type:", response.headers.get("content-type"))
print("body bytes:", len(response.content))
```

Run only while your own Juice Shop instance is running. `timeout=5` prevents the client waiting forever; `allow_redirects=False` lets you inspect a redirect rather than automatically following it. HTTP status and headers depend on the running target version. If the connection is refused, check the local Compose service; do not substitute a public URL.

Use a `requests.Session` when you need to preserve cookies across requests. Do not print or store live session cookies in a report.

## Lesson 2 — Scapy and PyShark for packet analysis

Install the libraries in the venv and confirm TShark exists:

```bash
python -m pip install scapy pyshark
command -v tshark
tshark --version
```

Read a saved capture with Scapy:

```python
from scapy.all import rdpcap, IP, TCP

packets = rdpcap("owned-lab-capture.pcap")
for packet in packets:
    if IP in packet and TCP in packet:
        print(packet[IP].src, "->", packet[IP].dst,
              packet[TCP].sport, "->", packet[TCP].dport)
```

The code reads a local capture file. It prints only packets that contain both IP and TCP layers. It does not transmit packets. The field values come from the capture; do not treat them as the full application story.

PyShark example:

```python
import pyshark

capture = pyshark.FileCapture(
    "owned-lab-capture.pcap",
    display_filter="dns",
    keep_packets=False,
)
try:
    for packet in capture:
        print(packet.number, packet.sniff_time, packet.highest_layer)
finally:
    capture.close()
```

PyShark uses TShark's dissectors. Always close captures and consider packet-size limits for large captures. Display filters select packets for analysis; they do not change the original PCAP.

## Lesson 3 — EVTX parsing, hashing and evidence-safe processing

Install the parser into the venv:

```bash
python -m pip install python-evtx pandas
```

Example parsing pattern:

```python
from Evtx.Evtx import Evtx

with Evtx("owned-export.evtx") as log:
    for index, record in enumerate(log.records()):
        if index >= 10:
            break
        print(record.xml()[:500])
```

This reads at most ten records from an EVTX file. XML fields depend on the event source and provider. Parse the actual schema; do not assume all Windows events use the same field names.

For integrity:

```bash
sha256sum owned-export.evtx
```

Do not upload customer EVTX, PCAP or authentication logs to public analysis sites without permission. Avoid logging tokens, passwords or private user content.

### Independent task

Build a script that accepts a PCAP or EVTX filename, validates the extension, hashes the original, extracts a small summary into a new output file and logs parse failures. Add tests for missing files, invalid input and malformed records.


### Guided practical

Start your own Juice Shop instance using the lab guide. Run the Requests example against `http://127.0.0.1:3000/`, record its actual status code and content type, and compare the result with a browser request to the same local page. Then save a short response summary without cookies, tokens or personal data. Stop if the URL is not loopback or the local service is not the CyberQuest target.

### Defensive connection

A SOC needs reliable parsers that preserve source context and do not silently discard malformed events. A penetration tester needs scripts that make evidence repeatable and distinguish a test request from an unintended network action.

### Cleanup

Close captures, deactivate the venv and keep only the lab PCAP/EVTX needed for your portfolio. Use synthetic lab identities and do not put real credentials in notebooks or source control.
