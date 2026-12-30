# Windows Event Logs, Sysmon and Wazuh

This module teaches you how to make a harmless action on your own CyberQuest Windows virtual machine, find the record Windows created, send selected records to Wazuh, and build a simple timeline.

The lesson uses the real CyberQuest deployment helpers in labs/soc/windows. They deliberately check the computer name, domain, snapshot, executable signature and configuration. Do not bypass those checks.

## Where to do the work

Use only a disposable CyberQuest Windows machine inside the private cq-lab.test network:

| Name in Virtual Machine Manager | Computer name inside Windows |
|---|---|
| cq-ad-client | CQ-WIN01 |
| cq-ad-dc | CQ-DC01 |
| cq-ad-svc | CQ-AD-SVC |

The helper scripts accept only the Windows hostnames CQ-WIN01, CQ-DC01 and CQ-AD-SVC, and they require the computer to be joined to cq-lab.test. Do not use them on your personal, work or school Windows installation.

The Wazuh agent runs on the Windows endpoint. The Wazuh manager and dashboard run on the monitoring system configured in the earlier SOC lab. A Windows event appearing locally does not prove that it reached the monitoring system.

## Short forms you may see in this module

You do not need to know these before you begin. Use this table when a short form appears in the instructions. The [CyberQuest beginner dictionary](../../docs/BEGINNER_GLOSSARY.md) explains more terms.


| Short form | Full name and simple meaning |
|---|---|
| EVTX | Windows Event Log file format — a file containing exported Windows event records. |
| EULA | End User License Agreement — the software licence that explains the conditions for using a program. |
| ID | Identifier — a number or name used to identify something, such as an event type. |
| SIEM | Security Information and Event Management — a system that gathers records from computers so analysts can search and investigate them. |
| Sysmon | System Monitor — Microsoft's tool for recording detailed Windows activity. |
| XML | Extensible Markup Language — a text format that stores structured information using named tags. |
| UTC | Coordinated Universal Time — the common time reference used to compare records from different time zones. |

## Learning outcomes

By the end you should be able to tell a Security event from a Sysmon event, enable a small and controlled set of Windows records, verify that the expected local record exists, configure the Wazuh agent using the supplied helper, check whether Wazuh received the event, and explain what cannot be concluded when a record is missing.

---

## Technical model — Windows event sources and the SIEM pipeline

Windows records activity in named event channels, such as Security, System, PowerShell and the Sysmon Operational channel. A Security event is produced by Windows auditing; Sysmon is a separate tool that records more detailed process, network and file activity when its configuration enables those events. PowerShell logging records selected script activity. A local event is not yet a central alert.

The Wazuh agent reads the configured endpoint channels and sends records to the Wazuh manager. The manager decodes and evaluates the events; the indexer stores them for search; the dashboard displays the results. A complete investigation must check each stage. A missing dashboard record could be caused by a disabled channel, an agent problem, transport, parsing, indexing or a search-time error. Do not treat a local event as proof of successful SIEM ingestion.

## Command walkthrough — PowerShell on the disposable Windows endpoint

Use the `cq-ad-client` console (`CQ-WIN01`) for the Windows commands. Some inspection steps use a normal lab account; the logging and guarded installer steps explicitly require an elevated PowerShell session. The instructions identify when elevation and a pre-change snapshot are required. Run each numbered command in order, read the expected result, and stop if the host/domain checks or signature checks fail. Do not bypass the CyberQuest helper scripts.

## Lesson 1 — Read Windows sign-in records and export evidence

### 1.1 Open PowerShell on CQ-WIN01

Open the cq-ad-client VM in Virtual Machine Manager. Inside Windows:
1. Select Start.
2. Type PowerShell.
3. Right-click Windows PowerShell.
4. Select Run as administrator.

The title of the window should say Administrator. If it does not, close it and reopen it using those steps.

Check which machine and account you are using:

~~~powershell
hostname
whoami
Get-Date -Format o
Get-TimeZone
~~~

hostname should show CQ-WIN01. whoami prints the current account. Get-Date and Get-TimeZone show the time and timezone, which you need when comparing event records.

