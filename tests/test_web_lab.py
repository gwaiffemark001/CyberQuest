import importlib.util
import pathlib
import threading
import unittest
from http.server import ThreadingHTTPServer
from http.cookiejar import CookieJar
from urllib.request import HTTPCookieProcessor, Request, build_opener, urlopen
from urllib.parse import urlencode
from urllib.error import HTTPError

ROOT = pathlib.Path(__file__).resolve().parents[1]
MODULE_PATH = ROOT / "labs" / "web-security-lab" / "app.py"
spec = importlib.util.spec_from_file_location("cyberquest_web_training_lab", MODULE_PATH)
lab = importlib.util.module_from_spec(spec)
spec.loader.exec_module(lab)


class WebTrainingLabTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.server = ThreadingHTTPServer(("127.0.0.1", 0), lab.Handler)
        cls.thread = threading.Thread(target=cls.server.serve_forever, daemon=True)
        cls.thread.start()
        cls.base = f"http://127.0.0.1:{cls.server.server_port}"

    @classmethod
    def tearDownClass(cls):
        cls.server.shutdown()
        cls.server.server_close()
        cls.thread.join(timeout=2)
        lab.DB.close()

    def setUp(self):
        lab.SESSIONS.clear()

    def get(self, path):
        with urlopen(self.base + path, timeout=3) as response:
            return response.status, response.headers, response.read().decode("utf-8", "replace")

    def opener(self):
        jar = CookieJar()
        client = build_opener(HTTPCookieProcessor(jar))
        client.cookiejar = jar
        return client

    def login(self, client, username, password):
        request = Request(
            self.base + "/training/login",
            data=urlencode({"username": username, "password": password}).encode("utf-8"),
            headers={"Content-Type": "application/x-www-form-urlencoded"},
            method="POST",
        )
        with client.open(request, timeout=3) as response:
            self.assertEqual(response.status, 200)  # follows the local 303 redirect
        self.assertTrue(any(cookie.name == "cq_session" for cookie in client.cookiejar))

    def get_status(self, client, path):
        try:
            with client.open(self.base + path, timeout=3) as response:
                return response.status, response.read().decode("utf-8", "replace")
        except HTTPError as error:
            return error.code, error.read().decode("utf-8", "replace")

    def test_health_and_loopback_mode(self):
        self.assertEqual(lab.HOST, "127.0.0.1")
        status, _, body = self.get("/health")
        self.assertEqual(status, 200)
        self.assertIn("Training target is running", body)

    def test_sql_injection_teaching_pair(self):
        _, _, vulnerable = self.get("/lab/sql?q=%25%27%20OR%201%3D1%20--")
        _, _, fixed = self.get("/fixed/sql?q=%25%27%20OR%201%3D1%20--")
        self.assertIn("alex", vulnerable)
        self.assertIn("riley", vulnerable)
        self.assertNotIn('"username": "riley"', fixed)

    def test_object_access_pair_uses_server_authenticated_identity(self):
        _, _, vulnerable = self.get("/lab/profile?id=2")
        self.assertIn("restricted training record", vulnerable)

        # The corrected route rejects anonymous users even when the URL claims admin.
        status, _ = self.get_status(self.opener(), "/fixed/profile?id=2&actor=admin")
        self.assertEqual(status, 401)

        student = self.opener()
        self.login(student, "student", "student-training-only")
        status, body = self.get_status(student, "/fixed/profile?id=2")
        self.assertEqual(status, 403)
        self.assertIn("Access denied", body)
        status, body = self.get_status(student, "/fixed/profile?id=2&actor=admin")
        self.assertEqual(status, 403)
        self.assertIn("authenticated session", body.lower())

        admin = self.opener()
        self.login(admin, "admin", "admin-training-only")
        status, body = self.get_status(admin, "/fixed/profile?id=2")
        self.assertEqual(status, 200)
        self.assertIn("restricted training record", body)
        self.assertIn("Authenticated server-side actor", body)

    def test_reflection_is_sandboxed_and_fixed_route_escapes(self):
        _, _, body = self.get("/lab/reflect?name=%3Cb%3Etraining%3C%2Fb%3E")
        self.assertIn("sandbox=", body)
        self.assertIn("default-src &#x27;none&#x27;", body)
        _, _, fixed = self.get("/fixed/reflect?name=%3Cb%3Etraining%3C%2Fb%3E")
        self.assertIn("&lt;b&gt;training&lt;/b&gt;", fixed)

    def test_debug_disclosure_comparison(self):
        _, _, vulnerable = self.get("/lab/debug")
        _, _, fixed = self.get("/fixed/debug")
        self.assertIn("/srv/cyberquest-training", vulnerable)
        self.assertNotIn("/srv/cyberquest-training", fixed)


if __name__ == "__main__":
    unittest.main()
