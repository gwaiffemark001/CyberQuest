# CyberQuest v6 — package manifest and verification

Package snapshot: 23 December 2026

## Original professional workstation follow-up (24 December 2026)

This manifest records the original v6 archive snapshot above. PR #5 and PR #6 have since been merged into main. The next professional-toolkit expansion is proposed from the existing update branch; no new release ZIP or desktop package has been built from it.

PR #2 adds a shared Debian analyst workstation (new image tags ending in :2.0), synthetic IR-2026-014 evidence and PCAP, real Bash/Awk/hash/Nginx/PCAP/Nmap/correlation workflows, a stronger server-session authorization example, a synthetic /etc and read-only evidence/tool mounts for the Bash PTY, an Ubuntu/Kali host guide, revised offline cache/docs, and new regression/CI coverage.

Earlier GitHub Actions jobs failed before a runner was assigned (no executed steps or logs). The latest learner run passed JavaScript syntax checks and Python compilation, but one of 64 Python tests failed in the PTY network test; a corrected regression test is awaiting rerun. The new Compose images have not yet passed a complete live runtime validation. The new Debian analyst base is tag-based (debian:bookworm-slim) and must be digest-pinned with package versions before a reproducible release/offline archive is created. See IMPLEMENTATION_STATUS.md and COPILOT_NEXT_STEPS.md for the current implementation and verification boundary.


This archive contains the updated CyberQuest v6 source tree, including the preserved academy, Expert Track integration, expanded career materials, local web security workshop, two fixed multi-container range scenarios, offline assets, local Python runtime and tests.

## Principal additions

- `expert-track.js`: 20 expert modules across five levels, mapped to eight existing career routes.
- `EXPERT_TRACK.md`: learner-facing guide to the integrated expert curriculum.
- `career-resource-packs/`: eight offline handbooks plus an index.
- `labs/web-security-lab/`: loopback-only vulnerable/fixed HTTP workshop with synthetic records.
- `labs/ranges/office-network/`: fixed three-container Office Network scenario.
- `labs/ranges/blue-team-incident/`: fixed synthetic identity-incident triage scenario.
- `sidecar/cyberquest_sidecar.py`: authenticated local API and fixed-manifest lab lifecycle manager.
- `study-sequence.js`: prerequisite-closed ordering and gates for foundations, career courses and the Expert Track.
- `LEARNER_HANDBOOK.md`: consolidated first-run, chronological study, offline, lab and troubleshooting guide; opened by default in the app document reader.
- Five-step `Setup & readiness` wizard: verifies local offline assets, guides optional authenticated sidecar/container checks, and identifies unavailable VM/desktop features without installing software or changing host settings.
- Tauri 2 Linux/amd64 offline shell: strict allow-list asset staging in `scripts/build-desktop-frontend.js`, zero frontend native-command permissions, restrictive CSP and a generated CyberQuest icon. The `.deb` is built at `src-tauri/target/release/bundle/deb/CyberQuest_6.0.0_amd64.deb`; it does not manage the Python sidecar.
- `COPILOT_EXPERT_RANGE_HANDOFF.md`: detailed host-dependent implementation and verification handoff.
- `IMPLEMENTATION_STATUS.md`: authoritative verified status and limitations.

## Preserved components

- 26 curriculum modules, 101 lessons and 93 glossary terms.
- Eight career paths and 48 curated resources.
- 122 distinct visible command simulator challenges after duplicate filtering.
- Six Python practice scripts and fictional datasets.
- Locally bundled Pyodide 0.29.3 and xterm.js assets.
- Linux sidecar with existing Bash PTY/Bubblewrap implementation, subject to compatible host requirements.
- SQLite progress and local backup/restore infrastructure.

## Verification

The recorded checks are in `IMPLEMENTATION_STATUS.md`. The syntax, 47-Python-test, Node-test, 38-document index, 106-path offline asset, and Pyodide results below describe the 23 December v6 package snapshot. They do not validate PR #2's newer shared Debian analyst image, additional shell scripts or updated sidecar. Those new changes require the current CI suite and live host verification. Desktop browser smoke checks cover the initial foundation lock, career-selection lock, handbook rendering/search and Blue-team guide navigation. With networking disabled, the browser returned HTTP 200 for the app shell, app script, consolidated handbook, Blue-team guide and dashboard script.

Historical v6 runtime check: rootless Podman 4.9.3 with `podman-compose` 1.0.6 was used to start both earlier ranges on the then-current x86_64 Linux host. Live reachability, internal networking, loopback-only publication, effective cgroup PID limits, UID/GID, capabilities, read-only roots and no-new-privileges were verified. Docker Engine built and ran both projects; internal analyst/service HTTP passed, but neither published host port worked and the Blue-team dashboard health remained `starting`, so Docker runtime acceptance is partial. The complete 54-scenario Playwright matrix passed across Chromium, Firefox and WebKit, including axe audits, keyboard-only checks, 960×620 viewport checks and progress-preserving stale-cache recovery. Manual screen-reader/visual review and recipient-computer verification remain. The Linux Tauri `.deb` manages the bundled sidecar; extracted-package startup, API CORS/auth, private app-data permissions, token deletion and parent-exit cleanup passed on this development host. Clean recipient installation, authenticated UI interaction in the actual Tauri webview, Windows installers and Windows/AD VM provisioning remain outstanding.

## Start here

- Learner: `LEARNER_HANDBOOK.md`
- Career overview: `CAREER_PATHS_AND_RESOURCES.md`
- Expert curriculum: `EXPERT_TRACK.md` and the in-app Expert Track
- Local web workshop: `labs/web-security-lab/README.md`
- Container ranges: `DOCKER_SETUP.md`, `labs/ranges/office-network/README.md` and `labs/ranges/blue-team-incident/README.md`
- Copilot host-dependent work: `COPILOT_EXPERT_RANGE_HANDOFF.md`
- Exact limitations: `IMPLEMENTATION_STATUS.md`

`node_modules`, Python bytecode and `__pycache__` directories are not required for the learner to use the browser application and are excluded from the release archive. Run `npm install` before running npm checks if you want to execute developer tests locally. The offline application runtimes are vendored under `vendor/` and are included.

## Consolidated updates merged to main and next update set (25 December 2026)

- PR #5 merged the consolidated real Debian analyst workstation, synthetic IR-2026-014 and CQ-IR-004 evidence, Bash/Python sandbox and web-session improvements.
- PR #6 merged the Python sandbox mount correction and aligned regression tests. The learner's local baseline run passed JavaScript syntax and Python compilation; 63/64 Python tests passed, with one PTY network-check regression that is corrected on the existing `update` branch but awaits a new learner run.
- The next update set adds tool inventory, local IOC extraction, transparent synthetic vulnerability triage, a harmless YARA marker exercise, professional workflow templates, an eight-role tool matrix, portfolio guide, and offline cache v21-r29.
- This manifest does not claim that a new release ZIP, Docker/Podman image, Windows installer or fully connected in-app analyst-container terminal has been built and verified. The Debian base tag and APT package snapshot still require immutable pinning before a reproducible release bundle.
