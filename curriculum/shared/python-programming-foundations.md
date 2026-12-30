# Python programming for cybersecurity

**Execution boundary:** examples run in a dedicated Python virtual environment under your Kali practice directory. This module uses local synthetic data. It does not scan a network or execute external commands unless a later section explicitly introduces a safe subprocess example.

## Short forms you may see in this module

You do not need to know these before you begin. Use this table when a short form appears in the instructions. The [CyberQuest beginner dictionary](../../docs/BEGINNER_GLOSSARY.md) explains more terms.

| Short form | Full name and simple meaning |
|---|---|
| **CLI** | **Command-Line Interface** — A way to use a program by typing commands and options in a terminal. |
| **CSV** | **Comma-Separated Values** — A text format for storing data in rows and columns. |
| **UTF-8** | A common text-encoding standard that tells programs how characters are stored as bytes. |
| **venv** | **Virtual environment** — A separate Python workspace for a project's packages. |
| **JSON** | **JavaScript Object Notation** — A text format for storing and exchanging structured information. |
| **SHA-256** | **Secure Hash Algorithm 256-bit** — A hash function that produces a 256-bit result to help check whether data has changed. |
| **SOC** | **Security Operations Center** — The team that monitors activity and investigates security alerts. |
| **UTC** | **Coordinated Universal Time** — A common time reference used to compare events across locations. |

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

### What you are doing in this lesson

Python is a programming language: you write instructions in a text file, then the Python interpreter reads those instructions and runs them. You will first check that Python is installed, then create a separate work area so that the packages you install for CyberQuest do not interfere with Kali's system Python.

Type the first three commands one at a time:

```bash
python3 --version
command -v python3
python3 -c 'print("CyberQuest Python ready")'
```

- `python3` starts the Python 3 interpreter.
- `--version` asks it to print the installed version.
- `command -v python3` asks the shell where it found the program.
- `-c` tells Python to run the short instruction in quotes and then exit.
- `print(...)` displays text.

Expected last line: `CyberQuest Python ready`. If the command says Python is not found, record the message and stop; do not download an installer from an unknown website.

Now create the work area and isolated environment:

```bash
mkdir -p ~/cyberquest-practice/python
cd ~/cyberquest-practice/python
python3 -m venv .venv
source .venv/bin/activate
python --version
which python
python -m pip --version
```

- `python3 -m venv .venv` asks Python to create a virtual environment called `.venv` in this folder.
- `source .venv/bin/activate` activates it in the current terminal. Your prompt may gain a `(.venv)` marker.
- `which python` should point to a path ending in `/cyberquest-practice/python/.venv/bin/python`.
- `python -m pip --version` should show that pip is running from the same `.venv` path.

If which python points to /usr/bin/python or another system path, the environment is not active. Check that you ran the source command in the current terminal. Do not install training libraries into the system Python.

If python3 -m venv .venv reports that the venv or ensurepip module is missing, stop and install the matching Kali package from the configured Kali software repositories:

~~~bash
sudo apt update
sudo apt install python3-venv
~~~

- sudo asks for administrator permission.
- apt update refreshes the software-package list.
- apt install python3-venv installs the part of Python needed to create virtual environments.

Then repeat python3 -m venv .venv and source .venv/bin/activate. Do not use sudo to install project libraries into your virtual environment.

A **data type** tells Python what kind of value it is handling. You will create and run this file yourself in the next steps. You should then see:
```text
str cqstudent
int 3
float 1.25
bool False
NoneType None
```
`str` means text, `int` means a whole number, `float` means a decimal number, `bool` means true/false, and `NoneType` means no value was recorded. Python distinguishes the text `"3"` from the number `3`.

The collections example then shows four ways to keep groups of values:
- a **list** keeps an ordered collection that can be changed;
- a **tuple** keeps an ordered collection that cannot be changed after creation;
- a **set** keeps only unique values;
- a **dictionary** stores values under named keys.

The example output should be `22`, `192.168.77.20`, a sorted list containing `analyst1` and `cqstudent`, and `authentication_failure`. The set removes the duplicate `cqstudent`.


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

~~~bash
cat > types_demo.py <<'PY'
username = "cqstudent"       # str: text
failed_count = 3             # int: whole number
elapsed_seconds = 1.25       # float: decimal number
is_locked = False            # bool: True or False
last_login = None            # NoneType: no value recorded

