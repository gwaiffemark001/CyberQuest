#requires -RunAsAdministrator
[CmdletBinding()]
param([switch]$ConfirmCyberQuestLab,[switch]$SnapshotVerified)
$ErrorActionPreference = "Stop"
if (-not $ConfirmCyberQuestLab -or -not $SnapshotVerified) { throw "Refusing to reset AD. Confirm cq-lab.test and take a VM snapshot before providing both switches." }
Import-Module ActiveDirectory
$domain = Get-ADDomain
if ($domain.DNSRoot -ne "cq-lab.test") { throw "This reset is restricted to cq-lab.test. Current domain: $($domain.DNSRoot)" }
$rootOu = Get-ADOrganizationalUnit -Identity ("OU=CyberQuest," + $domain.DistinguishedName)
$labOuDn = "OU=LabScenarios," + $rootOu.DistinguishedName
function Get-LabUser {
    param([Parameter(Mandatory)][string]$Sam)
    $user = Get-ADUser -Identity $Sam -Properties DistinguishedName,ServicePrincipalNames,"msDS-AllowedToDelegateTo" -ErrorAction SilentlyContinue
    if ($user -and -not $user.DistinguishedName.EndsWith($labOuDn,[System.StringComparison]::OrdinalIgnoreCase)) { throw "Refusing to reset an account outside LabScenarios: $Sam" }
    return $user
}
$spns = @{
    "svc.web" = @("HTTP/cq-web.cq-lab.test")
    "svc.frontend" = @("HTTP/cq-front.cq-lab.test")
    "svc.backend" = @("HTTP/cq-api.cq-lab.test")
}
foreach ($sam in $spns.Keys) {
    $user = Get-LabUser -Sam $sam
    if ($user) {
        foreach ($spn in $spns[$sam]) {
            if (@($user.ServicePrincipalNames) -contains $spn) { Set-ADUser -Identity $user -ServicePrincipalNames @{ Remove = $spn } }
        }
        Disable-ADAccount -Identity $user
    }
}
$legacy = Get-LabUser -Sam "svc.legacy"
if ($legacy) {
    Set-ADAccountControl -Identity $legacy -DoesNotRequirePreAuth $false
    Disable-ADAccount -Identity $legacy
}
$frontend = Get-LabUser -Sam "svc.frontend"
if ($frontend) {
    if (@($frontend."msDS-AllowedToDelegateTo").Count -gt 0) { Set-ADUser -Identity $frontend -Clear "msDS-AllowedToDelegateTo" }
    Set-ADAccountControl -Identity $frontend -TrustedToAuthForDelegation $false
}
$unc = Get-ADComputer -Identity "CQ-LAB-UNC01" -Properties DistinguishedName -ErrorAction SilentlyContinue
if ($unc -and $unc.DistinguishedName.EndsWith($labOuDn,[System.StringComparison]::OrdinalIgnoreCase)) {
    Set-ADAccountControl -Identity $unc -TrustedForDelegation $false
    Disable-ADAccount -Identity $unc
}
$api = Get-ADComputer -Identity "CQ-LAB-API01" -Properties DistinguishedName,"msDS-AllowedToActOnBehalfOfOtherIdentity" -ErrorAction SilentlyContinue
if ($api -and $api.DistinguishedName.EndsWith($labOuDn,[System.StringComparison]::OrdinalIgnoreCase)) {
    if ($api."msDS-AllowedToActOnBehalfOfOtherIdentity") { Set-ADComputer -Identity $api -Clear "msDS-AllowedToActOnBehalfOfOtherIdentity" }
    Disable-ADAccount -Identity $api
}
$web = Get-ADComputer -Identity "CQ-LAB-WEB01" -Properties DistinguishedName -ErrorAction SilentlyContinue
if ($web -and $web.DistinguishedName.EndsWith($labOuDn,[System.StringComparison]::OrdinalIgnoreCase)) { Disable-ADAccount -Identity $web }
$group = Get-ADGroup -Identity "CQ-LAB-CHANGEABLE" -Properties DistinguishedName -ErrorAction SilentlyContinue
if ($group -and $group.DistinguishedName.EndsWith($labOuDn,[System.StringComparison]::OrdinalIgnoreCase)) {
    foreach ($sam in @("maya.chen","leo.morgan","svc.web","svc.legacy")) {
        $member = Get-ADUser -Identity $sam -ErrorAction SilentlyContinue
        if ($member) {
            $direct = Get-ADGroupMember -Identity $group | Where-Object { $_.DistinguishedName -eq $member.DistinguishedName }
            if ($direct) { Remove-ADGroupMember -Identity $group -Members $member -Confirm:$false }
        }
    }
    $schemaRoot = (Get-ADRootDSE).schemaNamingContext
    $memberAttribute = Get-ADObject -SearchBase $schemaRoot -LDAPFilter "(lDAPDisplayName=member)" -Properties schemaIDGUID
    $memberGuid = [System.Guid]::new([byte[]]$memberAttribute.schemaIDGUID)
    $leo = Get-ADUser -Identity "leo.morgan"
    $aclPath = "AD:\" + $group.DistinguishedName
    $acl = Get-Acl -Path $aclPath
    foreach ($ace in @($acl.Access)) {
        $sid = $ace.IdentityReference.Translate([System.Security.Principal.SecurityIdentifier]).Value
        if ($sid -eq $leo.SID.Value -and $ace.ObjectType -eq $memberGuid -and (($ace.ActiveDirectoryRights -band [System.DirectoryServices.ActiveDirectoryRights]::WriteProperty) -ne 0)) { [void]$acl.RemoveAccessRuleSpecific($ace) }
    }
    Set-Acl -Path $aclPath -AclObject $acl
}
Write-Host "Reset completed for named CyberQuest LabScenarios objects."
Write-Host "SPNs removed; pre-authentication restored; delegation/RBCD and the lab ACL removed."
Write-Host "Service accounts and directory-only computer objects disabled."
Write-Host "The LabScenarios OU and disabled objects remain for inspection."
