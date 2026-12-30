"""Contract tests for the detailed CyberQuest web/API testing lessons."""
from pathlib import Path
import unittest

ROOT = Path(__file__).resolve().parents[1]
MODULE = ROOT / "curriculum" / "pentest" / "web-application-api-testing.md"
WORKSHEET = ROOT / "labs" / "juice-shop" / "WORKSHEETS.md"


class WebApiModuleContractTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.module = MODULE.read_text(encoding="utf-8")
        cls.worksheet = WORKSHEET.read_text(encoding="utf-8")

    def test_module_contains_three_detailed_lessons(self):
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
            "CORS",
            "CSRF",
            "BOLA",
            "ffuf",
            "127.0.0.1:3000",
        ):
            self.assertIn(required.lower(), self.module.lower())
        self.assertGreater(len(self.module), 9000)

    def test_full_juice_shop_worksheets_exist(self):
        self.assertGreater(len(self.worksheet), 8000)
        self.assertIn("127.0.0.1:3000", self.worksheet)
        self.assertIn("Evidence record", self.worksheet)
        self.assertIn("XXE", self.worksheet)
        self.assertIn("SSRF", self.worksheet)


if __name__ == "__main__":
    unittest.main()
