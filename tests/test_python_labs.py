"""Integration tests for the offline Python labs using isolated temporary copies."""
import hashlib
import json
import shutil
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
LABS = ROOT / "labs" / "python"


class PythonLabTests(unittest.TestCase):
    def run_lab(self, script_name: str, fixtures: list[str]) -> tuple[str, Path]:
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        working = Path(temp.name)
        shutil.copy2(LABS / script_name, working / script_name)
        for fixture in fixtures:
            shutil.copy2(LABS / fixture, working / fixture)
        result = subprocess.run(
            [sys.executable, script_name], cwd=working, text=True,
            capture_output=True, check=False, timeout=10,
        )
        self.assertEqual(result.returncode, 0, msg=result.stderr or result.stdout)
        return result.stdout, working

    def test_text_log_report(self):
        output, work = self.run_lab("lab01_read_write.py", ["sample_auth.log"])
        report = (work / "lab_output" / "auth_summary.txt").read_text(encoding="utf-8")
        self.assertIn("Failed sign-in events:", report)
        self.assertEqual(report, output.split("Report written to")[0])

    def test_csv_summary_counts_rows(self):
        output, work = self.run_lab("lab02_csv_summary.py", ["training_events.csv"])
        report = json.loads((work / "lab_output" / "event_summary.json").read_text(encoding="utf-8"))
        self.assertEqual(report["events_by_result"], {"REVIEW": 2, "OK": 2})
        self.assertIn('"REVIEW": 2', output)

    def test_json_inventory_counts_classifications(self):
        output, work = self.run_lab("lab03_json_inventory.py", ["practice_assets.json"])
        report = (work / "lab_output" / "asset_summary.txt").read_text(encoding="utf-8")
        self.assertIn("Assets reviewed: 4", report)
        self.assertIn("internal: 2", report)
        self.assertIn("training: 1", report)
        self.assertIn("restricted: 1", report)
        self.assertIn("internal: 2", output)

    def test_auth_triage_uses_real_line_breaks(self):
        output, work = self.run_lab("lab04_auth_triage.py", ["sample_auth.log"])
        report = (work / "lab_output" / "auth_triage.txt").read_text(encoding="utf-8")
        self.assertNotIn("\\n", report)
        self.assertIn("Failed events:", report)
        self.assertGreater(len(report.splitlines()), 2)
        self.assertIn("Failed events:", output)

    def test_ioc_frequency_uses_real_line_breaks(self):
        output, work = self.run_lab("lab05_ioc_frequency.py", ["sample_iocs.txt"])
        report = (work / "lab_output" / "ioc_frequency.txt").read_text(encoding="utf-8")
        self.assertNotIn("\\n", report)
        self.assertIn("Unique indicators: 3", report)
        self.assertIn("198.51.100.23: 3", report)
        self.assertGreater(len(report.splitlines()), 3)
        self.assertIn("Unique indicators: 3", output)

    def test_sha256_evidence_hash_matches_standard_library(self):
        output, work = self.run_lab("lab06_evidence_hash.py", ["sample_evidence.txt"])
        expected = hashlib.sha256((work / "sample_evidence.txt").read_bytes()).hexdigest()
        self.assertIn(f"SHA-256: {expected}", output)


if __name__ == "__main__":
    unittest.main(verbosity=2)
