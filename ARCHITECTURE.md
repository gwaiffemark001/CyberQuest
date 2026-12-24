# CyberQuest v5 architecture

## Application layers

```text
index.html
  ├── styles.css                    browser layout and interaction styling
  ├── course.js                     original beginner modules
  ├── academy-curriculum.js         expanded cybersecurity learning modules and glossary
  ├── python-curriculum.js          Python pathway data
  ├── career-paths.js               shared foundation sequence, eight role definitions,
  │                                  resource links and plain-language tool guides
  ├── content-packs.js              validated data-only course import/export
  ├── documentation.js              Markdown catalogue parsing, safe formatting and search
  ├── command-challenges.js         progressive command challenge definitions
  ├── command-lab.js                constrained browser simulator + Bash UI
  ├── range.js                      fixed fictional cyber-range scenarios
  └── app.js                        navigation, scoped learning views, progress and sidecar client

launch_cyberquest.py starts the browser server and (on Linux) optional sidecar,
bound to 127.0.0.1 only. The in-app documentation view reads the Markdown index.
sw.js caches same-origin app assets, career data and all indexed Markdown guides.
The browser stores course progress, notes and the selected career locally.

sidecar/cyberquest_sidecar.py
  ├── authenticated loopback HTTP service
  ├── SQLite migrations and progress backup/restore
  ├── capability detection
  ├── Bubblewrap-isolated Python execution sessions
  └── Bubblewrap-isolated Bash PTY sessions
```

## Learning information architecture

The learning experience is staged rather than a flat list of unrelated courses:

1. **Common foundations:** 12 shared module checkpoints for computer literacy, operating systems, Linux, Windows, networking, web fundamentals, security principles and Python.
2. **Career selection:** eight career role records help a learner compare typical work, suitability, challenges and skills.
3. **Specialist workspace:** each career reuses the shared foundations and references only the specialist module IDs relevant to that role.
4. **Practice and portfolio:** each role includes tool introductions, five staged practice tasks with evidence outputs, five project suggestions and six curated resources.
5. **Switching career:** the selected career ID is saved in browser state. Changing the selection does not delete completed lesson or checkpoint progress.

Career and resource content is data-driven in `career-paths.js`. Specialist lessons remain data-driven in `academy-curriculum.js`. Reuse foundation module IDs rather than copying the same lesson into every role.

## Curriculum data model

A course module contains an ID, title, level, estimated time, overview, prerequisites, topic coverage, lessons, practice task, checkpoint question, answer options, correct answer index and explanation. A lesson may contain a simple body and four explanation layers, worked example, takeaway and exercise. The app can scope the catalogue to foundations, one selected career or the full academy.

Each career record includes role description, typical responsibilities, suitability, challenges, skills, tool names, specialist module IDs, practice stages, portfolio projects and resources. Every tool is associated with a plain-language explanation, safe beginner start and caution. Every resource includes access notes, level, purpose and how to use it.

Imported content packs use `schemaVersion: 1`. JSON is untrusted data. The validator checks identifiers, text sizes, lesson counts, layered text, checkpoint data, references, duplicate IDs, prerequisite references and dependency cycles. Imported packs cannot install scripts or execute code.

## Browser and service-worker layer

The browser application is static and offline-capable after its assets have been cached. The service worker caches local curriculum data, tool/career maps and setup documents. External provider resources still require internet access. Browser localStorage keeps progress, notes and the selected career; browser backup/restore is separate from the sidecar SQLite data store.

## Local sidecar

The standard-library local service in `sidecar/cyberquest_sidecar.py`:

- binds only to a loopback address;
- generates a random bearer token for each launch;
- validates request origins and authentication;
- applies request limits and session expiry;
- stores versioned progress in SQLite and supports backup/restore;
- reports capabilities rather than pretending an unavailable provider works.

### Bash provider

`TerminalLabManager` starts a real Bash process connected through a POSIX PTY. It invokes Bubblewrap with unshared user, PID, IPC, UTS and network namespaces, drops Linux capabilities, mounts `/usr` read-only, uses a private temporary home and `/tmp`, binds only a per-session workspace as writable `/workspace`, clears the inherited environment and applies process/resource limits. The capability probe must pass before a session starts. The frontend bundles xterm.js and its fit addon locally for offline terminal input/output and resize. Full-screen application behavior is not verified across target browsers.

### Python provider

