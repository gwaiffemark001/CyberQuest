# CyberQuest — final host acceptance and Copilot handoff

Last updated: 25 December 2026

## Work already implemented on the existing update branch

The four previously outstanding areas now have implementation assets in this branch:

1. **In-app analyst terminal:** xterm.js has a provider selector for the Bubblewrap Bash sandbox, Office Network analyst workstation and Blue-team Incident analyst workstation. A dedicated authenticated sidecar manager/API attaches only to the fixed `analyst` service in the selected Compose range. It accepts no arbitrary Compose paths, service/container IDs, host commands, mounts or images.
2. **Windows / Active Directory lab:** `labs/windows-ad/` contains a private libvirt network with no forwarding, a fixed Ubuntu/libvirt VM provisioning helper for Windows Server and Windows 11 client guests, PowerShell scripts for AD DS promotion, fictional OU/user/group seeding, client domain join and read-only directory auditing, plus exercises. It needs learner-supplied/licensed Windows media. It is manual VM setup, not an in-app hypervisor provider; the sidecar correctly reports `virtualMachines: false`.
3. **Reproducible analyst image:** the shared analyst Dockerfile pins the Debian Bookworm 12.15 linux/amd64 image manifest digest and a fixed Debian APT snapshot. Both Compose analyst services declare linux/amd64. The image records the exact installed Debian package versions in `/usr/share/cyberquest/build-manifest.txt`.
4. **Recipient verification:** `scripts/verify-recipient-machine.sh` runs JS/Python/shell checks, the full project tests and offline-asset build, with optional Docker/Podman analyst image builds, Linux desktop build and Playwright suite. Regression tests cover the new features and their safety policies.

The service-worker cache is now `cyberquest-offline-academy-v21-r30`. The Tauri Linux bundle resource list includes the analyst Docker build contexts and the Windows/AD lab source.

## What remains genuinely unverified

The repository code has been written through GitHub, but the following acceptance work has **not** been executed on the learner's Ubuntu machine in this session:

- `npm ci`, `npm run check:js`, `npm run check:python`, `npm run check:shell` and `npm test` after these latest changes.
- Real builds of the pinned analyst images and runtime checks on Docker and/or rootless Podman.
- An end-to-end in-app xterm.js session against both analyst containers, including keyboard input/output, resize, Ctrl+C, Stop, Reset, Destroy, session expiry and cleanup.
- A real Windows Server / Windows 11 domain build. This requires licensed/evaluation ISOs and interactive guest installation. The network and scripts have static tests but have not created a real domain in this environment.
- Installation and authenticated use of the Linux .deb on a **clean recipient computer**. Running checks on the development machine is not a clean-recipient test. The Windows MSI workflow is also not a Windows-native sidecar or VM provider.

Earlier GitHub Actions jobs failed before a runner was assigned (runner ID 0, no executed steps and no logs). Do not report these as source test failures or passing tests. Re-run the current checks locally and use GitHub Actions again if runner assignment is working.

## One consolidated Copilot Agent instruction

Copy the complete instruction below into VS Code Copilot Agent after opening the CyberQuest repository. It is designed to validate and finish the host-dependent acceptance in one pass, rather than reimplementing the source features.

~~~text
You are working in the existing CyberQuest repository. Perform the final host acceptance and any small root-cause fixes for the in-app analyst terminal, Windows/AD lab, reproducible analyst images and recipient verification.

ABSOLUTE GIT RULES
- Only use the existing branches main and update. Do not create any local or remote branch.
- Never commit to main. All changes go on update and any pull request must have base main and head update.
- Never force-push, reset away user work, or overwrite uncommitted files. First inspect git status and preserve every user change.
- Fetch and inspect the latest origin refs. Switch to update and fast-forward it only if safe. If the branch has diverged or local modifications exist, stop and report the exact state rather than discarding them.
- Do not merge the PR yourself.

READ THESE FILES FIRST
IMPLEMENTATION_STATUS.md
COPILOT_NEXT_STEPS.md
COPILOT_EXPERT_RANGE_HANDOFF.md
TERMINAL_ARCHITECTURE.md
LAB_SECURITY.md
VIRTUALIZATION_SETUP.md
DOCKER_SETUP.md
labs/windows-ad/README.md
scripts/verify-recipient-machine.sh

