# SOC Analyst: Windows Event Logs, PowerShell logging and Sysmon

**Execution boundary:** run commands inside your disposable Windows lab VM. If Sysmon is not installed, follow the official Microsoft Sysmon download and configuration documentation. Do not change logging on a work/school PC.

## Learning outcomes

Navigate Windows Event Logs, identify relevant channels and providers, retrieve events with PowerShell, understand Sysmon process/network/file/registry telemetry and construct an evidence-backed process timeline.

## Technical model

Windows Event Log channels include Security, System, Application, PowerShell/Operational and Sysmon/Operational. A record contains provider, event ID, level, timestamp, computer and event-specific data. Event IDs must be interpreted with the provider and OS version; an ID alone is not a complete finding.

Sysmon is a Windows system service and device driver that logs detailed system activity into the Windows Event Log. Its configuration controls which events are collected. A noisy configuration can produce excessive storage; a narrow configuration can miss important activity. Document the configuration version and hash along with the event data.

## Lesson 1 — Discover channels and query events


### Command walkthrough

Run the examples in the named environment and verify the machine, interface, target and authorisation before execution. Read each option before running it. Expected values depend on the VM and tool versions; record what actually happened and stop if the command reaches an unexpected system.

### PowerShell — Windows target VM

~~~powershell
Get-WinEvent -ListLog Security
Get-WinEvent -ListLog Microsoft-Windows-PowerShell/Operational
Get-WinEvent -LogName System -MaxEvents 20 |
  Select-Object TimeCreated, Id, ProviderName, LevelDisplayName
~~~

- Get-WinEvent reads event records.
- -ListLog enumerates available channels.
- -LogName selects a channel.
- -MaxEvents 20 bounds returned records.
- Select-Object chooses properties from the event objects.

Access to the Security log may require administrator rights or event-log-reader membership. If access is denied, record the error and use the designated lab account only.

### Guided practical

Find the most recent System and Security events on the Windows VM. Record provider, ID, timestamp, computer and message. Explain why event IDs should be interpreted with provider and OS version.

## Lesson 2 — Process creation and Sysmon

If Sysmon is not present, download it from Microsoft's official Sysinternals site and verify the download. Read the current Sysmon schema and configuration guide before installing it. Sysmon does not enable every event by default; the chosen configuration determines coverage.

### PowerShell — Windows target VM

~~~powershell
Get-Service Sysmon*
Get-WinEvent -LogName Microsoft-Windows-Sysmon/Operational -MaxEvents 30 |
  Select-Object TimeCreated, Id, ProviderName, Message
~~~

If the channel is missing, verify installation and configuration. Do not treat an empty query as evidence that no process activity occurred.

Process telemetry should include process image, command line, parent process, user, hashes where configured and process identifiers. Network events may show image, protocol, source/destination addresses and ports. File and registry events can record creation/modification when configured.

### Guided practical

Run a harmless command such as whoami or hostname on the lab VM. Find the process creation event if the configuration records it. Trace the parent process and user. Compare the process event with Windows Security auditing.

## Lesson 3 — Build a timeline and validate telemetry coverage

### Technical model

A process tree is not merely a list of events. It reconstructs parent-child relationships, user context, logon session and time. PIDs can be reused; correlate using process GUIDs where available, timestamp and image path. Event delivery can be delayed and logs can roll over.

### Independent task

Create a short timeline for a lab sequence: user logon, PowerShell opened, harmless command executed, file created and network connection to the local training service. Identify which event source records each step and any gaps.

### Defensive connection

The Penetration Testing path's Linux/Windows privilege and exploitation modules should create observable activity in a target VM. The SOC path teaches how to distinguish the controlled exercise from unrelated activity and how to tune Sysmon/SIEM detections.

### Evidence and cleanup

Export the relevant event records as EVTX and XML/CSV. Record the machine name, timezone and export time. Hash the exported evidence and keep the Sysmon configuration file with the case. Do not upload real endpoint logs to public services.