The native Python runner uses a fixed system Python interpreter, not an arbitrary shell. Bubblewrap provides a no-network namespace and disposable workspace. It applies execution time, memory and output/file constraints and only exposes the standard library. The separate browser-only Python mode uses locally vendored Pyodide 0.29.3 in `pyodide-worker.js` with a virtual filesystem, no JavaScript host globals, a terminable worker, a hard execution timeout and bounded output. It does not expose host files and does not replace the OS-isolated native runner.

## Current boundaries

- Browser command simulator: fictional, in-memory environment only. It is an optional beginner primer, not Bash.
- Bash PTY: genuine Linux Bash inside Bubblewrap when the host capability probe passes. The professional-real-world-labs branch seeds a synthetic IR-2026-014 case, analysis scripts and a synthetic /etc identity database; the evidence and tools are mounted read-only.
- Python native runner: isolated on supported Linux if the capability probe passes.
- Cyber range: two fixed, isolated three-container Compose scenarios. The browser range simulator remains fictional and performs no live scanning.
- Analyst workstation: the feature branch builds a shared Debian container with Bash, GNU utilities, Nmap, TShark, tcpdump, jq and Python. It is opened from a host terminal with the fixed Compose exec command; xterm.js is not yet attached directly to this container.
- Web security lab: the vulnerable object-access route remains intentionally vulnerable; the protected route derives the actor from an expiring server-issued session and checks ownership. The actor query parameter is ignored.
- Desktop: a Linux/amd64 Tauri package and .deb were built and exercised on the development host. A clean recipient install and authenticated action in the actual Tauri webview remain unverified. The Windows MSI workflow exists but has not run; there is no Windows sidecar/native Bash provider.
- Containers: the earlier v6 analyst images passed rootless Podman tests on the development host. The new shared Debian workstation image and updated Compose build contexts in PR #2 have not yet passed runtime checks. Docker host-port publishing previously failed and must be retested.
- Windows/AD: learning content and simulated exercises only; no provisioned VM/domain controller.

The professional-real-world-labs branch and its current verification boundary are recorded in IMPLEMENTATION_STATUS.md. See LEARNER_HANDBOOK.md, TERMINAL_ARCHITECTURE.md, LAB_SECURITY.md and HOST_OS_GUIDE.md for usage and limitations.

## Target architecture

The longer-term target from the original specification is a desktop shell (Tauri 2 or comparable), narrowly scoped capabilities, authenticated local backend, SQLite progress, PTY in an isolated container/VM, packaged offline Python runner, provider abstractions for Docker/Podman and hypervisors, and a guided setup wizard. Do not connect these future providers by exposing host command execution or a container-engine socket to the browser.

## v6 architecture additions

The v6 release adds `expert-track.js` as the data source for the integrated Expert Track. `app.js` renders its five progression levels, career filters, four explanation depths, practical workflows, evidence requirements and locally persisted completion state. Eight handbooks under `career-resource-packs/` are indexed in `DOCUMENTATION_INDEX.md` and cached by `sw.js`.

The standalone web security workshop lives in `labs/web-security-lab/` and binds to loopback when run outside its Compose image. It uses synthetic in-memory records and has deliberately vulnerable read-only routes paired with fixed examples. The `office-network` Compose scenario adds the web, records and analyst containers on an internal-only network; only the web service is published to loopback. The `blue-team-incident` scenario adds a synthetic event service, read-only dashboard and analyst workstation on another internal-only network; only the dashboard is published to loopback. The earlier v6 target images used pinned x86_64 base-image digests. PR #2 introduces a shared Debian Bookworm analyst Dockerfile that currently uses the floating `debian:bookworm-slim` tag and live APT repositories; pin its digest and package versions before making a reproducible release image. The Python sidecar's `ComposeRangeManager` accepts only those fixed manifest/lab-ID pairs and provides start/stop/reset/status operations. It never accepts arbitrary host commands, Compose files or mounts from the browser.

Historical v6 runtime checks: both earlier ranges were built and exercised with rootless Podman 4.9.3 and `podman-compose` 1.0.6 on the original x86_64 Linux host. The sidecar compensates for that provider ignoring Compose `pids_limit` by applying and verifying cgroup limits, then waits for analyst connectivity and the loopback endpoint. Those results do not verify the new analyst Dockerfile or Compose changes in PR #2. Docker host-port publication previously failed; the new workflow and a local Ubuntu check must pass before runtime acceptance is claimed. Windows/Active Directory VM orchestration and clean-recipient desktop validation remain open; see `IMPLEMENTATION_STATUS.md` and `COPILOT_EXPERT_RANGE_HANDOFF.md`.
