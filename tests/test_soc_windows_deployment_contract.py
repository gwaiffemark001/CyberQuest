"""Safety and configuration contracts for live Windows SOC telemetry helpers."""
from pathlib import Path
import unittest

ROOT = Path(__file__).resolve().parents[1]
WINDOWS = ROOT / "labs/soc/windows"


class WindowsSocDeploymentContractTests(unittest.TestCase):
    def test_sysmon_configuration_collects_named_training_events_only(self):
        text = (WINDOWS / "cyberquest-sysmon.xml").read_text(encoding="utf-8")
        for marker in ("<ProcessCreate", "<NetworkConnect", "<FileCreate", "<RegistryEvent", "<DnsQuery"):
            with self.subTest(marker=marker):
                self.assertIn(marker, text)
        self.assertIn("192.168.77.", text)
        self.assertIn("C:\\CQ-SOC-Lab\\", text)
        self.assertIn("cq-lab.test", text)
        self.assertNotIn("<ProcessAccess", text)
        self.assertNotIn("<ImageLoad", text)

    def test_installer_is_snapshot_gated_and_verifies_microsoft_binary(self):
        text = (WINDOWS / "Install-CQSysmon.ps1").read_text(encoding="utf-8")
        for marker in ("[switch]$ConfirmCyberQuestLab", "[switch]$SnapshotVerified",
                       "[switch]$AcceptSysmonEula",
                       "if (-not $ConfirmCyberQuestLab -or -not $SnapshotVerified)",
                       "Get-AuthenticodeSignature", "Microsoft Corporation", "cq-lab.test",
                       "Sysmon64.exe", "-s", "schemaversion"):
            with self.subTest(marker=marker):
                self.assertIn(marker, text)
        self.assertNotIn("Invoke-WebRequest", text)
        self.assertNotIn("DownloadFile", text)

    def test_wazuh_config_helper_is_idempotent_and_keeps_a_backup(self):
        text = (WINDOWS / "Configure-CQWazuhChannels.ps1").read_text(encoding="utf-8")
        self.assertIn("DtdProcessing]::Prohibit", text)
        self.assertIn("XmlResolver = $null", text)
        self.assertIn("SelectNodes", text)
        self.assertIn("Copy-Item", text)
        self.assertIn("WazuhSvc", text)
        self.assertIn("Microsoft-Windows-Sysmon/Operational", text)
        self.assertIn("Microsoft-Windows-PowerShell/Operational", text)
        self.assertNotIn("Clear-EventLog", text)
        self.assertNotIn("wevtutil cl", text)


if __name__ == "__main__":
    unittest.main()
