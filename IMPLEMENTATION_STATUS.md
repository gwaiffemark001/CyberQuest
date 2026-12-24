# CyberQuest implementation status — v6

Last updated: 25 December 2026

This is the authoritative current status for this archive. Older v5 review material is retained in `V5_REVIEW_REPORT.md`; it must not override the v6 facts below. It records checks run in the current Linux workspace and does not imply the same results on another computer.

## Professional-realism update — merged baseline

The shared analyst workstation, IR-2026-014/CQ-IR-004 evidence cases, session authorization changes and sandbox corrections were merged into `main` through PRs #5 and #6. The additional professional-toolkit and learning-resource expansion is being committed on the existing `update` branch for a separate review. These changes supersede older v6 command-lab and analyst-workstation descriptions where noted.

### Implemented and merged in PRs #5 and #6

- The browser's 122-command JavaScript filesystem is explicitly optional and collapsed. It is a beginner concept simulator, not Bash and not job-ready command practice.
- The real Linux Bash PTY remains the primary command environment. Its disposable workspace now receives the synthetic IR-2026-014 evidence and the professional analysis scripts.
- The Bubblewrap session now mounts only a minimal synthetic /etc tree (passwd, group, nsswitch.conf, hosts, hostname, os-release and issue) for consistent whoami/id/getent/hostname behavior. The host's real /etc, home directories and network are not mounted. Session cleanup removes both workspace and synthetic /etc data.
- Both fixed Compose ranges now use a shared Debian analyst workstation image with Bash, GNU core utilities, grep, GNU Awk, sed, findutils, jq, procps, iproute2, DNS tools, curl, Nmap, TShark, tcpdump, file, Python 3, lsof, strace and binutils.
- Added synthetic case IR-2026-014: OpenSSH-style authentication, Nginx combined access, JSONL application telemetry, DNS records, asset inventory and a nine-frame Ethernet PCAP. All IP addresses are documentation-only; the capture contains DNS/HTTP, not SSH.
- Added real Bash/Awk/hash, Nmap connect-scan, TShark saved-PCAP and Python correlation scripts. The correlation algorithm uses a sliding time window and reports leads/uncertainty, not attribution or proof of compromise.
- Corrected the web lab's fixed profile route: it now uses a server-issued, expiring HttpOnly/SameSite session and server-side owner check. The actor query parameter is ignored. The vulnerable route remains deliberately vulnerable for comparison; demo credentials are published only for this local lab.
- Added tests for evidence parsing/correlation, pcap structure, shell-script outputs, Compose isolation policy, web authorization/session behavior and real Bash identity/evidence seeding. Also updated the legacy web-lab integration test for real student/admin sessions, synchronized the duplicate Office Network web app source, removed superseded per-range analyst Dockerfiles, and updated the offline-preparation script to export the v2 analyst image with a SHA-256 manifest.
- Added HOST_OS_GUIDE.md, PROFESSIONAL_REAL_WORLD_LABS.md and workstation/evidence READMEs. The service-worker cache version is v21-r29 and includes the case and scripts.
- Added GitHub Actions validation for JS/Python tests, shell syntax, Compose validation, analyst-image builds, and real container exercises for both ranges.

### Remaining or not yet verified in this environment

- The new Compose analyst image and modified manifests have not yet been built or run on a live Docker/Podman host. The new GitHub Actions workflow has been triggered on the PR, but GitHub marks the jobs failed before assigning a runner (`runner_id: 0`, no executed steps and no job logs). This is not evidence that tests passed or that the source failed at a particular test; equivalent local tests and live range verification are still required.
- The new Bubblewrap synthetic /etc mounting, Bash evidence seeding and PTY identity regression test have not yet been run on a host where the required namespaces are available.
- The new web session tests have been added. The Actions jobs did not reach a runner, so these tests have not yet executed in CI.
- The Compose analyst shell is currently opened from a separate host terminal using docker compose exec analyst bash or podman compose exec analyst bash. The dedicated in-app xterm.js-to-analyst-container PTY is not yet implemented.
- The Debian analyst Dockerfile currently uses the debian:bookworm-slim tag and apt repositories rather than an immutable base digest and locked package snapshot. Before producing a release image bundle, pin the digest, record package versions and rebuild.
- Windows VM/Active Directory provider, reverse-engineering VM range, Windows installer and additional multi-machine professional scenarios remain separate work.

**Do not treat v6 live runtime checks below as verification of the changed workstation image.** They describe the previous v6 build and remain historical until the new workflow and local host checks pass.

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

