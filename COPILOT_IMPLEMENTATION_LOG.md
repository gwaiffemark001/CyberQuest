## 26 December 2026 — complete, verifiable worked examples for code and files

### Changed

- Extended structured worked examples across the Python lessons and code/file-focused Linux, web security, Windows administration, forensics and reverse-engineering paths. Each example identifies its fictional input, exact script name, command and expected output; file-producing examples also show the result artifact.
- Added runnable Bash examples for folder navigation and text-file reading, inspecting synthetic authentication logs, setting a demonstration file mode in a disposable folder, and identifying a harmless text file despite its misleading extension. Added runnable Python examples for parameterized SQLite searches, safe HTML text encoding, synthetic log grouping, basic upload-path containment and SHA-256 evidence verification.
- Added a PowerShell example that parses synthetic Windows event JSON without querying or changing the learner's event log. The example remains host-dependent.
- Expanded `tests/test_curriculum.js` to execute curated Python and Bash examples in isolated temporary directories and assert exact output and generated files. It conditionally executes PowerShell examples when PowerShell is installed.
- Added a browser test that verifies learners see Python, Bash and PowerShell examples with their relevant fixtures or generated files, complete code, exact run commands and expected output. Bumped the offline cache to `v21-r33` so existing browser clients refresh the new course content; synchronized current cache references.

### Verification

- `npm test` passed: 93 Python tests ran (91 passed, 2 skipped because YARA and PowerShell are unavailable); the separate auth-incident test and all curriculum, study-sequence, Expert Track, career, command, content-pack, documentation, offline, Pyodide and desktop-asset checks passed.
- The curriculum test executed all curated Python and Bash examples and verified their expected output/artifacts. It explicitly reported that PowerShell examples were not executed because PowerShell is unavailable on this host.
- The new worked-example browser test passed in Chromium, Firefox and WebKit. The offline-asset suite verified the updated cache version and all 158 cached paths.

### Boundary

- PowerShell execution remains unverified on this Linux host. Examples that require a real Windows host, scanner, analyst container or other optional runtime remain subject to their existing setup and authorization boundaries.

## 25 December 2026 — repair document-reader link navigation

### Findings and changes

- Reproduced two causes of dead-looking document links: the Markdown renderer only accepted same-origin HTTP links ending in `.md`, and every accepted link opened a raw file in a new tab. That suppressed packaged script/data links, sent internal Markdown links away from the in-app reader, and excluded the Tauri custom protocol.
- The renderer now allows safe same-app `http`, `https` and `tauri` links under the application root. Markdown targets in the indexed library carry an in-reader document path; other packaged files navigate directly; only off-origin HTTPS links open a new tab with `noopener noreferrer`. Unsafe schemes and cross-origin HTTP remain rejected.
- The delegated reader handler prevents raw-file navigation for in-reader anchors. The documentation index now explains the three link behaviors.
- Added renderer tests for Tauri-origin links, local script links, external HTTPS links and path containment. The documentation suite now checks every relative inline Markdown link in all 60 packaged Markdown files for an existing in-package target. Added browser click-through coverage for an internal incident workflow and an indexed local shell script.

### Verification

- `npm test` passed: 93 Python tests ran (91 passed, 2 skipped because YARA and PowerShell 7 are unavailable); the separate auth-incident test passed; all Node curriculum, study-sequence, career, command, content-pack, documentation, offline, Pyodide and desktop-asset tests passed.
- The curriculum checks report 26 paths, 101 lessons, 93 glossary terms, 12 foundations, five Expert Track levels / 20 modules, and eight mapped career routes. The link-integrity check found no missing package-local Markdown links.
- `npm run check:js` passed. The full 63-test Playwright matrix passed across Chromium, Firefox and WebKit. Separate 60-document reader sweeps also passed in all three engines; the sweep uses a 120-second limit because opening every guide exceeds the suite's normal 30-second per-test limit.
- Focused Chromium click-throughs passed for an in-reader incident workflow and a local packaged shell script.

### Boundary

- External sites were not network-probed; their generated HTTPS links are not evidence of external availability. Custom-protocol rendering is unit-tested, but this does not replace a recipient-machine test in a native Tauri WebView.
- Structural and link checks do not constitute a subject-matter review of every lesson or manual screen-reader testing. The existing host-dependent lab limitations in `IMPLEMENTATION_STATUS.md` remain unchanged.

## 24 December 2026 — PR #2 professional analyst workstation and evidence workflow

### Changed in professional-real-world-labs

- Replaced the analyst services in both fixed Compose ranges with a shared Debian workstation image containing genuine Bash, GNU core utilities, grep, GNU Awk, sed, findutils, jq, procps, iproute2, DNS utilities, curl, Nmap, TShark, tcpdump, Python, lsof, strace and binutils. The analyst runs as UID/GID 65532, drops all capabilities, uses a read-only root filesystem and bounded tmpfs/resources, has no host mounts or engine socket, and joins only the internal training network.
- Added synthetic incident case IR-2026-014: OpenSSH auth logs, Nginx combined access logs, application JSONL, DNS events, an asset inventory and a nine-frame Ethernet PCAP. All addresses use documentation-only ranges and the domain ends in .test.
- Added Bash/Awk scripts for SSH and Nginx summary, a SHA-256 evidence manifest create/verify tool, a TShark offline PCAP summary tool, a fixed-alias TCP connect Nmap inventory script and a Python UTC timeline/correlation script.
- Corrected the Nginx parser after discovering that the timestamp and quoted request shift AWK whitespace fields; status extraction now occurs after the closing quoted request.
- Hardened the hash helper so manifests must be outside the source evidence directory and rejected paths are checked before directories are created.
- Seeded the real Bash PTY workspace with the IR-2026-014 evidence and scripts; nested evidence and tools are read-only mounts. Added a synthetic /etc identity database for whoami/id/getent/hostname while keeping the host's actual /etc, home, network and container socket out of the sandbox.
- Corrected the fixed web profile route to use an expiring server-side session cookie and object-owner check. A query-string actor cannot escalate a student session; vulnerable and protected routes remain side-by-side for teaching.
- Made the real Bash PTY the primary Command Laboratory path and collapsed the browser-only JS command simulator as an optional beginner aid.
- Updated the terminal and learner guides, both range READMEs, Docker/Podman setup, architecture/security docs, Ubuntu/Kali host guide, package manifest, documentation index, service-worker cache and Copilot continuation notes.
- Added tests for evidence/PCAP/correlation, shell summaries/hash, evidence-write rejection, Compose security policy, web sessions and Bash PTY identity/evidence mounts. Added GitHub Actions quality and container-range workflow.

