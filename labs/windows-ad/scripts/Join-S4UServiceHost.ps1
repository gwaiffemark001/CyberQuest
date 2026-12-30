#requires -RunAsAdministrator
[CmdletBinding()]
param(
    [string]$InterfaceAlias = "Ethernet",
    [string]$DomainName = "cq-lab.test",
    [string]$DomainControllerAddress = "192.168.77.30"
)
$ErrorActionPreference = "Stop"
if ($DomainName -ne "cq-lab.test" -or $DomainControllerAddress -ne "192.168.77.30") {
    throw "This script is restricted to the private cq-lab.test range."
}
if ($env:COMPUTERNAME -ne "CQ-AD-SVC") {
    throw "Rename this disposable server to CQ-AD-SVC and reboot before joining."
}
$activeAdapters = @(Get-NetAdapter | Where-Object Status -eq "Up")
if ($activeAdapters.Count -ne 1 -or $activeAdapters[0].Name -ne $InterfaceAlias) {
    throw "Expected exactly one active lab NIC named '$InterfaceAlias'. Inspect Get-NetAdapter."
}
$adapter = Get-NetAdapter -Name $InterfaceAlias -ErrorAction Stop
$serverAddress = "192.168.77.41"
$existing = @(Get-NetIPAddress -InterfaceIndex $adapter.ifIndex -AddressFamily IPv4 -ErrorAction SilentlyContinue)
if ($existing | Where-Object { $_.IPAddress -eq $serverAddress -and $_.PrefixLength -ne 24 }) {
    throw "$serverAddress is already assigned with an unexpected prefix."
}
Set-NetIPInterface -InterfaceIndex $adapter.ifIndex -AddressFamily IPv4 -Dhcp Disabled
Get-NetRoute -InterfaceIndex $adapter.ifIndex -DestinationPrefix "0.0.0.0/0" -ErrorAction SilentlyContinue |
    Remove-NetRoute -Confirm:$false -ErrorAction SilentlyContinue
Get-NetIPAddress -InterfaceIndex $adapter.ifIndex -AddressFamily IPv4 -ErrorAction SilentlyContinue |
    Where-Object { $_.IPAddress -notin @("127.0.0.1", $serverAddress) } |
    Remove-NetIPAddress -Confirm:$false -ErrorAction SilentlyContinue
if (-not (Get-NetIPAddress -InterfaceIndex $adapter.ifIndex -AddressFamily IPv4 -ErrorAction SilentlyContinue |
    Where-Object IPAddress -eq $serverAddress)) {
    New-NetIPAddress -InterfaceIndex $adapter.ifIndex -IPAddress $serverAddress -PrefixLength 24 | Out-Null
}
Set-DnsClientServerAddress -InterfaceIndex $adapter.ifIndex -ServerAddresses $DomainControllerAddress
Resolve-DnsName -Name "_ldap._tcp.dc._msdcs.$DomainName" -Type SRV -Server $DomainControllerAddress -ErrorAction Stop | Out-Null
Test-NetConnection -ComputerName $DomainControllerAddress -Port 53 -InformationLevel Quiet |
    ForEach-Object { if (-not $_) { throw "The private DNS server is not reachable." } }
$credential = Get-Credential -UserName "CQ-LAB\Administrator" -Message "Enter the synthetic CyberQuest lab domain administrator credential."
Write-Host "Joining cq-lab.test at $serverAddress. Windows will restart to complete the join."
Add-Computer -DomainName $DomainName -Credential $credential -ErrorAction Stop -Restart
Write-Host "No default route was added. Keep the VM on cyberquest-isolated only."
