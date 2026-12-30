"""Contract tests for the incident-response playbook and casebook workflow."""
from pathlib import Path
import unittest

ROOT = Path(__file__).resolve().parents[1]
PLAYBOOK = ROOT / "labs/soc/IR_PLAYBOOK_WORKBOOK.md"
CASEBOOK = ROOT / "labs/soc/ir_casebook.py"
CURRICULUM = ROOT / "curriculum/soc/incident-response-nist-800-61r3.md"


class IncidentResponsePlaybookContractTests(unittest.TestCase):
    def test_casebook_is_a_ledger_not_an_automated_response_tool(self):
        code = CASEBOOK.read_text(encoding="utf-8")
        self.assertIn("hash-chained", code)
        self.assertIn("containment_approved", code)
        self.assertIn("containment_executed", code)
        self.assertIn("verification_passed", code)
        self.assertIn("automation_performed", code)
        for forbidden in ("subprocess.run(", "virsh domif-setlink", "passwd -l"):
            with self.subTest(forbidden=forbidden):
                self.assertNotIn(forbidden, code)

    def test_playbook_covers_approval_evidence_recovery_and_close(self):
        text = PLAYBOOK.read_text(encoding="utf-8")
        for term in (
            "alert_validated",
            "evidence_acquired",
            "containment_proposed",
            "containment_approved",
            "containment_executed",
            "containment_verified",
            "eradication_verified",
            "recovery_verified",
            "lessons_logged",
            "incident_closed",
            "verify",
        ):
            with self.subTest(term=term):
                self.assertIn(term, text)

    def test_curriculum_links_to_the_casebook_playbook(self):
        text = CURRICULUM.read_text(encoding="utf-8")
        self.assertIn("IR_PLAYBOOK_WORKBOOK.md", text)


if __name__ == "__main__":
    unittest.main()
