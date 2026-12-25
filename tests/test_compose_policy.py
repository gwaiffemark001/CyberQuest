import json
from pathlib import Path
import unittest

ROOT = Path(__file__).resolve().parents[1]

class ComposeIsolationPolicyTests(unittest.TestCase):
    def test_both_fixed_ranges_keep_internal_and_loopback_boundaries(self):
        expected = {
            "labs/ranges/office-network/compose.yaml": ("127.0.0.1:8088:8080", "cyberquest-office-training-v2"),
            "labs/ranges/blue-team-incident/compose.yaml": ("127.0.0.1:8090:8080", "cyberquest-blue-team-training-v2"),
        }
        for relative, (published, network_name) in expected.items():
            text = (ROOT / relative).read_text(encoding="utf-8")
            self.assertIn("internal: true", text, relative)
            self.assertIn(published, text, relative)
            self.assertIn(f"name: {network_name}", text, relative)
            self.assertIn("cap_drop: [ALL]", text, relative)
            self.assertIn("no-new-privileges:true", text, relative)
            self.assertIn("read_only: true", text, relative)
            self.assertIn('user: "65532:65532"', text, relative)
            self.assertNotIn("privileged: true", text.lower(), relative)
            self.assertNotIn("network_mode: host", text.lower(), relative)
            self.assertNotIn("docker.sock", text.lower(), relative)
            self.assertNotIn("pid: host", text.lower(), relative)


    def test_tauri_bundle_contains_every_analyst_build_context(self):
        config = json.loads((ROOT / "src-tauri/tauri.conf.json").read_text(encoding="utf-8"))
        resources = config["bundle"]["resources"]
        required = {
            "../labs/ranges/": "labs/ranges/",
            "../labs/web-security-lab/": "labs/web-security-lab/",
            "../labs/analyst-workstation/": "labs/analyst-workstation/",
            "../labs/professional-evidence/": "labs/professional-evidence/",
            "../labs/professional-scripts/": "labs/professional-scripts/",
            "../labs/real-world/evidence/auth-incident/": "labs/real-world/evidence/auth-incident/",
            "../labs/real-world/scripts/": "labs/real-world/scripts/",
        }
        for source, destination in required.items():
            self.assertEqual(resources.get(source), destination)
        dockerfile = (ROOT / "labs/analyst-workstation/Dockerfile").read_text(encoding="utf-8")
        for source in (
            "labs/professional-evidence/",
            "labs/professional-scripts/",
            "labs/real-world/evidence/auth-incident/",
            "labs/real-world/scripts/",
            "labs/ranges/office-network/analyst/network-check.py",
            "labs/ranges/blue-team-incident/analyst/network-check.py",
        ):
            self.assertIn(source, dockerfile)


    def test_windows_ad_network_is_private_and_has_no_forwarding(self):
        import xml.etree.ElementTree as ET
        network = ET.parse(ROOT / "labs/windows-ad/network.xml").getroot()
        self.assertEqual(network.findtext("name"), "cyberquest-ad-isolated")
        self.assertIsNotNone(network.find("bridge[@name='virbr-cqad']"))
        self.assertIsNone(network.find("forward"))
        address = network.find("ip")
        self.assertIsNotNone(address)
        self.assertEqual(address.get("address"), "10.77.0.1")
        self.assertEqual(address.get("netmask"), "255.255.255.0")
        dhcp_range = address.find("dhcp/range")
        self.assertIsNotNone(dhcp_range)
        self.assertEqual(dhcp_range.get("start"), "10.77.0.100")
        self.assertEqual(dhcp_range.get("end"), "10.77.0.199")
        script = (ROOT / "labs/windows-ad/scripts/cyberquest-ad-lab.sh").read_text(encoding="utf-8")
        self.assertIn("grep -Eiq '<forward", script)
        self.assertIn('network=$NETWORK_NAME,model=e1000', script)
        self.assertNotIn("network=default", script)
        self.assertNotIn("network=host", script)

    def test_superseded_per_range_analyst_dockerfiles_are_removed(self):
        self.assertFalse((ROOT / "labs/ranges/office-network/analyst/Dockerfile").exists())
        self.assertFalse((ROOT / "labs/ranges/blue-team-incident/analyst/Dockerfile").exists())

    def test_analyst_service_builds_shared_real_workstation(self):
        for relative, lab_id in [
            ("labs/ranges/office-network/compose.yaml", "office-network"),
            ("labs/ranges/blue-team-incident/compose.yaml", "blue-team-incident"),
        ]:
            text = (ROOT / relative).read_text(encoding="utf-8")
            self.assertIn("dockerfile: labs/analyst-workstation/Dockerfile", text)
            self.assertIn(f"CQ_RANGE: {lab_id}", text)
            self.assertIn("image: cyberquest/", text)

    def test_analyst_build_context_excludes_generated_artifacts(self):
        ignored = set((ROOT / ".dockerignore").read_text(encoding="utf-8").splitlines())
        for path in (
            "/.git",
            "/.github",
            "/node_modules",
            "/dist-desktop",
            "/src-tauri/target",
            "/test-results",
            "/playwright-report",
        ):
            with self.subTest(path=path):
                self.assertIn(path, ignored)

    def test_workstation_contains_real_tools_and_restricts_live_capture(self):
        dockerfile = (ROOT / "labs/analyst-workstation/Dockerfile").read_text(encoding="utf-8")
        for package in ("bash", "git", "coreutils", "findutils", "grep", "ripgrep", "gawk", "jq", "sqlite3", "yara", "nmap", "tshark", "tcpdump", "python3"):
            self.assertIn(package, dockerfile)
        self.assertIn("USER 65532:65532", dockerfile)
        self.assertIn("chmod -R a-w /lab/evidence", dockerfile)

if __name__ == "__main__":
    unittest.main()