- The command laboratory retains 122 distinct introductory browser simulator challenges. This simulator is explicitly optional and collapsed. Real Bash practice uses the Linux PTY; the professional toolset and multi-source case use the analyst workstation container.
- Six Python scripts and their sample datasets remain included. Browser Python uses the pinned Pyodide 0.29.3 runtime bundled locally in a terminable Web Worker. Runtime tests cover Python execution, stdin/stdout, virtual files and bounded stop/timeout behavior. Pyodide is not an OS-level security boundary and cannot access the host filesystem.
- A genuine Linux Bash PTY/xterm.js interface and Bubblewrap-isolated native Python runner are present in the existing sidecar. Their lifecycle, namespace boundaries, expiry, cleanup, network denial and host-file isolation tests all passed on the current Linux host. They still require a compatible Linux host, Bash, Bubblewrap and working unprivileged namespaces on any other computer.
- The real Bash laboratory seeds `logs`, `data`, `reports`, evidence/IR-2026-014 and tools/ in a disposable workspace. The synthetic /etc mount supports coherent identity commands without exposing host account data. The browser virtual filesystem remains a separate optional simulator.

### Local web security workshop

- Added `labs/web-security-lab/`, an actual local HTTP training application using fictional in-memory records. It binds to `127.0.0.1:8088` when run directly.
- Exercises compare vulnerable and fixed SQL query handling, object-level authorization, HTML reflection/output encoding and debug information disclosure.
- The vulnerable SQL route is a single read-only SELECT over synthetic data. The reflected HTML preview is sandboxed with scripts and network access disabled.
- The fixed object-access route derives identity from an expiring server-side session cookie and checks ownership. The actor query parameter is ignored. The training accounts are public demo credentials, not a production identity provider.
- Python integration tests exercise the HTTP routes and vulnerable/fixed comparisons.

### Multi-container ranges

- Added two fixed Docker/Podman Compose scenarios: `office-network` (web target, internal synthetic records service and analyst workstation) and `blue-team-incident` (read-only dashboard, fixed synthetic identity-event service and analyst workstation).
- Both networks are internal. Only the Office Network web target (`127.0.0.1:8088`) or Blue-team dashboard (`127.0.0.1:8090`) is published; each range's other services have no host ports. The feature branch's analyst workstation is built from the shared Debian Dockerfile and runs as UID/GID 65532, drops capabilities, uses a read-only root, no-new-privileges, bounded tmpfs/resources and no host mounts or engine socket. The base image currently uses a floating Debian tag; release engineering must pin its digest and package versions.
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
PASS — documentation index: the earlier v6 test covered 38 guides. The feature branch adds four local Markdown guides and updates the service-worker cache; rerun the documentation tests to verify the new total.
PASS — study sequence: 12 foundations, eight prerequisite-closed career routes, ordered locking/review behavior and missing/cycle rejection.
PASS — offline asset manifest: 106 unique cached local paths.
PASS — Pyodide asset and runtime checks: local pinned runtime, real Python execution, virtual files, stdin/stdout and worker stop/timeout.
PASS — local web workshop HTTP tests: SQL demo pair, object access pair, sandboxed reflection and debug disclosure pair.
PASS — container range tests: both fixed manifests/IDs, pinned image policy, Podman PID-limit enforcement and verification, startup readiness retries, fail-closed cleanup, no-engine behavior and rejection of a tampered manifest.
```

Historical v6 runtime check (before the professional-realism branch): rootless Podman checks passed for the then-current analyst images. This result does not verify the new shared Debian analyst image, the new scripts or the modified Compose build contexts. The new GitHub Actions workflow and a local host check must pass before this branch can claim runtime acceptance.

Docker testing was partial, not a pass: both Compose builds and internal analyst-to-service flows worked, but Docker exposed neither loopback-published service on the host. The Docker test stacks have been removed. Do not grant the user's account membership in the root-equivalent `docker` group to work around host engine access.

The rebuilt Debian package was inspected and launched from an extracted package root (not installed system-wide). Its bundled sidecar and both Compose manifests were present, the Tauri webview created its custom-origin local storage, the sidecar bound to loopback, app data was mode 0700 and the database/log mode 0600, and the temporary token file was deleted. A request with `Origin: http://tauri.localhost` received CORS preflight 204; an unauthenticated diagnostics request received 401. A SIGINT parent-exit smoke test confirmed the sidecar was stopped by Linux parent-death handling. This is development-host package evidence, not a clean recipient-machine install.

The current Playwright matrix passed all 54 scenarios across Chromium, Firefox and WebKit in 7.2 minutes after adding the real-Bash workflow separation. It includes accessibility/layout/API scenarios, the stale-cache recovery/progress-preservation flow and the labs/layout checks in all three engines. All 36 primary-view axe audits, the five setup steps in each engine, keyboard-only skip/navigation, uncaught-error checks, 960×620 laptop viewport checks, and desktop-origin API tests using a test native bridge passed. Automated checks do not replace manual screen-reader or visual review, and the API test does not prove authenticated interaction in the actual Tauri webview.

