from __future__ import annotations

import csv
import json
import os
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SCRIPTS = ROOT / "labs" / "professional-scripts"


class ProfessionalToolingTests(unittest.TestCase):
    def test_ioc_extractor_is_local_and_preserves_evidence_line_numbers(self):
        script = SCRIPTS / "ioc-extract.py"
        with tempfile.TemporaryDirectory() as temp:
            base = Path(temp)
            source = base / "source.log"
            output = base / "indicators.csv"
            source.write_text(
                "denied 198.51.100.23 for user=alice\n"
                "GET http://portal.example.test/admin from 198.51.100.23\n"
                "invalid 999.999.999.999 and no-such-indicator\n",
                encoding="utf-8",
            )
            completed = subprocess.run(
                [sys.executable, str(script), str(source), "--output", str(output)],
                capture_output=True, text=True, check=True, timeout=5,
            )
            self.assertIn("No network lookups were made", completed.stdout)
            with output.open(newline="", encoding="utf-8") as handle:
                rows = list(csv.DictReader(handle))
            by_key = {(row["indicator_type"], row["indicator"]): row for row in rows}
            self.assertEqual(by_key[("ip", "198.51.100.23")]["count"], "2")
            self.assertEqual(by_key[("ip", "198.51.100.23")]["evidence_lines"], "1;2")
            self.assertIn(("domain", "portal.example.test"), by_key)
            self.assertIn(("url", "http://portal.example.test/admin"), by_key)
            self.assertEqual(by_key[("domain", "portal.example.test")]["count"], "1")
            self.assertNotIn(("ip", "999.999.999.999"), by_key)

    def test_vulnerability_triage_is_transparent_and_deterministic(self):
        script = SCRIPTS / "vulnerability-triage.py"
        register = ROOT / "labs" / "professional-evidence" / "vulnerability-management" / "findings.csv"
        with tempfile.TemporaryDirectory() as temp:
            subprocess.run(
                [sys.executable, str(script), str(register), "--output-dir", temp],
                capture_output=True, text=True, check=True, timeout=5,
            )
            report = Path(temp) / "prioritized-findings.csv"
            with report.open(newline="", encoding="utf-8") as handle:
                rows = list(csv.DictReader(handle))
            self.assertEqual(rows[0]["finding_id"], "SIM-2026-001")
            self.assertEqual(rows[0]["priority"], "P1")
            self.assertEqual(rows[0]["analyst_validation_required"], "yes")
            self.assertTrue((Path(temp) / "prioritized-findings.md").is_file())

    def test_tool_inventory_uses_fixed_non_shell_probes(self):
        script = SCRIPTS / "tool-inventory.py"
        with tempfile.TemporaryDirectory() as temp:
            completed = subprocess.run(
                [sys.executable, str(script), "--output-dir", temp],
                capture_output=True, text=True, check=False, timeout=20,
            )
            self.assertIn("JSON:", completed.stdout)
            report = json.loads((Path(temp) / "tool-inventory.json").read_text(encoding="utf-8"))
            self.assertIn("nmap", {item["name"] for item in report["tools"]})
            self.assertIn("semgrep", {item["name"] for item in report["tools"]})
            self.assertEqual(report["scope"], "Local executable inventory only; no network scans, package installs or external requests.")


if __name__ == "__main__":
    unittest.main()
