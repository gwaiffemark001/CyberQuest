#requires -RunAsAdministrator
[CmdletBinding()]
param(
    [string]$InterfaceAlias = "Ethernet",
    [string]$DomainName = "cq-lab.test",
    [string]$DomainControllerAddress = "192.168.77.30"
)
$ErrorActionPreference = "Stop"
$activeAdapters = @(Get-NetAdapter | Where-Object Status -eq "Up")
if ($activeAdapters.Count -ne 1 -or $activeAdapters[0].Name -ne $InterfaceAlias) {
    throw "Expected exactly one active NIC named '$InterfaceAlias'. Inspect Get-NetAdapter before continuing."
}
$adapter = Get-NetAdapter -Name $InterfaceAlias -ErrorAction Stop

# The client receives its IP from libvirt DHCP but uses the private DC for DNS.
Set-NetIPInterface -InterfaceIndex $adapter.ifIndex -AddressFamily IPv4 -Dhcp Enabled
Set-DnsClientServerAddress -InterfaceIndex $adapter.ifIndex -ServerAddresses $DomainControllerAddress
Write-Host "Checking the private domain-controller DNS records."
Resolve-DnsName -Name "_ldap._tcp.dc._msdcs.$DomainName" -Type SRV -Server $DomainControllerAddress -ErrorAction Stop | Out-Null

$domainDn = (($DomainName -split '\.') | ForEach-Object { "DC=$_" }) -join ","
$workstationOu = "OU=Workstations,OU=CyberQuest,$domainDn"
$credential = Get-Credential -UserName "CQ-LAB\Administrator" -Message "Enter the synthetic CyberQuest lab domain administrator account."
$joinParameters = @{
    DomainName = $DomainName
    Credential = $credential
    OUPath = $workstationOu
    ErrorAction = "Stop"
    Restart = $true
}
Add-Computer @joinParameters
