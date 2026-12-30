#requires -RunAsAdministrator
[CmdletBinding()]
param(
    [Parameter(Mandatory = $true)]
    [ValidateNotNullOrEmpty()]
    [string]$SysmonPath,
    [switch]$ConfirmCyberQuestLab,
    [switch]$SnapshotVerified,
    [switch]$AcceptSysmonEula
)

$ErrorActionPreference = "Stop"
$allowedHosts = @("CQ-WIN01", "CQ-DC01", "CQ-AD-SVC")

if (-not $ConfirmCyberQuestLab -or -not $SnapshotVerified) {
    throw "Refusing to install. Confirm the cq-lab.test disposable VM and verify its snapshot first."
}
if (-not $AcceptSysmonEula) {
    throw "Read the Microsoft Sysinternals Sysmon license, then pass -AcceptSysmonEula explicitly."
}
if ($env:COMPUTERNAME.ToUpperInvariant() -notin $allowedHosts) {
    throw "This installer is restricted to CQ-WIN01, CQ-DC01 or CQ-AD-SVC. Current host: $env:COMPUTERNAME"
}

$computer = Get-CimInstance -ClassName Win32_ComputerSystem
if ($computer.Domain -ine "cq-lab.test") {
    throw "The machine must be joined to cq-lab.test. Current domain/workgroup: $($computer.Domain)"
}

$resolvedBinary = (Resolve-Path -LiteralPath $SysmonPath).Path
$binaryInfo = Get-Item -LiteralPath $resolvedBinary
if ($binaryInfo.PSIsContainer -or ($binaryInfo.Attributes -band [IO.FileAttributes]::ReparsePoint)) {
    throw "SysmonPath must be an ordinary local executable file, not a directory or reparse point."
}
if ([IO.Path]::GetFileName($resolvedBinary) -ine "Sysmon64.exe") {
    throw "SysmonPath must identify the Microsoft Sysmon64.exe executable."
}
$signature = Get-AuthenticodeSignature -LiteralPath $resolvedBinary
if ($signature.Status -ne "Valid" -or -not $signature.SignerCertificate.Subject.Contains("Microsoft Corporation")) {
    throw "Sysmon must have a valid Microsoft Corporation Authenticode signature. No installation was attempted."
}

$configPath = Join-Path $PSScriptRoot "cyberquest-sysmon.xml"
if (-not (Test-Path -LiteralPath $configPath -PathType Leaf)) {
    throw "The CyberQuest Sysmon configuration file is missing: $configPath"
}
[xml]$config = Get-Content -LiteralPath $configPath -Raw
if ($config.DocumentElement.Name -ne "Sysmon" -or -not $config.Sysmon.schemaversion) {
    throw "The Sysmon XML configuration is missing its root element or schema version."
}
$schemaVersion = [string]$config.Sysmon.schemaversion
$schemaOutput = (& $resolvedBinary -s 2>&1 | Out-String)
if ($LASTEXITCODE -ne 0 -or -not $schemaOutput.Contains('schemaversion="' + $schemaVersion + '"')) {
    throw "Installed Sysmon binary does not advertise schema $schemaVersion. Compare its -s output and use a compatible config; do not bypass this check."
}

foreach ($serviceName in @("Sysmon64", "Sysmon")) {
    if (Get-Service -Name $serviceName -ErrorAction SilentlyContinue) {
        throw "A Sysmon service is already installed ($serviceName). Restore the clean VM snapshot or review the existing configuration before proceeding."
    }
}

Write-Host "Installing signed Sysmon64.exe on $env:COMPUTERNAME with the scoped CyberQuest configuration."
& $resolvedBinary -accepteula -i $configPath
if ($LASTEXITCODE -ne 0) {
    throw "Sysmon installation returned exit code $LASTEXITCODE."
}

$service = Get-Service -Name "Sysmon64" -ErrorAction Stop
if ($service.Status -ne "Running") {
    throw "Sysmon64 was installed but is not running. Inspect the Sysmon service and event log before continuing."
}
$channel = Get-WinEvent -ListLog "Microsoft-Windows-Sysmon/Operational" -ErrorAction Stop
if (-not $channel.IsEnabled) {
    throw "The Sysmon Operational event channel exists but is not enabled."
}

Write-Host "Sysmon service: $($service.Status)"
Write-Host "Event channel: $($channel.LogName)"
Write-Host "Configuration schema: $schemaVersion"
Write-Host "Next: generate the harmless marker documented in labs/soc/windows/README.md and verify the expected event records."
