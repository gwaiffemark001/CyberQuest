# Copilot handoff — finish the host-dependent Expert Track laboratories

This document is for VS Code Copilot Agent after CyberQuest has been extracted and opened as a workspace. It is deliberately separate from learner instructions.

## Merged professional workstation baseline and current tool expansion

As of 25 December 2026, the workstation/evidence baseline has been merged through PR #5 and sandbox/test repairs through PR #6. The professional tool/workflow expansion is being proposed from the existing `update` branch. Do not create another branch; any follow-up PR must compare `update` into `main`.

### Merged baseline

- The genuine Bash PTY is the primary Command Laboratory environment; the JS in-memory command simulator is explicitly optional and collapsed.
- The PTY seeds the synthetic IR-2026-014 case and analysis scripts. Evidence/tools are nested read-only mounts. A minimal synthetic /etc supports identity commands without mounting the host's real account database.
- Both Compose ranges build a shared Debian analyst workstation with Bash, GNU tools, jq, Nmap, TShark, tcpdump, Python and supporting utilities.
- IR-2026-014 adds synthetic OpenSSH, Nginx, JSONL application, DNS, inventory and Ethernet PCAP evidence plus correlation/hash/summary scripts. Nmap is fixed to internal service aliases and uses TCP connect scanning. TShark reads a saved PCAP; no live-capture capability is granted.
- The web lab's protected profile route now derives identity from an expiring server-side session and checks ownership. It ignores actor values in the URL; the vulnerable route remains as a comparison.
- Offline cache, learner guides, Ubuntu/Kali host guidance, security docs and regression tests were updated.


### Current professional toolkit expansion

The existing update branch adds a local tool-inventory script, a no-network IOC extractor, a transparent synthetic vulnerability-prioritization script, a harmless YARA pattern exercise, a synthetic vulnerability register, a role-to-tool matrix, practical SOC/DFIR/network/AppSec/vulnerability workflows and report/portfolio templates. The analyst image now specifies Git, ripgrep, SQLite and YARA in addition to its original Linux/network tools. Optional SIEM, EDR, cloud and commercial tools remain separately installed and are not represented as provisioned integrations.

The user ran the merged PR #6 baseline suite on Ubuntu: JavaScript syntax and Python compilation passed, and 63 of 64 Python tests passed. The single failing Bash PTY test was caused by a nested quoted Python command in the test harness; a simpler socket.connect_ex test is committed on update and awaits rerun. The Nginx output-path fix is also committed on update.

### Verification status for the merged workstation baseline

Do not confuse historical v6 runtime results below with the new Debian analyst workstation. The new shared workstation image and Compose contexts still require a complete live build/run after the latest added tool packages. The PR's GitHub Actions jobs ended before assigning a runner (runner_id 0, empty steps and no logs), so the checks did not execute. Equivalent local test/Compose validation is required. The new base image still uses debian:bookworm-slim without an immutable digest/package snapshot; pin it before producing a release/offline image archive.

The analyst container is currently entered from a separate host terminal, e.g. docker compose ... exec analyst bash or podman compose ... exec analyst bash. The in-app xterm.js terminal still connects only to the Bubblewrap Bash PTY; it is not yet attached to the Compose analyst container.

Use Ubuntu as the primary CyberQuest host. Kali is optional; the Debian analyst container already supplies the professional toolset. See HOST_OS_GUIDE.md and DOCKER_SETUP.md.

## Current implemented baseline

Inspect the workspace before changing it. The current package includes:

- Existing offline academy, eight career paths and eight career handbooks.
- Integrated Expert Track source in `expert-track.js` and UI route `expert`.
- Bundled Pyodide and xterm assets.
- Existing Linux sidecar with Bubblewrap-isolated Python and Bash PTY, subject to Linux kernel and host prerequisites.
- A local vulnerable web training app in `labs/web-security-lab/`.
- Two fixed Compose manifests: Office Network under `labs/ranges/office-network/` and Blue-team Incident under `labs/ranges/blue-team-incident/`.
- Fixed allow-listed sidecar range endpoints. Do not expose arbitrary Docker commands or accept user-provided Compose paths.
- Historical v6 check: rootless Podman 4.9.3 with `podman-compose` 1.0.6 exercised the earlier analyst images. Because that provider ignores Compose `pids_limit`, the sidecar applies `podman update --pids-limit`, verifies live cgroup values, and waits for lab connectivity before reporting success. This does not verify PR #2's shared Debian analyst image. Docker and recipient-host runtimes remain unverified.

Some capabilities depend on the host and cannot be verified from a static source checkout. Do not label them operational until you run them on the learner's machine.

