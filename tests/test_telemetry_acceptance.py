"""Offline tests for SOC telemetry acceptance and evidence reporting."""
import json
import tempfile
import unittest
from datetime import datetime, timezone
from pathlib import Path

from labs.soc import telemetry_acceptance as telemetry


class TelemetryAcceptanceTests(unittest.TestCase):
    def setUp(self):
        self.now = datetime(2026, 12, 30, 10, 0, tzinfo=timezone.utc)

    def test_wazuh_export_requires_agent_and_rule_context(self):
        events = [
            {
                "timestamp": "2026-12-30T09:55:00Z",
                "agent": {"name": "cq-linux-target", "id": "007"},
                "rule": {"id": "100501", "level": 5},
                "full_log": "CQ-WAZUH-TRAINING-MARKER",
            }
        ]
        report = telemetry.assess_records(
            events,
            "wazuh",
            now=self.now,
            max_age_hours=1,
            expect_marker="CQ-WAZUH-TRAINING-MARKER",
        )
        self.assertEqual(report["status"], "pass")
        self.assertEqual(report["agents_seen"], ["cq-linux-target"])
        self.assertEqual(report["alert_records"], 1)
        self.assertEqual(report["positive_marker_matches"], 1)

    def test_missing_wazuh_fields_fail_schema_acceptance(self):
        report = telemetry.assess_records(
            [{"timestamp": "2026-12-30T09:55:00Z", "rule": {"id": "1"}}],
            "wazuh",
            now=self.now,
        )
        self.assertEqual(report["status"], "fail")
        self.assertEqual(report["records_schema_incomplete"], 1)
        self.assertIn("agent.name", report["missing_field_counts"])

    def test_suricata_alert_requires_signature_and_severity(self):
        good = {
            "timestamp": "2026-12-30T09:58:00Z",
            "event_type": "alert",
            "alert": {"signature": "CyberQuest local marker", "severity": 2},
        }
        report = telemetry.assess_records([good], "suricata", now=self.now)
        self.assertEqual(report["status"], "pass")
        self.assertEqual(report["alert_records"], 1)

        bad = dict(good)
        bad["alert"] = {"signature": "missing severity"}
        failed = telemetry.assess_records([bad], "suricata", now=self.now)
        self.assertEqual(failed["status"], "fail")
        self.assertIn("alert.severity", failed["missing_field_counts"])

    def test_zeek_connection_accepts_epoch_timestamp_and_tuple(self):
        event = {
            "ts": 1798624500.0,
            "uid": "Cq123",
            "id.orig_h": "192.168.77.10",
            "id.resp_h": "192.168.77.20",
            "proto": "tcp",
        }
        report = telemetry.assess_records([event], "zeek-conn", now=self.now)
        self.assertEqual(report["status"], "pass")
        self.assertEqual(report["timestamped_records"], 1)

    def test_zeek_flat_dotted_fields_are_read_correctly(self):
        event = {
            "ts": 1798624500.0,
            "uid": "CqHttp01",
            "id.orig_h": "127.0.0.1",
            "id.resp_h": "127.0.0.1",
            "id.resp_p": 3000,
            "method": "GET",
            "host": "127.0.0.1:3000",
            "uri": "/",
            "user_agent": "CyberQuest-Local-Web-Assessment/1.0",
        }
        report = telemetry.assess_records([event], "zeek-http", now=self.now)
        self.assertEqual(report["status"], "pass")
        self.assertEqual(report["records_schema_complete"], 1)
        self.assertEqual(telemetry.value_at(event, "id.orig_h"), "127.0.0.1")

    def test_freshness_and_negative_control_are_enforced(self):
        event = {
            "timestamp": "2026-12-29T00:00:00Z",
            "event_type": "dns",
            "dns": {"type": "query"},
        }
        report = telemetry.assess_records(
            [event],
            "suricata",
            now=self.now,
            max_age_hours=1,
            reject_marker="FORBIDDEN-TEST",
        )
        self.assertEqual(report["status"], "fail")
        self.assertEqual(report["checks"][-1]["status"], "pass")
        self.assertEqual(report["stale_records"], 1)

    def test_malformed_json_lines_are_reported(self):
        report = telemetry.assess_records(
            [{"timestamp": "2026-12-30T09:55:00Z", "event_type": "flow"}],
            "suricata",
            malformed_lines=[3],
            now=self.now,
        )
        self.assertEqual(report["status"], "fail")
        self.assertEqual(report["records_malformed"], 1)

    def test_file_assessment_hashes_source_and_writes_private_report(self):
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            source = root / "events.jsonl"
            destination = root / "acceptance.json"
            source.write_text(
                json.dumps({
                    "timestamp": "2026-12-30T09:55:00Z",
                    "event_type": "alert",
                    "alert": {"signature": "CQ marker", "severity": 1},
                }) + "\n",
                encoding="utf-8",
            )
            report = telemetry.run_file_assessment(
                source,
                destination,
                "suricata",
                now=self.now,
                expect_marker="CQ marker",
            )
            self.assertEqual(report["status"], "pass")
            self.assertTrue(report["input_sha256"])
            self.assertTrue(report["report_sha256"])
            self.assertTrue(destination.is_file())
            self.assertEqual(destination.stat().st_mode & 0o777, 0o600)

    def test_source_cannot_be_overwritten(self):
        with tempfile.TemporaryDirectory() as temporary:
            source = Path(temporary) / "same.jsonl"
            source.write_text("{}\n", encoding="utf-8")
            with self.assertRaises(telemetry.TelemetryError):
                telemetry.run_file_assessment(source, source, "suricata")

    def test_invalid_adapter_is_refused(self):
        with self.assertRaises(telemetry.TelemetryError):
            telemetry.required_fields("unknown")


if __name__ == "__main__":
    unittest.main()
