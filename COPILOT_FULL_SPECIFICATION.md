# CYBERQUEST — COMPLETE IMPLEMENTATION DIRECTIVE FOR GITHUB COPILOT
**Project:** CyberQuest Offline Cybersecurity Academy
**Primary objective:** Transform the existing CyberQuest project into a comprehensive, extensible, offline-first cybersecurity education and practical training environment.

**Instruction to Copilot:** You are the principal software architect, senior full-stack developer, cybersecurity laboratory engineer, curriculum designer, testing engineer and desktop application developer responsible for completing this project.

Do not merely provide recommendations, examples or a development plan. Inspect the existing repository, implement the features, create the necessary files, connect the components, run tests, resolve errors and document the remaining machine-dependent setup.

---

# PART 1 — THE PURPOSE OF THE PROJECT
CyberQuest must teach a complete beginner everything necessary to progressively develop into a competent cybersecurity practitioner.

Assume the learner:

- Has never used Linux.
- Has never used a command-line interface.
- Does not understand computer networking.
- Has never programmed.
- Does not understand what an IP address, port, protocol, process or service is.
- Does not understand the difference between an operating system and an application.
- Has never used a penetration-testing tool.
- Has no previous cybersecurity knowledge.
Never assume that a learner understands a technical term simply because it has appeared in an earlier lesson.

The application must provide a continuous learning experience from absolute beginner to advanced practitioner.

It must combine:

1. Structured theoretical education.
2. Detailed explanations of technical concepts.
3. Interactive command-line practice.
4. Actual Python programming.
5. Linux and Windows training environments.
6. Practical networking laboratories.
7. Vulnerability assessment and penetration-testing laboratories.
8. Defensive security and SOC investigations.
9. Digital forensics.
10. Reverse engineering.
11. Active Directory security.
12. Realistic multi-machine cybersecurity scenarios.
13. Assessments, examinations and certifications-style progression.
14. Personal progress tracking and revision.
The quality target is a serious educational platform inspired by the learning structure of Hack The Box Academy, the practical experience of CMD Challenge, Python learning environments, PortSwigger Web Security Academy and established cybersecurity training frameworks.

Do not copy copyrighted courses, proprietary solutions or proprietary platform content. Create original lessons and original practice scenarios.

# PART 2 — FIRST TASK: UNDERSTAND AND PRESERVE THE EXISTING PROJECT
Before changing code, inspect the entire repository.

The original project previously contained files and components including:

- index.html
- styles.css
- app.js
- course.js
- range.js
- sw.js
- manifest.webmanifest
- README.md
- labs/python/
- Python laboratory scripts and sample datasets
- Python solution examples
A subsequent v3 upgrade was also created. Inspect the actual workspace, not just this historical file listing.

Your first responsibility is to:

1. Identify all existing functionality.
2. Identify existing routes, navigation, components and application state.
3. Identify existing lessons, exercises and challenge definitions.
4. Identify existing styling and design conventions.
5. Identify the existing offline implementation.
6. Identify incomplete or simulated functionality.
7. Identify duplicated components.
8. Determine which components can be improved without replacing them.
Preserve working functionality.

Do not discard existing lessons, Python exercises, range challenges, progress tracking or offline functionality merely to introduce a new framework.

Avoid unnecessary rewrites.

If the existing architecture can support additional modules, extend it. Introduce React, Tauri, Rust or additional services only where they provide a genuine technical benefit.

Create:

- IMPLEMENTATION_STATUS.md
- ARCHITECTURE.md
- COPILOT_IMPLEMENTATION_LOG.md
Update these files throughout development.

# PART 3 — REQUIRED TECHNICAL ARCHITECTURE
Build an offline-first desktop application.

Recommended architecture:

## 3.1 Desktop application
Use Tauri 2 as the preferred desktop application framework.

Requirements:

- Windows desktop support.
- Linux desktop support.
- Native application window.
- Application menu.
- Local application storage.
- Offline operation.
- Application logs.
- Settings management.
- Local file management.
- Desktop installer generation.
- Secure communication with local execution services.
Preserve the existing frontend where practical.

Do not introduce a complete frontend rewrite unless the existing implementation genuinely prevents the required functionality.

Use Tauri's scoped capabilities and narrowly defined sidecar permissions. Never expose an unrestricted system command execution interface to the frontend.