## Phase A — verify the current package

1. Run `npm run check:js` and `npm run check:python`.
2. Run `npm test`.
3. Run `python3 -m unittest discover -s tests -v` and inspect all failures.
4. Parse both `labs/ranges/office-network/compose.yaml` and `labs/ranges/blue-team-incident/compose.yaml` with Docker Compose config validation where Compose is installed.
5. Confirm both manifests contain `internal: true`, their expected `127.0.0.1` host binding, dropped capabilities, no-new-privileges and read-only roots.
6. Start the web lab without Docker using `python3 labs/web-security-lab/app.py`; verify it listens only on `127.0.0.1:8088`, then stop it.
7. Never claim a container/VM lab passed if its runtime is unavailable.

## Phase B — Docker/Podman user setup

Detect local Docker Engine or Podman and their Compose provider. Reject remote contexts and remote container endpoints. Do not automatically enable a daemon, change group membership, add the user to privileged groups, or run privileged containers.

For Docker Desktop, guide the user through the vendor-supported installation and engine start. For Linux, prefer rootless Docker or rootless Podman where supported. Explain that membership in the traditional `docker` group can confer root-equivalent control on many Linux setups; do not casually recommend it.

For Docker, once a local engine is ready:

```bash
docker compose -f labs/ranges/office-network/compose.yaml config
docker compose -f labs/ranges/office-network/compose.yaml up --build -d
docker compose -f labs/ranges/office-network/compose.yaml ps
```

Verify `http://127.0.0.1:8088/`, the `/lab/topology` route, and that the `records` service has no published host port. Test analyst connectivity only to fixed in-range service aliases. For Blue-team Incident, repeat with `labs/ranges/blue-team-incident/compose.yaml`, verify `http://127.0.0.1:8090/` and the synthetic incident summary. To reset both ranges:

```bash
docker compose -f labs/ranges/office-network/compose.yaml down --remove-orphans
docker compose -f labs/ranges/office-network/compose.yaml down --remove-orphans --volumes
docker compose -f labs/ranges/office-network/compose.yaml up --build -d
docker compose -f labs/ranges/blue-team-incident/compose.yaml down --remove-orphans --volumes
docker compose -f labs/ranges/blue-team-incident/compose.yaml up --build -d
```

After runtime verification, stop both with `docker compose -f <manifest> down --remove-orphans`.

For Podman, use the in-app range controls so PID limits and readiness are applied and verified. If a manual terminal start is necessary, follow the Podman update-and-verify commands in `DOCKER_SETUP.md`; a direct `podman-compose up` alone does not apply the process limits on the tested provider.

Add integration tests only when an engine is detected. In CI without Docker, run manifest policy tests and clearly mark runtime integration tests as skipped rather than passed.

## Phase C — stronger range provider

Keep the provider API narrow and fixed-manifest based. Expand it with additional *reviewed, packaged* scenarios such as:

- `web-app-stack`: reverse proxy, vulnerable application, database service and analyst workstation.
- `linux-infrastructure`: multiple disposable Linux services with distinct roles and least-privilege users.

The `blue-team-incident` scenario is already implemented and live-tested with Podman. Do not recreate it; preserve its fixed synthetic events, dashboard, analyst triage workflow and isolation policies.

Each scenario must have a fixed manifest, pinned image versions/digests, an internal network, loopback-only published ports, non-root users, no privileged mode, no host networking, no Docker socket, no host filesystem mounts, dropped capabilities, resource/process limits and a deterministic reset. Provide sample data and an offline image-save/load workflow. A lab must remain useful without internet once images have been prepared.

Before enabling a new manifest through the sidecar, add static policy validation and tests. The browser must only send an allow-listed lab ID and one of `start`, `stop`, `reset`, or `status`; it must never send a shell command, path, arbitrary image, arbitrary volume or network definition.

## Phase D — Windows VM provider and Active Directory

Implement a separate optional VM provider; do not pretend a container is a Windows VM. Detect providers rather than assuming one exists:

- Windows: Hyper-V on supported Windows editions, or VirtualBox where the learner has installed it.
- Linux: QEMU/KVM where hardware virtualization and `/dev/kvm` are available; VirtualBox is optional.

Create a provider interface with operations `detect`, `import_or_create`, `start`, `stop`, `snapshot`, `revert`, `destroy`, `status` and `diagnostics`. All VM definitions must be packaged and allow-listed. Do not accept arbitrary host paths or hypervisor command lines from browser input.

