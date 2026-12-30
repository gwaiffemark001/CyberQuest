# Windows and Active Directory foundations

This module teaches you how to inspect a Windows computer, understand its users and permissions, read Windows activity records, and recognise the basic parts of a Windows domain.

You do not need to know the commands before starting. Follow the steps in order. Each lesson tells you which computer to open, what to type, what to look for and what the result means.

## Where to do the practical work

Use only the disposable CyberQuest Windows virtual machines.

The names shown in Virtual Machine Manager are not always the same as the computer name shown inside Windows:

| Name in Virtual Machine Manager | Computer name inside Windows | Purpose |
|---|---|---|
| cq-ad-client | CQ-WIN01 | Windows computer that joins the domain |
| cq-ad-dc | CQ-DC01 | Windows Server that manages the training domain |
| cq-ad-svc | CQ-AD-SVC | Separate Windows service computer used in later lessons |

The training domain is cq-lab.test. The domain controller uses the private address 192.168.77.30. The Windows client normally uses 192.168.77.40. The service computer normally uses 192.168.77.41.

To open a VM, open Virtual Machine Manager on the Kali host, double-click the named CyberQuest VM and select its console. Sign in to Windows and open PowerShell from the Start menu. These commands run inside the Windows guest, not in the Kali terminal, unless a step specifically says “On Kali”.

Do not run these commands against a work, school or personal Windows computer or a real company domain.

## Short forms you may see in this module

You do not need to know these before you begin. Use this table when a short form appears in the instructions. The [CyberQuest beginner dictionary](../../docs/BEGINNER_GLOSSARY.md) explains more terms.


| Short form | Full name and simple meaning |
|---|---|
| AD | Active Directory — Microsoft's system for managing users, computers and access in a Windows domain. |
| AD DS | Active Directory Domain Services — the Windows Server role that runs the domain directory. |
| CIM | Common Information Model — a standard way for programs to ask Windows for information about system components. |
| DACL | Discretionary Access Control List — the part of a file's permission record that lists who is allowed or denied access. |
| DNS | Domain Name System — the service that finds the network address associated with a computer name. |
| GPO | Group Policy Object — a collection of Windows settings that can be applied to users or computers. |
| HKLM | HKEY_LOCAL_MACHINE — the Registry area containing settings that apply to the whole computer. |
| LDAP | Lightweight Directory Access Protocol — a way for programs to read and manage directory information. |
| NTFS | New Technology File System — the Windows file system that stores file and folder permissions. |
| OU | Organizational Unit — a folder-like container used to organise objects in a Windows domain. |
| SID | Security Identifier — the unique security number Windows uses to identify a user or group. |
| TGT | Ticket-Granting Ticket — a Kerberos ticket used to request tickets for other services after sign-in. |
| VM | Virtual Machine — a computer created in software that runs inside another computer. |

## Learning outcomes

By the end, you should be able to identify the Windows computer and signed-in user, inspect local accounts and file permissions, read service and event information, recognise a domain controller, inspect a fictional domain user and computer, and explain what DNS, LDAP, Kerberos and Group Policy do.

---

## Technical model — how Windows identifies people and grants access

Windows does not decide access from a display name alone. It identifies an account with a Security Identifier (SID), places that identity and its group memberships into a sign-in token, and checks the token against the permissions on a file, folder or service. An Access Control List (ACL) contains the rules that allow or deny access. A service also has its own run-as identity, which can be more powerful than an ordinary user.

A Windows domain extends this model across many computers. Active Directory Domain Services (AD DS) stores users, groups and computer objects. A domain controller handles domain sign-in and directory requests. Domain Name System (DNS) helps clients locate domain services, Lightweight Directory Access Protocol (LDAP) is used to query directory information, Kerberos uses tickets for authentication, and Group Policy applies approved settings to users and computers. The lessons inspect these relationships without changing real accounts or domain policy.

## Command walkthrough — PowerShell on the disposable Windows client

Run the numbered command examples in Lessons 1–3 inside the `CQ-WIN01` console, using the account named in each step. Open PowerShell inside that Windows virtual machine; do not paste these commands into Kali. Type one command at a time and compare your result with the example immediately below it. Computer names, account names, services and event records can differ between snapshots. Stop if the console hostname is not `CQ-WIN01` or the domain is not `cq-lab.test`.

## Lesson 1 — Identify Windows, users, groups and file permissions

