# SOC Analyst: incident response, containment, recovery and communication

**Execution boundary:** use only the CyberQuest incident tabletop and the disposable Linux VM named cq-linux-target. Account changes and VM-network isolation below are reversible lab actions. Real containment actions require the organisation's incident commander or authorised decision maker. Never isolate, wipe or reimage a real workstation as an exercise.

## Short forms you may see in this module

You do not need to know these before you begin. Use this table when a short form appears in the instructions. The [CyberQuest beginner dictionary](../../docs/BEGINNER_GLOSSARY.md) explains more terms.

| Short form | Full name and simple meaning |
|---|---|
| **DFIR** | **Digital Forensics and Incident Response** — Preserving and examining digital evidence while managing a security incident. |
| **EVTX** | **Windows Event Log file format** — The format Windows uses for saved event logs. |
| **IP** | **Internet Protocol** — The addressing system used to send data between computers and networks. |
| **NAT** | **Network Address Translation** — A method routers use to translate network addresses. |
| **NIC** | **Network Interface Card** — The physical or virtual component that connects a computer to a network. |
| **NIST** | **National Institute of Standards and Technology** — A United States organisation that publishes technology and cybersecurity guidance. |
| **PCAP** | **Packet Capture** — A saved record of network packets that can be examined later. |
| **SHA-256** | **Secure Hash Algorithm 256-bit** — A hash function that produces a 256-bit result to help check whether data has changed. |
| **SOC** | **Security Operations Center** — The team that monitors activity and investigates security alerts. |
| **SP** | **Special Publication** — A type of NIST guidance document. |
| **SSH** | **Secure Shell** — A secure way to sign in to and manage another computer over a network. |
| **UTC** | **Coordinated Universal Time** — A common time reference used to compare events across locations. |
| **VM** | **Virtual Machine** — A computer created in software that runs inside another computer. |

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

### Beginner checkpoint — open a case before responding to an alert

**Where:** analyst Kali VM for the private evidence folders and time/host checks; use only the synthetic incident data or disposable `cq-linux-target`. The first `umask` and `mkdir -p` commands prepare the case workspace. `date -u`, `timedatectl` and `hostnamectl` record the analyst's UTC time, timezone and computer.

Before declaring an incident, write down the alert source, affected host/account, first/last observed time, what is confirmed, what is still a hypothesis, who owns the system and the authority for any action. A valid incident case begins with a documented decision, not a containment command. Preserve the raw alert and source log in the original folder, calculate a hash, and use a separate working copy for analysis. If you cannot identify the target or the authority, stop without changing the VM.

### Open an incident record before changing anything

Incident response is the organised work of checking a security alert, deciding whether an incident has happened, preserving evidence, limiting damage and restoring normal service. The first task is not to “fix” the computer immediately. First identify the system, preserve useful records and decide whether the alert is credible.

On the analyst computer, create a private case folder:

~~~bash
umask 077
mkdir -p evidence/CQ-IR-001/original
mkdir -p evidence/CQ-IR-001/working
mkdir -p evidence/CQ-IR-001/notes
date -u --iso-8601=seconds
timedatectl status
hostnamectl
~~~

These commands make private evidence folders and record the analyst computer and UTC time. The original folder stores unchanged evidence; working is for copies; notes records decisions and actions.

Before declaring an incident, check the original alert and supporting records. Ask: which system generated it, which account was involved, when did it happen, what action was recorded and can another source confirm it? Record uncertainty. An alert is a warning, not automatically a confirmed incident.

The guided casebook exercise asks you to validate the alert, decide whether it meets the incident criteria and record the decision. If it is a false positive, state why. If it is an incident, record its scope and who approved the next action. Do not isolate or delete anything until the lesson's approval gate is satisfied.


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

### Beginner checkpoint — use the approval-gated containment sequence

**Where:** Kali/libvirt host for VM state/network operations; `cq-linux-target` for account operations. `virsh list --all` shows known VMs, `domstate` reports whether the named VM is running, and `domiflist` shows its virtual network interfaces. Use the actual interface name from `domiflist`; do not type the placeholder `<INTERFACE_NAME>` literally. A `domif-setlink ... down` operation disconnects only that VM interface; verify its state with `domiflist` and record the approval before doing it.

For the synthetic Linux account, `useradd --create-home` creates the test account only when it is absent; `passwd -l` locks its password; `passwd -S` reports the account status. The status should show a locked marker after the lock operation. `passwd -u` unlocks the account during recovery; confirm the resulting status. Do not use these commands on a personal or production account. If the casebook requires approval evidence, record the approver and reference before any containment step.

### Containment means limiting damage — use only the named disposable VM

