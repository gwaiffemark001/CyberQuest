"""Contract tests for the CyberQuest reporting and retest module."""
from pathlib import Path
import unittest

ROOT = Path(__file__).resolve().parents[1]
MODULE = ROOT / "curriculum" / "pentest" / "reporting-and-retest.md"
TEMPLATE = ROOT / "labs" / "pentest" / "REPORT_TEMPLATE.md"


class ReportingContractTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.module = MODULE.read_text(encoding="utf-8")
        cls.template = TEMPLATE.read_text(encoding="utf-8")

    def test_module_has_full_reporting_lifecycle(self):
        for required in (
            "Learning outcomes",
            "Technical model",
            "Lesson 1",
            "Lesson 2",
            "Lesson 3",
            "Command walkthrough",
            "Guided practical",
            "Independent task",
            "Defensive connection",
            "Evidence and cleanup",
            "Severity",
            "Retest",
        ):
            self.assertIn(required.lower(), self.module.lower())
        self.assertGreater(len(self.module), 8500)

    def test_report_template_contains_reproducibility_and_closeout_fields(self):
        for required in (
            "Executive summary",
            "Scope and methodology",
            "Findings summary",
            "Preconditions",
            "Reproduction",
            "Evidence",
            "Root cause",
            "Remediation",
            "Retest",
            "Limitations",
            "Closeout and cleanup",
        ):
            self.assertIn(required.lower(), self.template.lower())
        self.assertGreater(len(self.template), 3000)


if __name__ == "__main__":
    unittest.main()
