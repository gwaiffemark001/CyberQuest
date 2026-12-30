# SOC incident-response playbook practical — approvals, evidence and recovery

**Scope:** use the synthetic tabletop or the disposable CyberQuest Linux/Windows guests only. The casebook is an append-only decision ledger. It does not lock accounts, isolate VMs, block traffic, stop services or perform recovery. Operators execute an approved action separately and then record its result.

## 1. Create a private case

From the repository root:

~~~bash
umask 077
mkdir -p evidence
python3 labs/soc/ir_casebook.py init \
  --case-dir evidence/CQ-IR-002 \
  --case-id CQ-IR-002 \
  --mode live-lab \
  --title "Repeated authentication failures with a later success" \
  --owner "SOC training incident commander" \
  --scope-item "synthetic tabletop dataset" \
  --scope-item "CQ-LINUX01 synthetic account cq-ir-demo"
~~~

Use --mode live-lab only when the event was generated and collected from your own disposable VM. Do not mix a synthetic event with an actual endpoint log in the same case; create separate case IDs and label the relationship in the notes.

## 2. Validate the alert before declaring an incident

Append the alert-validation record:

~~~bash
python3 labs/soc/ir_casebook.py event \
  --case-dir evidence/CQ-IR-002 \
  --event-type alert_validated \
  --operator "SOC analyst" \
  --details '{"alert_reference":"CQ-DET-AUTH-001","raw_event_reference":"evidence/CQ-IR-002/evidence/auth-events.jsonl","validation_outcome":"confirmed"}'
~~~

Use validation_outcome confirmed, benign or inconclusive. The reference must point to an actual record you reviewed. An alert is not an incident declaration.

For an incident declaration, record the criteria and impact:

~~~bash
python3 labs/soc/ir_casebook.py event \
  --case-dir evidence/CQ-IR-002 \
  --event-type incident_declared \
  --operator "Incident commander" \
  --details '{"decision_criteria":"Repeated failures followed by an unexpected success on an in-scope lab identity","severity":"medium","impact":"Synthetic lab account access requires investigation"}'
~~~

The casebook requires alert validation before incident declaration. If evidence is inconclusive, keep the case under investigation and record the next collection step instead of inventing compromise.

## 3. Acquire and hash evidence

Copy an approved evidence export into the case evidence folder; keep the original source unchanged:

~~~bash
mkdir -p evidence/CQ-IR-002/evidence
install -m 600 evidence/soc/windows-auth.jsonl evidence/CQ-IR-002/evidence/auth-events.jsonl
sha256sum evidence/CQ-IR-002/evidence/auth-events.jsonl
~~~

Record the acquisition:

~~~bash
python3 labs/soc/ir_casebook.py event \
  --case-dir evidence/CQ-IR-002 \
  --event-type evidence_acquired \
  --operator "SOC investigator" \
  --evidence-path evidence/auth-events.jsonl \
  --details '{"source":"CQ-WIN01 Security export","description":"Bounded authentication event window","acquisition_method":"EVTX export followed by approved JSONL normalisation"}'
~~~

Evidence files must be regular files beneath the case's evidence/ directory. The ledger records their SHA-256 and byte count. Do not put passwords, cookies, API tokens, private keys or unnecessary personal information into case details.

## 4. Propose, approve, execute and verify containment

First record a proposal; the casebook does not carry out the action:

~~~bash
python3 labs/soc/ir_casebook.py event \
  --case-dir evidence/CQ-IR-002 \
  --event-type containment_proposed \
  --operator "SOC analyst" \
  --action-id lock-cq-ir-demo \
  --details '{"target":"synthetic cq-ir-demo account on cq-linux-target","rationale":"Evidence supports a possible unauthorised password login","side_effects":"The training account may be needed by a lab task","verification_plan":"Check password status and verify the separate cqstudent account remains usable"}'
~~~

Approval must identify a decision owner and approval reference:

