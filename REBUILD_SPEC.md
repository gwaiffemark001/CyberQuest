# CyberQuest — Professional two-career rebuild

## Product contract

CyberQuest is an offline-first, guided professional training environment for exactly two job outcomes:

1. Penetration Tester
2. Security Operations Centre (SOC) Analyst

Linux, Bash, Python, networking, Windows, identity, web protocols, scripting, evidence handling and professional communication are shared foundations, not separate career paths. Do not add a third career, a generic core career, a purple-team career, or a mandatory purple-team capstone.

The learner is guided through foundations and then chooses either or both specialist paths. Every module has prerequisite links, explicit learning outcomes, deep explanations, worked examples, terminal exercises, practical labs, troubleshooting, knowledge checks and portfolio evidence.

## Meaning of "real terminal"

The learner runs the commands in their own Kali terminal. CyberQuest must teach and display commands; it must never imply that a browser simulator is the user's real shell. Each command card must say:

- **Run on:** Kali host / named disposable VM / named container / target VM / analyst VM.
- **Privilege:** normal user or sudo, and why.
- **Purpose:** what the command does.
- **Argument breakdown:** explain every meaningful flag, switch, path and operand.
- **Expected result:** representative output, with machine-dependent values identified.
- **Interpretation:** what the output proves and what it does not prove.
- **Safety:** side effects, scope and rollback.
- **Next action:** the next command in the workflow.

No hidden command execution, arbitrary host command endpoint, browser-to-host shell bridge or automatic sudo. Copying is optional; learner explicitly pastes and executes commands. Provide a preflight check before commands that alter interfaces, firewall rules, services, packages, disks, users or network configuration.

## Lab execution model

Use three clearly distinct environments:

1. **Kali workstation:** the learner's own Kali installation, used for tool installation, scripting, analysis and authorised assessment commands.
2. **Disposable targets:** virtual machines and isolated container networks, never the learner's everyday host. Use snapshots before destructive exercises; teach snapshot creation, restore, verification and cleanup.
3. **SOC stack:** a dedicated Wazuh manager/indexer/dashboard with instrumented Linux and Windows endpoints. Keep management interfaces on host-only/private networks and publish only explicitly needed services to loopback.

Never claim a VM snapshot or hypervisor workflow is implemented until the code and an end-to-end test prove it. Detect KVM/libvirt/VirtualBox capabilities and explain missing prerequisites. Do not silently fall back to simulated execution.

## Two specialist curricula

### Penetration Testing
1. Professional practice, authorisation, scope, rules of engagement and reporting
2. Kali workstation operations, package management and tool verification
3. Linux fundamentals, Bash, permissions, processes, services, networking and SSH
4. Python foundations, virtual environments, data structures, files, exceptions, testing and security automation
5. TCP/IP, subnetting, routing, DNS, DHCP, ARP, TLS and packet analysis
6. Reconnaissance, asset discovery and Nmap methodology
7. Service enumeration: SSH, SMB, LDAP, DNS, SNMP, databases and HTTP
8. Web architecture, HTTP, cookies, sessions, APIs and browser security
9. Burp Suite and OWASP ZAP workflows
10. OWASP WSTG testing: authentication, authorisation, session management, input validation, business logic and API testing
11. Vulnerability validation, safe proof, exploitability and impact
12. SQL injection, XSS, SSRF, file upload, path traversal and command injection in controlled targets
13. Password storage, offline auditing and Hashcat
14. Linux privilege escalation assessment and remediation
15. Windows and Active Directory enumeration, Kerberos, LDAP and attack-path validation
16. Wireless security: 802.11, WPA2/WPA3, monitor mode, channel planning, rogue-AP/evil-twin detection and authorised lab validation
17. Assessment automation, evidence integrity, risk ratings, report writing and retesting
18. End-to-end scoped engagement with a client-ready report

### SOC Analyst
1. SOC workflow, alert triage, severity, escalation and case notes
2. Linux administration and telemetry: journald, auth logs, auditd, process and service events
3. Windows Event Logs, PowerShell logging and Sysmon
4. Networking and packet analysis with Wireshark/TShark
5. Zeek network metadata and protocol logs
6. Suricata/Snort IDS, signatures and EVE JSON
7. SIEM concepts, data ingestion, parsing, enrichment, correlation and dashboards
8. Wazuh architecture, manager, indexer, dashboard, agents and rules
9. Detection engineering with Sigma and YARA
10. MITRE ATT&CK mapping and threat-informed detection coverage
11. Threat intelligence, IOC enrichment and confidence
12. Authentication, endpoint, web, DNS and network investigations
13. Threat hunting, hypotheses, baselines and false-positive handling
14. Malware triage and safe static analysis
15. Digital forensics, timelines, hashes and chain of custody
16. Incident response based on NIST SP 800-61 Rev. 3
17. Containment, eradication, recovery, lessons learned and stakeholder communications
18. Vulnerability prioritisation, exposure management and remediation verification
19. End-to-end SOC case with detection, investigation, response and evidence-backed closure

## Lesson quality standard

A lesson is not complete because it has a paragraph and a quiz. It must include:

- Prerequisites and measurable outcomes.
- Beginner explanation, then accurate technical model and terminology.
- A worked example traced line by line.
- At least one real Kali/tool workflow when relevant.
- Exact commands and flag/argument explanations.
- Expected output and interpretation.
- A guided practical exercise, then an independent challenge.
- Deliberate failure mode where safe, diagnosis and repair.
- Safety boundary and cleanup/rollback.
- Assessment with explanations for every answer.
- Evidence artifact suitable for a professional portfolio.
- References to primary vendor, standards or project documentation.

Depth should come from accurate teaching and practice, not inflated word counts. No filler, invented tool output or fictional claims that a command ran.

## Security and authorisation boundaries

All scanning, exploitation, wireless testing and credential auditing must be limited to systems the learner owns or has explicit written permission to test. Real-world lessons must teach engagement authorisation and scope. For wireless exercises use a personally controlled access point, a dedicated test client, a separate lab SSID and a physically controlled environment. The safe evil-twin exercise in this repository demonstrates duplicate-SSID beaconing and client-side detection without collecting passwords, imitating a third-party captive portal or intercepting other people's traffic. Do not provide credential-harvesting workflows.

## Decommissioning the old product

The old app and unrelated paths must be removed only after the replacement routes, data model, offline assets, tests and launch flow are in place. Delete obsolete files from Git; do not merely hide them or leave them loaded from the service worker. Keep reusable, audited labs, synthetic evidence, scripts, package assets and security references. Update all import references, tests, package scripts, service-worker caches and documentation indexes. A deletion audit must show that no stale imports, links, cache entries or tests remain.

## Acceptance gates

- Exactly two career routes in the UI and data.
- All shared foundations are assigned to those two routes.
- All lesson records pass schema validation and have the complete quality fields.
- No legacy career selectors or old academy engines are imported or cached.
- Kali commands are displayed for the learner to run locally; no browser shell execution.
- Tool detection checks actual installed versions and explains installation choices.
- Disposable target lifecycle supports create/start/stop/snapshot/restore/destroy or clearly reports unsupported capability.
- Wireless exercises are confined to the learner's controlled lab.
- SOC stack deploys with private networking and documented endpoint enrolment.
- Offline mode serves all authored lessons and bundled dependencies.
- Unit, integration, accessibility and end-to-end tests pass on Kali and Ubuntu where supported.
- README, install guide, learner guide and lab guide agree with actual implementation.
