import functools
import threading
import unittest
import urllib.request
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, format, *args):
        pass


class LocalHttpAssetTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        handler = functools.partial(QuietHandler, directory=str(ROOT))
        cls.server = ThreadingHTTPServer(("127.0.0.1", 0), handler)
        cls.thread = threading.Thread(target=cls.server.serve_forever, daemon=True)
        cls.thread.start()
        cls.base = f"http://127.0.0.1:{cls.server.server_port}"

    @classmethod
    def tearDownClass(cls):
        cls.server.shutdown()
        cls.server.server_close()
        cls.thread.join(timeout=2)

    def test_application_and_offline_content_are_served(self):
        paths = [
            "/index.html",
            "/styles.css",
            "/academy-curriculum.js",
            "/python-curriculum.js",
            "/content-packs.js",
            "/command-challenges.js",
            "/sw.js",
            "/labs/python/EXPLANATIONS.md",
            "/COPILOT_FULL_SPECIFICATION.md",
        ]
        for path in paths:
            with self.subTest(path=path):
                with urllib.request.urlopen(self.base + path, timeout=5) as response:
                    self.assertEqual(response.status, 200)
                    body = response.read()
                    self.assertGreater(len(body), 0)


if __name__ == "__main__":
    unittest.main()
