# CyberQuest research notes and product roadmap

This document separates the design patterns observed in public documentation from CyberQuest's own implementation choices. It is a roadmap, not a claim that every feature below already exists.

Implementation update — 22 December 2026: CyberQuest now bundles the Pyodide 0.29.3 core runtime (about 12.6 MB unpacked) and runs it in a stoppable offline Web Worker. This is the core standard-library runtime, not the much larger full set of optional package wheels; no third-party package installer or CDN is enabled.

## Product principles

1. **Teach before testing.** Introduce the mental model, vocabulary, command syntax, limitations, and defensive context before the assessment.
2. **Progress from guided to exploratory.** Start with explicit instructions and hints, then reduce scaffolding as learners become competent.
3. **Make evidence visible.** Every practical lab should provide sample data, expected scope, objectives, checkpoints, hints, and a report-writing step.
4. **Explain output, not just commands.** Learners should interpret why a result appeared, what it supports, and what it does not prove.
5. **Offline by construction.** Bundle application code, lessons, datasets, images, Python runtime, lab images, and documentation. Avoid runtime CDNs and remote APIs.
6. **Safe execution boundaries.** A simulated shell must be labelled as simulated. Real execution belongs in disposable, isolated environments, not in the main browser process.

## Research observations

### HTB Academy and HTB Labs

Public HTB material describes a distinction between guided Academy modules and more exploratory practical labs. Academy modules are organized into sections and can include theory, examples, interactive exercises, and assessment questions. Paths group modules into a recommended sequence for a role or skill. The main Labs experience includes machines, challenges, defensive investigations, and larger multi-host environments.

CyberQuest should borrow these general instructional patterns:
- Paths → modules → lessons → checkpoints
- Guided practice → independent skills assessment
- Difficulty progression and clear prerequisites
- Both offensive and defensive practice
- Evidence-based reporting as a final learning outcome

CyberQuest must create original lesson text, fictional targets, datasets, flags, and exercises rather than reproducing HTB proprietary content.

### Command-line challenge pedagogy

Command-line challenge sites use small, well-defined tasks to build fluency with shell tools. CyberQuest's first command track follows the same educational idea using original tasks and fictional files:
- Find current location
- List and inspect files
- Search logs
- Find files by name
- Count and sort records
- Combine commands through pipelines
- Save a generated report

The current implementation is a deliberately constrained JavaScript virtual shell. It is suitable for learning command concepts but does not implement all Bash syntax, process semantics, permissions, job control, or operating-system behavior.

### Python in an offline browser

Pyodide makes it possible to run Python compiled to WebAssembly in a browser. For a truly offline distribution, the pinned runtime and any packages must be included in the app bundle and served locally. The full distribution can be large; Pyodide's deployment documentation describes a full bundle of over 200 MB. A small native Python sidecar in a desktop wrapper may be a better option when the app needs normal filesystem access to a dedicated lab workspace.

### Terminal UI vs shell backend

xterm.js is a terminal front-end component. It renders terminal interaction but is not Bash and does not itself start a process. A real terminal needs a backend such as a pseudo-terminal connected to a shell process. In a cybersecurity training desktop app, that backend should run inside a per-lab isolated container or microVM rather than directly on the host.

### Deliberately vulnerable web applications

OWASP Juice Shop is a deliberately insecure training application covering many common web application security weaknesses. It is a strong optional lab target for a later offline package. It should run in a local isolated container with loopback-only binding, no public exposure, and resettable state.

## Proposed academy curriculum

### Foundation path — essential for everyone
1. Computer systems, processes, memory, files, users, and permissions
2. Linux filesystem, shell, users, groups, services, and logs
3. Windows fundamentals, PowerShell, registry, services, and event logs
4. Networking: Ethernet, ARP, IPv4/IPv6, subnetting, routing, TCP, UDP, DNS
5. Web foundations: URLs, HTTP, TLS, cookies, sessions, APIs
6. Python fundamentals: data types, conditions, loops, functions, modules, exceptions
7. Git, documentation, note-taking, and reproducible workflows
8. Security principles: CIA, least privilege, threat modeling, defense in depth

### Command-line and scripting path
1. Navigation and path semantics
2. File inspection and safe editing
3. Search, regular expressions, and text processing
4. Pipes, standard input/output/error, redirection
5. Permissions, ownership, and process inspection
6. Bash scripting, quoting, variables, loops, functions, exit codes
7. Python for parsing logs, CSV, JSON, timestamps, and network data
8. Automation projects with tests, error handling, and reports

### Network security path
1. Network discovery concepts and written scope
2. TCP connection lifecycle and port-state interpretation
3. DNS records, caching, recursion, and common failure modes
4. Packet capture concepts and Wireshark workflows
5. Network segmentation, firewalls, ACLs, NAT, VPNs
6. Service inventory and configuration review
7. Network monitoring and detection engineering