~~~bash
python3 labs/soc/ir_casebook.py event \
  --case-dir evidence/CQ-IR-002 \
  --event-type containment_approved \
  --operator "SOC analyst recorder" \
  --action-id lock-cq-ir-demo \
  --approver "Lab incident commander" \
  --approval-reference "CQ-CHANGE-002"
~~~

Only after that approval, an authorised operator may execute the specific reversible action in the incident-response curriculum. Record the exact command and observed result, without recording any password:

~~~bash
python3 labs/soc/ir_casebook.py event \
  --case-dir evidence/CQ-IR-002 \
  --event-type containment_executed \
  --operator "Lab operator" \
  --action-id lock-cq-ir-demo \
  --details '{"execution_result":"The named synthetic account password was locked on cq-linux-target at the approved time"}'
~~~

Record independent verification:

~~~bash
python3 labs/soc/ir_casebook.py event \
  --case-dir evidence/CQ-IR-002 \
  --event-type containment_verified \
  --operator "SOC verifier" \
  --action-id lock-cq-ir-demo \
  --details '{"verification_passed":true,"verification_evidence":"passwd -S showed password lock; separate cqstudent access remained available"}'
~~~

The state machine rejects execution without approval and verification without a recorded execution. The ledger records who proposed, approved, executed and verified the action as separate fields.

## 5. Eradicate, recover and close

After correcting the root cause and repeating the same test:

~~~bash
python3 labs/soc/ir_casebook.py event \
  --case-dir evidence/CQ-IR-002 \
  --event-type eradication_verified \
  --operator "SOC investigator" \
  --details '{"root_cause":"A lab-only maintenance script was group-writable while executed by a privileged service","retest_result":"pass"}'
~~~

Verify a benign control and the actual service, not merely a successful VM boot:

~~~bash
python3 labs/soc/ir_casebook.py event \
  --case-dir evidence/CQ-IR-002 \
  --event-type recovery_verified \
  --operator "Service owner" \
  --details '{"service":"cq-lab-maintenance timer and Wazuh agent on cq-linux-target","benign_control_passed":true,"monitoring_window":"30 minutes after recovery; fresh marker event visible in Wazuh"}'
~~~

Record lessons with owners and due dates:

~~~bash
python3 labs/soc/ir_casebook.py event \
  --case-dir evidence/CQ-IR-002 \
  --event-type lessons_logged \
  --operator "SOC lead" \
  --details '{"actions":[{"action":"Add a detection regression test for this event sequence","owner":"Detection engineer","due_date":"2027-01-15"},{"action":"Review lab account lifecycle and evidence export checklist","owner":"Lab owner","due_date":"2027-01-20"}]}'
~~~

Close only after evidence, approval, eradication, recovery and improvement actions have been reviewed:

~~~bash
python3 labs/soc/ir_casebook.py event \
  --case-dir evidence/CQ-IR-002 \
  --event-type incident_closed \
  --operator "Incident commander" \
  --details '{"disposition":"resolved"}'
python3 labs/soc/ir_casebook.py verify --case-dir evidence/CQ-IR-002
~~~

A resolved closure is rejected unless eradication, recovery and lessons are recorded. A false-positive closure requires a written rationale; an accepted-risk closure requires the risk owner, approval reference and review date.

## 6. Integrity and limitations

The event log is hash-chained. Preserve the final ledger_head_sha256 in a separate approved record; a hash chain alone is not tamper-proof if an attacker can replace both the ledger and its recorded head. verify also re-hashes every referenced evidence file and detects later changes.

The casebook creates no automated response. It does not prove that an approver had authority, that a command was actually run, that a source was authentic or that the analyst's interpretation is correct. Corroborate each action with the original system logs, decision owner and evidence register.

## Independent task

Repeat the tabletop with a different disposition:
- benign: the success matches an authorised test window and the failed attempts have a known explanation;
- accepted risk: a service account requires a documented exception with owner and review date;
- unresolved: leave the case open and record exactly which missing telemetry prevents a decision.

Explain why an alert, an incident declaration and a containment action are different records.
