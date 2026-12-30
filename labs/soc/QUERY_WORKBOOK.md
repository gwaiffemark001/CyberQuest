# SOC analyst query engineering workbook: Wazuh, Splunk SPL and KQL

This workbook teaches how to turn raw endpoint and network telemetry into a repeatable detection. The examples use the fictional CyberQuest domain cq-lab.test and the local Linux/Windows lab endpoints. Query syntax and field names vary with agent, parser, index mapping and product version. First inspect the raw event and confirm the fields your installation actually contains.

## Learning objectives

You will:
- distinguish raw events, parsed fields, alerts and cases;
- inspect a raw authentication event before writing a query;
- build baseline searches for failed logons, success-after-failure, process execution, group changes and DNS activity;
- understand the difference between Splunk Search Processing Language (SPL), Microsoft Sentinel Kusto Query Language (KQL), Elastic KQL and Elastic ES|QL;
- create a Wazuh custom rule for a known lab marker;
- test detections against positive and benign events;
- document the telemetry coverage and limits of each analytic.

## 1. Verify the data source before querying

On the Linux endpoint, identify the installed Wazuh agent version and recent service messages:

~~~bash
sudo systemctl status wazuh-agent --no-pager
sudo journalctl -u wazuh-agent -n 30 --no-pager
hostnamectl
date -Is
~~~

On the Windows endpoint, use an elevated PowerShell window:

~~~powershell
Get-Service WazuhSvc
Get-WinEvent -LogName Security -MaxEvents 5 | Select-Object TimeCreated,Id,ProviderName,MachineName
Get-Date -Format o
~~~

A running service is not proof of ingestion. Verify that the endpoint is listed as active in the manager and that a recent event is searchable in the indexer/dashboard. Compare the source timestamp with the indexed timestamp and document clock offset.

Before writing a detection, open one event in its raw form. Record the source channel, provider, event ID, timestamp, hostname, principal, source address, process/image and any parser-produced fields. Do not invent a field name because a vendor example uses it.

## 2. Detection exercise A — failed authentication

### Hypothesis

An unusual burst of failed authentication may indicate password guessing, a misconfigured service or a user repeatedly entering an incorrect password. The count alone does not identify intent.

### Wazuh dashboard

Start with the Security Events view and filter for the actual event ID or rule group present in your installation. For Linux SSH, inspect the decoded program, authentication result, source address and account. For Windows, inspect event 4625 and its status/substatus, logon type, target account and source address.

A useful investigation sequence is:
1. identify which endpoint produced the event;
2. inspect the raw log/event;
3. confirm parser fields;
4. group by source address and account;
5. compare the interval with successful logons and expected administrative activity;
6. create a case note with benign explanations.

### Splunk SPL example

Replace index and sourcetype with the names in your own Splunk data model:

~~~spl
index=cyberquest_lab sourcetype=WinEventLog:Security EventCode=4625
| stats count as failures dc(TargetUserName) as accounts
        values(TargetUserName) as target_accounts
        by IpAddress Computer
| where failures >= 5
| sort - failures
~~~

stats groups events by source address and host. dc counts distinct usernames. values preserves the observed usernames. The threshold of five is a classroom starting point, not a production recommendation. The query may need field aliases if your Windows event collector uses different names.

### Microsoft Sentinel KQL example

~~~kusto
SecurityEvent
| where EventID == 4625
| summarize Failures=count(),
            Accounts=make_set(Account),
            FirstSeen=min(TimeGenerated),
            LastSeen=max(TimeGenerated)
  by IpAddress, Computer, bin(TimeGenerated, 10m)
| where Failures >= 5
| order by Failures desc
~~~

This query uses the SecurityEvent table and common Sentinel fields. If your connector writes to a different table or uses a different source-address field, inspect the schema and adapt it. A 10-minute bin is a grouping window, not proof of maliciousness.

### Elastic KQL filter

~~~text
event.code : "4625" and host.name : *
~~~

Elastic KQL is a filter language. It selects matching documents; it does not itself perform the aggregation shown in SPL or Kusto. Use Lens, Discover aggregations or ES|QL for grouping and thresholds. Confirm that event.code is mapped as a keyword/string in your index.

### Investigation questions

