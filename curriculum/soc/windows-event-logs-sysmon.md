# SOC Analyst: Windows Event Logs, PowerShell logging and Sysmon

**Execution boundary:** run the commands inside CQ-WIN01 or CQ-DC01 disposable VMs. Policy and registry changes in this module are for the disposable guest only. Do not enable or weaken audit settings on a work/school PC.

## Learning outcomes

You will:
1. distinguish Windows event channels, providers, event IDs, records and event data;
2. use Event Viewer, wevtutil and Get-WinEvent to locate and export evidence;
3. interpret common authentication, process, group and service events;
4. enable process command-line auditing and PowerShell script-block logging on a disposable VM;
5. install and configure Sysmon and understand its event coverage;
6. configure Wazuh to collect non-default Windows event channels;
7. correlate logon IDs, process IDs, host, user and timestamps without inventing missing links.

## Technical model — Windows event telemetry

Windows Event Log records are written into named channels. Each event includes provider, event ID, level, timestamp, computer and event-specific data. Providers define how an event ID should be interpreted. An Event ID without its provider, channel and Windows version is incomplete evidence.

Common channels:
- Security: authentication, account, group, privilege and process-audit events.
- System: service control, drivers, boot and operating-system events.
- Application: application/runtime events.
- Microsoft-Windows-PowerShell/Operational: PowerShell engine and script-block telemetry when enabled.
- Microsoft-Windows-Sysmon/Operational: detailed process, network, file, registry and DNS telemetry when Sysmon is installed and configured.

Common Security event IDs include:
- 4624: successful logon.
- 4625: failed logon.
- 4688: process created, when Process Creation auditing is enabled.
- 4720: user account created.
- 4728: member added to a global security-enabled group.
- 4732: member added to a domain-local or local security-enabled group.
- 4756: member added to a universal security-enabled group.
- 4697 or 7045: a service installed, depending on source/channel and OS reporting path.

Sysmon event IDs commonly include:
- 1: process creation.
- 3: network connection, if enabled in the Sysmon configuration.
- 5: process termination.
- 7: image load, if configured.
- 11: file create.
- 12–14: registry events.
- 22: DNS query, if configured.

A source may collect none, some or all of these events. The selected Sysmon configuration and Windows audit policy determine coverage.

## Lesson 1 — Discover channels, inspect events and export evidence

### Command walkthrough — confirm the endpoint

Open PowerShell on CQ-WIN01:

~~~powershell
hostname
whoami
Get-Date -Format o
Get-TimeZone
systeminfo | Select-String "OS Name|OS Version|System Type"
~~~

The output identifies the machine, account, time and OS build. Stop if the hostname is not the disposable CyberQuest target.

### Discover channels

~~~powershell
Get-WinEvent -ListLog * |
  Where-Object { $_.LogName -match 'Security|System|Application|PowerShell|Sysmon' } |
  Select-Object LogName,IsEnabled,RecordCount
~~~

- Get-WinEvent -ListLog * lists channels known to the event subsystem.
- Where-Object filters the results by channel name.
- Select-Object shows the channel name, enabled state and approximate record count.

A channel may exist but have IsEnabled set to False. A channel may be enabled but contain no events in the selected time window.

### Read a small event window

~~~powershell
Get-WinEvent -FilterHashtable @{LogName='Security'; Id=4624,4625} -MaxEvents 20 |
  Select-Object TimeCreated,Id,ProviderName,MachineName,Message
~~~

FilterHashtable restricts the query to a channel and event IDs. MaxEvents prevents an unnecessarily large result set. Message contains rendered event details, while the underlying EventData fields should be used for consistent parsing.

### Inspect a single event's XML

~~~powershell
$event = Get-WinEvent -FilterHashtable @{LogName='Security'; Id=4624} -MaxEvents 1
$event.ToXml()
~~~

The XML shows System fields and EventData fields. Record TargetUserName, TargetDomainName, LogonType, IpAddress, WorkstationName, TargetLogonId and Subject fields where present. Not every event contains every field.

### Export without clearing the source

