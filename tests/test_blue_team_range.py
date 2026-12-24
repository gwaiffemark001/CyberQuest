import contextlib
import importlib.util
import io
import json
import pathlib
import runpy
import threading
import unittest
from http.server import ThreadingHTTPServer
from unittest import mock
from urllib.error import HTTPError, URLError
from urllib.request import urlopen


ROOT = pathlib.Path(__file__).resolve().parents[1]
LAB = ROOT / "labs/ranges/blue-team-incident"
EVENTS = json.loads((LAB / "events/events.json").read_text(encoding="utf-8"))
SPEC = importlib.util.spec_from_file_location(
    "cyberquest_blue_team_dashboard",
    LAB / "dashboard/server.py",
)
if SPEC is None or SPEC.loader is None:
    raise ImportError("Could not load the packaged Blue-team dashboard module.")
DASHBOARD = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(DASHBOARD)


class BlueTeamRangeTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.server = ThreadingHTTPServer(("127.0.0.1", 0), DASHBOARD.Handler)
        cls.thread = threading.Thread(target=cls.server.serve_forever, daemon=True)
        cls.thread.start()
        cls.base = f"http://127.0.0.1:{cls.server.server_address[1]}"

    @classmethod
    def tearDownClass(cls):
        cls.server.shutdown()
        cls.server.server_close()
        cls.thread.join(timeout=2)

    def test_dashboard_summarizes_only_synthetic_failed_signins(self):
        with mock.patch.object(DASHBOARD, "urlopen", return_value=io.BytesIO(json.dumps(EVENTS).encode())):
            with urlopen(self.base + "/api/incident", timeout=5) as response:
                self.assertEqual(response.status, 200)
                summary = json.loads(response.read())

        self.assertEqual(summary["event_count"], 9)
        self.assertEqual(summary["failed_signins"], 6)
        self.assertEqual(summary["accounts_with_failures"], ["backup-admin", "j.smith"])
        self.assertEqual(summary["failures_by_source"], {"192.0.2.44": 6})

    def test_dashboard_reports_event_service_unavailable(self):
        with mock.patch.object(DASHBOARD, "urlopen", side_effect=URLError("service offline")):
            with self.assertRaises(HTTPError) as error:
                urlopen(self.base + "/api/incident", timeout=5)

        self.assertEqual(error.exception.code, 503)
        self.assertEqual(
            json.loads(error.exception.read()),
            {"error": "The internal synthetic event service is not ready."},
        )

    def test_analyst_triage_script_reproduces_expected_counts(self):
        output = io.StringIO()
        with (
            mock.patch("urllib.request.urlopen", return_value=io.BytesIO(json.dumps(EVENTS).encode())),
            contextlib.redirect_stdout(output),
        ):
            runpy.run_path(str(LAB / "analyst/triage.py"))

        self.assertIn("Events reviewed: 9", output.getvalue())
        self.assertIn("Failed sign-ins: 6", output.getvalue())
        self.assertIn("Affected synthetic accounts: backup-admin, j.smith", output.getvalue())
        self.assertIn("192.0.2.44: 6", output.getvalue())


if __name__ == "__main__":
    unittest.main()
