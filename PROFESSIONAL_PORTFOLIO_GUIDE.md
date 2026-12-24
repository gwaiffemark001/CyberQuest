# CyberQuest professional portfolio guide

A portfolio should demonstrate reliable work, not just a list of tools. Use fictional CyberQuest evidence, sanitized personal labs or projects you are authorized to share. Do not publish employer/customer data, secrets, private IP details, credentials, exploit logs or reports that identify a real target without permission.

## A portfolio standard for every project

Each case should answer:

1. **Objective and authority:** What question were you trying to answer? What was in scope, who authorized the activity and what was excluded?
2. **Environment:** What operating system, tool versions, target/data set and assumptions did you use?
3. **Method:** What commands or queries did you run, why did you choose them and how could another analyst reproduce them?
4. **Evidence:** Which files, records, timestamps, lines, packet numbers or screenshots support the result? How did you preserve integrity?
5. **Finding:** What was observed, what is interpretation, what alternatives exist and how confident are you?
6. **Impact and priority:** Who or what is affected, under what preconditions, and what makes the issue more or less urgent?
7. **Remediation:** What should change, who owns it, how will it be tested and what is the rollback or exception plan?
8. **Retest:** What evidence proves the change worked? What limitations remain?

## Role-based portfolio evidence

| Career route | Minimum strong artifacts |
|---|---|
| SOC analyst | Alert investigation, event timeline, relevant Sigma rule, ATT&CK mapping, false-positive analysis and case notes |
| Penetration tester | Rules of engagement, target inventory, test plan, one validated finding, evidence, risk rationale, remediation and retest |
| DFIR | Chain-of-custody register, hash manifest, artifact notes, normalized timeline, packet analysis and incident report |
| Application security | Threat model, vulnerable/fixed comparison, code-review findings, secure code change, regression test and retest output |
| Cloud security | Synthetic IAM/configuration review, least-privilege findings, audit evidence, IaC policy check and remediation plan |
| GRC | Risk register, control/evidence mapping, treatment decision, exception record, owner and review date |
| Security engineering | Hardened baseline, automated verification script, CI security checks, exception handling and before/after results |
| Vulnerability management | Deduplicated asset/findings register, applicability validation, priority rationale, remediation owner/SLA, exception and closure retest |

## Recommended first portfolio projects

### 1. Incident triage — IR-2026-014

Use the supplied SSH, Nginx, application JSONL, DNS, asset inventory and PCAP files. Produce an evidence inventory and SHA-256 manifest, SSH and HTTP summaries, candidate IOC CSV with source line numbers, correlation JSON/Markdown, YARA training-rule match, timeline and concise incident report.

Explain why the activity is suspicious, what is not yet proven, what further evidence would be required and what action is proportionate.

### 2. Vulnerability management — synthetic register

Use labs/professional-evidence/vulnerability-management/findings.csv. Produce the prioritized queue and review every decision. Explain the difference between CVSS severity, EPSS exploitation likelihood, KEV listing, internet exposure, asset importance and business risk. The supplied values are synthetic; use current authoritative feeds only when you later work a real register.

### 3. Web application assessment — local training target

Use the local vulnerable/fixed pairs. Document authorization, routes and test data, reproduce the issue safely, show the server-side fix and demonstrate a regression test. Do not assess a public website as part of this exercise.

### 4. Security engineering change

Choose one control (for example, session authorization, container isolation or evidence read-only permissions). State the desired security property, implement a change, add a test that fails before the fix and passes after it, and write a small change/rollback note.

## Evidence quality rubric

Score each dimension from 0 to 4:

| Score | Meaning |
|---:|---|
| 0 | Missing, unsafe or not reproducible |
| 1 | Attempted, but major evidence or reasoning gaps remain |
| 2 | Basic result works; assumptions and limitations are incomplete |
| 3 | Reproducible, scoped and supported by appropriate evidence |
| 4 | Peer-reviewable; includes alternatives, impact, remediation, retest and clear communication |

Assess scope, method, evidence integrity, technical reasoning, risk communication and remediation separately. A polished report cannot compensate for unauthorized testing or fabricated evidence.

Suggested completion threshold: average 3 or higher, no zero in scope or evidence integrity, and an independent reviewer can reproduce the main result. This is a learning rubric, not a hiring guarantee or industry certification.

## Resume and interview preparation

Use only work you actually completed. A defensible bullet has this shape:

> Investigated [authorized lab or synthetic environment] using [method/tools], correlated [evidence types], documented [validated finding], and verified [remediation/test result] while preserving [scope/evidence constraint].

Be ready to explain:
- why you selected a tool and what it cannot establish;
- how you distinguished an observation from a hypothesis;
- how you preserved original evidence and recorded tool versions;
- what false positives or alternative explanations you considered;
- what you changed, how you tested it and what you would do next;
- when you stopped because authorization, scope or evidence was insufficient.

Never invent incident response, penetration testing, cloud administration or production experience. Identify synthetic and personal lab work honestly as training projects.
