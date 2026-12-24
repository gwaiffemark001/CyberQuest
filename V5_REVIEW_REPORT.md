# Historical v5 review — superseded by v6

> This report records the v5 review only. For current application capabilities, tests and outstanding work, see `IMPLEMENTATION_STATUS.md` and `COPILOT_EXPERT_RANGE_HANDOFF.md`.

# CyberQuest v5 review and learner workflow

## What this release is

This package is a continuation of the user-supplied Copilot build, not a replacement project. It preserves the browser academy, the original course materials, simulated command/range exercises and the new Python sidecar supplied by Copilot. The central change is that the learning journey is organized as common foundations followed by a chosen career workspace.

## Recommended learner sequence

1. Open **Overview** and read the short explanation of the learning journey.
2. Complete **Common foundations** in order. You can read ahead, but path checkpoints enforce prerequisites.
3. Open **Choose a career** and compare the responsibilities, skills, challenges and learning level for each role.
4. Select one role. **My career workspace** then brings the shared foundation modules together with that role's specialist modules. It also shows role-specific tools and how to begin using them, five practical stages, five portfolio ideas and six curated external resources.
5. Use **Learning resources** to see the resources for the selected career. Return to career selection to switch direction later. Previous progress remains saved.
6. Use **Labs & practice** after reading the relevant lessons. Start with the virtual command simulator; it requires no setup.

## Career coverage

Eight specialist routes are available: SOC/Security Operations, Penetration Testing, Digital Forensics and Incident Response, Application Security, Cloud Security, Governance/Risk/Compliance, Security Engineering and Vulnerability Management. Each has six curated resources with purpose/access/level/how-to-use notes; five sequenced practical exercises with expected evidence; five portfolio project ideas; specialist module mappings; and beginner tool guides. Across the roles this is 48 curated resources, 40 practical stages, 40 project ideas and 40 tool guides.

## Understanding the Linux command laboratory

The learner should start with **Mode 1 — Virtual command simulator**. It is a browser-based teaching simulation, not Bash, and cannot read or modify the host computer.

**Mode 2 — Real isolated Linux Bash** is optional. It starts a genuine Bash process connected to a PTY inside a Bubblewrap sandbox through the local Python sidecar. It is designed for compatible Linux systems only. The learner should not attempt it before completing some Mode 1 tasks. The Bash section of `LEARNER_HANDBOOK.md` explains the terminal/shell difference, setup, private token, local services, first commands, cleanup and troubleshooting. The browser bundles xterm.js for terminal input/output and resizing. Windows native Bash isolation is not included, and WSL has not been verified.

## Verification boundary

The original v5 verification run completed JavaScript syntax checks, Python compilation, 11 Python unit tests, and the curriculum, career, command challenge, command lab, content-pack, rendering-safety and offline-asset checks. Eight additional Python tests were skipped at that time because Bubblewrap was unavailable.

Browser visual end-to-end testing was also not completed in this environment. The browser automation attempt was blocked by the environment. The actual sidecar and sandbox therefore require user-machine verification; do not treat code presence as proof that local isolation works.

## Remaining major development work

The original implementation directive is preserved in `COPILOT_FULL_SPECIFICATION.md`. The following major work is not complete: Tauri desktop packaging, Docker/Podman multi-machine cyber range, intentionally vulnerable local web applications, Windows VM/Active Directory environments, and more detailed textbook-depth expansion across all specialist lessons. The current simulator is not a substitute for these.

See `IMPLEMENTATION_STATUS.md` and `COPILOT_NEXT_STEPS.md` for the tracked status and next implementation tasks.

## Subsequent terminal verification — 22 December 2026

The current execution host now has Bubblewrap and working namespaces. The complete 19-test Python suite passes with no skips, including genuine Bash PTY and isolated native Python runtime/boundary tests. xterm.js 5.5.0 and addon-fit 0.10.0 plus Pyodide 0.29.3 are locally vendored and included in service-worker caching. Interactive localhost browser tests verified xterm input/output, resize, reset/destroy and Pyodide execution, sample-file access, tracebacks, offline operation, stop and timeout. This later verification supersedes the earlier skipped-test note above. Comprehensive visual/accessibility review, full-screen terminal programs and verification on the learner's own laptop remain outstanding; see `IMPLEMENTATION_STATUS.md`.
