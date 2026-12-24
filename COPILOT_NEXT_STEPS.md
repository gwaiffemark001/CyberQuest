# CyberQuest v6 — current Copilot continuation instructions

This file supersedes the original v5 task list. The current implementation state is recorded in `IMPLEMENTATION_STATUS.md`; the detailed host-dependent specification is `COPILOT_EXPERT_RANGE_HANDOFF.md`.

## Do not recreate existing work

The current package already contains the integrated Expert Track (20 modules / five levels), eight offline career handbooks, the bundled Pyodide browser runtime, xterm.js and the existing Linux sidecar, a loopback vulnerable web workshop, and two fixed three-container Compose scenarios (Office Network and Blue-team Incident). Preserve the existing implementation and progress data.

## Remaining priorities

1. Diagnose Docker Engine 29.1.3 host-port publication for both fixed ranges and resolve the Blue-team dashboard health check. Both Docker projects built and internal analyst/service HTTP worked, but host ports 8088/8090 were not published; the Blue-team health status remained `starting`. The test projects were removed. Do not weaken internal isolation or grant root-equivalent Docker socket access.
2. Add further fixed, reviewed Compose scenarios (web application stack, Linux infrastructure) only with pinned base images, internal-only networks, loopback-only published ports, non-root users, no privileged mode, no host mounts/socket, dropped capabilities, resource limits and lifecycle tests. Do not recreate the completed Blue-team Incident range.
3. Implement a separate allow-listed Windows/Linux VM provider abstraction with actual host capability detection, snapshot/revert and cleanup. Keep Windows installation media learner-supplied and legally licensed. Provide simulated AD exercises when VMs are unavailable.
4. Build a genuine multi-machine Active Directory scenario only on a supported, isolated hypervisor with a domain controller, Windows client, member server and analyst workstation. Add detection and remediation exercises, not just attack steps.
5. Verify the rebuilt Linux `.deb` on a clean recipient computer; its extracted-package launch, bundled paths, loopback sidecar, token deletion, private app-data permissions, Tauri-origin CORS and parent-death cleanup passed on the development host. The browser API test mocks the native Tauri invoke command; authenticated interaction inside the actual webview remains unverified. Run the Windows MSI workflow on Windows.
6. The full Playwright matrix is complete: 54/54 scenarios passed across Chromium, Firefox and WebKit, including axe audits, keyboard flows, laptop viewport checks, desktop-origin API tests and the progress-preserving stale-cache recovery. Do not rerun it unless browser-facing code changes. Perform manual screen-reader/visual checks and offline image/tool import verification.
7. Diagnose the remaining Docker host-port/Blue-team health failure without weakening isolation. Verify both ranges through the sidecar after a safe fix.
8. Verify the current Linux `.deb` on a clean recipient machine and automate an authenticated action in the actual Tauri webview. Run the Windows MSI workflow on Windows; implement Windows sidecar and VM support only with suitable host hardware, tools and licensed media.

## Required work discipline

- Read `IMPLEMENTATION_STATUS.md`, `COPILOT_EXPERT_RANGE_HANDOFF.md`, `LAB_SECURITY.md` and `VIRTUALIZATION_SETUP.md` before coding.
- Inspect actual source before editing; do not rely on old v5 notes.
- Do not expose arbitrary shell execution, arbitrary Compose paths, Docker sockets or user-supplied VM commands through the browser.
- Keep all targets local and isolated. Never test public systems from a lab.
- Preserve existing course progress and include database migrations for future changes.
- Run `npm run check:js`, `npm run check:python` and `npm test` after changes. Add host integration tests only when the corresponding engine is actually available; otherwise mark them skipped with an explicit reason.
- Update `IMPLEMENTATION_STATUS.md` and `COPILOT_IMPLEMENTATION_LOG.md` with actual work and test outcomes.
