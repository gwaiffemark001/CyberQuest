# CyberQuest implementation status — v6

Last updated: 23 December 2026

This is the authoritative current status for this archive. Older v5 review material is retained in `V5_REVIEW_REPORT.md`; it must not override the v6 facts below. It records checks run in the current Linux workspace and does not imply the same results on another computer.

## Implemented in v6

### Academy and expert curriculum

- Preserved the existing beginner academy: 26 curriculum modules, 101 lesson records and 93 glossary terms.
- Integrated `expert-track.js` into the app navigation and rendering as a first-class Expert Track. It contains 20 original modules across five levels and maps specialist modules to all eight career routes.
- Every expert module contains prerequisites, four explanation levels (simple, technical, professional and advanced), a practical workflow, lab topology/mode/reset/boundary notes, evidence checklist, pass criteria and a reasoning-based assessment.
- Expert completions are stored in local progress and included in progress backup/restore.
- Retained the eight existing career routes and 48 curated links/resources; expanded eight bundled offline career handbooks under `career-resource-packs/`.
- Added/updated the searchable document index so all 38 remaining project Markdown documents, including all eight career handbooks and both range guides, are discoverable in the app.

### Guided study and consolidated documentation

- Added a prerequisite-ordered Study sequence for 12 shared foundations and all eight career routes. Route construction includes every required prerequisite and rejects missing modules or dependency cycles.
- Locked foundation checkpoints in order, career selection until all shared foundations pass, specialist courses until a career is selected, and Expert Track modules until the selected specialist route is complete. Passed modules remain available for review; optional practice remains available without replacing the course sequence.
- Added an automatic, five-step setup wizard. In browser mode it explains local launch and verifies five required assets in an active service-worker cache; in the Tauri shell it recognizes the bundled runtime, skips service-worker registration and fetches the five required packaged files. The Linux Tauri app manages its bundled sidecar; browser-launched sidecars remain manual. Both use authenticated loopback APIs and keep tokens out of browser storage. The learner can skip and reopen setup; it never installs packages or changes host settings.
- Added `refresh-cache.html` for a stale browser showing the old v5.0 shell. The launcher prints its address; the page unregisters only the app-root worker and deletes only CyberQuest's known cache prefixes. It deliberately leaves localStorage, saved progress, notes and unrelated caches untouched. Updated worker registrations bypass the HTTP cache, and pages already controlled by an older worker reload when a new worker takes control; first-install pages do not force a reload.
- Traced the reported v5 screenshot to the active server process: port 8000 was serving `/home/gwaiffemark/.local/share/Trash/files/CyberQuest.4`, whose `index.html` is v5.0. The current `/home/gwaiffemark/Desktop/Projects/CyberQuest` source is v6.0. The old user-launched server and sidecar were left running to avoid interrupting their session; use that terminal's Ctrl+C before reusing ports 8000/8765.
- Consolidated the eight separate learner setup/troubleshooting documents into `LEARNER_HANDBOOK.md`, which is the default document opened in the in-app reader. The original complete specification remains preserved; the reader indexes the new handbook within all 38 remaining Markdown documents.
- Updated the service-worker cache version to `v20-r25` and updated the launcher/learner troubleshooting instructions for progress-preserving stale-cache recovery.

### Practice and execution

- The command laboratory displays 122 distinct simulator challenges from a larger challenge bank after duplicate entries are removed. It remains a fictional in-browser filesystem simulator, not a real host shell.
- Six Python scripts and their sample datasets remain included. Browser Python uses the pinned Pyodide 0.29.3 runtime bundled locally in a terminable Web Worker. Runtime tests cover Python execution, stdin/stdout, virtual files and bounded stop/timeout behavior. Pyodide is not an OS-level security boundary and cannot access the host filesystem.
- A genuine Linux Bash PTY/xterm.js interface and Bubblewrap-isolated native Python runner are present in the existing sidecar. Their lifecycle, namespace boundaries, expiry, cleanup, network denial and host-file isolation tests all passed on the current Linux host. They still require a compatible Linux host, Bash, Bubblewrap and working unprivileged namespaces on any other computer.
- The real Bash laboratory now seeds synthetic but realistic `logs`, `data` and `reports` files and presents normal Bash workflows with `pwd`, `ls`, `find`, `grep`, `awk`, `sort`, `uniq`, `stat`, `sha256sum`, `ps`, `ss`, `id` and `umask`. The browser virtual filesystem is explicitly separated and is not presented as real shell syntax or professional practice.

### Local web security workshop