~~~powershell
New-Item -ItemType Directory -Path C:\CQ-WIN-Evidence -Force
wevtutil epl Security C:\CQ-WIN-Evidence\Security.evtx /ow:true
wevtutil epl System C:\CQ-WIN-Evidence\System.evtx /ow:true
Get-FileHash C:\CQ-WIN-Evidence\Security.evtx -Algorithm SHA256
Get-FileHash C:\CQ-WIN-Evidence\System.evtx -Algorithm SHA256
~~~

wevtutil epl exports a channel to EVTX. /ow:true allows the output file to be overwritten. It does not clear the event channel. Do not use wevtutil cl during evidence collection.

### Guided practical — authentication timeline

Use the named test account in the disposable lab:
1. note the current time with Get-Date -Format o;
2. make one failed login attempt to the lab VM;
3. make one successful login using the synthetic test password;
4. query event IDs 4625 and 4624;
5. inspect the LogonType, account, source address and logon ID;
6. state whether the source address represents the endpoint itself, a VM bridge, NAT or another host.

If Security audit policy is not configured to record the event, document the gap. Do not claim that a failed event means no login occurred.

## Lesson 2 — Enable process and PowerShell telemetry, then inspect Sysmon

### Process Creation auditing

Check the current policy before changing it:

~~~powershell
auditpol /get /subcategory:"Process Creation"
~~~

On the disposable Windows VM only, enable successful process-creation auditing:

~~~powershell
auditpol /set /subcategory:"Process Creation" /success:enable
auditpol /get /subcategory:"Process Creation"
~~~

This is a system audit-policy change. Record the original state so you can restore it after the exercise. Do not alter audit policy outside the lab.

Windows Security Event 4688 records process creation when the subcategory is enabled. The command line is not necessarily recorded by default. To include it, set the following policy value on the disposable VM:

~~~powershell
$path = "HKLM:\Software\Microsoft\Windows\CurrentVersion\Policies\System\Audit"
New-Item -Path $path -Force | Out-Null
New-ItemProperty -Path $path -Name ProcessCreationIncludeCmdLine_Enabled -PropertyType DWord -Value 1 -Force
Get-ItemProperty -Path $path -Name ProcessCreationIncludeCmdLine_Enabled
~~~

This value enables command-line inclusion in 4688 records. Command lines can contain secrets if software passes them as arguments. Treat exported logs as sensitive.

### PowerShell script-block logging

Check whether the PowerShell Operational channel exists:

~~~powershell
Get-WinEvent -ListLog "Microsoft-Windows-PowerShell/Operational"
~~~

Enable script-block logging on the disposable VM:

~~~powershell
$psPolicy = "HKLM:\Software\Policies\Microsoft\Windows\PowerShell\ScriptBlockLogging"
New-Item -Path $psPolicy -Force | Out-Null
New-ItemProperty -Path $psPolicy -Name EnableScriptBlockLogging -PropertyType DWord -Value 1 -Force
Get-ItemProperty -Path $psPolicy -Name EnableScriptBlockLogging
~~~

Event ID 4104 can record script-block content. Script-block logs may contain sensitive values embedded in commands; do not export them outside the lab without review.

Generate one harmless test:

~~~powershell
Write-Output "CQ-POWERSHELL-TRAINING-MARKER"
Get-WinEvent -FilterHashtable @{LogName='Microsoft-Windows-PowerShell/Operational'; Id=4104} -MaxEvents 20 |
  Where-Object { $_.Message -match "CQ-POWERSHELL-TRAINING-MARKER" } |
  Select-Object TimeCreated,Id,Message
~~~

Expected observation: an event 4104 record containing the marker, if script-block logging applied before the command was run.

### Sysmon installation and configuration

Download Sysmon from the official Microsoft Sysinternals site. Verify the signature before execution:

~~~powershell
Get-AuthenticodeSignature .\Sysmon64.exe |
  Format-List Status,StatusMessage,SignerCertificate
~~~

The status should be Valid and the signer Microsoft. Install on the disposable VM:

~~~powershell
.\Sysmon64.exe -accepteula -i
Get-Service Sysmon64
Get-WinEvent -ListLog "Microsoft-Windows-Sysmon/Operational"
~~~

