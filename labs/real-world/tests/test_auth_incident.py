import json
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
EVIDENCE = ROOT / "evidence" / "auth-incident"
SCRIPT = ROOT / "scripts" / "analyze_auth_incident.py"

class AuthIncidentTests(unittest.TestCase):
    def test_parser_counts_and_preserves_uncertainty(self):
        with tempfile.TemporaryDirectory() as temp:
            output = Path(temp) / "report.json"
            result = subprocess.run([
                sys.executable, str(SCRIPT),
                "--auth", str(EVIDENCE / "auth.log"),
                "--nginx", str(EVIDENCE / "nginx_access.log"),
                "--output", str(output),
            ], check=True, capture_output=True, text=True)
            report = json.loads(output.read_text())
            self.assertEqual(report["auth"]["failed_total"], 9)
            self.assertEqual(report["auth"]["failed_by_source"]["192.0.2.44"], 6)
            self.assertEqual(report["auth"]["failed_by_source"]["198.51.100.27"], 3)
            self.assertEqual(report["auth"]["failed_by_account"]["analyst"], 2)
            self.assertEqual(len(report["auth"]["accepted_events"]), 1)
            self.assertEqual(report["auth"]["accepted_events"][0]["ip"], "203.0.113.18")
            self.assertEqual(report["nginx"]["requests_total"], 7)
            self.assertTrue(any("Syslog timestamps" in x for x in report["interpretation_limits"]))
            self.assertIn("Wrote", result.stdout)

if __name__ == "__main__":
    unittest.main()
