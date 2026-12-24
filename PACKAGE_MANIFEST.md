# CyberQuest v6 — package manifest and verification

Package snapshot: 23 December 2026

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

The recorded checks are in `IMPLEMENTATION_STATUS.md`. JavaScript syntax and Python compilation checks pass. The automated suite passes all 47 Python tests, including graceful sidecar shutdown, Bubblewrap PTY, native Python isolation and Podman PID-limit/readiness policy tests, followed by all Node tests. The Expert Track, career mapping, prerequisite-ordered study sequence, web workshop routes, both container-manifest policies, 38-document in-app index, 106-path offline asset manifest and Pyodide runtime checks pass. Desktop browser smoke checks cover the initial foundation lock, career-selection lock, handbook rendering/search and Blue-team guide navigation. With networking disabled, the browser returned HTTP 200 for the app shell, app script, consolidated handbook, Blue-team guide and dashboard script.

Rootless Podman 4.9.3 with `podman-compose` 1.0.6 was used to start both ranges on the current x86_64 Linux host. Live reachability, internal networking, loopback-only publication, effective cgroup PID limits, UID/GID, capabilities, read-only roots and no-new-privileges were verified. Docker Engine built and ran both projects; internal analyst/service HTTP passed, but neither published host port worked and the Blue-team dashboard health remained `starting`, so Docker runtime acceptance is partial. The complete 54-scenario Playwright matrix passed across Chromium, Firefox and WebKit, including axe audits, keyboard-only checks, 960×620 viewport checks and progress-preserving stale-cache recovery. Manual screen-reader/visual review and recipient-computer verification remain. The Linux Tauri `.deb` manages the bundled sidecar; extracted-package startup, API CORS/auth, private app-data permissions, token deletion and parent-exit cleanup passed on this development host. Clean recipient installation, authenticated UI interaction in the actual Tauri webview, Windows installers and Windows/AD VM provisioning remain outstanding.

## Start here

- Learner: `LEARNER_HANDBOOK.md`
- Career overview: `CAREER_PATHS_AND_RESOURCES.md`
- Expert curriculum: `EXPERT_TRACK.md` and the in-app Expert Track
- Local web workshop: `labs/web-security-lab/README.md`
- Container ranges: `DOCKER_SETUP.md`, `labs/ranges/office-network/README.md` and `labs/ranges/blue-team-incident/README.md`
- Copilot host-dependent work: `COPILOT_EXPERT_RANGE_HANDOFF.md`
- Exact limitations: `IMPLEMENTATION_STATUS.md`

`node_modules`, Python bytecode and `__pycache__` directories are not required for the learner to use the browser application and are excluded from the release archive. Run `npm install` before running npm checks if you want to execute developer tests locally. The offline application runtimes are vendored under `vendor/` and are included.
