# CyberQuest — host acceptance status and next actions

Last updated: 25 December 2026

This is the consolidated acceptance handoff for the existing `update` branch. The automated suite, rootless Podman builds, both live range/analyst workflows and the three-engine browser suite have now been exercised on the development laptop. See [`IMPLEMENTATION_STATUS.md`](./IMPLEMENTATION_STATUS.md) for the detailed evidence.

## Verified on this development host

- `bash scripts/verify-recipient-machine.sh --runtime podman` passed on Ubuntu 24.04.5 x86-64, rootless Podman 4.9.3 and Compose 2.40.3. Python tests: 93 passed, 2 skipped (YARA and PowerShell are not installed). JavaScript/Python/shell checks, curriculum/offline asset checks and both pinned image builds passed.
- Both analyst images report `linux/amd64`, Debian Bookworm base digest `sha256:89752e4ca018819124905ecbc6990f385c0e2aab3b7cf7ccb104d7ad3fc5ab5b`, APT snapshot `20261218T000000Z`, and exact package inventories in `/usr/share/cyberquest/build-manifest.txt`.
- Both fixed ranges started via the CyberQuest UI. Published ports were loopback-only (Office `8088`, Blue-team `8090`); internal services had no published host ports. Live inspection confirmed internal networks, UID/GID 65532, zero effective analyst capabilities, no-new-privileges, read-only roots, no host bind mounts, and effective analyst PID/CPU/memory bounds. Both ranges were stopped through the UI.
- Office analyst Bash passed input/output, PTY resize (`stty size` returned 22 rows × 71 columns), Ctrl+C and range/session Stop/Reset/Destroy checks. Blue-team analyst access returned the expected synthetic 9-event, 6-failure triage result. Cross-range sessions and malformed actions failed closed.
- `npm run test:browser -- --reporter=dot`: 57 tests passed across Chromium, Firefox and WebKit. `cargo fmt --check --manifest-path src-tauri/Cargo.toml` passed.

## Remaining external acceptance

- **Docker Engine:** not run; the local Docker context was denied access to `/var/run/docker.sock`. Do not grant privileges or change daemon configuration just for this check.
- **Windows / Active Directory:** no guest/domain created. `/dev/kvm` exists, but `virt-host-validate`, `virsh`, `virt-install`, QEMU, OVMF, `swtpm` and PowerShell 7 are unavailable; no licensed Windows Server/client ISO paths were supplied. The included workflow is manual Ubuntu/libvirt, not an in-app VM provider.
- **Clean recipient:** the Debian package was built and smoke-tested from an extracted package root on this development laptop; no separate clean machine or VM was used. The Windows MSI was not built or installed.
- **Assistive/manual review:** automated browser accessibility and keyboard checks passed; manual screen-reader and visual review were not performed. The actual Tauri WebView's full authenticated analyst workflow on a separate recipient remains unverified.
- ARM64 is not a supported image target. Do not imply generic offline installation or recipient setup has been proven by development-host tests.

## Safe continuation

1. Keep all changes on the existing `update` branch; never force-push, discard work or merge into `main`. Preserve unrelated working-tree edits.
2. On a host with Docker permission, a configured Windows KVM/libvirt host and licensed media, or a separate clean Debian/Ubuntu recipient, run only the corresponding acceptance item above and record the exact result.
3. Keep range exposure loopback-only, networks internal, analyst containers unprivileged/read-only, and engine sockets/host files out of containers. Do not install host packages, change system settings or scan anything outside the supplied synthetic ranges without the user's explicit approval.
