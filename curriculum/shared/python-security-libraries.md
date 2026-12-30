# Python security libraries and packet/data engineering

**Execution boundary:** use a dedicated Python virtual environment. PCAP examples must be captures from your own lab or explicitly authorised teaching material. The Requests practical targets only the local Juice Shop. Live packet sending/sniffing is a separate, explicitly scoped exercise.

## Short forms you may see in this module

You do not need to know these before you begin. Use this table when a short form appears in the instructions. The [CyberQuest beginner dictionary](../../docs/BEGINNER_GLOSSARY.md) explains more terms.

| Short form | Full name and simple meaning |
|---|---|
| **DNS** | **Domain Name System** — The service that looks up computer names and finds their network addresses. |
| **EVTX** | Windows Event Log file format — A file that stores exported Windows event records. |
| **HTTP** | **Hypertext Transfer Protocol** — The rules browsers and websites use to exchange requests and responses. |
| **PCAP** | **Packet Capture** — A saved recording of network packets. |
| **TCP** | **Transmission Control Protocol** — A network method that establishes a connection and checks that data arrives in order. |
| **CSV** | **Comma-Separated Values** — A text format for storing data in rows and columns. |
| **DNS** | **Domain Name System** — The service that looks up computer names and finds their network addresses. |
| **EVTX** | **Windows Event Log file format** — The format Windows uses for saved event logs. |
| **HTTP** | **Hypertext Transfer Protocol** — The rules browsers and websites use to exchange requests and responses. |
| **IP** | **Internet Protocol** — The addressing system used to send data between computers and networks. |
| **JSON** | **JavaScript Object Notation** — A text format for storing and exchanging structured information. |
| **PCAP** | **Packet Capture** — A saved record of network packets that can be examined later. |
| **SHA-256** | **Secure Hash Algorithm 256-bit** — A hash function that produces a 256-bit result to help check whether data has changed. |
| **SOC** | **Security Operations Center** — The team that monitors activity and investigates security alerts. |
| **TCP** | **Transmission Control Protocol** — A network method that establishes a connection and checks that data arrives in order. |
| **URL** | **Uniform Resource Locator** — The address used to identify a webpage or other online resource. |
| **UTC** | **Coordinated Universal Time** — A common time reference used to compare events across locations. |
| **XML** | **Extensible Markup Language** — A structured text format that uses named tags to store data. |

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

### What Requests is and where to run it

The Requests package is a ready-made Python library. A library is code someone else has written so you do not have to build every feature yourself. Requests lets a Python program send a web request and read the website's reply.

First activate the Python practice environment you created in the previous module. Run the commands in Kali, from your practice folder:

~~~bash
cd ~/cyberquest-practice/python
source .venv/bin/activate
python --version
which python
python -m pip install --upgrade pip
python -m pip install requests
python -m pip show requests
~~~

- **cd** moves into the practice folder.
- **source .venv/bin/activate** activates your separate Python environment. The prompt may show (.venv).
- **python --version** shows the Python version being used.
- **which python** should point inside the .venv folder.
- **python -m pip** runs the package installer using that exact Python interpreter.
- **install --upgrade pip** updates the package installer inside the environment.
- **install requests** installs the Requests library.
- **show requests** displays package details and the installed version.

If which python does not point inside .venv, stop and activate the environment again. Do not install packages into the operating system's Python installation.

Before running the Python program, start the practice website on your own computer. Open a terminal in the CyberQuest repository folder (the folder that contains the labs directory) and run:

~~~bash
docker compose -f labs/juice-shop/compose.yaml config
docker compose -f labs/juice-shop/compose.yaml up -d
docker compose -f labs/juice-shop/compose.yaml ps
curl -i http://127.0.0.1:3000/
~~~

- docker compose manages the website's containers using its setup file.
- -f chooses the file that describes this practice website.
- config checks the setup file but does not start the website.
- up -d starts the website in the background. The -d option means detached, so the website continues running after the command returns to the prompt.
- ps lists the containers and shows whether they are running.
- curl -i asks the local website for its home page and displays the response headers.

