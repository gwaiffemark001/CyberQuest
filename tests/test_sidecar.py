import functools
import json
import os
import platform
import signal
import shutil
import socket
import sys
import subprocess
import tempfile
import threading
import time
import unittest
from unittest import mock
from unittest.mock import patch
import urllib.error
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))

from sidecar.cyberquest_sidecar import (  # noqa: E402
    CyberQuestSidecar,
    PythonLabManager,
    SCHEMA_VERSION,
    SidecarError,
    SidecarServer,
    TerminalLabManager,
    ComposeRangeManager,
    AnalystContainerTerminalManager,
)

# Check the actual Bubblewrap namespace probe, not just whether the binary exists.
# Some Linux environments ship bwrap but disable unprivileged user/network namespaces.
SANDBOX_AVAILABLE = (
    sys.platform.startswith("linux")
    and bool(shutil.which("bwrap"))
    and Path("/usr/bin/python3").exists()
    and PythonLabManager().available()
)


class AnalystContainerTerminalPolicyTests(unittest.TestCase):
    def setUp(self):
        self.range_manager = mock.Mock()
        self.range_manager.LABS = ComposeRangeManager.LABS
        self.range_manager._manifest.side_effect = lambda lab_id: (
            ComposeRangeManager.LABS[lab_id],
            ROOT / ComposeRangeManager.LABS[lab_id]["path"],
        ) if lab_id in ComposeRangeManager.LABS else (_ for _ in ()).throw(SidecarError(404, "Unknown range"))
        self.range_manager.detect_engine.return_value = {
            "name": "docker",
            "command": ["/usr/bin/docker", "compose"],
            "version": "test-engine",
        }
        self.manager = AnalystContainerTerminalManager(self.range_manager)

    def tearDown(self):
        self.manager.sessions.clear()
        self.manager.close()

    def test_unknown_range_is_rejected_before_engine_execution(self):
        with self.assertRaises(SidecarError) as error:
            self.manager.create_session("../host")
        self.assertEqual(error.exception.status, 404)
        self.range_manager._execute.assert_not_called()

    def test_terminal_command_targets_only_fixed_analyst_service(self):
        command = self.manager._compose_command("office-network", self.range_manager.detect_engine(), tty=True)
        self.assertIn(str(ROOT / ComposeRangeManager.LABS["office-network"]["path"]), command)
        self.assertEqual(command[-5:], ["analyst", "/bin/bash", "--noprofile", "--norc", "-i"])
        self.assertIn("analyst", command)
        self.assertNotIn("docker.sock", " ".join(command))
        self.assertNotIn("exec -T", " ".join(command))
        self.assertNotIn("bash -c", " ".join(command))

    def test_terminal_command_cannot_select_host_command_or_container(self):
        command = self.manager._compose_command("blue-team-incident", self.range_manager.detect_engine(), tty=True)
        self.assertEqual(command[-5:], ["analyst", "/bin/bash", "--noprofile", "--norc", "-i"])
        self.assertIn(ComposeRangeManager.LABS["blue-team-incident"]["project"], command)
        self.assertNotIn("--privileged", command)
        self.assertNotIn("--volume", command)

    def test_analyst_terminal_resize_signals_compose_to_resize_remote_pty(self):
        master_fd, slave_fd = os.openpty()
        process = mock.Mock()
        process.pid = 54321
        process.poll.return_value = None
        session_id = "resize-test-session"
        self.manager.sessions[session_id] = {
            "id": session_id,
            "labId": "office-network",
            "state": "running",
            "expiresAt": time.time() + 60,
            "process": process,
            "masterFd": master_fd,
        }
        try:
            with mock.patch("sidecar.cyberquest_sidecar.os.killpg") as signal_process_group:
                result = self.manager.resize_for_range(
                    "office-network",
                    session_id,
                    {"columns": 71, "rows": 22},
                )
            self.assertEqual((result["columns"], result["rows"]), (71, 22))
            signal_process_group.assert_called_once_with(process.pid, signal.SIGWINCH)
        finally:
            self.manager.sessions.pop(session_id, None)
            os.close(master_fd)
            os.close(slave_fd)

    def test_container_session_creation_requires_running_fixed_analyst(self):
        self.range_manager._execute.side_effect = SidecarError(502, "analyst service is not running")
        with self.assertRaises(SidecarError) as error:
            self.manager.create_session("office-network")
        self.assertEqual(error.exception.status, 502)

    def test_session_cannot_be_reused_through_another_range_path(self):
        session_id = "session-test"
        self.manager.sessions[session_id] = {"id": session_id, "labId": "office-network", "state": "running", "expiresAt": time.time() + 60}
        with self.assertRaises(SidecarError) as error:
            self.manager._require_range_session(session_id, "blue-team-incident")
        self.assertEqual(error.exception.status, 404)


