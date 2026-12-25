# CyberQuest source and package manifest

Original archive snapshot: 23 December 2026  
Current source update and host acceptance: 25 December 2026

This repository's current source is on the existing `update` branch after the latest `main` merge. This acceptance work has not yet been merged into `main`. A development-host `.deb` was built; it is not a release or a clean-recipient installation.

## Current source additions on update

- In-app xterm.js terminal provider selector for the Bubblewrap Bash sandbox and the fixed analyst service in each of the two Compose ranges.
- Authenticated sidecar routes and `AnalystContainerTerminalManager`, with range-scoped sessions and a fixed Compose service allow-list.
- Manual, isolated Windows Server/Active Directory VM lab under `labs/windows-ad/`, including libvirt XML, VM creation helper, PowerShell provisioning/join/audit scripts and practical exercises.
- Digest-pinned official Debian Bookworm 12.15 linux/amd64 analyst base and fixed Debian APT snapshot. Built images write exact package versions to `/usr/share/cyberquest/build-manifest.txt`.
- Recipient verification helper at `scripts/verify-recipient-machine.sh`.
- Updated tests, offline cache and desktop resource manifest.

## Principal source components

- `expert-track.js`: 20 expert modules across five levels.
- `career-resource-packs/`: eight offline role handbooks plus an index.
- `labs/web-security-lab/`: loopback-only vulnerable/fixed HTTP workshop with synthetic records.
- `labs/ranges/office-network/`: fixed Office Network three-container scenario.
- `labs/ranges/blue-team-incident/`: fixed synthetic incident triage scenario.
- `labs/analyst-workstation/Dockerfile`: common analyst workstation image.
- `labs/windows-ad/`: separate real Windows Server / AD virtual-machine lab for Ubuntu KVM/libvirt.
- `sidecar/cyberquest_sidecar.py`: authenticated local API, Bubblewrap PTYs and fixed Compose range / analyst-terminal managers.
- `TERMINAL_ARCHITECTURE.md`, `DOCKER_SETUP.md` and `VIRTUALIZATION_SETUP.md`: technical boundaries and setup.
- `COPILOT_NEXT_STEPS.md`: final host acceptance and one consolidated Copilot handoff.
- `IMPLEMENTATION_STATUS.md`: authoritative feature and verification status.

## Preserved offline content

- 26 academy curriculum modules, 101 lessons and 93 glossary terms.
- Eight career paths and eight role handbooks.
- 122 command simulator challenges (the simulator remains explicitly separate from real Bash).
- Locally bundled Pyodide 0.29.3 and xterm.js assets.
- Synthetic IR-2026-014 and CQ-IR-004 incident evidence.
- Professional tool-inventory, IOC extraction, synthetic vulnerability triage, harmless YARA marker, workflow and portfolio templates.
- Service-worker cache version `cyberquest-offline-academy-v21-r32`.

## Current verification on the development host

- `bash scripts/verify-recipient-machine.sh --runtime podman` completed on Ubuntu 24.04.5 x86-64 with rootless Podman 4.9.3 and Docker Compose 2.40.3. JavaScript/Python/shell checks, project tests and offline asset checks passed. Python tests: 93 passed, 2 skipped (YARA and PowerShell unavailable).
- Both analyst images built and their manifests were read from the images: `linux/amd64`, pinned Debian digest `sha256:89752e4ca018819124905ecbc6990f385c0e2aab3b7cf7ccb104d7ad3fc5ab5b`, APT snapshot `20261218T000000Z`, exact installed package inventory.
- Both ranges started and stopped through CyberQuest. Live inspection verified loopback-only publication at 8088/8090, internal networks, UID/GID 65532, zero effective analyst capabilities, no-new-privileges, read-only roots, no host bind mounts and effective analyst resource bounds. Both analyst workflows and the synthetic Blue-team triage output were exercised.
- `npm run test:browser -- --reporter=dot`: 57 passed across Chromium, Firefox and WebKit. Rust formatting passed.
- The current 8.24 MiB `.deb` was rebuilt, inspected (93 packaged resource files, zero `.pyc` files) and smoke-launched from its extracted package root on this same development host. Its managed sidecar listened on loopback and stopped when the app process stopped. This is not a clean-recipient installation. The browser-origin desktop API test uses a test native bridge, not the actual Tauri WebView.
- Docker Engine was unavailable: the current user received permission denied for `/var/run/docker.sock`. No privileged changes were made.
- No Windows guest/domain was built; KVM tooling, OVMF, `swtpm`, PowerShell and licensed media were unavailable/not supplied. No Windows MSI or separate clean-recipient install was performed. Manual screen-reader/visual review remains outstanding.

## Expected packaged Linux resources

The Tauri Linux resource allow-list now includes the sidecar, both range directories, shared analyst Docker build context, web workshop, synthetic evidence and professional scripts, plus the Windows/AD lab. The clean-recipient procedure is documented in `scripts/verify-recipient-machine.sh` and `COPILOT_NEXT_STEPS.md`.

No Windows MSI, Docker image archive or release ZIP is claimed as built from this current update set. The development-host `.deb` is not a release or clean-recipient install.