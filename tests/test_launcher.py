import json
import os
import signal
import socket
import subprocess
import sys
import tempfile
import time
import unittest
import urllib.error
import urllib.request
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
LAUNCHER = ROOT / "launch_cyberquest.py"


def unused_local_port():
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as listener:
        listener.bind(("127.0.0.1", 0))
        return listener.getsockname()[1]


class LauncherTests(unittest.TestCase):
    def test_web_only_launcher_serves_app_and_stops_on_interrupt(self):
        port = unused_local_port()
        process = subprocess.Popen(
            [
                sys.executable,
                str(LAUNCHER),
                "--web-only",
                "--no-browser",
                "--web-port",
                str(port),
            ],
            cwd=ROOT,
            stdout=subprocess.PIPE,
            stderr=subprocess.STDOUT,
            text=True,
        )
        try:
            page = None
            deadline = time.monotonic() + 10
            while time.monotonic() < deadline:
                if process.poll() is not None:
                    break
                try:
                    with urllib.request.urlopen(f"http://127.0.0.1:{port}/", timeout=1) as response:
                        page = response.read().decode("utf-8")
                    break
                except (urllib.error.URLError, TimeoutError):
                    time.sleep(0.1)
            self.assertIsNotNone(page, "Launcher should serve the app on loopback.")
            self.assertIn("CyberQuest", page)
            with urllib.request.urlopen(f"http://127.0.0.1:{port}/refresh-cache.html", timeout=1) as response:
                refresh_page = response.read().decode("utf-8")
            self.assertIn("Refresh application files", refresh_page)
            self.assertIn("does not erase them", refresh_page)
            # The child HTTP server can accept this test request just before the
            # parent has printed its readiness banner after wait_for_http().
            time.sleep(0.3)
            process.send_signal(signal.SIGINT)
            output, _ = process.communicate(timeout=10)
            self.assertEqual(process.returncode, 0, output)
            self.assertIn(f"Serving CyberQuest files from: {ROOT}", output)
            self.assertIn(f"http://127.0.0.1:{port}/", output)
            self.assertIn("refresh-cache.html", output)
            self.assertIn("Stopping CyberQuest services.", output)
        finally:
            if process.poll() is None:
                process.terminate()
                try:
                    process.wait(timeout=5)
                except subprocess.TimeoutExpired:
                    process.kill()
                    process.wait(timeout=5)

    @unittest.skipUnless(sys.platform.startswith("linux"), "The native sidecar is Linux-only.")
    def test_linux_launcher_starts_sidecar_with_private_token(self):
        web_port = unused_local_port()
        sidecar_port = unused_local_port()
        while sidecar_port == web_port:
            sidecar_port = unused_local_port()
        with tempfile.TemporaryDirectory() as home:
            environment = os.environ.copy()
            environment["HOME"] = home
            environment["XDG_CONFIG_HOME"] = str(Path(home) / ".config")
            environment["XDG_DATA_HOME"] = str(Path(home) / ".local" / "share")
            process = subprocess.Popen(
                [
                    sys.executable,
                    str(LAUNCHER),
                    "--no-browser",
                    "--web-port",
                    str(web_port),
                    "--sidecar-port",
                    str(sidecar_port),
                ],
                cwd=ROOT,
                env=environment,
                stdout=subprocess.PIPE,
                stderr=subprocess.STDOUT,
                text=True,
            )
            try:
                deadline = time.monotonic() + 10
                website_ready = False
                sidecar_ready = False
                while time.monotonic() < deadline and process.poll() is None:
                    try:
                        with urllib.request.urlopen(f"http://127.0.0.1:{web_port}/", timeout=1) as response:
                            website_ready = response.status == 200
                        with socket.create_connection(("127.0.0.1", sidecar_port), timeout=1):
                            sidecar_ready = True
                    except (OSError, urllib.error.URLError, TimeoutError):
                        time.sleep(0.1)
                    if website_ready and sidecar_ready:
                        break

                self.assertTrue(website_ready, "Linux launcher should serve the web app.")
                self.assertTrue(sidecar_ready, "Linux launcher should start the local sidecar.")
                token_path = Path(home) / ".config" / "cyberquest" / "sidecar-token.txt"
                self.assertTrue(token_path.is_file(), "The sidecar should create its private token file.")
                self.assertEqual(token_path.stat().st_mode & 0o777, 0o600)
                token = token_path.read_text(encoding="utf-8").strip()
                request = urllib.request.Request(
                    f"http://127.0.0.1:{sidecar_port}/api/v1/capabilities",
                    headers={
                        "Authorization": f"Bearer {token}",
                        "Origin": f"http://127.0.0.1:{web_port}",
                    },
                )
                with urllib.request.urlopen(request, timeout=3) as response:
                    capabilities = json.load(response)
                self.assertEqual(capabilities["platform"], "linux")
                self.assertTrue(capabilities["pyodideBundled"])

                process.send_signal(signal.SIGINT)
                output, _ = process.communicate(timeout=10)
                self.assertEqual(process.returncode, 0, output)
                self.assertIn("Stopping CyberQuest services.", output)
            finally:
                if process.poll() is None:
                    process.terminate()
                    try:
                        process.wait(timeout=5)
                    except subprocess.TimeoutExpired:
                        process.kill()
                        process.wait(timeout=5)


if __name__ == "__main__":
    unittest.main()