You should see a container in a running state and an HTTP response from 127.0.0.1 port 3000. If the container is not running, check the Compose output and stop; do not replace the address with a public website.

Now return to your Python practice folder. The next steps show you how to create request_demo.py yourself. The program uses only http://127.0.0.1:3000/. The address 127.0.0.1 means the same computer where the program runs. The number 3000 is the local service port.

In the code, requests.get(...) sends a request to read the page. timeout=(3, 5) limits the time spent establishing the connection and waiting for a response. allow_redirects=False means do not automatically follow a redirect to another address. This is important because the lesson is restricted to the local target.

After you create and run request_demo.py below, the result prints:
- status: the HTTP response status number, such as 200 or 302;
- content-type: the kind of data returned, such as HTML;
- body bytes: the size of the response in bytes;
- redirect location: the address the server requested the client to visit next, if there is one.

The exact status and size may differ. A 200 response normally means the request succeeded. A 302 normally means the server wants to redirect. A connection error usually means the local website is not running or the address/port is wrong. Check the Juice Shop container in the virtualization lesson; do not replace the address with an unrelated website.

Lesson 1.3 shows how a Requests Session keeps cookies between requests in the same program. This is how a program can maintain a website session. The example prints cookie names, not secret cookie values. Never print or save the values of real session cookies.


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

Create the program file in ~/cyberquest-practice/python:

~~~bash
cat > request_demo.py <<'PY'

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
PY
~~~

Run the program:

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

A Requests Session preserves cookies and connection state between requests. A cookie is a small piece of information a website may use to remember a browser's session. Some cookies are credentials, so this example prints their names only, never their secret values.

Create session_demo.py:

~~~bash
cat > session_demo.py <<'PY'

import requests

with requests.Session() as session:
    first = session.get("http://127.0.0.1:3000/", timeout=5)
    print("first status:", first.status_code)
    print("cookie names:", sorted(session.cookies.keys()))
PY
~~~

Run it:

~~~bash
python session_demo.py
~~~

The output should contain a first status line and a list of cookie names. The exact names depend on the local Juice Shop version. Do not print or share cookie values.

A cookie is a credential; do not log or commit its contents.

## Lesson 2 — Scapy and PyShark for packet analysis

### What a packet capture file contains

A packet capture (PCAP) is a saved record of network packets. It may contain addresses, ports, protocol details and sometimes application data. Use only a capture made on your own practice network or supplied as training material. Do not open a recording from somebody else's network unless it was explicitly provided for this purpose.

Before analysing packets, copy the loopback capture you created in the Networking module into this Python practice folder. If that earlier lesson has not been completed, go back and create the file first; do not use an unrelated capture.

On Kali:

~~~bash
cd ~/cyberquest-practice/python
source .venv/bin/activate
cp ~/cyberquest-practice/packet-captures/loopback-8000.pcap owned-lab-capture.pcap
ls -lh owned-lab-capture.pcap
~~~

- cd moves into the folder that holds your Python exercises.
- source activates the separate Python environment.
- cp makes a copy of the capture from the previous lesson.
- ls -lh shows the file name and its size in easy-to-read units.

You should see owned-lab-capture.pcap with a size greater than zero. If cp says the source file does not exist, return to the Networking module's packet-capture practical and complete it.

Install the Python packages inside the activated practice environment:

~~~bash
python -m pip install scapy pyshark
command -v tshark
tshark --version
~~~

- scapy and pyshark are Python libraries for reading and working with packet data.
- command -v tshark checks whether the TShark program can be found.
- tshark --version prints the installed program version.

PyShark uses TShark to understand many network protocols. Installing PyShark alone does not install the TShark program. If command -v tshark prints nothing, install it from Kali's configured software repository:

~~~bash
sudo apt update
sudo apt install tshark
~~~