CURRENT IMPLEMENTATION — DO NOT RECREATE IT
- The in-app Command Laboratory has a Terminal environment selector: Bubblewrap, Office Network analyst, Blue-team Incident analyst. The sidecar's AnalystContainerTerminalManager accepts only the two fixed range IDs and runs Bash in the allow-listed analyst service using a host PTY.
- The Windows/AD VM lab is the manual Ubuntu/libvirt implementation under labs/windows-ad/. It has a no-forwarding private network and PowerShell scripts. It is not an in-app hypervisor provider.
- The analyst image uses the pinned Debian Bookworm 12.15 linux/amd64 manifest digest and APT snapshot 20261218T000000Z. It records exact installed package versions in /usr/share/cyberquest/build-manifest.txt.
- scripts/verify-recipient-machine.sh is the standard local validation entry point.
- Do not claim anything is runtime-verified until you have observed it on the host.

PHASE 1 — REPOSITORY AND AUTOMATED TESTS
1. Record git branch, origin/main and origin/update SHAs, git status, and latest commits. Confirm all work is on update. Preserve local files.
2. Run:
   npm ci
   npm run check:js
   npm run check:python
   npm run check:shell
   npm test
3. If any test fails, reproduce it, inspect the actual code and output, fix the root cause, add a focused regression test and rerun the affected test plus the complete suite. Never weaken an isolation assertion just to obtain a green suite.
4. If PowerShell 7 is installed, run the AD PowerShell parser tests. If it is absent, record the explicit skip.
5. Check that the service-worker manifest contains every Windows/AD lab file, no duplicate paths, and that every cached path exists. Confirm the Tauri resources include all analyst Docker build-context folders.

PHASE 2 — REPRODUCIBLE ANALYST IMAGES
1. Check Docker and Podman availability, versions, local endpoint/context and Compose provider. Prefer rootless Podman on Ubuntu. Reject remote engine contexts. Do not use sudo Podman or add the user to the docker group.
2. If rootless Podman is available, run:
   bash scripts/verify-recipient-machine.sh --runtime podman
   If a local Docker engine is available and the user already has permission, run the same script with --runtime docker too.
3. Inspect the built analyst images and read /usr/share/cyberquest/build-manifest.txt from each. Confirm the image architecture, base manifest digest, Debian APT snapshot and installed package versions. Confirm the two analyst services use the same image definition and only their expected range-specific network-check script differs.
4. Start each range through the CyberQuest range manager, not by bypassing the sidecar's Podman PID-limit enforcement. Verify:
   - only the documented target/dashboard host port is published on 127.0.0.1;
   - records/events and analyst have no host-published ports;
   - training networks are internal;
   - analyst identity is UID/GID 65532;
   - effective capabilities are zero and no-new-privileges is set;
   - root filesystem is read-only;
   - the declared PID, memory, CPU and tmpfs bounds are effective;
   - there are no host mounts, host PID/network modes or Docker/Podman sockets;
   - analyst can reach only its expected internal services;
   - stop/reset removes disposable state and does not leave orphaned terminal processes.
5. If Docker again fails to publish 8088/8090 or health checks remain pending, capture versions, Compose config, inspect output and logs; diagnose without changing loopback-only bindings or weakening isolation.

PHASE 3 — IN-APP TERMINAL ACCEPTANCE
1. Start CyberQuest from the latest extracted checkout using python3 launch_cyberquest.py. Open the Command Laboratory.
2. Start Office Network using the in-app range controls. Select Office Network analyst workstation and connect.
3. Execute harmless checks: pwd, id, bash --version, ls /lab/evidence/IR-2026-014, python3 /lab-tools/tool-inventory.py --output-dir /tmp/reports/tool-inventory.
4. Confirm terminal input and output work, output ordering is stable, resizing changes PTY columns/rows, Ctrl+C interrupts a foreground sleep, Stop closes the shell, Reset restarts a shell, Destroy removes the session, and expiry/shutdown cleans up the host Compose exec process. Confirm the analyst container itself remains up until the range is stopped.
5. Repeat with Blue-team Incident analyst workstation and verify /lab-tools/triage.py and the expected synthetic incident records.
6. Confirm using one range's session ID through the other range's URL is rejected. Confirm unknown lab IDs and malformed session routes fail closed. Confirm the browser never provides a container ID, arbitrary command selector, Compose path or engine socket.
7. Inspect browser console, sidecar log and network requests for errors. Fix keyboard, resize, route, polling, session-generation, cleanup or UI defects with tests. Do not claim full-screen editors work unless you test them.

