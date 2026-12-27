# CyberQuest — Offline Cybersecurity Academy v6

**New learner or setting up on another computer? Start with the [`LEARNER_HANDBOOK.md`](./LEARNER_HANDBOOK.md).** It combines first-run setup, the chronological learning path, system-readiness checks, offline use, lab instructions and troubleshooting. The app's **Guides & documents** section provides a searchable reader for the remaining project Markdown guides.

**Continuing development with Copilot? Read [`COPILOT_SETUP_REQUIRED.md`](./COPILOT_SETUP_REQUIRED.md)** for the remaining work, what requires your laptop and a ready-to-use Copilot Agent instruction.

CyberQuest is an offline-first cybersecurity learning application. This package preserves the original browser academy and expands it with beginner-first learning paths, layered explanations, a large command-practice catalogue, a searchable glossary, local Python exercises, and a safe content-pack format.

It is designed for a learner starting with no computer or cybersecurity background. The learning journey is deliberately organized in stages: shared computer and security foundations first, a guided career choice second, then a focused specialist workspace containing only the selected route's specialist modules, tools, practice projects and resources. A learner can switch career directions later without losing shared learning progress.

## v6 Expert Track and hands-on labs

This release integrates the Expert Track into the application and expands the offline career materials. It preserves the existing v5 courses, command challenges, Python worker, local guides and Linux sidecar.

- **20 Expert modules across five levels**, with career mapping for all eight installed careers. Each module includes simple, technical, professional and advanced explanations, a workflow, lab topology/reset/boundary, evidence checklist, pass criteria and a reasoning-based knowledge check. Open **Expert Track** in the app navigation.
- **Eight expanded offline career handbooks** in `career-resource-packs/`: SOC, penetration testing, DFIR, application security, cloud security, GRC, security engineering and vulnerability management. Each includes a progression sequence, practical assignments, portfolio evidence and competency guidance.
- **Local web security workshop** in `labs/web-security-lab/`. It contains synthetic data and vulnerable/fixed comparisons for read-only SQL injection, object-level access checks, reflected HTML context and debug disclosure. The protected profile route now uses a server-issued, expiring HttpOnly session and ignores any actor in the URL; the intentionally vulnerable route remains available for comparison. The local demo accounts are disclosed and must not be reused. Its reflection preview is sandboxed with scripts/network disabled. The standalone server binds only to `127.0.0.1`; the Compose target is published on loopback.
- **Two fixed three-container Compose ranges**: Office Network (`127.0.0.1:8088`) and Blue-team Incident (`127.0.0.1:8090`). Each has an internal-only network, non-root services, fixed training data and a shared Debian analyst workstation with real Bash, GNU utilities, Nmap, TShark and Python. The local sidecar accepts only the two reviewed lab IDs and start/stop/reset/status operations; it does not provide arbitrary Docker access.
- **Offline cache updated** for Expert Track content, all career packs, lab source and range manifests. A service-worker update reloads newly controlled pages; if an older v5 page remains open, the launcher prints a progress-preserving refresh-page link.
- **Professional real-world practice:** the genuine Bash PTY is seeded with IR-2026-014 evidence and helper scripts. The analyst workstation is available through an in-app xterm.js terminal selector for both fixed Compose ranges. The shared Debian workstation image is pinned to a linux/amd64 digest and dated APT snapshot, with a build manifest recording exact package versions. A real Windows Server/Active Directory VM lab is included under `labs/windows-ad/`; it uses learner-supplied Windows media and manual libvirt provisioning on Ubuntu. New guides, scripts and lab assets are included in the v21-r34 offline cache.

**Latest development-host acceptance (25 December 2026):** the rootless Podman path built both pinned analyst images and started both fixed ranges through CyberQuest. Live inspection confirmed loopback-only target/dashboard publication, internal networks, UID/GID 65532, zero effective analyst capabilities, no-new-privileges, read-only roots, no host bind mounts, and effective PID/CPU/memory limits. The Office PTY passed resize, Ctrl+C and Stop/Reset/Destroy checks; the Blue-team terminal returned the expected synthetic triage results. The current browser matrix passed 57/57 tests across Chromium, Firefox and WebKit. These results do not claim Docker Engine access, a clean-recipient installation, a real Windows/AD guest, or manual screen-reader testing. The AD helper still requires the learner's licensed media and a configured Ubuntu KVM/libvirt host; it is not an in-app VM provider. See [`IMPLEMENTATION_STATUS.md`](./IMPLEMENTATION_STATUS.md) for precise evidence and remaining boundaries.