- Added `labs/web-security-lab/`, an actual local HTTP training application using fictional in-memory records. It binds to `127.0.0.1:8088` when run directly.
- Exercises compare vulnerable and fixed SQL query handling, object-level authorization, HTML reflection/output encoding and debug information disclosure.
- The vulnerable SQL route is a single read-only SELECT over synthetic data. The reflected HTML preview is sandboxed with scripts and network access disabled.
- The object-access fixed route uses an `actor` query value only as a teaching stand-in; it is explicitly not a real authentication design.
- Python integration tests exercise the HTTP routes and vulnerable/fixed comparisons.

### Multi-container ranges

- Added two fixed Docker/Podman Compose scenarios: `office-network` (web target, internal synthetic records service and analyst workstation) and `blue-team-incident` (read-only dashboard, fixed synthetic identity-event service and analyst workstation).
- Both networks are internal. Only the Office Network web target (`127.0.0.1:8088`) or Blue-team dashboard (`127.0.0.1:8090`) is published; each range's other services have no host ports. All containers run as UID/GID 65532, drop capabilities, use read-only roots and `no-new-privileges`, have bounded resources and process limits, and use no host directory or engine-socket mount. The Python base image is pinned to a verified x86_64 digest.
- The sidecar exposes only the two fixed lab IDs and start/stop/reset/status operations. It does not accept arbitrary commands, Compose paths, images, mounts or network definitions.
- Rootless Podman 4.9.3 with `podman-compose` 1.0.6 was used on this host. Because that Compose provider ignores `pids_limit`, the sidecar applies declared limits with `podman update`, verifies live cgroup `pids.max`, waits for fixed analyst-service connectivity and the loopback endpoint, and stops the range if enforcement/readiness fails. The Blue-team dashboard has a longer startup/readiness window to accommodate a cold start under its CPU limit.
- Office Network runtime checks passed: web returned HTTP 200 and displayed synthetic records; analyst reached `web:8080` and `records:9000`; the network was internal; only web had a loopback-published port; all three services ran as UID 65532 with zero effective capabilities; cgroup process limits were 64/48/48; roots were read-only; `no-new-privileges` was set.
- Blue-team Incident runtime checks passed: the dashboard returned HTTP 200 with nine synthetic events, six failed sign-ins and two fictional accounts; analyst connectivity and the triage script passed; the network was internal; only the dashboard had a loopback-published port; all services used UID/GID 65532, zero effective capabilities, read-only roots, `no-new-privileges` and verified process limits.
- Static policy tests validate both manifests, the allow-list, readiness behavior and required isolation markers. Running `podman-compose up` directly does not apply the process limits; use the in-app controls or follow the manual Podman steps in `DOCKER_SETUP.md`.
- Docker Engine 29.1.3 live test: both Compose projects built and all six containers ran. The analyst reached the Office Network web/records services and the Blue-team events/dashboard services over each internal network; Blue-team triage returned the expected nine events and six synthetic failed sign-ins. The declared non-root users, read-only roots, dropped capabilities, `no-new-privileges`, process limits and internal networks were present. Docker did not establish either requested loopback port mapping (`8088` or `8090`), the Blue-team dashboard health was still `starting` at inspection, so neither Docker range passed full runtime acceptance. Both test projects were stopped and removed.

### Offline delivery and docs

- Bundled offline application assets include the existing Pyodide and xterm runtimes, Expert Track source, eight career handbooks, lab source, container manifests, and local documentation.
- Service-worker manifest now has 106 unique cached paths; offline asset tests check dependency order, uniqueness and existence.
- Added `COPILOT_EXPERT_RANGE_HANDOFF.md` to guide host-specific continuation, including more fixed range scenarios, Windows/AD VM adapters and Tauri desktop packaging.
- Updated README, the consolidated learner handbook, setup checklist, Docker/virtualization setup notes and in-app documentation index.

## Verification performed for this archive

Commands run from the project root:

```text
npm run check:js
PASS — all listed application JavaScript files passed Node syntax checks.

npm run check:python
PASS — sidecar, web lab, range services, Python exercises and reference solutions compiled.

npm test
PASS — all 47 Python unittest cases, including graceful sidecar SIGTERM cleanup, Bubblewrap PTY, native Python isolation and container-sidecar policy/readiness cases, passed on the current Linux host.
PASS — curriculum: 26 modules, 101 lessons, 93 glossary terms.
PASS — Expert Track: 5 levels, 20 modules, all 8 career routes mapped and all 8 local handbooks present.
PASS — career structure: 12 foundations, 8 careers, 48 curated resources, 40 practice stages and 40 tool guides.
PASS — command bank: 122 distinct visible challenges, duplicate filtering and instruction/solution controls.
PASS — content-pack schema, import/persistence/restore, conflict checks, size limits and executable-field rejection.
PASS — content rendering safety, glossary cross-links and safe Markdown rendering.
PASS — documentation index: all 38 remaining local Markdown guides, path existence, search and offline cache coverage.
PASS — study sequence: 12 foundations, eight prerequisite-closed career routes, ordered locking/review behavior and missing/cycle rejection.
PASS — offline asset manifest: 106 unique cached local paths.
PASS — Pyodide asset and runtime checks: local pinned runtime, real Python execution, virtual files, stdin/stdout and worker stop/timeout.
PASS — local web workshop HTTP tests: SQL demo pair, object access pair, sandboxed reflection and debug disclosure pair.
PASS — container range tests: both fixed manifests/IDs, pinned image policy, Podman PID-limit enforcement and verification, startup readiness retries, fail-closed cleanup, no-engine behavior and rejection of a tampered manifest.
```

