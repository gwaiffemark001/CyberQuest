# Python programming for cybersecurity

**Execution boundary:** examples run in a dedicated Python virtual environment under your Kali practice directory. This module uses local synthetic data. It does not scan a network or execute external commands unless a later section explicitly introduces a safe subprocess example.

## Learning outcomes

You will:
1. run the interpreter and distinguish interactive execution from a script;
2. create and activate a Python virtual environment;
3. understand strings, integers, floats, booleans, None, lists, tuples, sets and dictionaries;
4. use conditions, loops, functions and return values;
5. read files with pathlib and parse JSON/CSV;
6. handle exceptions without silently hiding errors;
7. validate command-line arguments with argparse;
8. distinguish text strings from bytes and calculate a SHA-256 digest;
9. call an operating-system program without unsafe shell string concatenation;
10. write unit tests for parsing and decision logic.

## Technical model — how Python executes a program

Python source is text that the Python interpreter parses and executes. When you type python3 at the terminal without a filename, the interpreter enters interactive mode. When you run python3 program.py, it reads and executes a script file.

Names refer to objects. A variable does not need a declared type, but the value still has a type. The expression "22" is a string; 22 is an integer. A string is not the same as bytes. This distinction matters when reading files, parsing network payloads and calculating hashes.

A security script should be predictable and observable:
- validate input before using it;
- keep secrets out of command lines, files and logs;
- use explicit file encodings;
- handle expected errors and show useful diagnostics;
- avoid executing user input as Python code;
- avoid shell command construction from untrusted strings;
- test the logic with valid, invalid and boundary cases.

## Lesson 1 — Interpreter, virtual environments, data types and control flow

### Command walkthrough — create and activate the Python environment

Run these commands in order and verify that the interpreter path points inside the project virtual environment.



### 1.1 Check Python on Kali

~~~bash
python3 --version
command -v python3
python3 -c 'print("CyberQuest Python ready")'
~~~

- --version prints the interpreter version.
- command -v shows which executable the shell will run.
- -c executes the quoted Python statement and exits.

Expected last output:

~~~text
CyberQuest Python ready
~~~

### 1.2 Create a project workspace and virtual environment

~~~bash
mkdir -p ~/cyberquest-practice/python
cd ~/cyberquest-practice/python
python3 -m venv .venv
source .venv/bin/activate
python --version
which python
python -m pip --version
~~~

- mkdir -p creates the directory and parents if needed.
- cd changes the current directory.
- python3 -m venv .venv creates a separate Python environment in .venv.
- source activates the environment in the current shell.
- which python should now point to .venv/bin/python.
- python -m pip runs pip using that interpreter.

The virtual environment separates package versions from Kali's system Python. It does not block network access or protect the host from a program running with excessive privileges.

When finished, deactivate it:

~~~bash
deactivate
~~~

### 1.3 Learn the basic data types

Create types_demo.py:

~~~python
username = "cqstudent"       # str: text
failed_count = 3             # int: whole number
elapsed_seconds = 1.25       # float: decimal number
is_locked = False            # bool: True or False
last_login = None             # NoneType: no value recorded

print(type(username).__name__, username)
print(type(failed_count).__name__, failed_count)
print(type(elapsed_seconds).__name__, elapsed_seconds)
print(type(is_locked).__name__, is_locked)
print(type(last_login).__name__, last_login)
~~~

Run it:

~~~bash
python types_demo.py
~~~

Expected output:

~~~text
str cqstudent
int 3
float 1.25
bool False
NoneType None
~~~

The type is important. A number read from a CSV file may still be text until you convert it. Comparing the string "3" with integer 3 does not produce the same result as comparing two integers.

### 1.4 Collections: list, tuple, set and dictionary

~~~python
ports = [22, 80, 443]                 # list: ordered and mutable
target = ("cq-linux-target", "192.168.77.20")  # tuple: ordered and immutable
unique_users = {"cqstudent", "analyst1", "cqstudent"}  # set: unique values
event = {
    "host": "cq-linux-target",
    "event_type": "authentication_failure",
    "count": 3,
}                                   # dict: key/value mapping

print(ports[0])
print(target[1])
print(sorted(unique_users))
print(event["event_type"])
~~~

Expected output:

~~~text
22
192.168.77.20
['analyst1', 'cqstudent']
authentication_failure
~~~

- A list keeps order and allows updates.
- A tuple keeps order but cannot be changed after creation.
- A set removes duplicate values and does not promise a meaningful order.
- A dictionary maps a key such as host to a value such as cq-linux-target.

