"""Tests for scope-aware real Nmap command construction and port controls."""
import json
import tempfile
import unittest
from datetime import datetime, timezone
from pathlib import Path

from labs.pentest import scoped_nmap_scan as scan
from labs.pentest import engagement_scope

NOW = datetime(2026, 12, 30, 12, 0, tzinfo=timezone.utc)


def scope_file(root):
    value = {
        "schema_version": 1, "engagement_id": "CQ-LOCAL-2026-001", "authorised_by": "Owner",
        "authorization_reference": "CQ-LOCAL-APPROVAL", "valid_from_utc": "2026-12-01T00:00:00Z",
        "valid_until_utc": "2027-12-01T00:00:00Z", "allowed_networks": ["192.168.77.0/24"],
        "excluded_addresses": ["192.168.77.1"], "allowed_tcp_ports": [22, 80, 443, 445],
        "allowed_udp_ports": [53, 123],
        "limits": {"max_targets": 8, "max_http_requests": 10, "request_delay_ms": 0,
                   "nmap_max_rate": 30, "max_ports_per_scan": 4}, "web_targets": [],
    }
    path = root / "scope.json"
    path.write_text(json.dumps(value))
    return path


class ScopedNmapTests(unittest.TestCase):
    def test_accepts_only_explicit_in_scope_addresses(self):
        with tempfile.TemporaryDirectory() as temporary:
            path = scope_file(Path(temporary))
            current = engagement_scope.load_scope(path, now=NOW)
            self.assertEqual(scan.validate_targets(current, ["192.168.77.20", "192.168.77.30"]),
                             ["192.168.77.20", "192.168.77.30"])
            for target in ("192.168.78.20", "192.168.77.1", "labhost"):
                with self.subTest(target=target), self.assertRaises(scan.ScopedNmapError):
                    scan.validate_targets(current, [target])

    def test_command_profiles_are_fixed_and_no_arbitrary_arguments_exist(self):
        cmd = scan.build_command(["192.168.77.20"], Path("/tmp/cq/scan"), "service", [22, 445], 20)
        self.assertIn("-sV", cmd)
        self.assertIn("--version-light", cmd)
        self.assertIn("-T2", cmd)
        self.assertNotIn("--script", cmd)
        self.assertEqual(cmd[-1], "192.168.77.20")
        udp = scan.build_command(["192.168.77.20"], Path("/tmp/cq/scan"), "udp", [53], 20)
        self.assertIn("-sU", udp)

    def test_rejects_unapproved_ports_duplicate_ports_and_unbounded_profiles(self):
        with self.assertRaises(scan.ScopedNmapError):
            scan.parse_ports("1,22", [22, 80], "allowed_tcp_ports")
        with self.assertRaises(scan.ScopedNmapError):
            scan.parse_ports("22,22", [22, 80], "allowed_tcp_ports")
        with self.assertRaises(scan.ScopedNmapError):
            scan.build_command(["192.168.77.20"], Path("scan"), "arbitrary", [22], 20)

    def test_run_requires_acknowledgement_before_scope_or_tool_access(self):
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            path = scope_file(root)
            with self.assertRaises(scan.ScopedNmapError):
                scan.run_scan(path, ["192.168.77.20"], root / "out", profile="connect",
                              ports_raw="22", acknowledge_authorization=False)


if __name__ == "__main__":
    unittest.main()