- Updated the older web-lab regression test so the protected endpoint is tested with actual student/admin cookie sessions; synchronized the Office Network duplicate web-app file and added a regression assertion that the two copies remain identical.
- Removed the obsolete per-range analyst Dockerfiles so they cannot recreate the previous minimal Python-only shell. The shared workstation Dockerfile is now the single analyst image build definition.
- Updated the Office offline-preparation script to export analyst image v2 and produce a SHA-256 archive manifest.

### Local smoke checks performed

- Confirmed the saved PCAP header is valid Ethernet PCAP and contains nine complete frames.
- Ran the Nginx summary against the supplied eight-line case and confirmed counts: 2 x 401, 2 x 404, 4 x 200.
- Ran the hash helper to create and verify an external manifest; confirmed a manifest path inside the evidence source is rejected without creating its parent directory.
- Confirmed the documentation index covers all 42 Markdown files in the branch and every indexed item is included in the service-worker cache.

### Verification blocked / remaining

- GitHub Actions jobs for PR #2 end before assigning a runner: runner_id 0, no executed steps and no logs. This provides no test result and does not diagnose a source-code test failure.
- The full Python/Node suite and new Compose builds have not been executed in CI or on a live Docker/Podman host in this environment.
- Bubblewrap identity/mount tests have not yet been run on a host with the required namespaces.
- The Debian analyst base is still the floating debian:bookworm-slim tag with live APT repositories; pin the digest and package versions before producing a reproducible release/offline archive.
- The analyst container is currently entered from a separate host terminal; xterm.js still connects to the isolated Bash PTY, not to the analyst Compose container.
- The PR remains draft and unmerged. main is unchanged.

# Copilot implementation log

## 24 December 2026 — real Bash workflows instead of teaching shorthand

### Changed

- Added an explicitly realistic real-Bash section to the command laboratory. It shows standard Linux commands and explains operating-context, evidence preservation, reproducibility and workflow verification.
- Seeded every genuine isolated Bash session and reset workspace with synthetic `README.txt`, authentication and web logs, users CSV, indicators and a reports directory.
- Updated the Labs & practice card and network-range explanation so simulator commands are not described or implied as real tool syntax.
- Bumped the offline cache to `v20-r26` so updated command and terminal guidance replaces earlier browser copies.

### Verification

- The complete sidecar unittest module passed, including the real Bash workspace seed, lifecycle, host-file denial, network denial, reset cleanup and isolation boundaries.
- Command laboratory render tests passed and confirmed the real-Bash workflow content and virtual/real mode distinction.
- JavaScript/Python syntax checks, documentation checks and the 106-file offline asset manifest passed.
- The full 54-scenario Playwright matrix passed across Chromium, Firefox and WebKit in 7.2 minutes.

### Boundary

The virtual simulator is not a Bash implementation and cannot verify shell, permissions or process behavior. The real terminal is genuine Bash inside an isolated Bubblewrap sandbox on a compatible Linux host; it does not expose personal host files or network targets. Professional Nmap and host incident-response workflows require an authorized real target, the user's own host tools and organizational procedures beyond this sandbox.

## 23 December 2026 — repair stale v5 browser cache without losing progress

### Findings and changes

- The user's screenshot showed the old `v5.0` sidebar at `127.0.0.1:8000`. Process inspection confirmed that port 8000 was serving `/home/gwaiffemark/.local/share/Trash/files/CyberQuest.4`, and that copy's `index.html` is v5.0. The current project at `/home/gwaiffemark/Desktop/Projects/CyberQuest` is v6.0 and served its new navigation when launched on a separate test port. The old user-launched server and sidecar were not stopped.
- Updated the current launcher to print the exact source folder it serves. The running v5 launcher is still rooted in Trash, so use the absolute path to the current launcher after stopping that instance with Ctrl+C.
- The two focused launcher tests passed after adding the source-path banner; Python syntax and the documentation index checks passed. The full browser matrix (54 scenarios) and full functional suite also passed after the cache-refresh change.
- Added `refresh-cache.html`. It removes only the matching app-root service-worker registration and the CyberQuest cache-name prefixes; it does not delete localStorage or unrelated caches. The launcher prints a direct link when the browser remains on v5, and the learner handbook explains the recovery path.
- Bumped the offline cache name to `v20-r25`, configured worker registration to bypass HTTP script cache, and made already-controlled pages reload once when an updated worker takes control. First-time installs do not trigger this reload.
- Added a browser integration test that checks cache deletion boundaries and confirms a saved progress/notes value survives; extended launcher tests to check the helper is served and the link is printed.

### Verification

- The focused stale-cache recovery test passed in Chromium, Firefox and WebKit.
- `npm run check:js`, `npm run check:python`, the Pylance syntax check for the launcher, and the complete `npm test` suite passed (47 Python tests plus all Node suites).
- The full 54-scenario browser matrix passed across Chromium, Firefox and WebKit in 7.5 minutes.

### Learner recovery

Keep the launcher terminal open and open the printed `.../refresh-cache.html` address. Click **Refresh application files**. This repairs the old offline shell without deleting saved progress. The helper is for the browser launcher, not the Tauri desktop package.

## 23 December 2026 — final clean Debian package rebuild

### Changed

- Rebuilt the Linux/amd64 Debian installer after synchronizing the current status and continuation docs.
- Removed only Python bytecode cache directories generated by validation before packaging; confirmed the resulting package contains no `__pycache__` directories or `.pyc` files.
- Kept the full implementation status copies identical.

### Verification

- `npm run tauri:build -- --bundles deb` succeeded and produced `src-tauri/target/release/bundle/deb/CyberQuest_6.0.0_amd64.deb` (8.12 MiB). `dpkg-deb --info` confirmed amd64 and the declared Python 3, Bubblewrap, GTK 3 and WebKitGTK 4.1 dependencies. The sidecar and both Compose manifests are included.
- Extracted the package into a new temporary directory and launched it under Xvfb with isolated HOME/XDG directories. The managed sidecar bound to loopback; the exact Tauri-origin preflight returned HTTP 204, and unauthenticated diagnostics returned HTTP 401.
- Confirmed the temporary sidecar token file was deleted, the app-data directory was mode 0700, the database and log were mode 0600, and the sidecar listener was gone after the desktop parent exited.

