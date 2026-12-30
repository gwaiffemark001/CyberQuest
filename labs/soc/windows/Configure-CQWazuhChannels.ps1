#requires -RunAsAdministrator
[CmdletBinding()]
param(
    [string]$AgentConfigPath = "C:\Program Files (x86)\ossec-agent\ossec.conf",
    [switch]$ConfirmCyberQuestLab,
    [switch]$SnapshotVerified
)

$ErrorActionPreference = "Stop"
$allowedHosts = @("CQ-WIN01", "CQ-DC01", "CQ-AD-SVC")
if (-not $ConfirmCyberQuestLab -or -not $SnapshotVerified) {
    throw "Refusing to edit the Wazuh agent. Confirm the cq-lab.test disposable VM and verify its snapshot first."
}
if ($env:COMPUTERNAME.ToUpperInvariant() -notin $allowedHosts) {
    throw "This configuration helper is restricted to CyberQuest Windows lab hosts. Current host: $env:COMPUTERNAME"
}
$computer = Get-CimInstance -ClassName Win32_ComputerSystem
if ($computer.Domain -ine "cq-lab.test") {
    throw "The machine must be joined to cq-lab.test. Current domain/workgroup: $($computer.Domain)"
}

$configPath = (Resolve-Path -LiteralPath $AgentConfigPath).Path
$configItem = Get-Item -LiteralPath $configPath
if ($configItem.PSIsContainer -or ($configItem.Attributes -band [IO.FileAttributes]::ReparsePoint)) {
    throw "AgentConfigPath must be a regular file, not a directory or reparse point."
}
$null = Get-Service -Name "WazuhSvc" -ErrorAction Stop

$settings = New-Object System.Xml.XmlReaderSettings
$settings.DtdProcessing = [System.Xml.DtdProcessing]::Prohibit
$settings.XmlResolver = $null
$reader = [System.Xml.XmlReader]::Create($configPath, $settings)
$document = New-Object System.Xml.XmlDocument
$document.XmlResolver = $null
try {
    $document.Load($reader)
}
finally {
    $reader.Dispose()
}
if ($document.DocumentElement.Name -ne "ossec_config") {
    throw "The Wazuh agent configuration root must be ossec_config."
}

$channels = @(
    "Microsoft-Windows-Sysmon/Operational",
    "Microsoft-Windows-PowerShell/Operational"
)
$added = @()
foreach ($channel in $channels) {
    $existing = $document.SelectNodes("/ossec_config/localfile[location='$channel']")
    if ($existing.Count -gt 0) {
        continue
    }
    $localFile = $document.CreateElement("localfile")
    $location = $document.CreateElement("location")
    $location.InnerText = $channel
    $format = $document.CreateElement("log_format")
    $format.InnerText = "eventchannel"
    [void]$localFile.AppendChild($location)
    [void]$localFile.AppendChild($format)
    [void]$document.DocumentElement.AppendChild($localFile)
    $added += $channel
}

if ($added.Count -eq 0) {
    Write-Host "Both CyberQuest event channels are already configured. No file changes or service restart were made."
    exit 0
}

$stamp = (Get-Date).ToUniversalTime().ToString("yyyyMMddTHHmmssfffZ")
$backupPath = "$configPath.cyberquest-$stamp.bak"
$tempPath = "$configPath.cyberquest-$stamp.tmp"
Copy-Item -LiteralPath $configPath -Destination $backupPath -ErrorAction Stop

$writerSettings = New-Object System.Xml.XmlWriterSettings
$writerSettings.Indent = $true
$writerSettings.Encoding = New-Object System.Text.UTF8Encoding($false)
$writerSettings.OmitXmlDeclaration = $false
$writer = [System.Xml.XmlWriter]::Create($tempPath, $writerSettings)
try {
    $document.Save($writer)
}
finally {
    $writer.Dispose()
}

try {
    Move-Item -LiteralPath $tempPath -Destination $configPath -Force
}
catch {
    Remove-Item -LiteralPath $tempPath -Force -ErrorAction SilentlyContinue
    throw "Could not replace the Wazuh config. The original remains backed up at $backupPath. Details: $($_.Exception.Message)"
}

Restart-Service -Name "WazuhSvc"
$service = Get-Service -Name "WazuhSvc"
if ($service.Status -ne "Running") {
    throw "WazuhSvc did not return to Running. Restore the backup at $backupPath and inspect ossec.log."
}

Write-Host "Added event channels: $($added -join ', ')"
Write-Host "Backup: $backupPath"
Write-Host "WazuhSvc: $($service.Status)"
Write-Host "Verify a fresh marker event in the Wazuh dashboard; a running service alone does not prove ingestion."
