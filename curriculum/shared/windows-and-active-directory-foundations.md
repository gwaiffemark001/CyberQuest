# Windows, PowerShell, identity and Active Directory foundations

**Execution boundary:** PowerShell commands run inside the disposable CyberQuest Windows VM unless clearly labelled as read-only. Domain/account changes are restricted to cq-lab.test and named synthetic objects. Do not run domain-changing commands against an employer, school or production domain.

## Learning outcomes

You will:
1. explain Windows users, SIDs, groups, access tokens, services, processes, registry, NTFS ACLs and Event Logs;
2. use the PowerShell object pipeline rather than treating everything as plain text;
3. inspect local users, groups, services, scheduled tasks and file ACLs;
4. read Windows event channels and identify useful event fields;
5. describe AD DS, OUs, security groups, DNS, LDAP, Kerberos, Group Policy and domain controllers;
6. perform read-only AD discovery against the private CyberQuest domain;
7. correlate a user, SID, group membership, logon event and computer object;
8. distinguish local administrator rights from domain-level privileges.

## Technical model — Windows access control and identity

Windows evaluates access using security identifiers (SIDs), group membership, access tokens and discretionary access control lists (DACLs). A username is a display/logon name; the SID is the security identity used in access checks. A group membership can contribute permissions, but the effective access decision is made against the resource's security descriptor and the caller's token.

PowerShell cmdlets usually return .NET objects, not just strings. The pipeline passes objects to the next cmdlet. That is why Select-Object, Where-Object and Sort-Object can operate on named properties without parsing formatted terminal text.

A Windows service has a service name, executable path, start configuration and logon identity. A process may run as LocalSystem, NetworkService, LocalService or a named account. Service identity and file permissions must be checked together.

### Active Directory building blocks

- **Domain:** an administrative and authentication boundary in AD DS.
- **Domain controller (DC):** hosts directory services and commonly DNS/Kerberos services.
- **Organisational Unit (OU):** a directory container used for delegation and Group Policy scope; it is not itself a security group.
- **Security group:** a principal used to assign permissions and rights.
- **Computer object:** directory identity for a domain-joined machine.
- **LDAP:** protocol used to query and update directory objects.
- **Kerberos:** ticket-based authentication using a Key Distribution Center.
- **DNS SRV records:** help clients locate domain controllers and services.
- **Group Policy:** applies configuration based on site/domain/OU scope and inheritance.

## Lesson 1 — PowerShell objects, users, groups and NTFS ACLs

### Command walkthrough — identify the Windows target and user token

Run these commands inside CQ-WIN01 and record the actual hostname, user SID, groups and timezone before inspecting access control.



### 1.1 Confirm the Windows VM identity

Open PowerShell on CQ-WIN01:

~~~powershell
hostname
whoami
whoami /user
whoami /groups
Get-Date -Format o
Get-TimeZone
~~~

- hostname prints the computer name.
- whoami prints the current logon identity.
- whoami /user shows the user SID.
- whoami /groups shows group SIDs and attributes in the current token.
- Get-Date -Format o prints an ISO 8601 timestamp.
- Get-TimeZone identifies the configured time zone.

Stop if the hostname is not the disposable CyberQuest Windows VM.

### 1.2 Understand the PowerShell object pipeline

~~~powershell
Get-Process |
  Sort-Object CPU -Descending |
  Select-Object -First 5 Name,Id,CPU
~~~

Get-Process returns process objects. Sort-Object orders them by the CPU property. -Descending puts the highest values first. Select-Object -First 5 limits the output and chooses the three displayed properties.

A formatted table is for human viewing; do not pipe Format-Table output into another command expecting the original process objects.

### 1.3 Inspect local users and groups

~~~powershell
Get-LocalUser |
  Select-Object Name,Enabled,LastLogon,SID
Get-LocalGroup
Get-LocalGroupMember -Group "Users"
Get-LocalGroupMember -Group "Administrators"
~~~

These commands inspect the local computer's accounts and group membership. Access to the Administrators group is a high-impact privilege. Record whether the account is local or domain based; do not add a learner to Administrators merely to make a task easier.

