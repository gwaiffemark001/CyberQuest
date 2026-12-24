#requires -RunAsAdministrator
[CmdletBinding()]
param(
    [string]$InterfaceAlias = "Ethernet",
    [string]$DomainName = "cyberquest.test",
    [string]$DomainControllerAddress = "10.77.0.10"
)
$ErrorActionPreference = "Stop"
$adapter = Get-NetAdapter -Name $InterfaceAlias -ErrorAction Stop
# Use only the private lab domain controller for DNS.
Get-NetRoute -InterfaceIndex $adapter.ifIndex -DestinationPrefix "0.0.0.0/0" -ErrorAction SilentlyContinue |
    Remove-NetRoute -Confirm:$false -ErrorAction SilentlyContinue
Set-DnsClientServerAddress -InterfaceIndex $adapter.ifIndex -ServerAddresses $DomainControllerAddress
$domainDn = (($DomainName -split '\.') | ForEach-Object { "DC=$_" }) -join ","
$workstationOu = "OU=Workstations,OU=CyberQuest,$domainDn"
$credential = Get-Credential -UserName "CYBERQUEST\Administrator" -Message "Enter the local practice-domain administrator account."
Add-Computer -DomainName $DomainName -Credential $credential -OUPath $workstationOu -ErrorAction Stop -Restart
