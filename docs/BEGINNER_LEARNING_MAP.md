# Beginner learning map: what you will do in CyberQuest

This map explains the purpose of every lesson in plain language. It is here so you can see what a lesson expects before you start it. It does not replace the detailed lesson, and it does not mean every subject must be taught in exactly the same layout.

**How to use this map:** find your career path, open the matching module and read the three lesson descriptions. The detailed lesson should then tell you which computer to use, what command or action to perform, what result to expect and what to do if your result is different. Do not guess addresses or test computers that are not named in your permission.

The shared foundation modules are used by both career paths. Complete them as they appear in your chosen path before moving into its specialist modules.
## Shared foundations

### Assessment methodology, authorisation and evidence

**Lesson 1 — How a professional security assessment is planned**
- **What you do:** Write down who owns the practice computer, why you want to test it, exactly what you may test, when you may test it and what is forbidden.
- **What to look for:** A completed permission plan with named targets, exclusions and clear reasons to stop.

**Lesson 2 — Scope, rules of engagement and safe test design**
- **What you do:** Create a practice file, make a copy, calculate both digital fingerprints and change only the copy.
- **What to look for:** The original and its copy first have matching fingerprints; after the copy is edited, the fingerprints differ.

**Lesson 3 — Evidence integrity, severity and report structure**
- **What you do:** Choose a safe test question, decide what result would prove or disprove it, and write a clear report.
- **What to look for:** A short report separating what you saw, what you think it means, what remains unknown and how to fix a problem.

### Linux operating system, filesystem and Bash

**Lesson 1 — The Linux model, terminal, shell and command grammar**
- **What you do:** Open the terminal, identify your user and current folder, and practise moving between folders.
- **What to look for:** The terminal shows your username and folder; you can move to the practice folder and confirm where you are.

**Lesson 2 — Filesystem navigation, files, streams and text tools**
- **What you do:** Create, copy, rename, read and search small files in the practice folder.
- **What to look for:** You can show the files you created, display their contents and find a chosen word without touching system files.

**Lesson 3 — Users, groups, permissions, processes and repair**
- **What you do:** Inspect who owns a file, who can read or change it, and which programs are running.
- **What to look for:** You can explain the permission shown for a practice file and identify a running program.

### Linux administration, services, SSH and host security

**Lesson 1 — APT, package provenance, services and systemd**
- **What you do:** Check which software is installed, learn how updates are handled and look at background services.
- **What to look for:** You can identify an installed program and tell whether a named service is running.

**Lesson 2 — SSH keys, host verification and remote administration**
- **What you do:** Connect from Kali to your own practice Linux computer, check its identity and run a simple command there.
- **What to look for:** You reach the computer you intended, confirm its name and see the command result from that remote computer.

**Lesson 3 — Logs, firewall controls, network services and hardening**
- **What you do:** Read system logs and inspect network listeners and firewall settings before making any change.
- **What to look for:** You can find a relevant log entry and identify which service is listening; changes are made only when the lesson instructs you.

### Networking, addressing, routing and packet analysis

**Lesson 1 — Ethernet, ARP, IPv4/IPv6, CIDR and subnet calculations**
- **What you do:** Find the network addresses on your computer and learn which connection is used for each network.
- **What to look for:** You can label your own network connections and identify the private CyberQuest network separately from your normal network.

**Lesson 2 — Routing, TCP/UDP, DNS, DHCP, ports and firewalls**
- **What you do:** Look at how computers find names, receive addresses and communicate through numbered ports.
- **What to look for:** You can explain a basic DNS lookup and distinguish a TCP connection from UDP traffic.

**Lesson 3 — TLS, packet capture, Wireshark filters and interpretation**
- **What you do:** Capture a small amount of your own practice traffic and inspect the conversation.
- **What to look for:** You can identify the source, destination and basic protocol in a saved practice capture.

### Python programming for cybersecurity

