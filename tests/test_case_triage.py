"""Tests for offline cross-source SOC triage and safe evidence handling."""
import json
import tempfile
import unittest
from pathlib import Path

from labs.soc import case_triage as triage


class CaseTriageTests(unittest.TestCase):
    def test_detects_failed_logon_burst_followed_by_success(self):
        raw = []
        for second in (0, 20, 40):
            raw.append(triage.normalize_event("windows-security", {
                "TimeCreated": f"2026-12-30T10:00:{second:02d}Z", "Computer": "CQ-WIN01",
                "EventID": 4625, "TargetUserName": "cq-demo", "IpAddress": "192.168.77.20",
                "message": "Failed logon",
            }, second + 1))
        raw.append(triage.normalize_event("windows-security", {
            "TimeCreated": "2026-12-30T10:02:00Z", "Computer": "CQ-WIN01",
            "EventID": 4624, "TargetUserName": "cq-demo", "IpAddress": "192.168.77.20",
            "message": "Successful logon",
        }, 4))
        cases = triage.build_cases(raw)
        case = next(item for item in cases if "Successful authentication" in item["title"])
        self.assertEqual(case["priority"], "P2")
        self.assertEqual(case["related_event_count"], 4)
        self.assertIn("windows-security", case["correlation_sources"])
        self.assertIn("192.168.77.20", case["source_ips"])

    def test_detects_group_change_and_suspicious_process_without_raw_command(self):
        group = triage.normalize_event("windows-security", {
            "timestamp": "2026-12-30T10:00:00Z", "Computer": "CQ-DC01", "EventID": 4728,
            "TargetUserName": "Domain Admins", "SubjectUserName": "cq-operator",
        }, 1)
        process = triage.normalize_event("sysmon", {
            "UtcTime": "2026-12-30T10:01:00Z", "Computer": "CQ-WIN01", "EventID": 1,
            "User": "cq-demo", "Image": "C:\\Windows\\System32\\WindowsPowerShell\\v1.0\\powershell.exe",
            "CommandLine": "powershell.exe -EncodedCommand U0VDUkVULTQy",
        }, 2)
        cases = triage.build_cases([group, process])
        self.assertTrue(any(case["title"] == "Privileged group membership change" for case in cases))
        encoded = next(case for case in cases if "Encoded PowerShell" in case["title"])
        serialized = json.dumps(encoded)
        self.assertNotIn("U0VDUkVULTQy", serialized)
        self.assertNotIn("CommandLine", serialized)

    def test_wazuh_suricata_and_zeek_metadata_are_correlated_by_host_and_time(self):
        events = [
            triage.normalize_event("wazuh", {
                "timestamp": "2026-12-30T10:00:00Z", "agent": {"name": "CQ-LINUX01"},
                "rule": {"id": "5710", "level": 12, "description": "SSH authentication failure"},
                "data": {"srcip": "192.168.77.50", "dstuser": "cq-demo"},
            }, 1),
            triage.normalize_event("zeek-conn", {
                "ts": "2026-12-30T10:01:00Z", "id.orig_h": "192.168.77.50",
                "id.resp_h": "192.168.77.20", "id.resp_p": 22, "proto": "tcp",
                "host": "CQ-LINUX01",
            }, 2),
            triage.normalize_event("suricata", {
                "timestamp": "2026-12-30T10:02:00Z", "event_type": "alert",
                "alert": {"severity": 1, "signature": "SSH brute force marker"},
                "src_ip": "192.168.77.50", "dest_ip": "192.168.77.20", "hostname": "CQ-LINUX01",
            }, 3),
        ]
        cases = triage.build_cases(events)
        wazuh = next(case for case in cases if "Wazuh" in case["title"])
        self.assertGreaterEqual(wazuh["related_event_count"], 2)
        self.assertEqual(set(wazuh["correlation_sources"]), {"wazuh", "zeek-conn", "suricata"})

    def test_no_alerts_means_only_no_detection_by_selected_rules(self):
        event = triage.normalize_event("zeek-dns", {
            "ts": "2026-12-30T10:00:00Z", "uid": "C123", "id.orig_h": "192.168.77.20",
            "id.resp_h": "192.168.77.1", "query": "training.cyberquest",
        }, 1)
        self.assertEqual(triage.build_cases([event]), [])

    def test_offline_pipeline_hashes_sources_and_produces_owner_only_reports(self):
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            source = root / "windows.jsonl"
            output = root / "case-report.json"
            events = [
                {"timestamp": f"2026-12-30T10:00:0{i}Z", "Computer": "CQ-WIN01",
                 "EventID": 4625, "TargetUserName": "cq-demo", "IpAddress": "192.168.77.50"}
                for i in (0, 1, 2)
            ]
            events.append({"timestamp": "2026-12-30T10:00:04Z", "Computer": "CQ-WIN01",
                           "EventID": 4624, "TargetUserName": "cq-demo", "IpAddress": "192.168.77.50"})
            source.write_text("\n".join(json.dumps(event) for event in events) + "\n")
            report = triage.run_triage([("windows-security", source)], output)
            self.assertEqual(report["records_read"], 4)
            self.assertGreaterEqual(len(report["cases"]), 1)
            self.assertEqual(output.stat().st_mode & 0o777, 0o600)
            self.assertEqual(output.with_suffix(".md").stat().st_mode & 0o777, 0o600)
            stored = output.read_text()
            self.assertNotIn("IpAddress", stored)
            self.assertTrue(report["input_files"][0]["sha256"])

    def test_rejects_symlink_and_malformed_source_name(self):
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            actual = root / "actual.jsonl"
            actual.write_text("{}\n")
            link = root / "linked.jsonl"
            link.symlink_to(actual)
            with self.assertRaises(triage.TriageError):
                triage.read_jsonl("sysmon", link)
            with self.assertRaises(triage.TriageError):
                triage.run_triage([("unknown", actual)], root / "out.json")

    def test_parses_linux_journal_microseconds_and_openssh_outcome(self):
        failed = [triage.normalize_event("linux-auth", {
            "__REALTIME_TIMESTAMP": str(1798624800000000 + offset * 1_000_000), "_HOSTNAME": "CQ-LINUX01",
            "SYSLOG_IDENTIFIER": "sshd", "MESSAGE": f"Failed password for invalid user cq-demo from 192.168.77.50 port {50001 + offset} ssh2",
        }, offset + 1) for offset in (0, 1, 2)]
        success = triage.normalize_event("linux-auth", {
            "__REALTIME_TIMESTAMP": "1798624804000000", "_HOSTNAME": "CQ-LINUX01",
            "SYSLOG_IDENTIFIER": "sshd", "MESSAGE": "Accepted publickey for cq-demo from 192.168.77.50 port 50004 ssh2",
        }, 4)
        self.assertEqual(failed[0]["user"], "cq-demo")
        self.assertEqual(failed[0]["source_ip"], "192.168.77.50")
        self.assertIsNotNone(failed[0]["timestamp"])
        cases = triage.build_cases([*failed, success])
        self.assertTrue(any("Successful authentication" in case["title"] for case in cases))


if __name__ == "__main__":
    unittest.main()
