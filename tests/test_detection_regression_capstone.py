"""Regression tests for the CyberQuest SOC detection engineering capstone."""
import json
import tempfile
import unittest
from pathlib import Path

from labs.soc import case_triage


ROOT = Path(__file__).resolve().parents[1]
FIXTURE = ROOT / "labs/soc/detection-scenarios/regression-events.jsonl"
RULES = ROOT / "labs/soc/rules"


class DetectionRegressionCapstoneTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.fixture_events = [
            json.loads(line)
            for line in FIXTURE.read_text(encoding="utf-8").splitlines()
            if line.strip()
        ]

    def test_sigma_pack_contains_distinct_endpoint_and_identity_analytics(self):
        expected = {
            "cyberquest-process-marker.yml": ("category: process_creation", "CQ-SIGMA-TRAINING-MARKER"),
            "cyberquest-group-membership-change.yml": ("service: security", "4728"),
            "cyberquest-service-install.yml": ("service: system", "7045"),
            "cyberquest-powershell-encoded-command.yml": ("CommandLine|contains", "-EncodedCommand"),
        }
        for filename, markers in expected.items():
            text = (RULES / filename).read_text(encoding="utf-8")
            for marker in markers:
                with self.subTest(filename=filename, marker=marker):
                    self.assertIn(marker, text)

    def test_positive_and_negative_controls_produce_expected_triage_cases(self):
        groups = {
            "windows-security": [0, 1, 2, 3, 4, 8],
            "windows-system": [5],
            "sysmon": [6, 7, 9],
        }
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            inputs = []
            for source, indexes in groups.items():
                path = root / f"{source}.jsonl"
                path.write_text(
                    "\n".join(json.dumps(self.fixture_events[index]) for index in indexes) + "\n",
                    encoding="utf-8",
                )
                inputs.append((source, path))
            report = case_triage.run_triage(inputs, root / "triage.json")

        titles = [case["title"] for case in report["cases"]]
        self.assertTrue(any("Successful authentication" in title for title in titles))
        self.assertIn("Privileged group membership change", titles)
        self.assertIn("New Windows service installation requires validation", titles)
        self.assertTrue(any("Encoded PowerShell" in title for title in titles))
        self.assertIn("Security group membership change", titles)

    def test_sensitive_process_arguments_are_not_copied_to_case_reports(self):
        event = case_triage.normalize_event("sysmon", self.fixture_events[6], 7)
        cases = case_triage.build_cases([event])
        self.assertTrue(cases)
        self.assertNotIn("CQ-SYNTHETIC-NOT-SECRET", json.dumps(cases))
        self.assertEqual(cases[0]["timeline"][0]["parent_process"], "C:\\Windows\\System32\\cmd.exe")

    def test_benign_process_control_does_not_create_a_suspicious_process_case(self):
        event = case_triage.normalize_event("sysmon", self.fixture_events[7], 8)
        self.assertEqual(case_triage.build_cases([event]), [])


if __name__ == "__main__":
    unittest.main()
