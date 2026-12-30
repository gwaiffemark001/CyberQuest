# SOC Analyst: incident response, containment, recovery and communication

**Execution boundary:** use only the CyberQuest incident tabletop and the disposable Linux VM named cq-linux-target. Account changes and VM-network isolation below are reversible lab actions. Real containment actions require the organisation's incident commander or authorised decision maker. Never isolate, wipe or reimage a real workstation as an exercise.

## Learning outcomes

By the end of this module you will be able to:
1. explain how NIST SP 800-61 Revision 3 aligns incident response with Cybersecurity Framework 2.0;
2. distinguish an alert, event, incident declaration and confirmed compromise;
3. scope an incident by asset, identity, time, service and business impact;
4. preserve volatile and non-volatile evidence before disruptive action;
5. choose containment actions based on risk, evidence, authority and service impact;
6. lock and restore a synthetic lab account and isolate/reconnect only the named disposable VM;
7. define eradication and recovery criteria and test that they are met;
8. produce executive updates, technical handovers and lessons-learned actions;
9. record decisions, approvals, timestamps, evidence and uncertainty.

## Technical model

NIST SP 800-61 Rev. 3 integrates incident response with NIST Cybersecurity Framework 2.0. The CSF functions Govern, Identify, Protect, Detect, Respond and Recover support continuous risk management. Incident response is not a separate last-minute activity: preparation, asset knowledge, logging, roles and communication need to exist before an event.

An event is an observable. An analytic evaluates events and produces a result. An alert is a detection output. A security incident is an event or series of events that meets the organisation's criteria for coordinated response. A false positive or benign test event may still need documentation, but should not automatically trigger production containment.

### Response lifecycle

1. **Preparation:** assign roles, define authority, maintain contacts, asset inventory, backups, logging, evidence handling and exercise plans.
2. **Detection and analysis:** validate the alert, scope assets/accounts, correlate raw evidence, identify impact and assess confidence.
3. **Containment:** limit ongoing harm while preserving evidence and business continuity.
4. **Eradication:** remove the root cause, unauthorised access, vulnerable configuration or persistence.
5. **Recovery:** restore service safely, verify controls, monitor for recurrence and confirm owner acceptance.
6. **Post-incident improvement:** document lessons, update detections/playbooks, assign owners and track due dates.

Containment is a decision, not a reflex. Disconnecting a host can stop activity but may destroy volatile evidence or interrupt critical services. Disabling an account can stop access but may affect scheduled tasks and services. Blocking an IP can harm unrelated users when the address is shared. Every action needs a reason, scope, approver, timestamp and validation.

### Evidence preservation

Preserve original data and record its source, acquisition method, time zone, tool version and hash. Use the Digital Forensics workbook and case-manifest utility to preserve and verify copies. Do not clear Windows event logs, delete files or restore a VM snapshot until the evidence owner has approved it and required volatile/disk evidence has been acquired.

### Roles and authority

A response plan should identify the incident commander/decision owner, SOC lead and investigators, system/business owners, identity/network/cloud administrators, legal/privacy/compliance contacts and external providers. An analyst may recommend an action without having authority to carry it out. The record must distinguish recommendation, approval, execution and verification.

## Lesson 1 — Validate the alert, scope the incident and preserve evidence

### Command walkthrough — establish a case before acting

On the analyst VM:

~~~bash
umask 077
mkdir -p evidence/CQ-IR-001/original
mkdir -p evidence/CQ-IR-001/working
mkdir -p evidence/CQ-IR-001/notes
date -u --iso-8601=seconds
timedatectl status
hostnamectl
~~~

- umask 077 gives new files owner-only default permissions.
- mkdir -p creates the case structure without failing if it already exists.
- date -u records UTC; timedatectl records timezone and clock synchronisation status.
- hostnamectl records which analyst workstation performed the collection.

Create a case note with case ID, authorisation, incident question, affected assets, source names, source time zones, acquisition time, tool versions, original/copied file paths and evidence hashes. Never place passwords, cookies or private keys in the case note.