PHASE 4 — WINDOWS / ACTIVE DIRECTORY VM LAB
1. Do not install a hypervisor, alter firmware settings, change host firewall policy or download Windows media automatically.
2. Inspect Ubuntu host capability: uname -m, virt-host-validate qemu, virsh version, virt-install --version, and whether /dev/kvm, OVMF and swtpm are available.
3. If the learner has not supplied usable Windows Server and Windows 11 Pro/Enterprise/Education ISO paths, do not create VMs. Record precisely which ISO is missing and leave the lab ready for manual provisioning. Never search the entire home directory for proprietary media.
4. If both ISO paths are explicitly supplied and the learner has authorized VM creation, verify the libvirt network definition has no <forward> element, create only the fixed DC/client VMs on cyberquest-ad-isolated, and confirm each VM has exactly one NIC on that network. Do not add a NAT/default/bridged/public NIC.
5. Complete Windows installation through the guest console with the learner. Do not save ISO content, product keys or passwords in Git.
6. Run Configure-DomainController.ps1, reboot, run Seed-DemoDirectory.ps1, join the Windows client with Join-WindowsClient.ps1, and run Audit-Directory.ps1. Verify DNS, no default guest route, fictional OU/user/group structure, domain membership and read-only audit outputs.
7. Keep VM snapshot/recovery and disposal manual and follow Microsoft AD DS recovery guidance. Never delete VM disks automatically.
8. If guest installation cannot be completed in this session, record the source/static checks separately from the real-domain acceptance. Do not call a static VM lab a running domain.

PHASE 5 — DESKTOP AND CLEAN RECIPIENT VERIFICATION
1. Build the Linux desktop package with:
   npm run tauri:build -- --bundles deb
2. Inspect the .deb contents and confirm that it includes:
   - dist-desktop offline UI assets;
   - sidecar source and startup resources;
   - both Compose manifests and every Docker build context;
   - labs/windows-ad source and PowerShell scripts;
   - evidence and professional tool sources referenced by the shared Dockerfile.
3. If a separate clean Ubuntu recipient machine or pristine disposable Ubuntu VM is available, install the .deb there, launch CyberQuest, authenticate the actual Tauri webview to the managed sidecar, start a range, connect the analyst terminal, and exercise Stop/Destroy/exit cleanup. Do not label the development machine a clean recipient.
4. Run Playwright and accessibility checks. Record any tests skipped because the recipient VM, browser binary, hypervisor, ISO or native dependency is not available.
5. Do not claim the unsigned Windows MSI is a working native Windows shell. Its sidecar/provider is not implemented.

PHASE 6 — FINISH THE REPOSITORY WORK
1. Fix only issues reproduced by the above checks; add regression tests and update documentation with actual observations.
2. Update IMPLEMENTATION_STATUS.md, CyberQuest_Implementation_Status.md, README.md, LEARNER_HANDBOOK.md, PACKAGE_MANIFEST.md, COPILOT_IMPLEMENTATION_LOG.md, COPILOT_EXPERT_RANGE_HANDOFF.md, COPILOT_NEXT_STEPS.md and DOCUMENTATION_INDEX.md so all status statements agree.
3. Run final JS/Python/shell/test checks again.
4. Commit every approved code/documentation fix only to the existing update branch. Push update. Open one pull request from update to main if one does not already cover these commits. Do not merge it.
5. Report:
   - exact commit and PR URL;
   - exact commands run and pass/fail/skip counts;
   - Docker/Podman image architecture, base digest, APT snapshot and image manifest result;
   - terminal lifecycle result for both ranges;
   - Windows VM/domain status and any missing ISO/hypervisor dependency;
   - whether a separate clean recipient machine was used;
   - every unverified boundary.
6. Do not ask the learner to wait, promise later background work, or say a feature passed without real evidence.

Safety: all targets stay inside the supplied CyberQuest lab networks and synthetic evidence. Never run public scans, expose the training services to 0.0.0.0, mount host folders or the engine socket, disable host security, or use real domain credentials.
~~~

## After Copilot completes

Review its branch diff and test evidence before merging the PR. A green syntax/unit suite is not the same as a live range, Windows domain or clean-recipient acceptance test. Keep the final limitations explicit.