### Remaining boundary

This was an extracted-package smoke test on the development laptop, not a clean system installation or a recipient-computer test. Authenticated UI interaction inside the actual Tauri webview, Windows MSI/provider support, Docker runtime acceptance, and manual screen-reader/visual review remain outstanding.

## 23 December 2026 — full browser and accessibility matrix

### Changed

- Expanded the laptop-height browser check to visit all 12 primary views at 960×620 and reject horizontal overflow while confirming the navigation remains scrollable.
- Corrected the Firefox keyboard-only test to traverse back from the focused skip-link target rather than expecting forward tab traversal through the page.
- Synchronized the current implementation status with final browser results.

### Verification

- The full Playwright run passed all 51 scenarios across Chromium, Firefox and WebKit in 6.9 minutes.
- All 36 primary-view axe audits (12 views × 3 browsers) and all five first-run setup steps in each browser reported zero WCAG 2.0/2.1/2.2 A/AA and best-practice violations.
- Keyboard-only skip/navigation, setup-wizard keyboard progression, no uncaught page errors, the 960×620 no-overflow checks, and desktop-origin authenticated sidecar API requests through a test native bridge passed in all three browser engines.
- A focused Chromium run of the expanded laptop viewport test also passed.

### Remaining boundary

Automated axe and keyboard checks do not establish manual screen-reader usability or visual quality. The browser API test uses a test native bridge and does not verify the authenticated user flow inside the actual Tauri webview. Recipient-machine installation, Windows/MSI/AD VM provisioning, and full Docker live acceptance remain unresolved as detailed in the status report.

## 23 December 2026 — Tauri Linux offline desktop package

### Changed

- Added Tauri 2 scaffolding and npm commands for allow-listed asset staging, desktop development and bundling. The staging script copies only the 106 `APP_FILES` entries from `sw.js`, rejects path traversal and symlink escapes, and excludes `node_modules` and other project files.
- Configured a Linux/amd64 Debian bundle, CyberQuest branding, a 1280×800 resizable window, a restrictive CSP and an empty frontend native-command permission set. The desktop shell contains the offline UI; it does not build, start or manage the Python sidecar.
- Injected a desktop-runtime marker into the staged `index.html`. In desktop mode the wizard treats the app as already running, checks bundled files instead of requiring a service-worker cache, skips service-worker registration, and identifies sidecar/container controls as unavailable. Browser-mode setup behavior remains unchanged.
- Bumped the service-worker cache to `v20-r23` so existing browser installations receive the updated application script.
- Updated the setup wizard and learner/Copilot documentation to distinguish the built Linux UI package from the still-unimplemented sidecar lifecycle, Windows installer and VM provider.

### Verification

- `npm run tauri:build -- --bundles deb` built `src-tauri/target/release/bundle/deb/CyberQuest_6.0.0_amd64.deb` (8.05 MiB). `dpkg-deb --info` confirmed amd64 and declared GTK 3/WebKitGTK 4.1 dependencies.
- The release executable remained running through a 12-second X11 launch smoke-test timeout (exit status 124 from `timeout`, not an app crash). This verifies startup persistence only, not full visual or sidecar interaction.
- `npm run check:js`, `npm run check:python`, `cargo fmt --manifest-path src-tauri/Cargo.toml --check` and the complete `npm test` passed. The suite includes 46 Python tests and all Node suites; the desktop asset test verifies all 106 staged files, including the injected runtime marker.
- Integrated browser validation reached Setup & readiness step 5 and verified the new platform/sidecar disclosures. An axe-core WCAG 2.0/2.1 A/AA and best-practice audit of that step reported zero violations.
- Served the staged desktop assets over local HTTP and checked wizard steps 1–4: it identified desktop mode, successfully fetched all five required local files, disclosed the missing sidecar, and showed container ranges as unavailable. No service-worker registration error occurred after the desktop guard was added. This is not a test of Tauri's custom protocol or a recipient installation.

### Remaining boundary

The `.deb` has not been installed or tested on a recipient computer and does not provide managed Python sidecar, isolated Bash/native Python, container-range or Windows VM functionality. Windows installers, other-browser compatibility, keyboard-only and screen-reader testing remain outstanding.

## 23 December 2026 — first-run setup wizard and desktop accessibility pass

### Changed

- Added a five-step first-run setup wizard that opens automatically the first time CyberQuest is used at a local app address. Learners can follow the sequence or skip it and reopen it later; the choice is stored only in local browser storage.
- Added a local offline-readiness check for the service-worker controller and five essential assets: app shell, application script, stylesheet, Pyodide worker and Pyodide loader. Missing assets produce an explicit retry instruction.
- Connected optional Linux sidecar and fixed container-range checks to the wizard, while clearly stating that Windows/Active Directory VM provisioning and Tauri installers are not implemented. The wizard does not install packages, alter system settings or claim an unverified runtime is ready.
- Replaced clickable non-native track and mission article roles with native, named buttons, added section headings to fix heading-order failures and retained click-to-open behavior.
- Bumped the service-worker cache so existing offline installations receive the wizard and accessibility fixes. Updated the learner guide, README, package manifest, setup checklist, continuation instructions and synchronized status copies.

### Verification

- `npm run check:js` and `npm run check:python` passed.
- `npm test` passed all 46 Python tests and every Node suite, including documentation, offline asset and Pyodide runtime checks.
- Integrated desktop browser tests confirmed the wizard appears on first launch, skip is saved and Overview remains after reload, the wizard can be reopened, and offline verification found all five assets with an active service worker.
- axe-core WCAG 2.0/2.1 A/AA and best-practice audits reported zero violations on 12 primary views, the mission board and all five setup steps. Track and mission buttons also opened their intended destinations.
- The temporary browser-test server was stopped after testing.

### Remaining verification boundary

Docker runtime, Windows/Active Directory VMs and Tauri installers remain untested or unimplemented. Keyboard-only, screen-reader, visual-regression and additional-browser testing remain necessary; the axe audit is not a substitute for those checks.

