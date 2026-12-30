#requires -Modules ActiveDirectory
[CmdletBinding()]
param(
    [string]$OutputDirectory = (Join-Path $HOME "Desktop\CyberQuest-AD-Audit")
)
$ErrorActionPreference = "Stop"
Import-Module ActiveDirectory
New-Item -ItemType Directory -Path $OutputDirectory -Force | Out-Null
$domain = Get-ADDomain

Get-ADUser -Filter * -Properties Enabled,LastLogonDate,PasswordNeverExpires,PasswordNotRequired,AdminCount,ServicePrincipalName,whenCreated |
    Select-Object SamAccountName,Enabled,LastLogonDate,PasswordNeverExpires,PasswordNotRequired,AdminCount,ServicePrincipalName,whenCreated |
    Export-Csv -NoTypeInformation -Encoding UTF8 -Path (Join-Path $OutputDirectory "users.csv")
Get-ADGroup -Filter * -Properties GroupScope,GroupCategory |
    Select-Object Name,SamAccountName,GroupScope,GroupCategory |
    Export-Csv -NoTypeInformation -Encoding UTF8 -Path (Join-Path $OutputDirectory "groups.csv")
Get-ADComputer -Filter * -Properties Enabled,OperatingSystem,LastLogonDate |
    Select-Object Name,Enabled,OperatingSystem,LastLogonDate |
    Export-Csv -NoTypeInformation -Encoding UTF8 -Path (Join-Path $OutputDirectory "computers.csv")

$privilegedGroups = @("Domain Admins", "Enterprise Admins", "Schema Admins")
$privileged = foreach ($groupName in $privilegedGroups) {
    Get-ADGroupMember -Identity $groupName -Recursive |
        Select-Object @{Name="Group";Expression={$groupName}},Name,SamAccountName,ObjectClass
}
$privileged | Export-Csv -NoTypeInformation -Encoding UTF8 -Path (Join-Path $OutputDirectory "privileged-members.csv")
Get-ADDefaultDomainPasswordPolicy |
    Select-Object ComplexityEnabled,MinPasswordLength,MaxPasswordAge,MinPasswordAge,LockoutDuration,LockoutThreshold,LockoutObservationWindow |
    ConvertTo-Json -Depth 3 |
    Set-Content -Encoding UTF8 -Path (Join-Path $OutputDirectory "password-policy.json")
@"
CyberQuest Active Directory inventory
Domain: $($domain.DNSRoot)
Generated: $(Get-Date -Format o)
Read-only audit: no AD objects, group memberships or policies were changed.
Validate each observation with the directory owner before reporting a finding.
"@ | Set-Content -Encoding UTF8 -Path (Join-Path $OutputDirectory "README.txt")
Write-Host "Read-only directory audit saved to $OutputDirectory"
