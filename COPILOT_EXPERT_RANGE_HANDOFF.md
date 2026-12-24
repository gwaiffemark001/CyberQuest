# Copilot handoff — CyberQuest host acceptance

Last updated: 25 December 2026

This file describes the source already implemented on the existing `update` branch and the host acceptance still required. The consolidated, copy-ready Copilot Agent prompt is in `COPILOT_NEXT_STEPS.md`.

## Existing branch and repository baseline

- PRs #5, #6 and #7 are merged into `main`.
- All current feature work is committed to the existing `update` branch. Only `main` and `update` may be used; do not create another branch.
- At the last comparison, `update` was ahead of `main`, with no behind commits. Do not merge the review PR automatically.

## New source work already present on update

### In-app analyst-container PTY

The Command Laboratory selector now includes the fixed Office Network and Blue-team Incident analyst workstations. The sidecar's `AnalystContainerTerminalManager` accepts only those range IDs, resolves the Compose manifest from its allow-list, checks the analyst service is running and connects Bash over a local PTY. It does not expose arbitrary container IDs, host commands, Compose paths, host mounts or an engine socket to the browser.

The analyst container remains non-root with a read-only root filesystem, dropped capabilities, no-new-privileges, bounded temporary storage/resources and an internal-only training network. Stop/Destroy closes the exec session; the range manager Reset is required to discard the analyst container's temporary filesystem.

**Acceptance still required:** both ranges, keyboard input/output, cursor ordering, resize, Ctrl+C, Stop, Reset, Destroy, expiry, sidecar shutdown, process cleanup, range boundary enforcement and browser console/network checks on the actual supported runtime/browser.

### Windows / Active Directory VM lab

`labs/windows-ad/` is a genuine manual Windows Server/AD lab for Ubuntu KVM/libvirt. It includes a no-forwarding private libvirt network, fixed DC/client VM definitions, UEFI/TPM setup, domain-controller promotion, fictional directory seed, client join and read-only inventory scripts. The learner supplies licensed/evaluation Windows ISOs.

This is **not** an in-app VM manager and the sidecar's `virtualMachines` capability correctly remains false. Do not implement an arbitrary hypervisor API or describe this as automatic VM provisioning. Actual guest installation and domain acceptance still require the learner's media and a capable host.

### Reproducible analyst image

The common analyst Dockerfile is pinned to `debian:bookworm-20261218-slim` for `linux/amd64`, manifest digest `sha256:89752e4ca018819124905ecbc6990f385c0e2aab3b7cf7ccb104d7ad3fc5ab5b`, with APT snapshot `20261218T000000Z`. Both Compose analyst services declare `linux/amd64`. The image build writes a package inventory manifest.

**Acceptance still required:** build both images and inspect the resulting architecture, base-image reference, APT snapshot, package-version manifest and actual runtime isolation.

### Recipient and desktop verification

`scripts/verify-recipient-machine.sh` performs the standard Linux checks and optionally builds the analyst images, Linux .deb and Playwright suite. The Tauri resource mapping now includes every required Compose build context and the Windows/AD lab. Offline cache version is `cyberquest-offline-academy-v21-r30`.

**Acceptance still required:** build/inspect/install the .deb and run the authenticated workflow on a separate clean recipient computer. The unsigned Windows MSI workflow is not a Windows-native Bash, container or VM provider.

## Verification boundaries

- The learner's earlier PR #6 baseline run passed JS/Python syntax and shell checks; 63/64 Python tests passed. The corrected PTY marker and Nginx path fixes await a new full run.
- The current Actions push run failed before any job steps/logs were exposed. Do not report it as source-test failure or success.
- No current Docker/Podman image build or analyst-terminal runtime acceptance has been recorded.
- No Windows guest has been provisioned and no domain has been created here.
- No clean-recipient installation has been performed for the current source.
- Existing 54-scenario browser matrix and extracted Linux desktop package checks describe the historical v6 baseline, not these new changes.

## Strict engineering constraints

Never weaken the range's `internal: true` network, loopback-only published port, no-host-mount, no-socket, non-root, dropped-capability, read-only-root, no-new-privileges or resource-limit policy to fix a runtime issue. Do not add public targets, arbitrary Compose manifests, host path mounts or a remote engine endpoint.

Do not silently install host packages, change firewall rules, enable daemons, modify hypervisor settings or add privileged group membership. Windows ISOs and credentials must remain outside Git. Do not delete VM disks or make automatic AD snapshots/reverts.

## Next action

Use the complete instruction in `COPILOT_NEXT_STEPS.md` on the learner's Ubuntu checkout. It checks the exact branch state and preserves user changes, runs tests, builds and validates both analyst images, exercises the in-app terminal, provisions Windows only when the learner supplies media and permits it, and validates the desktop package/recipient machine. Have Copilot fix only issues it can reproduce, document every unavailable environment and commit only on `update`.