## 23 December 2026 — Blue-team Incident range and in-app guide integration

### Changed

- Added a fixed three-container Blue-team Incident Compose range with a loopback-only dashboard, internal synthetic sign-in event service and analyst workstation. The dashboard and event data are read-only; the analyst scripts produce the expected connectivity and triage summaries.
- Generalized the authenticated sidecar's fixed range catalog and lifecycle policy to support exactly `office-network` and `blue-team-incident`, with per-range ports, process limits and readiness probes. The sidecar still rejects arbitrary Compose paths, commands, images, mounts and networks.
- Pinned the common Python base image by digest for the packaged x86_64 target. Increased retry/readiness windows after live startup showed the constrained dashboard can take more than ten seconds to bind; timeout probes are retried, and failed isolation/readiness still causes cleanup.
- Added the Blue-team learner README, offline image save/load instructions, documentation-index entry, in-app guide control, cached dashboard assets and focused analyst/dashboard tests.
- Fixed the in-app guide action so it loads the document index when needed and navigates to the document-reader view when invoked from Labs & practice.
- Updated the consolidated learner guide, setup checklist, Copilot continuation docs, architecture, package manifest, implementation status and synchronized status/handoff copies to distinguish both verified ranges from remaining Docker/VM/Tauri work.
- Bumped the service-worker cache for the updated package.

### Verification

- Both Compose manifests passed Podman Compose configuration validation.
- Rootless Podman 4.9.3 / `podman-compose` 1.0.6 live checks passed for both ranges on the current x86_64 Linux host. Office Network web and internal records were reachable; Blue-team Incident returned nine synthetic events with six failed sign-ins and two fictional accounts. Both analysts reached only their fixed services.
- Verified for both ranges: internal-only networks, intended loopback-only published endpoint, no published internal services, UID/GID 65532, zero effective capabilities, read-only roots, `no-new-privileges`, and enforced cgroup process limits. The sidecar stopped each range after the checks.
- The full `npm test` suite passed all 46 Python tests and every Node suite. `npm run check:js` and `npm run check:python` passed.
- The document reader showed 38 indexed guides and opened the Blue-team README directly from the Labs card after a fresh page load. With networking disabled, the service-worker cache returned HTTP 200 for the app shell, app script, consolidated handbook, Blue-team README and dashboard script; the 106-path offline manifest also passed.

### Remaining verification boundary

Docker runtime and recipient computers remain untested. Windows/Active Directory VM provisioning and Tauri installers remain unimplemented because their provider/toolchain and licensed guest media are unavailable. Broad browser compatibility, keyboard-only and screen-reader accessibility coverage remain incomplete.

## Rootless Podman range verification and PID enforcement

### Changed

- Added a Podman-specific runtime enforcement step because the installed `podman-compose` 1.0.6 provider omits Compose `pids_limit` when creating containers. The sidecar now uses `podman update --pids-limit` for the fixed web/records/analyst services and reads each live `/sys/fs/cgroup/pids.max` before reporting startup success.
- Added a fail-closed startup readiness check: the analyst must reach both fixed service aliases, and the web endpoint must accept a loopback connection. The sidecar stops the range if limits or readiness cannot be verified.
- Rejected a proposed `nproc` ulimit fallback after a real startup test showed it constrained the shared host user and prevented container creation.
- Updated learner setup instructions, package manifest, README and both synchronized implementation-status documents with tested Podman steps and remaining limitations.

### Verification

- Rootless Podman 4.9.3 and `podman-compose` 1.0.6 were exercised on the current Linux host.
- Effective cgroup PID limits read from inside the containers: web `64`, records `48`, analyst `48`.
- The web target returned HTTP 200 and rendered the synthetic records response; the analyst reached both `web:8080` and `records:9000`.
- Confirmed the training network is internal, only the web target has a loopback-published port, all containers use UID/GID 65532, effective capabilities are zero, roots are read-only and `no-new-privileges` is enabled.
- `npm run check:js`, `npm run check:python` and `npm test` passed. The Python suite passed all 39 tests; every Node suite passed.
- The sidecar stopped the range after verification. Docker runtime, other host environments, Windows/AD VMs, Tauri installers, broad accessibility testing and a full offline-browser reload remain unverified or unimplemented.

## 22 December 2026 — guided study sequence and learner-guide consolidation

### Changed

- Added a prerequisite-closed study route across the 12 shared foundations and all eight specialist careers. Future course and Expert Track modules stay locked until their earlier checkpoints pass; completed modules can be reviewed.
- Added visible Study sequence and Setup & readiness pages. Setup checks report browser and optional authenticated sidecar capabilities without installing packages or modifying host settings.
- Consolidated the eight separate learner setup and troubleshooting Markdown files into `LEARNER_HANDBOOK.md`, made it the default in-app document, indexed all 37 remaining Markdown documents and removed stale standalone links.
- Updated service-worker cache version to `cyberquest-offline-academy-v20-r4`, including the handbook and study-sequence helper. Corrected the visible application version from v5.0 to v6.0.
- Updated README, setup checklist, implementation status and this log to distinguish current-host results from unverified recipient-machine integrations.

### Verification

```text
npm run check:js
PASS

npm run check:python
PASS

npm test
PASS — 33 Python unittest cases, including isolated Bash PTY and native Python isolation.
PASS — curriculum, Expert Track, career routes, challenge content, content packs and safe rendering.
PASS — study-sequence order, career route closure, access locking, review and cycle/missing-module rejection.
PASS — 37-document index/search and 92 cached offline assets.
PASS — Pyodide local runtime, web workshop HTTP routes and container manifest policy.
```

Integrated-browser desktop smoke checks confirmed the foundation view exposes only the first checkpoint, future modules are disabled, career selection is locked before foundation completion, all 37 Markdown documents are indexed, the learner handbook opens and searches by topic, and the setup-readiness page renders. The browser registered and activated its service worker. A full offline browser reload, accessibility audit and broad browser matrix remain unverified. Docker/Podman runtime, Windows/Active Directory VMs and Tauri builds remain unavailable or unimplemented on this host.

## 22 December 2026 — v4 content and reliability pass

### Inspected