The default Sysmon configuration records useful core events such as process creation. It does not guarantee every possible network, DNS, registry or file event. A production-grade Sysmon deployment uses a reviewed configuration that balances coverage, performance and noise.

Generate a harmless process event:

~~~powershell
Start-Process -FilePath "$env:WINDIR\System32\cmd.exe" -ArgumentList "/c","echo CQ-SYSMON-TRAINING-MARKER" -Wait -NoNewWindow
Get-WinEvent -FilterHashtable @{LogName='Microsoft-Windows-Sysmon/Operational'; Id=1} -MaxEvents 50 |
  Where-Object { $_.Message -match "CQ-SYSMON-TRAINING-MARKER" } |
  Select-Object TimeCreated,Id,Message
~~~

### Guided practical — compare 4688, 4104 and Sysmon Event ID 1

Run one harmless PowerShell command and one harmless cmd.exe command. Compare:
- whether 4688 contains the executable and command line;
- whether 4104 contains the PowerShell script block;
- whether Sysmon Event ID 1 contains image, parent image, user and command line;
- the timestamp and process identifier in each record;
- what data is absent and why.

A record from each channel may describe one action from different perspectives. Correlate using time, host, process identifiers and account context rather than assuming identical field names.

## Lesson 3 — Configure Wazuh collection and build a Windows timeline

### Configure non-default event channels in Wazuh

The Wazuh Windows agent collects Application, Security and System by default. Sysmon and PowerShell Operational must be added explicitly.

On CQ-WIN01, back up the agent config:

~~~powershell
$agentConfig = "C:\Program Files (x86)\ossec-agent\ossec.conf"
Copy-Item $agentConfig "$agentConfig.cyberquest-backup"
notepad $agentConfig
~~~

Add these blocks inside the existing top-level ossec_config element:

~~~xml
<localfile>
  <location>Microsoft-Windows-Sysmon/Operational</location>
  <log_format>eventchannel</log_format>
</localfile>
<localfile>
  <location>Microsoft-Windows-PowerShell/Operational</location>
  <log_format>eventchannel</log_format>
</localfile>
~~~

Restart the agent and verify that it opens the channels:

~~~powershell
Restart-Service -Name WazuhSvc
Select-String -Path "C:\Program Files (x86)\ossec-agent\ossec.log" -Pattern "Analyzing event log"
Get-Service WazuhSvc
~~~

The log should report the event channels being analysed. Then generate a new marker event and confirm that it is searchable in the Wazuh dashboard. A service showing Running does not prove that the event is indexed.

### Build a timeline

Correlate:
- 4624/4625 authentication records;
- 4688 process creation;
- 4104 PowerShell script-block records;
- Sysmon Event ID 1 process creation;
- Sysmon Event ID 3 network connections if enabled;
- Sysmon Event ID 11 file creation if enabled;
- service creation/modification events;
- Wazuh alert and raw indexed records.

For every row, record original timestamp, timezone, normalized UTC time, source channel, provider, event ID, account, process, host and evidence hash/reference.

### Independent task

Create a timeline for one harmless test session containing logon, PowerShell command, child process, a file creation and a network request to the local CyberQuest web application. Identify which source recorded each step. Do not infer that an absent network event means no connection occurred unless Sysmon/network collection was configured and verified.

### Defensive connection

Pentest activities on Windows, PowerShell, AD and SMB can create observable process, authentication, group and network events. The SOC should identify the data source and validate field mapping before tuning a detection. A process name alone is not a maliciousness verdict.

### Evidence and cleanup

Export the required EVTX channels and hash them. Record the Sysmon configuration file and hash. Restore the original audit-policy and registry settings from your recorded baseline or the disposable VM snapshot. Remove only the Wazuh event-channel blocks added for the exercise, restart the agent and verify it is healthy. Do not clear Windows event logs.

## References

- Microsoft Windows Security auditing: https://learn.microsoft.com/windows/security/threat-protection/auditing/basic-audit-policy-settings
- Sysmon: https://learn.microsoft.com/sysinternals/downloads/sysmon
- Wazuh Windows event collection: https://documentation.wazuh.com/current/user-manual/capabilities/log-data-collection/use-cases.html
