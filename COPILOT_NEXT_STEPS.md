# CyberQuest — Copilot continuation and local polish instructions

This document describes the remaining work after PR #5 (consolidated workstation and investigation cases) and PR #6 (sandbox/test repairs), plus the professional-toolkit expansion on the existing `update` branch.

## Repository working rule

- Do not create branches. The only working branch is `update`; `main` is the merge target.
- The owner permits multiple pull requests, but every future commit for this work must be pushed to `update`.
- Open any follow-up PR with base `main` and compare/head `update`. Never create a differently named branch.
- Do not force-push or rewrite history. Fetch, inspect the current heads and use a normal fast-forward update.
- Do not remove user data, untracked files or local configuration without checking what they contain first.

## Current project capabilities

- Offline academy with common foundations, eight specialist career routes and an integrated Expert Track.
- Real Linux Bash PTY and isolated Python runner using Bubblewrap on compatible Linux hosts.
- Two fixed, internal-only three-container ranges: Office Network and Blue-team Incident.
- Shared Debian analyst workstation with Bash/GNU tools, Git, ripgrep, SQLite, Nmap, TShark, tcpdump, YARA, Python and offline analysis scripts.
- Synthetic IR-2026-014 and CQ-IR-004 investigation data, plus a synthetic vulnerability register.
- Local web security workshop with intentionally vulnerable examples and corrected server-side examples.
- Local tool inventory, IOC extraction, transparent synthetic vulnerability triage, SSH/Nginx summaries, evidence hashing, saved-PCAP summaries, fixed-alias Nmap inventory and cross-source correlation.
- Professional toolkit, role-to-tool matrix, job-style workflows, report templates and portfolio guide.

## First task — run the current suite after merging the update PR

Use the learner's own Ubuntu host:

~~~bash
git switch main
git pull --ff-only origin main
git status --short
npm ci
npm run check:js
npm run check:python
npm test
~~~

If the generated stray directory beginning with the literal text `${2:-` still appears, inspect it first. It was produced by an earlier Nginx output-path bug. Only remove that exact generated path after confirming it contains no learner data.

Do not change a security test merely to make it pass. For PTY failures, capture the actual terminal output, cursor offsets, command echo and shell prompt sequence. Do not weaken network isolation or expose host files.

## High-priority engineering tasks still not complete

1. **In-app analyst-container PTY integration.** The current xterm.js terminal is a real Bash PTY in Bubblewrap, while the more complete Nmap/TShark workstation is entered from a separate host terminal using Compose exec. Implement a narrow authenticated sidecar API for the fixed analyst container terminal only if it can be done without exposing the engine socket, arbitrary container IDs, arbitrary commands, arbitrary Compose manifests or host mounts. Add tests for authentication, origin checks, lifecycle, timeout, output/input limits, fixed range selection, cleanup and failure states. Keep the current host-terminal path as a fallback until the new path passes on Linux.
2. **Reproducible workstation build.** Pin the Debian base image to an immutable digest, record exact package versions and an APT snapshot date, generate a build manifest/SBOM, and rebuild both ranges. Verify architecture compatibility and the offline export/load path.
3. **Container/host validation.** On the learner's selected Linux host, build, start and stop both ranges using the in-app range manager. Verify internal DNS, health, loopback publishing, UID/GID, effective capabilities, read-only roots, resource limits, no host mounts, and cleanup. Run all analyst scripts and compare outputs with the synthetic expected results.
4. **Advanced environments.** Windows/Active Directory VMs, multi-host enterprise ranges, memory/disk forensics VMs and reverse-engineering environments require a separate provider design, licensed guest media, snapshots/revert, bounded resources and host-specific runtime tests. Do not describe them as implemented until they can be provisioned and tested.
5. **Desktop and browser polish.** Re-run Playwright and accessibility tests after UI changes. Validate keyboard use, screen-reader labels, terminal resize, stale-session handling, offline reload and a clean Linux recipient install. Windows MSI and native Windows sidecar support remain separate work.

## Professional learning-content quality bar

For any new workflow or lesson:
- identify the role task and prerequisites;
- state authorization/scope, environment and safe reset method;
- use supplied synthetic evidence or a local target;
- explain each tool's purpose, exact command/query, important options and expected output;
- include common failure modes and alternative explanations;
- require evidence references, report, remediation and retest;
- distinguish what is installed from optional tools and design exercises;
- link authoritative, current resources and record the edition/access date where useful;
- add offline cache/index entries and tests for every new Markdown file and local asset.

## Verification and reporting discipline

- Run `npm run check:js`, `npm run check:python`, `npm run check:shell` and `npm test`.
- Run Compose config checks and both real image builds on an engine-enabled host.
- Never mark a container, VM, YARA rule, tool integration or desktop package verified from source inspection alone.
- Record exact test counts and skips; distinguish environment limitations from source failures.
- Update `IMPLEMENTATION_STATUS.md`, `CyberQuest_Implementation_Status.md`, `COPILOT_IMPLEMENTATION_LOG.md`, `PACKAGE_MANIFEST.md` and `DOCUMENTATION_INDEX.md` together when the facts change.
- Open subsequent pull requests from `update` to `main`; do not create another branch.
