# CyberQuest v6 — laptop-dependent setup checklist

## Current source-branch update (24 December 2026)

The follow-up branch professional-real-world-labs is available in PR #2 (https://github.com/gwaiffemark001/CyberQuest/pull/2). It adds the genuine Debian analyst workstation, IR-2026-014 synthetic evidence and workflows, a server-session-protected IDOR example, a synthetic /etc for the Bash PTY, and updated offline/documentation assets. These source changes are not yet merged into main.

**Use Ubuntu as the CyberQuest host; Kali is not required.** The analyst workstation is a Debian container with the professional Linux tools already installed. The integrated in-app terminal remains a separate Bubblewrap Bash PTY. See HOST_OS_GUIDE.md for rootless Podman/Docker and setup checks.

To enter the full analyst workstation after the Office Network range has been built and started, open a separate host terminal at the project root:

~~~bash
podman compose -f labs/ranges/office-network/compose.yaml exec analyst bash
~~~

For Docker:

~~~bash
docker compose -f labs/ranges/office-network/compose.yaml exec analyst bash
~~~

For Blue-team Incident, use labs/ranges/blue-team-incident/compose.yaml. Inside the container verify id, bash --version, nmap --version and tshark --version. Write reports under /tmp/reports; the IR-2026-014 evidence in /lab/evidence is read-only.

### Verification boundary for this follow-up

The v6 checks below are historical results for the earlier images and source snapshot. They do not verify the shared Debian analyst image or latest professional-tool additions. The learner's local PR #6 baseline run passed JavaScript syntax and Python compilation, but one of 64 Python tests failed in the PTY network test; the simplified socket check and Nginx output path fix are on the update branch and require rerun. The Debian analyst base is not yet digest/APT-snapshot pinned and must be pinned before a reproducible release image is produced.


This is the current setup checklist for the v6 package. For the complete developer implementation details, open `COPILOT_EXPERT_RANGE_HANDOFF.md` in VS Code and use Copilot Agent mode. Do not follow historical v5 checklists that ask you to recreate the Expert Track, Pyodide, local web workshop or the first Compose range; those are already in this package.

## What is already included

- Offline-first browser academy with 26 curriculum modules, 101 lessons and 93 glossary terms.
- Eight career routes and eight bundled offline career handbooks.
- Integrated Expert Track with 20 original modules across five levels, four explanation depths per module, assessments and local completion tracking.
- Prerequisite-ordered Study sequence for 12 shared foundations and all eight prerequisite-complete career routes. Career selection and Expert Track access are gated by prior checkpoints, while completed modules remain reviewable.
- Five-step Setup & readiness wizard that verifies local offline assets, guides optional authenticated sidecar/container checks, and identifies unavailable VM/desktop features. It does not install software or change system settings.
- 122 distinct visible command-simulator challenges; the real Bash PTY is the primary command-practice mode and the browser simulator is optional.
- Bundled Pyodide 0.29.3 browser Python runtime and xterm.js terminal UI assets.
- Existing authenticated Linux sidecar with Bubblewrap-backed Bash PTY and native Python support when host prerequisites are satisfied.
- Loopback-only vulnerable web workshop using synthetic data.
- Two allow-listed three-container Compose scenarios: Office Network and Blue-team Incident.
- Searchable offline project documentation, with the consolidated `LEARNER_HANDBOOK.md` opened by default, plus SQLite sidecar progress infrastructure and local progress backup/restore.

## Historical v6 verification on the original development host (not PR #2)

- `npm run check:js`, `npm run check:python`, Rust formatting/build checks and the full `npm test` pass.
- All 47 Python tests pass on this host, including graceful sidecar SIGTERM cleanup, Bubblewrap Bash PTY lifecycle, native Python isolation and container-sidecar process-limit/readiness tests.
- Integrated-browser desktop smoke checks confirm the study-sequence page, locked career selection, in-app handbook rendering and handbook search.
- The full Playwright matrix passed all 54 scenarios across Chromium, Firefox and WebKit. All 36 primary-view axe audits and all five setup steps per engine reported no WCAG A/AA or best-practice violations. Keyboard-only navigation, uncaught-error checks, 960×620 no-overflow checks across every primary view, desktop-origin authenticated API tests through a test native bridge, and progress-preserving stale-cache recovery passed. Manual screen-reader/visual review and authenticated interaction inside the actual Tauri webview remain unverified.
- The setup wizard verified the five required offline files and an active service-worker controller in the current integrated browser.
- The offline asset suite confirms 106 local paths are present and ordered. With networking disabled, the browser cache delivered the app shell, app script, consolidated handbook, Blue-team guide and dashboard script.
- Rootless Podman 4.9.3 with `podman-compose` 1.0.6 has started and verified both Compose ranges on this Linux host, including synthetic incident output, internal networking, loopback-only publication, effective PID limits, non-root users, read-only roots and analyst connectivity. Docker Engine built and ran both projects, and internal analyst/service traffic worked, but neither published loopback port became available; the Blue-team health check remained `starting`. Docker acceptance and recipient-machine runtimes remain unverified.