Read the package prompt before accepting. sudo asks for administrator permission; apt update refreshes the software list; apt install tshark installs the separate packet-reading program. After installation, check again with command -v tshark and tshark --version. Do not download a random binary.

The Scapy example opens the named capture file with rdpcap. It then checks each packet:
- IP in packet asks whether the packet contains an IP header;
- TCP in packet asks whether it contains a TCP header;
- .src and .dst read the source and destination addresses;
- .sport and .dport read the source and destination port numbers.

Run the script from the folder containing owned-lab-capture.pcap, or provide its correct path. Example output might look like:

~~~text
192.168.77.10 -> 192.168.77.20 51522 -> 80
~~~

The numbers will differ for your capture. Read the line as “the first computer sent traffic from port 51522 to port 80 on the second computer”. A port number alone does not prove what application data was exchanged.

The PyShark example uses FileCapture to open the same file and display_filter="tcp.port == 8000" to show packets from the local web exercise. It prints the packet number, capture time and highest-level protocol. If the result is empty, check that the saved capture contains traffic for port 8000 and that you copied the correct file.

The finally section closes the capture file even if the loop stops with an error. This prevents the file remaining open unnecessarily.


### 2.1 Install tools in the venv and check TShark

~~~bash
python -m pip install scapy pyshark
command -v tshark
tshark --version
~~~

PyShark requires TShark. A Python package installation alone does not provide the protocol dissector executable.

### 2.2 Read a saved PCAP using Scapy

Create scapy_read_demo.py in the same folder as owned-lab-capture.pcap:

~~~bash
cat > scapy_read_demo.py <<'PY'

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
PY
~~~

Run it:

~~~bash
python scapy_read_demo.py
~~~

The output should show lines beginning with 127.0.0.1 and ending with destination port 8000. The other port is a temporary port chosen by Kali. The exact port number and number of lines depend on the packets in your capture.

rdpcap reads a local capture file. The IP and TCP checks ensure that the selected packet contains both layers. The code prints endpoints and ports; it does not transmit packets. The values come from the capture and do not reveal the full application story.

### 2.3 Filter the same saved web traffic with PyShark

Create pyshark_read_demo.py:

~~~bash
cat > pyshark_read_demo.py <<'PY'

import pyshark

capture = pyshark.FileCapture(
    "owned-lab-capture.pcap",
    display_filter="tcp.port == 8000",
    keep_packets=False,
)
try:
    for packet in capture:
        print(packet.number, packet.sniff_time, packet.highest_layer)
finally:
    capture.close()
PY
~~~

Run it:

~~~bash
python pyshark_read_demo.py
~~~

You should see packet numbers, capture times and protocol names for the TCP port 8000 traffic. If it prints no packet rows, check the input file and filter. The finally block in the program closes the capture file even when an error occurs.

FileCapture reads an existing file. display_filter selects DNS packets after dissection. keep_packets=False avoids retaining every decoded packet in memory. The finally block closes the underlying capture even if parsing raises an error.

A display filter is not a capture filter; it does not change the original PCAP.

## Lesson 3 — EVTX parsing, event data and evidence-safe processing

### Read a Windows event export without changing it

A Windows event export file uses the .evtx extension. It contains records about things that happened on a Windows computer, such as a login or service start. The python-evtx package reads this format. The pandas package helps organise tabular data.

First, create a small export from your own disposable CyberQuest Windows VM. Do not use your everyday Windows computer or an employer's machine.

Inside the disposable Windows VM, open PowerShell as Administrator and run:

~~~powershell
New-Item -ItemType Directory -Force -Path C:\CQ-PYTHON-LAB | Out-Null
wevtutil epl System C:\CQ-PYTHON-LAB\System-Demo.evtx /ow:true
Get-Item C:\CQ-PYTHON-LAB\System-Demo.evtx | Format-List FullName,Length,LastWriteTime
~~~