**Lesson 1 — Interpreter, variables, types, collections and control flow**
- **What you do:** Run Python and practise storing text and numbers, making decisions and repeating instructions.
- **What to look for:** A small program prints the values you chose and follows the correct branch of an if statement or loop.

**Lesson 2 — Functions, modules, exceptions, files, JSON/CSV and regex**
- **What you do:** Write reusable functions and read and save small files in simple data formats.
- **What to look for:** Your program reads a practice file and writes a result file with the expected contents.

**Lesson 3 — Command-line tools, logging, testing and packaging**
- **What you do:** Turn your code into a command-line tool, handle errors and write simple tests.
- **What to look for:** The tool accepts the intended input, reports a useful error for bad input and passes its tests.

### Python security libraries and packet/data engineering

**Lesson 1 — HTTP automation with Requests and structured data processing**
- **What you do:** Create a separate Python work area and use a library to request a page from your local training website.
- **What to look for:** You receive a response from the local training website and can identify its status and content type.

**Lesson 2 — Packet parsing with Scapy and PyShark; PCAP and protocol fields**
- **What you do:** Open a saved practice network recording and inspect its addresses, ports and protocol information.
- **What to look for:** You can identify a few packets and explain which computers communicated in the saved recording.

**Lesson 3 — EVTX parsing, hashing, safe subprocesses and tests**
- **What you do:** Read sample Windows event data, calculate file fingerprints and test a small script.
- **What to look for:** Your script reads the supplied sample, reports its findings and can detect when a file has changed.

### Web architecture, HTTP, browser security and APIs

**Lesson 1 — Browser-to-server flow, HTTP requests, responses and TLS**
- **What you do:** Open a local practice website and follow the message your browser sends and the reply it receives.
- **What to look for:** You can point out the website address, request method, response status and page content.

**Lesson 2 — Cookies, sessions, authentication, authorization and browser boundaries**
- **What you do:** Sign in with a made-up training account and inspect how the website remembers the session.
- **What to look for:** You can explain the purpose of a cookie or token and distinguish signing in from checking permission.

**Lesson 3 — REST APIs, JSON, tokens, CORS, CSRF and security testing**
- **What you do:** Read a simple web API request and response and practise checking who may access a record.
- **What to look for:** You can describe the request, the response and whether the training user should be allowed to see that record.

### Windows, PowerShell, identity and Active Directory

**Lesson 1 — Windows security model, users, groups, services, ACLs and registry**
- **What you do:** Use Windows tools to look at accounts, groups, running programs, services and file permissions.
- **What to look for:** You can identify the current user and explain one example of a permission.

**Lesson 2 — PowerShell object pipeline, event logs and process inspection**
- **What you do:** Run simple PowerShell commands and open Windows event records.
- **What to look for:** You can find a recorded event and identify what happened, which account was involved and when.

**Lesson 3 — AD DS, DNS, LDAP, Kerberos, Group Policy and trust**
- **What you do:** Explore the isolated CyberQuest Windows domain and learn what the central directory computer does.
- **What to look for:** You can identify the domain name, the directory server and how a practice user signs in.

### Disposable VMs, containers, snapshots and recovery

**Lesson 1 — Host, attacker, target and SOC network separation**
- **What you do:** Draw the practice computers and identify which virtual network connects them.
- **What to look for:** You can tell the difference between your everyday network and the private CyberQuest practice network.

**Lesson 2 — VM snapshots, restore points, container lifecycle and resource limits**
- **What you do:** Create a restore point for a practice virtual machine and learn how to start and stop it.
- **What to look for:** You can identify the saved restore point and explain how a virtual machine differs from a container.

**Lesson 3 — Preflight, rollback, evidence capture and lab teardown**
- **What you do:** Follow the pre-start checks, preserve your notes, restore the machine and shut the lab down.
- **What to look for:** The practice computer returns to the saved state and the lab machines are stopped safely.