- Existing application is a static browser/PWA project with `index.html`, `styles.css`, `app.js`, `course.js`, `range.js`, `command-lab.js` and `sw.js`.
- Original browser terminal uses a JavaScript in-memory filesystem. It does not invoke a host shell or access the network.
- Existing range is a deterministic fictional simulator, not a real Nmap/network environment.
- Python scripts are genuine local scripts but the browser does not execute Python.

### Changed

- Added the expanded academy and Python curricula, bringing the content catalogue to 26 pathways.
- Added four-level explanations, study markers, path search, coverage labels, glossary search and JSON course-pack import/export.
- Added 120 further command challenges on top of the original 16 (136 total), including task steps, expected outcomes, graduated hints and solution/practice details.
- Added simulated `id`, `date` and `uname` commands; responses are synthetic and clearly labelled.
- Fixed Python exercises 02 and 03 counting logic, and corrected report newlines in exercises 04 and 05.
- Added test suites for Python script execution, curriculum structure, command challenge definitions, rendered simulator controls, content-pack validation and offline asset paths.
- Added beginner walkthroughs for all six Python exercises, inline glossary links that preserve lesson position, corrected outdated v3 descriptions in the README and added novice-oriented run instructions in the academy UI. Hardened virtual-filesystem file lookups against inherited JavaScript object properties.
- Preserved the complete user-supplied implementation directive in `COPILOT_FULL_SPECIFICATION.md` and added the laptop-specific Copilot handoff.

### Verification

Executed in the packaged project directory on 22 December 2026:

