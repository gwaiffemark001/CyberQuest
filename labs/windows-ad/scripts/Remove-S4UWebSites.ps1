#requires -RunAsAdministrator
[CmdletBinding()]
param([switch]$RestoreDhcp,[string]$InterfaceAlias = "Ethernet")
$ErrorActionPreference = "Stop"
if ($env:COMPUTERNAME -notin @("CQ-WIN01","CQ-AD-SVC")) {
    throw "Run only on CQ-WIN01 or CQ-AD-SVC."
}
Import-Module WebAdministration
$site = if ($env:COMPUTERNAME -eq "CQ-WIN01") { "CQ-FRONT" } else { "CQ-API" }
$pool = if ($env:COMPUTERNAME -eq "CQ-WIN01") { "CQ-FrontPool" } else { "CQ-ApiPool" }
if (Get-Website -Name $site -ErrorAction SilentlyContinue) { Stop-Website -Name $site -ErrorAction SilentlyContinue; Remove-Website -Name $site }
if (Test-Path "IIS:\AppPools\$pool") { Stop-WebAppPool -Name $pool -ErrorAction SilentlyContinue; Remove-WebAppPool -Name $pool }
$path = if ($env:COMPUTERNAME -eq "CQ-WIN01") { "C:\CyberQuest\CQ-FRONT" } else { "C:\CyberQuest\CQ-API" }
if (Test-Path $path) { Remove-Item -LiteralPath $path -Recurse -Force }
# Restore the standard disposable-VM Default Web Site on port 80.
$defaultPath = Join-Path $env:SystemDrive "inetpub\wwwroot"
if (-not (Test-Path $defaultPath)) { New-Item -ItemType Directory -Path $defaultPath -Force | Out-Null }
if (-not (Get-Website -Name "Default Web Site" -ErrorAction SilentlyContinue)) {
    New-Website -Name "Default Web Site" -PhysicalPath $defaultPath -Port 80 | Out-Null
}
Start-Website -Name "Default Web Site" -ErrorAction SilentlyContinue
if ($RestoreDhcp) {
    $adapter = Get-NetAdapter -Name $InterfaceAlias -ErrorAction Stop
    Set-NetIPInterface -InterfaceIndex $adapter.ifIndex -AddressFamily IPv4 -Dhcp Enabled
    Set-DnsClientServerAddress -InterfaceIndex $adapter.ifIndex -ResetServerAddresses
    Write-Host "DHCP and default DNS assignment restored on $InterfaceAlias. Check the private lab route before continuing."
}
Write-Host "Removed only the CyberQuest S4U site and app pool from $env:COMPUTERNAME."