## Penetration Testing path

### Penetration testing workflow, reconnaissance and client requirements

**Lesson 1 — Pre-engagement, scope, ROE, objectives and test windows**
- **What you do:** Write the permission plan and list the exact practice computers, website addresses, permitted actions and forbidden actions.
- **What to look for:** A clear test plan identifies the approved targets, time window and stop conditions before any active test.

**Lesson 2 — Passive reconnaissance, asset ownership and attack-surface mapping**
- **What you do:** Collect information already available about the named target and check who owns it.
- **What to look for:** You have a small record of names and details, with the source and time for each observation.

**Lesson 3 — Active discovery, validation and reproducible hypotheses**
- **What you do:** Run only the approved discovery checks against the named private practice machines.
- **What to look for:** You have a list of which approved machines responded and what should be examined next.

### Nmap host discovery, port states, service and OS enumeration

**Lesson 1 — Host discovery, ARP/ICMP/TCP probes and target selection**
- **What you do:** Confirm the practice target's name and address, then check which named machines respond.
- **What to look for:** You can compare the result with the virtual-machine list and explain that a missed reply does not always mean a computer is off.

**Lesson 2 — TCP/UDP states, scan behaviour, timing and output**
- **What you do:** Check a small list of approved connection points and learn what open, closed and filtered mean.
- **What to look for:** You can list the response for each checked port and explain what that response does and does not prove.

**Lesson 3 — Version detection, NSE, OS guesses and evidence correlation**
- **What you do:** Ask the tool for service details and save the results for comparison.
- **What to look for:** You have a saved report showing the service guesses and can identify where the tool's result needs confirmation.

### Protocol-aware service enumeration: SSH, DNS, SMB, LDAP and databases

**Lesson 1 — SSH, TLS and DNS evidence**
- **What you do:** Inspect the remote-login service, website encryption details and private lab name records.
- **What to look for:** You can record the service response, certificate details and the name-to-address result.

**Lesson 2 — SMB and LDAP enumeration boundaries**
- **What you do:** Look at file-sharing and directory services on the disposable Windows domain.
- **What to look for:** You can compare what an unauthenticated visitor can see with what the approved training account can see.

**Lesson 3 — Databases, other services and evidence interpretation**
- **What you do:** Check the response from selected database or network-management services without changing their data.
- **What to look for:** You can record which service responded, whether access was allowed and what remains unverified.

### Web application and API testing with Burp Suite, ZAP and ffuf

**Lesson 1 — Proxy, browser scope, request anatomy and Repeater workflows**
- **What you do:** Set up the browser and testing proxy for the local Juice Shop website, then inspect one normal request.
- **What to look for:** You can see the browser request and server response and confirm that the proxy is limited to the exact local website.

**Lesson 2 — Content discovery, rate control, response comparison and false positives**
- **What you do:** Use a small approved list to check selected website paths and compare the responses.
- **What to look for:** You can identify which training paths exist and understand that a missing page is not automatically a security weakness.

**Lesson 3 — Authentication, authorisation, sessions and API testing**
- **What you do:** Use made-up accounts to check login, session handling and whether users can access each other's training records.
- **What to look for:** You can compare the response for each account and record whether the website enforced the expected permission.

### Vulnerability validation: injection, XSS, SSRF, uploads and access control

**Lesson 1 — SQL injection, XSS and server-side input/output contexts**
- **What you do:** Compare safe inputs with unusual inputs in the local practice website to see how it handles them.
- **What to look for:** You can identify a difference in the response and explain whether it demonstrates a real weakness.

**Lesson 2 — Path traversal, uploads and command injection**
- **What you do:** Check how the training website handles file paths, uploads and input that might be treated as a command.
- **What to look for:** You can show a harmless test result without changing system files or executing harmful commands.