print(type(username).__name__, username)
print(type(failed_count).__name__, failed_count)
print(type(elapsed_seconds).__name__, elapsed_seconds)
print(type(is_locked).__name__, is_locked)
print(type(last_login).__name__, last_login)
PY
~~~

The line beginning with cat creates the file. The text between the first line and the final PY line is saved as Python code. The word PY must appear by itself on the last line to finish the file. The quotes around 'PY' tell the terminal to save the text exactly as written rather than expand special characters.

When the file has been created, check that it exists and run it:

~~~bash
ls -l types_demo.py
~~~

ls -l should show types_demo.py. The file should appear in the listing with a non-zero size.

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

~~~bash
cat > collections_demo.py <<'PY'
ports = [22, 80, 443]                 # list: ordered and changeable
target = ("cq-linux-target", "192.168.77.20")  # tuple: ordered and fixed
unique_users = {"cqstudent", "analyst1", "cqstudent"}  # set: unique values
event = {
    "host": "cq-linux-target",
    "event_type": "authentication_failure",
    "count": 3,
}                                   # dictionary: key/value mapping

print(ports[0])
print(target[1])
print(sorted(unique_users))
print(event["event_type"])
PY
~~~

Run the program:

~~~bash
python collections_demo.py
~~~

Expected output: the first port, the target address, the two unique usernames in sorted order, and the event type. The repeated cqstudent entry appears only once because a set keeps unique values.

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

~~~bash
cat > conditions_demo.py <<'PY'
failed_logons = 3

if failed_logons >= 5:
    print("Review authentication activity")
elif failed_logons > 0:
    print("Some failures recorded")
else:
    print("No failures in this sample")

for port in [22, 80, 443]:
    print("Recorded service port:", port)
PY
~~~

Run:

~~~bash
python conditions_demo.py
~~~

Expected output:

~~~text
Some failures recorded
Recorded service port: 22
Recorded service port: 80
Recorded service port: 443
~~~

Change failed_logons to 0, run the script again, and look for “No failures in this sample”. Change it to 6 and run it again; it should print “Review authentication activity”.

The if/elif/else block selects one path. The for loop processes each value in the list. Indentation determines which statements belong to each block; inconsistent indentation causes a syntax error.

### Guided practical

Change the count to 0, 2 and 6. Predict the output before running each version. Add port 8080 to the list. Explain what changed and why.

## Lesson 2 — Functions, files, JSON, CSV and exceptions

### Prepare the same practice folder

Stay on Kali. Open a new terminal if you closed the previous one, then type:

~~~bash
cd ~/cyberquest-practice/python
source .venv/bin/activate
pwd
python --version
~~~

- cd moves into the folder where the lesson files are saved.
- source activates the separate Python environment for this course.
- pwd prints the folder you are currently in. It should end with /cyberquest-practice/python.
- python --version shows which Python version is active. Your prompt may also show (.venv).

Run each file-creation command below from this folder. This keeps the scripts and data files together so Python can find them.

### Understand the Python function before running it

A **function** is a named group of instructions that can be used more than once. In this lesson, the function receives a list of pretend security records and counts how many say authentication failed.

When you read the sample:

- `def` starts the function definition.
- `count_failed_events` is the function's name.
- `events` is the input the function receives.
- `for event in events` looks at one record at a time.
- `if` checks whether the record's event type matches the text.
- `total += 1` adds one to the running count.
- `return total` sends the final count back.

The exact file-creation and run instructions are in Lesson 2.1 below. The expected result is 2 because the sample has exactly two failure records. If you see `NameError`, check spelling and indentation. Python uses indentation to understand which lines belong inside the function, loop and condition.

The next part reads records from a JSON file. **JavaScript Object Notation (JSON)** is a text format that stores structured information. The program you create in Lesson 2.2 should print:
```text
event count: 3
CQ-001 authentication_failure
CQ-002 authentication_success
CQ-003 process_creation
```
If it says the input file is missing, check that `events.json` is in the same folder as the script. If it reports invalid JSON, check the commas, quotation marks and square brackets; do not simply remove the error handling.

A **Comma-Separated Values (CSV)** file stores a table as lines of text. The first row names the columns. In the example, `csv.DictReader` reads each row as a dictionary. The values start as text, so the code converts `"true"` into the Python value `True`. The expected rows are:
```text
cqstudent learner True
analyst1 analyst True
disabled-demo learner False
```