### 1.1 Open PowerShell on the correct Windows computer

Open the CQ-WIN01 console in Virtual Machine Manager. Inside that Windows desktop:

1. Select Start.
2. Type PowerShell.
3. Select Windows PowerShell.
4. Wait for the command window to open.

Type this first command and press Enter:

~~~powershell
hostname
~~~

You should see:

~~~text
CQ-WIN01
~~~

hostname prints the computer's name. If you see another name, stop and check which VM console you opened.

Now type these commands one at a time:

~~~powershell
whoami
whoami /user
whoami /groups
Get-Date -Format o
Get-TimeZone
~~~

What they mean:
- whoami prints the account you are signed in with. It may look like cq-lab\maya.chen. The actual name depends on the lab account you used.
- whoami /user prints the account's Security Identifier (SID). It is a long value beginning with S-1-5. You do not need to memorise it; record it because it identifies the account.
- whoami /groups lists groups included in your sign-in. A group is a collection of accounts. Windows uses group membership when deciding what you can access.
- Get-Date -Format o prints the date and time in a standard format that includes timezone information.
- Get-TimeZone displays the timezone configured on this Windows computer.

You should see your account name, one long SID, a list of groups, the current date and the timezone. Names and numbers differ between computers; this is normal.

Write down the computer name, account name and timezone. These details help you understand later event records.

### 1.2 See running programs using the PowerShell pipeline

A process is a program that is currently running. Type:

~~~powershell
Get-Process |
  Sort-Object CPU -Descending |
  Select-Object -First 5 Name,Id,CPU
~~~

Read the command from left to right:
- Get-Process asks Windows for a list of running programs.
- The | symbol is called a pipe. It passes the result from one command to the next.
- Sort-Object CPU arranges the programs by the CPU property. CPU means Central Processing Unit; here the value is the amount of processor time used by that process.
- -Descending means highest values first.
- Select-Object chooses which information to show.
- -First 5 means show no more than five rows.
- Name, Id and CPU are the three columns. Id is the process number assigned by Windows.

You should see a small table with the columns Name, Id and CPU. The program names and numbers will differ. Processes start and stop all the time.

A PowerShell command often returns an object: a structured result with named fields. The pipe passes those objects to the next command. That is why later commands can sort by CPU or filter by Status without turning the information into plain text first.

A displayed table is for people to read. Do not pipe a Format-Table result into a command that expects the original objects.

### 1.3 Inspect local users and groups

A local user account exists on this one Windows computer. A domain user account is managed centrally by the Windows domain controller. This lesson looks only at local accounts.

Run:

~~~powershell
Get-LocalUser |
  Select-Object Name,Enabled,LastLogon,SID
~~~

- Get-LocalUser lists accounts stored on this Windows computer.
- Select-Object chooses four columns.
- Name is the account name.
- Enabled says whether the account is allowed to sign in.
- LastLogon shows the last recorded sign-in time, if Windows has one.
- SID is the account's unique Security Identifier.

You should see a table with one row for each local account. Windows creates some built-in accounts, so your list may contain names you did not create. True means enabled; False means disabled.

Now list local groups and two important membership lists:

~~~powershell
Get-LocalGroup
Get-LocalGroupMember -Group "Users"
Get-LocalGroupMember -Group "Administrators"
~~~

- Get-LocalGroup lists groups stored on this computer.
- Get-LocalGroupMember -Group "Users" lists accounts in the ordinary Users group.
- Get-LocalGroupMember -Group "Administrators" lists accounts with administrator rights on this computer.

The result should contain account names and may include a PrincipalSource column such as Local or ActiveDirectory. If an account appears in Administrators, it has powerful rights on this computer. Do not add an account to Administrators for this lesson.

To inspect one account, copy a name exactly as it appeared in the first table, then run:

~~~powershell
$accountName = Read-Host "Type one local account name from the table above"
Get-LocalUser -Name $accountName | Format-List Name,Enabled,LastLogon,SID
~~~

Read-Host asks you to type a value. PowerShell stores what you type in a variable called $accountName. Get-LocalUser looks up that account. Format-List shows each selected value on a separate line.

If PowerShell says the name was not found, compare the spelling with the first table. A domain account may not appear because Get-LocalUser lists local accounts only.

### 1.4 Create a harmless file and inspect its permissions

A permission controls who can read, change or run a file. You will create one harmless text file in a folder used only for this exercise.

