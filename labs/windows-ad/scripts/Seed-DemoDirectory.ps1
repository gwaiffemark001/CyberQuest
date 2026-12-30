#requires -RunAsAdministrator
[CmdletBinding()]
param()
$ErrorActionPreference = "Stop"
Import-Module ActiveDirectory
$domain = Get-ADDomain
$baseDn = $domain.DistinguishedName

function Ensure-OrganizationalUnit {
    param([string]$Name, [string]$Path)
    $identity = "OU=$Name,$Path"
    try { Get-ADOrganizationalUnit -Identity $identity -ErrorAction Stop | Out-Null }
    catch { New-ADOrganizationalUnit -Name $Name -Path $Path -ProtectedFromAccidentalDeletion $true | Out-Null }
    return $identity
}
$rootOu = Ensure-OrganizationalUnit -Name "CyberQuest" -Path $baseDn
$usersOu = Ensure-OrganizationalUnit -Name "Users" -Path $rootOu
$groupsOu = Ensure-OrganizationalUnit -Name "Groups" -Path $rootOu
$serviceOu = Ensure-OrganizationalUnit -Name "ServiceAccounts" -Path $rootOu
$workstationsOu = Ensure-OrganizationalUnit -Name "Workstations" -Path $rootOu
$serversOu = Ensure-OrganizationalUnit -Name "Servers" -Path $rootOu

$groupNames = @("CQ-SOC-Analysts", "CQ-Helpdesk", "CQ-Service-Account-Review")
foreach ($groupName in $groupNames) {
    if (-not (Get-ADGroup -Filter "SamAccountName -eq '$groupName'" -ErrorAction SilentlyContinue)) {
        New-ADGroup -Name $groupName -SamAccountName $groupName -GroupScope Global -GroupCategory Security -Path $groupsOu | Out-Null
    }
}
$accounts = @(
    @{ Sam = "maya.chen"; Given = "Maya"; Surname = "Chen"; Group = "CQ-SOC-Analysts"; Path = $usersOu },
    @{ Sam = "leo.morgan"; Given = "Leo"; Surname = "Morgan"; Group = "CQ-Helpdesk"; Path = $usersOu },
    @{ Sam = "svc.backup"; Given = "Backup"; Surname = "Training"; Group = "CQ-Service-Account-Review"; Path = $serviceOu }
)
foreach ($account in $accounts) {
    $existing = Get-ADUser -Filter "SamAccountName -eq '$($account.Sam)'" -ErrorAction SilentlyContinue
    if (-not $existing) {
        $password = Read-Host "Set a unique temporary password for $($account.Sam)" -AsSecureString
        if ($password.Length -lt 15) { throw "Use an initial password with at least 15 characters." }
        $newUser = @{
            Name = "$($account.Given) $($account.Surname)"
            GivenName = $account.Given
            Surname = $account.Surname
            SamAccountName = $account.Sam
            UserPrincipalName = "$($account.Sam)@$($domain.DNSRoot)"
            Path = $account.Path
            AccountPassword = $password
            Enabled = $true
            ChangePasswordAtLogon = $true
        }
        New-ADUser @newUser
    }
    Add-ADGroupMember -Identity $account.Group -Members $account.Sam -ErrorAction SilentlyContinue
}
Write-Host "Created the CyberQuest practice OUs, fictional users and groups."
Write-Host "No sample account is a Domain Admin. Passwords are entered interactively and never saved in this repository."
Write-Host "Workstations OU: $workstationsOu"
Write-Host "Servers OU: $serversOu"