```text
npm run check:js
PASS — all 9 JavaScript files passed Node syntax checks.

npm test
PASS — 7 Python tests: six Python-lab integration tests plus local HTTP asset-delivery smoke test.
PASS — curriculum checks: 26 paths, 101 lessons, 93 glossary terms.
PASS — command-content checks: 117 additional authored challenges; 136 total including the original 16 and three system-information tasks.
PASS — command-lab rendering checks: all 136 tasks and instruction/solution controls found.
PASS — content-pack checks: schema, persistence, conflict, size, prerequisite-cycle and executable-field rejection.
PASS — rendering-safety/glossary checks: imported HTML/script-like text is escaped, code remains inert, and glossary term links open definitions without navigating away.
PASS — offline asset checks: script dependency order and 47 cached paths verified.
PASS — `python -m py_compile labs/python/*.py labs/python/solutions/*.py`: all six labs and all supplied reference solutions compile.
```

The final package passed the checks above after the inline glossary-link implementation. The tests are source-level and script-level checks. They are not a browser end-to-end test. Chromium in this environment could not reliably launch even a trivial page, so visual rendering, accessibility, responsive layout and browser-console behavior remain NOT VERIFIED and are explicitly assigned to the laptop Copilot pass. Desktop builds, real container isolation, PTY, Pyodide, SQLite migration, and VM-provider tests are also NOT TESTED here.

## 22 December 2026 — foundation and secure-sidecar continuation

### Changed

- Added v2 browser progress migration and export/restore UI in `app.js`.
- Added a standard-library SQLite sidecar under `sidecar/cyberquest_sidecar.py`.
- The sidecar binds only to loopback, generates a per-launch bearer token, validates loopback origins for mutations, applies rate limits and expires sessions.
- Added SQLite migration, progress save/load, backup/restore and provider capability reporting.
- Added direct and HTTP sidecar tests.

### Verification

```text
npm run check:js
PASS

npm run check:python
PASS

npm test
PASS — 11 Python tests plus 6 Node test groups.
```

Live loopback verification:

```text
python3 sidecar/cyberquest_sidecar.py --host 127.0.0.1 --port 18765 ...
PASS — capability endpoint returned linux/x86_64
PASS — Docker=false, Podman=false, Tauri=false, realPty=false
PASS — missing bearer token returned HTTP 401

python3 -m http.server 18766 --bind 127.0.0.1
PASS — /index.html returned HTTP 200
PASS — /app.js returned HTTP 200
```

### Not verified

- Browser keyboard, visual layout and screen-reader behavior remain NOT VERIFIED.
- Docker/Podman isolation, PTY attachment, Pyodide, native isolated Python and VM lifecycle are NOT TESTED.
- Tauri installers and sidecar packaging are NOT BUILT because Cargo/Tauri are absent.
- Provider lifecycle routes are capability-gated and tested unavailable; they are not container or VM implementations.

## 22 December 2026 — v5 career structure, Bash onboarding and verification pass

### Inspected

- Inspected the newly supplied `CyberQuest.zip` from Copilot rather than assuming the previous v4 files were current.
- Confirmed the new archive included a standard-library sidecar, SQLite persistence and migration/backup, Bubblewrap-backed Python and genuine Bash PTY provider code.
- Confirmed Bash PTY and Python sandbox tests are host-dependent; this environment has no usable Bubblewrap namespace capability, so eight runtime tests are skipped here.
- Found that the previous navigation still presented courses and practice tools in a scattered structure and that users had not been shown how to set up real isolated Bash.

### Changed

- Reorganized navigation and learning views into shared foundations, career selection, a focused selected-career workspace, dedicated learning resources, and a labs/practice hub.
- Added a stable 12-module shared foundation order. Career routes reuse the common foundation module IDs and then show only the selected career's specialist module IDs.
- Added eight role pathways (SOC, authorized penetration testing, DFIR, application security, cloud security, GRC, security engineering and vulnerability management), each with six curated resources, five staged practical activities with evidence expectations and five portfolio project suggestions.
- Added 40 plain-language tool guides explaining what tools do, how beginners can start and how to use them safely.
- Added `REAL_LINUX_BASH_GUIDE.md` with exact beginner setup, terminology, local HTTP-server and sidecar commands, token handling, first Bash practice commands, cleanup and troubleshooting.
- Added `CAREER_PATHS_AND_RESOURCES.md` documenting the foundation order, role comparison, study method and resources.
- Added inline links to the Bash beginner guide, Ubuntu command-line tutorial and GNU Bash manual in the command laboratory.
- Added scoped route progress indicators; foundations and career views now use their own module denominators rather than full-academy totals.
- Added career data and both learner guides to the service-worker cache and incremented the cache version to v13.
- Updated README, architecture, terminal, Linux/Windows installation, sidecar, troubleshooting and documentation-index files to match the actual implementation.
- Updated the Copilot handoff to finish/verify the current PTY and sidecar rather than recreate them.
- Added `tests/test_career_paths.js`, validating foundation IDs, career-to-module mappings, resource guidance fields, practical steps, projects and all tool guides.

### Verification performed

```text
npm run check:js
PASS

npm run check:python
PASS

npm test
PASS — 19 Python tests total; 11 passed, 8 skipped because Bubblewrap PTY/Python namespace execution is unavailable in this environment.
PASS — 26 course modules/pathways, 101 lessons and 93 glossary terms.
PASS — 12 common foundations, 8 careers, 48 curated resources, 40 practice stages and 40 tool guides.
PASS — 136 command challenges and their required instructions/solution controls.
PASS — content-pack validation and imported-content rendering safety.
PASS — 52 offline cache paths and script dependency order.
```

### Remaining verification boundary

No browser end-to-end visual test was performed in this pass. The real Bash and Python sandbox runtime tests were skipped because the current test host lacks usable Bubblewrap namespace execution. The new guide must be followed on the learner's supported Linux laptop, and all skipped runtime tests must be run there. Tauri, Docker/Podman, Pyodide, VM providers, Windows Bash, vulnerable local web targets and full career-content authoring remain outstanding.

This is a historical v5 checkpoint from before the host's Bubblewrap capability was available and before xterm.js was integrated. Its skipped-test counts were superseded by the later 22 December terminal verification entry below.

## 22 December 2026 — isolated PTY lifecycle fix and xterm.js integration

### Changed

- Fixed a Bash PTY lifecycle defect caused by Bubblewrap `--die-with-parent` binding to the short-lived HTTP handler thread. Added a persistent dedicated launcher worker and wait for the real shell prompt before returning a successful session.
- Moved resource-limit initialization out of `preexec_fn` in the multithreaded sidecar and into the sandboxed PTY bridge.
- Added pinned xterm.js 5.5.0 and addon-fit 0.10.0; vendored their JS/CSS and MIT licence notices for offline use and cached these assets in service-worker v15.
- Replaced the line-oriented Bash display with xterm.js, connected to the genuine authenticated PTY API for input, output polling and resize. The command simulator remains a separate safe mode.
- Hardened terminal client lifecycle during reset/stop/destroy: invalidate stale poll generations, wait for pending input/output requests, discard stale queued keystrokes, restore polling after terminal remount/reset, enforce the 4 KiB UTF-8 request limit and surface failed input rather than retrying an ambiguous request.
- Updated the learner guide, architecture, sidecar notes, troubleshooting, README, setup checklist, next steps, review report and implementation status to distinguish implemented from target-browser/laptop-verified behavior.

### Verification

Host: Ubuntu 24.04.5 LTS, x86_64, Linux 7.0.0-44-generic, Python 3.12.3, GNU Bash 5.2.21, Bubblewrap 0.9.0, Node 24.23.0, npm 11.21.3.

```text
npm run check:js
PASS

npm run check:python
PASS

npm test
PASS — 19 Python tests, no skips; includes Bash PTY/Python runtime, lifecycle and isolation boundary checks.
PASS — curriculum, career, command-lab, content-pack/render safety and offline asset checks.
PASS — xterm JS/CSS/fit addon and licence files are locally present and cached.
```

### Browser smoke verification

Served the active workspace on `127.0.0.1:18769` and a fresh authenticated sidecar on `127.0.0.1:18770`. Using the integrated browser, connected xterm to a real Bubblewrap Bash PTY, entered `printf 'browser-pty-ok\n'` and observed the output, changed the browser viewport to exercise fit/resize, reset the shell, entered `pwd` and observed `/workspace`, then destroyed the session. The session was cleaned up successfully.

### Remaining verification boundary

- Comprehensive responsive/visual review, keyboard-only navigation, screen-reader/accessibility review, browser-console audit and full-screen application behavior remain NOT VERIFIED.
- Linux behavior on the learner's own laptop is NOT VERIFIED, even though the same test suite passed on this execution host.
- Full-screen applications, multiple terminal tabs, Docker/Podman cyber ranges, vulnerable local web targets, Windows/AD VMs and Tauri installers remain outstanding.

## 22 December 2026 — bundled offline Pyodide worker

### Changed

- Pinned Pyodide 0.29.3 and added its locally vendored runtime loader, WebAssembly engine, standard-library archive and package lockfile (12.6 MB unpacked), plus MPL-2.0 licence/attribution. No CDN is used.
- Added a browser-only runner to the existing Python course editor. It reuses the source/input editors but has separate status/output and distinct copy explaining the WebAssembly virtual filesystem versus Bubblewrap OS isolation.
- Added `pyodide-worker.js`: local-only runtime/sample loading, virtual `/workspace` with fictional course data, Python stdin/stdout/stderr, no exposed JavaScript globals, 60-second initialization limit, 1/2/5-second execution limits, 64 KiB output limit and bounded source/input.
- Stop and timeout terminate the Worker; reset discards the interpreter, variables and virtual files. The existing native Python runner remains unchanged and is still the OS-isolated mode.
- Added Pyodide runtime/asset tests, added the worker/runtime/licences to the service worker and bumped the cache to v16. Updated user, offline, architecture, security and Copilot docs.

### Verification

```text
npm run check:js
PASS — application and worker syntax.

npm run check:python
PASS — sidecar, exercises and reference solutions compile.

npm test
PASS — 19 Python tests, no skips; all curriculum, career, lab, safety and offline checks.
PASS — offline asset manifest: 69 same-origin paths, including Pyodide runtime, worker and licence.
PASS — actual Pyodide runtime in Node: Python execution, stdin/stdout, virtual files and hidden JavaScript globals.
```

In the integrated browser, verified a Python `input()` program and output; a Python division-by-zero traceback; manual Stop and forced one-second timeout termination. With service worker active and browser network disabled, a fresh WebAssembly worker initialized from cached runtime assets, read the fictional `sample_auth.log` and printed its line count. The browser workspace was reset afterward.

### Remaining verification boundary

- The Pyodide worker is an offline learning runtime with a virtual filesystem, not a security boundary equivalent to Bubblewrap. It does not expose host files or JS globals and has no third-party package downloader configured.
- Comprehensive accessibility/responsive testing, Windows browser verification, learner-laptop verification, Docker/Podman ranges, vulnerable web targets, Windows/AD VMs and Tauri packaging remain outstanding.

## 22 December 2026 — capability and learner-copy follow-up

- Corrected the authenticated sidecar capability response: the locally bundled Pyodide runtime is now reported as available. Added a unit-test assertion for this flag.
- Clarified in the Python lesson, practice hub and system-status copy that offline browser Python does not require the Linux sidecar; native Bubblewrap Python remains a separate optional mode.
- Updated the Python lab documentation index and research note to describe the actual offline runtime and its standard-library-only scope.

## 22 December 2026 — searchable documentation, launcher and offline-cache repair

### Changed

- Added the searchable in-app Markdown reader and catalogued all 31 project documents in `DOCUMENTATION_INDEX.md`. The renderer escapes raw HTML, allows only HTTPS and in-app Markdown links, and safely formats the Markdown features used by the guides.
- Added `SETUP_GUIDE.md` with first-run instructions for another computer, supported browser-only startup across Linux/Windows/macOS, optional native Linux setup, offline use, verification and troubleshooting.
- Added `launch_cyberquest.py` as the one-command loopback launcher. On Linux it starts the local site and the existing sidecar; `--web-only`, `--no-browser`, alternate ports and Ctrl+C shutdown are supported.
- Added launcher integration tests for loopback web/sidecar startup, token permissions (`0600`), authenticated capability retrieval and shutdown. The launcher now flushes readiness messages so startup errors/status are visible when output is captured or redirected.
- The first real browser offline test found that service-worker installation failed because `vendor/pyodide/NOTICE.md` appeared twice in the precache list. Removed the duplicate, added a uniqueness regression check and bumped the cache to v18 (75 unique assets).
- Corrected inline formatting inside Markdown link labels and added a regression assertion.

### Verification

```text
npm run check:js
PASS

npm run check:python
PASS

npm test
PASS — 21 Python tests; all passed with no skips.
PASS — all Node curriculum, career, command-lab, content-pack, rendering, documentation, offline-asset and Pyodide checks.
PASS — 31 indexed Markdown files and 75 unique offline assets verified.
PASS — launcher starts the browser site and Linux sidecar on loopback; token is mode 0600; authenticated capability endpoint works; Ctrl+C shuts down both.
```

In the integrated browser, confirmed the documentation library lists 31 documents, searches/selects the new setup guide, and renders it. With service-worker v18 activated, disabled network access, reloaded the app from cache and fetched/rendered `SETUP_GUIDE.md` offline. This is a local current-browser test, not a verification on the learner's separate computer.

### Remaining work and boundaries

- The in-app Markdown reader supports a safe subset, not every CommonMark extension.
- The learner's own browser profile and laptop have not been independently verified.
- Comprehensive keyboard, screen-reader, responsive-layout and accessibility automation remains outstanding.
- Docker/Podman cyber ranges and vulnerable targets, Windows/Active Directory VMs, Tauri packaging/installers, first-run system diagnostics and further in-depth course material remain unimplemented or unverified. Installing their toolchains alone would not implement these features.


## v6 work completed in this package — 22 December 2026

- Inspected the actual uploaded v5 project and the five-stage `EXPERT_TRACK.md` outline. Replaced a plain outline-only learning experience with the in-app `expert-track.js` curriculum and UI route.
- Authored 20 Expert modules across five levels, including four explanation layers, practical workflows, lab type/topology/reset/boundary, evidence and pass criteria, assessments and mappings to all eight existing career IDs.
- Expanded eight original offline career handbooks and indexed them for the in-app Markdown reader.
- Added a synthetic-data local vulnerable web workshop with vulnerable/fixed comparisons, loopback binding and a script/network-disabled reflection preview.
- Added a hardened three-container Compose range (web, records, analyst) using an internal-only network and loopback-only published web port.
- Added sidecar endpoints for an allow-listed range catalogue and fixed start/stop/reset/status operations; browser-side controls are wired to the local authenticated sidecar API.
- Added a Copilot handoff describing the next real Windows/AD VM, richer range-provider, platform packaging and acceptance-test tasks.
- Added automated tests for Expert content, web workshop behavior and container manifest policy.
- Environment boundary: no Docker or Podman engine was present, so no container startup test or network isolation runtime test was claimed. Full VM, AD and Tauri desktop installation remain machine-dependent.


## v6 implementation — 22 December 2026

- Inspected the uploaded v5 source archive and the original `EXPERT_TRACK.md`, which was a five-stage outline rather than a complete expert curriculum. Preserved the existing application and expanded the outline into 20 original modules across five levels in `expert-track.js`, with eight career mappings and four teaching depths per module.
- Integrated the Expert Track into app navigation, lesson rendering, local completion state, progress display and backup/restore.
- Expanded all eight local career handbooks and added each handbook to the searchable document index and service-worker cache.
- Added the loopback-only local web security workshop with synthetic in-memory records and vulnerable/fixed demonstrations; automated HTTP tests cover the core routes.
- Added the packaged three-container Office Network Compose scenario and the sidecar's fixed-ID authenticated lifecycle endpoints. Static policy tests cover isolation markers, rejected manifests, unknown IDs and no-engine behavior.
- Added the Copilot host-dependent handoff and updated current package/setup/status documentation.
- Final `npm test`: 33 Python tests discovered; 25 passed and 8 skipped because Bubblewrap PTY/namespace execution was unavailable in the build environment. All subsequent Node suites passed, including curriculum, Expert Track, careers, 122 visible command challenges, content packs/render safety, 44-document index, 98 offline paths, Pyodide assets and runtime.
- Docker/Podman were not installed here: the Compose range source is included but its live runtime and isolation were not verified. Windows/AD VM providers and Tauri installers remain unimplemented and are explicitly documented.

## 25 December 2026 — professional toolkit, job workflows and PTY regression follow-up

### Implemented on the existing update branch

- Fixed the Nginx summary script's default output path so Bash expands its positional-parameter default correctly. Added a regression test that uses a temporary TMPDIR and verifies the report path and status counts. This addresses the learner's unexpected untracked `${2:-/` path.
- Simplified the PTY network-isolation regression command to use Python's `socket.connect_ex` rather than a nested quoted `exec("try...")` string. The test waits for the explicit `network-blocked` marker instead of assuming that a prompt means the multi-line shell command finished.
- Added `tool-inventory.py`, a fixed-allow-list, local-only inventory that records installed and optional tool versions without invoking a shell or contacting external services.
- Added `ioc-extract.py`, which extracts candidate IP addresses, domains and URLs from local logs and records distinct evidence line numbers without DNS or reputation lookups.
- Added `vulnerability-triage.py` and a fictional `SIM-` findings register. Its P1–P4 logic is transparent teaching logic only; every output requires analyst validation and the fields named EPSS/KEV are explicitly synthetic.
- Expanded the shared Debian analyst image with Git, ripgrep, SQLite and YARA; included the synthetic vulnerability register; added a harmless YARA training marker and a YARA test that skips when the optional host binary is absent.
- Added professional toolkit/resource guidance, eight role-specific career handbook extensions, SOC/DFIR/network/AppSec/vulnerability workflow guides, evidence/incident/risk/cloud templates, and a portfolio assessment guide.
- Updated the documentation index, README, learner handbook, analyst workstation and Docker guides, career overview, Expert Track guide, service-worker cache and container CI exercises.

### Verification boundary

Historical baseline only: the learner's 25 December run against merged PR #6 passed JavaScript syntax, Python compilation and shell syntax; 63/64 Python tests passed. The corrected PTY marker and Nginx path regression have since passed the full 93-test recipient suite recorded in the later host-acceptance section.

The local Git status showed an untracked path beginning `${2:-`, caused by the escaped Bash parameter expansion that has now been fixed. The generated path was not deleted automatically; remove that exact generated path from the local project root only after confirming it contains no learner data.

The CI workflow has been extended to run the tool inventory, IOC extractor, synthetic vulnerability triage and YARA marker check inside the analyst container. These are not marked passed until GitHub Actions or a local Docker/Podman run actually executes them. The new base image is not yet digest/APT-snapshot pinned. In-app xterm.js to Compose analyst-container PTY, Windows/AD virtualization and clean-recipient desktop/runtime validation remain distinct future integration tasks.


## 25 December 2026 — in-app analyst terminal, Windows/AD lab, reproducible image and recipient handoff

The following source work is on the existing `update` branch. This section supersedes older implementation-log notes which described these same features as not implemented. The initial "Verification boundary" below was written before this session's host acceptance; its status is superseded by the acceptance results that follow.

### Implemented in source

- Added `AnalystContainerTerminalManager` and authenticated range-scoped terminal routes in `sidecar/cyberquest_sidecar.py`. The Command Laboratory xterm.js selector now targets either allow-listed analyst service; the browser cannot choose arbitrary Compose paths, container IDs, host commands, mounts or engine sockets.
- Connected the terminal selector to range-status checks and session routes for input/output, PTY resize, Stop, Reset and Destroy. The range manager Reset is required to discard the analyst container's bounded temporary filesystem.
- Added the real manual Windows/AD VM lab under `labs/windows-ad/`: private no-forwarding libvirt network, fixed DC/client VM creation helper, Windows Server AD DS promotion, fictional directory object seeding, Windows client join, read-only directory audit and exercises. Windows installation media and licenses are learner-supplied. There is no browser-side or sidecar VM manager.
- Pinned the shared analyst image to the official Debian Bookworm 12.15 linux/amd64 manifest digest `sha256:89752e4ca018819124905ecbc6990f385c0e2aab3b7cf7ccb104d7ad3fc5ab5b`, pinned the Debian APT snapshot to `20261218T000000Z`, and added an image build manifest with exact installed package versions.
- Expanded the Tauri resource mapping for the shared analyst Docker build context, evidence/scripts, Compose ranges and Windows/AD lab; updated the offline cache to v21-r32; removed stale cache entries for deleted per-range analyst Dockerfiles.
- Added static regression tests for analyst terminal policy, Windows/AD network/script safety, pinned image configuration, desktop resources and the recipient verification helper.
- Added `scripts/verify-recipient-machine.sh` with exact local checks and optional runtime, desktop and browser stages. It makes no privileged host changes.

### Verification boundary

- Historical pre-acceptance note only: the earlier PR #6 baseline result was 63/64 Python tests; it does not represent the checks recorded below.
- GitHub Actions push run `51679864074` ended before runner assignment, with no job steps or logs. That is not a source-test result.

### Host acceptance results

- `bash scripts/verify-recipient-machine.sh --runtime podman` passed on Ubuntu 24.04.5 x86-64 with rootless Podman 4.9.3 and Compose 2.40.3. The run completed JS/Python/shell checks, project tests and desktop-asset validation; 93 Python tests ran (91 passed, 2 skipped because YARA and PowerShell 7 are unavailable).
- Both `linux/amd64` analyst images built and their in-image manifests were read. Both record Debian base digest `sha256:89752e4ca018819124905ecbc6990f385c0e2aab3b7cf7ccb104d7ad3fc5ab5b`, APT snapshot `20261218T000000Z`, and exact installed package versions.
- Both ranges started through the CyberQuest UI. Live inspection confirmed loopback-only ports 8088/8090, internal networks, non-root identity 65532, zero effective analyst capabilities, no-new-privileges, read-only roots, no host bind mounts, and effective analyst PID/CPU/memory limits. Office PTY resize returned 22x71; Ctrl+C and Stop/Reset/Destroy worked. Blue-team analyst returned the expected synthetic 9-event, 6-failure triage; cross-range and malformed requests were rejected. Both ranges were stopped with no app-owned containers left running.
- `npm run test:browser -- --reporter=dot` passed 57 tests across Chromium, Firefox and WebKit. The stale-cache test now waits for service-worker readiness, avoiding the race seen in the first full run. `cargo fmt --check --manifest-path src-tauri/Cargo.toml` passed.
- Docker Engine could not access `/var/run/docker.sock`; no permission or daemon changes were made. `/dev/kvm` is present, but libvirt/QEMU/OVMF/swtpm/PowerShell tools and licensed Windows ISO paths were unavailable, so no Windows VM/domain was created.
- The current Linux .deb (8.24 MiB) was rebuilt and inspected from the final v21-r32 source: 93 packaged resource files, all required lab assets, and zero generated .pyc files. The extracted app started its managed sidecar on loopback under Xvfb and the port closed after app-process shutdown. It was not installed on a separate clean recipient. The actual Tauri WebView's complete authenticated analyst workflow, manual screen-reader/visual review, and Windows MSI build/install remain unverified.
