import os
import socket
import subprocess
import sys
import time
import unittest
import urllib.error
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
APP = ROOT / "labs" / "web-security-lab" / "app.py"


class WebSecurityLabHTTPTests(unittest.TestCase):
    def start_app(self, container_mode=True):
        with socket.socket() as sock:
            sock.bind(("127.0.0.1", 0))
            self.port = sock.getsockname()[1]
        env = os.environ.copy()
        env["CQ_LAB_HOST"] = "127.0.0.1"
        env["CQ_LAB_PORT"] = str(self.port)
        if container_mode:
            env["CQ_LAB_CONTAINER"] = "1"
        else:
            env.pop("CQ_LAB_CONTAINER", None)
        self.process = subprocess.Popen(
            [sys.executable, str(APP)],
            cwd=str(ROOT),
            env=env,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
        self.base = "http://127.0.0.1:{}/".format(self.port)
        deadline = time.time() + 5
        while time.time() < deadline:
            if self.process.poll() is not None:
                self.fail("Training web app exited before becoming ready")
            try:
                urllib.request.urlopen(self.base, timeout=0.2).close()
                return
            except Exception:
                time.sleep(0.05)
        self.fail("Training web app did not become ready")

    def stop_app(self):
        process = getattr(self, "process", None)
        if process and process.poll() is None:
            process.terminate()
            try:
                process.wait(timeout=3)
            except subprocess.TimeoutExpired:
                process.kill()
                process.wait(timeout=3)

    def setUp(self):
        self.start_app(container_mode=True)

    def tearDown(self):
        self.stop_app()

    def request(self, path, data=None, headers=None):
        req = urllib.request.Request(
            self.base + path.lstrip("/"),
            data=data,
            headers=headers or {},
            method="POST" if data is not None else "GET",
        )
        try:
            return urllib.request.urlopen(req, timeout=3)
        except urllib.error.HTTPError as exc:
            return exc

    def test_file_traversal_is_confined_to_synthetic_fixture_root(self):
        response = self.request("/lab/file?name=../internal/marker.txt")
        self.assertEqual(response.status, 200)
        self.assertIn(b"CQ-INTERNAL-MARKER-2026", response.read())
        fixed = self.request("/fixed/file?name=../internal/marker.txt")
        self.assertEqual(fixed.status, 403)

    def test_fixed_file_route_allows_only_named_public_fixture(self):
        response = self.request("/fixed/file?name=notice.txt")
        self.assertEqual(response.status, 200)
        self.assertIn(b"public training fixture", response.read())

    def test_weak_upload_trusts_declared_type_but_fixed_route_rejects_mismatch(self):
        data = b"not actually a PNG file"
        weak = self.request(
            "/lab/upload?name=note.png",
            data=data,
            headers={"Content-Type": "image/png"},
        )
        self.assertEqual(weak.status, 200)
        fixed = self.request(
            "/fixed/upload?name=note.png",
            data=data,
            headers={"Content-Type": "image/png"},
        )
        self.assertEqual(fixed.status, 415)

    def test_command_injection_is_confined_to_container_mode_and_fixed_route_rejects(self):
        vulnerable = self.request("/lab/command?host=127.0.0.1%3B%20printf%20CQ_COMMAND_MARKER")
        self.assertEqual(vulnerable.status, 200)
        self.assertIn(b"CQ_COMMAND_MARKER", vulnerable.read())
        fixed = self.request("/fixed/command?host=127.0.0.1%3B%20printf%20CQ_COMMAND_MARKER")
        self.assertEqual(fixed.status, 400)

    def test_command_injection_route_is_disabled_in_host_mode(self):
        self.stop_app()
        self.start_app(container_mode=False)
        response = self.request("/lab/command?host=127.0.0.1%3B%20printf%20CQ_COMMAND_MARKER")
        self.assertEqual(response.status, 404)


if __name__ == "__main__":
    unittest.main()
