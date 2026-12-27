# CyberQuest implementation status — source branch review

Last updated: 26 December 2026

This status describes the current source on the existing `update` branch. The branch was fast-forwarded to the current `main` tip before this acceptance work; the new work remains unmerged. The distinction between local development-host acceptance and clean-recipient or unavailable-platform tests is recorded below.

## Branch and review state

- Only the existing `main` and `update` branches are used; no new branch was created.
- The local `update` branch includes the latest `main` merge before this review set. This feature set remains unmerged.
- The current work is a review set for `update`; it does not change `main`.
- GitHub Actions push run `51679864074` failed for jobs `container-ranges` and `quality`, but GitHub returned no job steps or log URL. Previous runs had the same runner-assignment problem. This is an Actions execution blocker; it is not evidence that source tests passed or failed.

## Worked examples and curriculum verification — 26 December 2026

- Expanded code/file-oriented lessons with complete examples that name the input files, script filename, exact command, expected output and generated files where applicable. Coverage now includes Bash folder navigation, log inspection, file permissions and file-type inspection; parameterized SQLite and HTML output encoding; Python log summaries and upload-path containment; SHA-256 evidence checks; and synthetic PowerShell event-log analysis.
- The examples use fictional local fixtures. The upload-path lesson explicitly limits its code to a basic containment demonstration and notes that production handling must also address symlinks, races, validation and storage permissions.
- `tests/test_curriculum.js` executes curated Python and Bash examples in separate temporary directories and verifies their expected output and generated artifacts. It runs the PowerShell example when a compatible PowerShell executable is installed; PowerShell was unavailable here, so that example was not executed.
- Chromium, Firefox and WebKit browser tests confirm that representative Python, Bash and PowerShell examples visibly include the relevant fixture or generated file, complete script, run command and expected output.
- The offline cache was advanced to `cyberquest-offline-academy-v21-r33` so existing service-worker clients retrieve the changed course data. `npm test` passed: 93 Python tests ran (91 passed, 2 skipped for missing YARA and PowerShell); the separate auth-incident test and all Node suites passed. The focused worked-example browser test passed in Chromium, Firefox and WebKit.

## Implemented in source on update

### 1. In-app analyst-container terminal

The Command Laboratory's Terminal environment selector offers:
- Minimal Bubblewrap Bash sandbox.
- Office Network analyst workstation.
- Blue-team Incident analyst workstation.

The new `AnalystContainerTerminalManager` in `sidecar/cyberquest_sidecar.py` uses the existing PTY/session lifecycle and local Compose CLI to attach xterm.js to interactive Bash in the fixed `analyst` service for one of the two allow-listed ranges. It requires the selected range to be running. The browser never supplies a manifest path, Compose project, arbitrary container/service ID, host command, mount, image or engine socket. Sessions are range-scoped, bounded and expire automatically.

The analyst containers use UID/GID 65532, dropped capabilities, no-new-privileges, read-only root filesystems, bounded tmpfs/resources and internal-only networks. They can reach the intentionally included services in their own selected training range; the container-engine socket is not mounted into them.

Stop or Destroy closes the interactive exec session. Terminal Reset restarts the shell but does not clear the container's temporary filesystem; use the range manager Reset action to recreate the range and discard that state.

Static tests cover fixed service selection, unknown range rejection, cross-range session rejection and command boundaries. Live analyst-terminal acceptance on rootless Podman is recorded below; session expiry, Docker Engine and a clean-recipient workflow remain unverified.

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

The digest and tag were checked against Docker Hub's official Debian image listing on 25 December 2026. Both pinned analyst images were built locally with rootless Podman and their embedded manifests were read back from the resulting images. Both report `linux/amd64`, the pinned base digest and APT snapshot `20261218T000000Z`; `/usr/bin/python3 --version` reports Python 3.11.2.

### 4. Recipient verification and offline desktop resources

`scripts/verify-recipient-machine.sh` provides a Linux/amd64 validation path for:
- `npm ci`, JavaScript syntax, Python compilation, Bash syntax and the full project test suite.
- Offline Tauri frontend asset preparation.
- Optional local Docker or rootless Podman Compose validation and analyst-image builds.
- Optional Linux .deb build and Playwright run.

The script does not install operating-system packages, alter firewall settings, enable services, add privileged group membership or create VMs. The standard Podman run completed successfully on the development host; it is not a clean-recipient test.

The Tauri resource list includes the sidecar, both Compose ranges, the shared analyst Docker build context, evidence/scripts, web lab and Windows/AD lab. The service-worker cache is `cyberquest-offline-academy-v21-r34`. Its entries are checked for uniqueness and existence by the offline-asset tests. The cache was audited against the source tree; obsolete references to deleted per-range analyst Dockerfiles have been removed.

## Verification evidence and limitations

### Automated validation on 25 December 2026