### Web and application security path
1. HTTP request/response anatomy
2. Authentication, authorization, and session management
3. Input validation and output encoding
4. SQL injection concepts and parameterized-query defense
5. Cross-site scripting concepts and context-aware output handling
6. CSRF, CORS, security headers, and browser trust boundaries
7. File upload and path traversal risks
8. API authorization and object-level access control
9. Secure code review and remediation reports

All vulnerability exercises should use intentionally vulnerable local targets or fixed synthetic scenarios. Each lesson should emphasize root cause, impact, verification, and remediation.

### Blue-team and SOC path
1. Log sources, event schemas, timestamps, and normalization
2. Authentication triage and account abuse signals
3. Endpoint telemetry and process lineage
4. Alert triage, false positives, and confidence
5. SIEM searches and basic detection logic
6. Incident lifecycle: preparation, identification, containment, eradication, recovery, lessons learned
7. Threat intelligence and indicator validation
8. Detection engineering and rule testing
9. Incident reports and executive communication

### Digital forensics path
1. Evidence handling and chain of custody
2. Hashing and integrity verification
3. File metadata and timestamps
4. Filesystem artifacts and deleted-file concepts
5. Browser, system, and authentication artifacts
6. Timeline construction and correlation
7. Memory forensics concepts
8. Forensic reporting and limitations

### Cryptography path
1. Encoding vs encryption vs hashing
2. Symmetric and asymmetric cryptography
3. Key exchange, certificates, and PKI
4. TLS handshake concepts
5. Password hashing, salts, and work factors
6. Digital signatures and integrity
7. Common implementation mistakes

### Cloud and identity path
1. Identity and access management
2. Roles, policies, tokens, and service identities
3. Cloud network boundaries and storage permissions
4. Secrets management and key rotation
5. Audit logs and cloud incident triage
6. Shared responsibility and configuration review

## Lab design template

Every new lab should include:
- **Scenario:** a realistic but fictional context
- **Authorization and scope:** exact lab assets and permitted actions
- **Prerequisites:** lessons and tools required
- **Learning objectives:** observable skills
- **Environment:** versioned local image or deterministic simulator
- **Tasks:** ordered steps with a guided mode and a no-hints assessment mode
- **Evidence:** files, outputs, screenshots, or logs to preserve
- **Checkpoints:** objective validation rather than only self-report
- **Hints:** graduated hints, from conceptual to specific
- **Debrief:** root cause, alternative interpretations, limitations, remediation
- **Report:** a short finding or investigation summary
- **Reset:** return to a known clean state

## Desktop architecture proposal

### Layer 1 — local academy UI
Static HTML/CSS/JavaScript bundled into the desktop application. The UI should work without network access and should not load external fonts, scripts, or APIs.

### Layer 2 — local content and progress
SQLite database for progress, notes, challenge attempts, and lab state. Content packs should be versioned and integrity-checked. Provide encrypted backup/export only if the user chooses it.

### Layer 3 — execution services
- Python: a bundled interpreter or pinned local Pyodide build.
- Terminal: xterm.js frontend connected to a per-lab PTY backend.
- Labs: rootless Podman/Docker or microVM images, preloaded for offline use.
- Web targets: loopback-only services, ephemeral storage, reset controls.
- Networking: disabled by default; any lab-specific network should be an isolated virtual network with no route to the user's LAN or internet.

### Layer 4 — security controls
- Never pass arbitrary terminal input to a host shell.
- Run lab processes as non-root.
- Apply CPU, memory, process-count, disk, and wall-clock limits.
- Use disposable filesystems and snapshot reset.
- Deny outbound networking by default.
- Bind training web applications to loopback only.
- Keep personal documents outside the lab workspace.
- Clearly label simulated output versus real process output.
- Log lab actions locally for learner review, not remote telemetry.

## Release stages

### Stage A — current browser release
Existing course, missions, field guide, fictional network range, local Python scripts, and new command-line simulator.

### Stage B — deep content and assessment
Expand each course module into multi-section lessons with diagrams, command walkthroughs, knowledge checks, scenario tasks, and final skills assessments. Add prerequisite mapping and spaced review.

### Stage C — desktop packaging
Create Tauri desktop shell, offline asset bundle, local database, import/export, update process, and platform-specific builds.

### Stage D — real local execution
Bundle Python and an isolated shell backend. Add safe, disposable lab environments with explicit reset and resource limits.

### Stage E — realistic offline ranges
Add original vulnerable web apps, Windows/Linux practice targets, packet captures, SOC investigations, and multi-host scenarios. Each lab ships with a clear manifest, checksum, reset procedure, and scope.

### Stage F — quality and accessibility
Test keyboard navigation, screen readers, color contrast, low-resolution displays, offline startup, interrupted sessions, progress recovery, and safe reset behavior.
