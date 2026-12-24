# CyberQuest Expert Track — integrated advanced curriculum

The Expert Track is now part of the application. Open **Expert Track** from the left navigation. Its source of truth is `expert-track.js`; the application renders its modules, prerequisites, four explanation levels, lab boundaries, evidence checklist, pass criteria and knowledge checks. Completion is saved locally.

This document explains how to use the track and how its content maps to the career handbooks.

## What “expert” means here

Expert is not a badge earned by completing a number of tool commands. It is a direction of sustained professional development. The learner should be able to work within written scope, understand system behavior, distinguish observation from inference, preserve evidence, explain uncertainty, fix or recommend fixing root causes, verify changes and communicate to another practitioner.

CyberQuest's progression borrows the *structure* of role-based, hands-on learning paths and practical skills assessments used by established training providers, without copying their proprietary content. The career mapping is also designed to be extensible against the NIST NICE Framework's work-role, task, knowledge and skill model.

References for further context:

- [Hack The Box Academy](https://academy.hackthebox.com/) — role-oriented and skill-oriented learning paths.
- [HTB penetration testing process module](https://academy.hackthebox.com/course/preview/penetration-testing-process) — assessment workflow and reporting context.
- [PortSwigger Web Security Academy](https://portswigger.net/web-security) — topic-based web-security lessons and practical labs.
- [NIST NICE Framework](https://www.nist.gov/itl/applied-cybersecurity/nice/nice-framework-resource-center) — work roles, tasks, knowledge and skills.
- [MITRE ATT&CK](https://attack.mitre.org/) — a common language for adversary tactics and techniques.

## Five progression levels

| Level | Focus | Expected outcome |
|---|---|---|
| 1 — Operator | Linux baseline, identities, permissions, services, logs and SSH hardening | Operate a disposable system and explain its observed state |
| 2 — Networks and automation | Packet evidence, service verification and Python log engineering | Produce repeatable network and log evidence |
| 3 — Specialist | Detection engineering, incident timelines, forensic acquisition and web assessment | Complete a bounded specialist investigation |
| 4 — Engineer | Threat modelling, Active Directory audit, cloud identity and risk remediation | Design, audit, remediate and retest controls |
| 5 — Towards expert practice | Vulnerability root cause, reverse engineering and enterprise capstone | Produce peer-reviewable work with defensible evidence |

The app currently contains 20 original Expert modules across these levels. They have explicit prerequisite identifiers and are mapped to eight career paths. Some modules require a real Linux VM or a full Windows/Active Directory environment; where that environment is not installed, the theory and preparation remain available but the VM exercise must not be marked as performed.

## Eight career routes

- [SOC Analyst](./career-resource-packs/soc-analyst.md)
- [Penetration Tester](./career-resource-packs/penetration-tester.md)
- [DFIR](./career-resource-packs/dfir.md)
- [Application Security](./career-resource-packs/application-security.md)
- [Cloud Security](./career-resource-packs/cloud-security.md)
- [GRC](./career-resource-packs/grc.md)
- [Security Engineering](./career-resource-packs/security-engineering.md)
- [Vulnerability Management](./career-resource-packs/vulnerability-management.md)

Each handbook is bundled as Markdown so it can be read offline and searched through the Guides & Documents view.

## Required study method

For every module:

1. Read the four teaching layers: simple, technical, professional and advanced.
2. Write down unfamiliar terms and use the Field Guide glossary.
3. Follow the prerequisites; do not treat a quiz as a substitute for missing knowledge.
4. Read the lab topology, reset instructions and boundary before starting.
5. Perform the workflow in the named training environment. Keep the supplied evidence separate from personal files.
6. Produce every listed evidence item.
7. Complete the knowledge check and explain why the other options are weaker.
8. Save your evidence and a short reflection in the local Field Guide.

The application's completion checkbox is an honor-system learning record; it does not independently verify an uploaded report or prove professional competency. For a serious assessment, have another person review the artifacts against the stated pass criteria.

## Lab reality and prerequisites

CyberQuest intentionally distinguishes four types of practice:

- **Browser simulation:** deterministic fictional data; no host shell or network access.
- **Browser Python:** bundled Pyodide WebAssembly runtime; useful for many Python exercises, but not a complete operating-system environment.
- **Local isolated process:** Linux PTY/Bash and native Python via the existing sidecar when Bubblewrap and required Linux features are available.
- **Container ranges:** the packaged Office Network and Blue-team Incident scenarios, started only by the local sidecar using allow-listed Compose files. They require a supported local Docker/Podman Compose engine.

The Office Network range contains a web target, an internal synthetic records service and an analyst workstation; Blue-team Incident contains a dashboard, synthetic identity events and an analyst workstation. Each uses an internal-only container network and publishes only its web endpoint on loopback. These are contained multi-container exercises, not a full Windows domain or enterprise-scale HTB machine.

Full Windows virtual machines, a real Active Directory domain, richer multi-host attack/defence scenarios, and a native desktop installer still require host-specific configuration and legal OS installation media. See [`COPILOT_EXPERT_RANGE_HANDOFF.md`](./COPILOT_EXPERT_RANGE_HANDOFF.md) for the remaining implementation and setup boundary.

## Extension policy

New Expert modules belong in `expert-track.js` and must include: unique ID, progression level, career mappings, prerequisites, multi-level teaching, workflow, lab mode/topology/reset/boundary, evidence checklist, pass criteria and a reasoning-based assessment. New offline career materials belong in `career-resource-packs/` and must be added to `offlineResourceFiles`, `DOCUMENTATION_INDEX.md` and the service-worker cache list. Tests must validate every referenced module and pack.

## Professional work products and tool selection

The role handbooks now link to a shared professional toolkit and role-to-tool matrix. Choose tools based on the task and evidence source rather than installing every available product. The analyst workstation bundles the core local Linux/DFIR/network analysis tools; enterprise SIEM, EDR, cloud and commercial web-testing platforms remain optional integrations and are not claimed to be connected.

A completed Expert module should produce a reviewable artifact where the environment supports it: evidence manifest, timeline, scoped inventory, detection logic, validated finding, code/configuration change, exception record or retest report. Use `PROFESSIONAL_PORTFOLIO_GUIDE.md` to assess the quality of the work. Synthetic case completion is not production incident-response experience or a job guarantee.
