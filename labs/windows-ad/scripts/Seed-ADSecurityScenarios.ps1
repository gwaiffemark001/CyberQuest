#requires -RunAsAdministrator
[CmdletBinding()]
param([switch]$ConfirmCyberQuestLab,[switch]$SnapshotVerified)
$ErrorActionPreference = "Stop"
if (-not $ConfirmCyberQuestLab -or -not $SnapshotVerified) { throw "Refusing to modify AD. Confirm cq-lab.test and take a VM snapshot, then provide both confirmation switches." }
Import-Module ActiveDirectory
$domain = Get-ADDomain
if ($domain.DNSRoot -ne "cq-lab.test") { throw "This script is restricted to cq-lab.test. Current domain: $($domain.DNSRoot)" }
$rootOu = Get-ADOrganizationalUnit -Identity ("OU=CyberQuest," + $domain.DistinguishedName)
$labOuDn = "OU=LabScenarios," + $rootOu.DistinguishedName
if (-not (Get-ADOrganizationalUnit -Identity $labOuDn -ErrorAction SilentlyContinue)) {
    New-ADOrganizationalUnit -Name "LabScenarios" -Path $rootOu.DistinguishedName -ProtectedFromAccidentalDeletion $false | Out-Null
}
function Assert-LabObject {
    param([Parameter(Mandatory)][string]$DistinguishedName)
    if (-not $DistinguishedName.EndsWith($labOuDn,[System.StringComparison]::OrdinalIgnoreCase)) { throw "Refusing to modify an object outside LabScenarios: $DistinguishedName" }
}
function Ensure-LabUser {
    param([Parameter(Mandatory)][string]$Sam,[Parameter(Mandatory)][string]$DisplayName)
    $user = Get-ADUser -Identity $Sam -Properties DistinguishedName -ErrorAction SilentlyContinue
    if ($user) {
        Assert-LabObject -DistinguishedName $user.DistinguishedName
        Enable-ADAccount -Identity $user
        return Get-ADUser -Identity $Sam
    }
    $securePassword = Read-Host "Enter a unique synthetic lab-only password for $Sam (never reuse a real password)" -AsSecureString
    if ($securePassword.Length -lt 10) { throw "Use a synthetic lab password of at least 10 characters and satisfy domain policy." }
    New-ADUser -Name $DisplayName -DisplayName $DisplayName -SamAccountName $Sam -UserPrincipalName ($Sam + "@" + $domain.DNSRoot) -Path $labOuDn -AccountPassword $securePassword -Enabled $true -PasswordNeverExpires $false -ChangePasswordAtLogon $false
    Remove-Variable securePassword -ErrorAction SilentlyContinue
    Get-ADUser -Identity $Sam
}
function Ensure-LabComputer {
    param([Parameter(Mandatory)][string]$Name)
    $computer = Get-ADComputer -Identity $Name -Properties DistinguishedName -ErrorAction SilentlyContinue
    if ($computer) {
        Assert-LabObject -DistinguishedName $computer.DistinguishedName
        Enable-ADAccount -Identity $computer
        return Get-ADComputer -Identity $Name
    }
    New-ADComputer -Name $Name -SamAccountName ($Name + '$') -Path $labOuDn -Enabled $true | Out-Null
    Get-ADComputer -Identity $Name
}
function Ensure-LabSpn {
    param([Parameter(Mandatory)][string]$Sam,[Parameter(Mandatory)][string]$Spn)
    $account = Get-ADUser -Identity $Sam -Properties ServicePrincipalNames
    Assert-LabObject -DistinguishedName $account.DistinguishedName
    $owners = @(Get-ADObject -LDAPFilter "(servicePrincipalName=$Spn)" -Properties servicePrincipalName -ErrorAction SilentlyContinue)
    if (@($owners | Where-Object { $_.DistinguishedName -ne $account.DistinguishedName }).Count -gt 0) { throw "SPN is already registered on another object: $Spn" }
    if (@($account.ServicePrincipalNames) -notcontains $Spn) { Set-ADUser -Identity $account -ServicePrincipalNames @{ Add = $Spn } }
}
Write-Host "Creating only the synthetic CyberQuest LabScenarios objects."
$svcWeb = Ensure-LabUser -Sam "svc.web" -DisplayName "CyberQuest Lab Web Service"
$svcLegacy = Ensure-LabUser -Sam "svc.legacy" -DisplayName "CyberQuest Lab Legacy Service"
$svcFrontend = Ensure-LabUser -Sam "svc.frontend" -DisplayName "CyberQuest Lab Frontend Service"
$svcBackend = Ensure-LabUser -Sam "svc.backend" -DisplayName "CyberQuest Lab Backend Service"
$webSpn = "HTTP/cq-web.cq-lab.test"
$frontSpn = "HTTP/cq-front.cq-lab.test"
$apiSpn = "HTTP/cq-api.cq-lab.test"
Ensure-LabSpn -Sam "svc.web" -Spn $webSpn
Ensure-LabSpn -Sam "svc.frontend" -Spn $frontSpn
Ensure-LabSpn -Sam "svc.backend" -Spn $apiSpn
Set-ADAccountControl -Identity $svcLegacy -DoesNotRequirePreAuth $true
$frontendCurrent = Get-ADUser -Identity "svc.frontend" -Properties "msDS-AllowedToDelegateTo"
if (@($frontendCurrent."msDS-AllowedToDelegateTo") -notcontains $apiSpn) { Set-ADUser -Identity $frontendCurrent -Add @{ "msDS-AllowedToDelegateTo" = $apiSpn } }
Set-ADAccountControl -Identity $frontendCurrent -TrustedToAuthForDelegation $true
$webComputer = Ensure-LabComputer -Name "CQ-LAB-WEB01"
$apiComputer = Ensure-LabComputer -Name "CQ-LAB-API01"
$unconstrainedComputer = Ensure-LabComputer -Name "CQ-LAB-UNC01"
Set-ADAccountControl -Identity $unconstrainedComputer -TrustedForDelegation $true
$rbcd = [System.Security.AccessControl.RawSecurityDescriptor]::new("O:BAD:(A;;GA;;;$($webComputer.SID.Value))")
$rbcdBytes = New-Object byte[] $rbcd.BinaryLength
$rbcd.GetBinaryForm($rbcdBytes,0)
Set-ADComputer -Identity $apiComputer -Replace @{ "msDS-AllowedToActOnBehalfOfOtherIdentity" = $rbcdBytes }
$group = Get-ADGroup -Identity "CQ-LAB-CHANGEABLE" -ErrorAction SilentlyContinue
if (-not $group) {
    New-ADGroup -Name "CQ-LAB-CHANGEABLE" -SamAccountName "CQ-LAB-CHANGEABLE" -GroupScope Global -GroupCategory Security -Path $labOuDn | Out-Null
    $group = Get-ADGroup -Identity "CQ-LAB-CHANGEABLE"
}
Assert-LabObject -DistinguishedName $group.DistinguishedName
$leo = Get-ADUser -Identity "leo.morgan"
$schemaRoot = (Get-ADRootDSE).schemaNamingContext
$memberAttribute = Get-ADObject -SearchBase $schemaRoot -LDAPFilter "(lDAPDisplayName=member)" -Properties schemaIDGUID
$memberGuid = [System.Guid]::new([byte[]]$memberAttribute.schemaIDGUID)
$aclPath = "AD:\" + $group.DistinguishedName
$acl = Get-Acl -Path $aclPath
$alreadyPresent = $false
foreach ($ace in $acl.Access) {
    $sid = $ace.IdentityReference.Translate([System.Security.Principal.SecurityIdentifier]).Value
    if ($sid -eq $leo.SID.Value -and $ace.ObjectType -eq $memberGuid -and (($ace.ActiveDirectoryRights -band [System.DirectoryServices.ActiveDirectoryRights]::WriteProperty) -ne 0)) { $alreadyPresent = $true }
}
if (-not $alreadyPresent) {
    $rule = [System.DirectoryServices.ActiveDirectoryAccessRule]::new($leo.SID,[System.DirectoryServices.ActiveDirectoryRights]::WriteProperty,[System.Security.AccessControl.AccessControlType]::Allow,$memberGuid)
    [void]$acl.AddAccessRule($rule)
    Set-Acl -Path $aclPath -AclObject $acl
}
Write-Host "Seeded named objects in the LabScenarios OU."
Write-Host "svc.web SPN: $webSpn"
Write-Host "svc.legacy: pre-authentication disabled for the AS-REP lesson."
Write-Host "svc.frontend constrained delegation target: $apiSpn"
Write-Host "CQ-LAB-UNC01: unconstrained-delegation flag enabled."
Write-Host "CQ-LAB-WEB01 to CQ-LAB-API01: RBCD descriptor created."
Write-Host "leo.morgan: WriteProperty(member) on CQ-LAB-CHANGEABLE only."
Write-Host "Computer objects are directory-only; they are not active service hosts."
Write-Host "Run Reset-ADSecurityScenarios.ps1 after the practical."
