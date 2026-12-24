# CyberQuest source and package manifest

Original archive snapshot: 23 December 2026  
Current source update: 25 December 2026

This repository's current source is being reviewed from the existing `update` branch against `main`. PRs #5, #6 and #7 are merged. This update set has not yet been merged and no new release ZIP, offline container image archive or new desktop installer is claimed.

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
- Service-worker cache version `cyberquest-offline-academy-v21-r30`.

## Verification history and current boundary

The learner's earlier run against the merged PR #6 baseline passed JavaScript syntax checks, Python compilation and shell syntax, with 63/64 Python tests passing. The failing PTY network-marker test and a Bash output-directory default expansion were corrected on `update`, but the corrected suite has not yet been rerun by the learner.

GitHub Actions push run `51679864074` failed for `container-ranges` and `quality`, with no job steps or logs exposed. That is not a test result. The new analyst image has not yet been built on a local runtime; the in-app analyst-terminal lifecycle has not been live-tested; the Windows VMs/domain have not been provisioned; and a separate clean-recipient installation has not occurred.

Historical v6 results (earlier image version): rootless Podman tests exercised the then-current Compose ranges. Docker built and ran earlier range projects, but host port publishing did not pass. The previous 54-scenario Playwright matrix and an extracted-package smoke test were also run on the earlier development host. None of these historical results validates the newly pinned analyst image or the new in-app terminal integration.

## Expected packaged Linux resources

The Tauri Linux resource allow-list now includes the sidecar, both range directories, shared analyst Docker build context, web workshop, synthetic evidence and professional scripts, plus the Windows/AD lab. The clean-recipient procedure is documented in `scripts/verify-recipient-machine.sh` and `COPILOT_NEXT_STEPS.md`.

No new `.deb`, Windows MSI, Docker image archive or release ZIP is claimed as built from this current update set.