Run these commands in PowerShell on CQ-WIN01:

~~~powershell
New-Item -ItemType Directory -Path C:\CQ-Permissions -Force
Set-Content -Path C:\CQ-Permissions\marker.txt -Value "CyberQuest Windows permissions marker"
Get-Item C:\CQ-Permissions\marker.txt | Select-Object FullName,Length,CreationTime,LastWriteTime
~~~

What each part means:
- New-Item creates something new.
- -ItemType Directory says that the new item is a folder.
- -Path gives the folder's location.
- -Force allows the command to reuse the folder if it already exists.
- Set-Content creates marker.txt and writes the sample sentence into it. It replaces the contents of that named practice file if it already exists.
- Get-Item reads information about the file.
- Select-Object chooses the full path, file size and timestamps to show.

You should see a path ending in C:\CQ-Permissions\marker.txt and a Length greater than zero.

Now inspect the file owner and permissions:

~~~powershell
Get-Acl C:\CQ-Permissions\marker.txt | Format-List Owner,AccessToString
icacls C:\CQ-Permissions\marker.txt
~~~

- Get-Acl reads the file's permission record.
- Format-List displays the owner and access entries.
- icacls is a Windows command that shows permissions in another format.
- The pipe symbol passes the permission information from Get-Acl to Format-List.

Look for names such as SYSTEM, Administrators and Users. Permission entries may say Read, Write, Modify or Full Control. In the icacls output:
- (F) means Full Control.
- (M) means Modify.
- (RX) means Read and Execute.
- (R) means Read.

The list may differ because Windows can inherit permissions from the parent folder. Record who owns the file and which group can read or change it. Do not change permissions on Windows system folders.

When you have finished and no longer need the example, remove only the folder created for this exercise:

~~~powershell
Remove-Item -LiteralPath C:\CQ-Permissions -Recurse
~~~

Remove-Item deletes the named folder. -LiteralPath tells PowerShell to use the exact path. -Recurse includes the marker file inside it. Run this only if C:\CQ-Permissions is the practice folder you created for this lesson.

---

## Lesson 2 — Services, Registry and Windows Event Logs

### 2.1 See which services are running

A service is a program that works in the background. It may provide networking, updates, time synchronisation or another Windows function.

Run:

~~~powershell
Get-Service |
  Where-Object Status -eq "Running" |
  Select-Object -First 10 Name,DisplayName,Status
~~~

- Get-Service lists services.
- Where-Object keeps only services whose Status field equals Running.
- -eq means “equals”.
- Select-Object -First 10 shows no more than ten rows.
- Name, DisplayName and Status are the columns to show.

You should see up to ten services with the status Running. The names depend on the Windows version and installed software.

Now find out which account each service uses:

~~~powershell
Get-CimInstance Win32_Service |
  Select-Object Name,StartName,State,StartMode,PathName |
  Sort-Object Name |
  Select-Object -First 20
~~~

CIM means Common Information Model. Get-CimInstance asks Windows for structured information. Win32_Service is the information class describing Windows services.

- StartName is the account used to run the service.
- State says whether it is running.
- StartMode says how it starts.
- PathName shows the program path and any arguments.

You should see a table of up to twenty services. Some may run as LocalSystem, LocalService, NetworkService or a named account. LocalSystem has extensive rights on that computer. A service running as LocalSystem deserves careful review, but that fact alone does not prove it is vulnerable.

Inspect the Windows Time service:

~~~powershell
Get-CimInstance Win32_Service -Filter "Name='W32Time'" |
  Format-List Name,StartName,State,StartMode,PathName
~~~

W32Time keeps Windows time synchronised. You should see its name and details. The state may differ. Do not start, stop or reconfigure services in this lesson.

### 2.2 Read Windows version details from the Registry

The Registry is a database where Windows and applications store settings. HKLM means HKEY_LOCAL_MACHINE. It contains settings that apply to the whole computer. You will only read it.

Run:

~~~powershell
Get-ItemProperty "HKLM:\SOFTWARE\Microsoft\Windows NT\CurrentVersion" |
  Select-Object ProductName,DisplayVersion,CurrentBuild,UBR
~~~

Get-ItemProperty reads settings from the Registry location. Select-Object displays:
- ProductName: the Windows edition.
- DisplayVersion: the Windows release label.
- CurrentBuild: the operating-system build number.
- UBR: the update build revision.

