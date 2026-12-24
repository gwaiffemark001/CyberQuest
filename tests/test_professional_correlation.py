import json
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SCRIPT = ROOT / "labs" / "professional-scripts" / "correlate-incident.py"
EVIDENCE = ROOT / "labs" / "professional-evidence" / "IR-2026-014"

class ProfessionalCorrelationTests(unittest.TestCase):
    def test_all_four_sources_and_asset_inventory_are_included(self):
        with tempfile.TemporaryDirectory() as temp:
            out = Path(temp) / "report"
            subprocess.run([
                sys.executable, str(SCRIPT), "--evidence", str(EVIDENCE),
                "--year", "2026", "--timezone", "UTC",
                "--window-minutes", "10", "--output-dir", str(out),
            ], check=True, capture_output=True, text=True)
            report = json.loads((out / "correlation.json").read_text())
            types = {event["event_type"] for event in report["timeline"]}
            self.assertTrue({"ssh_failure", "ssh_success", "http_denial", "dns_query", "application_event"} <= types)
            self.assertEqual(len([e for e in report["timeline"] if e["event_type"] == "dns_query"]), 2)
            source = next(row for row in report["source_summary"] if row["source_ip"] == "198.51.100.35")
            self.assertEqual(source["ssh_failures"], 4)
            self.assertEqual(source["max_ssh_failures_in_window"], 4)
            self.assertTrue(source["success_after_three_or_more_failures"])
            self.assertEqual(source["dns_queries"], 1)
            self.assertIsNone(source["asset_context"])
            self.assertEqual(report["asset_inventory"]["192.0.2.10"]["hostname"], "edge-web")
            self.assertIn("correlation-summary.md", [p.name for p in out.iterdir()])

    def test_yearless_syslog_timezone_is_explicit(self):
        result = subprocess.run([
            sys.executable, str(SCRIPT), "--evidence", str(EVIDENCE),
            "--year", "2026", "--timezone", "UTC",
            "--window-minutes", "0",
        ], capture_output=True, text=True)
        self.assertNotEqual(result.returncode, 0)

if __name__ == "__main__":
    unittest.main()
