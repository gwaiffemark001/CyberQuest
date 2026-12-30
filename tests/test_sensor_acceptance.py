"""Tests for live Zeek/Suricata sensor marker acceptance using synthetic JSONL."""
import json
import tempfile
import unittest
from datetime import datetime, timezone
from pathlib import Path

from labs.soc.sensor import sensor_acceptance as sensor

MARKER = "CQ-SOC-LIVE-MARKER"
NOW = datetime(2026, 12, 30, 10, 5, tzinfo=timezone.utc)


def zeek_event(marker=True, timestamp=1798624800.0):
    return {"ts": timestamp, "uid": "Cx001", "id.orig_h": "192.168.77.20",
            "id.resp_h": "192.168.77.41", "id.resp_p": 80, "method": "GET",
            "host": "cq-api.cq-lab.test", "uri": "/whoami.aspx",
            "user_agent": MARKER if marker else "Mozilla/5.0"}


def suricata_event(marker=True, timestamp="2026-12-30T10:00:00Z"):
    return {"timestamp": timestamp, "event_type": "alert",
            "alert": {"signature": "CyberQuest SOC live sensor HTTP marker" if marker else "Benign training event", "severity": 3},
            "src_ip": "192.168.77.20", "dest_ip": "192.168.77.41"}


class SensorAcceptanceTests(unittest.TestCase):
    def test_requires_recent_marker_from_both_zeek_and_suricata(self):
        report = sensor.assess([zeek_event()], [suricata_event()], now=NOW, window_seconds=600)
        self.assertEqual(report["status"], "pass")
        self.assertEqual(report["zeek"]["fresh_marker_matches"], 1)
        self.assertEqual(report["suricata"]["fresh_marker_alerts"], 1)

    def test_missing_one_sensor_is_partial_and_missing_both_fails(self):
        partial = sensor.assess([zeek_event()], [suricata_event(False)], now=NOW)
        self.assertEqual(partial["status"], "partial")
        failed = sensor.assess([zeek_event(False)], [suricata_event(False)], now=NOW)
        self.assertEqual(failed["status"], "fail")

    def test_stale_marker_candidates_do_not_pass_live_acceptance(self):
        stale = sensor.assess(
            [zeek_event(timestamp=1798620000.0)],
            [suricata_event(timestamp="2026-12-30T08:00:00Z")],
            now=NOW, window_seconds=600,
        )
        self.assertEqual(stale["status"], "fail")
        self.assertEqual(stale["zeek"]["marker_candidates"], 1)
        self.assertEqual(stale["zeek"]["fresh_marker_matches"], 0)

    def test_missing_timestamps_cannot_be_used_as_live_proof(self):
        z = zeek_event()
        z.pop("ts")
        s = suricata_event()
        s.pop("timestamp")
        report = sensor.assess([z], [s], now=NOW)
        self.assertEqual(report["status"], "fail")
        self.assertEqual(report["zeek"]["unverifiable_timestamps"], 1)
        self.assertEqual(report["suricata"]["unverifiable_timestamps"], 1)

    def test_future_events_beyond_tolerance_do_not_pass(self):
        report = sensor.assess(
            [zeek_event(timestamp=1798625400.0)],
            [suricata_event(timestamp="2026-12-30T10:10:00Z")],
            now=NOW, window_seconds=600,
        )
        self.assertEqual(report["status"], "fail")

    def test_malformed_lines_fail_integrity_gate(self):
        report = sensor.assess([zeek_event()], [suricata_event()], zeek_malformed=[4], now=NOW)
        self.assertEqual(report["status"], "fail")
        self.assertEqual(report["checks"][-1]["status"], "fail")

    def test_marker_and_window_are_bounded(self):
        with self.assertRaises(sensor.SensorAcceptanceError):
            sensor.assess([], [], marker=".*", now=NOW)
        with self.assertRaises(sensor.SensorAcceptanceError):
            sensor.assess([], [], marker="x", now=NOW)
        for window in (0, 29, 86401, True):
            with self.subTest(window=window), self.assertRaises(sensor.SensorAcceptanceError):
                sensor.assess([], [], window_seconds=window, now=NOW)

    def test_file_pipeline_hashes_inputs_and_writes_private_report(self):
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            zeek = root / "http.jsonl"
            eve = root / "eve.json"
            out = root / "acceptance.json"
            zeek.write_text(json.dumps(zeek_event()) + "\n", encoding="utf-8")
            eve.write_text(json.dumps(suricata_event()) + "\n", encoding="utf-8")
            report = sensor.run(zeek, eve, out, MARKER, now=NOW)
            self.assertEqual(report["status"], "pass")
            self.assertTrue(report["sources"]["zeek_http_sha256"])
            self.assertTrue(report["sources"]["suricata_eve_sha256"])
            self.assertEqual(out.stat().st_mode & 0o777, 0o600)
            self.assertNotIn("192.168.77.41", out.read_text(encoding="utf-8"))

    def test_rejects_symlink_and_source_overwrite(self):
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            source = root / "events.jsonl"
            source.write_text(json.dumps(zeek_event()) + "\n")
            link = root / "linked.jsonl"
            link.symlink_to(source)
            with self.assertRaises(sensor.SensorAcceptanceError):
                sensor.run(link, source, root / "out.json", MARKER, now=NOW)
            with self.assertRaises(sensor.SensorAcceptanceError):
                sensor.run(source, source, source, MARKER, now=NOW)


if __name__ == "__main__":
    unittest.main()