If the computer name is not CQ-WIN01, stop and open the correct VM console.

### 1.2 Find the Security event log

Windows stores records in named logs. The Security log contains sign-in and other security-related records.

Run:

~~~powershell
Get-WinEvent -ListLog Security | Format-List LogName,IsEnabled,RecordCount,MaximumSizeInBytes
~~~

- Get-WinEvent reads Windows event information.
- -ListLog asks for information about a log rather than its individual events.
- Security is the log name.
- Format-List displays the selected details one per line.
- RecordCount is the number of records currently stored.

You should see LogName: Security and usually IsEnabled: True. RecordCount may be a large number or zero, depending on the VM. If access is denied, check that PowerShell is running as Administrator inside the disposable VM.

### 1.3 Read successful and failed sign-in events

Windows uses:
- Event ID 4624 for a successful sign-in.
- Event ID 4625 for a failed sign-in.

Run:

~~~powershell
Get-WinEvent -FilterHashtable @{LogName='Security'; Id=4624,4625} -MaxEvents 20 |
  Select-Object TimeCreated,Id,MachineName,Message
~~~

- -FilterHashtable gives the log name and event IDs to search for.
- -MaxEvents 20 limits the result to the newest twenty matching events.
- TimeCreated is the recorded time.
- Id is the event number.
- MachineName identifies the computer that recorded the event.
- Message is the readable description.

You should see some records with ID 4624, 4625 or both. Your account names, sign-in type and times will differ. If no records are returned, record that no matching event was found. Do not repeatedly enter wrong passwords just to create failed sign-ins; an account can become locked.

To inspect the structured details of the newest successful logon, run:

~~~powershell
$event = Get-WinEvent -FilterHashtable @{LogName='Security'; Id=4624} -MaxEvents 1
$event.ToXml()
~~~

The first line saves the event as $event. The second shows the event's XML fields. Look for TargetUserName, TargetDomainName, LogonType, IpAddress, WorkstationName and TargetLogonId when present. Some fields may be empty or missing.

A LogonType helps explain what kind of sign-in occurred. For example, a local interactive sign-in and a network sign-in are different activities. Do not interpret the event number by itself; check the account, computer, time and surrounding records.

### 1.4 Export a copy of the Security log

Create a folder and export a copy of the Security log:

~~~powershell
New-Item -ItemType Directory -Path C:\CQ-Windows-Evidence -Force
wevtutil epl Security C:\CQ-Windows-Evidence\Security.evtx /ow:true
Get-Item C:\CQ-Windows-Evidence\Security.evtx | Select-Object FullName,Length,LastWriteTime
Get-FileHash C:\CQ-Windows-Evidence\Security.evtx -Algorithm SHA256
~~~

- New-Item creates the folder. -Force allows it to reuse the folder if it already exists.
- wevtutil is a Windows tool for working with event logs.
- epl means export log. Security is the log being copied.
- /ow:true allows an existing file with the same name to be overwritten.
- Get-Item checks that the exported file exists and displays its size.
- Get-FileHash calculates a digital fingerprint of the file.
- SHA256 is the name of the fingerprint algorithm.

You should see the file C:\CQ-Windows-Evidence\Security.evtx and a Length greater than zero. Get-FileHash prints a long hexadecimal value and the algorithm name SHA256. Record the hash in your notes.

This command exports a copy. It does not clear the original Security log. Never use the Clear Log button or wevtutil cl during evidence collection.

### Guided practical

Record one 4624 event. Note its account, time, logon type and source address when available. Export the log and calculate its hash. Explain why the presence of an event is evidence of a recorded action, while the absence of a matching event is not proof that the action did not occur.

---

## Lesson 2 — Enable limited process telemetry and install the CyberQuest Sysmon configuration

### 2.1 Take a snapshot before changing Windows logging

You are about to change audit settings and install Sysmon. A snapshot gives you a way to return the disposable VM to the state it was in before the changes.

On the Kali host:
1. Shut down CQ-WIN01 using the Windows Start menu.
2. Open Virtual Machine Manager.
3. Select the VM named cq-ad-client.
4. Use its snapshot function to create a snapshot named before-cq-sysmon.
5. Confirm that the snapshot appears in the VM's snapshot list.
6. Start the VM again.

