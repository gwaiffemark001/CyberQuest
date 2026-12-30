"""Tests for the fixed-account, non-persistent wireless training portal."""
from __future__ import annotations

import threading
import unittest
from http.server import ThreadingHTTPServer
from urllib.error import HTTPError
from urllib.request import Request, urlopen

from labs.wireless.portal import DEMO_PASSWORD, DEMO_USERNAME, Handler


class WirelessPortalTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.server = ThreadingHTTPServer(("127.0.0.1", 0), Handler)
        cls.thread = threading.Thread(target=cls.server.serve_forever, daemon=True)
        cls.thread.start()
        cls.base_url = f"http://127.0.0.1:{cls.server.server_port}"

    @classmethod
    def tearDownClass(cls) -> None:
        cls.server.shutdown()
        cls.server.server_close()
        cls.thread.join(timeout=2)

    def post(self, path: str, body: bytes, content_type: str = "application/x-www-form-urlencoded"):
        request = Request(
            self.base_url + path,
            data=body,
            headers={"Content-Type": content_type},
            method="POST",
        )
        try:
            return urlopen(request, timeout=3)
        except HTTPError as error:
            return error

    def test_home_page_discloses_training_only_warning_and_form(self) -> None:
        with urlopen(self.base_url + "/", timeout=3) as response:
            body = response.read().decode("utf-8")
            self.assertEqual(response.status, 200)
        self.assertIn("Training system only", body)
        self.assertIn('action="/login"', body)
        self.assertIn(DEMO_USERNAME, body)
        self.assertIn(DEMO_PASSWORD, body)

    def test_fixed_synthetic_account_is_accepted_without_echo(self) -> None:
        body = f"username={DEMO_USERNAME}&password={DEMO_PASSWORD}".encode()
        response = self.post("/login", body)
        payload = response.read().decode("utf-8")
        self.assertEqual(response.status, 200)
        self.assertIn("No submitted values were retained", payload)
        self.assertNotIn(DEMO_PASSWORD, payload)
        self.assertNotIn(DEMO_USERNAME, payload)

    def test_other_values_are_rejected_without_echo(self) -> None:
        body = b"username=real-looking-user&password=not-a-lab-password"
        response = self.post("/login", body)
        payload = response.read().decode("utf-8")
        self.assertEqual(response.status, 401)
        self.assertIn("No submitted values were retained", payload)
        self.assertNotIn("real-looking-user", payload)
        self.assertNotIn("not-a-lab-password", payload)

    def test_unexpected_content_type_is_rejected(self) -> None:
        response = self.post("/login", b"username=x&password=y", "text/plain")
        self.assertEqual(response.status, 415)

    def test_unexpected_route_is_rejected(self) -> None:
        response = self.post("/other", b"username=x&password=y")
        self.assertEqual(response.status, 404)

    def test_request_body_limit_is_enforced(self) -> None:
        response = self.post("/login", b"x" * 1025)
        self.assertEqual(response.status, 413)


if __name__ == "__main__":
    unittest.main()