- Are failures concentrated on one account or spread across many accounts?
- Does the source address belong to a known admin workstation, VPN or application?
- Is there a success after the failures?
- Do the failures have the same status/substatus or logon type?
- Could a scheduled task or expired service password explain the pattern?

## 3. Detection exercise B — failure followed by success

### Hypothesis

A successful logon after repeated failures can be suspicious, but it can also be a user correcting a password. Correlate the same principal, source/host context and short time window.

### Splunk SPL

~~~spl
index=cyberquest_lab sourcetype=WinEventLog:Security (EventCode=4624 OR EventCode=4625)
| eval result=if(EventCode=4624,"success","failure")
| sort 0 IpAddress TargetUserName _time
| streamstats current=f window=20 count(eval(result="failure")) as prior_failures
    by IpAddress TargetUserName
| where result="success" AND prior_failures >= 3
| table _time IpAddress Computer TargetUserName result prior_failures Logon_Type
~~~

This is a teaching pattern. It counts prior failure events in a limited event window; it does not enforce an exact elapsed-time window. For production, use time-based correlation or a supported transaction/correlation feature, and test ordering, duplicate events, NAT and missing source-address fields.

### Sentinel KQL

~~~kusto
let Failures =
    SecurityEvent
    | where EventID == 4625
    | project IpAddress, Account, Computer,
              FailureTime=TimeGenerated;
let Successes =
    SecurityEvent
    | where EventID == 4624
    | project IpAddress, Account, Computer,
              SuccessTime=TimeGenerated;
Failures
| join kind=inner Successes on IpAddress, Account, Computer
| where SuccessTime between (FailureTime .. FailureTime + 15m)
| summarize FailedAttempts=count(),
            FirstFailure=min(FailureTime),
            SuccessfulLogon=min(SuccessTime)
  by IpAddress, Account, Computer
| where FailedAttempts >= 3
~~~

This joins failed and successful events sharing the same source address, account and computer, then limits the success to fifteen minutes after a failure. Review the output for duplicate joins and missing source addresses. Do not treat the number three or fifteen minutes as universally correct.

### Elastic KQL filter

~~~text
event.code : ("4624" or "4625")
~~~

Use a timeline or ES|QL to correlate the same user and source. A filter alone does not prove sequence.

## 4. Detection exercise C — privileged group membership changes

### Windows telemetry

Event 4728 reports a member added to a global security-enabled group; 4732 is used for a domain-local or local security-enabled group; 4756 is used for a universal security-enabled group. Validate group type and actual event fields rather than assuming every privileged change uses 4728.

### Splunk SPL

~~~spl
index=cyberquest_lab sourcetype=WinEventLog:Security
    (EventCode=4728 OR EventCode=4732 OR EventCode=4756)
| table _time Computer SubjectUserName TargetUserName
        GroupName MemberName EventCode
| sort - _time
~~~

Use a lookup or a maintained list to focus on groups whose membership changes are high impact, such as Domain Admins. The group list must match your domain and naming convention.

### Sentinel KQL

~~~kusto
SecurityEvent
| where EventID in (4728, 4732, 4756)
| project TimeGenerated, Computer, SubjectAccount,
          TargetAccount, Activity, EventID
| order by TimeGenerated desc
~~~

Field names depend on the connector and event normalisation. Open the raw event to identify the actor, member, group and domain.

### Wazuh

Search the Windows Security channel for the corresponding event ID and confirm that the active agent is collecting that channel. If the event is absent, investigate policy/audit configuration and forwarding before assuming the change did not occur.

### Guided lab

On the disposable CQ-DC01 domain, add leo.morgan to a non-privileged training group, observe the event, then remove the membership and observe the second event. Do not add any practice user to Domain Admins or another privileged built-in group.

## 5. Detection exercise D — process execution and command-line telemetry

Sysmon Event ID 1 records process creation when the relevant Sysmon configuration is installed and enabled. Security Event 4688 can also record process creation when audit policy is configured. Neither event automatically captures every command-line argument on every system.

### Splunk SPL

~~~spl
index=cyberquest_lab (EventCode=1 OR EventCode=4688)
| table _time Computer User Image ProcessName
        ParentImage CommandLine Process_Command_Line
| sort - _time
~~~

Choose the field that actually contains the process image and command line in your collection. Do not assume Image and ProcessName are both present.

### Sentinel KQL