Inside Windows PowerShell, verify:

~~~powershell
hostname
(Get-CimInstance Win32_ComputerSystem).Domain
whoami
Get-NetIPConfiguration
~~~

The hostname must be CQ-WIN01. The Domain value must be cq-lab.test. Get-NetIPConfiguration should show the private CyberQuest network address. If the name or domain is different, stop; the CyberQuest helper scripts will refuse to install on the wrong computer.

### 2.2 Check current process-creation auditing before changing it

Process-creation auditing can create Security event ID 4688 when a program starts. First read the current setting:

~~~powershell
auditpol /get /subcategory:"Process Creation"
~~~

auditpol is the Windows command for reading and changing audit policy. /get means show the current setting. /subcategory selects the type of activity. The result should tell you whether Success auditing is enabled or disabled. Write down the original result before making a change.

On this disposable VM only, enable successful process-creation auditing:

~~~powershell
auditpol /set /subcategory:"Process Creation" /success:enable
auditpol /get /subcategory:"Process Creation"
~~~

- /set changes the selected audit setting.
- /success:enable asks Windows to record successful process-creation events.

The second command should now show Success enabled. If it still says disabled or returns an error, stop and investigate before generating test activity.

Windows event 4688 may not contain the process command line unless the additional policy below is enabled. Command lines can contain passwords or tokens if a program passes them as arguments. Only enable this extra detail on the disposable CyberQuest VM.

Read the current value first:

~~~powershell
$path = "HKLM:\Software\Microsoft\Windows\CurrentVersion\Policies\System\Audit"
Get-ItemProperty -Path $path -Name ProcessCreationIncludeCmdLine_Enabled -ErrorAction SilentlyContinue
~~~

If the value is missing, PowerShell may return no result. Record that. Enable the value:

~~~powershell
New-Item -Path $path -Force | Out-Null
New-ItemProperty -Path $path -Name ProcessCreationIncludeCmdLine_Enabled -PropertyType DWord -Value 1 -Force
Get-ItemProperty -Path $path -Name ProcessCreationIncludeCmdLine_Enabled
~~~

- New-Item creates the Registry folder if it does not exist.
- Out-Null hides the folder-creation result from the screen.
- New-ItemProperty creates or changes one Registry value.
- DWord is the Registry data type used for a whole number.
- Value 1 enables command-line inclusion.

The final command should show ProcessCreationIncludeCmdLine_Enabled with value 1. Treat the resulting logs as private because a command line can contain sensitive information.

### 2.3 Enable PowerShell script-block logging

PowerShell is a command environment built into Windows. Script-block logging can record the commands or script content that PowerShell processes. These records can help an analyst understand what a script did, but they may also contain sensitive data.

First check that the event channel exists:

~~~powershell
Get-WinEvent -ListLog "Microsoft-Windows-PowerShell/Operational"
~~~

You should see the channel name and its enabled state. If it is missing, record that fact and stop before trying to query it.

Read the current setting:

~~~powershell
$psPolicy = "HKLM:\Software\Policies\Microsoft\Windows\PowerShell\ScriptBlockLogging"
Get-ItemProperty -Path $psPolicy -Name EnableScriptBlockLogging -ErrorAction SilentlyContinue
~~~

Now enable script-block logging on the disposable VM:

~~~powershell
New-Item -Path $psPolicy -Force | Out-Null
New-ItemProperty -Path $psPolicy -Name EnableScriptBlockLogging -PropertyType DWord -Value 1 -Force
Get-ItemProperty -Path $psPolicy -Name EnableScriptBlockLogging
~~~

The last command should show EnableScriptBlockLogging with value 1.

Generate one harmless marker command:

~~~powershell
Write-Output "CQ-POWERSHELL-TRAINING-MARKER"
~~~

Write-Output prints the text on the screen. It does not change a Windows setting.

Now look for event ID 4104:

