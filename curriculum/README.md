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

## Required format for every lesson

Use the schema in `../docs/lesson-schema.json`. A lesson must provide an explanation, a technical deep dive, prerequisites, learning outcomes, a worked example, command-by-command walkthrough, practice, independent challenge, troubleshooting, cleanup, assessment and references. The commands are instructions for the learner to run in the explicitly named terminal; CyberQuest does not run them in the browser.

## Research baseline

Primary references are recorded in `../docs/PRIMARY_REFERENCES.md`. Review vendor documentation before publishing version-specific commands. Never invent output or present a tool's presence as proof that its service is configured or running.
