"""Contract tests for CyberQuest Suricata/Snort lesson and local signature."""
from pathlib import Path
import unittest

ROOT = Path(__file__).resolve().parents[1]
MODULE = ROOT / "curriculum" / "soc" / "suricata-snort.md"
RULE = ROOT / "labs" / "soc" / "rules" / "cyberquest-http-marker.rules"


class IDSModuleContractTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.module = MODULE.read_text(encoding="utf-8")
        cls.rule = RULE.read_text(encoding="utf-8")

    def test_module_contains_full_ids_practical(self):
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
            "positive",
            "negative",
            "Suricata",
            "Snort",
        ):
            self.assertIn(required.lower(), self.module.lower())
        self.assertGreater(len(self.module), 9000)

    def test_rule_is_narrow_and_has_unique_local_sid(self):
        for value in (
            "alert http",
            "flow:established,to_server",
            "http.user_agent",
            "CQ-IDS-TRAINING",
            "sid:1000001",
            "rev:1",
        ):
            self.assertIn(value, self.rule)
        self.assertNotIn("drop http", self.rule.lower())


if __name__ == "__main__":
    unittest.main()
