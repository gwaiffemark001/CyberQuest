"""Read-only scope and output-safety contracts for the AD exposure inventory."""
from pathlib import Path
import unittest

ROOT = Path(__file__).resolve().parents[1]
SCRIPT = ROOT / "labs/pentest/Get-CQDomainExposure.ps1"
GUIDE = ROOT / "labs/pentest/AD_EXPOSURE_AUDIT.md"


class CQDomainExposureContractTests(unittest.TestCase):
    def test_inventory_is_explicitly_restricted_to_cyberquest_domain(self):
        text = SCRIPT.read_text(encoding="utf-8")
        self.assertIn("cq-lab.test", text)
        self.assertIn("[switch]$ConfirmCyberQuestLab", text)
        self.assertIn("[switch]$SnapshotVerified", text)
        self.assertIn("if (-not $ConfirmCyberQuestLab -or -not $SnapshotVerified)", text)
        self.assertIn("Get-ADDomain", text)

    def test_collects_the_expected_read_only_ad_exposure_categories(self):
        text = SCRIPT.read_text(encoding="utf-8")
        for marker in ("Get-ADGroupMember", "Get-ADUser -LDAPFilter",
                       "servicePrincipalName", "4194304", "TrustedForDelegation",
                       "TrustedToAuthForDelegation", "Get-ADComputer",
                       "Get-ADTrust", "Get-ADDefaultDomainPasswordPolicy"):
            with self.subTest(marker=marker):
                self.assertIn(marker, text)
        self.assertIn("Get-FileHash", text)
        self.assertIn("manifest.json", text)

    def test_never_changes_directory_or_exports_secret_material(self):
        text = SCRIPT.read_text(encoding="utf-8")
        for forbidden in ("Set-ADUser", "Set-ADComputer", "Add-ADGroupMember",
                          "Remove-ADGroupMember", "Get-ADReplAccount",
                          "Invoke-Mimikatz", "Export-Clixml -Path"):
            with self.subTest(forbidden=forbidden):
                self.assertNotIn(forbidden, text)
        self.assertIn("password_or_ticket_material_exported = $false", text)
        self.assertIn("actions_taken = @()", text)

    def test_documentation_explains_scope_and_limitations(self):
        text = GUIDE.read_text(encoding="utf-8")
        self.assertIn("read-only", text.lower())
        self.assertIn("outside the Git repository", text)
        self.assertIn("does not prove exploitability", text)


if __name__ == "__main__":
    unittest.main()
