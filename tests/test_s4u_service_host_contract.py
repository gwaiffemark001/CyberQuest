"""Contract tests for the real IIS/Kerberos constrained-delegation practical."""
from pathlib import Path
import unittest

ROOT = Path(__file__).resolve().parents[1]
VMCTL = ROOT / "labs/windows-ad/vmctl.py"
CREATE = ROOT / "labs/windows-ad/create-vms.sh"
JOIN = ROOT / "labs/windows-ad/scripts/Join-S4UServiceHost.ps1"
DNS = ROOT / "labs/windows-ad/scripts/Register-S4UDns.ps1"
FRONT = ROOT / "labs/windows-ad/scripts/Configure-S4UFrontend.ps1"
BACK = ROOT / "labs/windows-ad/scripts/Configure-S4UBackend.ps1"
GUIDE = ROOT / "labs/windows-ad/README_S4U.md"


class S4UServiceHostContractTests(unittest.TestCase):
    def test_service_vm_is_managed_and_attached_to_existing_isolated_network(self):
        vmctl = VMCTL.read_text(encoding="utf-8")
        create = CREATE.read_text(encoding="utf-8")
        self.assertIn('"cq-ad-svc"', vmctl)
        self.assertIn("create-svc", create)
        self.assertIn('create_vm "cq-ad-svc"', create)
        self.assertIn('NETWORK = "cyberquest-isolated"', vmctl)

    def test_join_script_uses_only_private_static_address_and_no_default_route(self):
        text = JOIN.read_text(encoding="utf-8")
        self.assertIn("192.168.77.41", text)
        self.assertIn("192.168.77.30", text)
        self.assertIn("Remove-NetRoute", text)
        self.assertIn("-Restart", text)
        self.assertIn("cq-lab.test", text)

    def test_delegation_is_limited_to_one_backend_spn(self):
        text = DNS.read_text(encoding="utf-8")
        self.assertIn("HTTP/cq-api.cq-lab.test", text)
        self.assertIn("TrustedToAuthForDelegation", text)
        self.assertIn("192.168.77.40", text)
        self.assertIn("192.168.77.41", text)
        self.assertIn("SPN", text)

    def test_frontend_and_backend_are_real_iis_windows_auth_sites(self):
        front = FRONT.read_text(encoding="utf-8")
        backend = BACK.read_text(encoding="utf-8")
        self.assertIn("windowsAuthentication", front)
        self.assertIn("windowsAuthentication", backend)
        self.assertIn('impersonate="true"', front)
        self.assertIn("UseDefaultCredentials", front)
        self.assertIn("CQ-LAB\\svc.frontend", front)
        self.assertIn("CQ-LAB\\svc.backend", backend)
        self.assertIn("cq-api.cq-lab.test", backend)
        self.assertIn("whoami.aspx", backend)
        self.assertIn("Default Web Site", front)
        self.assertIn("Default Web Site", backend)

    def test_practical_requires_three_snapshotted_vms_and_has_positive_negative_controls(self):
        guide = GUIDE.read_text(encoding="utf-8")
        self.assertIn("--domain all", guide)
        self.assertIn("S4U2Self", guide)
        self.assertIn("S4U2Proxy", guide)
        self.assertIn("negative control", guide.lower())
        self.assertIn("Event 4769", guide)
        self.assertIn("kvno HTTP/cq-front.cq-lab.test", guide)
        self.assertIn("KRB5CCNAME", guide)
        self.assertIn("curl --negotiate", guide)
        self.assertIn("CQ-LAB.TEST", guide)
        self.assertIn("HTTP/cq-api.cq-lab.test", guide)


if __name__ == "__main__":
    unittest.main()
