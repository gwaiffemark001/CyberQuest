"""Contract tests for the complete CyberQuest threat-intelligence and hunting module."""
from pathlib import Path
import unittest

ROOT = Path(__file__).resolve().parents[1]
MODULE = ROOT / "curriculum" / "soc" / "threat-intelligence-and-hunting.md"
IOC_TOOL = ROOT / "labs" / "soc" / "threat_intel" / "ioc_hunt.py"
IOC_README = ROOT / "labs" / "soc" / "threat_intel" / "README.md"
QUERY_WORKBOOK = ROOT / "labs" / "soc" / "QUERY_WORKBOOK.md"


class ThreatHuntingContractTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.module = MODULE.read_text(encoding="utf-8")

    def test_module_has_three_detailed_lessons_and_required_practice_sections(self):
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
        ):
            self.assertIn(required.lower(), self.module.lower())
        self.assertGreater(len(self.module), 9000)

    def test_practical_assets_exist_and_are_linked(self):
        self.assertTrue(IOC_TOOL.is_file())
        self.assertTrue(IOC_README.is_file())
        self.assertTrue(QUERY_WORKBOOK.is_file())
        self.assertIn("ioc_hunt.py", self.module)
        self.assertIn("QUERY_WORKBOOK.md", self.module)

    def test_external_enrichment_is_not_required(self):
        self.assertIn("performs no dns resolution, reputation lookup or other network request", self.module.lower())
        self.assertIn("external enrichment", self.module.lower())


if __name__ == "__main__":
    unittest.main()
