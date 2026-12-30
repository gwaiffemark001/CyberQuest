# CyberQuest incident-response tabletop and live-lab worksheet

**Purpose:** practise incident-response decisions from initial alert through recovery. Part A is a tabletop based on synthetic data. Part B is a separate reversible exercise on the disposable VM named cq-linux-target. Keep the two evidence sources clearly labelled.

## Scenario: suspicious use of a CyberQuest training account

A fictional alert says that the synthetic account cq-ir-demo had repeated authentication failures, a later successful authentication, a new process and a DNS observation. The example domain ends in example.invalid and the addresses are documentation-only. No external host should be contacted.

### Synthetic event sequence

| Time (UTC) | Synthetic observation | What it establishes | What it does not establish |
|---|---|---|---|
| 09:12:10 | Failed authentication for cq-ir-demo | A failed attempt is recorded in scenario data | It does not identify the actor or prove password guessing |
| 09:12:44 | Second failed authentication | A repeated failure is present | It does not prove automation |
| 09:13:18 | Third failed authentication | A short burst is present | It does not prove compromise |
| 09:14:22 | Successful authentication for the same account | The scenario includes a later success | It does not prove prior failures were malicious |
| 09:15:04 | Process event on CQ-LINUX01 | The scenario records a process observation | It does not prove the process was harmful |
| 09:17:31 | DNS query to api.beacon.example.invalid | The scenario correlates DNS and a documentation IP | It does not prove a real command-and-control session |
| 09:19:00 | Detection alert generated | A rule matched synthetic data | It does not replace raw-event inspection |

### Questions for the incident analyst

1. Does the evidence satisfy the incident-declaration criteria, or is this still an investigation?
2. Which events are raw source records and which are analytic outputs?
3. Are the account, host, source IP and timestamps correlated reliably?
4. Could a forgotten password, test automation or misconfigured service explain the observations?
5. Which telemetry would distinguish these explanations?
6. What is the potential business impact and who owns the affected system?
7. Which containment action is proportionate, and who is authorised to approve it?

## Part A — Validate, scope and decide

Create an investigation note containing case ID and authorisation; reporting person and asset owner; affected account, endpoint and service; source timestamp/timezone and detection time; alert name/rule ID/raw event references; successful versus failed authentication; source address/NAT/endpoint context; known impact and confidence; missing evidence and benign explanations.

Build a UTC timeline. Mark each entry Confirmed, Inferred or Unverified. Do not state that the account was compromised unless the evidence proves unauthorised access.

### Containment decision record

| Field | Analyst entry |
|---|---|
| Proposed action | Exact account, VM interface, token or service to change |
| Scope | Why this object is within the authorised exercise |
| Evidence | Raw records and timestamps supporting the action |
| Benefit | Which ongoing risk is reduced |
| Side effects | User/service impact and possible loss of remote access |
| Evidence impact | Whether volatile or persistent evidence may be lost |
| Approval | Authorised decision owner and time |
| Execution | Exact command/action and operator |
| Verification | How the result is measured |
| Reversal | Recovery method and approver |

Choose the narrowest action that matches the evidence. Do not propose a host wipe, broad network block or privileged-account action for this scenario.

## Part B — Live reversible lab on cq-linux-target

This part generates your own evidence. Do not label it as part of the synthetic tabletop.

### 1. Confirm guest and snapshot

On the Kali hypervisor host:

~~~bash
sudo virsh domstate cq-linux-target
sudo virsh snapshot-list cq-linux-target
sudo virsh domiflist cq-linux-target
~~~

Stop if the domain does not exist, is not the expected guest or has no verified clean snapshot. Confirm that the hypervisor console works before beginning.

Inside the VM console:

~~~bash
hostnamectl
systemd-detect-virt
whoami
date -u --iso-8601=seconds
~~~

The host must be the disposable CyberQuest target. Record the time and snapshot name.

### 2. Create a synthetic incident account

Inside cq-linux-target:

~~~bash
if ! id cq-ir-demo >/dev/null 2>&1; then
  sudo useradd --create-home --shell /bin/bash cq-ir-demo
fi
sudo passwd cq-ir-demo
id cq-ir-demo
~~~

Use a new lab-only password. Never reuse a real password or place it in a report, terminal transcript or source repository.

### 3. Collect a baseline before containment

~~~bash
date -u --iso-8601=seconds
who -a
ps -eo pid,ppid,user,lstart,cmd --forest
ss -tupna
sudo journalctl --utc --since "30 minutes ago" --no-pager
~~~

Save outputs in the case working folder and label them as live observations. Preserve relevant Wazuh events and agent state. If memory acquisition is part of the approved exercise, capture it before shutting down or reverting the VM.

### 4. Lock the synthetic account

~~~bash
sudo passwd -l cq-ir-demo
sudo passwd -S cq-ir-demo
~~~

The status should indicate that the password is locked. This does not automatically disable SSH public-key access or terminate existing sessions. State this limitation in your report. Verify that a separate authorised account still works.

### 5. Optional VM network isolation

Only perform this step when your decision record says network isolation is justified. Identify the exact interface on the Kali hypervisor host:

~~~bash
sudo virsh domiflist cq-linux-target
~~~

Use the exact interface name returned above:

~~~bash
sudo virsh domif-setlink cq-linux-target <INTERFACE_NAME> down
sudo virsh domiflist cq-linux-target
~~~

Confirm the guest is disconnected from the lab network and remains accessible through the hypervisor console. Record the command, time and approver. Restore the same interface after the investigation:

~~~bash
sudo virsh domif-setlink cq-linux-target <INTERFACE_NAME> up
sudo virsh domiflist cq-linux-target
~~~

Confirm network reachability and Wazuh agent connection are restored. Do not use this procedure on any other domain.

### 6. Eradicate the training root cause and verify recovery

Use the controlled privilege-escalation lab described in labs/linux-target/README.md. Inspect ownership/mode of the root-run maintenance script, repair it so cqstudent cannot write it, restart the timer and verify that the root service continues writing only the expected benign marker.

After repair, unlock the synthetic account if this is the approved recovery decision:

~~~bash
sudo passwd -u cq-ir-demo
sudo passwd -S cq-ir-demo
~~~

Verify:
- the unsafe file permission no longer exists;
- the lab service succeeds;
- the Wazuh agent is active;
- a fresh harmless marker reaches the SIEM;
- a benign control action does not trigger the detection;
- the VM network link is restored if it was isolated.

A successful service start alone is not enough. Verify the corrected control and telemetry path.

## Part C — Communication and closure

Produce:
1. a two-paragraph executive update with confirmed facts, impact and current status;
2. a technical UTC timeline with raw-source references;
3. an evidence register and SHA-256 manifest;
4. the containment decision, decision approver and approval record;
5. eradication and recovery proof;
6. residual risk, telemetry gaps, action owner and due date.

State which items came from the synthetic tabletop and which came from the live VM run.

## Cleanup

Remove the synthetic test account only after evidence is preserved and the exercise owner approves:

~~~bash
sudo userdel --remove cq-ir-demo
id cq-ir-demo
~~~

The second command should report that the account does not exist. Restore any isolated interface and verify normal lab connectivity. Do not clear logs. Preserve the report and hashes, then restore the clean VM snapshot if required.