You should see the edition and build details. They depend on the Windows installation. Do not change Registry values in this lesson.

### 2.3 Find which Windows event logs are available

Windows Event Logs are records of things that happened on the computer. A channel is a named collection of records.

Run:

~~~powershell
Get-WinEvent -ListLog * |
  Where-Object { $_.LogName -match "Security|System|Application|PowerShell|Sysmon" } |
  Select-Object LogName,IsEnabled,RecordCount
~~~

- Get-WinEvent -ListLog * asks Windows for its available event channels. The * means all channels.
- Where-Object keeps names containing one of the words in the search pattern.
- $_ means “the current item being checked”.
- -match checks whether the name matches the pattern.
- IsEnabled says whether the channel is enabled.
- RecordCount is the number of records currently stored.

You should see some or all of Security, System, Application, PowerShell and possibly Sysmon. Sysmon may not be installed. If a channel is missing or disabled, record that fact. Do not assume an event exists simply because you expected it.

### 2.4 Read recent sign-in records

Windows uses:
- Event ID 4624 for a successful sign-in.
- Event ID 4625 for a failed sign-in.

Open PowerShell as Administrator inside the disposable CQ-WIN01 VM. To do that, open Start, type PowerShell, right-click Windows PowerShell and select Run as administrator. The window title should contain Administrator.

Run:

~~~powershell
Get-WinEvent -FilterHashtable @{LogName='Security'; Id=4624,4625} -MaxEvents 20 |
  Select-Object TimeCreated,Id,ProviderName,MachineName,Message
~~~

- Get-WinEvent reads event records.
- -FilterHashtable supplies the log name and event IDs to look for.
- -MaxEvents 20 limits the result to the newest twenty matching records.
- TimeCreated is when the event was recorded.
- Id is the event number.
- ProviderName identifies the program that wrote it.
- Message contains a readable description.

You should see records with ID 4624, 4625 or both. The account and time will depend on activity on the VM. If PowerShell says access is denied, confirm that it is running as Administrator inside CQ-WIN01. If there are no matching records, record that no recent event was returned; do not create repeated failed logins just to fill the log.

To inspect the detailed fields from the newest successful sign-in, run:

~~~powershell
$event = Get-WinEvent -FilterHashtable @{LogName='Security'; Id=4624} -MaxEvents 1
$event.ToXml()
~~~

The first command stores the event in a variable named $event. The second displays the event's underlying XML data. Look for fields such as TargetUserName, TargetDomainName, LogonType, IpAddress, WorkstationName and TargetLogonId. Some fields may be empty or absent.

An event ID alone does not prove an incident. Check the account, computer, time, sign-in type and surrounding activity before deciding what happened.

### 2.5 Create one harmless process event

A process is a running program. Start Notepad once:

~~~powershell
Start-Process notepad.exe
~~~

Notepad should open. Leave it open briefly, then close it using the X button.

Now look for Security event ID 4688, which records process creation when that audit setting is enabled:

~~~powershell
Get-WinEvent -FilterHashtable @{LogName='Security'; Id=4688} -MaxEvents 10 |
  Select-Object TimeCreated,Id,MachineName,Message
~~~

If process-creation auditing is enabled, you may see a record describing notepad.exe. If nothing appears, record that the event source is unavailable or has no matching record. Do not change audit settings in this foundation lesson.

If the Sysmon channel exists and is enabled, check for Sysmon event ID 1:

~~~powershell
Get-WinEvent -FilterHashtable @{LogName='Microsoft-Windows-Sysmon/Operational'; Id=1} -MaxEvents 10 |
  Select-Object TimeCreated,Id,MachineName,Message
~~~

Sysmon event ID 1 records process creation. If PowerShell says that the channel does not exist, return to Lesson 2.3 and record that Sysmon is not installed on this VM. That is a missing data source, not proof that Notepad did not run.

### 2.6 Export a copy of the Security log

Keep PowerShell running as Administrator inside CQ-WIN01. Create a folder, export a copy of the Security log and calculate its SHA-256 fingerprint:

~~~powershell
New-Item -ItemType Directory -Path C:\CQ-Windows-Evidence -Force
wevtutil epl Security C:\CQ-Windows-Evidence\Security.evtx /ow:true
Get-Item C:\CQ-Windows-Evidence\Security.evtx | Select-Object FullName,Length,LastWriteTime
Get-FileHash C:\CQ-Windows-Evidence\Security.evtx -Algorithm SHA256
~~~