~~~powershell
Get-WinEvent -FilterHashtable @{LogName='Microsoft-Windows-PowerShell/Operational'; Id=4104} -MaxEvents 20 |
  Where-Object { $_.Message -match "CQ-POWERSHELL-TRAINING-MARKER" } |
  Select-Object TimeCreated,Id,Message
~~~

If script-block logging was applied before you ran the marker, the result should include an event containing CQ-POWERSHELL-TRAINING-MARKER. If no event appears, check that the channel is enabled and that the policy value is 1. Do not say logging works until you can see the actual event.

### 2.4 Prepare the CyberQuest Sysmon files on the Windows VM

Sysmon means System Monitor. It is a Microsoft tool that records selected Windows activity. CyberQuest supplies a configuration file so this practical records only the event types needed for the lab.

The Windows installer helper expects these files:
- Install-CQSysmon.ps1
- cyberquest-sysmon.xml
- Configure-CQWazuhChannels.ps1

The helper script and XML file must remain together in a folder named windows. The installer also needs the Microsoft Sysmon64.exe program.

The repository is usually on the Kali host. For this lesson, place a copy of the three CyberQuest files and Sysmon64.exe on the Windows VM. Use the private lab's already-configured Windows OpenSSH/SFTP transfer method from the earlier SSH lesson. Do not use email, a public file-sharing site or an untrusted download.

On Windows PowerShell, create the destination folders:

~~~powershell
New-Item -ItemType Directory -Path C:\CQ-SOC-Lab\windows -Force
~~~

On Kali, open a terminal in the CyberQuest repository root and copy the three CyberQuest files to the Windows VM. Replace WINDOWS_USER with the Windows account name you use to sign in and WINDOWS_IP with the private address shown by Get-NetIPConfiguration:

~~~bash
scp labs/soc/windows/Install-CQSysmon.ps1 labs/soc/windows/cyberquest-sysmon.xml labs/soc/windows/Configure-CQWazuhChannels.ps1 WINDOWS_USER@WINDOWS_IP:C:/CQ-SOC-Lab/windows/
~~~

scp copies the named files over the SSH connection. The destination path is inside the Windows VM. If the transfer is refused, stop and check the Windows SSH service and private firewall rule from the SSH lesson; do not switch to a public network.

Obtain Sysmon64.exe only from the official Microsoft Sysinternals download. If you download the Sysinternals ZIP on Kali, extract it there and transfer the 64-bit Sysmon64.exe file into C:\CQ-SOC-Lab on the Windows VM using the same private transfer method. Do not run an executable that you cannot verify.

Back on Windows, check that all four files arrived:

~~~powershell
Get-Item C:\CQ-SOC-Lab\Sysmon64.exe
Get-Item C:\CQ-SOC-Lab\windows\Install-CQSysmon.ps1
Get-Item C:\CQ-SOC-Lab\windows\cyberquest-sysmon.xml
Get-Item C:\CQ-SOC-Lab\windows\Configure-CQWazuhChannels.ps1
~~~

Each command should display the named file. If Windows says a file cannot be found, do not continue; repeat the transfer for that file.

### 2.5 Verify the Microsoft signature and run the guarded installer

Keep using PowerShell as Administrator on CQ-WIN01. First verify the executable's digital signature:

~~~powershell
Get-AuthenticodeSignature C:\CQ-SOC-Lab\Sysmon64.exe |
  Format-List Status,StatusMessage,SignerCertificate
~~~

Get-AuthenticodeSignature checks the digital signature attached to the program. The Status should be Valid and the signer should identify Microsoft Corporation. If it is not Valid or the signer is not Microsoft, stop. Do not run the executable.

Read the Sysmon licence and accept it only when you understand and agree to its conditions. Then run the CyberQuest helper from its folder:

~~~powershell
Set-Location C:\CQ-SOC-Lab\windows
.\Install-CQSysmon.ps1 -SysmonPath C:\CQ-SOC-Lab\Sysmon64.exe -ConfirmCyberQuestLab -SnapshotVerified -AcceptSysmonEula
~~~