## Not verified or not implemented

| Capability | Status | What remains |
|---|---|---|
| Podman two three-container runtimes | Earlier v6 images passed rootless Podman checks; current feature-branch workstation image is awaiting runtime validation | Use the in-app range manager so PID limits are enforced and checked. Run the professional-labs CI workflow and then verify on Ubuntu. |
| Docker Compose runtimes | Earlier v6 images built, but host port publishing did not pass; current feature-branch workstation image is awaiting runtime validation | Run the new CI workflow and retest on the user's Ubuntu host. Do not weaken internal network isolation or grant root-equivalent socket access. |
| Linux Bash PTY and isolated native Python | Existing PTY and Python runners are implemented; this branch adds synthetic evidence and /etc identity seeding, which is awaiting the updated PTY tests | Run the updated sidecar test suite on a Linux host where Bubblewrap namespaces work. Do not weaken isolation to force a pass. |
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

CyberQuest v6 and the merged professional workstation update provide an offline academy, Expert Track, career handbooks, genuine isolated Linux Bash/Python, a local vulnerable web workshop, fixed Compose ranges and a real analyst workstation design with synthetic evidence. The new professional-toolkit additions and latest runtime changes are awaiting full automated/live verification. CyberQuest is **not** a full Hack The Box replacement, a job-readiness guarantee or a fully verified multi-VM cyber range. Never label a container, VM, operating-system sandbox or installer operational on a target computer until its runtime has actually been exercised there.


## CQ-IR-004 starter case and correlation audit

The CQ-IR-004 SSH/Nginx starter investigation is included as an optional beginner case inside the existing shared analyst workstation. It adds synthetic authentication and web-access logs, host inventory, a SHA-256 manifest, a command-by-command workflow, acceptance guidance and a standard-library Python parser. It does not create a second Compose environment.

The IR-2026-014 correlation script now includes OpenSSH, Nginx, application JSONL and DNS events. It also reads the asset inventory, attaches known host context, keeps evidence line references, normalizes timezone-aware timestamps using explicit UTC case metadata, reports malformed records and summarizes sliding-window SSH failures and later accepted authentication. These are implementation and regression-test additions; live container/runtime and full test execution remain pending.

The CQ-IR-004 and IR-2026-014 evidence is synthetic. Its records are not attribution, proof of compromise or evidence about a real organization. Validate all parser outputs against source records before drawing conclusions.


## Professional toolkit and career-workflow expansion — 25 December 2026

The following additions are proposed on the existing `update` branch. They are source/documentation additions; they have not yet been run on the learner's machine or accepted as runtime-verified.

- Added a fixed-allow-list local tool inventory that records actual executable presence and version output without shell evaluation, installation or network access. It distinguishes required workstation tools from optional platforms.
- Expanded the shared Debian analyst image with Git, ripgrep, SQLite and YARA, and copied the synthetic vulnerability-management register into the image as read-only training evidence.
- Added a local IOC extractor for IP addresses, domains and URLs. It records distinct evidence line numbers and deliberately performs no DNS, HTTP or reputation lookups.
- Added a transparent vulnerability-triage training script and a fully synthetic findings register. The identifiers, KEV flags and EPSS probabilities are invented examples, not live vulnerability data and not an official scoring scheme.
- Added a harmless YARA rule/sample pair and a regression test that runs when YARA is present.
- Added professional role-to-tool mapping, step-by-step SOC/DFIR/network/AppSec/vulnerability workflows, report templates for findings/incidents/chain of custody/risk exceptions/cloud IAM, a portfolio guide and updates to all eight career handbooks.
- Updated the service-worker cache to `cyberquest-offline-academy-v21-r29`, documentation index, README, learner handbook, analyst workstation guide, range instructions, and CI exercise commands.
- Added regression coverage for IOC extraction, synthetic vulnerability triage, local tool inventory, YARA matching, container package content and offline asset coverage.

### Verification state for the new expansion

- On 25 December, the learner ran `npm ci`, `npm run check:js` and `npm run check:python` successfully on the merged PR #6 baseline. The full `npm test` run discovered 64 Python tests: 63 passed and one Bash PTY network-isolation test failed because its nested Python command was not reliably parsed by the PTY.
- The existing `update` branch now contains a simplified `socket.connect_ex` regression check that waits for the actual result marker, plus a fix to the Nginx helper's default output-directory expansion. The corrected test has not yet been rerun by the learner.
- The new professional tool scripts, YAML/Compose builds, YARA exercise and extended CI commands still require a full test run. Earlier GitHub Actions attempts failed before recording executable job steps/logs; that is an execution blocker, not evidence that source tests passed or failed.
- The shared analyst Dockerfile still uses a floating Debian Bookworm tag and live APT repository state. Pin an immutable base-image digest and package snapshot before creating a reproducible release image/archive.