For an AD lab, document the learner-supplied licensed Windows Server and Windows client installation media. Do not redistribute proprietary ISO files or activation keys. Use an isolated virtual switch / host-only network with no bridged networking by default. Provide a simulated AD lesson mode when the learner cannot supply a supported Windows host.

Build a repeatable lab definition with at least:

- One Windows Server domain controller.
- One Windows client joined to the domain.
- One member server or additional client.
- One analyst workstation / evidence share.

Seed only synthetic accounts and synthetic domain data. Define known-good snapshots and reset/revert checks. Provide detection and remediation exercises alongside attack-path understanding. Do not build an unauthenticated API that can mount arbitrary ISOs or alter the host's virtual switches.

## Phase E — expert learning depth

For every Expert module, validate that it has prerequisites, four explanation levels, detailed workflow, lab topology, reset instructions, safety boundary, evidence checklist, pass criteria and a reasoning-based assessment. Expand missing concepts in plain language and define every unfamiliar acronym. Include both offensive reasoning and defensive verification. Do not present a tool list as a learning path.

Add capstones that require a learner to submit or locally save:

- Scope and rules of engagement.
- Asset/identity/service inventory.
- Reproducible observation and evidence.
- Risk and uncertainty statements.
- Root-cause explanation.
- Remediation plan.
- Retest evidence.
- Executive summary and technical appendix.

Do not claim the app automatically grades report quality unless a real rubric and validator exist.

## Phase F — offline resource completeness

For every career pack, verify that the handbook, in-app curriculum, datasets, practical exercises, glossary links and lab manifests are present locally. External links are supplementary only. Do not add a career path that depends on remote video or cloud accounts to understand the core subject.

Create an offline resource audit script that checks referenced files and service-worker cache entries. It should fail if an indexed local path is missing or if a required app asset is omitted from the offline manifest.

For downloadable third-party tools or documentation, record source, version, licence, hash, platform and whether network is needed for initial acquisition. Do not silently download tools or bundles when the learner has not approved it.

## Phase G — Tauri desktop packaging

The Linux/amd64 Tauri 2 app stages the 106-file offline allow-list and separately bundles only the Python sidecar and the two reviewed range directories. On Linux it starts Python 3 bound to `127.0.0.1`, stores data in a mode-0700 application directory, reads and deletes the one-time token file, exposes the token only through the packaged webview's native status command, and sends SIGINT to the isolated process group on app exit so sidecar cleanup can stop sessions/ranges. Linux parent-death signaling and graceful SIGTERM handling also stop the sidecar if the desktop process disappears unexpectedly. Tauri grants no plugin permissions; the webview CSP restricts connections to the local sidecar port and the sidecar's CORS allow-list is limited to Tauri's local origins. The `.deb` declares `python3` and `bubblewrap` alongside GTK/WebKitGTK.

The `.deb` has been rebuilt, its resource paths and dependencies inspected, and the extracted package launched on the development host. The sidecar bound to loopback, used private app-data permissions, deleted its one-time token, accepted the exact Tauri-origin CORS preflight, rejected unauthenticated diagnostics and stopped when the parent exited. Browser automation exercised the real test sidecar/API from a Tauri-like origin but mocks the native invoke bridge; a fully authenticated user action in the actual Tauri webview and a clean-recipient installation remain unverified. Do not call this recipient-ready until those checks pass.

`src-tauri/tauri.windows.conf.json` excludes Linux sidecar resources, and `.github/workflows/build-windows-installer.yml` can build an unsigned Windows MSI. This workflow has not run. Windows currently receives browser-only desktop lessons; no Windows sidecar, isolated shell/Python provider, container manager, or AD VM provider is implemented.

Windows real Bash / isolated Python needs its own supported backend; do not label WSL or a container as native Windows shell. Explain setup requirements and user permissions. Keep browser-only Python and simulation modes available if optional runtimes are missing.

## Phase H — acceptance criteria

A feature is implemented only when all applicable criteria hold:

1. Its UI action performs the advertised operation.
2. A local runtime is detected and absence is explained.
3. The lab starts, reports status, stops and resets on a supported host.
4. Network exposure and host access boundaries are tested.
5. The exercise includes original instructions, expected outputs and hints.
6. Learner evidence can be saved without uploading it.
7. All text, datasets, manifests and required assets work offline after initial setup.
8. Tests pass; unavailable host integration tests are marked skipped with a reason.
9. Documentation explains exact host requirements and recovery steps.

Keep `IMPLEMENTATION_STATUS.md`, `IMPLEMENTATION_LOG.md` and this handoff current. Do the work in small commits, and do not overwrite learner progress during upgrades.