### 1.5 Conditions and loops

~~~python
failed_logons = 3

if failed_logons >= 5:
    print("Review authentication activity")
elif failed_logons > 0:
    print("Some failures recorded")
else:
    print("No failures in this sample")

for port in [22, 80, 443]:
    print("Recorded service port:", port)
~~~

Expected output:

~~~text
Some failures recorded
Recorded service port: 22
Recorded service port: 80
Recorded service port: 443
~~~

The if/elif/else block selects one path. The for loop processes each value in the list. Indentation determines which statements belong to each block; inconsistent indentation causes a syntax error.

### Guided practical

Change the count to 0, 2 and 6. Predict the output before running each version. Add port 8080 to the list. Explain what changed and why.

## Lesson 2 — Functions, files, JSON, CSV and exceptions

### 2.1 Write a function that can be tested

Create function_demo.py:

~~~python
def count_failed_events(events: list[dict]) -> int:
    """Return the number of events whose event_type is authentication_failure."""
    total = 0
    for event in events:
        if event.get("event_type") == "authentication_failure":
            total += 1
    return total


sample_events = [
    {"event_id": "1", "event_type": "authentication_failure"},
    {"event_id": "2", "event_type": "authentication_success"},
    {"event_id": "3", "event_type": "authentication_failure"},
]

print(count_failed_events(sample_events))
~~~

Run:

~~~bash
python function_demo.py
~~~

Expected output:

~~~text
2
~~~

- def defines a function.
- events is a parameter; the function receives a list of dictionaries.
- -> int is a type hint describing the expected return type.
- event.get("event_type") reads the value or returns None if the key is missing.
- return sends the result to the caller.

A type hint helps readers and development tools. Python does not automatically enforce every type hint at runtime.

### 2.2 Read a JSON file safely

Create events.json:

~~~json
[
  {"event_id":"CQ-001","event_type":"authentication_failure","host":"CQ-LINUX01"},
  {"event_id":"CQ-002","event_type":"authentication_success","host":"CQ-LINUX01"},
  {"event_id":"CQ-003","event_type":"process_creation","host":"CQ-WIN01"}
]
~~~

Create read_json.py:

~~~python
import json
from pathlib import Path

source = Path("events.json")
try:
    text = source.read_text(encoding="utf-8")
    events = json.loads(text)
except FileNotFoundError:
    raise SystemExit(f"Input file not found: {source}")
except json.JSONDecodeError as error:
    raise SystemExit(f"Invalid JSON at line {error.lineno}, column {error.colno}")

if not isinstance(events, list):
    raise SystemExit("Expected the JSON root value to be a list")

print("event count:", len(events))
for event in events:
    if not isinstance(event, dict):
        print("Skipping non-object record")
        continue
    print(event.get("event_id", "no-id"), event.get("event_type", "unknown"))
~~~

Run it:

~~~bash
python read_json.py
~~~

Expected output for the exact sample:

~~~text
event count: 3
CQ-001 authentication_failure
CQ-002 authentication_success
CQ-003 process_creation
~~~

- Path represents a filesystem path.
- read_text reads text using the specified encoding.
- json.loads parses JSON text into Python objects.
- FileNotFoundError means the path is missing or inaccessible.
- JSONDecodeError means the text is not valid JSON.
- isinstance checks whether a value is of a specified type.
- dict.get provides a default if a key is missing.

Do not catch every possible exception and continue silently. Handle errors you understand; allow unexpected programming errors to remain visible during development.

### 2.3 Read CSV data

Create users.csv:

~~~csv
username,role,enabled
cqstudent,learner,true
analyst1,analyst,true
disabled-demo,learner,false
~~~

Create read_csv.py:

~~~python
import csv
from pathlib import Path

with Path("users.csv").open("r", encoding="utf-8", newline="") as stream:
    rows = csv.DictReader(stream)
    for row in rows:
        enabled = row["enabled"].lower() == "true"
        print(row["username"], row["role"], enabled)
~~~

Expected output:

~~~text
cqstudent learner True
analyst1 analyst True
disabled-demo learner False
~~~

CSV fields are strings. Convert values such as true/false and numeric counts explicitly instead of assuming the library infers the intended type.

### 2.4 Exceptions, finally and logging

~~~python
import logging
from pathlib import Path

logging.basicConfig(level=logging.INFO, format="%(levelname)s %(message)s")
source = Path("events.json")