**Lesson 3 — SSRF, XXE, IDOR/BOLA, business logic and safe proof**
- **What you do:** Use only the local safe markers to study server-side requests, XML handling and record permissions.
- **What to look for:** You can record what the application did, what it should have done and what evidence supports the conclusion.

### Credential security, password auditing and authentication testing

**Lesson 1 — Password storage, salts, KDFs and MFA**
- **What you do:** Learn how websites store password checks and why extra random data and slower calculations matter.
- **What to look for:** You can explain the difference between a stored password hash and a password, and why multi-step sign-in helps.

**Lesson 2 — Offline hash auditing with lab-generated hashes**
- **What you do:** Create made-up practice password hashes and test them without sending guesses to a login page.
- **What to look for:** You can identify which practice passwords were weak and explain the limits of the result.

**Lesson 3 — Online authentication validation, lockout and monitoring**
- **What you do:** Study login responses and account protection using the bounded training exercise.
- **What to look for:** You can record the test account, the result and any lockout or alert behaviour without testing real accounts.

### Exploit validation, Metasploit, shells and safe proof of impact

**Lesson 1 — Advisory research, version/build and prerequisites**
- **What you do:** Identify the exact software build in your disposable target and compare it with a security advisory.
- **What to look for:** You can record the version, the advisory conditions and whether the target actually matches them.

**Lesson 2 — Metasploit module types, options and side effects**
- **What you do:** Open a selected test module, read its options and understand what it would do before running anything.
- **What to look for:** You can explain the purpose of each important setting and identify actions that could change the target.

**Lesson 3 — Session safety, impact validation, cleanup and retest**
- **What you do:** Demonstrate only the harmless proof included in the disposable lab, then restore and retest the target.
- **What to look for:** You can show the agreed proof, remove temporary files and confirm that the original service still works.

### Linux privilege escalation assessment and remediation

**Lesson 1 — Identity, sudo and effective privilege**
- **What you do:** Check which user you are, what that user may do and the permissions on practice files.
- **What to look for:** You can explain the difference between an ordinary user and an administrator and read the file's permission display.

**Lesson 2 — SUID, capabilities, services, scheduled tasks and writable paths**
- **What you do:** Inspect special file permissions, program capabilities, scheduled jobs and services in the disposable target.
- **What to look for:** You can record a suspicious setting and explain why it might give a program more power than intended.

**Lesson 3 — Controlled break/fix, remediation and verification**
- **What you do:** Fix the named practice weakness and repeat the check.
- **What to look for:** The corrected permissions or settings are visible, and the service still works as expected.

### Windows privilege and Active Directory attack-path assessment

**Lesson 1 — Local Windows privilege and service/task ACLs**
- **What you do:** Inspect the local Windows user's rights and the permissions on selected services and scheduled tasks.
- **What to look for:** You can identify which account has a particular right and whether the setting is expected.

**Lesson 2 — AD enumeration, LDAP, Kerberos, delegation and ACL relationships**
- **What you do:** Look up users, groups, service names, sign-in tickets and directory permissions in the private domain.
- **What to look for:** You can draw the relationship between a user, a group and a service, and explain which permissions matter.

**Lesson 3 — Validate a lab attack path, remediate and verify logs**
- **What you do:** Validate the named practice relationship, apply the permitted fix and check the Windows logs.
- **What to look for:** You can show the before-and-after permission, the test result and the related log record.

### Internal network assessment, tunnelling and pivoting

**Lesson 1 — Pivot hosts, routes and trust boundaries**
- **What you do:** Build the two private practice networks and identify which machine is connected to both.
- **What to look for:** You can draw the front network, backend network and the practice computer that connects them.

**Lesson 2 — SSH local and remote forwarding**
- **What you do:** Check which computers can and cannot reach the backend, then create the approved secure tunnel.
- **What to look for:** You can show that direct access is blocked while the permitted tunnel provides the planned route.

