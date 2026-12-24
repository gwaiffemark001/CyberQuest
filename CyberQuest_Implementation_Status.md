# CyberQuest implementation status — source branch review

Last updated: 25 December 2026

This status describes the current source in the existing `update` branch. PRs #5, #6 and #7 are merged into `main`. The work described below is in the next `update` review set. Source changes and static tests are not equivalent to a successful runtime or clean-recipient acceptance test.

## Branch and review state

- Only the existing `main` and `update` branches are used.
- At the last repository comparison, `update` was 20 commits ahead of `main` and zero commits behind. This feature set has not been merged.
- PR #7 (professional cybersecurity tools, workflows and portfolio resources) is already merged. The present changes are a separate review set.
- GitHub Actions push run `51679864074` failed for jobs `container-ranges` and `quality`, but GitHub returned no job steps or log URL. Previous runs had the same runner-assignment problem. This is an Actions execution blocker; it is not evidence that source tests passed or failed.

## Implemented in source on update

### 1. In-app analyst-container terminal

The Command Laboratory's Terminal environment selector offers:
- Minimal Bubblewrap Bash sandbox.
- Office Network analyst workstation.
- Blue-team Incident analyst workstation.

The new `AnalystContainerTerminalManager` in `sidecar/cyberquest_sidecar.py` uses the existing PTY/session lifecycle and local Compose CLI to attach xterm.js to interactive Bash in the fixed `analyst` service for one of the two allow-listed ranges. It requires the selected range to be running. The browser never supplies a manifest path, Compose project, arbitrary container/service ID, host command, mount, image or engine socket. Sessions are range-scoped, bounded and expire automatically.

The analyst containers use UID/GID 65532, dropped capabilities, no-new-privileges, read-only root filesystems, bounded tmpfs/resources and internal-only networks. They can reach the intentionally included services in their own selected training range; the container-engine socket is not mounted into them.

Stop or Destroy closes the interactive exec session. Terminal Reset restarts the shell but does not clear the container's temporary filesystem; use the range manager Reset action to recreate the range and discard that state.

Static tests were added for fixed service selection, unknown range rejection, cross-range session rejection and command boundaries. The integrated terminal still needs live tests for keyboard input/output, resize, Ctrl+C, Stop, Reset, Destroy, expiry and cleanup on real supported engines and browsers.

### 2. Windows / Active Directory practice lab

`labs/windows-ad/` contains a real, manual Windows Server / Active Directory lab built around Ubuntu KVM/libvirt:
- A libvirt network named `cyberquest-ad-isolated` on `10.77.0.0/24`, with no forwarding/NAT.
- Fixed VM definitions for a domain controller and Windows client, each with one NIC on that private network.
- A Bash helper to create the network and VMs. It refuses an existing network whose XML contains forwarding and has no public-NIC or disk-deletion action.
- PowerShell scripts for AD DS promotion, fictional OUs/users/groups, client domain join and read-only directory audit.
- Guided domain-build, least-privilege, GPO, Windows-event and portfolio exercises.

The helper requests Q35/UEFI Secure Boot for guests and TPM 2.0 for the Windows client. It does not download or distribute Windows ISOs, activation keys or credentials. The learner must supply appropriately licensed or evaluation Windows Server media and Windows 11 Pro/Enterprise/Education media. VM creation and Windows installation are manual and interactive. This is **not an in-app VM manager**; the sidecar correctly reports `virtualMachines: false`.

Static tests cover the network policy, VM names, secure password prompts, default-route removal, read-only audit content and documentation. No real Windows VMs or AD domain have been provisioned here.

### 3. Reproducible shared analyst image

The shared analyst Dockerfile now uses:
- Official Debian Bookworm 12.15 `linux/amd64` image `debian:bookworm-20261218-slim`.
- Platform-specific manifest digest `sha256:89752e4ca018819124905ecbc6990f385c0e2aab3b7cf7ccb104d7ad3fc5ab5b`.
- Fixed Debian APT snapshot `20261218T000000Z`.
- `platform: linux/amd64` on both Compose analyst services.
- A generated `/usr/share/cyberquest/build-manifest.txt` containing the base-image reference, snapshot, platform and exact installed Debian package versions.

The digest and tag were checked against Docker Hub's official Debian image listing on 25 December 2026. The pinned analyst images have not yet been built and runtime-tested after these changes on a learner/recipient host.

