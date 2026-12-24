# Cloud Security Engineer — Offline Career Pack

> Original offline curriculum. The exercises use fictional configuration files and do not require a cloud account or credentials.

## Purpose of the role
Cloud security engineers protect identities, workloads, data and management interfaces across provider services. The most important skill is understanding how identity and policy combine with network and data controls.

## Complete learning sequence

### 1. Cloud architecture foundations
Understand regions, zones, accounts/subscriptions/projects, networks, compute, storage, managed services and shared responsibility. Separate provider controls from customer configuration. Map where data is created, stored, processed and transferred.

### 2. Identity and access
Map human identities, workload identities, federation, roles, resource scopes, secrets, key rotation and conditional access. Prefer short-lived, least-privilege identities over shared long-lived credentials. Separate emergency access from routine operations.

### 3. Network and data protection
Review public endpoints, segmentation, private service access, encryption, key ownership, backup, retention and data classification. Encryption does not compensate for excessive identity permissions. Verify restore procedures rather than only checking that backups exist.

### 4. Logging and posture
Collect management-plane and data-plane audit events, detect policy drift, preserve evidence and review high-risk configuration changes. Confirm that logs are enabled, retained and accessible to responders. Identify gaps in coverage.

### 5. Engineering and recovery
Use policy-as-code, infrastructure-as-code review, secret scanning, deployment gates and tested backup/restore. Design incident procedures for compromised identities and unavailable control planes.

## Offline practical assignments
- [ ] Review the bundled fictional cloud policy JSON and identify over-privileged identities.
- [ ] Map public exposure and data flows in the cloud architecture diagram.
- [ ] Build a least-privilege policy matrix and write test cases.
- [ ] Correlate fictional control-plane events into an incident timeline.
- [ ] Write a response checklist for a compromised workload identity.

## Tools and responsible use
The offline exercises use sample JSON, CSV and log records. Optional cloud CLIs are provider-specific and may require live accounts; never place credentials in CyberQuest sample files. Use provider documentation when online, but keep a local record of the version and date reviewed. Do not create billable resources without understanding costs.

## Portfolio evidence
Cloud architecture diagram; identity-to-permission matrix; policy tests; logging/alert plan; secret-handling standard; and recovery exercise report.

## Included CyberQuest materials
Use Expert Track modules `engineer-cloud-identity`, `engineer-threat-model-asvs`, `engineer-risk-remediation` and the common Python log engineering module. Bundled JSON and CSV examples can be used without a cloud account.

## Study method
For each cloud control, identify the responsible party, identity that enforces it, configuration source, audit evidence, failure mode and recovery procedure. Treat cloud console screenshots as snapshots, not proof of continuous compliance.


## Detailed specialist curriculum

### A. Cloud shared responsibility

Understand that a cloud provider secures parts of the underlying platform while the customer remains responsible for configured identities, data, workloads, networking and services according to the product model. Responsibility shifts between infrastructure, platform and software services. Never assume the provider automatically configures a tenant securely.

### B. Identity and access

Study users, groups, roles, service identities, temporary credentials, federation, MFA, access conditions and permission inheritance. Prefer short-lived credentials and task-specific roles. Learn to reason about effective permissions, privilege escalation paths, dormant identities and emergency access. Never place real keys in a training repository.

### C. Network and data controls

Learn virtual networks, subnets, routing, security groups/firewall rules, private endpoints, DNS, load balancers and segmentation. For storage, examine public exposure, encryption, access logging, retention and data classification. For secrets, study a secret manager pattern and avoid storing secrets in images, source files or logs.

### D. Logging and workload protection

Understand control-plane audit events, identity activity, network flow logs, workload logs and security posture signals. Map each question to a telemetry source. Review containers, image provenance, workload permissions, metadata services and build pipeline trust.

### E. Offline cloud simulation

Use synthetic JSON policy documents, architecture diagrams and access matrices. Evaluate whether permissions are broader than needed, whether storage is public, whether audit logging is enabled and whether network rules expose administration surfaces. Do not connect a training script to a real cloud account by default.

## Practical sequence

- Draw a cloud architecture for a fictional application and mark every trust boundary.
- Create an actor-to-action permission matrix and identify excessive permissions.
- Review synthetic storage, network and logging configuration files.
- Write a policy test that detects one risky setting and one legitimate exception.
- Produce a prioritized remediation plan with owner, due date, validation method and rollback.

## Competency rubric

A strong cloud security practitioner can explain shared responsibility for the service model, trace an identity's effective permissions, map public/private network boundaries, identify where audit evidence is generated and propose a change that can be tested and rolled back.

## Offline references already in the project

Use cloud lessons in the core curriculum, Python JSON/CSV exercises, the `engineer-cloud-identity` Expert module and this handbook's synthetic configuration review. Provider-specific labs and accounts are optional. When using a real cloud tenant, create a dedicated low-privilege sandbox with budget alerts and explicit owner approval; never place production credentials in CyberQuest.


## Professional cloud review boundary

CyberQuest currently teaches cloud-security concepts through offline lessons and synthetic configuration examples; it does not provision a real AWS/Azure tenant or include cloud credentials. Use the [cloud IAM review template](../labs/professional-workflows/report-templates/cloud-iam-review.md) to document identity scope, read-only audit permissions, least privilege, public exposure, audit logging, findings and retest. AWS CLI, Azure CLI, Terraform, Prowler and Checkov are optional and are not bundled by default; use a dedicated approved sandbox, temporary least-privilege identities and budget alerts before any real provider exercise. Label design work as design work, not a completed live cloud audit.
