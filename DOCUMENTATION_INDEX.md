# CyberQuest v6 documentation index

Start with the learner handbook. It combines first-run setup, the chronological study route, offline use, local lab instructions, troubleshooting and safety boundaries. The implementation specification and Copilot documents are for developers, not prerequisites for learning cybersecurity.

In the in-app reader, Markdown guides open inside the reader, packaged scripts and data open at their local file locations, and secure external references open in a new tab.

## Start here

- [`REAL_WORLD_LABS.md`](./REAL_WORLD_LABS.md) — overview and entry point for the CQ-IR-004 investigation case.

- [`CyberQuest learner handbook`](./LEARNER_HANDBOOK.md) — single chronological guide for setup, course order, Bash and Python labs, readiness checks, offline use, labs and troubleshooting.
- [`README.md`](./README.md) — short overview of the application and its capability boundaries.
- [`HOST_OS_GUIDE.md`](./HOST_OS_GUIDE.md) — choose Ubuntu or Kali, prepare a rootless container engine and verify the Linux host.
- [`labs/PROFESSIONAL_REAL_WORLD_LABS.md`](./labs/PROFESSIONAL_REAL_WORLD_LABS.md) — genuine Bash and analyst-container workflows for SSH, Nginx, JSONL, PCAP, hashing and scoped Nmap.
- [`labs/analyst-workstation/README.md`](./labs/analyst-workstation/README.md) — real Debian analyst workstation, tool boundaries, container access and offline image preparation.
- [`labs/professional-evidence/IR-2026-014/README.md`](./labs/professional-evidence/IR-2026-014/README.md) — scope, evidence manifest, expected observations and reporting requirements for the synthetic incident case.
- [`CAREER_PATHS_AND_RESOURCES.md`](./CAREER_PATHS_AND_RESOURCES.md) — comparison of eight careers, shared foundations and curated resources.
- [`career-resource-packs/README.md`](./career-resource-packs/README.md) — index of eight local career handbooks.
- [`EXPERT_TRACK.md`](./EXPERT_TRACK.md) — five levels of hands-on work from beginner to advanced, with a pass test for each.
- [`career-resource-packs/application-security.md`](./career-resource-packs/application-security.md) — offline application-security career handbook.
- [`career-resource-packs/cloud-security.md`](./career-resource-packs/cloud-security.md) — offline cloud-security career handbook.
- [`career-resource-packs/dfir.md`](./career-resource-packs/dfir.md) — offline digital forensics and incident-response handbook.
- [`career-resource-packs/grc.md`](./career-resource-packs/grc.md) — offline governance, risk and compliance handbook.
- [`career-resource-packs/penetration-tester.md`](./career-resource-packs/penetration-tester.md) — offline penetration-testing career handbook.
- [`career-resource-packs/security-engineering.md`](./career-resource-packs/security-engineering.md) — offline security-engineering career handbook.
- [`career-resource-packs/soc-analyst.md`](./career-resource-packs/soc-analyst.md) — offline SOC analyst career handbook.
- [`career-resource-packs/vulnerability-management.md`](./career-resource-packs/vulnerability-management.md) — offline vulnerability-management career handbook.
- [`COPILOT_EXPERT_RANGE_HANDOFF.md`](./COPILOT_EXPERT_RANGE_HANDOFF.md) — analyst-container terminal and Windows/AD lab architecture, measured host acceptance, and remaining platform limits.
- [`labs/web-security-lab/README.md`](./labs/web-security-lab/README.md) — local vulnerable web workshop and its fixed-code comparisons.
- [`labs/ranges/office-network/README.md`](./labs/ranges/office-network/README.md) — isolated three-container office network range and offline image preparation.
- [`labs/ranges/blue-team-incident/README.md`](./labs/ranges/blue-team-incident/README.md) — synthetic incident triage range, analyst exercises and offline image preparation.
- [`labs/windows-ad/README.md`](./labs/windows-ad/README.md) — real Windows Server/Active Directory lab using Ubuntu libvirt, licensed guest media and an isolated private network.
- [`labs/windows-ad/EXERCISES.md`](./labs/windows-ad/EXERCISES.md) — domain build, least-privilege directory setup, client join, directory audit, GPO and Windows event exercises.
- [`PACKAGE_MANIFEST.md`](./PACKAGE_MANIFEST.md) — contents of this complete archive and the exact verification results recorded for the package.
- [`DOCUMENTATION_INDEX.md`](./DOCUMENTATION_INDEX.md) — a complete index of the documents available in CyberQuest.
- [`V5_REVIEW_REPORT.md`](./V5_REVIEW_REPORT.md) — how to follow the organized learning journey, career coverage, Bash mode distinctions, verification boundaries and remaining work.
- [`labs/python/README.md`](./labs/python/README.md) — how to run the six Python scripts and their sample data.
- [`labs/python/EXPLANATIONS.md`](./labs/python/EXPLANATIONS.md) — step-by-step explanations of the six Python exercises.
- [`vendor/pyodide/NOTICE.md`](./vendor/pyodide/NOTICE.md) — Pyodide runtime attribution and package notices.

- [`labs/real-world/README.md`](./labs/real-world/README.md) — beginner SSH/web investigation using the shared real Linux analyst workstation.
- [`labs/real-world/workflows/auth-incident.md`](./labs/real-world/workflows/auth-incident.md) — command-by-command investigation workflow and limitations.

- [`PROFESSIONAL_TOOLKIT.md`](./PROFESSIONAL_TOOLKIT.md) — bundled versus optional security tools, safe usage boundaries, role-to-tool guidance and authoritative technical references.

- [`PROFESSIONAL_PORTFOLIO_GUIDE.md`](./PROFESSIONAL_PORTFOLIO_GUIDE.md) — role-based portfolio projects, evidence standards, assessment rubric and interview preparation.

