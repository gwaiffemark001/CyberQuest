# Two-career curriculum

This directory is the authoritative curriculum source for the rebuild. The two career paths are Penetration Testing and SOC Analysis. Shared technical foundations are taught inside both paths where needed and are cross-linked rather than represented as a third career.

## Penetration Testing sequence

| Stage | Modules | Practical outcomes |
|---|---|---|
| Professional foundations | Scope, authorisation, evidence, reporting | Write rules of engagement and define test boundaries |
| Workstation and Linux | Kali setup, apt, shell, filesystem, permissions, processes, services, SSH | Operate Kali confidently and explain every command |
| Python for assessors | Syntax, data types, functions, files, JSON/CSV, sockets, HTTP, subprocess safety, tests | Build and test small assessment utilities |
| Networking | Ethernet, ARP, IPv4/IPv6, subnetting, TCP/UDP, DNS, DHCP, routing, TLS | Interpret packet captures and network paths |
| Reconnaissance | Passive discovery, DNS, certificate transparency, Nmap | Produce a scoped asset inventory |
| Enumeration | SSH, SMB, LDAP, Kerberos, DNS, SNMP, databases, HTTP | Turn service observations into test hypotheses |
| Web/API | HTTP, browser model, Burp, ZAP, OWASP WSTG, auth, access control, injection, business logic | Test a deliberately vulnerable local target |
| Vulnerability validation | Proof of concept, impact, safe validation, remediation | Demonstrate impact without unnecessary damage |
| Passwords | Hash formats, salts, KDFs, offline auditing, Hashcat | Audit synthetic hashes and recommend controls |
| Linux/Windows/AD | Privilege boundaries, sudo, capabilities, services, Windows internals, AD | Validate and document lab-only attack paths |
| Wireless | 802.11, WPA2/3, monitor mode, rogue AP detection, evil-twin indicators | Assess own AP and detect a duplicate SSID in a controlled lab |
| Engagement | Automation, evidence, severity, report, retest | Deliver a complete professional assessment |

## SOC Analyst sequence

| Stage | Modules | Practical outcomes |
|---|---|---|
| SOC operations | Queue management, triage, severity, escalation, case notes | Process an alert consistently |
| Linux telemetry | journald, auth logs, auditd, process/service logs | Reconstruct a Linux authentication incident |
| Windows telemetry | Event Viewer, PowerShell logging, Sysmon | Investigate logon, process and persistence indicators |
| Network monitoring | Wireshark, TShark, Zeek | Build a timeline from packet and metadata evidence |
| IDS | Suricata, Snort, signatures, EVE JSON | Tune a rule and investigate an alert |
| SIEM | Data sources, parsing, normalisation, enrichment, correlation | Build a multi-event investigation |
| Wazuh | Agents, manager, indexer, dashboard, rules, FIM, vulnerability detection | Enrol endpoints and investigate real telemetry |
| Detection engineering | Sigma, YARA, ATT&CK mapping | Write and test detection content |
| Threat hunting | Hypotheses, baselines, pivots, false positives | Conduct and document a hunt |
| Forensics | Acquisition, hashes, timelines, chain of custody, malware triage | Preserve and analyse evidence safely |
| Incident response | NIST SP 800-61 Rev. 3, containment, eradication, recovery | Manage a full incident lifecycle |
| Operations capstone | Endpoint + network + identity + SIEM | Deliver a defensible incident report and lessons learned |

## How lessons are taught for beginners

Start with the [beginner learning map](../docs/BEGINNER_LEARNING_MAP.md) to see, in plain language, what you will do and what result to look for in all 99 lesson sections. Use the [beginner dictionary](../docs/BEGINNER_GLOSSARY.md) whenever a term or short form is unfamiliar.

CyberQuest is designed for a learner who may be opening a terminal or security tool for the first time. Do not assume that the learner already understands cybersecurity vocabulary, Linux, networking, Windows, programming or command-line syntax.

The presentation may differ between a command-line lesson, a web lesson, a networking lesson and an incident-response lesson. Do not force every subject into one identical template. Every lesson must, however, make the learner's next action clear.

### Plain-language teaching requirements

- Explain the idea in everyday language before using its professional name. Give a small, familiar example first.
- Expand every abbreviation the first time it appears in a lesson. For example, write “Secure Shell (SSH)” before using “SSH” by itself. Link to `../docs/BEGINNER_GLOSSARY.md` for a quick reminder. Do not assume that a learner knows an abbreviation because it appeared in an earlier module.
- Tell the learner exactly which computer or application to use, which account to use, and which folder to be in before showing a command.
- Give one action at a time when the learner is new to the tool. Explain what to type, why it is needed, and what a normal result may look like.
- Explain every important command option, symbol, placeholder and filename. Do not say “run this command” without explaining what its parts mean.
- Show an example result and explain the important parts. Clearly say when actual output may differ by computer, software version, network or configuration.
- Tell the learner what to do when the result is different or an error appears. Never instruct a beginner to guess, blindly copy an example address, or continue after an unexpected result.
- Explain where the task's output is saved, what the learner should write down, and how to check whether the task worked.
- Explain technical words such as “scope”, “enumeration”, “telemetry”, “correlation”, “token”, “pivot” and “persistence” in plain language before relying on them.
- Keep the real depth. Do not replace a technical lesson with a short summary, omit necessary commands, or hide the advanced details. Build from the simple explanation to the professional explanation.
- Explain safety boundaries in practical terms: what the learner may touch, what must remain untouched, why, and when to stop.
- Include cleanup instructions that identify exactly what the learner should remove, restore or leave in place.

### What each practical instruction should answer

A learner should not have to guess:
1. **Where am I working?** Kali computer, Linux practice VM, Windows practice VM, browser, or SOC host.
2. **What do I do?** Exact click, command or file edit.
3. **Why am I doing it?** The purpose in ordinary words.
4. **What should I see?** Example output, screen change or expected result.
5. **What does it mean?** How to understand the result.
6. **What if mine looks different?** A safe troubleshooting step and a clear stop point.
7. **What do I keep?** The evidence, notes or file to save.
8. **How do I finish safely?** Cleanup and restoration instructions.

The glossary is a helper, not a replacement for explaining terms in the lesson itself. A learner should be able to follow the current lesson without having to search through several earlier lessons to understand an abbreviation.

## Required format for every lesson

Use the schema in `../docs/lesson-schema.json`. A lesson must provide an explanation, a technical deep dive, prerequisites, learning outcomes, a worked example, command-by-command walkthrough, practice, independent challenge, troubleshooting, cleanup, assessment and references. The commands are instructions for the learner to run in the explicitly named terminal; CyberQuest does not run them in the browser.

## Research baseline

Primary references are recorded in `../docs/PRIMARY_REFERENCES.md`. Review vendor documentation before publishing version-specific commands. Never invent output or present a tool's presence as proof that its service is configured or running.