~~~kusto
DeviceProcessEvents
| where Timestamp > ago(24h)
| project Timestamp, DeviceName, AccountName,
          FileName, FolderPath, ProcessCommandLine,
          InitiatingProcessFileName
| order by Timestamp desc
~~~

DeviceProcessEvents is a Microsoft Defender table, not the generic Windows SecurityEvent table. It is available only when the relevant Defender telemetry and connector are configured.

### Elastic KQL

~~~text
event.category : "process" and process.name : *
~~~

Use the timeline or ES|QL to aggregate by process, parent and user. Verify that command-line collection is enabled; absence of a command-line field is not evidence that no arguments were used.

### Guided lab

Run a harmless command that prints the current hostname on the Windows client. Find the process event and identify parent process, user, image, command line and timestamp. Repeat from a normal PowerShell window and compare process ancestry. Do not run a payload or script intended to bypass security tools.

## 6. Detection exercise E — DNS and web telemetry

### Zeek

From a PCAP generated by the owned lab, inspect the DNS log:

~~~bash
mkdir -p evidence/zeek
cd evidence/zeek
zeek -r ../cq-local-traffic.pcap
head -n 10 dns.log
zeek-cut ts id.orig_h query qtype_name rcode_name answers < dns.log | head -n 20
~~~

Zeek writes structured logs to the current output directory. zeek-cut selects fields from a tab-separated Zeek log; the field names must match the log header. Keep the original PCAP unchanged and hash it before analysis.

### Suricata EVE JSON

~~~bash
mkdir -p evidence/suricata
suricata -r evidence/cq-local-traffic.pcap -l evidence/suricata
jq -r 'select(.event_type == "dns") | [.timestamp,.src_ip,.dest_ip,.dns.rrname,.dns.rrtype] | @tsv' evidence/suricata/eve.json
~~~

The -r option processes a saved capture. -l selects the output directory. jq selects DNS events and prints selected fields as tab-separated values. No DNS event may simply mean the capture contains no DNS traffic or the sensor did not decode it; inspect the PCAP before concluding.

### Investigation

Correlate DNS query, resolved address, endpoint process, destination connection, TLS SNI/certificate metadata where available and the user's activity. A domain reputation score by itself does not prove compromise.

## 7. Wazuh custom rule validation

Use the Wazuh manager's local rules file and official syntax for the installed version. The following is a deliberately narrow example for a harmless marker in a lab application log. It is not a rule for detecting every attack.

~~~xml
<group name="cyberquest,training,">
  <rule id="100500" level="5">
    <match>CQ-SOC-TRAINING-MARKER</match>
    <description>CyberQuest synthetic training marker observed</description>
    <group>cyberquest_training,</group>
  </rule>
</group>
~~~

Before using a custom ID, confirm that it is free in your installation and does not overlap vendor rules. Put the rule in the manager's approved local rules file, run the Wazuh rule test utility for the installed version, and restart/reload only using the supported procedure. Generate the marker in a dedicated training log that is configured for collection. Confirm the raw event, decoder output, rule ID, alert level and dashboard record.

Then test a benign line without the marker. The benign line should not trigger this custom rule. If the rule fires on unrelated content, narrow the match and retest. Do not use a broad match that labels normal activity as an incident.

## 8. Build a detection test matrix

For each analytic, record:

| Field | Required note |
|---|---|
| Hypothesis | What behaviour should the detection identify? |
| Source | Which endpoint, channel, file or sensor emits the event? |
| Required fields | Which fields must be present and correctly parsed? |
| Positive case | What harmless lab action should cause a match? |
| Negative case | What benign action must not match? |
| Threshold/window | Why was the threshold chosen? |
| False positives | What ordinary activity looks similar? |
| Blind spots | What is not collected or not visible? |
| Response | What should the analyst verify next? |
| Owner/version | Who owns the rule and which version was tested? |

A detection is not complete until a positive case fires, a negative case does not fire, the raw evidence is retained, and the expected analyst workflow is documented.

## Evidence and cleanup

Save the query, product/version, index/table/data view, exact time range, raw sample event with sensitive fields redacted, parsed fields, positive and negative test results, false-positive notes and rule owner. Do not commit Security logs, personal account data, Wazuh credentials, API keys, certificates or customer telemetry to Git. Stop the lab sensors and store the original PCAP read-only.