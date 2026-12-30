# SOC Analyst: incident response with NIST SP 800-61 Revision 3

**Execution boundary:** use the CyberQuest lab incident data and disposable endpoints. Real containment actions require the organisation's incident commander/authorised decision maker. Do not isolate or wipe a real host as an exercise.

## Learning outcomes

Apply incident response concepts aligned with NIST SP 800-61 Rev. 3 and Cybersecurity Framework 2.0; investigate and validate; preserve evidence; plan containment; eradicate root cause; verify recovery; and communicate clearly.

## Technical model

NIST SP 800-61 Revision 3 integrates incident response recommendations with the CSF 2.0 lifecycle. Preparation and governance support Detect, Respond and Recover activities, with continuous improvement across the organisation. An incident is not merely an alert; it is an event or series of events requiring coordinated response.

A response plan identifies roles, authority, communication, evidence handling, escalation, business continuity, legal/regulatory obligations and recovery criteria. Containment balances limiting harm against service disruption and evidence loss. A host may need network isolation, account disablement, token revocation or firewall blocks, but the right action depends on the system's business function and incident facts.

## Lesson 1 — Validate, scope and declare

### Guided practical

Use the synthetic incident case. Establish:
- affected asset and owner;
- earliest known event and detection time;
- identity and network context;
- source alerts and raw records;
- confidence and unknowns;
- business impact and affected services;
- incident commander/approval requirements.

Build a UTC timeline and identify which sources corroborate each key event.

### Command walkthrough — evidence copy only

~~~bash
sha256sum evidence/case-001/*
stat evidence/case-001/*
~~~

Hash and inspect the lab evidence copy. Do not run destructive response commands against a real host.

## Lesson 2 — Containment, eradication and recovery

Containment options may include disabling a test account, restricting a lab endpoint's network, revoking a test token or stopping a vulnerable lab service. Choose the least disruptive action that reduces the confirmed risk. Preserve volatile evidence and record approval.

Eradication addresses root cause: remove malicious persistence, patch a vulnerable component, rotate exposed lab credentials, correct permissions, fix ACLs and remove unauthorised access. Recovery should verify normal service operation, logging/monitoring, user access and residual risk.

### Guided practical

On the disposable Linux/Windows VM only, simulate a compromised lab account using the prepared test user. Disable that lab account, confirm the login is denied, preserve the relevant logs, correct the misconfiguration and restore the account to the approved baseline. Do not delete logs.

## Lesson 3 — Communication, closure and lessons learned

An incident report should explain impact, timeline, scope, response decisions, evidence, root cause, remediation, recovery validation, residual risk and improvement actions. Separate confirmed facts from assumptions and state which telemetry was missing.

### Independent task

Prepare an incident report for the synthetic case. Include a short executive summary, technical timeline, evidence manifest, containment rationale, eradication/recovery steps and detection improvements.

### Defensive connection

Use the Penetration Testing path's known activity to validate whether detection and response worked. Test both positive behaviour and benign activity so that the SOC does not create an unmanageable false-positive burden.

### Evidence and cleanup

Record each action and its approver. Restore disposable lab accounts/services and verify normal monitoring. Preserve the final report and evidence hashes; do not include personal/customer data.
