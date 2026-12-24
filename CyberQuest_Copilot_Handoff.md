# CyberQuest v6 — current Copilot continuation instructions

This file supersedes the original v5 task list. The current implementation state is recorded in `IMPLEMENTATION_STATUS.md`; the detailed host-dependent specification is `COPILOT_EXPERT_RANGE_HANDOFF.md`.

## Do not recreate existing work

The current package already contains the integrated Expert Track (20 modules / five levels), eight offline career handbooks, the bundled Pyodide browser runtime, xterm.js and the existing Linux sidecar, a loopback vulnerable web workshop, and two fixed three-container Compose scenarios (Office Network and Blue-team Incident). The professional-real-world-labs feature branch adds a real Debian analyst workstation, the IR-2026-014 evidence case and scripts, a session-protected IDOR example, and a separate Ubuntu/Kali host guide. These changes are in PR #2 and are not yet merged to main. Preserve all existing course content and progress data.

## Remaining priorities

1. **Complete review and validation of PR #2** (https://github.com/gwaiffemark001/CyberQuest/pull/2). Do not merge it while checks are red or the workstation image is unverified. The new Actions workflow currently reports failed jobs with no assigned runner and no recorded steps/log output; determine whether repository Actions/runner execution is available, then run equivalent local checks if required. Record actual outcomes in IMPLEMENTATION_STATUS.md.
2. **Build and verify the new analyst workstation on a real host.** On Ubuntu, build both Compose images with rootless Podman (preferred) and, separately, Docker if installed. Validate internal service DNS, analyst-to-service connectivity, loopback port publishing, non-root UID/GID, dropped capabilities, read-only filesystem, effective PID limits and report writes to /tmp. The earlier v6 Podman checks do not verify the new Debian image. Do not weaken isolation to make a test pass.
3. **Pin release image inputs.** The shared analyst Dockerfile currently uses debian:bookworm-slim and live APT repositories. Resolve the base-image digest, record package versions or use a dated package snapshot, rebuild both analyst images, rerun tests, and export/hash a matching offline image archive before calling the workstation reproducible.
4. **Finish the analyst terminal integration.** The genuine Bash PTY and the analyst Compose workstation are currently separate: learners enter the latter from a host terminal with docker compose exec analyst bash or podman compose exec analyst bash. If adding an in-app xterm.js connection, make the sidecar attach only to the fixed analyst service of the two allow-listed ranges, use a real PTY, enforce session TTL and resource limits, verify read-only evidence and preserve the current no-socket/no-arbitrary-command boundary.
5. **Resolve the existing Docker host-port issue.** Earlier Docker Engine checks built the ranges and reached internal services, but host ports 8088/8090 did not publish correctly and Blue-team health remained starting. Retest with the new image and current Docker networking/firewall backend. Keep loopback-only publishing and internal networks; do not grant root-equivalent Docker socket access to the browser.
6. **Verify the Linux desktop release on a clean recipient machine.** The .deb and sidecar passed development-host checks, but a clean recipient install and authenticated action in the actual Tauri webview remain unverified. Run the Windows MSI workflow on Windows; do not claim Windows sidecar or native shell support until implemented and tested.
7. **Keep larger virtualization work separate.** Windows/Active Directory, multi-machine Linux infrastructure, reverse-engineering VM and hypervisor providers need allow-listed provider APIs, supported host capability detection, learner-supplied licensed media, snapshots/revert, cleanup and true multi-VM runtime tests. Simulated exercises must be clearly labeled when VMs are unavailable.
8. **Complete manual accessibility and offline checks.** The automated browser matrix passed previously, but manual screen-reader/visual checks and import of offline container-image archives remain. Re-run the browser matrix only when browser-facing code changes.

## Required work discipline

- Read `IMPLEMENTATION_STATUS.md`, `COPILOT_EXPERT_RANGE_HANDOFF.md`, `LAB_SECURITY.md` and `VIRTUALIZATION_SETUP.md` before coding.
- Inspect actual source before editing; do not rely on old v5 notes.
- Do not expose arbitrary shell execution, arbitrary Compose paths, Docker sockets or user-supplied VM commands through the browser.
- Keep all targets local and isolated. Never test public systems from a lab.
- Preserve existing course progress and include database migrations for future changes.
- Run `npm run check:js`, `npm run check:python` and `npm test` after changes. Add host integration tests only when the corresponding engine is actually available; otherwise mark them skipped with an explicit reason.
- Update `IMPLEMENTATION_STATUS.md` and `COPILOT_IMPLEMENTATION_LOG.md` with actual work and test outcomes.