For a specific local user:

~~~powershell
Get-LocalUser -Name "cqstudent" | Format-List *
~~~

If the VM is domain joined and the user is a domain account, Get-LocalUser may not return that domain identity. Use AD cmdlets in Lesson 3.

### 1.4 Inspect file ownership and permissions

Create a harmless practice folder:

~~~powershell
New-Item -ItemType Directory -Path C:\CQ-Permissions -Force
Set-Content -Path C:\CQ-Permissions\marker.txt -Value "CyberQuest Windows permissions marker"
Get-Item C:\CQ-Permissions\marker.txt | Select-Object FullName,Length,CreationTime,LastWriteTime
~~~

Inspect the security descriptor:

~~~powershell
Get-Acl C:\CQ-Permissions\marker.txt | Format-List Owner,AccessToString
icacls C:\CQ-Permissions\marker.txt
~~~

Get-Acl retrieves the file's security descriptor. icacls displays the DACL entries using Windows command-line syntax. Explain who has Read, Write, Modify or Full Control and whether access is inherited from the parent directory.

Do not change ACLs on Windows system directories. The practice path is dedicated to the lesson.

### Guided practical

Inspect one local user, one group and one harmless file. Record the SID, enabled state, group membership, file owner and DACL. Explain how the user token is evaluated against the file permissions.

## Lesson 2 — Services, processes, registry and Windows Event Logs

### 2.1 Inspect service identities and executable paths

~~~powershell
Get-Service |
  Where-Object Status -eq "Running" |
  Select-Object -First 10 Name,DisplayName,Status
Get-CimInstance Win32_Service |
  Select-Object Name,StartName,State,StartMode,PathName |
  Sort-Object Name |
  Select-Object -First 20
~~~

Get-Service reports service state. Get-CimInstance queries Win32_Service and returns properties such as StartName (the service logon identity), PathName (binary/arguments), State and StartMode. A service running as LocalSystem has high local privilege; inspect the executable path and its file ACL as well.

For one service:

~~~powershell
Get-CimInstance Win32_Service -Filter "Name='WazuhSvc'" |
  Format-List Name,StartName,State,StartMode,PathName
~~~

Replace WazuhSvc with a service actually installed on the VM. Do not start, stop or reconfigure it during this read-only exercise.

### 2.2 Inspect the registry safely

~~~powershell
Get-ItemProperty "HKLM:\SOFTWARE\Microsoft\Windows NT\CurrentVersion" |
  Select-Object ProductName,DisplayVersion,CurrentBuild,UBR
~~~

The registry is a hierarchical configuration database. HKLM is machine-wide; HKCU is the current user. This command only reads the Windows version values. Do not change registry keys during the introductory exercise.

### 2.3 Discover event channels

~~~powershell
Get-WinEvent -ListLog * |
  Where-Object { $_.LogName -match "Security|System|Application|PowerShell|Sysmon" } |
  Select-Object LogName,IsEnabled,RecordCount
~~~

Get-WinEvent -ListLog * lists event channels. Where-Object filters by channel name. Select-Object displays the channel, enabled state and record count. A channel may exist but be disabled or empty.

### 2.4 Read authentication events

~~~powershell
Get-WinEvent -FilterHashtable @{LogName='Security'; Id=4624,4625} -MaxEvents 20 |
  Select-Object TimeCreated,Id,ProviderName,MachineName,Message
~~~

- 4624 is a successful logon record.
- 4625 is a failed logon record.
- -FilterHashtable restricts the channel and IDs.
- -MaxEvents bounds the result set.

Inspect a single event's XML to identify the underlying event fields:

~~~powershell
$event = Get-WinEvent -FilterHashtable @{LogName='Security'; Id=4624} -MaxEvents 1
$event.ToXml()
~~~

Look for TargetUserName, TargetDomainName, LogonType, IpAddress, WorkstationName and TargetLogonId when present. Not every event has every field. A logon event ID alone does not establish whether the activity was authorised.

### 2.5 Export event evidence without clearing the log

