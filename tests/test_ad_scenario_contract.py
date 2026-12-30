"""Static safety/contract checks for the guarded CyberQuest AD scenario scripts."""
from pathlib import Path
import unittest

ROOT = Path(__file__).resolve().parents[1]
SEED = ROOT / "labs" / "windows-ad" / "scripts" / "Seed-ADSecurityScenarios.ps1"
RESET = ROOT / "labs" / "windows-ad" / "scripts" / "Reset-ADSecurityScenarios.ps1"
WORKSHEET = ROOT / "labs" / "windows-ad" / "AD_ATTACK_PATH_WORKSHEET.md"


class ActiveDirectoryScenarioContractTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.seed = SEED.read_text(encoding="utf-8")
        cls.reset = RESET.read_text(encoding="utf-8")
        cls.worksheet = WORKSHEET.read_text(encoding="utf-8")

    def test_seed_requires_lab_and_snapshot_confirmation(self):
        self.assertIn("[switch]$ConfirmCyberQuestLab", self.seed)
        self.assertIn("[switch]$SnapshotVerified", self.seed)
        self.assertIn('$domain.DNSRoot -ne "cq-lab.test"', self.seed)

    def test_seed_uses_dedicated_ou_and_named_synthetic_accounts(self):
        self.assertIn('Name "LabScenarios"', self.seed)
        for name in ("svc.web", "svc.legacy", "svc.frontend", "svc.backend"):
            self.assertIn(f'"{name}"', self.seed)

    def test_seed_creates_expected_directory_scenarios(self):
        for marker in (
            "ServicePrincipalNames",
            "DoesNotRequirePreAuth",
            "TrustedToAuthForDelegation",
            "TrustedForDelegation",
            "msDS-AllowedToActOnBehalfOfOtherIdentity",
            "CQ-LAB-CHANGEABLE",
            "WriteProperty",
        ):
            self.assertIn(marker, self.seed)

    def test_reset_reverses_directory_settings_and_disables_lab_accounts(self):
        for marker in (
            "DoesNotRequirePreAuth $false",
            "TrustedToAuthForDelegation $false",
            "TrustedForDelegation $false",
            "msDS-AllowedToActOnBehalfOfOtherIdentity",
            "RemoveAccessRuleSpecific",
            "Disable-ADAccount",
        ):
            self.assertIn(marker, self.reset)

    def test_worksheet_scopes_impacts_to_cyberquest_domain(self):
        self.assertIn("cq-lab.test", self.worksheet)
        self.assertIn("192.168.77.30", self.worksheet)
        self.assertIn("impacket-GetUserSPNs", self.worksheet)
        self.assertIn("impacket-GetNPUsers", self.worksheet)
        self.assertIn("Reset-ADSecurityScenarios.ps1", self.worksheet)


    def test_scripts_exist_and_worksheet_references_them(self):
        self.assertTrue(SEED.is_file())
        self.assertTrue(RESET.is_file())
        self.assertIn("Seed-ADSecurityScenarios.ps1", self.worksheet)
        self.assertIn("Reset-ADSecurityScenarios.ps1", self.worksheet)

    def test_seed_restricts_spns_and_acl_to_named_lab_targets(self):
        self.assertIn("HTTP/cq-web.cq-lab.test", self.seed)
        self.assertIn("HTTP/cq-api.cq-lab.test", self.seed)
        self.assertIn("CQ-LAB-CHANGEABLE", self.seed)
        self.assertNotIn("Domain Admins", self.seed)

if __name__ == "__main__":
    unittest.main()
