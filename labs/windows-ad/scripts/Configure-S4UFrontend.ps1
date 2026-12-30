#requires -RunAsAdministrator
[CmdletBinding()]
param([string]$InterfaceAlias = "Ethernet")
$ErrorActionPreference = "Stop"
if ($env:COMPUTERNAME -ne "CQ-WIN01") { throw "Run only on the existing CyberQuest CQ-WIN01 disposable client." }
$domain = (Get-CimInstance Win32_ComputerSystem).Domain
if ($domain -ne "cq-lab.test") { throw "CQ-WIN01 must be joined to cq-lab.test first." }
$adapter = Get-NetAdapter -Name $InterfaceAlias -ErrorAction Stop
$activeAdapters = @(Get-NetAdapter | Where-Object Status -eq "Up")
if ($activeAdapters.Count -ne 1 -or $activeAdapters[0].Name -ne $InterfaceAlias) {
    throw "Expected exactly one active isolated lab NIC named '$InterfaceAlias'."
}
Set-NetIPInterface -InterfaceIndex $adapter.ifIndex -AddressFamily IPv4 -Dhcp Disabled
Get-NetRoute -InterfaceIndex $adapter.ifIndex -DestinationPrefix "0.0.0.0/0" -ErrorAction SilentlyContinue |
    Remove-NetRoute -Confirm:$false -ErrorAction SilentlyContinue
Get-NetIPAddress -InterfaceIndex $adapter.ifIndex -AddressFamily IPv4 -ErrorAction SilentlyContinue |
    Where-Object IPAddress -notin @("127.0.0.1","192.168.77.40") |
    Remove-NetIPAddress -Confirm:$false -ErrorAction SilentlyContinue
if (-not (Get-NetIPAddress -InterfaceIndex $adapter.ifIndex -AddressFamily IPv4 -ErrorAction SilentlyContinue |
    Where-Object IPAddress -eq "192.168.77.40")) {
    New-NetIPAddress -InterfaceIndex $adapter.ifIndex -IPAddress "192.168.77.40" -PrefixLength 24 | Out-Null
}
Set-DnsClientServerAddress -InterfaceIndex $adapter.ifIndex -ServerAddresses "192.168.77.30"
Resolve-DnsName -Name "cq-api.cq-lab.test" -Server "192.168.77.30" -ErrorAction Stop | Out-Null
Enable-WindowsOptionalFeature -Online -FeatureName IIS-WebServerRole,IIS-WebServer,IIS-WebServerManagementTools,IIS-ManagementConsole,IIS-WindowsAuthentication,IIS-ASPNET45 -All -NoRestart | Out-Null
Import-Module WebAdministration
# The dedicated VM's default wildcard-bound site would conflict with the named Host header binding.
if (Get-Website -Name "Default Web Site" -ErrorAction SilentlyContinue) {
    Stop-Website -Name "Default Web Site" -ErrorAction SilentlyContinue
    Remove-Website -Name "Default Web Site"
}
$sitePath = "C:\CyberQuest\CQ-FRONT"
New-Item -ItemType Directory -Path $sitePath -Force | Out-Null
$webConfig = @'
<?xml version="1.0" encoding="utf-8"?>
<configuration>
  <system.web>
    <compilation debug="false" targetFramework="4.8" />
    <authentication mode="Windows" />
    <identity impersonate="true" />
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
<%@ Import Namespace="System.Net" %>
<%@ Import Namespace="System.Security.Principal" %>
<!DOCTYPE html>
<html><head><title>CyberQuest S4U Front End</title></head><body><pre>
CyberQuest constrained-delegation front-end
Front-end authenticated principal: <%= Server.HtmlEncode(Context.User.Identity.Name) %>
Front-end worker process identity: <%= Server.HtmlEncode(WindowsIdentity.GetCurrent().Name) %>
<%
try {
    string delegatedPrincipal = "";
    string apiBody = "";
    using (WindowsImpersonationContext impersonation = ((WindowsIdentity)Context.User.Identity).Impersonate()) {
        HttpWebRequest request = (HttpWebRequest)WebRequest.Create("http://cq-api.cq-lab.test/whoami.aspx");
        request.Method = "GET";
        request.UseDefaultCredentials = true;
        request.PreAuthenticate = true;
        request.Timeout = 7000;
        using (HttpWebResponse response = (HttpWebResponse)request.GetResponse()) {
            using (System.IO.StreamReader reader = new System.IO.StreamReader(response.GetResponseStream())) {
                apiBody = reader.ReadToEnd();
            }
            delegatedPrincipal = response.StatusCode.ToString();
        }
    }
    Response.Write("\nBackend HTTP status: " + Server.HtmlEncode(delegatedPrincipal) + "\n");
    Response.Write(Server.HtmlEncode(apiBody));
} catch (WebException error) {
    string status = error.Response is HttpWebResponse ? ((int)((HttpWebResponse)error.Response).StatusCode).ToString() : "no HTTP response";
    Response.Write("\nBACK-END DELEGATION FAILED: " + Server.HtmlEncode(status) + " " + Server.HtmlEncode(error.Status.ToString()));
    if (error.Response is HttpWebResponse) error.Response.Close();
}
%>
</pre></body></html>
'@
Set-Content -LiteralPath (Join-Path $sitePath "default.aspx") -Value $page -Encoding UTF8

