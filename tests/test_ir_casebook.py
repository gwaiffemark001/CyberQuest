"""State-machine, approval and integrity tests for the SOC incident casebook."""
import json
import tempfile
import unittest
from pathlib import Path

from labs.soc import ir_casebook


class IncidentCasebookTests(unittest.TestCase):
    def setUp(self):
        self.temporary = tempfile.TemporaryDirectory()
        self.root = Path(self.temporary.name)
        self.case_dir = self.root / "CQ-IR-TEST"
        ir_casebook.create_case(
            self.case_dir, "CQ-IR-TEST", "live-lab",
            "Synthetic authentication investigation", "SOC lead",
            ["cq-linux-target", "cq-ir-demo"],
        )
        self._validate_alert()
        self._declare_incident()

    def tearDown(self):
        self.temporary.cleanup()

    def _validate_alert(self, outcome="confirmed"):
        ir_casebook.append_event(
            self.case_dir, "alert_validated", "SOC analyst",
            {
                "alert_reference": "CQ-ALERT-001",
                "raw_event_reference": "security:record-12",
                "validation_outcome": outcome,
            },
        )

    def _declare_incident(self):
        ir_casebook.append_event(
            self.case_dir, "incident_declared", "Incident commander",
            {
                "decision_criteria": "Unexpected successful access after a controlled failure sequence",
                "severity": "medium",
                "impact": "Synthetic account in a disposable VM",
            },
        )

    def test_containment_requires_proposal_approval_execution_and_verification(self):
        proposed = {
            "target": "cq-ir-demo on cq-linux-target",
            "rationale": "Suspicious login sequence",
            "side_effects": "The test user may be needed by a scheduled exercise",
            "verification_plan": "Check account state and separate administrator access",
        }
        ir_casebook.append_event(
            self.case_dir, "containment_proposed", "SOC analyst", proposed,
            action_id="lock-test-user",
        )
        with self.assertRaises(ir_casebook.CasebookError):
            ir_casebook.append_event(
                self.case_dir, "containment_executed", "Lab operator",
                {"execution_result": "attempted"}, action_id="lock-test-user",
            )
        ir_casebook.append_event(
            self.case_dir, "containment_approved", "SOC recorder", {},
            action_id="lock-test-user", approver="Lab owner",
            approval_reference="CQ-CHANGE-TEST-1",
        )
        ir_casebook.append_event(
            self.case_dir, "containment_executed", "Lab operator",
            {"execution_result": "Password lock executed on the named synthetic account"},
            action_id="lock-test-user",
        )
        ir_casebook.append_event(
            self.case_dir, "containment_verified", "Second analyst",
            {"verification_passed": True, "verification_evidence": "Password state locked; other user remains functional"},
            action_id="lock-test-user",
        )
        result = ir_casebook.verify_case(self.case_dir)
        self.assertTrue(result["actions"]["lock-test-user"]["verified"])

    def test_resolved_closure_requires_eradication_recovery_and_lessons(self):
        with self.assertRaises(ir_casebook.CasebookError):
            ir_casebook.append_event(
                self.case_dir, "incident_closed", "Incident commander",
                {"disposition": "resolved"},
            )
        ir_casebook.append_event(
            self.case_dir, "eradication_verified", "Investigator",
            {"root_cause": "Unsafe group-writable lab script", "retest_result": "pass"},
        )
        ir_casebook.append_event(
            self.case_dir, "recovery_verified", "Service owner",
            {"service": "cq-lab-maintenance", "benign_control_passed": True, "monitoring_window": "30 minutes"},
        )
        ir_casebook.append_event(
            self.case_dir, "lessons_logged", "SOC lead",
            {"actions": [{"action": "Add regression fixture", "owner": "Detection engineer", "due_date": "2027-01-15"}]},
        )
        ir_casebook.append_event(
            self.case_dir, "incident_closed", "Incident commander",
            {"disposition": "resolved"},
        )
        result = ir_casebook.verify_case(self.case_dir)
        self.assertTrue(result["closed"])
        self.assertEqual(result["disposition"], "resolved")

    def test_evidence_is_hashed_and_later_changes_are_detected(self):
        evidence = self.case_dir / "evidence" / "auth.jsonl"
        evidence.write_text('{"event":"synthetic"}\n', encoding="utf-8")
        ir_casebook.append_event(
            self.case_dir, "evidence_acquired", "Investigator",
            {"source": "cq-linux-target", "description": "Bounded authentication export", "acquisition_method": "journal export"},
            evidence_path="evidence/auth.jsonl",
        )
        result = ir_casebook.verify_case(self.case_dir)
        self.assertEqual(result["events_verified"], 3)
        evidence.write_text('{"event":"changed"}\n', encoding="utf-8")
        with self.assertRaises(ir_casebook.CasebookError):
            ir_casebook.verify_case(self.case_dir)

    def test_evidence_symlink_is_rejected(self):
        external = self.root / "outside.jsonl"
        external.write_text("{}\n", encoding="utf-8")
        (self.case_dir / "evidence" / "linked.jsonl").symlink_to(external)
        with self.assertRaises(ir_casebook.CasebookError):
            ir_casebook.append_event(
                self.case_dir, "evidence_acquired", "Investigator",
                {"source": "lab", "description": "Must reject link", "acquisition_method": "copy"},
                evidence_path="evidence/linked.jsonl",
            )

    def test_false_positive_closure_requires_benign_validation(self):
        other = self.root / "CQ-IR-BENIGN"
        ir_casebook.create_case(other, "CQ-IR-BENIGN", "synthetic", "Benign event", "SOC lead", ["synthetic dataset"])
        ir_casebook.append_event(
            other, "alert_validated", "Analyst",
            {"alert_reference": "CQ-ALERT-BENIGN", "raw_event_reference": "synthetic:1", "validation_outcome": "confirmed"},
        )
        with self.assertRaises(ir_casebook.CasebookError):
            ir_casebook.append_event(
                other, "incident_closed", "Commander",
                {"disposition": "false_positive", "false_positive_rationale": "No hostile behaviour"},
            )

    def test_ledger_hash_chain_detects_tampering(self):
        ledger = self.case_dir / "events.jsonl"
        events = ledger.read_text(encoding="utf-8").splitlines()
        first = json.loads(events[0])
        first["details"]["alert_reference"] = "CHANGED"
        events[0] = json.dumps(first)
        ledger.write_text("\n".join(events) + "\n", encoding="utf-8")
        with self.assertRaises(ir_casebook.CasebookError):
            ir_casebook.verify_case(self.case_dir)


if __name__ == "__main__":
    unittest.main()
