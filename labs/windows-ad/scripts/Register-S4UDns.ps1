#requires -RunAsAdministrator
[CmdletBinding()]
param([switch]$ConfirmCyberQuestLab,[switch]$SnapshotVerified)
$ErrorActionPreference = "Stop"
if (-not $ConfirmCyberQuestLab -or -not $SnapshotVerified) {
    throw "Refusing AD/DNS changes. Confirm cq-lab.test and a paired VM snapshot first."
}
Import-Module ActiveDirectory
Import-Module DnsServer
$domain = Get-ADDomain
if ($domain.DNSRoot -ne "cq-lab.test") { throw "Restricted to cq-lab.test." }
$frontend = Get-ADUser -Identity "svc.frontend" -Properties ServicePrincipalNames,TrustedToAuthForDelegation,"msDS-AllowedToDelegateTo"
$backend = Get-ADUser -Identity "svc.backend" -Properties ServicePrincipalNames
$frontendSpn = "HTTP/cq-front.cq-lab.test"
$backendSpn = "HTTP/cq-api.cq-lab.test"
function Ensure-Spn([string]$Sam,[string]$Spn) {
    $account = Get-ADUser -Identity $Sam -Properties ServicePrincipalNames
    $owners = @(Get-ADObject -LDAPFilter "(servicePrincipalName=$Spn)" -Properties servicePrincipalName -ErrorAction SilentlyContinue)
    if (@($owners | Where-Object DistinguishedName -ne $account.DistinguishedName).Count -gt 0) {
        throw "SPN $Spn is already assigned to a different AD object."
    }
    if (@($account.ServicePrincipalNames) -notcontains $Spn) {
        Set-ADUser -Identity $Sam -ServicePrincipalNames @{ Add = $Spn }
    }
}
Ensure-Spn "svc.frontend" $frontendSpn
Ensure-Spn "svc.backend" $backendSpn
Set-ADAccountControl -Identity "svc.frontend" -TrustedToAuthForDelegation $true
$frontend = Get-ADUser -Identity "svc.frontend" -Properties "msDS-AllowedToDelegateTo"
if (@($frontend."msDS-AllowedToDelegateTo") -notcontains $backendSpn) {
    Set-ADUser -Identity $frontend -Add @{ "msDS-AllowedToDelegateTo" = $backendSpn }
}
$records = @(
    @{ Name = "cq-front"; Address = "192.168.77.40" },
    @{ Name = "cq-api"; Address = "192.168.77.41" }
)
foreach ($record in $records) {
    $existing = @(Get-DnsServerResourceRecord -ZoneName "cq-lab.test" -Name $record.Name -RRType A -ErrorAction SilentlyContinue)
    if ($existing.Count -gt 0) {
        $addresses = @($existing | ForEach-Object { $_.RecordData.IPv4Address.IPAddressToString })
        if ($addresses.Count -ne 1 -or $addresses[0] -ne $record.Address) {
            throw "DNS record $($record.Name) already points somewhere unexpected: $($addresses -join ', ')."
        }
    } else {
        Add-DnsServerResourceRecordA -ZoneName "cq-lab.test" -Name $record.Name -IPv4Address $record.Address -TimeToLive ([TimeSpan]::FromMinutes(5))
    }
}
Write-Host "Front-end SPN: $frontendSpn -> CQ-LAB\svc.frontend"
Write-Host "Back-end SPN:  $backendSpn -> CQ-LAB\svc.backend"
Write-Host "Constrained delegation: svc.frontend -> $backendSpn (protocol transition enabled)."
Write-Host "DNS: cq-front=192.168.77.40; cq-api=192.168.77.41."