**Lesson 3 — SOCKS use, verification and tunnel cleanup**
- **What you do:** Check the route and listening ports, remove the temporary connection and verify the boundary again.
- **What to look for:** The temporary tunnel is closed and the original network separation is restored.

### Wireless assessment: 802.11, WPA, WPS and owned-hardware evil-twin lab

**Lesson 1 — 802.11 frames, SSID/BSSID, channels and adapter modes**
- **What you do:** Learn how Wi-Fi networks are named, how access points are identified and what the different channels mean.
- **What to look for:** You can distinguish a network name from an access-point identifier and identify your own test equipment.

**Lesson 2 — Owned-AP duplicate SSID, DHCP/DNS and client roaming**
- **What you do:** Use your own spare access point and test device to observe a duplicate network name and device behaviour.
- **What to look for:** You can record which access point the test device chose and whether it connected to the intended practice network.

**Lesson 3 — WPA2/WPA3, PMF, WPS, enterprise EAP and hardening**
- **What you do:** Compare wireless security settings and identify the protections enabled on your own access point.
- **What to look for:** You can document the security mode and explain which settings should remain enabled.

### Professional reporting, remediation, retest and engagement closeout

**Lesson 1 — Finding structure, evidence, severity and business impact**
- **What you do:** Turn one real practice observation into a finding with steps another person can repeat.
- **What to look for:** Your finding states the target, action, observed result, impact and evidence without exaggerating what was proved.

**Lesson 2 — Root-cause remediation, exceptions and retest**
- **What you do:** Recommend a fix and repeat the same safe test after the change.
- **What to look for:** You can show whether the problem is fixed and identify any remaining limitation.

**Lesson 3 — Client-ready reporting, limitations and secure handover**
- **What you do:** Write a brief summary for a manager and a detailed explanation for a technical reader.
- **What to look for:** The report includes the important risk, evidence, fix, retest result and what was not checked.

## SOC Analyst path

### SOC operations, alert triage, prioritisation and case management

**Lesson 1 — Alert validation, context and triage**
- **What you do:** Open a practice security alert and identify what happened, which computer and account were involved, and when.
- **What to look for:** You can separate the alert's claim from facts confirmed by the supporting records.

**Lesson 2 — Severity, escalation and case management**
- **What you do:** Decide how urgent the alert is, write case notes and identify who should review it next.
- **What to look for:** Your case note explains the reason for the priority and the next action.

**Lesson 3 — Correlation and evidence-led handoff**
- **What you do:** Compare several records to build a simple timeline of one practice incident.
- **What to look for:** You can show which records relate to the same activity and explain any missing information.

### Linux logs, journald, auditd and privilege monitoring

**Lesson 1 — Linux log sources, timestamps, rotation and retention**
- **What you do:** Find the main Linux log locations and learn how log times and rotated files are displayed.
- **What to look for:** You can identify the source and time of a practice log entry.

**Lesson 2 — SSH authentication, sudo and file change telemetry**
- **What you do:** Inspect practice sign-ins, remote-login attempts and commands run with administrator privileges.
- **What to look for:** You can identify a successful or failed sign-in and explain which account was involved.

**Lesson 3 — Correlate identity, process and service events**
- **What you do:** Compare login, program and service records to reconstruct what happened.
- **What to look for:** You can produce a short timeline and explain which conclusions are confirmed and which remain uncertain.

### Windows Event Logs, PowerShell logging and Sysmon

**Lesson 1 — Security/System/PowerShell event channels**
- **What you do:** Open Windows Security, System and PowerShell event records and identify what each one describes.
- **What to look for:** You can locate an event by its time and source and explain the basic action it records.

**Lesson 2 — Sysmon process, network, file and registry telemetry**
- **What you do:** Generate harmless practice activity and inspect the detailed records created by Sysmon.
- **What to look for:** You can identify the program, account and file or network activity that the record describes.