The exception example teaches you how to handle a missing file or broken JSON. An exception is Python's way of reporting that an operation did not work. The correct response is to explain the problem and stop or handle that specific case, not to hide every error.


### 2.1 Write a function that can be tested

Create the file in your Python practice folder:

~~~bash
cat > function_demo.py <<'PY'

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

if __name__ == "__main__":
    print(count_failed_events(sample_events))
PY
~~~

The script contains two records marked authentication_failure, so its result should be 2.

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

First create the sample data file. A JSON file is plain text arranged in a structured format:

~~~bash
cat > events.json <<'JSON'
[
  {"event_id":"CQ-001","event_type":"authentication_failure","host":"CQ-LINUX01"},
  {"event_id":"CQ-002","event_type":"authentication_success","host":"CQ-LINUX01"},
  {"event_id":"CQ-003","event_type":"process_creation","host":"CQ-WIN01"}
]
JSON
~~~

After the closing square bracket of the JSON data, type the word JSON by itself on the next line. That final word closes the file-writing command; it is not part of the events file.

Check the file:

~~~bash
cat events.json
~~~

You should see three records between square brackets. Each record is surrounded by curly braces and contains an event ID, an event type and a computer name.

Now create the Python program that reads it:



~~~bash
cat > read_json.py <<'PY'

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
PY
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

First create users.csv, which is the example table stored as text:

~~~bash
cat > users.csv <<'CSV'
username,role,enabled
cqstudent,learner,true
analyst1,analyst,true
disabled-demo,learner,false
CSV
~~~

The first line names the columns. Each later line is one sample user. The CSV file contains only made-up CyberQuest training names.

Now create the Python reader:


~~~bash
cat > read_csv.py <<'PY'

import csv
from pathlib import Path

with Path("users.csv").open("r", encoding="utf-8", newline="") as stream:
    rows = csv.DictReader(stream)
    for row in rows:
        enabled = row["enabled"].lower() == "true"
        print(row["username"], row["role"], enabled)
PY
~~~

Run it:

~~~bash
python read_csv.py
~~~

Expected output:

~~~text
cqstudent learner True
analyst1 analyst True
disabled-demo learner False
~~~

The words True and False are Python's Boolean values. They show whether the sample account is enabled.

CSV fields are strings. Convert values such as true/false and numeric counts explicitly instead of assuming the library infers the intended type.

### 2.4 Exceptions, finally and logging

A log message is a note that a program writes about what it is doing. An exception is an error condition that a program can catch and handle. In the runnable example below, the program tries to read the sample events file. If the file cannot be read, it writes a useful error message and exits with an error status instead of pretending that the task worked.

Do not log passwords, cookies, private keys, tokens or unredacted customer records.

To run this example, save the code as logging_demo.py in the same practice folder:

~~~bash
cat > logging_demo.py <<'PY'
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
PY
python logging_demo.py
~~~

Because events.json was created earlier, the expected output is:

~~~text
INFO Read input file
~~~

To observe the safe error path without deleting your sample, copy the file, temporarily rename the original, run the script, and restore it:

~~~bash
cp events.json events-backup.json
mv events.json events-missing-demo.json
python logging_demo.py
mv events-missing-demo.json events.json
rm events-backup.json
~~~

The script should print an error beginning with ERROR and explain that events.json could not be read. The temporary rename makes the expected input unavailable; the final mv command restores it. The rm command removes only the extra practice backup. Run those four commands in order. If the script does not behave as expected, restore the file before doing anything else.

### Guided practical

Create an input file with one valid record, one missing field and one malformed JSON line. Update your program to count valid records and report the line number for malformed data. Do not print the raw line if it could contain sensitive data.

## Lesson 3 — Command-line tools, bytes, hashes, subprocesses and tests

### Prepare the practice folder and confirm the input file

On Kali, use the same folder and environment as the previous lessons:

~~~bash
cd ~/cyberquest-practice/python
source .venv/bin/activate
pwd
ls -l events.json function_demo.py
~~~

The printed folder should end in /cyberquest-practice/python. The file list should include events.json and function_demo.py. If either is missing, return to Lesson 2 and create it before continuing.