Containment is an action that limits what a suspected incident can affect while the investigation continues. In this practical, the only target is the disposable VM named cq-linux-target. The command must be run on the Kali hypervisor host, not inside the guest.

First inspect the target:

~~~bash
sudo virsh --connect qemu:///system list --all
sudo virsh --connect qemu:///system domstate cq-linux-target
sudo virsh --connect qemu:///system domiflist cq-linux-target
~~~

- virsh list --all shows virtual machines known to the system connection.
- domstate reports whether the named VM is running.
- domiflist shows its network interfaces and the network each is attached to.

Before disconnecting an interface, record the interface name exactly as shown by domiflist and confirm the incident approval record. The domif-setlink command temporarily changes the link state of that one VM interface. The down action isolates that VM from network communication; the up action restores it.

Do not replace the VM name or interface placeholder with another computer. A link-down command can interrupt the guest and any work running inside it. Do not use it on the Kali host, a household device or a production computer.

The synthetic account lock/restore exercise also changes the named cq-ir-demo account inside the disposable Linux guest. Verify the username before locking it. Record the approval, the command, the result and how you confirmed the account is restored. A containment action is not complete until the effect is checked and documented.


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
sudo virsh --connect qemu:///system list --all
sudo virsh --connect qemu:///system domstate cq-linux-target
sudo virsh --connect qemu:///system domiflist cq-linux-target
~~~

Read the interface name from domiflist. Do not guess it. Confirm that the hypervisor console works and that this is not a critical or shared VM. If you do not have console access, do not disconnect its network interface.

Temporarily disconnect only the interface shown for cq-linux-target:

~~~bash
sudo virsh --connect qemu:///system domif-setlink cq-linux-target <INTERFACE_NAME> down
sudo virsh --connect qemu:///system domiflist cq-linux-target
~~~

The domain name selects the guest; INTERFACE_NAME must be the exact interface reported above. The down value sets its link state to disconnected without deleting its virtual NIC definition. Verify that the guest can no longer reach the lab network while the hypervisor console remains accessible. Record the UTC time, approver and exact interface.

After the exercise, restore the same interface:

~~~bash
sudo virsh --connect qemu:///system domif-setlink cq-linux-target <INTERFACE_NAME> up
sudo virsh --connect qemu:///system domiflist cq-linux-target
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

### Beginner checkpoint — verify recovery before closing the case

**Where:** analyst Kali VM and the named disposable VM. The evidence-manifest verify command compares files in the original evidence folder with the saved manifest. A successful result should report that the expected files passed verification; any missing, modified or unlisted file must be investigated before closure.

Recovery is not complete merely because a VM is running or a user is unlocked. Repeat the original health check, confirm the benign service works, check expected logging and verify the temporary isolation rule is removed. The incident casebook is a decision ledger: it records approvals, actions and verification; it does not perform the real containment action for you. Close the case only after eradication, recovery and lessons have been recorded and every proposed action has a documented verification result.

### Verify recovery and close the incident honestly

Eradication means removing the cause of the incident. Recovery means returning the service to normal operation and checking that it stays healthy. These are different steps: bringing a computer back online does not prove the cause was removed.

The evidence manifest verification command checks the saved original evidence against its recorded hashes. It should report that the files match. If a file has changed, stop and investigate the discrepancy; do not regenerate the manifest just to hide it.

The synthetic account cleanup command removes the practice user created for the exercise. Run it only inside the disposable cq-linux-target VM and only after confirming the account name is exactly cq-ir-demo. The following id command should report that the account no longer exists. If it still appears, do not repeat the deletion blindly; inspect the result and the guest identity.

The final incident report should state:
- what alert started the investigation;
- what was confirmed and what was not;
- which evidence was preserved;
- who approved containment;
- what action was performed and how it was verified;
- what root cause was removed;
- how the service was tested after recovery;
- what lessons and follow-up actions remain.

Close the incident only when the required checks are complete. A report should never say “fully recovered” merely because the VM boots or an account can sign in.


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

## Approval-gated case management practical

Use the [SOC incident-response playbook workbook](../../labs/soc/IR_PLAYBOOK_WORKBOOK.md) to turn the tabletop into a structured analyst decision record. The standard-library casebook records alert validation, incident declaration, evidence acquisition, containment proposal/approval/execution/verification, eradication, recovery, lessons and closure. It uses an append-only hash-chained ledger and re-checks each evidence file hash.

The casebook does not execute containment or recovery. You must perform any separately approved reversible action using the existing disposable-VM instructions, then record the observed result. Resolved closure is blocked until the root cause is retested, a benign control passes, a monitoring window is recorded and follow-up actions have owners and due dates. A false-positive or accepted-risk closure requires its own rationale and approval information.