- `bash scripts/verify-recipient-machine.sh --runtime podman` completed successfully on Ubuntu 24.04.5 LTS, x86-64, with rootless Podman 4.9.3 and Docker Compose provider 2.40.3.
- The helper ran `npm ci` (11 locked packages, zero reported vulnerabilities), JavaScript syntax, Python compilation, shell syntax, the complete project test set and the offline desktop asset checks.
- Python tests: **93 passed, 2 skipped**. YARA was skipped because YARA is not installed; PowerShell parsing was skipped because PowerShell 7 is not installed. The additional auth-incident test passed.
- Curriculum and offline checks passed: 26 curriculum paths, 101 lessons, 93 glossary terms and 158 allow-listed offline/desktop assets.
- The documentation audit checked all 60 indexed Markdown guides and found no missing relative inline local links. A browser sweep opened all 60 guides inside the reader in Chromium, Firefox and WebKit.
- `npm run test:browser -- --reporter=dot` completed with **63 passed** across Chromium, Firefox and WebKit. The suite covers axe-based primary-view checks, five setup steps, keyboard-only navigation, laptop viewport overflow, cache refresh, reader navigation, local script navigation and desktop-origin sidecar API behavior. The exhaustive 60-guide sweeps passed separately in all three browsers.
- The curriculum review also confirmed that internal Markdown links stay in the reader, local packaged files navigate to their target, and off-origin HTTPS references retain safe new-tab behavior. Live reachability of external websites was not tested.
- `cargo fmt --check --manifest-path src-tauri/Cargo.toml` passed.

### Rootless Podman image and live range acceptance

- Both analyst images were built from the shared digest-pinned Dockerfile. Each manifest reports Debian Bookworm 12.15, base digest `sha256:89752e4ca018819124905ecbc6990f385c0e2aab3b7cf7ccb104d7ad3fc5ab5b`, APT snapshot `20261218T000000Z` and `linux/amd64`. Both provide `/usr/bin/python3` 3.11.2.
- Both ranges were started through the CyberQuest UI. Office exposed only `127.0.0.1:8088`; Blue-team exposed only `127.0.0.1:8090`. Records/events and analyst services had no published host ports. The attached networks reported `internal: true`.
- Runtime inspection of all six containers showed UID/GID 65532, read-only root filesystems, `no-new-privileges`, dropped capabilities and no host bind mounts. Both analyst processes had `CapEff=0000000000000000`, `NoNewPrivs=1`, effective `pids.max=48`, `memory.max=402653184`, `cpu.max=50000 100000` (0.5 CPU), and a bounded 64 MiB `/tmp`.
- Office UI acceptance returned HTTP 200 from the web and topology views. Its in-app Bash reported UID/GID 65532; resize changed remote `stty size` to 22 rows by 71 columns. Ctrl+C recovered the shell; Stop, Reset and Destroy completed.
- Blue-team's in-app analyst reached its dashboard/event services and returned the expected synthetic triage: 9 events, 6 failed sign-ins, accounts `backup-admin` and `j.smith`, repeated source `192.0.2.44` with 6 events. Cross-range session IDs and malformed/unknown actions were rejected with HTTP 404.
- Both ranges were stopped through the UI and no app-owned containers remained. The pre-existing unrelated containers and networks were left untouched.

### Desktop and unavailable-host acceptance

- The current Linux `.deb` (8.24 MiB) was rebuilt and inspected: 93 resource files, all required range/build/evidence/Windows resources, and zero generated `.pyc` files. It was smoke-launched from an extracted package root under Xvfb; the Tauri process remained running while its managed sidecar listened on `127.0.0.1:8765`, and the sidecar port closed after the app process stopped. This is not a clean-recipient installation. The browser desktop-origin test uses a mocked Tauri invoke bridge; a complete authenticated interaction in a separate recipient's actual Tauri WebView has not been performed.
- Docker Engine testing was blocked because the local default Docker context could not access `/var/run/docker.sock` (`permission denied`). No system permissions or daemon settings were changed. Rootless Podman is the runtime actually tested.
- `/dev/kvm` exists, but `virt-host-validate`, `virsh`, `virt-install`, QEMU, OVMF, `swtpm` and PowerShell 7 are unavailable. No Windows ISO paths were supplied; no VM, Windows guest or AD domain was provisioned. The lab remains a manual, learner-media-dependent libvirt workflow, not an in-app provider.
- No Windows MSI was built or installed. The existing workflow is not a Windows-native Bash/container/VM provider.
- Manual screen-reader, assistive-technology and visual review were not performed. Automated keyboard and accessibility checks are not a substitute for those reviews.

## Important scope boundaries

- The Windows/AD implementation is a **manual VM lab**, not an automated in-app VM provider.
- The analyst terminal executes inside the fixed analyst container, not on the host and not in a new independently provisioned VM.
- The analyst image is pinned for `linux/amd64`; this source does not claim ARM image support.
- Podman live isolation passed; Docker Engine runtime and separate clean-recipient installation remain unverified.
- The 57-test browser matrix does not establish screen-reader compatibility or replace manual visual review.

## Acceptance sequence

The development-host checks above are complete. Remaining acceptance requires a Docker daemon the current user may access, a separate clean Debian/Ubuntu recipient, a Windows host for the unsigned MSI workflow, or a properly configured Ubuntu KVM/libvirt host plus learner-supplied licensed Windows media. Do not report those boundaries as passed. See `COPILOT_NEXT_STEPS.md` for the exact remaining-host checklist.