## What is included

### Guided academy

- 26 learning modules and learning paths, arranged as 12 shared foundation checkpoints plus specialist modules.
- 101 lesson records and 93 searchable glossary entries.
- Four explanation levels: simple, technical, professional and advanced.
- Topic coverage, worked examples, practice prompts, projects, references, per-lesson study markers and inline glossary definitions that open without leaving the current lesson.
- A prerequisite-ordered Study plan using **Path → Module → Lesson → Topic practice → Checkpoint → Lab readiness**. It displays all 12 shared foundation modules in order, with lesson counts, time estimates, reasons for studying each topic and passed/next/locked states.
- Lessons open one at a time in chronological order. Each lesson has a readiness checklist: explain the idea, follow the example and attempt the exercise. The next lesson stays locked until the learner marks the current lesson complete; previous completed lessons remain available for review.
- After the final lesson, the module practice appears. The checkpoint stays locked until the learner confirms the practice is complete; passing the checkpoint unlocks the next module. Where a related lab exists, a lab-readiness panel then explains the required knowledge, scope and host environment before providing its entry point.
- The Linux Command Gym sits beside the Linux foundation modules. Its 122 short command drills are grouped in a beginner-to-challenge progression and are part of the Linux study routine, not a final-stage extra. Each option used by a drill is explained beside that task; recognised options in lesson prose, worked examples and real Bash workflows also receive contextual explanations.
- A five-step first-run Setup wizard that verifies local offline assets, guides optional sidecar/container checks and clearly identifies Windows VM and desktop-sidecar limits. It does not install dependencies or alter system settings.
- Progress and notes stored locally in the browser.
- A searchable in-app document library that reads the supplied Markdown guides and works offline from the service-worker cache.

The expanded paths cover computer systems, Linux, Windows, networking, security foundations, cryptography, web foundations, web application security, authorized assessment, blue-team/SOC, digital forensics, Active Directory, privilege escalation, reverse engineering and advanced security. The Python pathway builds toward security automation and small portfolio projects.

### Optional Linux desktop package

The Tauri 2 Linux shell stages the service-worker offline allow-list and bundles the sidecar, both Compose ranges, the shared analyst Docker build context, professional evidence/scripts, web workshop and Windows/AD lab resources. Build an amd64 Debian installer with `npm run tauri:build -- --bundles deb`; the expected path is `src-tauri/target/release/bundle/deb/CyberQuest_6.0.0_amd64.deb`. The package declares Python 3, Bubblewrap, GTK 3 and WebKitGTK 4.1 dependencies. The current package build and extracted-root launch are development-host checks only, not a clean-recipient install. Confirm the exact build and launch evidence in [`IMPLEMENTATION_STATUS.md`](./IMPLEMENTATION_STATUS.md). Docker/Podman is optional; the user's account must already have permission to access its local engine. The sidecar is not a Windows provider.

An unsigned Windows MSI build workflow is at `.github/workflows/build-windows-installer.yml`; it excludes Linux-only sidecar resources. It has not been run, and Windows does not gain isolated Bash, native Python, container ranges or Active Directory VMs from that UI package.

This is a substantial beginner-first foundation, not a claim that every specialist topic in the full specification has already been authored to textbook depth. The implementation handoff explains how Copilot should continue filling those gaps.

### Linux command practice — start with short challenges

New learners can start directly from **Linux command practice** in the sidebar or the home page. The 122 short challenges are grouped in progression order, from navigation and reading files through searching, counting, pipelines and report writing. The virtual practice opens automatically, saves solved challenges locally, and shows hints, command explanations and a worked solution. Options such as `-n`, `-i`, `-l`, `-d` and `-f` are explained beside the challenge that uses them. Less obvious options are distinguished explicitly: for example, Nmap `-Pn` skips host discovery, while `-n` skips DNS resolution.

