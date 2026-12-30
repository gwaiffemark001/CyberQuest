# Assessment methodology, authorisation and evidence

**Execution boundary:** this module is primarily planning and documentation. Commands labelled Kali host are read-only inventory or evidence-hashing commands. Do not run intrusive tests until you have explicit written scope and the target has been confirmed.

## Learning outcomes

Explain the difference between vulnerability scanning and penetration testing, write a small rules-of-engagement record, distinguish passive from active testing, define a stop condition, preserve evidence and describe the limits of a finding.

## Technical model

A security assessment is a controlled experiment. You start with a question (for example, “can an unauthenticated user read another user's invoice?”), define the system and conditions under which the question may be tested, collect observations, change one variable at a time and decide whether the evidence supports the claim.

An asset's presence on a network does not grant permission to test it. Written authorisation should identify the owner, exact domains/IP ranges, applications, accounts, testing source addresses, dates/time windows, allowed methods, prohibited actions, data-handling rules, emergency contacts and who can approve a scope change. For wireless, identify the exact SSID/BSSID, AP owner, test client and physical test location.

A scanner finding is a hypothesis. A banner may be altered; a CVE may not affect a vendor-backported build; an exposed endpoint may require authentication; a proof-of-concept may not reproduce on the actual version. A defensible finding contains the observed condition, exact request/command, target and time, preconditions, result, impact, evidence, confidence, limitations, root cause and remediation.

Evidence should be reproducible but minimally invasive. Preserve original PCAP/log/export files, record SHA-256 hashes, work from copies where possible and note timezone/clock context. A screenshot is supporting material, not a substitute for the underlying request, log entry or packet capture.

## Lesson 1 — Plan an assessment as a controlled experiment

### Learning outcomes

Define the objective, asset owner, scope, test window, allowed technique and stop conditions. Explain why a test plan must also describe prohibited actions.

### Technical model

NIST SP 800-115 describes a lifecycle that includes planning, conducting technical tests, analysing findings and developing mitigation strategies. The standard is a methodology reference; an organisation's authorisation and local law still govern the actual engagement.

Write the scope as precise identifiers rather than broad labels. An allowed target might be a private lab VM at `192.168.77.20`, TCP ports 22 and 80, during a named test window. “The office subnet” is ambiguous. Exclusions matter just as much: production identity services, third-party SaaS, denial-of-service, phishing, data destruction or persistence may be explicitly prohibited.

### Worked example

An engagement asks you to test a local Juice Shop instance. Define the target as `http://127.0.0.1:3000`, identify that it runs on your own workstation, list browser/proxy testing as allowed and list all other hosts as excluded. If the browser proxy shows a request to a different hostname, stop and verify scope instead of following it.

### Command walkthrough — Kali host, normal user, read-only context

```bash
date -u --iso-8601=seconds
ip -br addr
ip route
```

- `date -u` prints UTC time; `--iso-8601=seconds` gives an unambiguous timestamp.
- `ip -br addr` shows a brief view of local interface addresses.
- `ip route` displays the routing table. It helps distinguish a host-only lab network from a normal LAN.

**Expected observation:** interface names and addresses vary. Record the actual values; do not copy an example address into a target command without verifying it.

### Guided practical

1. Create an engagement record with owner, objective, target, allowed ports, test window, source host and emergency contact.
2. List at least five exclusions.
3. Define a stop condition for unexpected network traffic, service instability or exposure of non-lab data.
4. Ask: could another host or person be affected by this test?

### Independent task

Create a rules-of-engagement record for your isolated Linux VM and Juice Shop. Write a change-request process for any newly discovered host.

### Defensive connection

Defenders use the scope record to distinguish approved test traffic from suspicious activity. Share a testing window and source address with the SOC when the engagement permits it, but do not ask the SOC to suppress all detections; detection validation is part of the exercise.

## Lesson 2 — Evidence, integrity and a finding that can be reproduced

### Learning outcomes

Hash a file, preserve an original, distinguish an observation from an interpretation and write a finding with limitations.

### Technical model

A cryptographic hash such as SHA-256 produces a fixed-length digest for the exact bytes supplied. If the file changes, the digest should change. A hash helps detect later modification; it does not prove who created the file or whether the original acquisition was truthful. Record source, acquisition method, timestamp, operator and storage location as well.

A finding is not “Nmap says vulnerable.” The report should answer: what was tested, how, what was observed, why that matters, how confident you are, what could invalidate the conclusion and how the owner can fix it.

### Command walkthrough — Kali host, normal user

```bash
mkdir -p ~/cyberquest-practice/evidence
cd ~/cyberquest-practice/evidence
printf 'CyberQuest evidence handling exercise\n' > observation.txt
sha256sum observation.txt
stat -c '%n %s bytes %y' observation.txt
```

- `mkdir -p` creates the directory and missing parents without failing if it already exists.
- `printf` writes the exact text plus a newline.
- `>` redirects output into a file, replacing its contents.
- `sha256sum` prints the file digest and filename.
- `stat -c` selects a format string: filename, byte size and modification time.

Create a second copy and compare:

```bash
cp observation.txt working-copy.txt
sha256sum observation.txt working-copy.txt
```

The digests should match because the files contain the same bytes. Change the copy and hash it again; its digest should differ.

### Guided practical

Preserve the original, make a working copy, modify only the copy, calculate hashes before and after and explain what the matching/mismatching hashes establish. Do not edit the original after recording its hash.

### Independent task

Write a one-page finding for a lab weakness. Include evidence, impact, confidence, limitations, root cause and remediation. Ask a second person to reproduce it from your written steps.

### Defensive connection

The same discipline is used during incident response and digital forensics. Analysts need to explain how an artifact was acquired, whether it changed, who accessed it and which analysis was performed on a working copy.

### Evidence and cleanup

Keep the exercise files under `~/cyberquest-practice/evidence`. Record the commands, observed hashes and interpretation in your learning notes. Remove only the practice directory after you have saved your notes.

## Lesson 3 — Test design, risk and professional communication

### Learning outcomes

Choose a minimally invasive test, separate likelihood from impact, prioritise findings and explain a technical issue to a non-specialist.

### Technical model

Test design balances information gain against operational risk. A read-only request is usually a lower-impact first step than a state-changing request. A controlled proof should demonstrate the weakness without extracting unnecessary personal data or altering unrelated systems.

Risk severity is not a popularity contest among CVEs. Consider exploit prerequisites, exposure, required privileges, user interaction, affected asset criticality, business process, data sensitivity, compensating controls and evidence of exploitation. CVSS may help describe technical severity but does not replace local risk decisions.

### Guided practical

1. Write a test hypothesis.
2. Choose the least intrusive test that can validate it.
3. Define a maximum request rate, time limit and stop condition.
4. Define exactly what evidence would support or refute the hypothesis.
5. Draft a technical finding and a two-paragraph executive summary.
6. State what you did not test.

### Controlled break/fix

For this module, deliberately break only the test evidence copy by editing it. Verify the original hash remains unchanged, then restore or delete the copy. The purpose is to understand evidence integrity, not to modify a system.

### Defensive connection

A SOC analyst needs the same precision: label confirmed facts, assumptions, suspected behaviour and unknowns. A confident report that overstates evidence damages incident response and trust.

### Evidence and cleanup

Submit the engagement record, test hypothesis, hash comparison and finding draft. Confirm that only practice files were changed and that no production system was contacted.

### Cleanup

Remove test copies you no longer need. Keep the rules-of-engagement and report template as portfolio artefacts without real customer information.