Live rootless Podman checks passed for both fixed ranges. Office Network's web target returned HTTP 200 and displayed synthetic records; its analyst reached `web:8080` and `records:9000`. Blue-team Incident's dashboard returned HTTP 200 with the expected nine-event summary; its analyst connectivity and triage script passed. Both networks were internal, only their intended dashboard/web ports were published to loopback, all six containers used UID/GID 65532 with zero effective capabilities and read-only roots, and the sidecar enforced and verified process limits before stopping each range.

Docker testing was partial, not a pass: both Compose builds and internal analyst-to-service flows worked, but Docker exposed neither loopback-published service on the host. The Docker test stacks have been removed. Do not grant the user's account membership in the root-equivalent `docker` group to work around host engine access.

The rebuilt Debian package was inspected and launched from an extracted package root (not installed system-wide). Its bundled sidecar and both Compose manifests were present, the Tauri webview created its custom-origin local storage, the sidecar bound to loopback, app data was mode 0700 and the database/log mode 0600, and the temporary token file was deleted. A request with `Origin: http://tauri.localhost` received CORS preflight 204; an unauthenticated diagnostics request received 401. A SIGINT parent-exit smoke test confirmed the sidecar was stopped by Linux parent-death handling. This is development-host package evidence, not a clean recipient-machine install.

The current Playwright matrix passed all 54 scenarios across Chromium, Firefox and WebKit in 7.2 minutes after adding the real-Bash workflow separation. It includes accessibility/layout/API scenarios, the stale-cache recovery/progress-preservation flow and the labs/layout checks in all three engines. All 36 primary-view axe audits, the five setup steps in each engine, keyboard-only skip/navigation, uncaught-error checks, 960×620 laptop viewport checks, and desktop-origin API tests using a test native bridge passed. Automated checks do not replace manual screen-reader or visual review, and the API test does not prove authenticated interaction in the actual Tauri webview.

## Not verified or not implemented

| Capability | Status | What remains |
|---|---|---|
| Podman two three-container runtimes | Both fixed ranges runtime-verified with rootless Podman 4.9.3 and `podman-compose` 1.0.6 on this Linux host | Podman Compose ignores `pids_limit` at creation; the sidecar applies/reads actual cgroup limits and waits for readiness. Recipient computers still need their own runtime verification. Docker has not been live-tested. |
| Docker Compose runtimes | Both projects built and ran with Docker Engine 29.1.3; internal analyst/service HTTP and isolation settings passed, but both host port mappings failed and Blue-team health remained `starting` at inspection | Diagnose Docker daemon port publishing/health on a host with a working Docker firewall backend, then repeat both ranges through the sidecar. Do not weaken internal network isolation or grant root-equivalent socket access. Test stacks were removed. |
| Linux Bash PTY and isolated native Python | Implemented; lifecycle and isolation tests passed on the current Linux host | Re-run the setup-readiness probe and tests on each other target Linux host. Do not weaken isolation to force a pass. |
| Full Windows VM and Active Directory domain | Not implemented | Requires a provider adapter, a supported hypervisor, learner-supplied licensed Windows media and actual multi-VM integration tests. |
| Additional advanced multi-machine scenarios | Two fixed three-container scenarios are implemented; additional topologies are not | Add fixed, reviewed web-app-stack or Linux-infrastructure manifests only with static and runtime isolation tests. |
| Tauri Linux desktop shell and installer | Final amd64 `.deb` (8.12 MiB) rebuilt and metadata/resources inspected; extracted-package launch on this host started its loopback sidecar, returned CORS preflight 204 and unauthenticated diagnostics 401, created mode-0700 app data and mode-0600 database/log files, removed the temporary token, and stopped the child on parent exit. Browser-origin API integration also passed with a test native bridge. | Not installed on a clean recipient machine. The full authenticated API flow inside the actual Tauri webview has not been automated. Windows MSI workflow exists but has not run; no Windows sidecar/provider. |
| Setup readiness | Five-step wizard, local offline checks, managed Linux desktop sidecar status and authenticated non-mutating host diagnostics implemented | No automatic package installation or host configuration changes. Windows/AD VM providers remain unavailable. |
| Other recipient computers | Not verified | Use the learner handbook to repeat setup and tests on each target computer. |
| Browser/accessibility coverage | Full current matrix: 54/54 scenarios passed across Chromium, Firefox and WebKit, including the new cache repair. Axe audits, keyboard navigation, 960×620 layouts and desktop-origin API/CORS integration passed. | No manual screen-reader session, visual review, recipient-browser installation, or actual authenticated UI automation in the Tauri webview. |

