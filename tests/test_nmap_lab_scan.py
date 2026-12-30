"""Safety and parsing tests for the guarded CyberQuest Nmap runner."""
import tempfile
import unittest
from pathlib import Path

from labs.pentest import nmap_lab_scan as scanner


class NmapLabScanTests(unittest.TestCase):
    def test_accepts_explicit_linux_and_windows_lab_addresses(self):
        self.assertEqual(
            scanner.validate_targets(["192.168.77.20", "192.168.77.30"]),
            ["192.168.77.20", "192.168.77.30"],
        )

    def test_rejects_public_other_private_gateway_hostname_and_cidr(self):
        for target in (
            "8.8.8.8",
            "192.168.1.10",
            "10.0.0.5",
            "192.168.77.1",
            "192.168.77.0",
            "192.168.77.255",
            "localhost",
            "cq-ad-dc",
            "192.168.77.0/24",
            "127.0.0.1",
        ):
            with self.subTest(target=target), self.assertRaises(scanner.LabScanError):
                scanner.validate_targets([target])

    def test_rejects_duplicate_and_oversized_target_lists(self):
        with self.assertRaises(scanner.LabScanError):
            scanner.validate_targets(["192.168.77.20", "192.168.77.20"])
        with self.assertRaises(scanner.LabScanError):
            scanner.validate_targets([f"192.168.77.{number}" for number in range(2, 19)])

    def test_command_has_fixed_conservative_options_and_only_approved_targets(self):
        command = scanner.build_command(
            ["192.168.77.20", "192.168.77.30"],
            Path("scan"),
            top_ports=50,
            nmap_path="/usr/bin/nmap",
        )
        self.assertIn("-sT", command)
        self.assertIn("-sV", command)
        self.assertIn("--version-light", command)
        self.assertIn("-T2", command)
        self.assertIn("--max-rate", command)
        self.assertIn("25", command)
        self.assertIn("--top-ports", command)
        self.assertIn("50", command)
        self.assertIn("-oA", command)
        self.assertNotIn("-A", command)
        self.assertNotIn("-sU", command)
        self.assertNotIn("-sS", command)
        self.assertNotIn("--script", command)
        self.assertEqual(command[-2:], ["192.168.77.20", "192.168.77.30"])

    def test_rejects_invalid_top_ports_and_output_stem(self):
        for count in (1, 25, 1000):
            with self.subTest(count=count), self.assertRaises(scanner.LabScanError):
                scanner.build_command(["192.168.77.20"], Path("scan"), top_ports=count)
        with self.assertRaises(scanner.LabScanError):
            scanner.build_command(["192.168.77.20"], Path("../unsafe"))

    def test_parses_nmap_xml_and_extracts_open_ports(self):
        xml = """<nmaprun>
          <host><status state="up"/>
            <address addr="192.168.77.20" addrtype="ipv4"/>
            <ports>
              <port protocol="tcp" portid="22">
                <state state="open" reason="syn-ack"/>
                <service name="ssh" product="OpenSSH" version="9.2"/>
              </port>
              <port protocol="tcp" portid="443">
                <state state="closed" reason="reset"/>
              </port>
            </ports>
          </host>
        </nmaprun>"""
        with tempfile.TemporaryDirectory() as temporary:
            path = Path(temporary) / "scan.xml"
            path.write_text(xml, encoding="utf-8")
            result = scanner.parse_nmap_xml(path, ["192.168.77.20", "192.168.77.30"])
        self.assertEqual(result["hosts_reported"], 1)
        self.assertEqual(result["targets_not_reported"], ["192.168.77.30"])
        self.assertEqual(result["hosts"][0]["ports"][0]["service"], "ssh")
        self.assertEqual(result["hosts"][0]["ports"][0]["version"], "9.2")

    def test_rejects_unexpected_host_in_nmap_xml(self):
        xml = """<nmaprun><host><status state="up"/>
          <address addr="203.0.113.5" addrtype="ipv4"/>
          </host></nmaprun>"""
        with tempfile.TemporaryDirectory() as temporary:
            path = Path(temporary) / "scan.xml"
            path.write_text(xml, encoding="utf-8")
            with self.assertRaises(scanner.LabScanError):
                scanner.parse_nmap_xml(path, ["192.168.77.20"])


if __name__ == "__main__":
    unittest.main()