class SidecarUnitTests(unittest.TestCase):
    def test_python_sandbox_command_uses_only_the_python_workspace(self):
        manager = PythonLabManager()
        manager.bwrap = "/usr/bin/bwrap"
        manager.python = "/usr/bin/python3"
        with tempfile.TemporaryDirectory() as temp:
            workspace = Path(temp)
            source = workspace / "probe.py"
            source.write_text("print('probe')\\n", encoding="utf-8")
            with patch.object(PythonLabManager, "_process_limit", return_value=64):
                command = manager._command(workspace, source)
        self.assertIn(str(workspace), command)
        self.assertNotIn("/workspace/tools", command)
        self.assertNotIn("/workspace/evidence/IR-2026-014", command)
        self.assertNotIn("cq-linux-lab", command)


    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.db = Path(self.temp.name) / "cyberquest.sqlite3"
        self.sidecar = CyberQuestSidecar(self.db, token="test-only-fixed-token")

    def tearDown(self):
        self.sidecar.close()
        self.temp.cleanup()

    def test_migration_and_progress_backup_restore(self):
        if sys.platform != "win32":
            self.assertEqual(self.db.stat().st_mode & 0o777, 0o600)
        saved = self.sidecar.save_progress({"version": 2, "completed": ["linux-paths"]})
        self.assertTrue(saved["ok"])
        self.assertEqual(saved["schemaVersion"], SCHEMA_VERSION)
        loaded = self.sidecar.load_progress()
        self.assertEqual(loaded["payload"]["completed"], ["linux-paths"])

        backup = self.sidecar.backup()
        self.assertEqual(backup["format"], "cyberquest-sidecar-backup")
        self.assertEqual(backup["schemaVersion"], SCHEMA_VERSION)

        restored = self.sidecar.restore(backup)
        self.assertTrue(restored["restored"])

        bad = dict(backup)
        bad["formatVersion"] = 999
        with self.assertRaises(SidecarError):
            self.sidecar.restore(bad)

    def test_authentication_origin_and_unavailable_capability(self):
        with self.assertRaises(SidecarError) as auth:
            self.sidecar.authenticate("Bearer wrong")
        self.assertEqual(auth.exception.status, 403)
        self.sidecar.authenticate("Bearer test-only-fixed-token")

        with self.assertRaises(SidecarError) as origin:
            self.sidecar.check_origin("https://example.com")
        self.assertEqual(origin.exception.status, 403)
        with self.assertRaises(SidecarError) as wrong_port:
            self.sidecar.check_origin("http://127.0.0.1:3001")
        self.assertEqual(wrong_port.exception.status, 403)
        self.sidecar.check_origin("http://127.0.0.1:3000")
        self.sidecar.allowed_origins.update({"http://tauri.localhost", "tauri://localhost"})
        self.sidecar.check_origin("http://tauri.localhost")
        self.sidecar.check_origin("tauri://localhost")
        with self.assertRaises(SidecarError):
            self.sidecar.check_origin("http://tauri.localhost.attacker.invalid")

        capabilities = self.sidecar.capabilities()
        self.assertTrue(capabilities["pyodideBundled"])

        with patch.object(self.sidecar, "capabilities", return_value={"docker": False}):
            with self.assertRaises(SidecarError) as unavailable:
                self.sidecar.create_session({"provider": "docker"})
        self.assertEqual(unavailable.exception.status, 503)

    def test_diagnostics_reports_detected_tools_and_unimplemented_providers(self):
        tool_report = {"installed": False, "version": None, "probe": "not-found"}
        with patch("sidecar.cyberquest_sidecar.probe_tool_version", return_value=tool_report) as probe:
            report = self.sidecar.diagnostics()

        self.assertEqual(probe.call_count, 8)
        self.assertEqual(report["platform"], platform.system().lower())
        self.assertGreater(report["cpuCount"], 0)
        self.assertGreater(report["freeDiskBytes"], 0)
        self.assertEqual(report["tools"]["podman"], tool_report)
        self.assertTrue(report["features"]["containerLabsImplemented"])
        self.assertTrue(report["features"]["vulnerableWebTargetsImplemented"])
        self.assertFalse(report["features"]["windowsActiveDirectoryLabsImplemented"])
        self.assertFalse(report["features"]["tauriDesktopImplemented"])
        self.assertNotIn(self.sidecar.token, json.dumps(report))

    def test_session_expiry_and_lifecycle(self):
        with tempfile.TemporaryDirectory() as temp:
            sidecar = CyberQuestSidecar(Path(temp) / "db.sqlite3", token="x")
            original = sidecar.capabilities
            sidecar.capabilities = lambda: {
                **original(),
                "docker": True,
            }
            session = sidecar.create_session({"provider": "docker"})
            session_id = session["id"]
            self.assertEqual(sidecar.get_session(session_id)["state"], "started")
            self.assertEqual(sidecar.stop_session(session_id)["state"], "stopped")
            self.assertEqual(sidecar.reset_session(session_id)["state"], "started")
            session["expiresAt"] = 0
            sidecar.sessions[session_id]["expiresAt"] = 0
            with self.assertRaises(SidecarError) as expired:
                sidecar.get_session(session_id)
            self.assertEqual(expired.exception.status, 410)

    @unittest.skipUnless(SANDBOX_AVAILABLE, "Linux Bubblewrap and system Python are required")
    def test_isolated_python_output_input_errors_and_persistent_workspace(self):
        manager = self.sidecar.python_lab
        self.assertTrue(manager.available())
        session = manager.create_session()
        session_id = session["id"]

        output = manager.execute(
            session_id,
            {"code": "print('hello from isolated Python')", "timeoutMs": 1500},
        )
        self.assertEqual(output["exitCode"], 0)
        self.assertIn("hello from isolated Python", output["stdout"])
        self.assertEqual(output["stderr"], "")

        prompted = manager.execute(
            session_id,
            {"code": "print('Learner:', input())", "stdin": "analyst\n", "timeoutMs": 1500},
        )
        self.assertEqual(prompted["exitCode"], 0)
        self.assertIn("Learner: analyst", prompted["stdout"])

        broken = manager.execute(
            session_id,
            {"code": "raise ValueError('practice failure')", "timeoutMs": 1500},
        )
        self.assertEqual(broken["exitCode"], 1)
        self.assertIn("ValueError: practice failure", broken["stderr"])

        saved = manager.execute(
            session_id,
            {"code": "from pathlib import Path\nPath('note.txt').write_text('session data')\nprint('saved')"},
        )
        self.assertEqual(saved["exitCode"], 0)
        reread = manager.execute(
            session_id,
            {"code": "from pathlib import Path\nprint(Path('note.txt').read_text())"},
        )
        self.assertIn("session data", reread["stdout"])

        output_limit = manager.execute(
            session_id,
            {"code": "print('x' * 150000)"},
        )
        self.assertTrue(output_limit["stdoutTruncated"])
        self.assertLessEqual(len(output_limit["stdout"].encode("utf-8")), 128 * 1024)

        with self.assertRaises(SidecarError) as invalid_schema:
            manager.execute(session_id, {"code": "print('ok')", "shell": True})
        self.assertEqual(invalid_schema.exception.status, 400)
        with self.assertRaises(SidecarError) as invalid_timeout:
            manager.execute(session_id, {"code": "print('ok')", "timeoutMs": 6000})
        self.assertEqual(invalid_timeout.exception.status, 400)

        manager.destroy_session(session_id)

    @unittest.skipUnless(SANDBOX_AVAILABLE, "Linux Bubblewrap and system Python are required")
    def test_isolated_python_timeout_and_stop(self):
        manager = self.sidecar.python_lab
        first = manager.create_session()["id"]
        timed_out = manager.execute(
            first,
            {"code": "while True:\n    pass", "timeoutMs": 250},
        )
        self.assertTrue(timed_out["timedOut"])

        second = manager.create_session()["id"]
        outcomes = []
        worker = threading.Thread(
            target=lambda: outcomes.append(
                manager.execute(
                    second,
                    {"code": "while True:\n    pass", "timeoutMs": 5000},
                )
            )
        )
        worker.start()
        for _ in range(100):
            with manager.lock:
                running = manager.sessions[second]["process"] is not None
            if running:
                break
            time.sleep(0.01)
        manager.stop_session(second)
        worker.join(timeout=3)
        self.assertFalse(worker.is_alive(), "Stop should terminate learner code promptly.")
        self.assertEqual(len(outcomes), 1)
        self.assertTrue(outcomes[0]["stopped"])
        manager.destroy_session(first)
        manager.destroy_session(second)

    @unittest.skipUnless(SANDBOX_AVAILABLE, "Linux Bubblewrap and system Python are required")
    def test_isolated_python_cannot_read_host_file_or_reach_network(self):
        manager = self.sidecar.python_lab
        session = manager.create_session()
        with tempfile.TemporaryDirectory() as host_temp:
            host_secret = Path(host_temp) / "host-secret.txt"
            host_secret.write_text("host-only secret", encoding="utf-8")
            other_session = manager.create_session()
            other_workspace = manager.sessions[other_session["id"]]["workspace"]
            (other_workspace / "other-learner.txt").write_text("private", encoding="utf-8")
            code = (
                "from pathlib import Path\n"
                f"print('host-visible' if Path({str(host_secret)!r}).exists() else 'host-hidden')\n"
                f"print('other-visible' if Path({str(other_workspace / 'other-learner.txt')!r}).exists() else 'other-session-hidden')\n"
                "import socket\n"
                "sock = socket.socket()\n"
                "sock.settimeout(0.25)\n"
                "try:\n"
                "    sock.connect(('203.0.113.1', 80))\n"
                "    print('network-visible')\n"
                "except OSError:\n"
                "    print('network-blocked')\n"
                "finally:\n"
                "    sock.close()\n"
            )
            result = manager.execute(
                session["id"],
                {"code": code, "timeoutMs": 1500},
            )
        self.assertEqual(result["exitCode"], 0, result["stderr"])
        self.assertIn("host-hidden", result["stdout"])
        self.assertIn("other-session-hidden", result["stdout"])
        self.assertIn("network-blocked", result["stdout"])
        manager.destroy_session(session["id"])
        manager.destroy_session(other_session["id"])

    @unittest.skipUnless(SANDBOX_AVAILABLE, "Linux Bubblewrap and system Python are required")
    def test_isolated_python_reset_and_automatic_expiry_cleanup(self):
        manager = self.sidecar.python_lab
        session = manager.create_session()
        workspace = manager.sessions[session["id"]]["workspace"]
        manager.execute(
            session["id"],
            {"code": "from pathlib import Path\nPath('kept.txt').write_text('temporary')"},
        )
        self.assertTrue((workspace / "kept.txt").exists())

        manager.reset_session(session["id"])
        self.assertFalse(workspace.exists())
        clean_run = manager.execute(
            session["id"],
            {"code": "from pathlib import Path\nprint(Path('kept.txt').exists())"},
        )
        self.assertEqual(clean_run["exitCode"], 0)
        self.assertEqual(clean_run["stdout"].strip(), "False")

        with patch("sidecar.cyberquest_sidecar.PYTHON_SESSION_TTL", 1.05):
            expiring = manager.create_session()
        expiring_id = expiring["id"]
        expiring_workspace = manager.sessions[expiring_id]["workspace"]
        time.sleep(1.3)
        self.assertNotIn(expiring_id, manager.sessions)
        self.assertFalse(expiring_workspace.exists())
        manager.destroy_session(session["id"])

    def test_isolated_bash_pty_lifecycle_and_boundaries(self):
        manager = self.sidecar.terminal_lab
        if not manager.available():
            self.skipTest("Linux Bubblewrap, Bash and working namespaces are required")
        session = manager.create_session()
        other = manager.create_session()
        session_id, other_id = session["id"], other["id"]
        try:
            workspace = manager.sessions[session_id]["workspace"]
            self.assertTrue((workspace / "README.txt").is_file())
            self.assertTrue((workspace / "logs" / "auth.log").is_file())
            self.assertTrue((workspace / "logs" / "web_access.log").is_file())
            self.assertTrue((workspace / "data" / "users.csv").is_file())
            self.assertTrue((workspace / "reports").is_dir())
            evidence = workspace / "evidence" / "IR-2026-014"
            self.assertTrue((evidence / "logs" / "auth.log").is_file())
            self.assertTrue((evidence / "logs" / "nginx_access.log").is_file())
            self.assertTrue((evidence / "network" / "IR-2026-014.pcap").is_file())
            self.assertTrue((workspace / "tools" / "correlate-incident.py").is_file())
            etc_workspace = manager._system_etc_path(workspace)
            self.assertTrue((etc_workspace / "passwd").is_file())
            self.assertTrue((etc_workspace / "group").is_file())
            self.assertIn("cq-sandbox", (etc_workspace / "passwd").read_text(encoding="utf-8"))
            self.assertNotEqual((etc_workspace / "passwd").read_text(encoding="utf-8"), Path("/etc/passwd").read_text(encoding="utf-8"))
            initial = manager.poll(session_id, {"cursor": 0, "waitMs": 250})
            self.assertIn("cyberquest$ ", initial["output"])
            manager.send_input(session_id, {"text": "whoami; id; getent passwd cq-sandbox; hostname; cat /etc/os-release; if test -w evidence/IR-2026-014/logs/auth.log; then echo evidence-writable; else echo evidence-readonly; fi; if test -w tools/correlate-incident.py; then echo tools-writable; else echo tools-readonly; fi; echo identity-check-done\n"})
            identity_output = ""
            identity_cursor = initial["cursor"]
            identity_deadline = time.monotonic() + 3
            # The PTY echoes the submitted command before Bash executes it. Wait
            # for the next prompt, which is emitted only after command execution.
            while time.monotonic() < identity_deadline and "cyberquest$ " not in identity_output:
                identity_result = manager.poll(session_id, {"cursor": identity_cursor, "waitMs": 250})
                identity_cursor = identity_result["cursor"]
                identity_output += identity_result["output"]
            self.assertIn("identity-check-done", identity_output)
            self.assertIn("cq-sandbox", identity_output)
            self.assertIn("CyberQuest Training Sandbox", identity_output)
            self.assertIn("cq-linux-lab", identity_output)
            self.assertIn("evidence-readonly", identity_output)
            self.assertIn("tools-readonly", identity_output)
            resized = manager.resize(session_id, {"columns": 100, "rows": 30})
            self.assertEqual((resized["columns"], resized["rows"]), (100, 30))

            with tempfile.TemporaryDirectory() as host_temp:
                host_secret = Path(host_temp) / "host-secret.txt"
                host_secret.write_text("host-only", encoding="utf-8")
                other_workspace = manager.sessions[other_id]["workspace"]
                secret_command = (
                    f"if [ -e {str(host_secret)!r} ]; then echo host-visible; else echo host-hidden; fi; "
                    f"if [ -e {str(other_workspace / 'private.txt')!r} ]; then echo other-visible; "
                    "else echo other-session-hidden; fi; "
                    "if [ -S /run/docker.sock ]; then echo socket-visible; else echo socket-hidden; fi; "
                    "python3 -c 'import socket; s=socket.socket(); s.settimeout(.2); "
                    "code=s.connect_ex((\"203.0.113.1\", 80)); "
                    "print(\"network-blocked\" if code else \"network-visible\"); s.close()'\n"
                )
                manager.send_input(session_id, {"text": secret_command})
                cursor = identity_result["cursor"]
                received = ""
                deadline = time.monotonic() + 3
                while time.monotonic() < deadline and (
                    "\r\nnetwork-blocked\r\n" not in received or "cyberquest$ " not in received
                ):
                    result = manager.poll(session_id, {"cursor": cursor, "waitMs": 250})
                    cursor = result["cursor"]
                    received += result["output"]
                self.assertIn("\r\nhost-hidden\r\n", received)
                self.assertIn("\r\nother-session-hidden\r\n", received)
                self.assertIn("\r\nsocket-hidden\r\n", received)
                self.assertIn("\r\nnetwork-blocked\r\n", received)
                self.assertIn("cyberquest$ ", received)
                self.assertNotIn("host-only", received)

            workspace = manager.sessions[session_id]["workspace"]
            manager.send_input(session_id, {"text": "printf 'kept-data\\n' > note.txt; echo write-done\n"})
            write_output = ""
            deadline = time.monotonic() + 2
            while time.monotonic() < deadline and "cyberquest$ " not in write_output:
                written = manager.poll(session_id, {"cursor": cursor, "waitMs": 250})
                cursor = written["cursor"]
                write_output += written["output"]
            self.assertIn("write-done", write_output)
            self.assertTrue((workspace / "note.txt").exists())
            manager.send_input(session_id, {"text": "cat note.txt\n"})
            read_output = ""
            deadline = time.monotonic() + 2
            while time.monotonic() < deadline and "cyberquest$ " not in read_output:
                result = manager.poll(session_id, {"cursor": cursor, "waitMs": 250})
                cursor = result["cursor"]
                read_output += result["output"]
            self.assertIn("kept-data", read_output)

            with self.assertRaises(SidecarError):
                manager.send_input(session_id, {"text": "x" * 4097})
            with self.assertRaises(SidecarError):
                manager.resize(session_id, {"columns": 5, "rows": 24})

            manager.reset_session(session_id)
            self.assertFalse(workspace.exists())
            clean_output = ""
            clean_cursor = 0
            deadline = time.monotonic() + 2
            while time.monotonic() < deadline and "cyberquest$ " not in clean_output:
                clean = manager.poll(session_id, {"cursor": clean_cursor, "waitMs": 250})
                clean_cursor = clean["cursor"]
                clean_output += clean["output"]
            self.assertIn("cyberquest$ ", clean_output)
            manager.send_input(session_id, {"text": "if [ -e note.txt ]; then echo stale; else echo clean; fi\n"})
            clean_output = ""
            deadline = time.monotonic() + 2
            while time.monotonic() < deadline and "cyberquest$ " not in clean_output:
                clean_result = manager.poll(session_id, {"cursor": clean_cursor, "waitMs": 250})
                clean_cursor = clean_result["cursor"]
                clean_output += clean_result["output"]
            self.assertIn("clean", clean_output)

            manager.send_input(session_id, {"text": "sleep 10\n"})
            time.sleep(0.1)
            manager.send_input(session_id, {"text": "\u0003"})
            interrupt_output = ""
            cursor = clean_cursor
            deadline = time.monotonic() + 2
            while time.monotonic() < deadline and "cyberquest$ " not in interrupt_output:
                interrupted = manager.poll(session_id, {"cursor": cursor, "waitMs": 250})
                cursor = interrupted["cursor"]
                interrupt_output += interrupted["output"]
            self.assertIn("cyberquest$ ", interrupt_output)

            manager.send_input(session_id, {"text": "sleep 10\n"})
            time.sleep(0.1)
            manager.stop_session(session_id)
            self.assertIsNotNone(manager.sessions[session_id]["process"].poll())
            with self.assertRaises(SidecarError) as stopped:
                manager.send_input(session_id, {"text": "echo no\n"})
            self.assertEqual(stopped.exception.status, 409)
            manager.destroy_session(session_id)
            self.assertNotIn(session_id, manager.sessions)
        finally:
            for terminal_id in (session_id, other_id):
                if manager.has_session(terminal_id):
                    manager.destroy_session(terminal_id)

    def test_isolated_bash_pty_expires_and_cleans_up(self):
        manager = self.sidecar.terminal_lab
        if not manager.available():
            self.skipTest("Linux Bubblewrap, Bash and working namespaces are required")
        with patch("sidecar.cyberquest_sidecar.TERMINAL_SESSION_TTL", 1.05):
            session = manager.create_session()
        session_id = session["id"]
        workspace = manager.sessions[session_id]["workspace"]
        time.sleep(1.3)
        self.assertNotIn(session_id, manager.sessions)
        self.assertFalse(workspace.exists())


class SidecarHttpTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.temp = tempfile.TemporaryDirectory()
        cls.sidecar = CyberQuestSidecar(
            Path(cls.temp.name) / "http.sqlite3",
            token="http-test-token",
        )
        cls.server = SidecarServer(("127.0.0.1", 0), cls.sidecar)
        cls.thread = threading.Thread(target=cls.server.serve_forever, daemon=True)
        cls.thread.start()
        cls.base = f"http://127.0.0.1:{cls.server.server_address[1]}"

    @classmethod
    def tearDownClass(cls):
        cls.server.server_close()
        cls.thread.join(timeout=2)
        cls.temp.cleanup()

    def request(self, path, method="GET", payload=None, token="http-test-token", origin=None):
        headers = {"Authorization": f"Bearer {token}"}
        body = None
        if payload is not None:
            body = json.dumps(payload).encode("utf-8")
            headers["Content-Type"] = "application/json"
        if origin is not None:
            headers["Origin"] = origin
        request = urllib.request.Request(
            self.base + path,
            data=body,
            headers=headers,
            method=method,
        )
        try:
            with urllib.request.urlopen(request, timeout=5) as response:
                return response.status, json.loads(response.read().decode("utf-8"))
        except urllib.error.HTTPError as error:
            return error.code, json.loads(error.read().decode("utf-8"))

    def test_sidecar_sigterm_closes_server_cleanly(self):
        with tempfile.TemporaryDirectory() as temp:
            with socket.socket() as probe:
                probe.bind(("127.0.0.1", 0))
                port = probe.getsockname()[1]
            process = subprocess.Popen(
                [
                    sys.executable,
                    "-u",
                    str(ROOT / "sidecar" / "cyberquest_sidecar.py"),
                    "--host",
                    "127.0.0.1",
                    "--port",
                    str(port),
                    "--db",
                    str(Path(temp) / "sidecar.sqlite3"),
                    "--token-output",
                    str(Path(temp) / "sidecar-token.txt"),
                    "--allowed-origin",
                    "http://127.0.0.1:3000",
                ],
                stdout=subprocess.DEVNULL,
                stderr=subprocess.DEVNULL,
            )
            try:
                deadline = time.monotonic() + 5
                while time.monotonic() < deadline and process.poll() is None:
                    try:
                        with socket.create_connection(("127.0.0.1", port), timeout=0.1):
                            break
                    except OSError:
                        time.sleep(0.05)
                self.assertIsNone(process.poll(), "The sidecar should remain running before SIGTERM.")
                process.send_signal(signal.SIGTERM)
                self.assertEqual(process.wait(timeout=5), 0)
            finally:
                if process.poll() is None:
                    process.terminate()
                    process.wait(timeout=5)

    def test_http_requires_auth_and_loopback_origin(self):
        status, body = self.request("/api/v1/capabilities", token="wrong")
        self.assertEqual(status, 403)
        self.assertFalse(body["ok"])

        status, body = self.request(
            "/api/v1/progress",
            method="POST",
            payload={"version": 2, "completed": []},
            origin="https://example.com",
        )
        self.assertEqual(status, 403)

        status, body = self.request(
            "/api/v1/progress",
            method="POST",
            payload={"version": 2, "completed": []},
            origin="http://127.0.0.1:3000",
        )
        self.assertEqual(status, 200)
        self.assertTrue(body["ok"])

    def test_http_diagnostics_requires_auth_and_reports_local_setup(self):
        status, body = self.request("/api/v1/diagnostics", token="wrong")
        self.assertEqual(status, 403)
        self.assertFalse(body["ok"])

        status, body = self.request("/api/v1/diagnostics")
        self.assertEqual(status, 200)
        self.assertIn("tools", body)
        self.assertIn("virtualization", body)
        self.assertTrue(body["features"]["containerLabsImplemented"])

    def test_http_range_catalog_is_authenticated_and_allow_listed(self):
        status, body = self.request("/api/v1/ranges", token="wrong")
        self.assertEqual(status, 403)
        self.assertFalse(body["ok"])

        status, body = self.request("/api/v1/ranges")
        self.assertEqual(status, 200)
        self.assertEqual(
            [item["id"] for item in body["labs"]],
            ["office-network", "blue-team-incident"],
        )
        self.assertTrue(all(item["manifestPresent"] for item in body["labs"]))

        status, body = self.request("/api/v1/ranges/not-a-real-lab/start", method="POST", payload={}, origin="http://127.0.0.1:3000")
        self.assertEqual(status, 404)
        self.assertFalse(body["ok"])

    def test_http_python_session_and_cors(self):
        origin = "http://127.0.0.1:3000"
        request = urllib.request.Request(
            self.base + "/api/v1/python/sessions",
            headers={
                "Origin": origin,
                "Access-Control-Request-Method": "POST",
                "Access-Control-Request-Headers": "authorization,content-type",
                "Access-Control-Request-Private-Network": "true",
            },
            method="OPTIONS",
        )
        with urllib.request.urlopen(request, timeout=5) as response:
            self.assertEqual(response.status, 204)
            self.assertEqual(response.headers["Access-Control-Allow-Origin"], origin)
            self.assertEqual(response.headers["Access-Control-Allow-Private-Network"], "true")

        status, session = self.request(
            "/api/v1/python/sessions",
            method="POST",
            payload={},
            origin=origin,
        )
        if status == 503:
            self.skipTest("Bubblewrap namespace execution is unavailable in this environment")
        self.assertEqual(status, 201)
        session_id = session["id"]
        status, result = self.request(
            f"/api/v1/python/sessions/{session_id}/execute",
            method="POST",
            payload={"code": "print('HTTP sandbox works')", "timeoutMs": 1500},
            origin=origin,
        )
        self.assertEqual(status, 200)
        self.assertEqual(result["exitCode"], 0)
        self.assertIn("HTTP sandbox works", result["stdout"])

        status, destroyed = self.request(
            f"/api/v1/python/sessions/{session_id}/destroy",
            method="POST",
            payload={},
            origin=origin,
        )
        self.assertEqual(status, 200)
        self.assertEqual(destroyed["state"], "destroyed")

    def test_http_isolated_terminal_lifecycle(self):
        capabilities = self.sidecar.capabilities()
        if not capabilities["realPty"]:
            self.skipTest("Bubblewrap PTY namespace execution is unavailable")
        origin = "http://127.0.0.1:3000"
        status, session = self.request(
            "/api/v1/terminal/sessions",
            method="POST",
            payload={},
            origin=origin,
        )
        self.assertEqual(status, 201)
        session_id = session["id"]
        try:
            status, body = self.request(
                "/api/v1/terminal/sessions",
                method="POST",
                payload={},
                token="wrong",
                origin=origin,
            )
            self.assertEqual(status, 403)
            cursor = 0
            received = ""
            deadline = time.monotonic() + 2
            while time.monotonic() < deadline and "cyberquest$ " not in received:
                status, result = self.request(
                    f"/api/v1/terminal/sessions/{session_id}/poll",
                    method="POST",
                    payload={"cursor": cursor, "waitMs": 250},
                    origin=origin,
                )
                self.assertEqual(status, 200, result)
                cursor = result["cursor"]
                received += result["output"]
                if result["state"] != "running":
                    break
            self.assertIn("cyberquest$ ", received, result)
            status, resized = self.request(
                f"/api/v1/terminal/sessions/{session_id}/resize",
                method="POST",
                payload={"columns": 100, "rows": 30},
                origin=origin,
            )
            self.assertEqual(status, 200)
            self.assertEqual((resized["columns"], resized["rows"]), (100, 30))
            status, result = self.request(
                f"/api/v1/terminal/sessions/{session_id}/input",
                method="POST",
                payload={"text": "printf 'http-pty-ok\\n'\n"},
                origin=origin,
            )
            self.assertEqual(status, 200, result)
            received = ""
            deadline = time.monotonic() + 2
            while time.monotonic() < deadline and "\r\nhttp-pty-ok\r\n" not in received:
                status, result = self.request(
                    f"/api/v1/terminal/sessions/{session_id}/poll",
                    method="POST",
                    payload={"cursor": cursor, "waitMs": 250},
                    origin=origin,
                )
                self.assertEqual(status, 200, result)
                cursor = result["cursor"]
                received += result["output"]
                if result["state"] != "running":
                    break
            self.assertIn("\r\nhttp-pty-ok\r\n", received)
            status, _ = self.request(
                f"/api/v1/terminal/sessions/{session_id}/input",
                method="POST",
                payload={"text": "echo blocked\n"},
                origin="https://example.com",
            )
            self.assertEqual(status, 403)
        finally:
            self.request(
                f"/api/v1/terminal/sessions/{session_id}/destroy",
                method="POST",
                payload={},
                origin=origin,
            )


if __name__ == "__main__":
    unittest.main()