## Immediate next steps on the learner's computer

1. Extract the archive and read `LEARNER_HANDBOOK.md`.
2. Open a terminal in the extracted `CyberQuest` directory and run `python3 launch_cyberquest.py` on Linux, or `py launch_cyberquest.py` on Windows.
3. Open **Study sequence** and **Setup & readiness**. Start the common foundations; complete each checkpoint before choosing a career.
4. Use the Expert Track and bundled career handbooks offline after meeting their prerequisites.
5. To run the standalone web workshop, read `labs/web-security-lab/README.md`, change into that directory, run `python3 app.py` (or `py app.py`) and open `http://127.0.0.1:8088/`. Stop it with Ctrl+C.
6. To run either container range, follow `DOCKER_SETUP.md` and the selected range guide. With Podman, use the in-app **Labs & practice → Local container lab manager** controls to apply and verify process limits. Verify isolation on any recipient host.
7. For the Linux desktop package, follow `LEARNER_HANDBOOK.md`; verify installation on a clean recipient machine. Continue Windows MSI CI, Windows/AD VM provider work and Docker port-publishing diagnosis from `COPILOT_EXPERT_RANGE_HANDOFF.md`.

## Release rule

CyberQuest v6 is an offline-first learning application with a prerequisite-ordered academy, integrated Expert Track, expanded role handbooks, a genuine isolated Linux Bash/Python sidecar, a local vulnerable web workshop, two packaged multi-container scenarios and a Linux/amd64 Tauri installer with managed sidecar lifecycle verified on this development host. Podman ranges passed live checks here; Docker ranges remain partial because host port publishing failed. CyberQuest is **not** a full Hack The Box replacement, a job-readiness guarantee or a fully verified multi-VM cyber range. Never label a container, VM, operating-system sandbox or installer operational on a target computer until its runtime has actually been exercised there.


## Real-world analyst workstation update (branch: real-world-labs-2026-12)

Added an optional genuine Debian analyst workstation under `labs/real-world/`. Unlike the browser command simulator, it runs actual packaged Bash/GNU/Linux utilities in a disposable non-root container. The pack includes an internal-only Compose network, read-only synthetic evidence, a SHA-256 manifest, an SSH/Nginx investigation workflow, a standard-library Python parser and unit tests. The root test command now discovers the new parser tests.

**Not yet verified in a live host environment:** Docker/Podman image build, container runtime policy, Nmap/TShark runtime availability, actual container isolation and browser UI integration. Do not mark these as passed until run on Ubuntu/Kali with the selected container engine. This container shares the host kernel and is not a VM. The new lab is currently a documented/CLI-accessible optional pack, not yet wired into the main application navigation.


### Architecture reconciliation

The repository already contained a professional analyst workstation, fixed Office Network and Blue-team Compose ranges, IR-2026-014 evidence, Nmap/TShark scripts and a cross-source correlation script. The CQ-IR-004 starter case has therefore been integrated into the existing shared analyst image rather than retaining a duplicate Compose stack. The redundant standalone labs/real-world Dockerfile and compose.yaml were removed. The new evidence and parser are copied into the shared workstation by labs/analyst-workstation/Dockerfile, and their documentation/assets are included in the offline service-worker cache. The root Python syntax/test commands include the new parser and tests.

The existing IR-2026-014 correlation workflow also needs a deeper audit: DNS query records and asset inventory should be included in the normalized timeline and report; see the follow-up audit task in the pull request. Do not claim the current cross-source correlation implementation is complete until that work and its tests pass.


### Follow-up audit: IR-2026-014 correlation

The previous correlation script parsed SSH, Nginx and application JSONL but did not parse the supplied DNS query log or enrich source addresses from the asset inventory, despite the case guide presenting those sources as part of the investigation. The script now parses DNS timestamps/clients/queries/answers, requires timezone-bearing ISO timestamps, loads the CSV asset inventory, attaches known asset context to source summaries and timeline events, reports DNS counts and emits a four-source timeline. Added regression tests for DNS inclusion, source-to-asset enrichment, the four-failure burst and successful authentication correlation. These are code/test additions; execute the test suite on the learner's machine before calling them verified.