Use the full DFIR workbook to export native Windows EVTX files, Linux journal/authentication records and an interface-scoped PCAP. Do not clear source logs. Preserve original files before parsing or filtering.

### Guided practical — validate and scope the scenario

Open [IR_TABLETOP.md](../../labs/soc/IR_TABLETOP.md). It contains a synthetic scenario and a separate live lab exercise. Synthetic event data is a teaching dataset and must never be described as telemetry from your machine.

For every alert, establish:
- what the raw source event actually says;
- whether the endpoint and identity are within the approved lab scope;
- earliest observed event and current detection time;
- successful access versus failed attempts;
- affected services and data;
- identity, host, source address and NAT context;
- persistence or lateral-movement evidence, if any;
- business impact and service owner;
- missing logs and competing benign explanations.

Build a UTC timeline and label each item as confirmed, inferred or unverified. A sequence of failed authentications followed by a success may represent hostile access, a forgotten password or a misconfigured service. State what additional evidence would distinguish these explanations.

### Declaration decision

Use the organisation's severity and incident-declaration criteria. Record the criteria used, the decision owner, the time of declaration and why the case is not merely an alert. If evidence is insufficient, keep the case as an investigation and identify the next collection step.

## Lesson 2 — Contain, eradicate and recover safely

### Containment decision matrix

| Action | Suitable when | Main risks | Required verification |
|---|---|---|---|
| Lock a synthetic lab account | The account is in scope and misuse is supported by evidence | Scheduled tasks or services may stop | Account is blocked; other lab accounts still work |
| Isolate a disposable VM NIC | The exact guest/interface are confirmed and evidence collection permits isolation | Remote session is lost; evidence may be incomplete | Guest cannot reach lab network; hypervisor console works |
| Stop a local vulnerable container | The container is the affected training target and action is authorised | Test evidence or app state may be lost | Container is stopped; host services remain available |
| Revoke a one-use test token | Token is suspected exposed or no longer needed | Legitimate lab enrolment may fail | Token is revoked/expired; new enrolment needs a fresh token |
| Block an address | Address is dedicated to the lab and not shared | Collateral impact if shared | Only the intended route/firewall scope is affected |

### Command walkthrough — isolate only cq-linux-target

Run these commands on the Kali hypervisor host, not inside the guest. First confirm that the domain is the disposable CyberQuest target:

~~~bash
sudo virsh list --all
sudo virsh domstate cq-linux-target
sudo virsh domiflist cq-linux-target
~~~

Read the interface name from domiflist. Do not guess it. Confirm that the hypervisor console works and that this is not a critical or shared VM. If you do not have console access, do not disconnect its network interface.

Temporarily disconnect only the interface shown for cq-linux-target:

~~~bash
sudo virsh domif-setlink cq-linux-target <INTERFACE_NAME> down
sudo virsh domiflist cq-linux-target
~~~

The domain name selects the guest; INTERFACE_NAME must be the exact interface reported above. The down value sets its link state to disconnected without deleting its virtual NIC definition. Verify that the guest can no longer reach the lab network while the hypervisor console remains accessible. Record the UTC time, approver and exact interface.

After the exercise, restore the same interface:

~~~bash
sudo virsh domif-setlink cq-linux-target <INTERFACE_NAME> up
sudo virsh domiflist cq-linux-target
~~~

Verify that the expected lab network is reachable again. Do not run these commands against any other guest.

### Guided practical — lock and restore a synthetic Linux account

Open the console of cq-linux-target. Confirm the guest identity first:

~~~bash
hostnamectl
whoami
systemd-detect-virt
~~~

Stop if it is not the named disposable VM. Create one dedicated test account if it does not already exist:

~~~bash
if ! id cq-ir-demo >/dev/null 2>&1; then
  sudo useradd --create-home --shell /bin/bash cq-ir-demo
fi
sudo passwd cq-ir-demo
id cq-ir-demo
~~~

Create a new password solely for this exercise. Never reuse a personal, school, employer or production password. Record the account UID and group membership, but do not record its password.

Preserve relevant journal/authentication events before changing the account. Then lock only this named account:

~~~bash
sudo passwd -l cq-ir-demo
sudo passwd -S cq-ir-demo
~~~

The status output should show the password is locked. This does not disable SSH keys or every possible authentication mechanism; it demonstrates password-lock containment only. If the exercise requires complete access suspension, inspect the account's SSH keys, active sessions and group memberships, and define a separate approved action.

Confirm that cqstudent or the normal lab administrator can still access the guest. After the root cause is corrected and recovery is approved, unlock the same test account:

~~~bash
sudo passwd -u cq-ir-demo
sudo passwd -S cq-ir-demo
~~~

Record before/after state, decision owner, action time and verification. Do not delete logs.

### Eradication checklist

Eradication addresses the cause rather than only the alert:
- remove the vulnerable or misconfigured lab setting;
- patch or update an affected package where appropriate;
- rotate only a synthetic secret that was exposed;
- remove unintended group membership or ACLs;
- remove temporary test services, files and processes;
- examine persistence points, scheduled tasks and service definitions;
- verify the original vulnerable condition no longer reproduces.

For the Linux privilege lab, compare script owner, group, permissions and service execution identity. Repair the group-writable root-run script as described in [the disposable Linux target guide](../../labs/linux-target/README.md). Do not install persistence or replace the marker with a destructive command.

### Recovery checklist

Recovery is not complete because a VM booted. Verify:
- the guest starts and its expected lab network is restored;
- approved users can authenticate and unapproved access remains blocked;
- services and applications work;
- the Wazuh agent is connected and relevant log sources are collected;
- a fresh harmless test event reaches the indexer/dashboard;
- the original detection no longer fires for the repaired condition;
- a benign control still works;
- the asset owner accepts the recovered service state.

## Lesson 3 — Communicate, close and improve

### Command walkthrough — verify preserved evidence

Use the evidence manifest created in the DFIR practical:

~~~bash
python3 labs/soc/forensics/case_manifest.py verify evidence/CQ-IR-001/original --manifest evidence/CQ-IR-001/notes/original-manifest.csv
~~~

If verification fails, stop and investigate the difference. Do not silently regenerate the manifest over the original record. Create a new manifest only for a clearly labelled new evidence set.

### Incident update format

A useful incident update includes case ID and current status; known affected assets/accounts/services; confirmed facts separated from hypotheses; impact and affected business process; containment actions, approver and execution time; evidence preserved and collection gaps; current risk and decision needed; next update time and responsible owner.

Do not share passwords, session cookies, private keys, customer records or full unredacted PCAPs in a general incident channel.

### Independent task — write the final report

Prepare a report for CQ-IR-001 containing:
1. executive summary and scope;
2. alert validation and declaration rationale;
3. UTC timeline with raw-source references;
4. asset/account impact and confidence;
5. original evidence register and SHA-256 manifest;
6. containment decision, approver, exact command and verification;
7. eradication actions and proof;
8. recovery checks and owner acceptance;
9. residual risk and telemetry gaps;
10. lessons learned, detection improvements, action owner and due date.

Create a short executive summary for a non-technical reader and a separate technical appendix for the SOC team. Do not copy raw logs into the executive summary.

### Defensive connection

Use events generated by the Penetration Testing path to validate the response workflow. A good exercise shows that the SOC can detect, validate, preserve, scope, contain, eradicate, recover and verify a known action. It should also demonstrate that benign activity does not trigger a disproportionate response.

### Evidence and cleanup

Restore the disposable VM interface, account state and services to the agreed baseline. Remove the synthetic account only after evidence is preserved and the lab owner approves cleanup:

~~~bash
sudo userdel --remove cq-ir-demo
id cq-ir-demo
~~~

The second command should report that the account does not exist. Preserve the report and evidence manifest. Never clear source event logs. Do not revert the VM snapshot until required disk and memory evidence has been acquired and the case owner has approved restoration.

## References

- NIST SP 800-61 Revision 3: https://csrc.nist.gov/pubs/sp/800/61/r3/final
- NIST Cybersecurity Framework 2.0: https://www.nist.gov/cyberframework