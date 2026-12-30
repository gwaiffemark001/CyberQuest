import threading
import unittest
import urllib.error
import urllib.request
from http.server import ThreadingHTTPServer

from labs.wireless.portal import Handler


class WirelessTrainingNoticeTests(unittest.TestCase):
    def setUp(self):
        self.server = ThreadingHTTPServer(("127.0.0.1", 0), Handler)
        self.thread = threading.Thread(target=self.server.serve_forever, daemon=True)
        self.thread.start()
        self.base = f"http://127.0.0.1:{self.server.server_port}"

    def tearDown(self):
        self.server.shutdown()
        self.server.server_close()
        self.thread.join(timeout=2)

    def test_get_returns_notice_without_authentication_form(self):
        with urllib.request.urlopen(self.base + "/", timeout=2) as response:
            body = response.read().decode("utf-8")
            self.assertEqual(response.status, 200)
            self.assertIn("CyberQuest owned-hardware wireless lab", body)
            self.assertNotIn("<form", body.lower())
            self.assertNotIn("<input", body.lower())

    def test_post_is_not_accepted(self):
        request = urllib.request.Request(self.base + "/", data=b"username=test&password=test", method="POST")
        with self.assertRaises(urllib.error.HTTPError) as caught:
            urllib.request.urlopen(request, timeout=2)
        self.assertEqual(caught.exception.code, 405)


if __name__ == "__main__":
    unittest.main()
