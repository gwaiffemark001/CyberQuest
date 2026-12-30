# SOC Analyst: SIEM architecture, Wazuh deployment and investigation

**Execution boundary:** Wazuh deployment is intended for a dedicated SOC VM or isolated lab host. Do not install a full SIEM stack on the daily Kali host without checking disk, RAM and CPU needs. Agent enrolment and firewall changes apply only to CyberQuest lab endpoints.

## Learning outcomes

Explain Wazuh agents, manager, indexer and dashboard; plan a deployment; enrol a lab endpoint; verify agent/manager communication; inspect ingestion and parsing; write searches; and validate an alert from raw event to case.

## Technical model

A SIEM collects telemetry, parses and normalises fields, enriches events, stores data, correlates activity and presents alerts/searches. A search result is only as reliable as its source collection, time, parser and field mapping.

Wazuh architecture includes:
- **Agent:** runs on monitored Linux/Windows endpoints and collects configured telemetry.
- **Manager:** receives agent data, decodes/events, applies rules and coordinates analysis.
- **Indexer:** stores and indexes events for search.
- **Dashboard:** presents alerts, inventory, configuration and queries.

These components may be installed on one small evaluation node or distributed across several nodes depending on resource needs. Do not assume a single-node setup is appropriate for production. Follow the official version-matched installation guide; pin the same supported version across components.

## Lesson 1 — Plan the SIEM deployment


### Command walkthrough

Run each check in the environment named by the lesson. Confirm the endpoint, sensor and capture source before execution. Compare service state with actual event ingestion, and distinguish a missing alert from a missing sensor, absent event source or rule that did not match. Preserve the original evidence file.

### Preflight — SOC VM

~~~bash
free -h
df -h
nproc
hostnamectl
ip -br addr
~~~

Record memory, free disk, CPU cores, hostname and interface address. Estimate storage from the expected endpoint count, event volume and retention requirement. A SIEM consumes resources; do not start installation if the VM is undersized.

### Guided practical

Create a deployment diagram with the manager, indexer, dashboard, agent endpoints, management network and data paths. State which ports are required by the current Wazuh version and where they will be allowed. Bind the dashboard to a private lab interface or localhost; do not expose it to the internet.

### Independent task

Compare a single-node evaluation topology with a distributed deployment. Identify failure domains, storage constraints, certificate trust and backup requirements.

## Lesson 2 — Agent enrolment and ingestion health

Install Wazuh using the official documentation for a version you record. Enrol one disposable Linux VM and one disposable Windows VM. Use the generated registration credentials only for the lab and keep them out of Git and screenshots.

### Linux endpoint — verify agent state

~~~bash
sudo systemctl status wazuh-agent --no-pager
sudo journalctl -u wazuh-agent -n 50 --no-pager
~~~

If the service name differs for your package version, inspect installed unit files. A running service does not prove that events are arriving; verify the endpoint appears in the manager and that the event index receives recent data.

### Guided practical

Generate a harmless test event on the endpoint, identify its raw source, verify it arrives at the manager and find it in the dashboard/indexer. Record timestamps at source and SIEM. Explain any ingestion delay or parsing difference.

## Lesson 3 — Investigations, rules and data quality

A detection rule should name the source, fields, condition and severity rationale. Validate it against positive and benign examples. Check the raw event and parsed representation before relying on a field. Missing data can be caused by disabled collection, a stopped agent, parser failure, dropped network messages, clock drift or retention.

### Independent task

Create a saved search for failed authentication followed by a success from the same endpoint/account in a short interval. Use your own lab events. Document the query logic, required fields, false positives and what would make the analytic fail.

### Defensive connection

Penetration-testing activities should produce endpoint/network/application telemetry. Wazuh provides central visibility, but it does not automatically collect every possible event. The SOC analyst must validate coverage and build detections for the events actually present.

### Evidence and cleanup

Record deployment version, topology, agent status, test event ID, raw/parsed field comparison and search result. Stop services before snapshotting the lab and keep manager/indexer certificates private.
