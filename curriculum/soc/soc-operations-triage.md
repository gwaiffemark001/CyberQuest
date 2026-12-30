# SOC Analyst: operations, alert triage and case management

**Execution boundary:** commands are read-only and run on the named lab endpoint or SOC node. Do not isolate hosts, disable accounts or block network traffic unless the exercise explicitly says the target is a disposable VM and the action has an approved rollback.

## Learning outcomes

Explain SOC responsibilities and escalation, validate an alert, build an initial timeline, distinguish facts from hypotheses, assign evidence-based priority and create an investigation record.

## Technical model

A Security Operations Centre is a people/process/technology function, not just a SIEM dashboard. Analysts monitor events, triage alerts, investigate suspicious behaviour, coordinate response and improve detection. Roles differ by organisation; a Tier 1 analyst may validate and enrich alerts, while Tier 2/incident responders conduct deeper analysis and coordinate containment.

An alert is a detection result, not a conclusion. A rule may match normal software behaviour, a misconfigured system, a test action or malicious activity. An analyst should determine:
- what source generated the alert and which rule/version fired;
- which host, user, IP, application and business service are involved;
- when the activity occurred and whether clocks are aligned;
- what evidence corroborates or contradicts the alert;
- whether the behaviour was authorised;
- what is known, unknown and assumed;
- who has authority to approve containment.

A case timeline should preserve source timestamps and original timezone, and add a normalised UTC value for correlation. Event order can be wrong if clocks drift, logs arrive late or one system records local time while another uses UTC.

## Lesson 1 — Alert validation and first triage

### Learning outcomes

Identify the detection source, rule name, time, host, user and affected asset; validate ingestion/parse quality; and decide what additional evidence is needed.

### Worked example

A SIEM alert says “multiple failed SSH logons.” The analyst first checks whether the endpoint is an internet-facing server or a private lab VM, whether the source IP is expected, whether failures are followed by success, and whether the account is valid. A burst of failures alone does not prove compromise.

### Command walkthrough — Linux target or analyst VM

~~~bash
journalctl -u ssh --since "30 minutes ago" --no-pager
last -ai | head -n 20
who
~~~

- journalctl -u ssh filters the system journal to the SSH service.
- --since bounds the time window.
- last -ai displays recent login history and remote host addresses when recorded.
- who shows current logged-in sessions.

Actual fields and log retention depend on the endpoint's SSH service, logging configuration and system time. If the service unit is sshd rather than ssh, query the actual unit shown by systemctl.

### Guided practical

Create three synthetic SSH failures and one successful test login to your isolated Linux VM. Use the endpoint's actual logs to identify timestamps, username and remote address. Mark the success as a separate event and explain why it changes the investigation priority.

### Independent task

Write triage notes for a hypothetical alert with missing source IP and a host whose time is five minutes behind the SIEM. Identify the missing data and explain how to avoid a false timeline.

## Lesson 2 — Severity, escalation and case management

Severity should reflect evidence, asset criticality, exposure, identity privilege, confidence and likely impact. A high number of events on a test VM may be low business impact; one event on a domain controller may require urgent escalation. Do not equate alert count with risk.

A case record should include:
- case ID, analyst, opened time and current status;
- alert source, rule name/version and raw event reference;
- affected asset/user and business context;
- investigation questions and actions;
- evidence source, collection time and hashes;
- findings, confidence, assumptions and unknowns;
- escalation/containment approval and decision;
- closure reason and lessons learned.

### Guided practical

Create a case for the lab SSH test. Add a timeline with each failure and success, document the account and source address, assign a priority with justification and state whether containment is necessary. Because the target is your training VM, the response can be controlled; do not apply that decision automatically to a production host.

## Lesson 3 — Correlation and evidence-led handoff

### Technical model

Correlation combines events from multiple sources using entities and time. A common analytic joins authentication, process creation and network connection events by host, user, process ID or session. Correlation requires field normalisation and clock-awareness. Similar usernames on different systems are not necessarily the same identity.

### Independent task

Correlate an SSH logon with a subsequent sudo action and process execution on your Linux target. If you lack auditd or process telemetry, state that limitation rather than inventing the missing event.

### Defensive connection

Penetration tests provide known activity that can validate triage quality. The SOC should identify which events were collected, which were missing and whether the rule would have produced a useful alert.

### Evidence and cleanup

Keep redacted case notes and event references. Do not save real credentials. If you changed an account or service during the exercise, restore the original state and record the verification.
