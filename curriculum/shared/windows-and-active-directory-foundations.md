# Windows, PowerShell, identity and Active Directory foundations

**Execution boundary:** PowerShell commands run inside your disposable Windows lab VM unless clearly labelled as read-only on a personal Windows machine. Do not run domain-changing commands against an employer, school or production domain.

## Learning outcomes

Explain Windows users, SIDs, groups, access tokens, services, processes, registry, NTFS ACLs and Event Logs. Use the PowerShell object pipeline. Describe AD DS, DNS, LDAP, Kerberos, Group Policy, domain controllers and trust boundaries.

## Technical model

Windows evaluates access using security identifiers (SIDs), group membership, access tokens and discretionary access control lists. A user-facing username is not the underlying security identity. Service accounts and scheduled tasks have their own logon contexts and permissions.

PowerShell commands produce .NET objects, not just text. The pipeline passes objects to the next cmdlet, allowing fields to be selected, filtered and sorted without reparsing formatted console output. Event Logs are structured records with providers, channels, IDs, timestamps and data fields.

Active Directory Domain Services stores directory objects such as users, groups, computers and service accounts. DNS helps clients find domain services. LDAP provides directory query/update operations. Kerberos provides ticket-based authentication through a Key Distribution Center (KDC). Group Policy distributes configuration to users and computers in an OU/domain scope.

## Lesson 1 — PowerShell objects and Windows security context


### Command walkthrough

Run the following examples only in the named Windows VM, Linux target VM or Kali hypervisor context. Confirm the hostname/domain or VM identity first. Interpret the output in the context of your actual build; do not assume a successful query proves a security condition without validating permissions and configuration.

### PowerShell commands — Windows target VM

```powershell
whoami
whoami /all
Get-ComputerInfo | Select-Object WindowsProductName, WindowsVersion, OsBuildNumber
Get-Process | Sort-Object CPU -Descending | Select-Object -First 10 Name, Id, CPU
Get-Service | Where-Object Status -eq 'Running' | Select-Object -First 10 Name, Status
```

- `whoami /all` displays user, group and privilege information for the current token.
- `Select-Object` chooses properties.
- `Sort-Object` orders objects.
- `Where-Object` filters objects by a condition.
- `-First 10` limits the number of displayed objects.

Expected values depend on Windows version, VM role and current user. Do not assume the VM has domain membership from the hostname alone.

### Guided practical

Inspect your lab account's SID, local groups and running services. Identify the account under which a selected service runs. Do not stop or reconfigure the service in this first exercise.

## Lesson 2 — Event Logs and PowerShell event retrieval

### PowerShell commands — Windows target VM

```powershell
Get-WinEvent -ListLog Security
Get-WinEvent -LogName System -MaxEvents 20 |
  Select-Object TimeCreated, Id, ProviderName, LevelDisplayName
```

- `Get-WinEvent` reads event records.
- `-LogName` selects an event channel.
- `-MaxEvents 20` bounds the returned records.
- `Select-Object` chooses fields for display.

Access to the Security log may require administrator rights or event-log-reader membership. If access is denied, record the error and use the designated admin account only in the lab. Never broadly grant log-reading privileges on production systems to make an exercise pass.

## Lesson 3 — AD DS, DNS, LDAP and Kerberos

A domain controller hosts directory and authentication services. A domain joined workstation uses DNS SRV records to locate domain controllers and Kerberos services. LDAP queries directory objects; Kerberos tickets prove authentication to a service under defined conditions. Group Policy applies configuration according to site/domain/OU and inheritance rules.

### Read-only domain discovery — Windows lab VM

```powershell
$env:USERDNSDOMAIN
nltest /dsgetdc:$env:USERDNSDOMAIN
whoami /groups
ipconfig /all
```

If the VM is not domain joined, the first two values may be empty or return an error. That is an observed state, not a reason to target another domain.

### Independent task

On your isolated domain, draw the relationship between a user, a security group, an OU, a workstation, a domain controller, DNS and a Kerberos service ticket. Label which system creates and validates each part.

### Defensive connection

The SOC analyst correlates Windows logon events, Kerberos ticket activity, directory changes, group membership, process creation and endpoint network telemetry. The penetration tester validates whether effective permissions create a realistic attack path, then confirms the defensive logs and remediation.

### Evidence and cleanup

Record the VM name, domain (if configured), current user, command output and timezone. Use only the private domain created for CyberQuest.
