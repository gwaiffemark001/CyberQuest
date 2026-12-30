import unittest
import xml.etree.ElementTree as ET
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
LAB = ROOT / "labs" / "windows-ad"


class WindowsActiveDirectoryLabTests(unittest.TestCase):
    def test_shared_private_network_is_non_forwarding(self):
        network = ET.parse(ROOT / "labs/linux-target/cyberquest-isolated.xml").getroot()
        self.assertEqual(network.findtext("name"), "cyberquest-isolated")
        self.assertEqual(network.find("forward").attrib.get("mode"), "none")
        self.assertEqual(network.find("ip").attrib.get("address"), "192.168.77.1")
        dhcp = network.find("ip/dhcp")
        self.assertIsNotNone(dhcp)
        self.assertEqual(dhcp.find("range").attrib.get("start"), "192.168.77.100")
        self.assertEqual(dhcp.find("range").attrib.get("end"), "192.168.77.150")

    def test_vm_builder_only_uses_the_private_network(self):
        script = (LAB / "create-vms.sh").read_text(encoding="utf-8")
        self.assertIn('NETWORK="cyberquest-isolated"', script)
        self.assertIn('--network "network=$NETWORK,model=e1000e"', script)
        self.assertIn("mode='none'", script)
        self.assertIn("Refusing to overwrite existing VM or disk", script)
        self.assertNotIn("cyberquest-ad-isolated", script)
        self.assertNotIn("10.77.0.", script)

    def test_windows_scripts_share_the_private_dc_address_and_domain(self):
        dc = (LAB / "scripts/Configure-DomainController.ps1").read_text(encoding="utf-8")
        join = (LAB / "scripts/Join-WindowsClient.ps1").read_text(encoding="utf-8")
        seed = (LAB / "scripts/Seed-DemoDirectory.ps1").read_text(encoding="utf-8")
        audit = (LAB / "scripts/Audit-Directory.ps1").read_text(encoding="utf-8")
        self.assertIn("192.168.77.30", dc)
        self.assertIn("192.168.77.30", join)
        self.assertIn("cq-lab.test", dc)
        self.assertIn("cq-lab.test", join)
        self.assertIn("CQ-SOC-Analysts", seed)
        self.assertIn("CQ-Helpdesk", seed)
        self.assertIn("Add-Computer", join)
        self.assertIn("Read-only audit", audit)

    def test_managed_lifecycle_is_restricted_to_the_three_lab_guests(self):
        manager = (LAB / "vmctl.py").read_text(encoding="utf-8")
        self.assertIn('DOMAINS = ("cq-ad-dc", "cq-ad-client", "cq-ad-svc")', manager)
        self.assertIn('NETWORK = "cyberquest-isolated"', manager)
        self.assertIn('forward.get("mode") != "none"', manager)
        self.assertIn('domain == "cq-ad-client" and not has_tpm', manager)
        self.assertIn('--delete-disk', manager)
        self.assertIn('other_domains_using_disk', manager)
        self.assertIn('snapshot-create-as', manager)
        self.assertIn('snapshot-revert', manager)
        self.assertNotIn('"--remove-all-storage"', manager)

    def test_guide_documents_the_real_provisioning_sequence(self):
        guide = (LAB / "README.md").read_text(encoding="utf-8")
        for marker in (
            "create-vms.sh create-dc",
            "create-vms.sh create-client",
            "Configure-DomainController.ps1",
            "Seed-DemoDirectory.ps1",
            "Join-WindowsClient.ps1",
            "Audit-Directory.ps1",
            "192.168.77.30",
            "forward mode none",
        ):
            self.assertIn(marker, guide)


if __name__ == "__main__":
    unittest.main()