**Lesson 3 — Build a process tree and validate telemetry coverage**
- **What you do:** Follow a program from the process that started it to the programs it launched.
- **What to look for:** You can draw a simple process tree and match the entries to the relevant Windows records.

### Network detection and analysis with Wireshark, TShark and Zeek

**Lesson 1 — Capture planning, PCAP hashes and capture/display filters**
- **What you do:** Capture only the approved practice traffic and save the capture with a record of its fingerprint.
- **What to look for:** You have a saved network recording and can identify which computer and interface produced it.

**Lesson 2 — TCP/DNS/HTTP/TLS analysis with TShark and Wireshark**
- **What you do:** Filter the recording to inspect basic website, name-lookup and encrypted-connection conversations.
- **What to look for:** You can identify the computers, protocol and key steps in a selected conversation.

**Lesson 3 — Zeek logs and multi-source correlation**
- **What you do:** Use Zeek records to summarise network activity and compare them with the saved packet capture.
- **What to look for:** You can explain what the summary records show and what they cannot show about the full packet contents.

### SIEM architecture, Wazuh deployment, ingestion and investigations

**Lesson 1 — Manager/indexer/dashboard architecture and data flow**
- **What you do:** Learn what the monitoring server, storage service and dashboard each do, then check the lab setup.
- **What to look for:** You can point to the part that collects events, the part that stores them and the part used to search them.

**Lesson 2 — Agent enrolment, decoders and event normalisation**
- **What you do:** Connect a disposable practice computer to the monitoring system and confirm that it is sending records.
- **What to look for:** The practice computer appears as connected and new test events arrive.

**Lesson 3 — Search, correlation, data quality and rule health**
- **What you do:** Search the incoming records, compare related events and check that the system is still collecting data.
- **What to look for:** You can find a test event, explain its fields and identify missing or delayed records.
- **Optional specialist extensions inside this lesson:** validate an exported telemetry file and verify that live Zeek/Suricata sensor records reach Wazuh.

### Network IDS/IPS engineering with Suricata and Snort

**Lesson 1 — IDS/IPS modes and sensor placement**
- **What you do:** Choose where the network sensor will observe traffic and learn the difference between detecting and blocking.
- **What to look for:** You can draw the sensor location and explain whether it only alerts or is configured to block.

**Lesson 2 — Suricata rules, EVE JSON and protocol events**
- **What you do:** Read a detection rule and inspect the structured event created by the practice traffic.
- **What to look for:** You can identify which part of the traffic matched the rule and what the alert records.

**Lesson 3 — Rule testing, false positives and coverage**
- **What you do:** Test a rule against saved practice traffic, check normal traffic too and reduce unwanted alerts.
- **What to look for:** You can show a test that should alert and a normal example that should not.

### Threat intelligence, MITRE ATT&CK and hypothesis-driven hunting

**Lesson 1 — IOC quality, intelligence lifecycle and confidence**
- **What you do:** Review a possible clue, check where it came from and decide how trustworthy it is.
- **What to look for:** You can explain why a clue is useful or why it may be misleading.

**Lesson 2 — ATT&CK tactics/techniques and detection data sources**
- **What you do:** Use the attacker-behaviour knowledge base to describe what a selected action might mean.
- **What to look for:** You can name the behaviour in ordinary words and identify what records could show it.

**Lesson 3 — Hypothesis, query, pivots and hunt limitations**
- **What you do:** Write a question about suspicious activity and search the practice records for an answer.
- **What to look for:** You can show the query, the relevant records and the limits of the search.

### Detection engineering with Sigma, YARA and validation

**Lesson 1 — Sigma logsource, field mapping and conditions**
- **What you do:** Read a detection rule and identify which log source and record fields it relies on.
- **What to look for:** You can explain what event the rule is trying to find and which fields it checks.

**Lesson 2 — YARA strings, conditions and match interpretation**
- **What you do:** Create a file-pattern rule and test it against harmless practice files.
- **What to look for:** You can show which sample matches the rule and which ordinary sample does not.