- Set-Location moves PowerShell into the folder containing the helper and the XML configuration. The dot and backslash at the beginning of the next line mean “run the script in this current folder”.
- -SysmonPath tells the helper where Sysmon64.exe is stored.
- -ConfirmCyberQuestLab confirms that this is an approved CyberQuest disposable computer.
- -SnapshotVerified confirms that you took the snapshot first.
- -AcceptSysmonEula confirms that you read and accepted the Sysmon licence.

The helper checks the computer name, domain, Microsoft signature, configuration file and Sysmon configuration schema. It refuses to replace an existing Sysmon installation. It also checks that the Sysmon service and event channel start successfully.

A successful result reports the Sysmon service as Running and shows the event channel Microsoft-Windows-Sysmon/Operational. If you see a refusal, read it and fix the stated prerequisite. Do not remove the host, domain, signature, schema or snapshot checks to force the installation.

### 2.6 Generate harmless process and file events

Create the folder used by the Sysmon configuration:

~~~powershell
New-Item -ItemType Directory -Path C:\CQ-SOC-Lab -Force
~~~

Now create a harmless file using the command interpreter:

~~~powershell
cmd.exe /c "echo CQ-SYSMON-TRAINING-MARKER>C:\CQ-SOC-Lab\marker.txt"
~~~

cmd.exe starts the Windows command interpreter. /c tells it to run the quoted command and then close. echo prints the marker text. The greater-than symbol sends that text into marker.txt.

Check that the file exists:

~~~powershell
Get-Item C:\CQ-SOC-Lab\marker.txt | Select-Object FullName,Length,LastWriteTime
Get-Content C:\CQ-SOC-Lab\marker.txt
~~~

You should see the full path, a file size greater than zero and the marker text.

Now search for the matching Sysmon records:

~~~powershell
Get-WinEvent -FilterHashtable @{LogName='Microsoft-Windows-Sysmon/Operational'; Id=1,11} -MaxEvents 30 |
  Where-Object { $_.Message -match 'CQ-SYSMON-TRAINING-MARKER' } |
  Select-Object TimeCreated,Id,ProviderName,Message
~~~

- Sysmon Event ID 1 records process creation.
- Sysmon Event ID 11 records file creation.
- Where-Object keeps only records whose message contains the marker.
- Select-Object shows the event time, number, provider and readable message.

You should normally find a process event for cmd.exe and a file event for marker.txt. The file event depends on the supplied configuration and whether the file-create filter matched. If the file exists but event ID 11 does not appear, record a collection gap and review the configured XML; do not claim no file was created.

### 2.7 Generate and inspect a harmless Registry event

The Registry is the database Windows uses for settings. This test creates one key under the current training user's account only.

Run:

~~~powershell
New-Item -Path 'HKCU:\Software\CyberQuest\Training' -Force
New-ItemProperty -Path 'HKCU:\Software\CyberQuest\Training' -Name Marker -Value 'CQ-REGISTRY-MARKER' -PropertyType String -Force
Get-ItemProperty -Path 'HKCU:\Software\CyberQuest\Training' -Name Marker
~~~

HKCU means HKEY_CURRENT_USER, the Registry area for the signed-in user. New-Item creates the training key. New-ItemProperty creates a text value named Marker. Get-ItemProperty reads it back.

You should see Marker with the text CQ-REGISTRY-MARKER.

Now search for the Sysmon Registry events:

~~~powershell
Get-WinEvent -FilterHashtable @{LogName='Microsoft-Windows-Sysmon/Operational'; Id=12,13,14} -MaxEvents 30 |
  Where-Object { $_.Message -match 'CyberQuest\\Training' } |
  Select-Object TimeCreated,Id,Message
~~~

Events 12, 13 and 14 record Registry object creation/deletion, value setting and value renaming. You should see one or more events describing the CyberQuest training key or its Marker value. The exact number depends on the actions Windows recorded.

After preserving the event evidence, remove only the training key you created:

~~~powershell
Remove-Item -LiteralPath 'HKCU:\Software\CyberQuest\Training' -Recurse -Force
~~~

This removes the named training key and its contents. Do not change any other Registry path.

### 2.8 Export Sysmon events without clearing the log

Create a private evidence folder, export the Sysmon channel and calculate its fingerprint:

