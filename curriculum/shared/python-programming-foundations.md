# Python programming for cybersecurity

**Execution boundary:** examples run in a dedicated Python virtual environment in your Kali practice directory. They do not scan a network or execute external commands.

## Learning outcomes

Use the Python interpreter, variables, types, collections, control flow, functions, modules, exceptions, files, JSON/CSV, regular expressions, command-line arguments, logging and unit tests to build reliable security utilities.

## Technical model

Python source is executed by an interpreter. Names refer to objects; variables do not need a declared type but values still have types. A string is not the same as bytes. This distinction matters when parsing logs, reading network payloads or hashing evidence. A list is ordered and mutable; a tuple is ordered and immutable; a dictionary maps keys to values; a set stores unique elements.

A security script should be predictable and observable. Validate input, make errors explicit, keep secrets out of command lines/logs, use timeouts for network calls, avoid shell string concatenation, and write tests for parsing and decision logic.

## Lesson 1 — Interpreter, data types and control flow


### Command walkthrough

Run each example in the environment named by the lesson. Confirm the machine identity and target before execution. Read the options, run one command at a time, and record the actual output; do not broaden the target scope to resolve an error.

### Create a virtual environment

```bash
mkdir -p ~/cyberquest-practice/python
cd ~/cyberquest-practice/python
python3 -m venv .venv
source .venv/bin/activate
python --version
which python
```

The `.venv` directory contains an isolated Python environment. `source` runs the activation script in the current shell so its PATH changes persist. `which python` should point inside `.venv/bin`.

### Worked example

Create `types_demo.py`:

```python
from collections import Counter

events = [
    {"user": "analyst1", "result": "success"},
    {"user": "student1", "result": "failure"},
    {"user": "student1", "result": "failure"},
]

failures = [event for event in events if event["result"] == "failure"]
counts = Counter(event["user"] for event in failures)

print("failed events:", len(failures))
print("by user:", dict(counts))
```

Run it:

```bash
python types_demo.py
```

Expected output for the exact data above:

```text
failed events: 2
by user: {'student1': 2}
```

The list comprehension filters event dictionaries. `Counter` counts repeated names. The output is derived from the in-memory data, not from a real log source.

### Guided practical

Add an event with `result: "success"` for student1. Confirm the failure count remains 2. Add a third failure for analyst1 and confirm the user counts change. Explain why the result is deterministic.

## Lesson 2 — Functions, files, JSON/CSV, regex and exceptions

### Technical model

Functions isolate logic and create testable units. Files should be opened using a context manager (`with`) so they close even when an error occurs. JSON supports nested values; CSV is tabular and must handle quoting. Regular expressions are useful for extracting patterns but should not replace a proper parser where a structured format exists.

### Worked example

```python
import json
from pathlib import Path

source = Path("events.json")
events = json.loads(source.read_text(encoding="utf-8"))

def failed_logons(rows):
    return [row for row in rows if row.get("event") == "login_failed"]

try:
    failures = failed_logons(events)
except (TypeError, AttributeError) as exc:
    raise SystemExit(f"Invalid event structure: {exc}")

print(f"failed logons: {len(failures)}")
```

Create a small `events.json` list of objects and run the script. If the file is missing or malformed, Python raises an exception; record and handle it rather than silently treating the file as empty.

### Command-line interface

```python
import argparse

parser = argparse.ArgumentParser(description="Summarise a training event file")
parser.add_argument("input_file", help="Path to the JSON event file")
parser.add_argument("--limit", type=int, default=1000)
args = parser.parse_args()

print(args.input_file, args.limit)
```

`argparse` handles help, validation and usage output. Do not use `eval` on user input. Do not execute a string as Python code to parse a log.

## Lesson 3 — Testing, logging, packaging and reliability

### Worked example

```python
import logging

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s %(levelname)s %(message)s",
)
logging.info("Started local event analysis")
```

Logs should identify the action and outcome without leaking passwords, API keys or private personal data. Use `logging.exception` inside an exception handler when a traceback is needed for debugging.

### Guided practical

Write a command-line script that:
1. accepts a JSON file path;
2. validates that the root value is a list;
3. counts event types;
4. reports malformed records with their index;
5. writes a summary JSON file;
6. logs the start/end and exit status.

Create unit tests for a valid file, empty file, invalid JSON, missing field and unexpected type.

### Independent task

Change the program to process a CSV export and compare its output with the JSON version. Explain differences caused by string fields, missing values, quoting and timestamp formats.

### Defensive connection

Penetration testers use Python to automate repeatable assessment tasks and transform tool output. SOC analysts use it to parse logs, normalise event fields, calculate timelines, enrich indicators and validate detection logic. In both careers, input validation and transparent errors are essential.

### Evidence and cleanup

Save the source, test output and a README explaining the input schema. Do not commit real authentication logs or customer data. Deactivate the venv when finished with `deactivate`.