~~~powershell
New-Item -ItemType Directory -Path C:\CQ-Windows-Evidence -Force
wevtutil epl Security C:\CQ-Windows-Evidence\Security.evtx /ow:true
Get-FileHash C:\CQ-Windows-Evidence\Security.evtx -Algorithm SHA256
~~~

wevtutil epl exports the channel to an EVTX file. /ow:true allows the export file to be overwritten if you intentionally repeat the export. It does not clear the source Security channel. Do not use wevtutil cl during evidence acquisition.

### Guided practical

Generate one harmless process event on the disposable VM and inspect the Security/System channels. If process auditing is not enabled, record the missing source; do not silently assume that event 4688 must exist.

## Lesson 3 — AD DS, DNS, LDAP and Kerberos

### 3.1 Confirm domain membership and find a DC

On the domain-joined CQ-WIN01:

~~~powershell
$env:USERDNSDOMAIN
nltest /dsgetdc:$env:USERDNSDOMAIN
ipconfig /all
Resolve-DnsName -Type SRV _ldap._tcp.dc._msdcs.cq-lab.test
~~~

- USERDNSDOMAIN is the current logon domain environment variable.
- nltest /dsgetdc requests discovery of a domain controller.
- ipconfig /all reports interface, DNS and DHCP details.
- Resolve-DnsName queries DNS SRV records for domain-controller discovery.

If the machine is not domain joined, the environment variable may be empty and DC discovery may fail. That is an observed state, not permission to query another domain.

### 3.2 Read AD domain and user information

On CQ-DC01 or a Windows VM with the Active Directory PowerShell module:

~~~powershell
Import-Module ActiveDirectory
Get-ADDomain | Format-List DNSRoot,DistinguishedName,DomainMode,PDCEmulator
Get-ADUser -Identity "leo.morgan" -Properties DisplayName,Enabled,MemberOf,PasswordLastSet |
  Select-Object SamAccountName,DisplayName,Enabled,PasswordLastSet,MemberOf
Get-ADGroupMember -Identity "Domain Users" |
  Select-Object Name,SamAccountName,ObjectClass
~~~

These are read-only directory queries. Get-ADDomain describes the domain. Get-ADUser reads one named synthetic account. Get-ADGroupMember lists membership for the specified group. If the cmdlet is unavailable, install RSAT only on a supported Windows admin VM or use the Linux LDAP lesson.

### 3.3 Inspect computer and OU objects

~~~powershell
Get-ADComputer -Identity "CQ-WIN01" -Properties DNSHostName,Enabled,OperatingSystem,LastLogonDate |
  Format-List Name,DNSHostName,Enabled,OperatingSystem,LastLogonDate
Get-ADOrganizationalUnit -LDAPFilter "(ou=CyberQuest)" |
  Select-Object Name,DistinguishedName
~~~

A computer object is the directory identity of a joined machine. An OU is a container used for delegation and policy scope; it is not itself a group that grants access.

### 3.4 Inspect the Kerberos ticket cache

~~~powershell
klist
klist tgt
~~~

klist displays cached Kerberos tickets and the ticket-granting ticket information. The output may contain principal names, service names and validity times. Treat it as sensitive identity evidence and redact it before sharing.

### 3.5 Understand Group Policy

~~~powershell
gpresult /r
gpresult /scope computer /r
~~~

gpresult reports applied Group Policy results. /scope computer limits the view to computer policy. Policies can be affected by OU location, inheritance, security filtering and WMI filters. Do not assume that a GPO linked to an OU applies to every object.

### Independent task

On the private cq-lab.test domain, draw the relationship between leo.morgan, a security group, the CyberQuest OU, CQ-WIN01, CQ-DC01, DNS SRV lookup and a Kerberos service ticket. Record which computer issued each query and which identity was used.

### Defensive connection

The SOC analyst correlates Windows logon events, Kerberos ticket activity, directory changes, group membership, process creation and endpoint network telemetry. The penetration tester validates whether effective permissions create an attack path, then confirms the relevant logs and remediation.

### Evidence and cleanup

Record VM name, domain (if configured), current user, SID, command output, channel and timezone. Export only the required EVTX records. Use only the private domain created for CyberQuest. Do not store passwords, tickets or private user records in Git.
