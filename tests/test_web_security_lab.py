from __future__ import annotations

import importlib.util
import sys
import threading
import unittest
from http.cookiejar import CookieJar
from pathlib import Path
from urllib.error import HTTPError
from urllib.parse import urlencode
from urllib.request import HTTPCookieProcessor, Request, build_opener
from http.server import ThreadingHTTPServer

ROOT = Path(__file__).resolve().parents[1]
APP_PATH = ROOT / "labs" / "web-security-lab" / "app.py"
SPEC = importlib.util.spec_from_file_location("cyberquest_web_security_lab_test", APP_PATH)
assert SPEC and SPEC.loader
APP = importlib.util.module_from_spec(SPEC)
sys.modules[SPEC.name] = APP
SPEC.loader.exec_module(APP)


class WebSecurityLabSessionTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.server = ThreadingHTTPServer(("127.0.0.1", 0), APP.Handler)
        cls.thread = threading.Thread(target=cls.server.serve_forever, daemon=True)
        cls.thread.start()
        cls.base = f"http://127.0.0.1:{cls.server.server_port}"

    @classmethod
    def tearDownClass(cls):
        cls.server.shutdown()
        cls.server.server_close()
        cls.thread.join(timeout=2)

    def setUp(self):
        APP.SESSIONS.clear()

    def opener(self):
        jar = CookieJar()
        client = build_opener(HTTPCookieProcessor(jar))
        client.cookiejar = jar
        return client

    def request(self, opener, path, data=None):
        request = Request(
            self.base + path,
            data=urlencode(data).encode("utf-8") if data is not None else None,
            method="POST" if data is not None else "GET",
            headers={"Content-Type": "application/x-www-form-urlencoded"} if data is not None else {},
        )
        try:
            with opener.open(request, timeout=3) as response:
                return response.status, response.read().decode("utf-8", "replace")
        except HTTPError as error:
            return error.code, error.read().decode("utf-8", "replace")

    def test_office_network_web_source_stays_synchronized(self):
        duplicate = ROOT / "labs" / "ranges" / "office-network" / "web" / "app.py"
        self.assertEqual(duplicate.read_bytes(), APP_PATH.read_bytes())

    def test_protected_route_requires_a_server_issued_session(self):
        client = self.opener()
        status, body = self.request(client, "/fixed/profile?id=2")
        self.assertEqual(status, 401)
        self.assertIn("Sign in required", body)

        # The deliberately vulnerable route still exposes the synthetic row without
        # checking an authenticated owner; this is the lesson's vulnerable control.
        status, body = self.request(client, "/lab/profile?id=2")
        self.assertEqual(status, 200)
        self.assertIn("riley", body)

    def test_query_string_cannot_escalate_student_to_admin(self):
        client = self.opener()
        status, _ = self.request(client, "/training/login", {
            "username": "student",
            "password": "student-training-only",
        })
        self.assertEqual(status, 200)  # POST redirects to the local home page.
        self.assertTrue(any(cookie.name == "cq_session" for cookie in client.cookiejar))
        status, body = self.request(client, "/fixed/profile?id=2")
        self.assertEqual(status, 403)
        status, body = self.request(client, "/fixed/profile?id=2&actor=admin")
        self.assertEqual(status, 403)
        self.assertIn("authenticated session", body.lower())

    def test_admin_session_can_access_owned_role_protected_training_record(self):
        client = self.opener()
        status, _ = self.request(client, "/training/login", {
            "username": "admin",
            "password": "admin-training-only",
        })
        self.assertEqual(status, 200)
        status, body = self.request(client, "/fixed/profile?id=2")
        self.assertEqual(status, 200)
        self.assertIn("Authenticated server-side actor", body)
        self.assertIn("riley", body)

    def test_logout_revokes_the_server_session(self):
        client = self.opener()
        self.request(client, "/training/login", {
            "username": "student",
            "password": "student-training-only",
        })
        self.assertTrue(any(cookie.name == "cq_session" for cookie in client.cookiejar))
        status, _ = self.request(client, "/training/logout", data={})
        self.assertEqual(status, 200)
        status, _ = self.request(client, "/fixed/profile?id=1")
        self.assertEqual(status, 401)


if __name__ == "__main__":
    unittest.main()