- New-Item creates the evidence folder. -Force allows reuse of that folder.
- wevtutil is a Windows tool for working with event logs.
- epl means “export log”. Security names the log channel.
- /ow:true allows a previous file with the same name to be replaced if you deliberately run the command again.
- Get-Item shows the file path, size and last-change time.
- Get-FileHash reads the file and calculates a digital fingerprint.
- SHA256 is the name of the fingerprint algorithm.

You should see C:\CQ-Windows-Evidence\Security.evtx with a Length greater than zero. Get-FileHash should print a long hexadecimal value and the algorithm SHA256. Record the value in your notes.

This exports a copy. It does not clear the original Security log. Never use the Event Viewer Clear Log action or the command wevtutil cl during evidence collection.

### Guided practical

Write down the time you opened Notepad, whether Security event 4688 appeared, whether Sysmon event ID 1 appeared, the available log channel names and the SHA-256 fingerprint of the exported EVTX file. EVTX is the Windows Event Log file format. Explain the difference between “no event was found” and “the activity did not happen”.

---

## Lesson 3 — AD DS, DNS, LDAP, Kerberos and Group Policy

This lesson uses the private cq-lab.test domain. The domain controller is the Windows Server computer CQ-DC01. The joined Windows client is CQ-WIN01.

- Run the first discovery commands inside CQ-WIN01.
- Run the directory-reading commands inside CQ-DC01.
- Do not run these commands against a work, school or public domain.

### 3.1 Check whether CQ-WIN01 has joined the training domain

Open PowerShell inside the CQ-WIN01 virtual machine and run:

~~~powershell
hostname
whoami
$env:USERDNSDOMAIN
nltest /dsgetdc:cq-lab.test
ipconfig /all
Resolve-DnsName -Type SRV _ldap._tcp.dc._msdcs.cq-lab.test
~~~

What each command does:
- hostname prints the computer name. It should be CQ-WIN01.
- whoami prints the account currently signed in.
- $env:USERDNSDOMAIN displays the domain name associated with your sign-in.
- nltest /dsgetdc:cq-lab.test asks Windows to locate the domain controller for the training domain.
- ipconfig /all displays the network card, IP address and DNS server.
- Resolve-DnsName asks DNS for a service record used to locate domain controllers.
- SRV means service record; it tells a computer where a named service can be found.

Expected observations:
- $env:USERDNSDOMAIN should show CQ-LAB.TEST or cq-lab.test.
- nltest should show a domain controller with a name such as \\CQ-DC01.
- ipconfig /all should show the private lab address and DNS server 192.168.77.30.
- The DNS lookup should return a target such as CQ-DC01.cq-lab.test.

If the domain value is blank, the controller lookup fails or DNS points to your home router, stop. Check that CQ-WIN01 has joined cq-lab.test and that its DNS server is the CyberQuest domain controller. Do not add a public DNS server or another network card.

### 3.2 Read the domain and fictional user accounts

Open the CQ-DC01 console and sign in using the lab administrator account created during domain setup. Open PowerShell as Administrator.

Load the Active Directory commands:

~~~powershell
Import-Module ActiveDirectory
~~~

If PowerShell says that the module cannot be found, check that you are on CQ-DC01, not CQ-WIN01. The domain controller should have the Active Directory management tools. Do not download tools from an unknown website.

Read the domain and forest information:

~~~powershell
Get-ADDomain | Format-List DNSRoot,DistinguishedName,DomainMode,PDCEmulator
Get-ADForest | Format-List Name,RootDomain,ForestMode
~~~

Get-ADDomain displays settings for the domain. Get-ADForest displays settings for the forest, which is the larger directory structure containing one or more domains. DNSRoot and RootDomain should say cq-lab.test. PDCEmulator should name the domain controller holding that domain role.

The CyberQuest directory setup creates fictional training accounts. Look up leo.morgan:

~~~powershell
Get-ADUser -Identity "leo.morgan" -Properties DisplayName,Enabled,MemberOf,PasswordLastSet |
  Select-Object SamAccountName,DisplayName,Enabled,PasswordLastSet,MemberOf
~~~

- Get-ADUser looks up one domain user.
- -Identity gives the account's sign-in name.
- -Properties asks Active Directory to return additional fields.
- Select-Object chooses the columns to display.
- SamAccountName is the account name used for many Windows sign-ins.
- MemberOf lists groups the account belongs to.
- PasswordLastSet shows when the password was last changed.