Every command is introduced by a short task with hints, a solution and an explanation of the options used. The option reference also explains flags in the real Bash workflows and worked Linux lesson scripts (including attached and combined options such as `-n`, `-nE`, `-tulpn`, `-maxdepth`, `-F` and `-f`). Script-specific arguments are labelled separately from shell flags. The virtual environment uses a JavaScript in-memory filesystem and a limited subset of command behavior. It is not Bash and does not execute GNU tools; treat it as a safe syntax and recall exercise, not proof of Linux command competence. When ready, continue to the optional genuine Linux modes on the same page:

1. **Real isolated Linux Bash PTY:** xterm.js connects to a genuine Bash process launched by the Python sidecar through Bubblewrap. It uses real Bash parsing and the commands available in the isolated runtime. The workspace is disposable and now contains the professional synthetic IR-2026-014 evidence and the shell/Python analysis scripts. The sidecar creates a small synthetic /etc identity database for whoami, id, getent and hostname; it does not mount the laptop's real /etc, home directory or network.
2. **Real analyst workstation container:** for Nmap, TShark, jq and the complete investigation toolset, start the desired range from **Labs & practice → Local container lab manager**, then choose **Office Network analyst workstation** or **Blue-team Incident analyst workstation** in the Command Laboratory **Terminal environment** selector. Press **Connect & create session**. xterm.js connects to Bash inside the selected fixed analyst service; no separate host terminal is required for the usual workflow.

The Docker/Podman command-line fallback, when needed for troubleshooting, is:

~~~bash
docker compose -f labs/ranges/office-network/compose.yaml exec analyst bash
~~~

With rootless Podman:

~~~bash
podman compose -f labs/ranges/office-network/compose.yaml exec analyst bash
~~~

The analyst container is a Debian-based real Linux environment with Bash, GNU core utilities, grep, GNU Awk, sed, findutils, jq, procps, iproute2, DNS tools, curl, Nmap, TShark, tcpdump, file, Python 3, lsof, strace and binutils. It runs non-root, with dropped capabilities, a read-only root filesystem, bounded temporary storage, no host mounts, no container socket, and access only to the internal training network. The in-app terminal can select either packaged analyst service. It accepts only those fixed range IDs and uses the local Compose CLI from the sidecar; the browser receives no engine socket or arbitrary container selector.

The supplied **IR-2026-014** case contains synthetic OpenSSH authentication, Nginx access, application JSONL, DNS and asset-inventory evidence plus a nine-frame Ethernet PCAP. The actual Bash/Awk/hash/correlation scripts preserve originals and create derived reports. TShark reads the saved PCAP with -r; it does not capture live traffic. Nmap uses fixed internal service aliases and TCP connect scans only. All addresses are RFC 5737 documentation ranges and are not real targets.

Read labs/PROFESSIONAL_REAL_WORLD_LABS.md for command-by-command explanation, algorithms, evidence handling and reporting. Read HOST_OS_GUIDE.md for the Ubuntu/Kali decision and local runtime setup.

### Python practice

Six genuine Python 3 scripts use only the standard library and fictional sample data. They cover reading and writing files, CSV summaries, JSON inventory, authentication-log triage, IOC frequency and SHA-256 evidence hashing. Corrected counting and report-formatting defects are covered by automated tests.

`labs/python/EXPLANATIONS.md` explains each exercise step by step. `labs/python/README.md` gives run instructions and expected results. Reference solutions are in `labs/python/solutions/`.

The six scripts can be run directly with local Python. The supplied sidecar also contains an optional isolated native Python runner: on supported Linux hosts it is enabled only after Bubblewrap capability checks. It has no network, uses a private temporary workspace and applies resource limits. It uses standard-library Python only.
The course editor also has a separately labelled Pyodide 0.29.3 runner. Its runtime and sample files are bundled locally for offline use, and each run executes in a terminable Web Worker with a virtual filesystem, standard input/output, output and time limits. It does not expose JavaScript globals to learner code. This browser worker is not an OS-level security boundary and must not be used to run untrusted code.

### Cyber range and missions

