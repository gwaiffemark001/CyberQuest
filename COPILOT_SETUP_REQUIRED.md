# CyberQuest — development-host acceptance

Last updated: 25 December 2026

This checkout already contains the analyst-container terminal, two fixed training ranges, reproducible analyst images, recipient test script, and manual Windows/Active Directory lab. Do not recreate these features. Current measured results are in [`IMPLEMENTATION_STATUS.md`](./IMPLEMENTATION_STATUS.md); next actions that require a different host are in [`COPILOT_NEXT_STEPS.md`](./COPILOT_NEXT_STEPS.md).

## Verified on this development laptop

- `bash scripts/verify-recipient-machine.sh --runtime podman` passed on Ubuntu 24.04.5 x86-64, rootless Podman 4.9.3 and Compose 2.40.3. This included npm lockfile installation, JavaScript/Python/shell checks, the project suite, offline asset checks and both analyst image builds.
- Python tests: **93 passed, 2 skipped** because YARA and PowerShell 7 are unavailable. The separate auth-incident test passed.
- Both images report `linux/amd64`, Debian base digest `sha256:89752e4ca018819124905ecbc6990f385c0e2aab3b7cf7ccb104d7ad3fc5ab5b` and APT snapshot `20261218T000000Z`; exact package manifests were read back from both images.
- Both ranges were started and stopped through CyberQuest. Live checks confirmed loopback-only publication, internal-only service networks, non-root analyst identity, zero effective analyst capabilities, read-only roots and enforced resource limits. Office PTY resize/Ctrl+C/lifecycle and Blue-team triage were exercised.
- The current Playwright matrix passed **57 tests** across Chromium, Firefox and WebKit. The current Linux `.deb` was built and smoke-launched from an extracted package root under Xvfb; its managed loopback sidecar started and shut down with the app.

## Host-specific work still unverified

- The local Docker client is present, but access to `/var/run/docker.sock` was denied. No permission or daemon changes were made.
- `/dev/kvm` exists, but `virt-host-validate`, `virsh`, `virt-install`, QEMU, OVMF, `swtpm` and PowerShell 7 are unavailable. No Windows Server/client ISO paths were supplied. The included AD lab is a manual Ubuntu/libvirt workflow and has not provisioned guests or a domain; it is not an in-app VM manager.
- The package smoke test ran on the development machine, not a separate clean recipient. The actual Tauri WebView's authenticated range/analyst workflow and Windows MSI build/install were not tested.
- Manual screen-reader/visual validation, Docker runtime, session-expiry acceptance and ARM64 are not verified. Automated browser accessibility checks do not replace assistive-technology testing.

## Safe local use

Start the browser academy from the project root:

```bash
python3 launch_cyberquest.py
```

For the optional local container ranges, read [`DOCKER_SETUP.md`](./DOCKER_SETUP.md) and use CyberQuest's **Labs & practice** manager. On Podman, use the in-app lifecycle controls so CyberQuest applies and verifies the process limits. The learner-facing analyst shell uses real Bash inside the fixed analyst container; it does not expose host files or the engine socket.

The separately included Windows/AD setup is documented in [`labs/windows-ad/README.md`](./labs/windows-ad/README.md). It requires a configured KVM/libvirt host and learner-supplied licensed/evaluation Windows media. Do not download media, install host packages, change system settings or create VMs without the user's explicit authorization.