**Lesson 3 — Unit tests, benign controls and deployment**
- **What you do:** Run positive and normal test examples, review unwanted matches and prepare a safe release.
- **What to look for:** You can show that the rule catches the intended practice event without claiming it has been deployed to a live monitoring system.

### Digital forensics, evidence integrity and endpoint investigation

**Lesson 1 — Acquisition, hashes and chain of custody**
- **What you do:** Copy the supplied practice evidence, record its fingerprint and write down where it came from.
- **What to look for:** You have an evidence record that identifies the source, time, copy and fingerprint.

**Lesson 2 — Timeline construction and artifact limitations**
- **What you do:** Sort sample event times into order and build a timeline of what happened.
- **What to look for:** You can show the sequence of events and identify gaps or uncertain times.

**Lesson 3 — Host triage, memory/disk evidence and defensible findings**
- **What you do:** Inspect the supplied practice computer evidence without running unknown programs.
- **What to look for:** You can describe the files or records found and explain what they do and do not prove.

### Malware triage and safe static analysis

**Lesson 1 — Safe sample handling, hashes and provenance**
- **What you do:** Place the harmless sample in the designated practice folder and record its fingerprint and file type.
- **What to look for:** You can identify the sample file without opening or running it.

**Lesson 2 — Static indicators, imports and file structure**
- **What you do:** Inspect text, file structure and program information without executing the sample.
- **What to look for:** You can record suspicious-looking details and explain that a clue alone does not prove a file is malicious.

**Lesson 3 — YARA/capa triage and escalation criteria**
- **What you do:** Compare the sample with detection rules and decide whether it needs further investigation.
- **What to look for:** You can document the match, the non-matches and the reason for escalation or closure.

### Incident response, containment, recovery and communication

**Lesson 1 — CSF 2.0-aligned preparation, detection and response**
- **What you do:** Prepare for a practice incident, check the alert and decide whether it needs an incident record.
- **What to look for:** You can explain why the alert is or is not treated as an incident and what evidence should be preserved.

**Lesson 2 — Containment choices, evidence preservation and eradication**
- **What you do:** Choose a safe containment action for the disposable lab, get the required approval and verify the change.
- **What to look for:** You can record who approved the action, what was changed and how you confirmed the result.

**Lesson 3 — Recovery validation, lessons learned and communication**
- **What you do:** Check that the cause has been removed, restore the practice service and write lessons learned.
- **What to look for:** You can show that the fix passed a repeat test and that normal lab activity works again.

### Vulnerability management and end-to-end SOC capstone

**Lesson 1 — Asset inventory, scan validation and evidence**
- **What you do:** List the practice computers and check them for missing updates or known weaknesses.
- **What to look for:** You have an asset list and a set of scan results that are tied to the correct practice computers.

**Lesson 2 — Risk-based prioritisation and patch verification**
- **What you do:** Compare the finding with the actual software and decide which issue should be fixed first.
- **What to look for:** You can explain the technical problem, which system it affects and why it has that priority.

**Lesson 3 — End-to-end SOC investigation of Pentest telemetry**
- **What you do:** Follow a practice finding from the Penetration Testing lab into the monitoring team's investigation.
- **What to look for:** You can connect the test activity to the security records and write a final investigation summary.

## A simple rule for every practical

Before running a command or clicking a control, make sure you can answer these questions: Am I on the correct computer? Am I using the correct account? Is this exact target included in the lesson? What should happen? What should I do if something different happens? If you cannot answer, pause and check the lesson or ask for an explanation.

When a short form is unfamiliar, use the [CyberQuest beginner dictionary](BEGINNER_GLOSSARY.md). The lesson should also explain important terms where they first appear.

**Remember:** a sample result is an example, not a command to copy blindly. Your computer may show different names, addresses, dates or versions. Record what your own computer shows.