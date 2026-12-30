# Python security libraries and packet/data engineering

**Execution boundary:** use a dedicated Python virtual environment. PCAP examples must be captures from your own lab or explicitly authorised teaching material. The Requests practical targets only the local Juice Shop. Live packet sending/sniffing is a separate, explicitly scoped exercise.

## Learning outcomes

You will use Requests for HTTP clients, Scapy for packet dissection, PyShark for TShark-backed analysis, python-evtx for Windows event files, pandas for tabular data and hashlib/pathlib/json for evidence processing. You will distinguish a saved-file analysis from live network activity and use the local CyberQuest event-normalisation utility to handle synthetic records safely.

## Technical model

Libraries wrap real operating-system and protocol functions:
- Requests sends real HTTP requests. A wrong URL can contact a real service.
- Scapy can construct and send packets; a wrong interface or destination can affect a real network.
- PyShark delegates protocol decoding to TShark. Reading a saved PCAP is safer than starting a live capture.
- python-evtx parses Windows Event Log files, which may contain sensitive identities and commands.
- pandas can transform tabular data but may infer unexpected data types.
- hashlib calculates a digest of exact bytes. A hash is not proof of provenance.

A Python virtual environment separates dependencies from Kali's system Python. It does not isolate network access or make a program safe. A Python script run as root has the same broad privilege risks as any other root process.

## Lesson 1 — Requests, HTTP clients and safe automation

### Command walkthrough — prepare an isolated Requests environment

Use the commands below to create the environment, install the required package and confirm the local interpreter and package version.



### 1.1 Prepare a virtual environment

~~~bash
mkdir -p ~/cyberquest-practice/python
cd ~/cyberquest-practice/python
python3 -m venv .venv
source .venv/bin/activate
python --version
which python
python -m pip install --upgrade pip
python -m pip install requests
python -m pip show requests
~~~

The .venv directory contains an isolated Python environment. source activates it in the current shell so its PATH changes persist. which python should point inside .venv/bin. pip show reports installed package metadata.

### 1.2 Make a bounded request to the local target

Create request_demo.py:

~~~python
import requests

url = "http://127.0.0.1:3000/"
response = requests.get(
    url,
    timeout=(3, 5),
    allow_redirects=False,
)

print("status:", response.status_code)
print("content-type:", response.headers.get("content-type"))
print("body bytes:", len(response.content))
print("redirect location:", response.headers.get("location"))
~~~

Run it only while your own Juice Shop container is running:

~~~bash
python request_demo.py
~~~

- requests.get sends an HTTP GET request.
- timeout=(3, 5) limits connection establishment to three seconds and the read phase to five seconds.
- allow_redirects=False lets you inspect a redirect rather than automatically following it.
- status_code is the HTTP status.
- headers is a case-insensitive response-header mapping.
- response.content is raw response bytes; len reports the byte count.

The values depend on the current local application. If the connection is refused, check the local Compose service; do not substitute a public URL.

### 1.3 Sessions and cookies

A Requests Session preserves cookies and connection state between requests:

~~~python
import requests

with requests.Session() as session:
    first = session.get("http://127.0.0.1:3000/", timeout=5)
    print("first status:", first.status_code)
    print("cookie names:", sorted(session.cookies.keys()))
~~~

The example prints cookie names, not cookie values. A cookie is a credential; do not log or commit its contents.

## Lesson 2 — Scapy and PyShark for packet analysis

### 2.1 Install tools in the venv and check TShark

~~~bash
python -m pip install scapy pyshark
command -v tshark
tshark --version
~~~

PyShark requires TShark. A Python package installation alone does not provide the protocol dissector executable.

### 2.2 Read a saved PCAP using Scapy

~~~python
from scapy.all import rdpcap, IP, TCP

packets = rdpcap("owned-lab-capture.pcap")
for packet in packets:
    if IP in packet and TCP in packet:
        print(
            packet[IP].src,
            "->",
            packet[IP].dst,
            packet[TCP].sport,
            "->",
            packet[TCP].dport,
        )
~~~

rdpcap reads a local capture file. The IP and TCP checks ensure that the selected packet contains both layers. The code prints endpoints and ports; it does not transmit packets. The values come from the capture and do not reveal the full application story.

### 2.3 Read a DNS-only view with PyShark

~~~python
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
~~~

FileCapture reads an existing file. display_filter selects DNS packets after dissection. keep_packets=False avoids retaining every decoded packet in memory. The finally block closes the underlying capture even if parsing raises an error.

A display filter is not a capture filter; it does not change the original PCAP.

## Lesson 3 — EVTX parsing, event data and evidence-safe processing

### 3.1 Install the parser and tabular library

~~~bash
python -m pip install python-evtx pandas
python -m pip show python-evtx pandas
~~~

Record installed versions because parser behaviour and data types can change between releases.

### 3.2 Read a small number of EVTX records

~~~python
from Evtx.Evtx import Evtx

with Evtx("owned-export.evtx") as log:
    for index, record in enumerate(log.records()):
        if index >= 10:
            break
        print(record.xml()[:500])
~~~

This reads at most ten records. XML fields depend on the event source/provider. Parse the actual event schema; do not assume all Windows Event IDs have the same data fields. Never print full private event records into a shared report.

### 3.3 Hash the original and work from a copy

~~~bash
sha256sum owned-export.evtx
cp --reflink=auto owned-export.evtx working-copy.evtx
sha256sum owned-export.evtx working-copy.evtx
~~~

Matching hashes show the files contained the same bytes at hashing time. The copy can be used for analysis. Keep the original unchanged and record where it came from.

### 3.4 Process synthetic event data using the CyberQuest utility

The repository contains labs/python/event_normalizer.py. It uses only the standard library to read JSONL, redact sensitive key names, normalise timezone-aware timestamps and produce a SHA-256 summary.

~~~bash
python3 labs/python/event_normalizer.py \
  --input labs/python/synthetic-events.jsonl \
  --output evidence/CQ-PYTHON-001/sanitised-events.jsonl \
  --summary evidence/CQ-PYTHON-001/summary.json \
  --errors evidence/CQ-PYTHON-001/errors.jsonl
~~~

The sample has three events. The first timestamp has a +03:00 offset and should be converted to UTC. Password, authorization and cookie values are replaced with [REDACTED]. The tool does not assume a timezone when one is missing. It makes no network requests.

Inspect the code, command-line help and unit tests:

~~~bash
python3 labs/python/event_normalizer.py --help
python3 -m unittest discover -s tests -p 'test_event_normalizer.py' -v
~~~

### Independent task

Build a program that accepts JSONL or CSV, validates the input schema, reports malformed records, counts event types and writes a summary. Add tests for a valid file, empty file, invalid JSON, missing fields and unexpected types. Keep credentials and raw customer data out of your test set.

### Guided practical

Start your own Juice Shop, run the Requests example against the loopback URL, record the actual response, and compare it with a browser request. Then parse a saved PCAP or synthetic event file and explain which fields are observed versus derived.

### Defensive connection

A SOC needs parsers that preserve source context and do not silently discard malformed events. A penetration tester needs scripts that make evidence repeatable and distinguish a test request from an unintended network action.

### Evidence and cleanup

Save source, test output, package versions, input schema and output hash. Do not upload customer EVTX, PCAP or authentication logs to public analysis services without permission. Deactivate the virtual environment with deactivate. Keep only the lab material needed for the portfolio; do not store tokens, passwords or personal data in notebooks or source control.