Official documentation:
[https://v2.tauri.app/](https://v2.tauri.app/)

[https://v2.tauri.app/develop/sidecar/](https://v2.tauri.app/develop/sidecar/)

[https://v2.tauri.app/plugin/shell/](https://v2.tauri.app/plugin/shell/)

## 3.2 Backend services
Create a dedicated local backend for laboratory management.

A Python FastAPI service packaged as a desktop sidecar is an acceptable approach.

Alternatively, implement suitable functionality through Tauri Rust commands.

The backend must support:

- Creating laboratory sessions.
- Stopping laboratory sessions.
- Resetting laboratories.
- Executing approved lab actions.
- Managing container environments.
- Managing virtual machine adapters.
- Managing terminal sessions.
- Managing Python execution sessions.
- Storing laboratory results.
- Reporting system requirements.
- Checking installed dependencies.
- Reporting execution errors.
The backend must bind to localhost only.

Use a randomly generated local authentication token for frontend-to-backend communication.

Implement request validation, origin restrictions, rate limits and session expiry.

Do not allow the backend to expose an arbitrary host-shell execution endpoint.

Do not expose a Docker daemon or unrestricted container-management API to the browser.

## 3.3 Persistent storage
Use SQLite for:

- Learner profiles.
- Progress.
- Completed modules.
- Completed labs.
- Quiz results.
- Bookmarks.
- Personal notes.
- Learning history.
- Challenge attempts.
- Achievement records.
- Lab configuration.
Use versioned database migrations.

The application must recover gracefully if a database migration fails.

Provide backup and restore functionality.

# PART 4 — GENUINE COMMAND-LINE ENVIRONMENT
This is a critical feature.

The current simulated command-line experience must be retained as a beginner teaching mode, but a real isolated terminal must also be implemented.

## 4.1 Terminal interface
Use xterm.js as the terminal display component.

Important: xterm.js is a terminal frontend, not Bash. Connect it to a genuine process using a pseudoterminal backend.

Official documentation:
[https://xtermjs.org/](https://xtermjs.org/)

[https://github.com/xtermjs/xterm](https://github.com/xtermjs/xterm)

Implement:

- Bash shell sessions on Linux lab machines.
- Command history.
- Command completion.
- Working-directory support.
- Interactive input.
- Continuous output.
- Keyboard shortcuts.
- Terminal resizing.
- Clear screen.
- Multiple terminal tabs.
- Session termination.
- Error output.
- Copy and paste.
- Terminal reset.

## 4.2 Isolation requirements
Never make the user's normal host shell the default training environment.

The standard terminal must operate inside an approved isolated Linux training container or virtual machine.

Recommended engines:

- Docker.
- Rootless Podman where supported.
Official documentation:
[https://docs.docker.com/engine/security/rootless/](https://docs.docker.com/engine/security/rootless/)

[https://docs.podman.io/](https://docs.podman.io/)

Use PTY functionality to attach the terminal to the container process.

Support interactive programs such as Python's REPL and terminal-based editors where compatible.

The learner should encounter genuine command behavior, not predefined responses.

## 4.3 Terminal curriculum
Create progressively harder missions covering:

BEGINNER:

- pwd
- ls
- cd
- whoami
- id
- date
- clear
- mkdir
- touch
- cp
- mv
- rm
- cat
- less
- head
- tail
INTERMEDIATE:

- find
- grep
- sort
- uniq
- cut
- awk
- sed
- wc
- xargs
- tee
- pipelines
- redirection
- environment variables
- shell scripts
- permissions
- ownership
- processes
ADVANCED:

- Bash functions.
- Shell automation.
- Process management.
- Signals.
- File descriptors.
- Pipes and named pipes.
- System services.
- Log investigation.
- Network inspection.
- Scheduled tasks.
- Bash scripting.
- Error handling.
Each challenge must teach the command, explain its arguments, demonstrate its behavior and validate the learner's result.

Create at least 100 progressive command challenges, organized into modules.

For every challenge include:

- Objective.
- Background explanation.
- Starting environment.
- Instructions.
- Expected result.
- Graduated hints.
- Automated validation.
- Explanation of the solution.
- Additional practice.
The challenge system must accept more than one valid solution when appropriate.

# PART 5 — COMPLETE PYTHON LABORATORY
Provide two Python execution modes.

## 5.1 Browser-based Python
Use Pyodide.

Official documentation:
[https://pyodide.org/en/stable/](https://pyodide.org/en/stable/)

Bundle the runtime locally.

Do not depend on a CDN.

It must work after installation without an internet connection.

Implement:

- Code editor.
- Syntax highlighting.
- Run button.
- Stop button.
- Output panel.
- Error panel.
- Input handling.
- Challenge validation.
- Reset functionality.
- Sample files.
- Editor examples.
- Exercise navigation.
Use a Web Worker for execution so that an infinite loop does not freeze the entire application.

Implement execution time limits and termination.

Provide local package assets where feasible.

Clearly explain which Python packages and operating-system functions are not available in WebAssembly.

## 5.2 Native Python
Create a second execution mode using locally installed Python or a containerized Python runtime.

Native Python is required for exercises involving:

- Actual files.
- Directory traversal.
- Log processing.
- Local databases.
- Operating-system interactions.
- Process automation.
- Package installation.
- Networking within an authorized isolated laboratory.
Never execute arbitrary learner code directly on the host without an explicit isolated execution boundary.

## 5.3 Python learning curriculum
Build a comprehensive progression:

1. What programming is.
2. What Python is.
3. Installing and running Python.
4. The interpreter.
5. Variables.
6. Data types.
7. Strings.
8. Numbers.
9. Lists.
10. Tuples.
11. Dictionaries.
12. Sets.
13. Operators.
14. Conditions.
15. Loops.
16. Functions.
17. Parameters.
18. Return values.
19. Scope.
20. Error handling.
21. Modules.
22. Packages.
23. File handling.
24. CSV.
25. JSON.
26. Regular expressions.
27. Object-oriented programming.
28. Classes and inheritance.
29. Working with APIs.
30. HTTP requests.
31. Socket fundamentals.
32. Network automation.
33. Log analysis.
34. Hashing.
35. File integrity.
36. Security automation.
37. Data analysis.
38. Reporting.
39. Testing.
40. Larger cybersecurity projects.
Each topic must contain several practical exercises.

Create projects such as:

- Password-strength assessment.
- Authentication log analysis.
- IP address inventory.
- CSV security report generation.
- File hashing utility.
- File integrity checker.
- Security event summarizer.
- Simple local HTTP log analyser.
- Network inventory parser.
- IOC extraction utility.
Explain all code line by line for beginners.

# PART 6 — CYBERSECURITY EDUCATION ACADEMY
Create a structured curriculum with prerequisites.

Do not merely place hundreds of unrelated topics into one menu.

Build learning paths.

## PATH 1: ABSOLUTE COMPUTER FOUNDATIONS
Cover:

- What a computer is.
- Hardware.
- CPU.
- RAM.
- Storage.
- Motherboards.
- BIOS and UEFI.
- Operating systems.
- Applications.
- Processes.
- Threads.
- Files.
- Directories.
- Users.
- Permissions.
- Filesystems.
- Firmware.
- Virtualization.
- Services.
- System calls.
- Basic security terminology.
Explain the relationship between each concept.

## PATH 2: LINUX
Cover:

- Linux history and philosophy.
- Linux distributions.
- Kernel architecture.
- Shells.
- Filesystems.
- Permissions.
- Users and groups.
- Processes.
- Packages.
- Services.
- systemd.
- Environment variables.
- Logs.
- Networking.
- Storage.
- Bash.
- Shell scripts.
- SSH concepts.
- System administration.
- Security hardening.
Provide actual isolated Linux laboratories.

## PATH 3: WINDOWS
Cover:

- Windows architecture.
- Kernel.
- Processes.
- Services.
- Registry.
- NTFS.
- Users.
- Groups.
- Access control.
- PowerShell.
- Event Viewer.
- Windows Defender.
- Windows Firewall.
- Windows networking.
- Local policies.
- Security auditing.
- Windows authentication.
- Windows administration.
- Windows troubleshooting.
Provide safe Windows laboratory environments where system resources and licensing permit.

## PATH 4: NETWORKING
Cover:

- What networks are.
- LAN and WAN.
- Topologies.
- OSI model.
- TCP/IP model.
- Ethernet.
- MAC addresses.
- IP addressing.
- IPv4.
- IPv6.
- Subnetting.
- CIDR.
- ARP.
- DHCP.
- DNS.
- ICMP.
- TCP.
- UDP.
- Ports.
- Routing.
- Switching.
- NAT.
- VLANs.
- Firewalls.
- VPNs.
- HTTP.
- HTTPS.
- TLS.
- Proxies.
- Network troubleshooting.
- Packet analysis.
Include practical network diagrams and simulated packet-flow exercises.

Introduce Wireshark and packet analysis through locally supplied or generated example captures.

## PATH 5: SECURITY FOUNDATIONS
Cover:

- What cybersecurity means.
- Confidentiality.
- Integrity.
- Availability.
- Authentication.
- Authorization.
- Accounting.
- Identification.
- Least privilege.
- Defence in depth.
- Threats.
- Vulnerabilities.
- Risks.
- Exploits.
- Attack surfaces.
- Security controls.
- Security policies.
- Risk assessment.
- Threat modelling.
- Security architecture.
- Ethics and authorization.
Include practical case studies.

## PATH 6: CRYPTOGRAPHY
Cover:

- Encoding versus encryption.
- Hashing.
- Salting.
- Password storage.
- Symmetric encryption.
- Asymmetric encryption.
- Public and private keys.
- Digital signatures.
- Certificates.
- PKI.
- TLS.
- Key exchange.
- Cryptographic integrity.
- Common implementation mistakes.
- Cryptographic attack concepts.
Include practical Python exercises and controlled demonstrations.

## PATH 7: WEB TECHNOLOGIES
Before teaching web exploitation, explain how websites work.

Cover:

- HTML.
- CSS.
- JavaScript.
- Browser architecture.
- Client-server communication.
- HTTP requests.
- HTTP responses.
- Headers.
- Cookies.
- Sessions.
- Authentication.
- APIs.
- REST.
- JSON.
- Databases.
- SQL.
- Web servers.
- Reverse proxies.
- Same-origin policy.
- CORS.
Include a browser developer-tools laboratory.

## PATH 8: WEB APPLICATION SECURITY
Build original interactive laboratories covering:

- SQL injection.
- Cross-site scripting.
- Cross-site request forgery.
- Authentication weaknesses.
- Authorization weaknesses.
- Insecure direct object references.
- Broken access control.
- Path traversal.
- File upload weaknesses.
- Command injection.
- Server-side request forgery.
- XML external entity vulnerabilities.
- Insecure deserialization.
- Server-side template injection.
- JWT security.
- Session management.
- API security.
- GraphQL security.
- WebSocket security.
- Business logic vulnerabilities.
- Race conditions.
- Information disclosure.
Use an intentionally vulnerable local application.

OWASP Juice Shop is a suitable optional target:
[https://owasp.org/www-project-juice-shop/](https://owasp.org/www-project-juice-shop/)

PortSwigger Web Security Academy is a useful reference for organizing topics and progressive exercises:
[https://portswigger.net/web-security](https://portswigger.net/web-security)

Do not require external internet access to complete the locally provided exercises.

For every vulnerability, explain:

- The underlying technical cause.
- The vulnerable component.
- The security impact.
- How to identify it.
- How to reproduce it inside the supplied lab.
- How to interpret the evidence.
- How to remediate it.
- How to verify the remediation.

## PATH 9: RECONNAISSANCE AND SECURITY TESTING
Teach authorized assessment methodology.

Include:

- Scoping.
- Asset discovery.
- Passive reconnaissance.
- DNS investigation.
- Service identification.
- Port states.
- Network mapping.
- Vulnerability identification.
- Evidence gathering.
- Reporting.
- Verification.
Include controlled environments for:

- Nmap.
- Service inspection.
- HTTP inspection.
- DNS investigation.
- Packet analysis.
- Vulnerability assessment.
All targets must be explicitly supplied by the laboratory system.

Never allow challenge commands to silently substitute arbitrary external targets.

## PATH 10: BLUE TEAM AND SOC
Cover:

- Security operations centres.
- Security monitoring.
- Log collection.
- Log formats.
- Event correlation.
- Authentication investigations.
- Endpoint monitoring.
- Alert triage.
- Threat intelligence.
- Indicators of compromise.
- Detection engineering.
- Incident response.
- Threat hunting.
- Network monitoring.
- SIEM principles.
- MITRE ATT&CK.
Use MITRE ATT&CK as a reference taxonomy, explaining the difference between tactics and techniques.

[https://attack.mitre.org/](https://attack.mitre.org/)

Create original fictional investigation datasets.

Include investigation cases where learners must distinguish facts, assumptions and uncertain conclusions.

## PATH 11: DIGITAL FORENSICS
Cover:

- Evidence handling.
- Chain of custody.
- File metadata.
- Hashes.
- Disk images.
- Filesystem analysis.
- Deleted-file concepts.
- Timestamps.
- Memory forensics.
- Network forensics.
- Browser artifacts.
- Log timelines.
- Evidence preservation.
- Forensic reporting.
Supply safe sample evidence files.

## PATH 12: ACTIVE DIRECTORY
Cover:

- Windows domains.
- Domain controllers.
- Active Directory architecture.
- Users.
- Groups.
- Organizational units.
- Group Policy.
- Kerberos.
- LDAP.
- NTLM.
- DNS integration.
- Trust relationships.
- Service accounts.
- Delegation concepts.
- Authentication and authorization.
- Domain auditing.
- Security configuration.
- Attack detection.
- Remediation.
Create a multi-machine environment where possible:

- Domain controller.
- Windows client.
- Additional server.
- Linux workstation.
Provide a simulated AD learning mode for computers that cannot run the full environment.

Build advanced exercises around deliberately misconfigured training domains.

## PATH 13: PRIVILEGE ESCALATION
Separate Linux and Windows.

Linux:

- Users and groups.
- File permissions.
- SUID and SGID concepts.
- Capabilities.
- Services.
- Scheduled tasks.
- Environment configuration.
- Misconfigured applications.
- Container permission mistakes.
- Detection and remediation.
Windows:

- Security principals.
- Access tokens.
- Service permissions.
- Registry permissions.
- Scheduled tasks.
- Local groups.
- Misconfigured services.
- Security policies.
- Event monitoring.
- Remediation.
Use only intentionally misconfigured disposable lab machines.

Explain both offensive reasoning and defensive prevention.

## PATH 14: REVERSE ENGINEERING
Cover:

- Binary formats.
- Executables.
- Assembly fundamentals.
- CPU registers.
- Memory layout.
- Stack.
- Heap.
- Functions.
- Control flow.
- Debugging.
- Static analysis.
- Dynamic analysis.
- Disassembly.
- Decompilation.
- String analysis.
- File signatures.
- Software behaviour analysis.
Provide original toy binaries and puzzles.

Introduce tools such as Ghidra and GDB through optional locally installed tool integrations.

Malware-analysis exercises must use harmless educational samples and isolated environments.

## PATH 15: ADVANCED SECURITY
Include:

- Cloud security.
- Container security.
- Kubernetes security fundamentals.
- Secure software development.
- Threat modelling.
- Identity security.
- API security architecture.
- Application security testing.
- Wireless security concepts.
- IoT security.
- Security automation.
- Detection engineering.
- Vulnerability management.
- Governance and compliance.
- Risk management.
All content must be expandable through future modules.

# PART 7 — REALISTIC MULTI-MACHINE CYBER RANGE
Build a proper lab manager.

The learner must be able to select a scenario, start its required machines, connect to those machines, complete objectives and reset the environment.

## 7.1 Linux containers
Provide:

- Beginner Linux target.
- Web server.
- Database server.
- Internal workstation.
- Monitoring server.
- Vulnerable application server.
Use Docker or Podman.

## 7.2 Network isolation
The training network must not have unrestricted access to external systems.

Use dedicated internal networks.

Use local-only port publishing where required.

Compose networks with internal isolation can prevent containers from receiving external connectivity, provided they are not additionally attached to a non-isolated network.

Reference:
[https://docs.docker.com/compose/how-tos/networking/](https://docs.docker.com/compose/how-tos/networking/)

Apply:

- Non-root container users.
- Dropped Linux capabilities.
- No privileged containers.
- Read-only filesystems where practical.
- No unnecessary device access.
- Resource limits.
- Process limits.
- Seccomp restrictions.
- No access to host directories by default.
- No Docker socket inside target containers.
- Dedicated lab networks.
- Automatic cleanup.
- Session timeouts.
Prefer rootless execution where supported.

## 7.3 Disposable environments
Implement:

- Start.
- Stop.
- Pause where supported.
- Reset.
- Destroy.
- Recreate.
- Snapshot or restore where supported.
- Lab state inspection.
Persist learner data separately from disposable machine state.

## 7.4 Windows virtual machines
Implement a provider abstraction.

Potential providers:

- Hyper-V.
- QEMU.
- VirtualBox where available.
- Windows Sandbox for compatible disposable exercises.
Do not assume all providers work on every host operating system.

For example, Hyper-V is not available on Windows Home editions. Its availability and hardware requirements must be detected rather than assumed.

Reference:
[https://learn.microsoft.com/en-us/windows-server/virtualization/hyper-v/get-started/install-hyper-v](https://learn.microsoft.com/en-us/windows-server/virtualization/hyper-v/get-started/install-hyper-v)

Windows Sandbox requirements:
[https://learn.microsoft.com/en-us/windows/security/application-security/application-isolation/windows-sandbox/windows-sandbox-install/](https://learn.microsoft.com/en-us/windows/security/application-security/application-isolation/windows-sandbox/windows-sandbox-install/)

Do not bundle proprietary Windows operating-system images.

Provide instructions for the learner to supply a legally obtained installation ISO and applicable licence.

Implement a low-resource simulated Windows environment for learners without virtualization support.

## 7.5 Multi-machine challenges
Create scenarios such as:

SCENARIO A: SMALL OFFICE NETWORK

- Gateway.
- Web server.
- Database server.
- Workstation.
SCENARIO B: SECURITY INCIDENT

- Workstation with fictional suspicious activity.
- Authentication server.
- Log collection server.
- Analyst workstation.
SCENARIO C: WEB APPLICATION ASSESSMENT

- Web application.
- Database.
- API service.
- Reverse proxy.
- Monitoring service.
SCENARIO D: WINDOWS DOMAIN

- Domain controller.
- Windows workstation.
- Member server.
- Monitoring system.
SCENARIO E: LINUX ADMINISTRATION

- Application server.
- Database.
- Restricted user account.
- Administration workstation.
Every scenario must provide a network diagram and machine descriptions.

# PART 8 — WEB VULNERABILITY LABORATORY
Build a complete learning interface for each vulnerability.

The laboratory must allow learners to:

- Read the scenario.
- Understand the underlying concept.
- Inspect the application.
- Observe requests and responses.
- Examine relevant data.
- Perform the assigned exercise.
- Submit an answer or flag.
- Receive hints.
- Read a detailed solution.
- Reset the environment.
Build the application using deliberately vulnerable local targets.

The learner must be able to see the relationship between source code, HTTP traffic, database behavior and the resulting security issue.

Create both vulnerable and corrected code examples.

Provide comparison mode so learners can understand exactly how the fix changes behavior.

# PART 9 — EDUCATIONAL CONTENT ENGINE
This is one of the most important requirements.

CyberQuest must not become a large collection of brief definitions.

Implement a reusable structured lesson format.

Each concept should have:

1. Title.
2. Beginner-friendly introduction.
3. Prerequisite knowledge.
4. Formal definition.
5. Why the concept exists.
6. Problem it solves.
7. How it works internally.
8. Its components.
9. Relationships with other concepts.
10. Step-by-step examples.
11. Practical demonstrations.
12. Relevant tools.
13. Command explanations.
14. Parameter explanations.
15. Typical output.
16. Output interpretation.
17. Common errors.
18. Common misunderstandings.
19. Security relevance.
20. Defensive implications.
21. Advanced technical detail.
22. Practical exercises.
23. Assessment questions.
24. Further reading.

### Explanation depth requirement
For every command, explain:

- What the command is.
- What it does.
- Why it exists.
- How it works.
- Its syntax.
- Every argument.
- Every option.
- Expected output.
- Possible errors.
- Safe usage.
- Relevant real-world applications.
Do not simply write:

"`grep` searches text."

Explain the input file, matching process, pattern syntax, options, output, pipelines and realistic log-investigation examples.

Apply the same standard to all tools and technical subjects.

### Layered learning
Implement four presentation levels:

LEVEL 1 — SIMPLE EXPLANATION

For learners who have never encountered the concept.

LEVEL 2 — TECHNICAL EXPLANATION

Use correct terminology and introduce internal mechanisms.

LEVEL 3 — PROFESSIONAL APPLICATION

Show how the concept is used in actual technical and security work.

LEVEL 4 — ADVANCED ANALYSIS

Cover implementation details, limitations, edge cases and deeper technical considerations.

Learners must be able to switch between explanation levels.

Do not remove necessary technical terminology. Introduce it gradually and define it.

# PART 10 — INTERACTIVE LEARNING ENGINE
Implement:

- Lesson completion.
- Prerequisite checking.
- Knowledge checks.
- Multiple-choice questions.
- Written answers.
- Practical submissions.
- Command validation.
- Python test cases.
- Lab flags.
- Hints.
- Explanations.
- Progress tracking.
- Revision.
- Bookmarks.
- Notes.
- Search.
Give feedback immediately after the learner submits an answer.

When an answer is incorrect, explain the error and the correct reasoning.

Provide a retry option.

Support multiple valid answers in practical challenges.

Build a searchable glossary.

Make clicking a technical term open its explanation.

Create cross-references between lessons.

For example, a learner studying SQL injection should be able to open the lessons explaining SQL, databases, HTTP and input validation without losing their position in the current lesson.

# PART 11 — OFFLINE FUNCTIONALITY
This is a strict requirement.

CyberQuest must remain useful without internet access.

Implement:

- Bundled frontend assets.
- Local fonts.
- Local icons.
- Local documentation.
- Locally stored lessons.
- Locally stored datasets.
- Bundled Pyodide runtime.
- Locally stored editor libraries.
- Local search indexing.
- SQLite progress storage.
- Offline navigation.
- Import/export of challenge packs.
- Offline laboratory manifests.
- Local application logs.
Do not depend on remote CDNs.

Do not require remote authentication.

Do not require cloud APIs.

Do not introduce telemetry without explicit informed consent.

Provide an offline status indicator.

Distinguish between:

1. Fully offline features.
2. Features requiring an installed local runtime.
3. Features requiring separately imported machine images or tool packages.
A PWA service worker is not a substitute for the desktop backend.

# PART 12 — EXTENSIBLE PLUGIN AND CONTENT SYSTEM
CyberQuest must be expandable without rewriting its main application.

Design a module manifest system.

A module should describe:

- ID.
- Name.
- Category.
- Level.
- Description.
- Prerequisites.
- Lessons.
- Labs.
- Assessments.
- Assets.
- References.
- Estimated duration.
- Version.
Provide a documented schema.

Support importing additional educational modules.

Support creating custom challenges.

Allow future content contributors to add lessons without changing core application code.

Implement validation for imported content.

Do not execute imported scripts or binaries automatically.

Require explicit approval before importing executable lab components.

# PART 13 — USER INTERFACE
Create a professional cybersecurity training interface.

The visual language should be inspired by professional security training environments, with a modern dark theme and readable typography.

Do not sacrifice readability for decoration.

Required main sections:

- Dashboard.
- Learning paths.
- Courses.
- Lessons.
- Command laboratory.
- Python laboratory.
- Cyber range.
- Web security laboratory.
- Network laboratory.
- Blue team.
- Digital forensics.
- Active Directory.
- Reverse engineering.
- Assessments.
- Achievements.
- Notes.
- Glossary.
- Search.
- Downloads and imports.
- Settings.
- System requirements.
Dashboard should display:

- Learning progress.
- Active learning path.
- Recently opened lessons.
- Incomplete exercises.
- Available labs.
- Recent achievements.
- Suggested next lesson.
Provide responsive layouts.

Support keyboard navigation and accessible contrast.

# PART 14 — TESTING REQUIREMENTS
Do not consider implementation complete merely because the application starts.

Implement automated tests.

Frontend:

- Navigation tests.
- Lesson rendering tests.
- Progress persistence tests.
- Search tests.
- Offline behavior tests.
Backend:

- Authentication tests.
- Session tests.
- Lab lifecycle tests.
- Invalid request tests.
- Permission tests.
- Container cleanup tests.
Python:

- Execution tests.
- Timeout tests.
- Standard output tests.
- Error handling tests.
- Offline execution tests.
Cyber range:

- Isolation tests.
- Machine startup tests.
- Network boundary tests.
- Reset tests.
- Resource limit tests.
Desktop:

- Windows build.
- Linux build.
- Installer checks.
- Sidecar launch tests.
- Backend connectivity tests.
Run tests and record actual results.

Do not claim a test passed if it was not executed.

# PART 15 — COPILOT IMPLEMENTATION ORDER
Work in the following order.

Do not generate the entire application in one enormous uncontrolled code change.

Build working milestones.

## MILESTONE 1 — AUDIT AND REPAIR
Inspect the existing project.

Repair broken functionality.

Create implementation tracking documents.

Preserve existing lessons and challenges.

Verify basic offline behavior.

## MILESTONE 2 — FOUNDATION
Implement the content engine.

Implement structured lessons.

Implement glossary links.

Implement progress and assessment persistence.

Implement module importing.

## MILESTONE 3 — PYTHON
Implement Pyodide.

Bundle runtime assets locally.

Create the Python editor.

Implement the safe execution worker.

Implement native isolated Python execution.

Complete the initial Python curriculum.

## MILESTONE 4 — REAL TERMINAL
Introduce xterm.js.

Implement the PTY backend.

Integrate a container engine.

Create Bash training containers.

Implement terminal sessions and cleanup.

Retain the original simulated terminal as a teaching introduction.

## MILESTONE 5 — CYBER RANGE
Implement the lab manager.

Create Linux targets.

Create multi-machine networking scenarios.

Implement resettable sessions.

Implement local web application targets.

## MILESTONE 6 — WEB SECURITY
Build vulnerable applications and practical exercises.

Implement HTTP inspection.

Implement challenge validation.

Provide vulnerable/fixed source comparisons.

## MILESTONE 7 — BLUE TEAM
Build log investigations.

Add forensic exercises.

Add detection and incident-response scenarios.

Integrate MITRE ATT&CK references.

## MILESTONE 8 — WINDOWS AND ACTIVE DIRECTORY
Implement Windows environment discovery.

Implement virtual machine provider adapters.

Create simulated AD exercises.

Implement full virtualized AD exercises where supported.

## MILESTONE 9 — REVERSE ENGINEERING AND ADVANCED LABS
Create safe sample binaries.

Integrate optional local analysis tools.

Implement controlled Linux and Windows advanced exercises.

## MILESTONE 10 — DESKTOP PACKAGING
Implement Tauri.

Configure secure sidecar execution.

Build Windows and Linux installer workflows.

Create prerequisite detection.

Provide installation and troubleshooting guides.

## MILESTONE 11 — FINAL VERIFICATION
Execute automated tests.

Fix defects.

Test offline behavior.

Verify lab isolation.

Test database persistence.

Document every unfinished feature and its reason.

# PART 16 — MACHINE SETUP AND USER EXPERIENCE
The learner may have limited technical knowledge.

Therefore, setup must not assume that the learner knows how to configure Docker, Python, Rust, Tauri, virtualization or environment variables.

Create a first-run setup wizard.

It must detect:

- Operating system.
- CPU architecture.
- Available memory.
- Disk space.
- Python installation.
- Docker availability.
- Podman availability.
- Virtualization support.
- Available hypervisors.
- Required permissions.
Display missing requirements in ordinary language.

Example:

"Your computer does not currently have a compatible container runtime. Some practical laboratories require one. CyberQuest can continue teaching theoretical lessons and simulated exercises while you configure the runtime."

Provide guided setup instructions.

Do not silently install software requiring administrator access.

Ask for approval before system modifications.

Never disable security protections to make a laboratory run.

Generate a diagnostic report that the learner can export.

# PART 17 — DOCUMENTATION COPILOT MUST PRODUCE
Create the following documentation:

README.md

Complete project overview and usage.

ARCHITECTURE.md

Technical architecture and component relationships.

INSTALLATION_WINDOWS.md

Windows installation instructions.

INSTALLATION_LINUX.md

Linux installation instructions.

OFFLINE_SETUP.md

Offline deployment and content import.

DOCKER_SETUP.md

Docker and Podman requirements.

VIRTUALIZATION_SETUP.md

Hypervisor requirements and virtual machine setup.

PYTHON_LAB.md

Python runtime explanation and troubleshooting.

TERMINAL_ARCHITECTURE.md

How the terminal backend works.

LAB_SECURITY.md

Security boundaries and isolation model.

CONTENT_AUTHORING.md

How to create new courses and challenges.

TROUBLESHOOTING.md

Common issues and solutions.

IMPLEMENTATION_STATUS.md

Completed, partially implemented and unimplemented features.

# PART 18 — STRICT DEVELOPMENT RULES

1. Do not stop after creating placeholder interfaces.
2. Do not use fake execution responses where actual execution is required.
3. Do not label a simulated feature as a real environment.
4. Do not replace original functionality without a reason.
5. Do not introduce external dependencies that break offline operation.
6. Do not use arbitrary shell execution on the host as the default terminal.
7. Do not expose the container engine to the frontend.
8. Do not run training targets on publicly accessible interfaces.
9. Do not distribute proprietary operating-system images.
10. Do not bundle dangerous executable samples.
11. Do not claim completion without tests.
12. Do not leave important buttons inert.
13. Do not use hardcoded completion states.
14. Do not treat a short definition as a complete lesson.
15. Do not allow an advanced topic to assume knowledge that has not been taught.
16. Do not sacrifice educational depth to achieve a large lesson count.
When you cannot complete something because the laptop lacks a dependency or supported hardware:

- Write the code for the integration where possible.
- Add prerequisite detection.
- Add the relevant configuration.
- Create a setup script where safe.
- Write exact installation instructions.
- Provide a verification command.
- Document the remaining limitation.
Use platform-specific installation instructions.

Never assume every Windows computer supports Hyper-V.

Never assume that Docker, virtualization or internet access is already available.

# PART 19 — DEFINITION OF COMPLETION
CyberQuest is not complete merely because all the menu entries exist.

The project must satisfy these practical criteria:

- A complete beginner can start at the first lesson.
- Each lesson explains concepts in enough detail to understand them.
- The learner can follow prerequisites in order.
- The learner can run genuine Bash commands inside an isolated environment.
- The learner can execute Python code.
- The learner can complete command challenges.
- The learner can investigate supplied security datasets.
- The learner can start and reset available cyber range environments.
- The learner can access local vulnerable web applications.
- The learner can complete structured security investigations.
- The learner can save progress and personal notes.
- The learner can use the application offline.
- Additional modules can be imported.
- The desktop application can be built for supported platforms.
- Missing system dependencies are detected and explained.
- All laboratory boundaries are documented and tested.
The complete system must be understandable, maintainable, secure, testable and extensible.

# FINAL INSTRUCTION
Start by auditing the actual project in the current VS Code workspace.

Then implement the milestones in order.

Do not simply respond with another plan or tell me what files you intend to create.

Create and edit the actual files.

Run the available tests.

Resolve errors.

Preserve the existing application.

When administrator permissions, local hardware, operating-system features, downloads or user-provided installation media are required, stop at that exact boundary, explain why, and provide the exact action required from the user.

Continue implementing all independent components rather than abandoning the entire project because one optional dependency is unavailable.

At every milestone, update IMPLEMENTATION_STATUS.md.

The final objective is a genuinely usable offline cybersecurity academy with real practical learning environments, not a demonstration website.