- New-Item creates the practice folder. -Force means it can reuse the folder if it already exists.
- Out-Null hides the folder-creation object from the screen; it does not delete the folder.
- wevtutil is a Windows tool for working with event logs.
- epl means “export log”. System is the name of the Windows event log being exported.
- /ow:true allows the command to replace a previous file with the same name in this practice folder.
- Get-Item displays information about the exported file.
- Format-List arranges the file details as a readable list.

You should see the full file name and a Length greater than zero. This exports only the System log from the disposable VM.

Now transfer that file to Kali using the Windows OpenSSH server configured in the earlier SSH lesson. On Kali, open a terminal and enter your Python practice folder:

~~~bash
cd ~/cyberquest-practice/python
sftp WINDOWS_USER@WINDOWS_LAB_IP
~~~

Replace WINDOWS_USER with the normal account name on your disposable Windows VM, and WINDOWS_LAB_IP with the address you recorded from that VM. Use the same verified host identity as in the SSH lesson. If the host key unexpectedly changes, stop and verify it on the Windows VM; do not bypass the warning.

At the sftp> prompt, type:

~~~text
sftp> get C:/CQ-PYTHON-LAB/System-Demo.evtx owned-export.evtx
sftp> bye
~~~

get downloads the named Windows file and saves it on Kali as owned-export.evtx. bye closes the transfer session.

Back at the Kali prompt, confirm the file arrived:

~~~bash
ls -lh owned-export.evtx
~~~

You should see owned-export.evtx with a size greater than zero. If the SFTP connection fails, check that the Windows sshd service is running, the VM address is correct and the private lab firewall rule permits the connection. Do not connect to a different computer.

Stay in the Kali Python practice folder and confirm the separate environment is active:

~~~bash
cd ~/cyberquest-practice/python
source .venv/bin/activate
which python
python --version
~~~

The which command should show a path ending in /cyberquest-practice/python/.venv/bin/python. If it points to the system Python, activate the environment again before installing packages.

Inside your activated Python environment, run:

~~~bash
python -m pip install python-evtx pandas
python -m pip show python-evtx pandas
~~~

The first command installs both packages. The second shows their versions and installation locations. Record the versions because another computer may have a different version and behave slightly differently.

The Python example opens owned-export.evtx and reads at most ten records. enumerate adds a counter, if index >= 10 stops after ten entries, and record.xml()[:500] displays only the first 500 characters of each record. This makes the preview manageable; it is not a complete investigation.

You may see XML text beginning with an event tag and containing fields such as provider, event identifier and time. The exact fields depend on the event. If the file cannot be found, check that it is in the current folder and that you used the correct filename. Do not download a random event export.

Before analysing evidence, calculate its fingerprint:

~~~bash
sha256sum owned-export.evtx
cp --reflink=auto owned-export.evtx working-copy.evtx
sha256sum owned-export.evtx working-copy.evtx
~~~

- sha256sum calculates a SHA-256 digital fingerprint.
- cp makes a copy.
- --reflink=auto asks the file system to use a space-saving copy method when available; if it is not available, cp falls back to a normal copy.
- The two values should match before the copy is changed.

The CyberQuest normaliser command later in this lesson reads synthetic JSON Lines input. --input selects the source file, --output selects the cleaned records file, --summary selects the counts/summary file, and --errors selects a file for malformed-record details. The output paths are examples under your private evidence folder. Check that the source file exists before running it, and inspect the summary rather than assuming that all input records were accepted.

For the exact CyberQuest sample file, the program should report:

~~~text
Processed 3 events; 0 malformed records. Output SHA-256: [a 64-character hexadecimal value]
~~~

The fingerprint is calculated from the sanitised output and is printed by the program; the bracketed explanation above is not text you type.

Inspect the cleaned events and summary:

~~~bash
cat evidence/CQ-PYTHON-001/sanitised-events.jsonl
cat evidence/CQ-PYTHON-001/summary.json
cat evidence/CQ-PYTHON-001/errors.jsonl
~~~

The cleaned event lines should show:
- the first event timestamp changed from 09:12:10 at +03:00 to 06:12:10Z;
- the second event remains 06:15:00Z because it already included the UTC marker Z;
- the third event remains 06:18:30Z;
- password, authorization and cookie values replaced by [REDACTED].

