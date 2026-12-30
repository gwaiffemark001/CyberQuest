"""Tests for the offline CyberQuest IOC matcher."""
from __future__ import annotations

import hashlib
import importlib.util
import unittest
from datetime import datetime, timezone
from pathlib import Path

SCRIPT = Path(__file__).resolve().parents[1] / "labs" / "soc" / "threat_intel" / "ioc_hunt.py"
SPEC = importlib.util.spec_from_file_location("cq_ioc_hunt", SCRIPT)
assert SPEC and SPEC.loader
MODULE = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(MODULE)

AS_OF = datetime(2026, 12, 30, 10, 0, tzinfo=timezone.utc)


def indicator(kind, value, valid_until="2027-01-31T00:00:00Z", **extra):
    record = {
        "id": "CQ-TEST-001",
        "type": kind,
        "value": value,
        "confidence": 90,
        "source": "unit test",
        "valid_from": "2026-12-01T00:00:00Z",
        "valid_until": valid_until,
    }
    record.update(extra)
    return MODULE.normalize_indicator(record)


class IOCMatcherTests(unittest.TestCase):
    def test_domain_exact_and_subdomain_matching(self):
        item = indicator("domain", "beacon.example.invalid")
        event = {"event_id": "1", "dns_query": "api.beacon.example.invalid"}
        self.assertTrue(MODULE.indicator_matches(item, event))

    def test_domain_suffix_is_not_confused_with_unrelated_name(self):
        item = indicator("domain", "beacon.example.invalid")
        event = {"dns_query": "notbeacon.example.invalid"}
        self.assertFalse(MODULE.indicator_matches(item, event))

    def test_ip_and_sha256_exact_matches(self):
        ip = indicator("ip", "192.0.2.77")
        digest = indicator("sha256", "2c46dfb81428b6c86e69acb440effeecc1c0e0dba7fe51cc89b33c5a0b1b6308")
        event = {
            "destination_ip": "192.0.2.77",
            "file_sha256": "2C46DFB81428B6C86E69ACB440EFFEECC1C0E0DBA7FE51CC89B33C5A0B1B6308",
        }
        self.assertTrue(MODULE.indicator_matches(ip, event))
        self.assertTrue(MODULE.indicator_matches(digest, event))

    def test_expired_indicator_is_excluded(self):
        item = indicator("domain", "expired.example.invalid", valid_until="2026-12-29T00:00:00Z")
        event = {"event_id": "1", "dns_query": "expired.example.invalid"}
        self.assertEqual(MODULE.match_events([item], [event], AS_OF), [])

    def test_confidence_threshold_excludes_low_confidence_indicator(self):
        item = indicator("domain", "beacon.example.invalid", confidence=60)
        event = {"event_id": "1", "dns_query": "beacon.example.invalid"}
        self.assertEqual(MODULE.match_events([item], [event], AS_OF, minimum_confidence=80), [])

    def test_domain_rejects_invalid_label_characters(self):
        with self.assertRaises(MODULE.IOCError):
            indicator("domain", "bad_name.example.invalid")

    def test_match_subdomains_requires_a_boolean(self):
        record = {
            "id": "CQ-TEST-BOOL",
            "type": "domain",
            "value": "beacon.example.invalid",
            "confidence": 90,
            "valid_from": "2026-12-01T00:00:00Z",
            "valid_until": "2027-01-31T00:00:00Z",
            "match_subdomains": "false",
        }
        with self.assertRaises(MODULE.IOCError):
            MODULE.normalize_indicator(record)

    def test_minimum_confidence_requires_an_integer(self):
        item = indicator("domain", "beacon.example.invalid")
        with self.assertRaises(MODULE.IOCError):
            MODULE.match_events([item], [], AS_OF, minimum_confidence=80.5)

    def test_timezone_is_required(self):
        with self.assertRaises(MODULE.IOCError):
            MODULE.parse_timestamp("2026-12-30T10:00:00", "test timestamp")

    def test_unknown_indicator_types_are_rejected(self):
        with self.assertRaises(MODULE.IOCError):
            indicator("url", "https://example.invalid/")

    def test_sample_sha256_indicator_matches_the_positive_file(self):
        root = Path(__file__).resolve().parents[1]
        sample = root / "labs/soc/samples/benign-marker.txt"
        feed = MODULE.load_feed(root / "labs/soc/threat_intel/synthetic-indicators.json")
        sample_hash = hashlib.sha256(sample.read_bytes()).hexdigest()
        hash_indicators = [item for item in feed if item["type"] == "sha256"]
        self.assertEqual(len(hash_indicators), 1)
        self.assertEqual(hash_indicators[0]["value"], sample_hash)

    def test_sample_feed_matches_only_first_event_at_test_time(self):
        root = Path(__file__).resolve().parents[1]
        feed = MODULE.load_feed(root / "labs/soc/threat_intel/synthetic-indicators.json")
        events = MODULE.load_events(root / "labs/soc/threat_intel/synthetic-events.jsonl")
        matches = MODULE.match_events(feed, events, AS_OF)
        self.assertEqual(len(matches), 3)
        self.assertEqual({row["event_id"] for row in matches}, {"CQ-EVENT-001"})
        self.assertEqual({row["indicator_type"] for row in matches}, {"domain", "ip", "sha256"})


if __name__ == "__main__":
    unittest.main()