- [`labs/professional-workflows/README.md`](./labs/professional-workflows/README.md) — step-by-step SOC, vulnerability, network, AppSec, DFIR, cloud and GRC workflows with expected work products.

- [`labs/professional-workflows/role-to-tool-matrix.md`](./labs/professional-workflows/role-to-tool-matrix.md) — maps eight cybersecurity career routes to bundled/optional tools and portfolio evidence.

- [`labs/professional-evidence/vulnerability-management/README.md`](./labs/professional-evidence/vulnerability-management/README.md) — synthetic vulnerability register, fields, transparent scoring caveats and exercises.

- [`labs/professional-workflows/report-templates/security-finding.md`](./labs/professional-workflows/report-templates/security-finding.md) — reproducible security-finding report with scope, evidence, impact, remediation and retest.

- [`labs/professional-workflows/report-templates/incident-report.md`](./labs/professional-workflows/report-templates/incident-report.md) — incident response report and UTC timeline template.

- [`labs/professional-workflows/report-templates/chain-of-custody.csv`](./labs/professional-workflows/report-templates/chain-of-custody.csv) — evidence acquisition, handling, integrity and access register.

- [`labs/professional-workflows/report-templates/vulnerability-exception.md`](./labs/professional-workflows/report-templates/vulnerability-exception.md) — time-bound risk exception, compensating controls and approval template.

- [`labs/professional-workflows/report-templates/cloud-iam-review.md`](./labs/professional-workflows/report-templates/cloud-iam-review.md) — cloud identity and configuration review template for an authorized sandbox.

- [`labs/professional-workflows/portfolio-submission-checklist.md`](./labs/professional-workflows/portfolio-submission-checklist.md) — checklist for sanitized, reproducible cybersecurity work samples.

- [`labs/professional-evidence/IR-2026-014/rules/README.md`](./labs/professional-evidence/IR-2026-014/rules/README.md) — scope and safe interpretation of the harmless YARA training marker.

- [`labs/real-world/evidence/auth-incident/CASE_NOTES.md`](./labs/real-world/evidence/auth-incident/CASE_NOTES.md) — beginner case notes, scope, synthetic context and expected evidence observations.

- [`labs/real-world/tests/acceptance.md`](./labs/real-world/tests/acceptance.md) — acceptance criteria for the CQ-IR-004 starter investigation.

## Lab and technical reference

- [`DOCKER_SETUP.md`](./DOCKER_SETUP.md) — setup, isolation checks and offline preparation for both current container ranges.
- [`VIRTUALIZATION_SETUP.md`](./VIRTUALIZATION_SETUP.md) — Ubuntu libvirt prerequisites, private network, Windows VM provisioning and provider limitations.
- [`scripts/verify-recipient-machine.sh`](./scripts/verify-recipient-machine.sh) — clean Linux recipient test, optional Docker/Podman analyst image builds, browser suite and Linux desktop package build.
- [`TERMINAL_ARCHITECTURE.md`](./TERMINAL_ARCHITECTURE.md) — how the simulator, real Bash PTY and isolated Python runner differ.
- [`sidecar/README.md`](./sidecar/README.md) — sidecar setup, local API boundaries and runtime details.
- [`LAB_SECURITY.md`](./LAB_SECURITY.md) — security boundaries and safe use of practical environments.

## Project development and architecture

- [`COPILOT_SETUP_REQUIRED.md`](./COPILOT_SETUP_REQUIRED.md) — measured development-host acceptance and environment-specific limits.
- [`IMPLEMENTATION_STATUS.md`](./IMPLEMENTATION_STATUS.md) — verified implementation, test evidence and host-dependent limitations.
- [`ARCHITECTURE.md`](./ARCHITECTURE.md) — source layout, data flow, career module mapping and sidecar architecture.
- [`COPILOT_FULL_SPECIFICATION.md`](./COPILOT_FULL_SPECIFICATION.md) — the complete user-provided implementation directive, preserved verbatim.
- [`COPILOT_NEXT_STEPS.md`](./COPILOT_NEXT_STEPS.md) — consolidated acceptance status and the remaining host-specific work.
- [`COPILOT_IMPLEMENTATION_LOG.md`](./COPILOT_IMPLEMENTATION_LOG.md) — work performed, tests run and limitations found.
- [`CyberQuest_Copilot_Handoff.md`](./CyberQuest_Copilot_Handoff.md) — short handoff pointing to the canonical status and acceptance checklist.
- [`CyberQuest_Implementation_Status.md`](./CyberQuest_Implementation_Status.md) — short compatibility summary of current acceptance evidence.
- [`RESEARCH-AND-ROADMAP.md`](./RESEARCH-AND-ROADMAP.md) — research notes and longer-term development direction.

## Extending the academy

- [`CONTENT_AUTHORING.md`](./CONTENT_AUTHORING.md) — how to add and validate educational modules and content packs.
- [`career-paths.js`](./career-paths.js) — career definitions, shared foundation IDs, resource collections and tool guides.
- [`academy-curriculum.js`](./academy-curriculum.js) — specialist lesson modules and glossary data.
- [`study-sequence.js`](./study-sequence.js) — prerequisite-ordered route construction and progression rules.
- [`docs/module-pack.schema.json`](./docs/module-pack.schema.json) — schema for importable course packs.
- [`docs/sample-course-pack.json`](./docs/sample-course-pack.json) — an example educational content pack.

## Canonical acceptance documents

`COPILOT_NEXT_STEPS.md` and `IMPLEMENTATION_STATUS.md` are the canonical acceptance checklist and status. The two `CyberQuest_*.md` files are concise compatibility summaries; update them when the canonical status materially changes.
