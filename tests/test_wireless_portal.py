import json
import tempfile
import threading
import unittest
import urllib.error
import urllib.parse
import urllib.request
from http.server import ThreadingHTTPServer
from pathlib import Path

from labs.wireless.portal import PortalHandler


class WirelessPortalTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.log_path = Path(self.temp.name) / "portal-events.jsonl"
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

    def post(self, values):
        data = urllib.parse.urlencode(values).encode("utf-8")
        request = urllib.request.Request(self.base + "login", data=data, method="POST")
        try:
            return urllib.request.urlopen(request, timeout=2)
        except urllib.error.HTTPError as exc:
            return exc

    def records(self):
        return [json.loads(line) for line in self.log_path.read_text(encoding="utf-8").splitlines()]

    def test_landing_page_explains_synthetic_only_inputs(self):
        with urllib.request.urlopen(self.base, timeout=2) as response:
            body = response.read().decode("utf-8")
        self.assertIn("training-user", body)
        self.assertIn("demo-only", body)
        self.assertIn("Never enter a real", body)

    def test_synthetic_marker_is_accepted_without_storing_values(self):
        response = self.post({"lab_user": "training-user", "lab_token": "demo-only"})
        self.assertEqual(response.status, 200)
        self.assertEqual(self.records()[0]["result"], "accepted")
        saved = self.log_path.read_text(encoding="utf-8")
        self.assertNotIn("training-user", saved)
        self.assertNotIn("demo-only", saved)

    def test_other_values_are_rejected_without_storing_values(self):
        response = self.post({"lab_user": "someone", "lab_token": "real-secret-example"})
        self.assertEqual(response.status, 401)
        self.assertEqual(self.records()[0]["result"], "rejected")
        saved = self.log_path.read_text(encoding="utf-8")
        self.assertNotIn("someone", saved)
        self.assertNotIn("real-secret-example", saved)

    def test_health_endpoint(self):
        with urllib.request.urlopen(self.base + "health", timeout=2) as response:
            self.assertEqual(response.status, 200)
            self.assertIn(b"ready", response.read())


if __name__ == "__main__":
    unittest.main()
