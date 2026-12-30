"""Contract tests for the detailed CyberQuest incident-response course and lab."""
from pathlib import Path
import json
import unittest

ROOT = Path(__file__).resolve().parents[1]
MODULE = ROOT / "curriculum" / "soc" / "incident-response-nist-800-61r3.md"
TABLETOP = ROOT / "labs" / "soc" / "IR_TABLETOP.md"
EVENTS = ROOT / "labs" / "soc" / "incident-scenario" / "synthetic-events.jsonl"


class IncidentResponseContractTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.module = MODULE.read_text(encoding="utf-8")
        cls.tabletop = TABLETOP.read_text(encoding="utf-8")
        cls.events = [
            json.loads(line)
            for line in EVENTS.read_text(encoding="utf-8").splitlines()
            if line.strip()
        ]

    def test_curriculum_contains_three_full_lessons(self):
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

    def test_tabletop_separates_synthetic_and_live_evidence(self):
        self.assertIn("synthetic", self.tabletop.lower())
        self.assertIn("live reversible lab", self.tabletop.lower())
        self.assertIn("cq-linux-target", self.tabletop)
        self.assertIn("decision approver", self.tabletop.lower())

    def test_network_action_is_restricted_to_named_guest(self):
        self.assertIn("virsh domif-setlink cq-linux-target", self.tabletop)
        self.assertIn("<INTERFACE_NAME>", self.tabletop)

    def test_scenario_data_is_explicitly_synthetic_and_sequenced(self):
        self.assertEqual(len(self.events), 6)
        self.assertTrue(
            all(event["source"] == "synthetic-tabletop" for event in self.events)
        )
        self.assertEqual(self.events[0]["event_type"], "authentication_failure")
        self.assertEqual(self.events[3]["event_type"], "authentication_success")


if __name__ == "__main__":
    unittest.main()
