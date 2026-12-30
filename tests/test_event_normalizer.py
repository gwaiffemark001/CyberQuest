"""Tests for the local CyberQuest event normalisation utility."""
from __future__ import annotations

import importlib.util
import json
import tempfile
import unittest
from pathlib import Path

SCRIPT = Path(__file__).resolve().parents[1] / "labs" / "python" / "event_normalizer.py"
SPEC = importlib.util.spec_from_file_location("cq_event_normalizer", SCRIPT)
assert SPEC and SPEC.loader
MODULE = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(MODULE)


class EventNormaliserTests(unittest.TestCase):
    def test_nested_sensitive_fields_are_redacted(self):
        value = {
            "user": "cqstudent",
            "password": "not-for-output",
            "headers": {"Authorization": "Bearer not-for-output"},
        }
        result = MODULE.redact_value(value, MODULE.DEFAULT_REDACT)
        self.assertEqual(result["password"], "[REDACTED]")
        self.assertEqual(result["headers"]["Authorization"], "[REDACTED]")
        self.assertEqual(result["user"], "cqstudent")

    def test_timezone_aware_timestamp_is_converted_to_utc(self):
        event = {"timestamp": "2026-12-30T09:12:10+03:00"}
        result = MODULE.normalise_timestamp(event)
        self.assertEqual(result["timestamp_utc"], "2026-12-30T06:12:10Z")
        self.assertEqual(result["timestamp_normalisation"], "normalised")

    def test_naive_timestamp_is_not_assumed_to_be_utc(self):
        event = {"timestamp": "2026-12-30T09:12:10"}
        result = MODULE.normalise_timestamp(event)
        self.assertNotIn("timestamp_utc", result)
        self.assertEqual(result["timestamp_normalisation"], "timezone_missing")

    def test_process_file_writes_redacted_output_and_hash_summary(self):
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            source = root / "events.jsonl"
            output = root / "safe" / "sanitised.jsonl"
            summary = root / "reports" / "summary.json"
            errors = root / "reports" / "errors.jsonl"
            source.write_text(
                '{"event_id":"1","timestamp":"2026-12-30T09:00:00+03:00","event_type":"login","password":"secret"}\n',
                encoding="utf-8",
            )
            result = MODULE.process_file(source, output, summary, errors)
            rows = [json.loads(line) for line in output.read_text(encoding="utf-8").splitlines()]
            self.assertEqual(rows[0]["password"], "[REDACTED]")
            self.assertEqual(rows[0]["timestamp_utc"], "2026-12-30T06:00:00Z")
            self.assertEqual(result["events_processed"], 1)
            self.assertEqual(result["malformed_records"], 0)
            self.assertEqual(len(result["output_sha256"]), 64)

    def test_malformed_json_is_reported_without_echoing_source_line(self):
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            source = root / "events.jsonl"
            output = root / "safe.jsonl"
            summary = root / "summary.json"
            errors = root / "errors.jsonl"
            source.write_text('{"password":"secret"\n', encoding="utf-8")
            result = MODULE.process_file(source, output, summary, errors)
            error_rows = [json.loads(line) for line in errors.read_text(encoding="utf-8").splitlines()]
            self.assertEqual(result["malformed_records"], 1)
            self.assertNotIn("secret", errors.read_text(encoding="utf-8"))
            self.assertEqual(error_rows[0]["error"], "invalid_json")

    def test_output_cannot_overwrite_source(self):
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            source = root / "events.jsonl"
            source.write_text('{"event_type":"test"}\n', encoding="utf-8")
            with self.assertRaises(MODULE.EventFileError):
                MODULE.process_file(source, source, root / "summary.json", None)


if __name__ == "__main__":
    unittest.main()
