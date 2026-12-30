"""Tests for request-plan web assessment without sending network traffic."""
import json
import os
import tempfile
import unittest
from datetime import datetime, timezone
from pathlib import Path
from unittest.mock import patch

from labs.pentest import authorized_web_assessment as web

NOW = datetime(2026, 12, 30, 12, 0, tzinfo=timezone.utc)


def scope_object():
    return {
        "schema_version": 1, "engagement_id": "CQ-LOCAL-2026-001",
        "authorised_by": "Lab owner", "authorization_reference": "CQ-OWNED-LAB-001",
        "valid_from_utc": "2026-12-01T00:00:00Z", "valid_until_utc": "2027-12-01T00:00:00Z",
        "allowed_networks": ["127.0.0.1/32"], "excluded_addresses": [],
        "allowed_tcp_ports": [3000], "allowed_udp_ports": [53],
        "limits": {"max_targets": 4, "max_http_requests": 10, "request_delay_ms": 0,
                   "nmap_max_rate": 10, "max_ports_per_scan": 10},
        "web_targets": [{"id": "juice-shop", "base_url": "http://127.0.0.1:3000",
                         "allowed_ips": ["127.0.0.1"], "path_prefixes": ["/"],
                         "allowed_methods": ["GET", "OPTIONS", "POST", "PUT", "PATCH", "DELETE"],
                         "allow_state_changing": True, "allow_destructive": False}],
    }


def write_inputs(root, include_post=True):
    scope_path = root / "scope.json"
    plan_path = root / "plan.json"
    body_path = root / "login-body.synthetic.json"
    scope_path.write_text(json.dumps(scope_object()), encoding="utf-8")
    body_path.write_text('{"email":"cq-student@example.invalid","password":"CQ-SYNTHETIC-ONLY"}', encoding="utf-8")
    requests = [{"id": "home", "method": "GET", "path": "/"},
                {"id": "options", "method": "OPTIONS", "path": "/"}]
    if include_post:
        requests.append({"id": "synthetic-login", "method": "POST", "path": "/rest/user/login",
                         "headers": {"Content-Type": "application/json"},
                         "body_file": body_path.name, "authorization_env": "CQ_TEST_AUTH",
                         "cookie_env": "CQ_TEST_COOKIE"})
    plan_path.write_text(json.dumps({"schema_version": 1, "target_id": "juice-shop", "requests": requests}), encoding="utf-8")
    return scope_path, plan_path, body_path


class AuthorizedWebAssessmentTests(unittest.TestCase):
    def test_get_options_post_and_environment_credentials_are_supported_without_retention(self):
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            scope_path, plan_path, body_path = write_inputs(root)
            calls = []
            def fake_request(*args):
                calls.append(args)
                return {"status": 200, "elapsed_ms": 1.2, "response_bytes_observed": 10,
                        "response_truncated": False, "response_sha256": "a" * 64,
                        "content_type": "application/json", "redirect_present": False,
                        "security_headers_present": {}, "cookies": [], "cors_allow_origin": None, "error": None}
            with patch.dict(os.environ, {"CQ_TEST_AUTH": "Bearer SYNTHETIC-SECRET", "CQ_TEST_COOKIE": "sid=SYNTHETIC-COOKIE"}):
                report = web.run_assessment(scope_path, plan_path, "juice-shop", root / "evidence",
                    acknowledge_authorization=True, confirm_state_changes=True,
                    request_fn=fake_request, now=NOW, sleep_fn=lambda _: None)
            self.assertEqual(report["requests_attempted"], 3)
            self.assertEqual([item[4] for item in calls], ["GET", "OPTIONS", "POST"])
            self.assertIn("Authorization", calls[-1][6])
            self.assertIn("Cookie", calls[-1][6])
            self.assertEqual(calls[-1][7], body_path.read_bytes())
            saved = (root / "evidence" / report["files"]["json"]).read_text()
            for secret in ("SYNTHETIC-SECRET", "SYNTHETIC-COOKIE", "CQ-SYNTHETIC-ONLY", "cq-student@example.invalid"):
                self.assertNotIn(secret, saved)
            self.assertTrue(report["probes"][-1]["authorization_sent"])
            self.assertTrue(report["probes"][-1]["cookie_sent"])
            self.assertEqual((root / "evidence" / report["files"]["json"]).stat().st_mode & 0o777, 0o600)

    def test_state_changing_request_requires_scope_and_cli_confirmation(self):
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            scope_path, plan_path, _ = write_inputs(root)
            with self.assertRaises(web.WebAssessmentError):
                web.run_assessment(scope_path, plan_path, "juice-shop", root / "out",
                    acknowledge_authorization=True, request_fn=lambda *args: {}, now=NOW, sleep_fn=lambda _: None)

    def test_delete_requires_separate_destructive_permission(self):
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            scope = scope_object()
            scope["web_targets"][0]["allowed_methods"].append("DELETE")
            scope_path = root / "scope.json"
            scope_path.write_text(json.dumps(scope))
            plan = root / "plan.json"
            plan.write_text(json.dumps({"schema_version": 1, "target_id": "juice-shop",
                                       "requests": [{"id": "delete", "method": "DELETE", "path": "/api/feedback/1"}]}))
            with self.assertRaises(web.WebAssessmentError):
                web.load_plan(plan, web.load_scope(scope_path, now=NOW), "juice-shop", True, False)

    def test_body_file_cannot_escape_plan_folder_or_be_symlinked(self):
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            plan = root / "plan.json"
            plan.write_text("{}")
            with self.assertRaises(web.WebAssessmentError):
                web._validate_body_path(plan, "../../etc/passwd")
            secret = root.parent / "external-body.txt"
            secret.write_text("not for transmission")
            link = root / "linked-body.txt"
            link.symlink_to(secret)
            with self.assertRaises(web.WebAssessmentError):
                web._validate_body_path(plan, link.name)

    def test_authentication_env_values_are_not_written_to_report(self):
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            scope_path, plan_path, _ = write_inputs(root)
            with patch.dict(os.environ, {"CQ_TEST_AUTH": "Bearer hidden", "CQ_TEST_COOKIE": "session=hidden"}):
                report = web.run_assessment(scope_path, plan_path, "juice-shop", root / "out",
                    acknowledge_authorization=True, confirm_state_changes=True,
                    request_fn=lambda *args: {"status": 200, "elapsed_ms": 1, "response_bytes_observed": 0,
                        "response_truncated": False, "response_sha256": None, "content_type": None,
                        "redirect_present": False, "security_headers_present": {}, "cookies": [],
                        "cors_allow_origin": None, "error": None}, now=NOW, sleep_fn=lambda _: None)
            content = (root / "out" / report["files"]["json"]).read_text()
            self.assertNotIn("Bearer hidden", content)
            self.assertNotIn("session=hidden", content)

    def test_report_redacts_query_values_but_preserves_request_fingerprint(self):
        self.assertEqual(web._safe_report_path("/api/search?q=private-token&sort=recent"),
                         "/api/search?q=%5BREDACTED%5D&sort=%5BREDACTED%5D")
        self.assertEqual(web._safe_report_path("/api/products"), "/api/products")

    def test_rejects_nul_byte_in_body_file(self):
        with tempfile.TemporaryDirectory() as temporary:
            plan = Path(temporary) / "plan.json"
            plan.write_text("{}", encoding="utf-8")
            with self.assertRaises(web.WebAssessmentError):
                web._validate_body_path(plan, "body\x00.json")


if __name__ == "__main__":
    unittest.main()
