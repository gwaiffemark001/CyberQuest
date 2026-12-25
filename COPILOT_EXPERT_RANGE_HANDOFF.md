# Copilot handoff — CyberQuest host acceptance

Last updated: 25 December 2026

This file describes the source implemented on the existing `update` branch, measured development-host acceptance and remaining host-only work. The current checklist is in `COPILOT_NEXT_STEPS.md`.

## Existing branch and repository baseline

- PRs #5, #6 and #7 are merged into `main`.
- All current feature work is committed to the existing `update` branch. Only `main` and `update` may be used; do not create another branch.
- At the last comparison, `update` was ahead of `main`, with no behind commits. Do not merge the review PR automatically.

## New source work already present on update

### In-app analyst-container PTY

The Command Laboratory selector now includes the fixed Office Network and Blue-team Incident analyst workstations. The sidecar's `AnalystContainerTerminalManager` accepts only those range IDs, resolves the Compose manifest from its allow-list, checks the analyst service is running and connects Bash over a local PTY. It does not expose arbitrary container IDs, host commands, Compose paths, host mounts or an engine socket to the browser.

The analyst container remains non-root with a read-only root filesystem, dropped capabilities, no-new-privileges, bounded temporary storage/resources and an internal-only training network. Stop/Destroy closes the exec session; the range manager Reset is required to discard the analyst container's temporary filesystem.

**Host acceptance completed:** both ranges started through CyberQuest on rootless Podman. Analyst input/output, PTY resize, Ctrl+C and range/session lifecycle were exercised. Blue-team triage and range-boundary rejection were checked; see `IMPLEMENTATION_STATUS.md` for measured results. Session-expiry behavior and clean-recipient lifecycle remain unverified.

### Windows / Active Directory VM lab

`labs/windows-ad/` is a genuine manual Windows Server/AD lab for Ubuntu KVM/libvirt. It includes a no-forwarding private libvirt network, fixed DC/client VM definitions, UEFI/TPM setup, domain-controller promotion, fictional directory seed, client join and read-only inventory scripts. The learner supplies licensed/evaluation Windows ISOs.

This is **not** an in-app VM manager and the sidecar's `virtualMachines` capability correctly remains false. Do not implement an arbitrary hypervisor API or describe this as automatic VM provisioning. Actual guest installation and domain acceptance still require the learner's media and a capable host.

### Reproducible analyst image

The common analyst Dockerfile is pinned to `debian:bookworm-20261218-slim` for `linux/amd64`, manifest digest `sha256:89752e4ca018819124905ecbc6990f385c0e2aab3b7cf7ccb104d7ad3fc5ab5b`, with APT snapshot `20261218T000000Z`. Both Compose analyst services declare `linux/amd64`. The image build writes a package inventory manifest.

**Host acceptance completed:** both images were built and their manifests read back. Live range inspection confirmed loopback-only publication, internal networking, non-root identity, zero effective analyst capabilities, read-only filesystems, no host bind mounts and effective resource bounds. Docker Engine itself was unavailable to the current user.

### Recipient and desktop verification

`scripts/verify-recipient-machine.sh` performs the standard Linux checks and optionally builds the analyst images, Linux .deb and Playwright suite. The Tauri resource mapping now includes every required Compose build context and the Windows/AD lab. Offline cache version is `cyberquest-offline-academy-v21-r32`.

The Linux .deb was rebuilt, inspected and smoke-launched from its extracted package root on this development host. No separate clean-recipient installation was performed. The unsigned Windows MSI workflow is not a Windows-native Bash, container or VM provider.

## Verification boundaries

- Recipient verification passed: 93 Python tests, 2 explicit skips (YARA and PowerShell unavailable), both analyst image builds, JS/Python/shell checks and offline asset validation.
- The Playwright matrix passed 57/57 tests on Chromium, Firefox and WebKit; Rust formatting passed. See `IMPLEMENTATION_STATUS.md` for exact commands and observations.
- Docker Engine was denied at the local socket. A separate recipient installation and actual Tauri WebView analyst workflow remain unverified.
- No Windows guest/domain was provisioned: libvirt/QEMU/OVMF/swtpm/PowerShell tools and learner-supplied licensed ISOs were unavailable.
- Manual screen-reader/visual validation, ARM64, and Windows MSI execution remain unverified.

## Strict engineering constraints

Never weaken the range's `internal: true` network, loopback-only published port, no-host-mount, no-socket, non-root, dropped-capability, read-only-root, no-new-privileges or resource-limit policy to fix a runtime issue. Do not add public targets, arbitrary Compose manifests, host path mounts or a remote engine endpoint.

Do not silently install host packages, change firewall rules, enable daemons, modify hypervisor settings or add privileged group membership. Windows ISOs and credentials must remain outside Git. Do not delete VM disks or make automatic AD snapshots/reverts.

## Next action

Use `COPILOT_NEXT_STEPS.md` for the measured status and remaining host-only work. Do not repeat the completed Podman/browser acceptance unless later code changes affect it; do not modify unrelated worktree files.