if (Test-Path "IIS:\AppPools\CQ-FrontPool") { Remove-WebAppPool -Name "CQ-FrontPool" }
New-WebAppPool -Name "CQ-FrontPool" | Out-Null
$credential = Get-Credential -UserName "CQ-LAB\svc.frontend" -Message "Enter the synthetic svc.frontend password you created in the AD seed practical."
if ($credential.UserName -ne "CQ-LAB\svc.frontend") { throw "Use the exact CQ-LAB\svc.frontend lab account." }
$password = $credential.GetNetworkCredential().Password
Set-ItemProperty "IIS:\AppPools\CQ-FrontPool" -Name managedRuntimeVersion -Value "v4.0"
Set-ItemProperty "IIS:\AppPools\CQ-FrontPool" -Name processModel.identityType -Value 3
Set-ItemProperty "IIS:\AppPools\CQ-FrontPool" -Name processModel.userName -Value $credential.UserName
Set-ItemProperty "IIS:\AppPools\CQ-FrontPool" -Name processModel.password -Value $password
Remove-Variable password,credential -ErrorAction SilentlyContinue
icacls $sitePath /grant "IIS_IUSRS:(OI)(CI)(RX)" | Out-Null
if (Get-Website -Name "CQ-FRONT" -ErrorAction SilentlyContinue) { Remove-Website -Name "CQ-FRONT" }
New-Website -Name "CQ-FRONT" -PhysicalPath $sitePath -Port 80 -HostHeader "cq-front.cq-lab.test" -ApplicationPool "CQ-FrontPool" | Out-Null
Set-WebConfigurationProperty -PSPath "IIS:\" -Location "CQ-FRONT" -Filter "system.webServer/security/authentication/anonymousAuthentication" -Name enabled -Value $false
Set-WebConfigurationProperty -PSPath "IIS:\" -Location "CQ-FRONT" -Filter "system.webServer/security/authentication/windowsAuthentication" -Name enabled -Value $true
Set-WebConfigurationProperty -PSPath "IIS:\" -Location "CQ-FRONT" -Filter "system.webServer/security/authentication/windowsAuthentication" -Name useKernelMode -Value $false
Set-WebConfigurationProperty -PSPath "IIS:\" -Location "CQ-FRONT" -Filter "system.webServer/security/authentication/windowsAuthentication" -Name useAppPoolCredentials -Value $true
Start-WebAppPool -Name "CQ-FrontPool"
Start-Website -Name "CQ-FRONT"
Write-Host "CQ-FRONT is hosted on 192.168.77.40 as CQ-LAB\svc.frontend."
Write-Host "The front page impersonates the authenticated lab user and calls CQ-API with default Windows credentials."
Write-Host "Test by signing in to CQ-WIN01 as CQ-LAB\maya.chen and browsing http://cq-front.cq-lab.test/."
