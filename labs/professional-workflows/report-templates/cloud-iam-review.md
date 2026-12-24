# Cloud IAM / configuration review template

> Use synthetic JSON/Terraform examples until an approved cloud tenant and least-privilege audit identity are provided. Never place access keys or tokens in this report or repository.

## Scope and identity
- Provider and account/subscription:
- Written authorization:
- Audit identity and granted read-only permissions:
- Review period and timezone:
- Included/excluded services:

## Inventory
| Resource / principal | Owner | Environment | Exposure | Evidence reference |
|---|---|---|---|---|

## Identity and access review
| Principal / role | Permission | Resource scope | Trust / condition | Finding | Evidence |
|---|---|---|---|---|---|

Review MFA, temporary credentials, long-lived keys, least privilege, wildcard permissions, trust relationships, public access and unused identities.

## Configuration and logging
- Public exposure checks:
- Encryption and key ownership:
- Audit logging and retention:
- Network boundaries:
- Secrets storage:
- Backup and recovery:

## Findings and remediation
Use the security-finding template for each material issue. Prioritize with business context and document any compensating controls.

## Retest and residual risk
Record the exact policy/configuration diff and a read-only verification of the resulting state.