You should see the account name leo.morgan, a display name, an Enabled value, a password-change time and any groups. If the account is not found, check whether the CyberQuest directory seed script has been run on CQ-DC01. Do not substitute a real account.

Now list the members of the standard Domain Users group:

~~~powershell
Get-ADGroupMember -Identity "Domain Users" |
  Select-Object Name,SamAccountName,ObjectClass
~~~

You should see the fictional domain users. ObjectClass identifies the kind of directory object, such as user or group.

### 3.3 Inspect the Windows client computer object and CyberQuest OU

Still on CQ-DC01, run:

~~~powershell
Get-ADComputer -Identity "CQ-WIN01" -Properties DNSHostName,Enabled,OperatingSystem,LastLogonDate |
  Format-List Name,DNSHostName,Enabled,OperatingSystem,LastLogonDate

Get-ADOrganizationalUnit -LDAPFilter "(ou=CyberQuest)" |
  Select-Object Name,DistinguishedName
~~~

Get-ADComputer reads the directory object for the joined Windows client. Name should be CQ-WIN01, DNSHostName should normally be CQ-WIN01.cq-lab.test and Enabled should be True.

Get-ADOrganizationalUnit finds the OU named CyberQuest. OU means Organizational Unit. It is a folder-like container used to organise directory objects and apply Group Policy. It is not a security group and being in an OU does not automatically grant permissions.

If CQ-WIN01 is not found, check that the client joined the domain. If the OU is missing, check whether the CyberQuest directory setup and seed scripts have been run.

### 3.4 Inspect the Kerberos ticket cache

Return to CQ-WIN01 and sign in as the same fictional domain user. Open PowerShell and run:

~~~powershell
klist
klist tgt
~~~

Kerberos is the sign-in system Windows commonly uses inside a domain. It uses temporary tickets as proof that you have authenticated.
- klist lists tickets currently held by your sign-in session.
- tgt means Ticket-Granting Ticket. It is used to request tickets for other services.

You may see a ticket for the domain and tickets for services that you have accessed. The output shows start and expiry times. If no ticket appears, the current session may not have obtained one. Sign in to the domain normally and repeat the read-only check. Do not export, copy or share ticket contents.

### 3.5 See which Group Policy settings are applied

Still on CQ-WIN01, run:

~~~powershell
gpresult /r
gpresult /scope computer /r
~~~

gpresult reports Group Policy settings that Windows applied.
- /r asks for a summary report.
- /scope computer limits the second report to settings applied to the computer instead of the user.

Look for the section named Applied Group Policy Objects. It may list policy names or say that none were applied. Your result depends on which policies are configured in the lab.

A policy linked to an OU does not always apply to every object in that OU. Inheritance and security filtering affect the final result.

### Independent task

Draw the relationship between leo.morgan, one security group, the CyberQuest OU, CQ-WIN01, CQ-DC01, the DNS service lookup and a Kerberos service ticket. Beside each item, write which computer you used and which command showed it.

### Defensive connection

A defender can compare sign-in records, Kerberos ticket activity, directory changes, group membership, process creation and network records. A penetration tester checks whether permissions combine into an unintended access path, then helps verify that the issue was fixed and the relevant records are visible.

## Evidence and cleanup

The Security log export at `C:\CQ-Windows-Evidence\Security.evtx` is a copy of the Windows event log. Keep it only in your protected practice evidence area, and retain its SHA-256 value with your notes. Do not clear the original Security or System event channels.

After you have saved any evidence required by the lesson, inspect the two dedicated practice folders:

~~~powershell
Get-ChildItem -LiteralPath C:\CQ-Permissions -Force
Get-ChildItem -LiteralPath C:\CQ-Windows-Evidence -Force
~~~

If those folders contain only the CyberQuest files you created, remove the temporary marker folder and (only after the evidence export is no longer needed) its export folder:

~~~powershell
Remove-Item -LiteralPath C:\CQ-Permissions -Recurse
Remove-Item -LiteralPath C:\CQ-Windows-Evidence -Recurse
~~~

`-LiteralPath` selects the exact folder name, and `-Recurse` includes the files inside it. Never change either path to a general system folder. If you need the exported EVTX file for the next SOC exercise, keep it and skip the second removal command. Restore the VM snapshot only after retaining the evidence you need. Never clear event logs as a cleanup method.
