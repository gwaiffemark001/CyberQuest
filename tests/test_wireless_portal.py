import json
import tempfile
import threading
import unittest
import urllib.error
import urllib.parse
import urllib.request
from http.server import ThreadingHTTPServer
from pathlib import Path

from labs.wireless.portal import PortalHandler, SESSIONS, SESSION_LOCK


class WirelessPortalTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.log_path = Path(self.temp.name) / "portal-events.jsonl"
        with SESSION_LOCK:
            SESSIONS.clear()
        handler = type("TestPortalHandler", (PortalHandler,), {"log_path": self.log_path})
        self.server = ThreadingHTTPServer(("127.0.0.1", 0), handler)
        self.thread = threading.Thread(target=self.server.serve_forever, daemon=True)
        self.thread.start()
        self.base = "http://127.0.0.1:{}/".format(self.server.server_address[1])

    def tearDown(self):
        self.server.shutdown()
        self.server.server_close()
        self.thread.join(timeout=2)
        self.temp.cleanup()

    def request(self, path, data=None, headers=None):
        req = urllib.request.Request(self.base + path.lstrip("/"), data=data, headers=headers or {}, method="POST" if data is not None else "GET")
        try:
            return urllib.request.urlopen(req, timeout=2)
        except urllib.error.HTTPError as exc:
            return exc

    def post(self, values):
        data = urllib.parse.urlencode(values).encode("utf-8")
        return self.request("/login", data=data)

    def records(self):
        return [json.loads(line) for line in self.log_path.read_text(encoding="utf-8").splitlines()]

    def test_landing_page_explains_synthetic_only_inputs(self):
        response = self.request("/")
        body = response.read().decode("utf-8")
        self.assertEqual(response.status, 200)
        self.assertIn("training-user", body)
        self.assertIn("demo-only", body)
        self.assertIn("Never enter a real", body)

    def test_protected_route_denies_missing_session(self):
        response = self.request("/protected")
        self.assertEqual(response.status, 403)
        self.assertIn(b"Access denied", response.read())

    def test_synthetic_login_issues_short_lived_cookie_and_logout_revokes_it(self):
        response = self.post({"lab_user": "training-user", "lab_token": "demo-only"})
        self.assertEqual(response.status, 200)
        cookie = response.headers.get("Set-Cookie")
        self.assertIsNotNone(cookie)
        self.assertIn("HttpOnly", cookie)
        self.assertIn("SameSite=Lax", cookie)
        protected = self.request("/protected", headers={"Cookie": cookie.split(";", 1)[0]})
        self.assertEqual(protected.status, 200)
        logout = self.request("/logout", headers={"Cookie": cookie.split(";", 1)[0]})
        self.assertEqual(logout.status, 200)
        denied = self.request("/protected", headers={"Cookie": cookie.split(";", 1)[0]})
        self.assertEqual(denied.status, 403)

    def test_rejected_inputs_are_not_stored(self):
        response = self.post({"lab_user": "someone", "lab_token": "real-secret-example"})
        self.assertEqual(response.status, 401)
        self.assertEqual(self.records()[0]["result"], "rejected")
        saved = self.log_path.read_text(encoding="utf-8")
        self.assertNotIn("someone", saved)
        self.assertNotIn("real-secret-example", saved)

    def test_accepted_marker_logs_only_result_metadata(self):
        response = self.post({"lab_user": "training-user", "lab_token": "demo-only"})
        self.assertEqual(response.status, 200)
        record = self.records()[0]
        self.assertEqual(record["result"], "accepted")
        saved = self.log_path.read_text(encoding="utf-8")
        self.assertNotIn("training-user", saved)
        self.assertNotIn("demo-only", saved)

    def test_health_endpoint(self):
        response = self.request("/health")
        self.assertEqual(response.status, 200)
        self.assertIn(b"ready", response.read())


if __name__ == "__main__":
    unittest.main()