~~~powershell
New-Item -ItemType Directory -Path C:\CQ-Windows-Evidence -Force
wevtutil epl Microsoft-Windows-Sysmon/Operational C:\CQ-Windows-Evidence\Sysmon.evtx /ow:true
Get-Item C:\CQ-Windows-Evidence\Sysmon.evtx | Select-Object FullName,Length
Get-FileHash C:\CQ-Windows-Evidence\Sysmon.evtx -Algorithm SHA256
~~~

The exported file should exist and have a size greater than zero. Record its SHA-256 fingerprint. The command exports a copy; it does not clear the live Sysmon channel.

### Guided practical — compare Windows and Sysmon process records

Run Notepad once and close it:

~~~powershell
Start-Process notepad.exe
~~~

Then compare recent Security event 4688 and Sysmon event 1. Record the time, executable, parent process, user and command line where each field exists. One action may appear in both channels, but the field names and amount of detail can differ.

---

## Lesson 3 — Send Windows events to Wazuh and build a timeline

### 3.1 Check whether the Wazuh agent exists

The Wazuh agent is the Windows program that reads selected event channels and sends records to the Wazuh monitoring system.

On CQ-WIN01, open PowerShell as Administrator and run:

~~~powershell
Get-Service WazuhSvc
Test-Path 'C:\Program Files (x86)\ossec-agent\ossec.conf'
~~~

Get-Service WazuhSvc checks whether the agent service exists and whether it is running. Test-Path checks whether the agent configuration file exists.

Expected result:
- The service should exist. Its Status may be Running or Stopped.
- Test-Path should print True.

If the service cannot be found or Test-Path prints False, the Wazuh agent has not been installed at this path. Stop here and complete the Wazuh Windows-agent installation lesson first. Do not create an empty configuration file.

### 3.2 Copy the CyberQuest Wazuh helper to the Windows VM

The helper is in the CyberQuest repository on Kali. If you already copied the whole labs/soc/windows folder into C:\CQ-SOC-Lab\windows during Lesson 2.4, skip this file transfer and check that the file exists:

~~~powershell
Get-Item C:\CQ-SOC-Lab\windows\Configure-CQWazuhChannels.ps1
~~~

If you have not copied it, transfer that one file from Kali using the private SSH/SFTP method shown in Lesson 2.4. Do not download it from an unrelated website.

### 3.3 Add the Sysmon and PowerShell channels using the guarded helper

Keep PowerShell running as Administrator on CQ-WIN01. Run:

~~~powershell
Set-Location C:\CQ-SOC-Lab\windows
.\Configure-CQWazuhChannels.ps1 -AgentConfigPath 'C:\Program Files (x86)\ossec-agent\ossec.conf' -ConfirmCyberQuestLab -SnapshotVerified
~~~

What the options mean:
- -AgentConfigPath tells the helper which Wazuh agent settings file to update.
- -ConfirmCyberQuestLab confirms this is a CyberQuest lab computer.
- -SnapshotVerified confirms you took the VM snapshot before making the change.

The helper checks the computer name, domain, configuration file and Wazuh service. It reads the XML safely and refuses unsafe input. It adds two channels if they are missing:
- Microsoft-Windows-Sysmon/Operational
- Microsoft-Windows-PowerShell/Operational

It creates a timestamped backup of ossec.conf. It restarts the Wazuh agent only if it actually changed the file.

A successful result lists the channels added, the backup path and WazuhSvc: Running. If it says both channels are already configured, that is also a successful result; it means no duplicate entries were added and no restart was needed.

If the helper refuses to run, read the message and correct the stated prerequisite. Do not edit the XML manually to bypass its validation.

### 3.4 Check the Wazuh agent's status and local log

Run:

~~~powershell
Get-Service WazuhSvc
Select-String -Path 'C:\Program Files (x86)\ossec-agent\ossec.log' -Pattern 'Sysmon/Operational|PowerShell/Operational|Analyzing event log'
~~~

The service should show Running. Select-String looks for the named words in the agent's log file. You should see log lines showing that the event channels are being analysed. Exact wording varies by Wazuh version.

