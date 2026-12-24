#requires -RunAsAdministrator
[CmdletBinding()]
param(
    [string]$InterfaceAlias = "Ethernet",
    [string]$DomainName = "cyberquest.test",
    [string]$NetbiosName = "CYBERQUEST",
    [string]$DomainControllerAddress = "10.77.0.10"
)
$ErrorActionPreference = "Stop"
if ($DomainName -notmatch '^[a-z0-9-]+\.test$') { throw "Use a reserved .test DNS name for this isolated practice domain." }
if ($DomainControllerAddress -ne "10.77.0.10") { throw "CyberQuest expects the DC at 10.77.0.10." }
if (Get-Command Get-ADDomain -ErrorAction SilentlyContinue) { throw "This server is already a DC. Run Seed-DemoDirectory.ps1 after reboot." }

Import-Module ServerManager
$adapter = Get-NetAdapter -Name $InterfaceAlias -ErrorAction Stop
# The VM must have exactly one NIC, attached to cyberquest-ad-isolated.
Get-NetIPAddress -InterfaceIndex $adapter.ifIndex -AddressFamily IPv4 -ErrorAction SilentlyContinue |
    Where-Object { $_.IPAddress -notin @("127.0.0.1", $DomainControllerAddress) } |
    Remove-NetIPAddress -Confirm:$false -ErrorAction SilentlyContinue
if (-not (Get-NetIPAddress -InterfaceIndex $adapter.ifIndex -AddressFamily IPv4 -ErrorAction SilentlyContinue |
    Where-Object { $_.IPAddress -eq $DomainControllerAddress })) {
    New-NetIPAddress -InterfaceIndex $adapter.ifIndex -IPAddress $DomainControllerAddress -PrefixLength 24 | Out-Null
}
Get-NetRoute -InterfaceIndex $adapter.ifIndex -DestinationPrefix "0.0.0.0/0" -ErrorAction SilentlyContinue |
    Remove-NetRoute -Confirm:$false -ErrorAction SilentlyContinue
Set-DnsClientServerAddress -InterfaceIndex $adapter.ifIndex -ServerAddresses $DomainControllerAddress
Install-WindowsFeature -Name AD-Domain-Services -IncludeManagementTools | Out-Null
$dsrmPassword = Read-Host "Create a unique Directory Services Restore Mode password" -AsSecureString
if ($dsrmPassword.Length -lt 15) { throw "Use a DSRM password with at least 15 characters." }
Write-Host "Promoting this isolated server into $DomainName. Windows will reboot when promotion completes."
Install-ADDSForest -DomainName $DomainName -DomainNetbiosName $NetbiosName -InstallDns -SafeModeAdministratorPassword $dsrmPassword -Force