## What you must configure on your computer

### 1. Start CyberQuest

Windows PowerShell:

```powershell
py launch_cyberquest.py
```

Linux terminal:

```bash
python3 launch_cyberquest.py
```

The browser app is served on loopback. The Linux launcher can also start the optional sidecar. The browser/Pyodide lessons do not require Docker or a VM.

### 2. Optional standalone web workshop

From `labs/web-security-lab/`:

```bash
python3 app.py
```

On Windows use `py app.py`. Open `http://127.0.0.1:8088/`. This app contains intentionally vulnerable, read-only training routes and synthetic data. Keep it bound to loopback and stop it with Ctrl+C.

### 3. Optional Compose ranges

Read `DOCKER_SETUP.md` and the selected range README before starting a range. Office Network practices web/service relationships; Blue-team Incident practices evidence-based synthetic identity-event triage. A local Docker Engine or Podman installation with compatible Compose support is required. The web/records base digests remain pinned, but the shared Debian analyst base is not yet digest-pinned; rebuild and export matching analyst images before using the new workstation fully offline. With Podman, use the in-app range controls so the sidecar applies and verifies cgroup process limits; the tested provider does not apply `pids_limit` on its own.

Do not grant unnecessary administrator privileges, expose the training network externally, add host mounts, use privileged mode or mount the container-engine socket into a lab. Verify live startup, internal network isolation, stop and reset on every recipient computer.

### 4. Optional genuine Linux Bash and native Python

Read the Bash section of `LEARNER_HANDBOOK.md`. Native isolated execution requires a compatible Linux host, Bash, Bubblewrap and working unprivileged namespaces. Windows native Bash isolation and WSL compatibility are not verified. If the safety checks fail, use the browser simulator/Pyodide rather than weakening sandbox settings.

## Still outstanding

- Full Windows virtual-machine provider and real Active Directory domain.
- Additional scenarios beyond the two packaged Compose ranges, such as a multi-service web stack or Linux infrastructure range.
- Installation and launch verification of the Linux `.deb` on a clean recipient computer; the package was inspected and launched from an extracted root on the development host, including sidecar/CORS startup and parent-death cleanup. The browser-origin integration uses a mocked native invoke bridge rather than an actual authenticated interaction inside the Tauri webview.
- Execute the Windows MSI workflow on Windows and test the unsigned installer; it produces a UI-only Windows package, not a Windows/AD lab provider.
- Automatic privileged OS/package installation or system-settings changes. The guided setup wizard does not install packages or alter host configuration.
- Full-screen terminal app and manual screen-reader/visual review. Rerun the entire browser matrix after the Firefox test correction to record a clean all-pass run.

Windows guest OS installation media must be supplied by the learner from a legitimate source with applicable licensing. CyberQuest does not distribute Windows ISOs or activation keys.

## Copilot instructions

Open `LEARNER_HANDBOOK.md` first for the user learning and setup sequence. Open `COPILOT_EXPERT_RANGE_HANDOFF.md` for development tasks and ask Copilot Agent:

> Read `LEARNER_HANDBOOK.md`, `COPILOT_EXPERT_RANGE_HANDOFF.md` and `IMPLEMENTATION_STATUS.md`. Inspect the current v6 repository, run the existing checks, and continue only the outstanding work. Do not recreate the prerequisite-ordered Study sequence, consolidated handbook, Expert Track modules, career handbooks, Pyodide runtime, web workshop, Office Network range or Blue-team Incident range. Implement additional provider adapters and scenarios using fixed manifests and the security constraints in the handoff. Stop for explicit approval before installing software, changing system features or requiring administrator access. Update tests and status with actual results; never claim untested host integrations are working.
