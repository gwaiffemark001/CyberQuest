"""Tests for authorised PenTest run markers correlated to Zeek HTTP records."""
import hashlib
import json
import unittest

from labs.soc import engagement_correlation as correlate

RUN = "abc123de4567"


def assessment():
    probes = []
    for number in (1, 2):
        path = "/" if number == 1 else "/api/login"
        probes.append({"probe_number": number, "request_marker": f"CQ-RUN={RUN};CQ-PROBE={number:02d}",
                       "observed_at_utc": f"2026-12-30T10:00:0{number}Z",
                       "method": "GET" if number == 1 else "POST", "path": path,
                       "request_target_sha256": hashlib.sha256(path.encode("utf-8")).hexdigest()})
    return {"schema_version": 2, "scope": "authorised-engagement-manifest", "engagement_id": "CQ-PT-1",
            "authorization_reference": "APPROVAL-1", "target_id": "internal-web",
            "target": "http://192.168.77.20:8080", "destination_ips": ["192.168.77.20"],
            "destination_port": 8080, "assessment_id": RUN, "probes": probes}


def event(number=1, *, method=None, uri=None, destination="192.168.77.20", port=8080, ts=None):
    return {"ts": ts or f"2026-12-30T10:00:0{number}Z", "id.resp_h": destination, "id.resp_p": port,
            "method": method or ("GET" if number == 1 else "POST"),
            "uri": uri or ("/" if number == 1 else "/api/login"),
            "user_agent": f"CQ-RUN={RUN};CQ-PROBE={number:02d}",
            "uid": "C123", "id.orig_h": "192.168.77.10"}


class EngagementCorrelationTests(unittest.TestCase):
    def test_all_probes_correlate_for_internal_service_host(self):
        report = correlate.correlate(assessment(), [json.dumps(event(1)), json.dumps(event(2))])
        self.assertEqual(report["status"], "pass")
        self.assertEqual(report["probes_observed"], 2)
        self.assertEqual(report["target_id"], "internal-web")

    def test_missing_probe_is_partial_not_proof_of_no_request(self):
        report = correlate.correlate(assessment(), [json.dumps(event(1))])
        self.assertEqual(report["status"], "partial")
        self.assertEqual(report["probes_not_observed"], [2])
        self.assertIn("not proof", report["limitations"][0])

    def test_rejects_wrong_destination_and_wrong_request_method_or_path(self):
        wrong_host = correlate.correlate(assessment(), [json.dumps(event(1, destination="203.0.113.20"))])
        self.assertEqual(wrong_host["wrong_destination_records"], 1)
        self.assertEqual(wrong_host["status"], "fail")
        wrong_path = correlate.correlate(assessment(), [json.dumps(event(1, uri="/admin"))])
        self.assertEqual(wrong_path["wrong_request_records"], 1)
        self.assertEqual(wrong_path["status"], "fail")

    def test_malformed_zeek_line_and_duplicate_records_fail(self):
        malformed = correlate.correlate(assessment(), ["not-json"])
        self.assertEqual(malformed["malformed_zeek_lines"], [1])
        duplicate = correlate.correlate(assessment(), [json.dumps(event(1)), json.dumps(event(1))])
        self.assertEqual(duplicate["status"], "fail")
        self.assertEqual(duplicate["duplicate_probes"], [1])

    def test_assessment_must_have_matching_probe_markers_and_approved_destination(self):
        bad = assessment()
        bad["probes"][0]["request_marker"] = "CQ-RUN=ffffffffff00;CQ-PROBE=01"
        with self.assertRaises(correlate.EngagementCorrelationError):
            correlate.validate_assessment(bad)
        bad = assessment()
        bad["destination_ips"] = ["203.0.113.10"]
        bad["probes"][0]["request_marker"] = f"CQ-RUN={RUN};CQ-PROBE=01"
        report = correlate.correlate(bad, [json.dumps(event(1))])
        self.assertEqual(report["wrong_destination_records"], 1)

    def test_correlates_redacted_query_path_using_exact_target_hash(self):
        requested_path = "/api/search?q=private-search-value"
        value = assessment()
        value["probes"] = [{"probe_number": 1, "request_marker": f"CQ-RUN={RUN};CQ-PROBE=01",
                            "observed_at_utc": "2026-12-30T10:00:01Z", "method": "GET",
                            "path": "/api/search?q=%5BREDACTED%5D",
                            "request_target_sha256": hashlib.sha256(requested_path.encode("utf-8")).hexdigest()}]
        report = correlate.correlate(value, [json.dumps(event(1, uri=requested_path))])
        self.assertEqual(report["status"], "pass")
        self.assertNotIn("private-search-value", json.dumps(report))


if __name__ == "__main__":
    unittest.main()
