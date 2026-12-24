from pathlib import Path
import unittest

ROOT = Path(__file__).resolve().parents[1]

class ComposeIsolationPolicyTests(unittest.TestCase):
    def test_both_fixed_ranges_keep_internal_and_loopback_boundaries(self):
        expected = {
            "labs/ranges/office-network/compose.yaml": "127.0.0.1:8088:8080",
            "labs/ranges/blue-team-incident/compose.yaml": "127.0.0.1:8090:8080",
        }
        for relative, published in expected.items():
            text = (ROOT / relative).read_text(encoding="utf-8")
            self.assertIn("internal: true", text, relative)
            self.assertIn(published, text, relative)
            self.assertIn("cap_drop: [ALL]", text, relative)
            self.assertIn("no-new-privileges:true", text, relative)
            self.assertIn("read_only: true", text, relative)
            self.assertIn('user: "65532:65532"', text, relative)
            self.assertNotIn("privileged: true", text.lower(), relative)
            self.assertNotIn("network_mode: host", text.lower(), relative)
            self.assertNotIn("docker.sock", text.lower(), relative)
            self.assertNotIn("pid: host", text.lower(), relative)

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

    def test_workstation_contains_real_tools_and_restricts_live_capture(self):
        dockerfile = (ROOT / "labs/analyst-workstation/Dockerfile").read_text(encoding="utf-8")
        for package in ("bash", "git", "coreutils", "findutils", "grep", "ripgrep", "gawk", "jq", "sqlite3", "yara", "nmap", "tshark", "tcpdump", "python3"):
            self.assertIn(package, dockerfile)
        self.assertIn("USER 65532:65532", dockerfile)
        self.assertIn("chmod -R a-w /lab/evidence", dockerfile)

if __name__ == "__main__":
    unittest.main()
