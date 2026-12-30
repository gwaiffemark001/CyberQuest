#requires -RunAsAdministrator
[CmdletBinding()]
param([string]$InterfaceAlias = "Ethernet")
$ErrorActionPreference = "Stop"
if ($env:COMPUTERNAME -ne "CQ-AD-SVC") { throw "Run only on the CyberQuest CQ-AD-SVC disposable Windows Server." }
$domain = (Get-CimInstance Win32_ComputerSystem).Domain
if ($domain -ne "cq-lab.test") { throw "CQ-AD-SVC must be joined to cq-lab.test first." }
$adapter = Get-NetAdapter -Name $InterfaceAlias -ErrorAction Stop
$addresses = @(Get-NetIPAddress -InterfaceIndex $adapter.ifIndex -AddressFamily IPv4 |
    Where-Object { $_.IPAddress -notlike "169.254.*" })
if ($addresses.Count -ne 1 -or $addresses[0].IPAddress -ne "192.168.77.41" -or $addresses[0].PrefixLength -ne 24) {
    throw "Expected CQ-AD-SVC at 192.168.77.41/24. Do not run on another interface or network."
}
if ((Get-DnsClientServerAddress -InterfaceIndex $adapter.ifIndex -AddressFamily IPv4).ServerAddresses -notcontains "192.168.77.30") {
    throw "The service host must use the private domain controller 192.168.77.30 for DNS."
}
Install-WindowsFeature Web-Server,Web-Windows-Auth,Web-Asp-Net45,Web-Mgmt-Tools -IncludeManagementTools | Out-Null
Import-Module WebAdministration
# The dedicated VM's default wildcard-bound site would conflict with the named Host header binding.
if (Get-Website -Name "Default Web Site" -ErrorAction SilentlyContinue) {
    Stop-Website -Name "Default Web Site" -ErrorAction SilentlyContinue
    Remove-Website -Name "Default Web Site"
}
$sitePath = "C:\CyberQuest\CQ-API"
New-Item -ItemType Directory -Path $sitePath -Force | Out-Null
$webConfig = @'
<?xml version="1.0" encoding="utf-8"?>
<configuration>
  <system.web>
    <compilation debug="false" targetFramework="4.8" />
    <authentication mode="Windows" />
    <identity impersonate="false" />
    <authorization><deny users="?" /></authorization>
  </system.web>
  <system.webServer>
    <security>
      <authentication>
        <anonymousAuthentication enabled="false" />
        <windowsAuthentication enabled="true" />
      </authentication>
    </security>
  </system.webServer>
</configuration>
'@
Set-Content -LiteralPath (Join-Path $sitePath "web.config") -Value $webConfig -Encoding UTF8
$page = @'
<%@ Page Language="C#" %>
<%@ Import Namespace="System.Security.Principal" %>
<!DOCTYPE html>
<html><head><title>CyberQuest S4U API</title></head><body>
<pre>
CyberQuest constrained-delegation back-end
Authenticated request principal: <%= Server.HtmlEncode(Context.User.Identity.Name) %>
Authentication type: <%= Server.HtmlEncode(Context.User.Identity.AuthenticationType) %>
Back-end application-pool identity: <%= Server.HtmlEncode(WindowsIdentity.GetCurrent().Name) %>
Server: <%= Server.HtmlEncode(Environment.MachineName) %>
</pre>
</body></html>
'@
Set-Content -LiteralPath (Join-Path $sitePath "whoami.aspx") -Value $page -Encoding UTF8

if (Test-Path "IIS:\AppPools\CQ-ApiPool") { Remove-WebAppPool -Name "CQ-ApiPool" }
New-WebAppPool -Name "CQ-ApiPool" | Out-Null
$credential = Get-Credential -UserName "CQ-LAB\svc.backend" -Message "Enter the synthetic svc.backend password you created in the AD seed practical."
if ($credential.UserName -ne "CQ-LAB\svc.backend") { throw "Use the exact CQ-LAB\svc.backend lab account." }
$password = $credential.GetNetworkCredential().Password
Set-ItemProperty "IIS:\AppPools\CQ-ApiPool" -Name managedRuntimeVersion -Value "v4.0"
Set-ItemProperty "IIS:\AppPools\CQ-ApiPool" -Name processModel.identityType -Value 3
Set-ItemProperty "IIS:\AppPools\CQ-ApiPool" -Name processModel.userName -Value $credential.UserName
Set-ItemProperty "IIS:\AppPools\CQ-ApiPool" -Name processModel.password -Value $password
Remove-Variable password,credential -ErrorAction SilentlyContinue
icacls $sitePath /grant "IIS_IUSRS:(OI)(CI)(RX)" | Out-Null
if (Get-Website -Name "CQ-API" -ErrorAction SilentlyContinue) { Remove-Website -Name "CQ-API" }
New-Website -Name "CQ-API" -PhysicalPath $sitePath -Port 80 -HostHeader "cq-api.cq-lab.test" -ApplicationPool "CQ-ApiPool" | Out-Null
Set-WebConfigurationProperty -PSPath "IIS:\" -Location "CQ-API" -Filter "system.webServer/security/authentication/anonymousAuthentication" -Name enabled -Value $false
Set-WebConfigurationProperty -PSPath "IIS:\" -Location "CQ-API" -Filter "system.webServer/security/authentication/windowsAuthentication" -Name enabled -Value $true
Set-WebConfigurationProperty -PSPath "IIS:\" -Location "CQ-API" -Filter "system.webServer/security/authentication/windowsAuthentication" -Name useKernelMode -Value $false
Set-WebConfigurationProperty -PSPath "IIS:\" -Location "CQ-API" -Filter "system.webServer/security/authentication/windowsAuthentication" -Name useAppPoolCredentials -Value $true
Start-WebAppPool -Name "CQ-ApiPool"
Start-Website -Name "CQ-API"
Write-Host "CQ-API is hosted on 192.168.77.41 as CQ-LAB\svc.backend."
Write-Host "Verify the backend first from CQ-WIN01: Invoke-WebRequest http://cq-api.cq-lab.test/whoami.aspx -UseDefaultCredentials."
Write-Host "No credentials were written to this script. IIS stores the custom app-pool identity in its protected configuration."