### 4. Recipient verification and offline desktop resources

`scripts/verify-recipient-machine.sh` provides a Linux/amd64 validation path for:
- `npm ci`, JavaScript syntax, Python compilation, Bash syntax and the full project test suite.
- Offline Tauri frontend asset preparation.
- Optional local Docker or rootless Podman Compose validation and analyst-image builds.
- Optional Linux .deb build and Playwright run.

The script does not install operating-system packages, alter firewall settings, enable services, add privileged group membership or create VMs.

The Tauri resource list includes the sidecar, both Compose ranges, the shared analyst Docker build context, evidence/scripts, web lab and Windows/AD lab. The service-worker cache is `cyberquest-offline-academy-v21-r30`. Its entries are checked for uniqueness and existence by the offline-asset tests. The cache was audited against the source tree; obsolete references to deleted per-range analyst Dockerfiles have been removed.

## Verification evidence and limitations

### Tests reported by the learner

On the earlier merged PR #6 baseline, the learner reported:
- `npm ci`: 11 packages installed, zero reported vulnerabilities.
- `npm run check:js`: passed.
- `npm run check:python`: passed.
- Shell syntax checks: passed.
- `npm test`: 63 of 64 Python tests passed; one PTY network-marker test failed.

The PTY network-test command and Nginx default-output-path issue were corrected on `update`. The learner has not yet reported a rerun after the current changes. The previous result is historical baseline evidence only; it does not verify this feature set.

### Current feature-set validation

No local `npm ci`, Python test suite, browser test, Docker/Podman build, libvirt VM build or recipient installation was executed by this session. Source edits were made through the GitHub repository API. The current GitHub Actions push attempt did not expose job steps or logs. Therefore the current source changes are **implemented but not runtime-accepted**.

| Capability | Source status | Outstanding acceptance |
|---|---|---|
| In-app Bash into Office Network analyst | Implemented in UI and sidecar | Live range start, PTY, input/output, resize, Ctrl+C, lifecycle, cleanup |
| In-app Bash into Blue-team analyst | Implemented in UI and sidecar | Same live acceptance on a second range |
| Windows / AD lab | Manual Ubuntu/libvirt assets and PowerShell scripts added | Licensed/evaluation ISOs, hypervisor, real VM installation, domain promotion, client join, audit |
| Reproducible analyst image | Digest and APT snapshot pinned; package manifest generated at build | Build both images, verify architecture, manifest contents and live isolation |
| Linux Tauri bundle | Resource paths expanded and asset tests updated | Build .deb, inspect it, install and use on a clean recipient computer |
| Windows MSI | Workflow only | Not a Windows-native sidecar, terminal, container runtime or VM provider |
| Browser/accessibility | Existing historic v6 matrix passed | Rerun affected current suite; manual screen-reader and visual review remain |

## Important scope boundaries

- The Windows/AD implementation is a **manual VM lab**, not an automated in-app VM provider.
- The analyst terminal executes inside the fixed analyst container, not on the host and not in a new independently provisioned VM.
- The analyst image is pinned for `linux/amd64`; this source does not claim ARM image support.
- A passing static test or CI syntax check does not prove runtime isolation.
- A development-host package build is not a clean-recipient installation.
- No current source change should be described as accepted until the host-dependent tests in `COPILOT_NEXT_STEPS.md` have actually run.

## Acceptance sequence

1. On Ubuntu, inspect `git status`, fetch `main` and `update`, and work only on the existing `update` branch.
2. Run `npm ci`, `npm run check:js`, `npm run check:python`, `npm run check:shell` and `npm test`.
3. Run `bash scripts/verify-recipient-machine.sh --runtime podman` with local rootless Podman, or the Docker equivalent where the current user already has legitimate access.
4. Start both ranges through CyberQuest and test the in-app terminal's complete lifecycle and isolation.
5. If suitable licensed Windows media and a working Ubuntu KVM/libvirt host are available, provision the AD lab using `labs/windows-ad/README.md`.
6. Build and inspect the Linux .deb, then test it on a separate clean recipient machine.
7. Record pass/fail/skip evidence; do not claim a feature passed when its required host or guest was unavailable.

See `COPILOT_NEXT_STEPS.md` for the single consolidated Copilot Agent instruction and exact acceptance commands.