The original mission board and deterministic fictional cyber-range simulator are preserved. The simulator teaches the workflow and reasoning with supplied fictional evidence. It does not launch Nmap, open sockets or scan a real network. Two fixed three-container internal-only ranges are included under `labs/ranges/`: the vulnerable Office Network training target and the synthetic Blue-team Incident dashboard. Runtime launch requires a local Docker/Podman Compose engine. A separate real Windows Server/Active Directory VM lab is supplied under `labs/windows-ad/`; it is provisioned manually with Ubuntu KVM/libvirt and learner-supplied Windows media, not by the browser or sidecar.

### Shared foundations and career paths

The academy is organized as 12 common foundation checkpoints, followed by a learner's choice of eight specialist career routes: SOC / Security Operations, Penetration Testing, Digital Forensics and Incident Response, Application Security, Cloud Security, Governance/Risk/Compliance, Security Engineering and Vulnerability Management. Each route includes typical responsibilities, skills, tool explanations, five practical stages, portfolio projects, curated resources and an expanded offline career handbook with role-specific labs and assessment guidance. The specialist workspace reuses shared foundation modules rather than duplicating them. See [`CAREER_PATHS_AND_RESOURCES.md`](./CAREER_PATHS_AND_RESOURCES.md).

### Extensible content packs

Course packs use version 1 of a documented JSON schema in `docs/module-pack.schema.json`. The browser validates module structure, lesson text, answer indexes, prerequisites, dependency cycles, duplicate IDs and size limits. Pack imports contain educational data only; scripts, binaries and install commands are rejected and never executed. New packs are stored in browser localStorage, so export important packs and keep a separate backup.

## Start CyberQuest

Extract the ZIP archive first. Do not run the application from inside the ZIP preview.

### Windows

1. Open the extracted `CyberQuest` folder in File Explorer.
2. Click the folder address bar, type `powershell`, and press Enter. A PowerShell window opens at that folder.
3. Run:

   ```powershell
   py launch_cyberquest.py
   ```

4. The launcher opens `http://127.0.0.1:8000` in a current browser.
5. Leave the PowerShell window running while using the local server. Press `Ctrl+C` there to stop it.

If `py` is not recognized, install Python 3 from its official distribution. For alternate ports and full instructions, see `LEARNER_HANDBOOK.md`.

### Linux

1. Open the extracted project folder in the file manager.
2. Choose “Open in Terminal” from the folder context menu, if available.
3. Run:

   ```bash
   python3 launch_cyberquest.py
   ```

4. The launcher opens `http://127.0.0.1:8000` in a current browser and starts the optional Linux sidecar.
5. Press `Ctrl+C` in the terminal to stop both local services.

A local HTTP origin is recommended because service workers do not normally register from a `file://` page. After the first successful load and service-worker installation, the browser can serve the cached application while offline. The offline cache must still be verified on the target browser and computer; see the offline section in `LEARNER_HANDBOOK.md`.

## Run the Python exercises

Python exercises are separate from the browser application. Open a terminal in the `labs/python` directory and check the interpreter:

```bash
python3 --version
python3 lab01_read_write.py
python3 lab02_csv_summary.py
python3 lab03_json_inventory.py
python3 lab04_auth_triage.py
python3 lab05_ioc_frequency.py
python3 lab06_evidence_hash.py
```

On Windows, use `py` in place of `python3`, for example `py lab01_read_write.py`. Keep each script beside its corresponding sample file. Generated reports go into `labs/python/lab_output/`.

## Run the developer tests

The test suite requires Node.js and Python 3. From the project root:

```bash
npm run check:js
npm test
```

These commands verify JavaScript syntax, curriculum/prerequisite structure, career/module/resource mappings, command challenge metadata, virtual command-lab controls, content-pack validation, offline cache paths, sidecar behavior and the six Python exercises. They do not replace browser end-to-end tests or tests of the laptop-dependent desktop/runtime components.

## Career organization

The eight specialist routes are SOC / Security Operations, Penetration Testing, Digital Forensics & Incident Response, Application Security, Cloud Security, Governance/Risk/Compliance, Security Engineering and Vulnerability Management. Each has six curated resource links, five staged practical activities with evidence outputs, five portfolio projects, a list of specialist modules and plain-language guides to its tools. The shared foundation modules are reused rather than copied into every career. See [`CAREER_PATHS_AND_RESOURCES.md`](./CAREER_PATHS_AND_RESOURCES.md).

## Architecture and security boundaries