try:
    raw = source.read_text(encoding="utf-8")
    logging.info("Read input file")
except OSError:
    logging.exception("Could not read the input file")
    raise SystemExit(1)
~~~

logging records program activity. logging.exception includes traceback information inside an exception handler. Do not log passwords, cookies, private keys, tokens or unredacted customer records.

### Guided practical

Create an input file with one valid record, one missing field and one malformed JSON line. Update your program to count valid records and report the line number for malformed data. Do not print the raw line if it could contain sensitive data.

## Lesson 3 — Command-line tools, bytes, hashes, subprocesses and tests

### 3.1 Add command-line arguments with argparse

Create cli_demo.py:

~~~python
import argparse
from pathlib import Path

parser = argparse.ArgumentParser(description="Count lines in a training file")
parser.add_argument("input_file", type=Path, help="Path to the text file")
parser.add_argument("--limit", type=int, default=1000, help="Maximum lines to read")
args = parser.parse_args()

if args.limit < 1:
    parser.error("--limit must be at least 1")

with args.input_file.open("r", encoding="utf-8") as stream:
    lines = [next(stream, None) for _ in range(args.limit)]
print("lines read:", sum(line is not None for line in lines))
~~~

Run:

~~~bash
python cli_demo.py events.json --limit 2
python cli_demo.py --help
~~~

The first command reads at most two lines. --help prints usage. argparse validates the integer option and produces a consistent error message if the input is invalid.

### 3.2 Understand strings, bytes and hashes

~~~python
import hashlib

text = "CyberQuest evidence"
data = text.encode("utf-8")
digest = hashlib.sha256(data).hexdigest()

print("text type:", type(text).__name__)
print("data type:", type(data).__name__)
print("bytes:", len(data))
print("sha256:", digest)
~~~

- str represents Unicode text.
- encode("utf-8") converts text to bytes.
- hashlib.sha256 calculates a digest from bytes.
- hexdigest returns the digest as hexadecimal characters.

A hash identifies the exact bytes supplied. It does not prove who created the file or that the original acquisition was trustworthy.

### 3.3 Run a local system command safely

When a task genuinely requires an operating-system command, prefer subprocess with an argument list:

~~~python
import subprocess

result = subprocess.run(
    ["id", "-un"],
    check=True,
    capture_output=True,
    text=True,
    timeout=5,
)
print(result.stdout.strip())
~~~

- The list contains the executable and separate arguments.
- check=True raises an exception if the command exits unsuccessfully.
- capture_output=True captures standard output and standard error.
- text=True decodes output into strings.
- timeout=5 stops waiting after five seconds.

Avoid shell=True with data taken from a user, network packet, log record or file. Passing untrusted text into a shell command can turn data into executable shell syntax.

### 3.4 Unit test a function

Create test_counts.py:

~~~python
import unittest
from function_demo import count_failed_events


class CountFailedEventsTests(unittest.TestCase):
    def test_counts_only_failed_events(self):
        rows = [
            {"event_type": "authentication_failure"},
            {"event_type": "authentication_success"},
            {"event_type": "authentication_failure"},
        ]
        self.assertEqual(count_failed_events(rows), 2)

    def test_empty_list_returns_zero(self):
        self.assertEqual(count_failed_events([]), 0)

    def test_missing_event_type_is_not_counted(self):
        self.assertEqual(count_failed_events([{"host": "CQ-LINUX01"}]), 0)


if __name__ == "__main__":
    unittest.main()
~~~

Run:

~~~bash
python -m unittest -v
~~~

The tests verify the positive case, empty input and missing field. A passing test proves only the tested behaviour; it does not prove every input or environment is correct.

### Independent task — build a small event utility

Use the runnable labs/python/event_normalizer.py practical:
1. inspect its imports and function definitions;
2. trace how a JSONL line becomes a Python dictionary;
3. identify how password/token/cookie fields are redacted;
4. explain why naive timestamps are not assumed to be UTC;
5. run its unit tests;
6. add one test for a new sensitive field name;
7. record actual input/output hashes and any malformed-record result.

### Defensive connection

Penetration testers use Python to automate repeatable assessment tasks and transform tool output. SOC analysts use it to parse logs, normalise event fields, build timelines, match indicators and validate detections. Input validation, safe subprocess execution and transparent errors matter in both careers.

### Evidence and cleanup

Save source code, tests, tool versions and output hashes. Keep synthetic input separate from live endpoint data. Deactivate the virtual environment with deactivate. Never commit real authentication logs, tokens or customer data.

