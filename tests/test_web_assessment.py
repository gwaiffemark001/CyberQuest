"""Safety and output tests for the loopback-only web assessment runner."""
import tempfile
import unittest
from pathlib import Path

from labs.pentest import web_assessment as web


class FakeHeaders(dict):
    def get_all(self, name):
        value = self.get(name)
        return [value] if value else []


class FakeResponse:
    status = 200
    headers = FakeHeaders({
        "Content-Type": "text/html",
        "Set-Cookie": "sessionid=DO-NOT-STORE; HttpOnly; SameSite=Lax; Path=/",
    })

    def read(self, size=-1):
        return b"<html>training response</html>"

    def close(self):
        pass

    def getcode(self):
        return self.status


class FakeOpener:
    def __init__(self):
        self.requests = []

    def open(self, request, timeout):
        self.requests.append(request)
        return FakeResponse()


class WebAssessmentTests(unittest.TestCase):
    def test_accepts_only_exact_loopback_origin(self):
        self.assertEqual(
            web.validate_target("http://127.0.0.1:3000"),
            "http://127.0.0.1:3000",
        )
        self.assertEqual(
            web.validate_target("http://127.0.0.1:3000/"),
            "http://127.0.0.1:3000",
        )

    def test_refuses_remote_and_nonstandard_targets(self):
        for target in (
            "https://127.0.0.1:3000",
            "http://localhost:3000",
            "http://127.0.0.2:3000",
            "http://192.168.77.10:3000",
            "http://127.0.0.1:8080",
            "http://example.com:3000",
            "http://user@127.0.0.1:3000",
            "http://127.0.0.1:3000/admin",
            "http://127.0.0.1:3000/?x=1",
        ):
            with self.subTest(target=target):
                with self.assertRaises(web.AssessmentError):
                    web.validate_target(target)

    def test_cookie_inspection_never_retains_values(self):
        cookies = web.inspect_cookies(
            FakeHeaders({"Set-Cookie": "sessionid=secret-value; HttpOnly; Secure; SameSite=Strict; Path=/"})
        )
        self.assertEqual(len(cookies), 1)
        self.assertEqual(cookies[0]["name"], "sessionid")
        self.assertTrue(cookies[0]["httponly"])
        self.assertTrue(cookies[0]["secure"])
        self.assertEqual(cookies[0]["samesite"], "Strict")
        self.assertNotIn("secret-value", str(cookies))

    def test_probe_set_is_fixed_and_read_only(self):
        self.assertLessEqual(len(web.PROBES), 10)
        self.assertTrue(all(method in {"GET", "OPTIONS"} for method, _ in web.PROBES))
        self.assertTrue(all(path.startswith("/") for _, path in web.PROBES))

    def test_assessment_emits_hashes_not_response_bodies(self):
        opener = FakeOpener()
        with tempfile.TemporaryDirectory() as temporary:
            report = web.run_assessment(
                "http://127.0.0.1:3000",
                Path(temporary),
                opener=opener,
                delay=0,
            )
            self.assertEqual(report["requests_attempted"], len(web.PROBES))
            self.assertEqual(len(opener.requests), len(web.PROBES))
            self.assertRegex(report["assessment_id"], r"^[0-9a-f]{12}$")
            self.assertEqual([item["probe_number"] for item in report["probes"]], list(range(1, len(web.PROBES) + 1)))
            self.assertTrue(all(item["request_marker"].startswith("CQ-RUN=" + report["assessment_id"] + ";CQ-PROBE=") for item in report["probes"]))
            self.assertTrue(all(item["observed_at_utc"].endswith("Z") for item in report["probes"]))
            self.assertTrue(all("CQ-RUN=" + report["assessment_id"] in request.get_header("User-agent") for request in opener.requests))
            self.assertTrue(all(request.get_header("X-cyberquest-run-id") == report["assessment_id"] for request in opener.requests))
            self.assertTrue(all(request.full_url.startswith("http://127.0.0.1:3000/") for request in opener.requests))
            self.assertTrue(all(request.get_method() in {"GET", "OPTIONS"} for request in opener.requests))
            self.assertIn("body_sha256", report["probes"][0])
            self.assertEqual(report["security_header_review"]["missing"], list(web.SECURITY_HEADERS))
            self.assertTrue(all(item["matches_root_body_hash"] for item in report["probes"]))
            self.assertTrue(all(not request.has_header("Authorization") for request in opener.requests))
            self.assertTrue(all(not request.has_header("Cookie") and request.data is None for request in opener.requests))
            self.assertNotIn("training response", str(report))
            self.assertNotIn("DO-NOT-STORE", str(report))
            json_path = Path(temporary) / report["files"]["json"]
            markdown_path = Path(temporary) / report["files"]["markdown"]
            self.assertTrue(json_path.is_file())
            self.assertTrue(markdown_path.is_file())
            self.assertIn(report["files"]["json_sha256"], markdown_path.read_text(encoding="utf-8"))
            self.assertEqual(json_path.stat().st_mode & 0o777, 0o600)

    def test_scope_acknowledgement_is_required(self):
        parser = web.build_parser()
        args = parser.parse_args([])
        self.assertFalse(args.acknowledge_scope)


if __name__ == "__main__":
    unittest.main()