### What this small command-line program does

A command-line program is a script that accepts information when you start it from the terminal. The `argparse` module reads those options and checks that they are in the expected format.

In `cli_demo.py`:
- `input_file` is a required filename supplied after the script name.
- `--limit` is an optional setting; `--limit 2` asks the program to read at most two lines.
- `type=int` converts the supplied limit to a whole number.
- `default=1000` is used when you do not supply the option.
- `parser.error` displays a clear error and stops if the number is less than one.

Run `python cli_demo.py events.json --limit 2`. It should print `lines read: 2` if the sample file has at least two lines. Run `python cli_demo.py --help` to see the usage information. The help output is generated by the program and describes the required file and optional limit.

Next, the program distinguishes **text** from **bytes**. Text is what a person reads; bytes are the numbers used to represent data for storage and transmission. The line `text.encode("utf-8")` converts the text into bytes before the hash is calculated. `hashlib.sha256(...).hexdigest()` creates a fixed-length digital fingerprint. Your hash value will be the same every time for the exact same text, but a different message produces a different value.

The subprocess example shows how Python can ask the operating system to run a program. The argument list `["id", "-un"]` means run the program `id` with the option `-un`. `check=True` means Python reports an error if the program fails; `capture_output=True` saves the output; `text=True` makes it readable text; `timeout=5` stops waiting after five seconds. The expected result is the current username. Do not replace this harmless command with an untrusted command or join user input into a shell command.

Finally, `python -m unittest -v` runs the practice tests. The letter `v` means verbose: it shows each test name. You should see three tests marked `ok` and a final line saying `OK`. If a test fails, read its message and compare the actual result with the expected value; do not edit the expected answer just to make the test pass.


### 3.1 Add command-line arguments with argparse

Create cli_demo.py using this command. It saves the complete Python script into a file:

~~~bash
cat > cli_demo.py <<'PY'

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
PY
~~~

Run it with a limit of two lines:

~~~bash
python cli_demo.py events.json --limit 2
~~~

Expected output:

~~~text
lines read: 2
~~~

Now ask the program to explain its own options:

~~~bash
python cli_demo.py --help
~~~

The help screen should show a required input_file and the optional --limit number. It also includes the description “Count lines in a training file”. The exact spacing and usage line may differ by Python version.

Finally, test an invalid value:

~~~bash
python cli_demo.py events.json --limit 0
~~~

This should stop with an error saying --limit must be at least 1. That is expected: the program refuses an instruction that does not make sense.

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

For the exact text CyberQuest evidence, encoded as UTF-8 without a line break, the SHA-256 value is:

~~~text
616172c303a66083b1f48d0dddbb06bbc6139490aeceacdb149efb7b7c759b6f
~~~

Your program should print the same value for that exact text. If you add a space, change a letter or include a newline, the hash will be different.

A hash identifies the exact bytes supplied. It does not prove who created the file or that the original acquisition was trustworthy.

### 3.3 Run a local system command safely

When a task genuinely requires an operating-system command, prefer subprocess with an argument list. Save this as subprocess_demo.py:

~~~bash
cat > subprocess_demo.py <<'PY'

import subprocess

result = subprocess.run(
    ["id", "-un"],
    check=True,
    capture_output=True,
    text=True,
    timeout=5,
)
print(result.stdout.strip())
PY
~~~

Run it:

~~~bash
python subprocess_demo.py
~~~

The output should be your Kali username, the same name printed by the whoami command. It will differ from the example because each learner has a different account.

- The list contains the executable and separate arguments.
- check=True raises an exception if the command exits unsuccessfully.
- capture_output=True captures standard output and standard error.
- text=True decodes output into strings.
- timeout=5 stops waiting after five seconds.

Avoid shell=True with data taken from a user, network packet, log record or file. Passing untrusted text into a shell command can turn data into executable shell syntax.

### 3.4 Unit test a function

~~~bash
cat > test_counts.py <<'PY'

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
PY
~~~

Run the tests from the Python practice folder:

~~~bash
python -m unittest -v
~~~

You should see three test names, each ending with ok, followed by a final summary similar to:

~~~text
Ran 3 tests in 0.00Xs

OK
~~~

The exact time varies. If Python says it cannot import function_demo, check that both function_demo.py and test_counts.py are in the same folder and that you have not changed the function name.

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

