# CyberQuest Windows / Active Directory exercises

Use only the two Windows VMs on the private CyberQuest network. Use fictional practice users and unique passwords. Never join a school, workplace or production domain.

## 1. Build and document the domain
Install Windows Server in the DC VM. Before promotion, verify it has only the CyberQuest isolated NIC. Run Configure-DomainController.ps1 from an elevated PowerShell window. After reboot, record the domain, DNS server, functional level and DC IP.
Evidence: Server Manager / AD DS, Get-ADDomain, Get-DnsServerZone and network configuration showing 10.77.0.10/24 with no default route.

## 2. Create least-privilege directory objects
Run Seed-DemoDirectory.ps1 elevated. Enter a unique temporary password for each fictional account. Verify the OU tree and group memberships.
Questions: Which user belongs to SOC? Which belongs to Helpdesk? Why is svc.backup not a privileged administrator? Which default accounts should not be used for routine work?
Evidence: Get-ADOrganizationalUnit -Filter *, Get-ADUser -Filter * and Get-ADGroupMember output.

## 3. Join the Windows client
Install Windows 11 Pro, Enterprise or Education in the client VM. Windows Home does not support the normal AD domain-join workflow. Set client NIC to DHCP, DNS to 10.77.0.10, verify nslookup cyberquest.test, then run Join-WindowsClient.ps1 elevated.
Evidence: Get-ComputerInfo, whoami /fqdn, whoami /groups and the computer object in the Workstations OU.

## 4. Audit the directory
Run Audit-Directory.ps1 on the DC. Review CSV/JSON outputs: disabled accounts, stale logon dates, PasswordNeverExpires, PasswordNotRequired, unexpected SPNs, AdminCount and unnecessary privileged-group membership.
Do not assume one property proves compromise. Validate owner, last-use context, inheritance and business purpose before reporting a finding.
Evidence: generated CSV/JSON, source command, finding severity and remediation/retest notes.

## 5. Create a baseline Group Policy Object
Using Group Policy Management, create a practice baseline and link only to CyberQuest Workstations OU. Evaluate password/lockout policy, Windows Defender Firewall, Microsoft Defender, PowerShell logging and advanced audit policy. Avoid changing Default Domain Controllers Policy in an introductory exercise.
Evidence: GPMC screenshots, gpresult /h, Get-MpComputerStatus and relevant Windows event records.

## 6. Investigate Windows security events
Generate only benign practice activity using fictional users: normal sign-in, deliberately mistyped password and permitted account/group change. Review Security log events such as 4624, 4625, 4720 and 4728. Record account, logon type, source workstation, timestamp and event record ID.
Evidence: exported EVTX or event XML, UTC timeline, correlation limits and a short incident note.

## 7. Portfolio submission
Include authorized scope, VM topology, build versions, objective, exact read-only commands, timestamps, sanitized evidence, findings, impact, remediation, validation/retest and limitations. Never include passwords, recovery keys, license keys, real identities or private host details.

## Reset and disposal
Shut down both VMs before creating/reverting snapshots. Follow Microsoft's Active Directory backup/recovery guidance. The helper has no VM disk-deletion or external-NIC command. Remove VMs/disks only after confirming their data is no longer needed.