The current package remains a static offline-capable browser application/PWA, with a separate standard-library Python sidecar. It now includes:

- A local authenticated sidecar that binds to loopback only, creates a per-launch token, stores progress in SQLite and exposes narrow progress/lab APIs.
- A real Bash process connected through a POSIX PTY and launched inside Bubblewrap namespaces on supported Linux hosts.
- An optional isolated native Python runner, also capability-gated by Bubblewrap.
- A bundled Pyodide WebAssembly runner for browser-only/offline Python practice; it is separate from the Bubblewrap runner and does not access host files.
- Browser-local progress and notes, plus the sidecar's SQLite storage and backup/restore facilities.

It does **not** include an in-app Windows/Active Directory hypervisor provider, a verified Windows MSI, an automatic privileged system-requirements installer, or a full multi-scenario Hack The Box-style range. A real Windows/AD VM lab is supplied separately as a manual Ubuntu/libvirt workflow using learner-supplied media. The five-step Setup wizard verifies local offline assets and guides optional sidecar/container checks without installing software or changing system settings. Two fixed three-container Docker/Podman training ranges and a loopback-only standalone web workshop are included. Both ranges were live-tested with rootless Podman on the current Linux host. Docker builds and internal service traffic passed, but neither published loopback port worked and the Blue-team health check remained starting; Docker runtime acceptance is therefore incomplete. The genuine Bash interface is Linux/Bubblewrap dependent. Read `IMPLEMENTATION_STATUS.md` for exact test boundaries.

The xterm.js browser assets are pinned in `package.json`/`package-lock.json`, vendored under `vendor/xterm/` for offline use, and distributed with their MIT licence notices.
The Pyodide 0.29.3 worker runtime is also pinned, vendored under `vendor/pyodide/`, cached by the service worker and distributed with its MPL-2.0 licence.

Do not bypass the Bubblewrap capability check, expose a container socket to the browser, or replace the sandbox with unrestricted host-shell execution. See `LAB_SECURITY.md` and `LEARNER_HANDBOOK.md`.

## Important project documents

See [`DOCUMENTATION_INDEX.md`](./DOCUMENTATION_INDEX.md) for the complete guide to every Markdown file in this package. In particular:

- `IMPLEMENTATION_STATUS.md` — completed, partial and pending features.
- `ARCHITECTURE.md` — current architecture and intended target architecture.
- `COPILOT_FULL_SPECIFICATION.md` — the complete user-pasted implementation directive, included verbatim.
- `COPILOT_NEXT_STEPS.md` — detailed instructions for Copilot to continue in the actual VS Code/laptop workspace.
- `CyberQuest_Copilot_Handoff.md` and `CyberQuest_Implementation_Status.md` — exact-filename convenience copies of the two documents supplied separately; the canonical in-project versions are the files above.
- `COPILOT_IMPLEMENTATION_LOG.md` — changes and test evidence from this package.
- `LEARNER_HANDBOOK.md` — learner setup, ordered study, readiness, offline use, labs and troubleshooting.
- `CAREER_PATHS_AND_RESOURCES.md` — common foundation order, career comparison, tool-use workflow and resource guidance.
- `DOCKER_SETUP.md`, `VIRTUALIZATION_SETUP.md` and `TERMINAL_ARCHITECTURE.md` — detailed optional runtime design and setup notes.
- `LAB_SECURITY.md` — mandatory execution-isolation boundaries.
- `CONTENT_AUTHORING.md` — how to author and validate new course packs.

## Scope and responsible use

All supplied network and incident data is fictional. Only assess systems you own or have explicit permission to test, and follow a written scope. Completing lessons or checkpoints does not itself confer professional certification or authorize real-world testing.


## Professional practice and career portfolio

CyberQuest includes a genuine Linux analyst workstation, synthetic SOC/DFIR cases, network and web-security exercises, offline analysis scripts, and a professional toolkit that distinguishes bundled tools from optional enterprise platforms. Start with [the toolkit](./PROFESSIONAL_TOOLKIT.md), then follow [the professional workflows](./labs/professional-workflows/README.md) and build sanitized work samples using [the portfolio guide](./PROFESSIONAL_PORTFOLIO_GUIDE.md). These are training resources, not a job guarantee or a substitute for authorized production experience.
