"use strict";

const courseWorkedExample = (context, path, content, command, output, files = [], artifacts = [], language = "python") => ({
  context, files, script: { path, content, language }, command, output, artifacts
});

window.COURSE_MODULES = [
  {
    id: "computer-basics", title: "Computers, operating systems & security thinking", level: "START HERE", time: "35 min", symbol: "⌂",
    overview: "Learn what a computer is doing before you try to secure it. No previous technical experience needed.",
    lessons: [
      { title: "A computer is a system of parts", body: "Hardware is the physical device: processor, memory, storage, and network adapter. The operating system manages those parts and provides services to applications. An application asks the operating system for things such as a file or network connection; it does not usually control the hardware directly.", example: "When you open a photo, the app requests the file from the operating system, which reads it from storage and gives the app data to display.", takeaway: "A security issue can involve hardware, an operating system, an application, a user, or the way those pieces are configured." },
      { title: "Files, users & permissions", body: "Files live in a directory tree. A file has a name, contents, and metadata such as its owner and access permissions. Accounts identify users or services. Permissions decide which users may read, change, or run a file. Access should be limited to what is needed.", example: "A payroll report should not be readable by every account on a shared computer. A background service should not have administrator access if it only needs to read one folder.", takeaway: "Least privilege reduces the damage a mistake or compromised account can cause." },
      { title: "Confidentiality, integrity & availability", body: "The CIA triad is a way to discuss security goals. Confidentiality means information is only seen by authorized people. Integrity means it remains accurate and unaltered in unauthorized ways. Availability means authorized people can use it when needed. A control can improve one goal while making another harder.", example: "Encrypting a backup can protect confidentiality; keeping tested, recoverable copies supports availability. Both need a plan for authorized access.", takeaway: "Security is about balancing real risks and business needs, not collecting tools." }
    ],
    practice: "Pick one device you own. Without changing anything, name its operating system, one application, one kind of data it stores, and one reasonable way to protect that data.",
    question: "A student project folder contains private grades. Which change best follows least privilege?",
    options: ["Make the folder readable by every account so nobody gets blocked", "Give access only to the teacher and students who need those grades", "Rename the folder to something less obvious", "Delete the folder without checking who needs it"],
    answer: 1,
    explanation: "Limiting access to the people who need the grades protects confidentiality while preserving legitimate use. A vague name is not an access control."
  },
  {
    id: "linux-basics", title: "Linux & the command line", level: "FOUNDATIONS", time: "45 min", symbol: "⌘",
    overview: "Understand the shell, navigate files, inspect text, and work carefully with permissions. The examples are for your own machine or training lab.",
    lessons: [
      { title: "The shell is a conversation with your computer", body: "A terminal displays text; a shell reads commands and asks the operating system to perform them. A prompt is not magic and commands are not interchangeable. Learn what a command will do before running it. This course's browser terminal is a simulation and never calls your real shell.", example: courseWorkedExample("In a new disposable practice folder, run this script to create one fictional note, list the current folder, move into `practice`, and read the note. It only changes files inside that practice folder.", "explore_folder.sh", `mkdir -p practice
printf '%s\\n' "A fictional practice note." > practice/notes.txt
printf '%s\\n' "Items in the starting folder:"
ls -1
cd practice
printf '%s\\n' "Items inside practice:"
ls -1
printf '%s\\n' "Note contents:"
cat notes.txt`, "bash explore_folder.sh", `Items in the starting folder:
explore_folder.sh
practice
Items inside practice:
notes.txt
Note contents:
A fictional practice note.`, [], [{ path: "practice/notes.txt", content: "A fictional practice note.\n" }], "bash"), takeaway: "Know which machine and directory you are in. Use practice files, and pause before commands that modify or remove data." },
      { title: "Navigate and inspect", body: "Paths describe locations. An absolute path starts from the root of the filesystem; a relative path starts from your current directory. Listing and reading files are different actions from editing them. Some commands interpret spaces and special characters, so quoting a path with spaces matters.", example: courseWorkedExample("Put the supplied fictional log and this script in one new practice folder. These commands only display the first two lines and matching failure lines; they do not change the log.", "inspect_auth_log.sh", `printf '%s\\n' "First two lines:"
head -n 2 auth.log
printf '%s\\n' "Failed sign-ins:"
grep -n "Failed password" auth.log`, "bash inspect_auth_log.sh", `First two lines:
2026-04-04T10:01:14Z Failed password for demo from 192.0.2.44
2026-04-04T10:02:09Z Failed password for demo from 198.51.100.27
Failed sign-ins:
1:2026-04-04T10:01:14Z Failed password for demo from 192.0.2.44
2:2026-04-04T10:02:09Z Failed password for demo from 198.51.100.27
3:2026-04-04T10:02:31Z Failed password for demo from 198.51.100.27`, [{ path: "auth.log", content: "2026-04-04T10:01:14Z Failed password for demo from 192.0.2.44\n2026-04-04T10:02:09Z Failed password for demo from 198.51.100.27\n2026-04-04T10:02:31Z Failed password for demo from 198.51.100.27\n2026-04-04T10:03:00Z Successful login for guest from 203.0.113.8\n" }], [], "bash"), takeaway: "Start with read-only inspection. Do not copy a command from a random source without understanding its arguments." },
      { title: "Users, permissions & logs", body: "Permission listings separate access for the owner, a group, and other users. Read, write, and execute are distinct rights. System logs record events, but formats and retention vary. A log line is evidence to interpret in context, not a verdict by itself.", example: courseWorkedExample("In a fresh, disposable practice folder, this script creates one fictional report and limits access to its owner and group. Do not run permission experiments in a system or shared folder.", "set_demo_permissions.sh", `printf '%s\\n' "Fictional practice report" > access-demo.txt
chmod 640 access-demo.txt
stat -c '%A %a %n' access-demo.txt`, "bash set_demo_permissions.sh", "-rw-r----- 640 access-demo.txt", [], [], "bash"), takeaway: "Never change permissions on a shared or managed system unless you have approval and understand the impact." }
    ],
    practice: "Open Linux Command Gym and complete the first navigation and file-reading drills. Practise `pwd`, `whoami`, `ls`, `cat` and `cd` until you can recall each command without looking at the answer. Then try the searching and log-reading drills. The browser Gym is a safe simulator; use genuine Bash only in the optional isolated environment after reading its setup and boundaries.",
    question: "You want to check where you are before inspecting a practice file. Which command prints your current directory?",
    options: ["pwd", "mkdir", "whoami", "touch"],
    answer: 0,
    explanation: "`pwd` prints the working directory. Knowing your location helps prevent mistakes when handling files."
  },
  {
    id: "networking", title: "Networking & the web", level: "FOUNDATIONS", time: "50 min", symbol: "⌁",
    overview: "Build a mental model of how devices find each other and exchange information before studying network security.",
    lessons: [
      { title: "How a message finds its way", body: "A network is a set of connected devices. A network interface has a link-layer address used on its local link; IP addresses help route packets between networks. A router forwards traffic between networks. These identifiers serve different purposes and can change depending on network configuration.", example: "A laptop can send traffic to a home router, which forwards it toward another network. The router does not need to understand the contents of every application message to forward packets.", takeaway: "A network path involves multiple systems and layers; a single address rarely explains the whole story." },
      { title: "Names, addresses, ports & transport", body: "DNS resolves names to records such as IP addresses. TCP provides a reliable, ordered byte stream; UDP sends datagrams without the same delivery guarantees. Port numbers help a host direct traffic to an application service. A port number alone does not prove a service is safe or vulnerable.", example: "A browser uses DNS to find an address for a site, then establishes a transport connection and speaks an application protocol. The exact sequence depends on the protocols and configuration involved.", takeaway: "DNS, IP, transport protocols, ports, and applications answer different questions." },
      { title: "Port scanning: probe, infer, verify", body: "An authorized port scan sends selected protocol probes to hosts and ports that are explicitly in scope. A TCP connect-style check completes a TCP connection; a SYN-style check infers state from handshake responses. UDP has no TCP handshake, so a response may identify a service, an ICMP error may suggest a closed port, and silence is often inconclusive. Open means a listener responded; closed means the host responded without a listener; filtered means the probe could not determine the state. These are observations, not proof of a vulnerability.", example: "The offline range uses named fictional observations rather than real scan syntax. In a real authorized assessment, use a professionally approved scanner and explicit scope, for example `nmap -sT -Pn -p 22,80,443 10.10.10.20` for a TCP connect scan or `nmap -sS -Pn -p 22,80,443 10.10.10.20` only when SYN scan privilege and approval are valid. Record tool, flags, target, timestamp and result.", takeaway: "Confirm written scope first, use proportionate checks, record protocol and evidence, explain uncertainty, and stop at the authorized boundary." },
      { title: "HTTP, HTTPS & trust", body: "HTTP defines request and response messages used by the web. HTTPS protects HTTP with TLS, which helps protect traffic in transit and authenticate the domain for the connection. HTTPS does not prove a business is honest, a page is accurate, or a downloaded file is safe.", example: "Before entering a password, check that the domain is the one you intended to visit. A lock icon alone cannot make that decision for you.", takeaway: "Connection security and trust in the destination are related but different." }
    ],
    practice: "Enter the Cyber range and complete the fictional port-scanning lab. For each result, write down the target alias, protocol/port, observation, likely interpretation, and what remains uncertain. Never substitute a real address or domain.",
    question: "What does DNS primarily help a device do?",
    options: ["Encrypt all traffic", "Resolve a domain name to network records such as an IP address", "Grant a user administrator access", "Prove a website is trustworthy"],
    answer: 1,
    explanation: "DNS resolves names to records used to locate services. It does not itself encrypt all traffic or establish whether a site is trustworthy."
  },
  {
    id: "python-foundations", title: "Python I: write your first useful scripts", level: "PROGRAMMING", time: "60 min", symbol: "Py",
    overview: "Learn the building blocks of Python: values, decisions, loops, functions, and readable errors.",
    lessons: [
      { title: "Values, variables & collections", body: "A variable is a name for a value. Common types include strings for text, integers and floats for numbers, booleans for true/false values, lists for ordered collections, and dictionaries for key/value data. Choosing a clear type and variable name makes a script easier to reason about.", example: courseWorkedExample("Save a complete program, then run it from the folder containing the file.", "account_summary.py", `student = "Amina"
attempts = 3
topics = ["files", "Python", "security"]
profile = {"role": "learner"}
print(f"{student} ({profile['role']}) has {attempts} attempts.")
print("Topics:", ", ".join(topics))`, "python3 account_summary.py", `Amina (learner) has 3 attempts.
Topics: files, Python, security`), takeaway: "Store data in an appropriate structure; do not make a script harder to understand just to make it shorter." },
      { title: "Decisions, loops & functions", body: "An <code>if</code> statement selects a path based on a condition. A loop repeats work over items. A function gives a named, reusable step and can accept inputs and return a result. Breaking a task into small functions makes it easier to test and fix.", example: courseWorkedExample("The program examines three fictional log lines, prints only lines containing “warning,” and counts how many matched.", "find_warnings.py", `lines = [
    "INFO practice service started",
    "WARNING sample account needs review",
    "INFO practice service stopped",
]
matches = 0
for line in lines:
    if "warning" in line.lower():
        print(line)
        matches += 1
print(f"Warnings found: {matches}")`, "python3 find_warnings.py", `WARNING sample account needs review
Warnings found: 1`), takeaway: "Indentation is part of Python's syntax. Consistent indentation and small functions help prevent logic mistakes." },
      { title: "Errors are useful information", body: "Syntax errors mean Python could not parse the program. Runtime errors occur while it runs, for example when a file is missing. A traceback points to where an error happened. Handle expected problems specifically; do not hide every error with a broad exception handler.", example: courseWorkedExample("Keep the supplied text file beside the script. If it is missing, this program reports the filename and does not pretend that analysis succeeded.", "check_sample.py", `from pathlib import Path

sample = Path("sample.txt")
try:
    lines = sample.read_text(encoding="utf-8").splitlines()
except FileNotFoundError:
    print(f"Cannot continue: {sample} was not found.")
else:
    print(f"Read {len(lines)} lines from {sample}.")`, "python3 check_sample.py", "Read 2 lines from sample.txt.", [{ path: "sample.txt", content: "fictional sign-in succeeded\nfictional sign-in failed\n" }]), takeaway: "Read the last line of a traceback, then inspect the reported line and the values it uses." }
    ],
    practice: "Create a file called `hello.py`, print a short greeting, then add a list of three study topics and print each one with a `for` loop. Run it with `python3 hello.py` (Windows may use `py hello.py`).",
    question: "What is a function mainly useful for?",
    options: ["Giving a reusable block of logic a name and optional inputs/outputs", "Making Python ignore indentation", "Automatically making code secure", "Replacing every variable with a file"],
    answer: 0,
    explanation: "Functions group reusable logic behind a name and can accept inputs and return outputs. They make programs easier to organize and test, but do not make code secure automatically."
  },
  {
    id: "python-files", title: "Python II: files, data & safe automation", level: "PROGRAMMING", time: "70 min", symbol: "Py",
    overview: "Read fictional text and CSV data, summarize it, and write a report using Python's standard library. No packages or internet required.",
    lessons: [
      { title: "Read and write text safely", body: "Use <code>pathlib.Path</code> to describe a file path. Read text with an explicit encoding such as UTF-8. Write outputs to a new, clearly named file or folder; do not overwrite source evidence. A context manager (<code>with</code>) ensures a file is closed even when something goes wrong.", example: courseWorkedExample("Before running, the practice folder contains only `sample.txt`. The script reads it as UTF-8 and creates a separate report, leaving the input file unchanged.", "copy_report.py", `from pathlib import Path

source = Path("sample.txt")
destination = Path("summary.txt")
with source.open("r", encoding="utf-8") as input_file:
    text = input_file.read()
with destination.open("w", encoding="utf-8") as output_file:
    output_file.write(text)
print(f"Wrote {destination} ({len(text.splitlines())} lines)")`, "python3 copy_report.py", "Wrote summary.txt (2 lines)", [{ path: "sample.txt", content: "Training event: learner login succeeded.\nTraining event: learner logout completed.\n" }], [{ path: "summary.txt", content: "Training event: learner login succeeded.\nTraining event: learner logout completed.\n" }]), takeaway: "Separate original input from generated output. Test on copies and inspect the output before trusting it." },
      { title: "Work with structured data", body: "CSV stores rows and columns; Python's <code>csv.DictReader</code> maps each row to named fields. JSON stores structured values such as lists and dictionaries; Python's <code>json</code> module reads and writes it. Validate that expected columns exist before using them.", example: courseWorkedExample("The folder contains a CSV with four fictional events. This script checks for the required `result` column, counts each result, and writes a JSON report in a new output folder.", "summarize_events.py", `import csv
import json
from pathlib import Path

counts = {}
with Path("training_events.csv").open(encoding="utf-8", newline="") as source:
    reader = csv.DictReader(source)
    if "result" not in (reader.fieldnames or []):
        raise ValueError("CSV is missing the required result column.")
    for row in reader:
        result = row["result"]
        counts[result] = counts.get(result, 0) + 1

output_dir = Path("lab_output")
output_dir.mkdir(exist_ok=True)
report = output_dir / "event_summary.json"
report.write_text(json.dumps(counts, indent=2) + "\\n", encoding="utf-8")
print(f"Report written to {report}")`, "python3 summarize_events.py", "Report written to lab_output/event_summary.json", [{ path: "training_events.csv", content: "event_id,event_type,result\nEVT-001,sign_in,REVIEW\nEVT-002,sign_in,OK\nEVT-003,password_reset,REVIEW\nEVT-004,sign_out,OK\n" }], [{ path: "lab_output/event_summary.json", content: `{
  "REVIEW": 2,
  "OK": 2
}
` }]), takeaway: "Prefer the format's standard parser to fragile string splitting when reading CSV or JSON." },
      { title: "Make small automation reliable", body: "A useful script has a narrow purpose, clear input and output, predictable behavior, and helpful errors. Avoid deleting or modifying source data. Keep test data synthetic. Start with one file and a few test rows, check the result, then handle missing or malformed input deliberately.", example: courseWorkedExample("Run this against the included, fictional authentication log. It handles a missing file clearly, writes only to `lab_output/`, and leaves the source untouched.", "summarize_auth.py", `from pathlib import Path

source = Path("sample_auth.log")
output_dir = Path("lab_output")
try:
    lines = source.read_text(encoding="utf-8").splitlines()
except FileNotFoundError:
    raise SystemExit(f"Missing input file: {source}")

failed = [line for line in lines if "Failed password" in line]
output_dir.mkdir(exist_ok=True)
report = output_dir / "auth_summary.txt"
report.write_text(
    f"Lines read: {len(lines)}\\nFailed sign-in events: {len(failed)}\\n",
    encoding="utf-8",
)
print(f"Lines read: {len(lines)}")
print(f"Failed sign-in events: {len(failed)}")
print(f"Report written to {report}")`, "python3 summarize_auth.py", `Lines read: 4
Failed sign-in events: 3
Report written to lab_output/auth_summary.txt`, [{ path: "sample_auth.log", content: "2026-04-04T10:01:14Z Failed password for demo from 192.0.2.44\n2026-04-04T10:02:09Z Failed password for demo from 198.51.100.27\n2026-04-04T10:02:31Z Failed password for demo from 198.51.100.27\n2026-04-04T10:03:00Z Successful login for guest from 203.0.113.8\n" }], [{ path: "lab_output/auth_summary.txt", content: "Lines read: 4\nFailed sign-in events: 3\n" }]), takeaway: "Automation should be repeatable and reviewable—not a mystery that runs across a machine." }
    ],
    practice: "Download the starter scripts and sample data below. Run one from a terminal, inspect its generated report, then change the script to count a different event. Keep your edits and outputs inside a practice copy of the lab folder.",
    pythonLab: true,
    question: "Which approach is safest for a script that summarizes a practice log?",
    options: ["Read a named training file and write a separate report in the lab folder", "Search every folder on the computer and overwrite matching files", "Upload all logs to a public service", "Catch every error and report success anyway"],
    answer: 0,
    explanation: "A narrowly scoped script that reads the provided fixture and writes a separate report is predictable and preserves the original data."
  },
  {
    id: "security-basics", title: "Security fundamentals, identity & everyday defense", level: "SECURITY", time: "45 min", symbol: "◈",
    overview: "Think about assets, threats, risk, identity, and practical controls from a defender's perspective.",
    lessons: [
      { title: "Assets, threats, vulnerabilities & risk", body: "An asset is something valuable, such as a service or data. A threat is a potential cause of harm. A vulnerability is a weakness that could be used or triggered. Risk considers likelihood and impact in context. A vulnerability does not automatically mean an incident occurred.", example: "A school database is an asset. A lost laptop is one possible threat event. Unencrypted stored data may increase impact. A control such as device encryption can reduce some of that risk.", takeaway: "Describe risk in terms of a specific asset, plausible event, likelihood, and impact—not just a scary label." },
      { title: "Identity, authentication & authorization", body: "Identification says which account is claiming an identity. Authentication checks evidence for that claim. Authorization decides what the authenticated account may do. Authentication factors come from different categories: something you know, have, or are. MFA uses more than one category.", example: "A password plus a security key can provide two different factor types. Two passwords are still both knowledge factors.", takeaway: "Use unique passwords, MFA where available, and least privilege. Never share credentials to make work easier." },
      { title: "Controls that reduce everyday risk", body: "Updates fix known defects; backups support recovery; endpoint protection and logging can help detect problems; policies and training clarify responsibilities. No control is perfect. Security is layered, and each control should have an owner and a way to check that it works.", example: "A backup that has never been restored is an assumption, not a recovery plan. A scheduled restore test checks whether the organization can actually recover.", takeaway: "Prevention, detection, response, and recovery all matter." }
    ],
    practice: "Choose an account you own. Check whether it has MFA and recovery options enabled. Do not share its password or security codes with anyone.",
    question: "Which option is an example of multi-factor authentication?",
    options: ["A password and a second password", "A password and a registered hardware security key", "A username and a profile picture", "The same password entered twice"],
    answer: 1,
    explanation: "A password is something you know; a registered security key is something you have. They are different factor categories."
  },
  {
    id: "web-security", title: "Web applications & secure coding", level: "APPLICATIONS", time: "55 min", symbol: "◇",
    overview: "Understand the shape of a web request and the defensive habits that make applications safer.",
    lessons: [
      { title: "Requests, responses & sessions", body: "A browser sends an HTTP request; a server responds with a status and content. Cookies can carry session identifiers so the server can associate later requests with a signed-in session. Session identifiers are sensitive and need careful handling, including secure transport and suitable cookie settings.", example: "Signing out should invalidate a session where appropriate. A web page should not treat a visible user name as proof that the requester is authorized to change that account.", takeaway: "Authentication establishes who is signed in; authorization checks what that identity may do for each action." },
      { title: "Keep data separate from instructions", body: "Applications receive input from browsers, files, APIs, and other systems. Treat it as untrusted until the server has checked it. Parameterized database queries keep query structure separate from values. Context-aware output encoding helps keep user text from being interpreted as page code.", example: courseWorkedExample("Run this self-contained Python example. The search text looks like SQL syntax, but the `?` placeholder makes SQLite treat it only as a value; the database exists only in memory.", "safe_search.py", `import sqlite3

database = sqlite3.connect(":memory:")
database.execute("CREATE TABLE books (title TEXT)")
database.execute("INSERT INTO books VALUES (?)", ("Cybersecurity Basics",))
search_text = "' OR '1'='1"
matches = database.execute(
    "SELECT title FROM books WHERE title = ?",
    (search_text,),
).fetchall()
print(matches)`, "python3 safe_search.py", "[]"), takeaway: "Validation, parameterization, safe APIs, and output encoding solve different problems; use the right control at the right boundary." },
      { title: "Design for security from the start", body: "Use a threat model to ask what data matters, who should access it, what could go wrong, and which controls reduce risk. Keep secrets out of source code. Return helpful but non-sensitive errors. Log security-relevant events without recording passwords, session tokens, or unnecessary personal data.", example: "Before building a password-reset flow, identify how it proves account control, expires reset links, and avoids revealing whether a particular account exists.", takeaway: "Secure design is cheaper to review before release than to retrofit after exposure." }
    ],
    practice: "Sketch a fictional school library search page. Mark the browser/server boundary, the search input, the database, and the page output. Write one defensive control at each boundary.",
    question: "What is the main benefit of a parameterized database query?",
    options: ["It separates query instructions from user-supplied values", "It encrypts every database backup automatically", "It proves every user is authorized", "It removes the need to validate business rules"],
    answer: 0,
    explanation: "Parameterization separates query structure from values and helps prevent input from changing the query's meaning. It does not replace authorization, validation, or backups."
  },
  {
    id: "blue-team", title: "Blue team: logs, alert triage & incident response", level: "OPERATIONS", time: "55 min", symbol: "◉",
    overview: "Practice calm, evidence-led decisions using fictional logs and an approved response process.",
    lessons: [
      { title: "Logs are evidence, not the whole story", body: "Logs record events from systems and applications. A useful event may include time, source, action, result, and a system identifier. Different systems use different clocks and formats; missing logs do not prove nothing happened. Keep access and retention appropriate to the data.", example: courseWorkedExample("The sample contains four fictional authentication events. This script counts only lines containing the known failure marker and groups them by the address after `from`; repetition is a lead to investigate, not proof of an attack.", "count_failed_sources.py", `from pathlib import Path

source = Path("auth.log")
counts = {}
for line in source.read_text(encoding="utf-8").splitlines():
    if "Failed password" not in line or " from " not in line:
        continue
    address = line.rsplit(" from ", 1)[1]
    counts[address] = counts.get(address, 0) + 1

print(f"Failed sign-in events: {sum(counts.values())}")
for address, count in sorted(counts.items()):
    print(f"{address}: {count}")`, "python3 count_failed_sources.py", `Failed sign-in events: 3
192.0.2.44: 1
198.51.100.27: 2`, [{ path: "auth.log", content: "2026-04-04T10:01:14Z Failed password for demo from 192.0.2.44\n2026-04-04T10:02:09Z Failed password for demo from 198.51.100.27\n2026-04-04T10:02:31Z Failed password for demo from 198.51.100.27\n2026-04-04T10:03:00Z Successful login for guest from 203.0.113.8\n" }]), takeaway: "Correlate relevant signals and preserve uncertainty. One unusual event alone rarely proves a full story." },
      { title: "Triage an alert methodically", body: "Read the alert, establish what it actually says, and check its source and confidence. Determine which asset and user may be affected. Compare related events and known context. Record what you checked, what you found, and what remains unknown.", example: "A fictional endpoint alert is not permission to inspect a real employee's personal data. Follow the organization's process and request the right authority and access.", takeaway: "Good triage is clear, reproducible, proportionate, and respectful of privacy." },
      { title: "Follow the incident plan", body: "Organizations prepare, detect, analyze, contain, eradicate, recover, and learn from incidents. The order and exact actions depend on the incident and the approved playbook. Escalate promptly. Preserve evidence. Containment must be authorized and should consider business impact.", example: "Do not delete a suspicious file just to make an alert disappear. Notify the response team, preserve relevant evidence, and follow the approved procedure.", takeaway: "Do not improvise high-impact changes on production systems. Know when to stop and escalate." }
    ],
    practice: "Use the fictional `auth.log` in the Mission board. Write down one observation, one possible explanation, and one fact you would need before calling it a confirmed incident.",
    question: "You receive a credible endpoint alert on a company system. What is the best first approach?",
    options: ["Follow the incident plan, notify the response team, and preserve evidence", "Delete whatever looks unusual and close the alert", "Publish the user's name and details in a public chat", "Run random commands until something changes"],
    answer: 0,
    explanation: "Follow approved response procedures, escalate, and preserve evidence. Unapproved actions can disrupt services, destroy evidence, or expose private data."
  },
  {
    id: "forensics-reporting", title: "Digital forensics & writing clear findings", level: "INVESTIGATION", time: "50 min", symbol: "⌕",
    overview: "Learn the basics of evidence integrity, careful conclusions, and reports people can act on.",
    lessons: [
      { title: "Preserve and document evidence", body: "Forensic handling is governed by legal, organizational, and technical requirements. Document what was collected, when, by whom, from where, and how it was handled. Preserve originals, restrict access, and use approved procedures. Do not improvise on real evidence.", example: "A chain-of-custody record lets another authorized reviewer understand who handled an item and when. Gaps should be recorded, not concealed.", takeaway: "Evidence is more useful when its origin, handling, and limitations are clear." },
      { title: "Hashes & timelines", body: "A cryptographic hash produces a digest that can help check whether file contents changed between two measurements. A matching digest does not prove that a file is harmless, authentic, or written by a particular person. Timelines combine events from multiple sources and must account for time zones, clock drift, and missing records.", example: courseWorkedExample("The input is a harmless, fictional text file. Run the same script before and after a change: identical contents produce the same SHA-256 digest. The result does not establish who made the file or whether it is safe.", "hash_evidence.py", `import hashlib
from pathlib import Path

evidence = Path("evidence.txt")
digest = hashlib.sha256(evidence.read_bytes()).hexdigest()
print(f"{evidence}: {digest}")`, "python3 hash_evidence.py", "evidence.txt: 480836008104625f4312ab4cfc9ee075f2c9fb318535321ad06cfc439c9e9ec6", [{ path: "evidence.txt", content: "fictional training evidence\n" }]), takeaway: "State exactly what evidence supports, and avoid claims it cannot support." },
      { title: "Write for decisions", body: "A clear report states scope and authorization, an executive summary, methods at a high level, verified observations, impact, evidence, recommended fixes, limitations, and retest status. Separate confirmed facts from assumptions. Make remediation specific enough for the owner to act.", example: "Instead of “the system is insecure,” describe the affected component, the observed condition, the realistic impact, and a proportionate remediation.", takeaway: "A finding is complete only when a stakeholder can understand the risk and what to do next." }
    ],
    practice: "Draft a one-paragraph report for a fictional finding: a training app stores a sample export in a folder shared with more users than necessary. Include evidence, impact, and a practical fix. Do not use real personal data.",
    question: "Two SHA-256 digests of the same evidence file match. What does that support?",
    options: ["The file is harmless", "The file's contents likely stayed the same between the two checks", "A specific person created the file", "The original device was never compromised"],
    answer: 1,
    explanation: "A matching digest is strong evidence that the file contents did not change between the checks. It does not establish safety, authorship, or the health of the source device."
  },
  {
    id: "authorized-assessment", title: "Authorized security assessments & career readiness", level: "PROFESSIONAL PRACTICE", time: "45 min", symbol: "✦",
    overview: "Understand what responsible security work requires—and how to turn learning into evidence of your skills.",
    lessons: [
      { title: "Permission, scope & stop conditions", body: "Security testing requires explicit written authorization from the system owner. The scope defines in-scope assets, allowed methods, dates, source locations, data-handling rules, contacts, and stop conditions. Permission for one system does not imply permission for a neighbor, cloud provider, or third-party service.", example: "A clear engagement plan says which training application is included, which accounts and test data may be used, what methods are prohibited, and whom to contact if the system behaves unexpectedly.", takeaway: "If permission or scope is unclear, stop and ask. Never test a real target just because it is reachable." },
      { title: "A responsible assessment lifecycle", body: "A professional engagement begins with authorization and planning, then uses agreed methods to assess the scoped environment, validates observations safely, documents evidence, reports risks and fixes, and retests remediation if agreed. Minimize data access and disruption. Do not exceed scope to chase a finding.", example: "In this offline course, the capstone is a tabletop review of a fictional application. It teaches planning and reporting; it does not reproduce an exploit or contact a target.", takeaway: "Professional quality includes safety, communication, evidence, and useful remediation—not just finding weaknesses." },
      { title: "Build a portfolio & prepare for interviews", body: "Show your work with small, ethical projects: a Python report generator for synthetic logs, a secure-by-design demo app, a threat model, or a clear incident-analysis write-up. Explain your choices and limitations. Do not publish credentials, private data, or unauthorized findings. For interviews, practice describing fundamentals, your reasoning, and when you would escalate.", example: "A strong project README explains the goal, safe boundaries, setup, test data, what you learned, and what you would improve next.", takeaway: "A certificate can structure study, but it does not replace fundamentals, practice, clear communication, or evidence of your work." }
    ],
    practice: "Write a one-page rules-of-engagement checklist for a fictional, offline training app. Include what is in scope, what is out of scope, test dates, data rules, a contact, and a stop condition.",
    question: "A system is reachable from your laptop, but you have no written authorization for it. What should you do?",
    options: ["Run a quick test because it is publicly reachable", "Ask a colleague to test it for you", "Do not test it; obtain explicit authorization and scope first", "Only test it at night"],
    answer: 2,
    explanation: "Reachability is not permission. Do not test a real system without explicit authorization and clearly defined scope."
  }
];