If the service is not running, read the newest agent log entries and inspect the timestamped configuration backup before making any further change. Do not repeatedly restart the agent without understanding the error.

### 3.5 Prove that a new event reaches the Wazuh dashboard

A running agent does not by itself prove that an event was received and indexed by the monitoring server. You must create a fresh marker after the agent configuration is complete.

On CQ-WIN01, run:

~~~powershell
Write-Output "CQ-WAZUH-TRAINING-MARKER"
~~~

Then find the new PowerShell event locally:

~~~powershell
Get-WinEvent -FilterHashtable @{LogName='Microsoft-Windows-PowerShell/Operational'; Id=4104} -MaxEvents 30 |
  Where-Object { $_.Message -match 'CQ-WAZUH-TRAINING-MARKER' } |
  Select-Object TimeCreated,Id,ProviderName,Message
~~~

You should see the marker in event 4104 if PowerShell script-block logging is enabled. If it is missing, do not yet blame Wazuh: first prove that Windows created the event locally.

Now open the Wazuh dashboard using the address configured in your CyberQuest SOC deployment. Do not guess a public address or use a dashboard belonging to another organisation.

In the dashboard:
1. Open the event search or Discover page used in the SOC lab.
2. Set the time range to include the time when you ran the marker command. Start with the last 15 minutes.
3. Search for the exact text CQ-WAZUH-TRAINING-MARKER.
4. Confirm that the result names the Windows agent CQ-WIN01.
5. Open the record and check the event timestamp, channel, provider and event ID.
6. Record whether a Wazuh alert was created. A raw event may be collected even when no alert rule fires.

If the event appears locally but not in the dashboard:
- check that both channels were added to ossec.conf;
- check the WazuhSvc service;
- check the agent log for event-channel or connection errors;
- check that the selected dashboard time range includes the event;
- check that the Wazuh manager and indexer from your earlier SOC setup are running.

Do not suppress detections or disable monitoring to make the exercise appear successful. Do not report ingestion as successful until the marker is visible in the dashboard.

### 3.6 Build a simple event timeline

Use the events you created during this module:
- Security 4624: successful sign-in.
- Security 4688: process creation, if Process Creation auditing was enabled.
- PowerShell 4104: recorded script-block content, if script-block logging was enabled.
- Sysmon 1: process creation.
- Sysmon 11: file creation.
- Sysmon 12, 13 or 14: Registry activity.
- Sysmon 22: DNS query, when the query matches the supplied configuration.
- Wazuh raw event: a record received from the Windows agent.
- Wazuh alert: a record that also matched a Wazuh detection rule.

For each event, write down:
1. the original timestamp and timezone;
2. the computer that created the record;
3. the channel and event ID;
4. the account;
5. the process or activity;
6. the source address or destination, if present;
7. the exported file name and its SHA-256 fingerprint, if you exported it.

Events may be recorded in different time zones or with slightly different timestamps. Compare the host, account, process identifier and event time together. Do not assume two records describe the same action just because their times are close.

### Independent task

Create a short timeline for one harmless practice session containing a sign-in, a PowerShell marker, a process start, one file creation and one Registry change. Show which Windows channel recorded each action and whether the Wazuh dashboard received it.

### Defensive connection

Defenders use event records to understand what happened on a computer. They compare process names with parent processes, account names, file paths, network connections and timestamps. A process name alone is not a verdict that an activity is malicious. A missing record may mean the event source was disabled, the channel was not collected, the agent was disconnected, the search time was wrong or the activity did not produce that event type.

## Evidence and cleanup

EVTX exports, account names, hostnames, command lines and event contents can contain sensitive information. Keep them in a private evidence folder on the disposable VM or in your protected evidence workspace. Do not commit exported logs to GitHub.

When the lesson is complete:
1. stop any temporary test programs you started;
2. preserve the notes and hashes required for the exercise;
3. shut down the disposable Windows VM;
4. use Virtual Machine Manager to restore the snapshot taken before the telemetry changes if you need to return to the clean baseline.

Restoring the snapshot removes changes made after it was created. Keep any evidence you still need before restoring. Never clear the Windows event logs as a cleanup step.