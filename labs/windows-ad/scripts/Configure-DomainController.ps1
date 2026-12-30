#requires -RunAsAdministrator
[CmdletBinding()]
param(
    [string]$InterfaceAlias = "Ethernet",
    [string]$DomainName = "cq-lab.test",
    [string]$NetbiosName = "CQ-LAB",
    [string]$DomainControllerAddress = "192.168.77.30"
)
$ErrorActionPreference = "Stop"
if ($DomainName -notmatch '^[a-z0-9-]+\.test$') { throw "Use a private reserved .test domain name, such as cq-lab.test." }
if ($DomainControllerAddress -ne "192.168.77.30") { throw "CyberQuest expects the domain controller at 192.168.77.30." }
if (Get-Command Get-ADDomain -ErrorAction SilentlyContinue) { throw "This server is already promoted. Run Seed-DemoDirectory.ps1 after reboot." }

$activeAdapters = @(Get-NetAdapter | Where-Object Status -eq "Up")
if ($activeAdapters.Count -ne 1 -or $activeAdapters[0].Name -ne $InterfaceAlias) {
    throw "Expected exactly one active NIC named '$InterfaceAlias'. Inspect Get-NetAdapter before continuing."
}
$adapter = Get-NetAdapter -Name $InterfaceAlias -ErrorAction Stop
$existingAddress = Get-NetIPAddress -AddressFamily IPv4 -ErrorAction SilentlyContinue | Where-Object IPAddress -eq $DomainControllerAddress
if ($existingAddress -and $existingAddress.InterfaceIndex -ne $adapter.ifIndex) { throw "192.168.77.30 is already assigned to another interface." }

# Run only in a VM whose sole NIC is attached to cyberquest-isolated.
Set-NetIPInterface -InterfaceIndex $adapter.ifIndex -AddressFamily IPv4 -Dhcp Disabled
Get-NetRoute -InterfaceIndex $adapter.ifIndex -DestinationPrefix "0.0.0.0/0" -ErrorAction SilentlyContinue | Remove-NetRoute -Confirm:$false -ErrorAction SilentlyContinue
Get-NetIPAddress -InterfaceIndex $adapter.ifIndex -AddressFamily IPv4 -ErrorAction SilentlyContinue |
    Where-Object { $_.IPAddress -notin @("127.0.0.1", $DomainControllerAddress) } |
    Remove-NetIPAddress -Confirm:$false -ErrorAction SilentlyContinue
if (-not (Get-NetIPAddress -InterfaceIndex $adapter.ifIndex -AddressFamily IPv4 -ErrorAction SilentlyContinue | Where-Object IPAddress -eq $DomainControllerAddress)) {
    New-NetIPAddress -InterfaceIndex $adapter.ifIndex -IPAddress $DomainControllerAddress -PrefixLength 24 | Out-Null
}
Set-DnsClientServerAddress -InterfaceIndex $adapter.ifIndex -ServerAddresses $DomainControllerAddress
Install-WindowsFeature -Name AD-Domain-Services -IncludeManagementTools | Out-Null

$dsrmPassword = Read-Host "Create a unique Directory Services Restore Mode password" -AsSecureString
if ($dsrmPassword.Length -lt 15) { throw "Use a DSRM password with at least 15 characters." }
Write-Host "Promoting the isolated server into $DomainName. Windows will restart after promotion."
$promotion = @{
    DomainName = $DomainName
    DomainNetbiosName = $NetbiosName
    InstallDns = $true
    SafeModeAdministratorPassword = $dsrmPassword
    Force = $true
}
Install-ADDSForest @promotion
