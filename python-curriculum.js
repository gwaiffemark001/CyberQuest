/* Original 40-topic Python pathway, layered for absolute beginners. */
(function (global) {
  const lesson = (title, simple, technical, professional, advanced, example, takeaway, exercise) => ({
    title, body: simple, layers: { simple, technical, professional, advanced }, example, takeaway, exercise
  });
  const worked = (context, path, content, command, output, files = [], artifacts = []) => ({
    context, files, script: { path, content, language: "python" }, command, output, artifacts
  });
  const module = {
    id: "path-python-security", title: "Python programming for cybersecurity", level: "FOUNDATION → ADVANCED", time: "10–14 hours", symbol: "PY",
    overview: "A complete route from opening the Python interpreter to building tested security-automation projects. It assumes no programming experience and uses local fictional data.",
    prerequisites: ["path-computer-systems"],
    coverage: [
      "what programming is", "what Python is", "installing Python", "running Python", "the interpreter", "variables", "data types", "strings", "numbers", "lists", "tuples", "dictionaries", "sets", "operators", "conditions", "loops", "functions", "parameters", "return values", "scope", "error handling", "modules", "packages", "file handling", "CSV", "JSON", "regular expressions", "object-oriented programming", "classes", "inheritance", "APIs", "HTTP requests", "socket fundamentals", "network automation", "log analysis", "hashing", "file integrity", "security automation", "data analysis", "reporting", "testing", "cybersecurity projects"
    ],
    lessons: [
      lesson("Programming, Python, installation and the interpreter",
        "Programming means writing precise instructions for a computer to follow. Python is a programming language designed to be readable. A Python program is usually saved in a `.py` file. The interpreter reads and runs that program. Installing Python adds the interpreter; it does not automatically make every editor or terminal a Python environment.",
        "Use `python --version` or `python3 --version` to check availability. Run a file with `python file.py`; on some Windows systems `py file.py` is the launcher. The interactive interpreter accepts individual statements and is useful for experiments.",
        "Keep projects in a dedicated folder, use a virtual environment for third-party packages and record the Python version used. Prefer standard-library tools for small offline exercises.",
        "Python source is compiled to bytecode and executed by an implementation such as CPython. Different implementations and versions may differ in performance, extensions and available modules.",
        worked("Create a new file in a practice folder. The `.py` extension tells people this file contains Python source code.",
          "hello.py", `print("Hello, learner")`, "python3 hello.py", "Hello, learner"),
        "The editor writes code; the interpreter executes it. These are separate jobs.",
        "Create `hello.py`, print a greeting and run it from the folder containing the file."),
      lesson("Variables, data types, strings, numbers and operators",
        "A variable is a name that refers to a value. Common values include text (`str`), whole numbers (`int`), decimal numbers (`float`) and true/false values (`bool`). Operators perform arithmetic, comparisons and logical combinations. Strings represent text and have methods for safe inspection and transformation.",
        "Python is dynamically typed: a name can refer to values of different types at different times. Equality (`==`) compares values; assignment (`=`) binds a name. Boolean operators are `and`, `or` and `not`. String formatting can use f-strings.",
        "Choose names that explain meaning, validate external input and avoid assuming that text representing a number is already numeric. Keep secrets out of source code and logs.",
        "Mutability and object identity matter when names reference objects. Floating-point values are approximations for many decimal fractions; use suitable decimal arithmetic for exact financial calculations.",
        worked("Save the following complete program, then run it from the same folder.",
          "account_summary.py", `username = "maya"
attempts = 3
print(f"User {username} has {attempts} attempts")`,
          "python3 account_summary.py", "User maya has 3 attempts"),
        "A variable name is not a box with a permanent type. Understand the value and its type before operating on it.",
        "Create variables for a username, event count and success flag. Print a sentence using an f-string."),
      lesson("Lists, tuples, dictionaries and sets",
        "Collections store more than one value. A list is ordered and changeable. A tuple is ordered and usually used for a fixed group of values. A dictionary stores key/value pairs. A set stores unique values and is useful for membership checks and de-duplication.",
        "Lists support indexing and slicing. Dictionaries map hashable keys to values. Sets support union, intersection and difference. Choosing the right structure affects clarity and algorithmic performance.",
        "Use dictionaries for structured event records, lists for ordered rows, sets to identify unique indicators and tuples for fixed groupings. Validate keys before relying on external data.",
        "Hashability, iteration order guarantees, equality and mutability affect behavior. Avoid mutating a collection while iterating unless the algorithm is designed for it.",
        worked("A list keeps the fictional events together in order. A set keeps each source address only once.",
          "unique_sources.py", `events = [
    {"user": "maya", "source": "192.0.2.10", "result": "failed"},
    {"user": "lee", "source": "192.0.2.10", "result": "success"},
    {"user": "maya", "source": "198.51.100.23", "result": "failed"},
]
sources = {event["source"] for event in events}
print(f"Events: {len(events)}")
print(f"Unique sources: {len(sources)}")
for source in sorted(sources):
    print(source)`,
          "python3 unique_sources.py", `Events: 3
Unique sources: 2
192.0.2.10
198.51.100.23`),
        "Choose a collection based on what the data represents, not just which one you remember first.",
        "Represent three fictional login events as dictionaries in a list, then collect distinct source addresses in a set."),
      lesson("Conditions, loops and program flow",
        "An `if` statement chooses between paths. A `for` loop repeats work for each item. A `while` loop repeats while a condition remains true. Indentation defines blocks in Python. `break` leaves a loop and `continue` skips to the next iteration.",
        "Conditions evaluate to truth values. Iteration uses the iterator protocol. Guard clauses can reduce nesting. Loop termination must be clear to avoid endless repetition.",
        "Process logs one record at a time, count events and explicitly handle empty or malformed data. Test boundary cases such as no rows or a missing field.",
        "Control flow can be expressed through loops, comprehensions, generators and exceptions. Choose clarity over compressed expressions when teaching or auditing security code.",
        worked("The condition selects only failed events from a small, fictional list. Indentation makes the print statement part of the condition.",
          "show_failures.py", `events = [
    {"user": "maya", "result": "failed"},
    {"user": "lee", "result": "success"},
]
for event in events:
    if event["result"] == "failed":
        print(event["user"], event["result"])`,
          "python3 show_failures.py", "maya failed"),
        "Indentation is syntax, and loop conditions must have a clear stopping point.",
        "Loop through the event list and print only records where the result is `failed`."),
      lesson("Functions, parameters, return values and scope",
        "A function gives a reusable block of code a name. Parameters are inputs. A return value is the result sent back to the caller. Scope describes where a name can be accessed. Small functions make larger programs easier to understand and test.",
        "Python functions are objects. Arguments can be positional or keyword-based. Default mutable arguments can create shared-state bugs. Local, enclosing, global and built-in scopes follow Python's name-resolution rules.",
        "Separate reading, parsing, analysis and reporting into focused functions. Return data instead of printing from every function so the result can be tested and reused.",
        "Type hints document expected shapes but do not enforce all runtime types by themselves. Pure functions are easier to test; avoid hidden global state where possible.",
        worked("The function receives data and returns a number. The final `print` is separate, so the function can also be reused by another part of a program.",
          "count_failures.py", `def count_failed(events):
    return sum(1 for event in events if event["result"] == "failed")

sample_events = [
    {"result": "failed"},
    {"result": "success"},
    {"result": "failed"},
]
print(count_failed(sample_events))`,
          "python3 count_failures.py", "2"),
        "A function should have a clear purpose, inputs and output.",
        "Write a function that receives a list of event dictionaries and returns the number of failed events."),
      lesson("Errors, modules, packages and testing",
        "An error is information about something the program could not do. A syntax error prevents parsing; a runtime exception occurs while the program runs. A module is a Python file that can be imported. A package groups modules. Tests check whether code behaves as expected.",
        "Use specific exceptions such as `FileNotFoundError`, `ValueError` and `JSONDecodeError`. Modules expose names through imports. A test can use `unittest` or `pytest`; the standard library includes `unittest`.",
        "Show helpful errors, do not silently report success after failure, pin dependencies where appropriate and test normal, empty, malformed and boundary inputs.",
        "Exception boundaries should be narrow. Avoid catching `Exception` unless the program can meaningfully recover or report context. Tests should be deterministic and isolate filesystem effects.",
        worked("Keep `sample.txt` beside the script. If it is missing, the program explains the exact problem instead of printing a made-up success report.",
          "read_sample.py", `from pathlib import Path

sample = Path("sample.txt")
try:
    text = sample.read_text(encoding="utf-8")
except FileNotFoundError:
    print(f"Missing input file: {sample}")
else:
    print(f"Read {len(text.splitlines())} lines from {sample}")`,
          "python3 read_sample.py", "Read 2 lines from sample.txt",
          [{ path: "sample.txt", content: "fictional sign-in: success\nfictional sign-in: failed\n" }]),
        "Never hide an error and claim the work succeeded.",
        "Import `Path` from `pathlib`; write one test for a function that counts failed events."),
      lesson("Files, directories, CSV, JSON and regular expressions",
        "Programs often read data from files and write reports. `pathlib` handles paths. CSV stores rows and columns. JSON stores structured values. Regular expressions describe text patterns. Use parsers designed for the format rather than splitting complex files by hand.",
        "Use context managers (`with`) so files close reliably. `csv.DictReader` reads named columns. `json.load` parses JSON. `re` provides pattern matching and groups. Specify encoding such as UTF-8.",
        "Read only named training inputs, preserve original evidence, write outputs to a separate directory, validate required columns and handle malformed records explicitly.",
        "Path traversal, encoding ambiguity, oversized inputs, malformed structures and regex denial-of-service are relevant edge cases. Use anchored patterns and bounded inputs where appropriate.",
        worked("This small folder contains a CSV input and a Python script. The script uses Python's CSV parser, so quoted commas in other fields are handled correctly.",
          "summarize_csv.py", `import csv
from pathlib import Path

counts = {}
with Path("events.csv").open(encoding="utf-8", newline="") as source:
    for row in csv.DictReader(source):
        result = row["result"]
        counts[result] = counts.get(result, 0) + 1
print(counts)`,
          "python3 summarize_csv.py", "{'REVIEW': 2, 'OK': 1}",
          [{ path: "events.csv", content: "event_id,description,result\nEVT-01,\"Review, then notify\",REVIEW\nEVT-02,Training sign-in,OK\nEVT-03,Training reset,REVIEW\n" }]),
        "Do not use naive comma splitting for arbitrary CSV. Preserve source files and report parsing assumptions.",
        "Read the included CSV with `DictReader`, count outcomes and write a separate JSON summary."),
      lesson("Object-oriented programming, classes and inheritance",
        "Object-oriented programming groups data and related behavior into objects. A class defines a type; an object is an instance of that class. Inheritance lets a class reuse or specialize behavior from another class. Not every program needs classes.",
        "`__init__` initializes instance state. `self` refers to the current instance. Inheritance uses method lookup order and can be replaced by composition when that is clearer.",
        "Use classes when several operations share state and invariants, such as a report builder or lab session. Avoid deep inheritance trees that make behavior difficult to trace.",
        "Encapsulation in Python is largely by convention and interface design. Dataclasses, protocols and composition can provide simpler models than elaborate class hierarchies.",
        worked("The class describes the fields every event object has. `is_failed` gives those objects one small, reusable behavior.",
          "security_event.py", `class SecurityEvent:
    def __init__(self, account, result):
        self.account = account
        self.result = result

    def is_failed(self):
        return self.result == "failed"


event = SecurityEvent("maya", "failed")
print(event.account, event.is_failed())`,
          "python3 security_event.py", "maya True"),
        "Classes organize code; they do not automatically make it secure or reusable.",
        "Create a small class for a fictional security event and a method that returns whether it failed."),
      lesson("APIs, HTTP, sockets and network automation",
        "An API allows programs to interact with another service. HTTP is a request-response protocol used by the web. Sockets are programming interfaces for network communication. Network automation uses code to inspect or manage systems. These exercises must use local services or explicitly authorized targets.",
        "HTTP requests include method, URL, headers and optional body. Responses include status, headers and body. Python's standard library includes `urllib`; socket APIs operate at the transport layer. Timeouts are essential for network calls.",
        "Use allowlisted destinations, timeouts, rate limits and clear scope. Never scan arbitrary addresses or upload sensitive logs to third parties. Handle secrets outside source code.",
        "TLS verification, redirect behavior, DNS resolution, proxy settings, retries and idempotency affect reliability. Restrict network egress for lab code rather than relying only on user input validation.",
        worked("This safe example constructs a request description but does not send traffic. `127.0.0.1` means this same computer; use network code only with an explicitly authorized local service.",
          "describe_request.py", `from urllib.request import Request

request = Request(
    "http://127.0.0.1:8000/health",
    method="GET",
)
print(request.method)
print(request.full_url)`,
          "python3 describe_request.py", `GET
http://127.0.0.1:8000/health`),
        "A network script must have an explicit destination and timeout. Reachability is not permission.",
        "Explain the parts of an HTTP request and write pseudocode for a local-only health check."),
      lesson("Log analysis, hashing, integrity, reporting and projects",
        "Security automation often reads logs, groups events, extracts indicators, hashes files, checks whether evidence changed and produces reports. A useful report explains data source, method, counts, findings and limitations. A matching hash is evidence of unchanged contents, not proof of safety.",
        "Use `collections.Counter` for frequency, `hashlib` for digests, `statistics` or `csv` for analysis and `json` or text output for reporting. Separate data collection from interpretation and test expected results.",
        "Build small, safe projects on synthetic datasets: authentication triage, IOC frequency, asset inventory, file integrity and summary generation. Preserve source data and put generated output in a dedicated folder.",
        "Larger programs need logging, configuration validation, dependency pinning, reproducible tests, structured output, error budgets and secure build/release practices.",
        worked("Hash a tiny, fictional evidence file. The script reads bytes, calculates SHA-256 and prints the digest; matching digests support unchanged contents, not safety or authorship.",
          "hash_evidence.py", `import hashlib
from pathlib import Path

evidence = Path("evidence.txt")
digest = hashlib.sha256(evidence.read_bytes()).hexdigest()
print(f"File: {evidence}")
print(f"SHA-256: {digest}")`,
          "python3 hash_evidence.py",
          "File: evidence.txt\nSHA-256: 480836008104625f4312ab4cfc9ee075f2c9fb318535321ad06cfc439c9e9ec6",
          [{ path: "evidence.txt", content: "fictional training evidence\n" }]),
        "A count is an observation, a conclusion needs context, and a report must state limitations.",
        "Choose one supplied Python lab, add a test and explain one limitation of its result.")
    ],
    practice: "Complete the included Python practice pack in order. For each script: predict the output, run it, inspect the generated report, test a changed copy of the input and explain the behavior line by line.",
    projects: [
      "Password-strength assessment using safe local rules and clear limitations",
      "Authentication log analysis from synthetic logs",
      "IP address inventory parser for an approved asset list",
      "CSV security report generation",
      "File hashing utility using SHA-256",
      "File-integrity checker comparing trusted baseline hashes",
      "Security-event summarizer with facts and assumptions separated",
      "Local HTTP access-log analyser",
      "Network inventory parser without probing hosts",
      "IOC extraction utility for supplied fictional text files"
    ],
    question: "Which method should be used to read a CSV file that may contain quoted commas?",
    options: ["Split every line on commas", "Use Python's csv module", "Remove all quote characters", "Treat the file as JSON"], answer: 1,
    explanation: "The CSV module handles quoting and delimiters correctly. Splitting on commas fails when a field contains a quoted comma.",
    references: ["Python official tutorial", "Python standard-library documentation", "Python unittest documentation"]
  };
  module.prerequisites = ["path-computer-systems", "python-foundations", "python-files"];
  global.COURSE_MODULES.push(module);
  const order = [
    "computer-basics", "path-computer-systems", "linux-basics", "path-linux", "networking", "path-networking",
    "security-basics", "path-security-foundations", "python-foundations", "python-files", "path-python-security",
    "path-windows", "path-cryptography", "path-web-foundations", "web-security", "path-web-security",
    "blue-team", "path-blue-team", "forensics-reporting", "path-forensics", "authorized-assessment",
    "path-authorized-assessment", "path-active-directory", "path-privilege-escalation", "path-reverse-engineering", "path-advanced-security"
  ];
  const priority = new Map(order.map((id, index) => [id, index]));
  global.COURSE_MODULES.sort((a, b) => (priority.get(a.id) ?? 999) - (priority.get(b.id) ?? 999));
  global.PYTHON_CURRICULUM = module;
})(window);
