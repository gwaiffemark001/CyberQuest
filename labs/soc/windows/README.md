# Windows endpoint telemetry deployment

This practical connects the SOC curriculum's Windows event-log lesson to a repeatable Sysmon and Wazuh agent configuration on the disposable CyberQuest Windows guests.

## Scope and prerequisites

Use only CQ-WIN01, CQ-DC01 or CQ-AD-SVC inside cq-lab.test and the private 192.168.77.0/24 lab. Do not run these scripts on a work, school or personal production Windows installation.

Before changing anything:
1. Shut down the target VM and take a hypervisor snapshot.
2. Boot the target and verify hostname, whoami and Get-NetIPConfiguration.
3. Verify that the machine is joined to cq-lab.test.
4. Obtain Sysmon directly from Microsoft Sysinternals using a separate trusted preparation step.
5. Verify the executable's Microsoft Authenticode signature before using it.

The installer does not download software, disable security controls, alter Windows Defender or change domain policy. It requires three explicit confirmations: the CyberQuest lab, the snapshot and acceptance of the Sysmon license.

## Install the scoped Sysmon policy

Open an elevated PowerShell prompt in the repository root:

~~~powershell
Get-AuthenticodeSignature .\Sysmon64.exe | Format-List Status,SignerCertificate
.\labs\soc\windows\Install-CQSysmon.ps1 -SysmonPath .\Sysmon64.exe -ConfirmCyberQuestLab -SnapshotVerified -AcceptSysmonEula
~~~

The helper verifies the host name, domain membership, Microsoft signature and configuration schema compatibility. It refuses to replace an existing Sysmon installation; revert to the clean snapshot if Sysmon was already installed and you need the standard training baseline.

The included XML configuration records:
- process creation (Sysmon Event ID 1), excluding one noisy Windows compatibility process;
- network connections to 192.168.77.0/24 and loopback (Event ID 3);
- file creation under C:\CQ-SOC-Lab\ (Event ID 11);
- registry create/set/delete operations beneath the CyberQuest training registry keys (Events 12–14);
- DNS queries ending in cq-lab.test (Event ID 22).

It deliberately does not enable high-volume image-load or process-access collection. The Sysmon XML schema changes across releases; the helper checks the configuration's schema against Sysmon64.exe -s and stops on a mismatch. Do not remove this check to force installation.

Create the training directory before the file-write exercise:

~~~powershell
New-Item -ItemType Directory -Path C:\CQ-SOC-Lab -Force
~~~

Generate harmless process and file markers:

~~~powershell
cmd.exe /c "echo CQ-SYSMON-TRAINING-MARKER>C:\CQ-SOC-Lab\marker.txt"
Get-WinEvent -FilterHashtable @{LogName='Microsoft-Windows-Sysmon/Operational'; Id=1,11} -MaxEvents 30 |
  Where-Object { $_.Message -match 'CQ-SYSMON-TRAINING-MARKER' } |
  Select-Object TimeCreated,Id,ProviderName,Message
~~~

Expected: a process-creation record for the command and, when file-write filtering is active, a file-create record for C:\CQ-SOC-Lab\marker.txt. Absence of the file event is a configuration/collection gap to troubleshoot, not proof that no file was written.

To test registry capture, create only a disposable training key:

~~~powershell
New-Item -Path 'HKCU:\Software\CyberQuest\Training' -Force
New-ItemProperty -Path 'HKCU:\Software\CyberQuest\Training' -Name Marker -Value 'CQ-REGISTRY-MARKER' -PropertyType String -Force
Get-WinEvent -FilterHashtable @{LogName='Microsoft-Windows-Sysmon/Operational'; Id=12,13,14} -MaxEvents 30 |
  Where-Object { $_.Message -match 'CyberQuest\\Training' } |
  Select-Object TimeCreated,Id,Message
~~~

Remove the one training key after preserving the event evidence:

~~~powershell
Remove-Item -LiteralPath 'HKCU:\Software\CyberQuest\Training' -Recurse -Force
~~~

## Add Sysmon and PowerShell channels to Wazuh

The Wazuh agent does not automatically collect every Windows Event Log channel. The helper adds the two eventchannel sources only when they are not already present, creates a timestamped backup, validates XML with DTD processing disabled, and restarts the agent only when it actually changed the configuration.

~~~powershell
.\labs\soc\windows\Configure-CQWazuhChannels.ps1 -AgentConfigPath 'C:\Program Files (x86)\ossec-agent\ossec.conf' -ConfirmCyberQuestLab -SnapshotVerified
~~~

Check the agent and its log:

~~~powershell
Get-Service WazuhSvc
Select-String -Path 'C:\Program Files (x86)\ossec-agent\ossec.log' -Pattern 'Sysmon/Operational|PowerShell/Operational|Analyzing event log'
~~~

Then create a new harmless marker event and confirm that the raw event is searchable in the Wazuh dashboard. Record the agent name, channel, provider, event ID, timestamp and the corresponding Wazuh rule/alert if one fires. The service being Running does not prove that a particular event was indexed.

## Evidence, interpretation and rollback

Export EVTX from the source channel; do not clear the channel:

~~~powershell
New-Item -ItemType Directory -Path C:\CQ-WIN-Evidence -Force
wevtutil epl Microsoft-Windows-Sysmon/Operational C:\CQ-WIN-Evidence\Sysmon.evtx /ow:true
Get-FileHash C:\CQ-WIN-Evidence\Sysmon.evtx -Algorithm SHA256
~~~

Treat EVTX, usernames, hostnames and event contents as private evidence. Keep exports outside the repository. Do not commit them.

A Sysmon event is an observation, not a verdict. Validate parent process, user, image path, signature, hash, destination, timestamp and surrounding Security/PowerShell/network records. Record which event types were enabled and which were not collected.

For rollback, stop the disposable VM and restore the snapshot taken before installation/configuration. If only the Wazuh XML was changed and you deliberately choose file-level rollback, stop the agent, restore the timestamped ossec.conf.cyberquest backup, start the agent and verify its log. Do not delete event logs as a cleanup step.
