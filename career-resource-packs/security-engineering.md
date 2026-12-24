# Security Engineer / Security Architect — Offline Career Pack

> Original offline curriculum. Make configuration changes only on disposable systems or with explicit organizational approval.

## Purpose of the role
Security engineers build and operate the controls that make systems safer. They translate risks into architecture, configurations, automation, monitoring and tested recovery.

## Complete learning sequence

### 1. Systems thinking
Understand operating systems, identity, networks, applications, storage, APIs, cloud and deployment pipelines. Security failures often occur between components rather than inside one tool. Build diagrams that show dependencies and data flows.

### 2. Architecture and threat modelling
Map assets, flows, trust boundaries, identities and failure modes. Use threat models to prioritize engineering requirements, not as paperwork performed after implementation. Every important threat should lead to a control, owner and verification method.

### 3. Control implementation
Apply least privilege, secure defaults, segmentation, key management, hardening, patching, endpoint visibility and secure build pipelines. Design each control with an owner, failure mode and recovery procedure. Avoid controls that cannot be operated or audited.

### 4. Automation and observability
Use Python and policy-as-code to validate configuration, detect drift and collect evidence. Ensure automation is deterministic, reviewable and fails safely. Protect credentials, logs and build artifacts.

### 5. Verification and resilience
Test negative cases, failure recovery, backups, alerting and control effectiveness. Document trade-offs, residual risk and operational responsibilities. Re-test after architecture or dependency changes.

## Offline practical assignments
- [ ] Create a Linux baseline and prove account/permission boundaries.
- [ ] Harden a disposable SSH service and verify both permitted and rejected login paths.
- [ ] Threat-model a fictional web/API system and create acceptance tests.
- [ ] Audit an isolated Active Directory design or use the offline simulated configuration pack.
- [ ] Write a control verification script with positive, negative and failure-path tests.

## Tools and responsible use
Use the real Bash PTY only on compatible Linux hosts and the browser Python worker for portable offline exercises. Optional engineering tools include Git, Terraform, Ansible, OpenSCAP, Wazuh and container scanners. Never expose host admin sockets, host credentials or broad host directories to untrusted lab containers.

## Portfolio evidence
Architecture diagram; hardening baseline; infrastructure-as-code review; policy tests; detection and logging plan; and a tested recovery exercise.

## Included CyberQuest materials
Study Expert Track modules `operator-linux-baseline`, `operator-identities-permissions`, `operator-ssh-hardening`, `engineer-threat-model-asvs`, `engineer-cloud-identity` and `engineer-risk-remediation`. All included Python exercises and synthetic config examples work offline.

## Study method
For every control, describe the threat it addresses, where it is enforced, how it can fail, what telemetry proves its state and how it can be recovered if it blocks legitimate work.


## Detailed specialist curriculum

### A. Engineering approach

Security engineering integrates security requirements into system design, implementation, deployment, operation and retirement. It is not a final scanner run. Learn to translate business objectives and threat assumptions into properties that can be verified.

### B. Architecture and trust boundaries

Draw components, data flows, identities, storage, network paths, external dependencies and trust boundaries. Identify critical assets and failure modes. Consider misuse cases, abuse of legitimate functions, availability requirements and recovery. Record assumptions and the design decisions that depend on them.

### C. Identity, network and host controls

Apply least privilege to people, services and automation. Separate admin and workload identities. Segment systems by purpose and trust. Harden operating systems and services using a baseline appropriate to the workload. Establish secure defaults, patching, configuration drift detection and controlled exceptions.

### D. Secure automation

Use version-controlled configuration, peer review, secrets management, reproducible builds, dependency provenance, testing and rollback. Automation should fail safely, produce useful logs and avoid embedding credentials. Validate the deployment artifact rather than relying only on the source configuration.

### E. Operational validation

Connect preventive controls to monitoring and response. Define health signals, security telemetry, alert ownership, backup/restore tests, access recertification and incident exercises. Security controls should be measured through repeatable tests.

## Practical sequence

- Draw a threat model for the local web training application.
- Create a system hardening checklist for a disposable Linux target.
- Define a least-privilege identity matrix for the Office Network services.
- Write a simple configuration check using Python and fictional data.
- Design a detection and operational response for a failed control.
- Retest the control after a deliberate safe configuration change.

## Competency rubric

A strong security engineer explains how a control reduces a stated risk, how it can fail, which team owns it, how it is monitored, how a change is tested and how the system recovers. A good design includes operational cost and usability rather than adding controls without considering impact.

## Offline references already in the project

Use the computer, networking, Linux, Python and application-security curricula plus Expert modules `engineer-threat-model-asvs`, `engineer-active-directory-audit`, `engineer-cloud-identity`, `engineer-risk-remediation` and `expert-root-cause`. Optional infrastructure-as-code and container tools must be installed from official sources and tested against local sample configurations.


## Professional engineering and verification workflow

Begin with the local [tool inventory](../PROFESSIONAL_TOOLKIT.md), then choose controls that address a documented risk. CyberQuest supplies real Bash/Python, Git, OpenSSL, jq, SQLite, strace and lsof in its analyst workstation; Semgrep, Gitleaks, Trivy, Checkov, Terraform and OPA/Conftest are optional, not installed by default. Produce a before/after configuration or code diff, automated test, CI output, rollback note and retest record. Avoid adding a control without describing operational impact, owner, monitoring and recovery behaviour.