The summary should report three processed events and zero malformed records. The errors file should be empty because the sample has no malformed JSON lines. If a malformed-record count is greater than zero, inspect the error summary and do not quietly discard those records. The exercise uses synthetic records so you can learn the process without exposing real personal or customer information.


### 3.1 Install the parser and tabular library

~~~bash
python -m pip install python-evtx pandas
python -m pip show python-evtx pandas
~~~

Record installed versions because parser behaviour and data types can change between releases.

### 3.2 Read a small number of EVTX records

Create evtx_preview.py in the same folder as owned-export.evtx:

~~~bash
cat > evtx_preview.py <<'PY'

from Evtx.Evtx import Evtx

with Evtx("owned-export.evtx") as log:
    for index, record in enumerate(log.records()):
        if index >= 10:
            break
        print(record.xml()[:500])
PY
~~~

Run it:

~~~bash
python evtx_preview.py
~~~

You should see short XML previews from up to ten Windows event records. Each preview begins with an Event element. The records and fields differ depending on what happened inside the disposable Windows VM. If Python says the file is missing, run pwd and ls -l owned-export.evtx and check that you are in the Python practice folder.

This reads at most ten records. XML fields depend on the event source/provider. Parse the actual event schema; do not assume all Windows Event IDs have the same data fields. Never print full private event records into a shared report.

### 3.3 Hash the original and work from a copy

~~~bash
sha256sum owned-export.evtx
cp --reflink=auto owned-export.evtx working-copy.evtx
sha256sum owned-export.evtx working-copy.evtx
~~~

The two long SHA-256 values should be identical. If they differ, stop and investigate before analysing the copy. Matching hashes show that the files contained the same bytes at the time they were checked. Use working-copy.evtx for further experiments and leave owned-export.evtx unchanged. Record that the source was the System log from your disposable CyberQuest Windows VM.

### 3.4 Process synthetic event data using the CyberQuest utility

The repository contains labs/python/event_normalizer.py. It uses only the standard library to read JSONL, redact sensitive key names, normalise timezone-aware timestamps and produce a SHA-256 summary.

Open a terminal in the CyberQuest repository root — the folder that contains the labs and tests directories. Check the location before running the commands:

~~~bash
pwd
ls labs/python/event_normalizer.py labs/python/synthetic-events.jsonl
umask 077
mkdir -p evidence/CQ-PYTHON-001
chmod 700 evidence/CQ-PYTHON-001
~~~

The ls command should display both named files. If it says a file is missing, you are not in the repository root; open the correct CyberQuest folder in VS Code and use its terminal. umask 077 makes new files private to your user by default. mkdir creates the output folder, and chmod 700 restricts access to your account.

Now run the normaliser against the synthetic sample:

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

This runs the focused tests for the normaliser. You should see six test names ending with ok and a final summary saying Ran 6 tests and OK. The exact time varies. If the command cannot find the test file, confirm that you are still in the CyberQuest repository root.

### Independent task

Build a program that accepts JSONL or CSV, validates the input schema, reports malformed records, counts event types and writes a summary. Add tests for a valid file, empty file, invalid JSON, missing fields and unexpected types. Keep credentials and raw customer data out of your test set.

### Guided practical

Start your own Juice Shop, run the Requests example against the loopback URL, record the actual response, and compare it with a browser request. Then parse a saved PCAP or synthetic event file and explain which fields are observed versus derived.

### Defensive connection

A SOC needs parsers that preserve source context and do not silently discard malformed events. A penetration tester needs scripts that make evidence repeatable and distinguish a test request from an unintended network action.

### Evidence and cleanup

Save source, test output, package versions, input schema and output hash. Do not upload customer EVTX, PCAP or authentication logs to public analysis services without permission. Deactivate the virtual environment with deactivate. Keep only the lab material needed for the portfolio; do not store tokens, passwords or personal data in notebooks or source control.
