"""CyberQuest local sidecar.

This service is intentionally a small standard-library HTTP server.  It does
not expose shell or container-engine APIs to its callers.
"""

from __future__ import annotations

import argparse
import errno
import fcntl
import json
import os
import platform
import pty
import queue
import re
import select
import secrets
import shutil
import signal
import socket
import sqlite3
import struct
import subprocess
import sys
import tempfile
import termios
import threading
import time
import tty
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlparse

try:
    import resource
except ImportError:
    resource = None


SCHEMA_VERSION = 1
MAX_PYTHON_CODE = 32 * 1024
MAX_PYTHON_STDIN = 16 * 1024
MAX_PYTHON_OUTPUT = 128 * 1024
MAX_PYTHON_WORKSPACE_BYTES = 16 * 1024 * 1024
MAX_PYTHON_WORKSPACE_ENTRIES = 256
DIAGNOSTIC_TOOLS = (
    "python3",
    "bash",
    "bwrap",
    "docker",
    "podman",
    "cargo",
    "rustc",
    "qemu-system-x86_64",
)


def probe_tool_version(name: str) -> dict:
    if name not in DIAGNOSTIC_TOOLS:
        raise ValueError("Unsupported diagnostic tool.")
    executable = shutil.which(name)
    if not executable:
        return {"installed": False, "version": None, "probe": "not-found"}
    try:
        result = subprocess.run(
            [executable, "--version"],
            capture_output=True,
            text=True,
            errors="replace",
            timeout=2,
            check=False,
        )
    except subprocess.TimeoutExpired:
        return {"installed": True, "version": None, "probe": "timed-out"}
    except OSError:
        return {"installed": True, "version": None, "probe": "failed"}
    output = result.stdout or result.stderr
    version = output.splitlines()[0][:160].strip() if output.strip() else None
    return {
        "installed": True,
        "version": version,
        "probe": "available" if result.returncode == 0 else "failed",
    }
PYTHON_SESSION_TTL = 1800
TERMINAL_SESSION_TTL = 1800
MAX_TERMINAL_INPUT = 4096
MAX_TERMINAL_OUTPUT = 256 * 1024
PTY_BRIDGE = """import errno, fcntl, os, pty, resource, select, signal, struct, sys, termios
process_limit = int(os.environ.pop("CQ_PROCESS_LIMIT"))
resource.setrlimit(resource.RLIMIT_CPU, (60, 60))
resource.setrlimit(resource.RLIMIT_AS, (1024 * 1024 * 1024, 1024 * 1024 * 1024))
resource.setrlimit(resource.RLIMIT_FSIZE, (2 * 1024 * 1024, 2 * 1024 * 1024))
resource.setrlimit(resource.RLIMIT_NOFILE, (64, 64))
resource.setrlimit(resource.RLIMIT_NPROC, (process_limit, process_limit))
resource.setrlimit(resource.RLIMIT_CORE, (0, 0))
shell = sys.argv[1]
child, terminal = pty.fork()
if child == 0:
    os.execv(shell, [shell, "--noprofile", "--norc", "-i"])
def forward_resize(_signal, _frame):
    try:
        size = fcntl.ioctl(0, termios.TIOCGWINSZ, struct.pack("HHHH", 0, 0, 0, 0))
        fcntl.ioctl(terminal, termios.TIOCSWINSZ, size)
    except OSError:
        pass
signal.signal(signal.SIGWINCH, forward_resize)
forward_resize(None, None)
status = 0
while True:
    readable, _, _ = select.select([0, terminal], [], [], 0.1)
    for source in readable:
        try:
            data = os.read(source, 8192)
        except OSError as error:
            if error.errno == errno.EIO:
                data = b""
            else:
                raise
        if not data:
            if source == terminal:
                readable = []
                break
            os.kill(child, signal.SIGHUP)
            readable = []
            break
        os.write(terminal if source == 0 else 1, data)
    ended, status = os.waitpid(child, os.WNOHANG)
    if ended:
        break
try:
    os.close(terminal)
except OSError:
    pass
if os.WIFEXITED(status):
    raise SystemExit(os.WEXITSTATUS(status))
raise SystemExit(1)
"""


class SidecarError(Exception):
    def __init__(self, status: int, message: str):
        super().__init__(message)
        self.status = status
        self.message = message


class PythonLabManager:
    """Runs learner Python only in a no-network Bubblewrap namespace."""

    def __init__(self):
        self.bwrap = shutil.which("bwrap")
        self.python = self._find_system_python()
        self.sessions: dict[str, dict] = {}
        self.lock = threading.RLock()
        self._available: bool | None = None
        self.closed = False

    @staticmethod
    def _find_system_python() -> str | None:
        candidates = (
            Path("/usr/bin/python3"),
            Path("/usr/local/bin/python3"),
            Path("/usr/bin/python3.12"),
            Path("/usr/bin/python3.11"),
        )
        for candidate in candidates:
            if candidate.exists() and candidate.resolve().is_file():
                resolved = str(candidate.resolve())
                if resolved.startswith("/usr/"):
                    return resolved
        current = Path(sys.executable).resolve()
        return str(current) if str(current).startswith("/usr/") and current.is_file() else None

    def _command(self, workspace: Path, source: Path, process_limit: int | None = None) -> list[str]:
        if not self.bwrap or not self.python:
            raise SidecarError(503, "Bubblewrap and a system Python 3 interpreter are required for isolated execution.")
        command = [
            self.bwrap,
            "--die-with-parent",
            "--unshare-all",
            "--cap-drop",
            "ALL",
            "--ro-bind",
            "/usr",
            "/usr",
        ]
        for path in ("/lib", "/lib64", "/lib32"):
            if Path(path).exists():
                command.extend(["--ro-bind-try", path, path])
        process_limit = process_limit or self._process_limit()
        runner = (
            "import resource,runpy,sys;"
            "resource.setrlimit(resource.RLIMIT_CPU,(4,4));"
            "resource.setrlimit(resource.RLIMIT_AS,(536870912,536870912));"
            "resource.setrlimit(resource.RLIMIT_FSIZE,(2097152,2097152));"
            "resource.setrlimit(resource.RLIMIT_NOFILE,(32,32));"
            f"resource.setrlimit(resource.RLIMIT_NPROC,({process_limit},{process_limit}));"
            "resource.setrlimit(resource.RLIMIT_CORE,(0,0));"
            f"sys.argv=['/workspace/{source.name}'];"
            f"runpy.run_path('/workspace/{source.name}',run_name='__main__')"
        )
        command.extend(
            [
                "--proc",
                "/proc",
                "--dev",
                "/dev",
                "--tmpfs",
                "/tmp",
                "--dir",
                "/home",
                "--dir",
                "/home/cyberquest",
                "--dir",
                "/workspace",
                "--bind",
                str(workspace),
                "/workspace",
                "--chdir",
                "/workspace",
                "--clearenv",
                "--setenv",
                "HOME",
                "/home/cyberquest",
                "--setenv",
                "PATH",
                "/usr/bin:/bin",
                "--setenv",
                "PYTHONIOENCODING",
                "utf-8",
                "--setenv",
                "PYTHONDONTWRITEBYTECODE",
                "1",
                "--",
                self.python,
                "-I",
                "-S",
                "-B",
                "-c",
                runner,
            ]
        )
        return command

    def _probe(self) -> bool:
        if platform.system() != "Linux" or resource is None or not self.bwrap or not self.python:
            return False
        try:
            with tempfile.TemporaryDirectory(prefix="cq-python-probe-") as directory:
                workspace = Path(directory)
                source = workspace / "probe.py"
                source.write_text("print('sandbox-ready')\n", encoding="utf-8")
                result = subprocess.run(
                    self._command(workspace, source),
                    check=False,
                    capture_output=True,
                    text=True,
                    timeout=3,
                    start_new_session=True,
                )
                return result.returncode == 0 and result.stdout.strip() == "sandbox-ready"
        except (OSError, subprocess.SubprocessError, SidecarError):
            return False

    def available(self) -> bool:
        if self._available is None:
            self._available = self._probe()
        return self._available

    def create_session(self) -> dict:
        self._cleanup_expired()
        if not self.available():
            raise SidecarError(
                503,
                "Isolated Python is unavailable. This Linux host needs working Bubblewrap user/network namespaces and system Python 3.",
            )
        session_id = secrets.token_urlsafe(18)
        workspace = Path(tempfile.mkdtemp(prefix="cyberquest-python-"))
        workspace.chmod(0o700)
        session = {
            "id": session_id,
            "state": "ready",
            "createdAt": time.time(),
            "expiresAt": time.time() + PYTHON_SESSION_TTL,
            "workspace": workspace,
            "process": None,
            "stopped": False,
            "timer": None,
        }
        with self.lock:
            self.sessions[session_id] = session
            self._schedule_expiry(session_id, session)
        return {
            "id": session_id,
            "state": session["state"],
            "expiresAt": session["expiresAt"],
            "isolation": "Bubblewrap user, PID, IPC, UTS and network namespaces",
            "filesystem": "Read-only system runtime; writable files limited to this session workspace",
        }

    def _get_session(self, session_id: str) -> dict:
        with self.lock:
            session = self.sessions.get(session_id)
        if not session:
            raise SidecarError(404, "Python practice session not found.")
        if session["expiresAt"] <= time.time():
            self.destroy_session(session_id)
            raise SidecarError(410, "Python practice session expired.")
        return session

    def _schedule_expiry(self, session_id: str, session: dict) -> None:
        timer = threading.Timer(
            max(1, session["expiresAt"] - time.time()),
            self._expire_session,
            args=(session_id,),
        )
        timer.daemon = True
        session["timer"] = timer
        timer.start()

    def _expire_session(self, session_id: str) -> None:
        with self.lock:
            session = self.sessions.get(session_id)
            if not session or session["expiresAt"] > time.time():
                return
        try:
            self.destroy_session(session_id)
        except SidecarError:
            return

    def _cleanup_expired(self) -> None:
        with self.lock:
            expired = [
                session_id
                for session_id, session in self.sessions.items()
                if session["expiresAt"] <= time.time()
            ]
        for session_id in expired:
            self._expire_session(session_id)

    @staticmethod
    def _process_limit() -> int:
        active_threads = 0
        current_uid = os.getuid()
        try:
            for entry in os.scandir("/proc"):
                if not entry.name.isdigit():
                    continue
                try:
                    with open(f"/proc/{entry.name}/status", encoding="utf-8") as status_file:
                        uid_line = next(line for line in status_file if line.startswith("Uid:"))
                    if int(uid_line.split()[1]) == current_uid:
                        active_threads += len(os.listdir(f"/proc/{entry.name}/task"))
                except (OSError, StopIteration, ValueError):
                    continue
        except OSError:
            active_threads = 0
        return active_threads + 32

    @staticmethod
    def _workspace_usage(workspace: Path) -> tuple[int, int]:
        total_bytes = 0
        entries = 0
        pending = [workspace]
        while pending:
            directory = pending.pop()
            try:
                children = list(os.scandir(directory))
            except FileNotFoundError:
                continue
            for entry in children:
                entries += 1
                try:
                    info = entry.stat(follow_symlinks=False)
                except FileNotFoundError:
                    continue
                if entry.is_dir(follow_symlinks=False):
                    pending.append(Path(entry.path))
                elif entry.is_file(follow_symlinks=False):
                    total_bytes += info.st_size
                if entries > MAX_PYTHON_WORKSPACE_ENTRIES or total_bytes > MAX_PYTHON_WORKSPACE_BYTES:
                    return total_bytes, entries
        return total_bytes, entries

    def execute(self, session_id: str, payload: dict) -> dict:
        allowed = {"code", "stdin", "timeoutMs"}
        if set(payload) - allowed:
            raise SidecarError(400, "Only code, stdin and timeoutMs are accepted.")
        code = payload.get("code")
        stdin = payload.get("stdin", "")
        timeout_ms = payload.get("timeoutMs", 2000)
        try:
            code_size = len(code.encode("utf-8")) if isinstance(code, str) else 0
            stdin_size = len(stdin.encode("utf-8")) if isinstance(stdin, str) else 0
        except UnicodeEncodeError as error:
            raise SidecarError(400, "Code and standard input must be valid UTF-8 text.") from error
        if not isinstance(code, str) or not code.strip() or code_size > MAX_PYTHON_CODE:
            raise SidecarError(400, "Python code must contain 1–32 KiB of UTF-8 text.")
        if not isinstance(stdin, str) or stdin_size > MAX_PYTHON_STDIN:
            raise SidecarError(400, "Standard input must be text no larger than 16 KiB.")
        if isinstance(timeout_ms, bool) or not isinstance(timeout_ms, int) or not 100 <= timeout_ms <= 5000:
            raise SidecarError(400, "timeoutMs must be an integer from 100 to 5000.")

        session = self._get_session(session_id)
        used_bytes, used_entries = self._workspace_usage(session["workspace"])
        if used_bytes > MAX_PYTHON_WORKSPACE_BYTES or used_entries >= MAX_PYTHON_WORKSPACE_ENTRIES:
            raise SidecarError(413, "This session reached its 16 MiB or 256-file workspace limit. Reset the workspace to continue.")
        with self.lock:
            if session["process"] is not None and session["process"].poll() is None:
                raise SidecarError(409, "This Python session is already running code.")
            session["stopped"] = False
        workspace = session["workspace"]
        source = workspace / "main.py"
        source.write_text(code, encoding="utf-8")
        stdout_file = tempfile.TemporaryFile()
        stderr_file = tempfile.TemporaryFile()
        started = time.monotonic()
        try:
            process = subprocess.Popen(
                self._command(workspace, source),
                stdin=subprocess.PIPE,
                stdout=stdout_file,
                stderr=stderr_file,
                close_fds=True,
                start_new_session=True,
            )
        except OSError as error:
            stdout_file.close()
            stderr_file.close()
            raise SidecarError(503, "The isolated Python process could not be started.") from error
        with self.lock:
            session["process"] = process
        timed_out = False
        storage_limited = threading.Event()
        monitor_done = threading.Event()

        def watch_workspace() -> None:
            while not monitor_done.wait(0.05):
                try:
                    size, entries = self._workspace_usage(workspace)
                except OSError:
                    size, entries = MAX_PYTHON_WORKSPACE_BYTES + 1, MAX_PYTHON_WORKSPACE_ENTRIES + 1
                if size > MAX_PYTHON_WORKSPACE_BYTES or entries > MAX_PYTHON_WORKSPACE_ENTRIES:
                    storage_limited.set()
                    try:
                        os.killpg(process.pid, signal.SIGKILL)
                    except ProcessLookupError:
                        pass
                    return

        monitor = threading.Thread(target=watch_workspace, name="cyberquest-python-quota", daemon=True)
        monitor.start()
        try:
            process.communicate(
                input=stdin.encode("utf-8"),
                timeout=timeout_ms / 1000,
            )
        except subprocess.TimeoutExpired:
            timed_out = True
            try:
                os.killpg(process.pid, signal.SIGKILL)
            except ProcessLookupError:
                pass
            process.communicate()
        finally:
            monitor_done.set()
            monitor.join(timeout=0.25)
            with self.lock:
                session["process"] = None
        stdout_file.seek(0)
        stderr_file.seek(0)
        stdout = stdout_file.read(MAX_PYTHON_OUTPUT + 1)
        stderr = stderr_file.read(MAX_PYTHON_OUTPUT + 1)
        stdout_file.close()
        stderr_file.close()
        return {
            "exitCode": process.returncode,
            "stdout": stdout[:MAX_PYTHON_OUTPUT].decode("utf-8", errors="replace"),
            "stderr": stderr[:MAX_PYTHON_OUTPUT].decode("utf-8", errors="replace"),
            "stdoutTruncated": len(stdout) > MAX_PYTHON_OUTPUT,
            "stderrTruncated": len(stderr) > MAX_PYTHON_OUTPUT,
            "timedOut": timed_out,
            "stopped": session["stopped"],
            "storageLimited": storage_limited.is_set(),
            "durationMs": round((time.monotonic() - started) * 1000),
        }

    def stop_session(self, session_id: str) -> dict:
        session = self._get_session(session_id)
        with self.lock:
            process = session["process"]
            session["stopped"] = True
        if process is not None and process.poll() is None:
            try:
                os.killpg(process.pid, signal.SIGTERM)
                process.wait(timeout=0.25)
            except subprocess.TimeoutExpired:
                try:
                    os.killpg(process.pid, signal.SIGKILL)
                except ProcessLookupError:
                    pass
            except ProcessLookupError:
                pass
        return {"id": session_id, "state": "stopped"}

    def reset_session(self, session_id: str) -> dict:
        session = self._get_session(session_id)
        self.stop_session(session_id)
        shutil.rmtree(session["workspace"])
        workspace = Path(tempfile.mkdtemp(prefix="cyberquest-python-"))
        workspace.chmod(0o700)
        session["workspace"] = workspace
        session["expiresAt"] = time.time() + PYTHON_SESSION_TTL
        session["state"] = "ready"
        timer = session.get("timer")
        if timer:
            timer.cancel()
        with self.lock:
            self._schedule_expiry(session_id, session)
        return {"id": session_id, "state": "ready", "expiresAt": session["expiresAt"]}

    def destroy_session(self, session_id: str) -> dict:
        with self.lock:
            session = self.sessions.pop(session_id, None)
        if not session:
            raise SidecarError(404, "Python practice session not found.")
        timer = session.get("timer")
        if timer and threading.current_thread() is not timer:
            timer.cancel()
        process = session.get("process")
        if process is not None and process.poll() is None:
            try:
                os.killpg(process.pid, signal.SIGKILL)
                process.wait(timeout=1)
            except (ProcessLookupError, subprocess.TimeoutExpired):
                pass
        shutil.rmtree(session["workspace"], ignore_errors=True)
        return {"id": session_id, "state": "destroyed"}

    def close(self) -> None:
        self.closed = True
        with self.lock:
            session_ids = list(self.sessions)
        for session_id in session_ids:
            try:
                self.destroy_session(session_id)
            except SidecarError:
                pass


class TerminalLabManager:
    """Runs an interactive Bash process inside a disposable Bubblewrap namespace."""

    def __init__(self):
        self.bwrap = shutil.which("bwrap")
        bash = Path("/usr/bin/bash")
        self.bash = str(bash.resolve()) if bash.exists() and bash.resolve().is_file() else None
        self.python = PythonLabManager._find_system_python()
        self.sessions: dict[str, dict] = {}
        self.lock = threading.RLock()
        self.condition = threading.Condition(self.lock)
        self._available: bool | None = None
        self.launch_queue: queue.Queue = queue.Queue()
        self.launcher = threading.Thread(target=self._launch_worker, name="cyberquest-pty-launcher", daemon=True)
        self.launcher.start()

    @staticmethod
    def _seed_terminal_workspace(workspace: Path) -> None:
        """Create a realistic, synthetic command-line workspace in /workspace."""
        (workspace / "logs").mkdir(parents=True, exist_ok=True)
        (workspace / "data").mkdir(parents=True, exist_ok=True)
        (workspace / "reports").mkdir(parents=True, exist_ok=True)
        (workspace / "README.txt").write_text(
            "CYBERQUEST REAL-WORLD BASH PRACTICE\n\n"
            "This is an isolated sandbox. The files and addresses below are synthetic.\n"
            "Use normal Linux commands; do not treat this as a toy command language.\n\n"
            "Suggested first commands:\n"
            "  pwd\n"
            "  ls -la\n"
            "  cat README.txt\n"
            "  find . -maxdepth 2 -type f -print\n",
            encoding="utf-8",
        )
        (workspace / "logs" / "auth.log").write_text(
            "2026-11-18T08:00:01Z INFO user=maya source=192.0.2.10 action=login result=success\n"
            "2026-11-18T08:02:14Z WARN user=admin source=198.51.100.23 action=login result=failed\n"
            "2026-11-18T08:02:19Z WARN user=admin source=198.51.100.23 action=login result=failed\n"
            "2026-11-18T08:02:25Z WARN user=admin source=198.51.100.23 action=login result=failed\n"
            "2026-11-18T08:04:02Z INFO user=leo source=192.0.2.11 action=login result=success\n"
            "2026-11-18T08:06:41Z WARN user=maya source=203.0.113.77 action=login result=failed\n"
            "2026-11-18T08:09:55Z WARN user=service source=192.0.2.12 action=login result=failed\n",
            encoding="utf-8",
        )
        (workspace / "logs" / "web_access.log").write_text(
            '192.0.2.10 - - [18/Nov/2026:08:00:01 +0000] "GET / HTTP/1.1" 200 1024\n'
            '192.0.2.11 - - [18/Nov/2026:08:00:03 +0000] "GET /about HTTP/1.1" 200 850\n'
            '198.51.100.23 - - [18/Nov/2026:08:02:14 +0000] "GET /admin HTTP/1.1" 403 210\n'
            '198.51.100.23 - - [18/Nov/2026:08:02:19 +0000] "POST /login HTTP/1.1" 401 330\n'
            '203.0.113.77 - - [18/Nov/2026:08:06:41 +0000] "GET /robots.txt HTTP/1.1" 404 120\n'
            '192.0.2.10 - - [18/Nov/2026:08:10:00 +0000] "GET /dashboard HTTP/1.1" 200 2048\n',
            encoding="utf-8",
        )
        (workspace / "data" / "users.csv").write_text(
            "username,department,status\n"
            "maya,security,active\n"
            "leo,engineering,active\n"
            "admin,operations,locked\n"
            "service,platform,active\n",
            encoding="utf-8",
        )
        (workspace / "data" / "indicators.txt").write_text(
            "198.51.100.23\n203.0.113.77\n198.51.100.23\n"
            "192.0.2.10\n203.0.113.77\n198.51.100.23\n",
            encoding="utf-8",
        )

        # Copy the full professional synthetic case into the disposable Bash workspace.
        # The source files are part of this repository; no host paths are mounted.
        project_root = Path(__file__).resolve().parents[1]
        evidence_source = project_root / "labs" / "professional-evidence" / "IR-2026-014"
        if evidence_source.is_dir():
            shutil.copytree(evidence_source, workspace / "evidence" / "IR-2026-014", dirs_exist_ok=True)
        scripts_source = project_root / "labs" / "professional-scripts"
        tools_target = workspace / "tools"
        tools_target.mkdir(mode=0o700, exist_ok=True)
        if scripts_source.is_dir():
            for script in scripts_source.iterdir():
                if script.is_file() and script.suffix in (".sh", ".py"):
                    shutil.copy2(script, tools_target / script.name)

        (workspace / "README.txt").write_text(
            (workspace / "README.txt").read_text(encoding="utf-8")
            + "\nProfessional synthetic case: evidence/IR-2026-014/\n"
            + "Analysis scripts: tools/ (run shell scripts with bash tools/name.sh).\n"
            + "Nmap and TShark are provided in the analyst container, not guaranteed in this minimal host sandbox.\n",
            encoding="utf-8",
        )

    @staticmethod
    def _system_etc_path(workspace: Path) -> Path:
        return workspace.with_name(workspace.name + "-etc")

    @classmethod
    def _seed_system_etc(cls, workspace: Path) -> Path:
        """Build a minimal synthetic /etc tree; never expose the host's real /etc."""
        etc_dir = cls._system_etc_path(workspace)
        etc_dir.mkdir(mode=0o755, parents=True, exist_ok=True)
        entries = {
            "passwd": "cq-sandbox:x:0:0:CyberQuest sandbox user:/home/cyberquest:/usr/bin/bash\n",
            "group": "cq-sandbox:x:0:\n",
            "nsswitch.conf": "passwd: files\ngroup: files\nshadow: files\nhosts: files\n",
            "hosts": "127.0.0.1 localhost\n127.0.1.1 cq-linux-lab\n::1 localhost ip6-localhost ip6-loopback\n",
            "hostname": "cq-linux-lab\n",
            "os-release": 'NAME="CyberQuest Training Sandbox"\nID=cyberquest\nVERSION="2026.12"\nPRETTY_NAME="CyberQuest Linux Training Sandbox"\n',
            "issue": "CyberQuest isolated Linux training environment\n",
        }
        for name, content in entries.items():
            target = etc_dir / name
            if not target.exists():
                target.write_text(content, encoding="utf-8")
                target.chmod(0o444)
        return etc_dir

    def _command(self, workspace: Path) -> list[str]:
        if not self.bwrap or not self.bash or not self.python or not resource or not sys.platform.startswith("linux"):
            raise SidecarError(503, "An isolated Linux Bash PTY requires Bubblewrap, Bash and POSIX resource limits.")
        command = [
            self.bwrap,
            "--die-with-parent",
            "--unshare-all",
            "--hostname",
            "cq-linux-lab",
            "--cap-drop",
            "ALL",
            "--ro-bind",
            "/usr",
            "/usr",
        ]
        for path in ("/lib", "/lib64", "/lib32"):
            if Path(path).exists():
                command.extend(["--ro-bind-try", path, path])
        command.extend(
            [
                "--proc",
                "/proc",
                "--dev",
                "/dev",
                "--tmpfs",
                "/tmp",
                "--dir",
                "/home",
                "--dir",
                "/home/cyberquest",
                "--dir",
                "/etc",
                "--ro-bind",
                str(self._seed_system_etc(workspace)),
                "/etc",
                "--dir",
                "/workspace",
                "--bind",
                str(workspace),
                "/workspace",
                "--ro-bind",
                str(workspace / "evidence" / "IR-2026-014"),
                "/workspace/evidence/IR-2026-014",
                "--ro-bind",
                str(workspace / "tools"),
                "/workspace/tools",
                "--chdir",
                "/workspace",
                "--clearenv",
                "--setenv",
                "HOME",
                "/home/cyberquest",
                "--setenv",
                "USER",
                "cq-sandbox",
                "--setenv",
                "LOGNAME",
                "cq-sandbox",
                "--setenv",
                "SHELL",
                "/usr/bin/bash",
                "--setenv",
                "LANG",
                "C.UTF-8",
                "--setenv",
                "PATH",
                "/usr/bin:/bin",
                "--setenv",
                "TERM",
                "dumb",
                "--setenv",
                "PS1",
                "cyberquest$ ",
                "--setenv",
                "CQ_PROCESS_LIMIT",
                str(PythonLabManager._process_limit() + 64),
                "--",
                self.python,
                "-I",
                "-S",
                "-c",
                PTY_BRIDGE,
                self.bash,
            ]
        )
        return command

    def _launch_worker(self) -> None:
        while True:
            request = self.launch_queue.get()
            if request is None:
                return
            workspace, result, completed = request
            try:
                result.append(self._launch_process(workspace))
            except Exception as error:
                result.append(error)
            finally:
                completed.set()

    def _launch(self, workspace: Path) -> tuple[subprocess.Popen, int]:
        result: list[tuple[subprocess.Popen, int] | Exception] = []
        completed = threading.Event()
        self.launch_queue.put((workspace, result, completed))
        if not completed.wait(5):
            raise SidecarError(503, "The isolated Bash launcher did not respond.")
        outcome = result[0]
        if isinstance(outcome, Exception):
            raise SidecarError(503, "The isolated Bash PTY process could not be started.") from outcome
        return outcome

    def _launch_process(self, workspace: Path) -> tuple[subprocess.Popen, int]:
        master_fd, slave_fd = pty.openpty()
        fcntl.ioctl(slave_fd, termios.TIOCSWINSZ, struct.pack("HHHH", 24, 80, 0, 0))
        tty.setraw(slave_fd)

        try:
            process = subprocess.Popen(
                self._command(workspace),
                stdin=slave_fd,
                stdout=slave_fd,
                stderr=slave_fd,
                close_fds=True,
                start_new_session=True,
                pass_fds=(slave_fd,),
            )
        except OSError:
            os.close(master_fd)
            raise
        finally:
            os.close(slave_fd)
        os.set_blocking(master_fd, False)
        return process, master_fd

    def _probe(self) -> bool:
        if not self.bwrap or not self.bash or not self.python or resource is None or not sys.platform.startswith("linux"):
            return False
        workspace = None
        process = None
        master_fd = None
        try:
            with tempfile.TemporaryDirectory(prefix="cq-terminal-probe-") as directory:
                workspace = Path(directory)
                # The probe must use the same workspace shape as a real session because
                # the evidence and tools mounts are nested read-only binds.
                self._seed_terminal_workspace(workspace)
                try:
                    process, master_fd = self._launch(workspace)
                    output = bytearray()
                    os.write(master_fd, b"whoami; id; getent passwd cq-sandbox; hostname; printf 'terminal-ready\\n'\nexit\n")
                    deadline = time.monotonic() + 3
                    while time.monotonic() < deadline:
                        readable, _, _ = select.select([master_fd], [], [], 0.1)
                        if readable:
                            try:
                                output.extend(os.read(master_fd, 4096))
                            except OSError as error:
                                if error.errno != errno.EIO:
                                    raise
                                break
                        elif process.poll() is not None:
                            break
                    process.wait(timeout=0.5)
                    return (
                        b"terminal-ready" in output
                        and b"cq-sandbox" in output
                        and b"cq-linux-lab" in output
                    )
                finally:
                    if process is not None and process.poll() is None:
                        try:
                            os.killpg(process.pid, signal.SIGKILL)
                        except ProcessLookupError:
                            pass
                        process.wait(timeout=1)
                    if master_fd is not None:
                        try:
                            os.close(master_fd)
                        except OSError:
                            pass
        except (OSError, subprocess.SubprocessError, SidecarError):
            return False
        finally:
            if workspace is not None:
                shutil.rmtree(self._system_etc_path(workspace), ignore_errors=True)

    def available(self) -> bool:
        if self._available is None:
            self._available = self._probe()
        return self._available

    def create_session(self) -> dict:
        if not self.available():
            raise SidecarError(503, "Isolated Bash PTY is unavailable. Linux Bubblewrap user/network namespaces and Bash are required.")
        workspace = Path(tempfile.mkdtemp(prefix="cyberquest-terminal-"))
        workspace.chmod(0o700)
        self._seed_terminal_workspace(workspace)
        session_id = secrets.token_urlsafe(18)
        try:
            process, master_fd = self._launch(workspace)
        except (OSError, SidecarError) as error:
            shutil.rmtree(workspace, ignore_errors=True)
            shutil.rmtree(self._system_etc_path(workspace), ignore_errors=True)
            raise SidecarError(503, "The isolated Bash PTY could not be started.") from error
        session = {
            "id": session_id,
            "state": "running",
            "exitCode": None,
            "createdAt": time.time(),
            "expiresAt": time.time() + TERMINAL_SESSION_TTL,
            "workspace": workspace,
            "process": process,
            "masterFd": master_fd,
            "output": bytearray(),
            "baseCursor": 0,
            "totalBytes": 0,
            "quotaLimited": False,
            "reader": None,
            "timer": None,
        }
        with self.lock:
            self.sessions[session_id] = session
            self._schedule_expiry(session_id, session)
            self._start_reader(session_id, session)
        deadline = time.monotonic() + 3
        with self.condition:
            while b"cyberquest$ " not in session["output"] and session["state"] == "running":
                remaining = deadline - time.monotonic()
                if remaining <= 0:
                    break
                self.condition.wait(remaining)
            ready = b"cyberquest$ " in session["output"] and session["state"] == "running"
        if not ready:
            exit_code = session["process"].poll()
            self.destroy_session(session_id)
            detail = f" (exit code {exit_code})" if exit_code is not None else " (startup timed out)"
            raise SidecarError(503, f"The isolated Bash shell did not become ready{detail}.")
        return {
            "id": session_id,
            "state": "running",
            "expiresAt": session["expiresAt"],
            "isolation": "Bubblewrap user, PID, IPC, UTS and network namespaces",
            "filesystem": "Read-only system runtime; writable files limited to this session workspace",
            "terminal": "Interactive Bash over a POSIX PTY",
        }

    def _start_reader(self, session_id: str, session: dict) -> None:
        reader = threading.Thread(
            target=self._read_output,
            args=(session_id, session),
            name="cyberquest-terminal-output",
            daemon=True,
        )
        session["reader"] = reader
        reader.start()

    def _read_output(self, session_id: str, session: dict) -> None:
        master_fd = session["masterFd"]
        while True:
            try:
                readable, _, _ = select.select([master_fd], [], [], 0.1)
                if readable:
                    try:
                        chunk = os.read(master_fd, 8192)
                    except BlockingIOError:
                        chunk = b""
                    except OSError as error:
                        if error.errno == errno.EIO:
                            break
                        raise
                    if chunk:
                        with self.condition:
                            session["output"].extend(chunk)
                            session["totalBytes"] += len(chunk)
                            overflow = len(session["output"]) - MAX_TERMINAL_OUTPUT
                            if overflow > 0:
                                del session["output"][:overflow]
                                session["baseCursor"] += overflow
                            self.condition.notify_all()
                if session["process"].poll() is not None and not readable:
                    break
                size, entries = PythonLabManager._workspace_usage(session["workspace"])
                if size > MAX_PYTHON_WORKSPACE_BYTES or entries > MAX_PYTHON_WORKSPACE_ENTRIES:
                    session["quotaLimited"] = True
                    try:
                        os.killpg(session["process"].pid, signal.SIGKILL)
                    except ProcessLookupError:
                        pass
                    break
            except (OSError, ValueError):
                break
        with self.condition:
            session["exitCode"] = session["process"].poll()
            if self.sessions.get(session_id) is session and session["state"] == "running":
                session["state"] = "stopped"
            self.condition.notify_all()

    def _get_session(self, session_id: str) -> dict:
        with self.lock:
            session = self.sessions.get(session_id)
        if not session:
            raise SidecarError(404, "Terminal practice session not found.")
        if session["expiresAt"] <= time.time():
            self.destroy_session(session_id)
            raise SidecarError(410, "Terminal practice session expired.")
        return session

    def has_session(self, session_id: str) -> bool:
        with self.lock:
            return session_id in self.sessions

    def get_session(self, session_id: str) -> dict:
        session = self._get_session(session_id)
        return {
            "id": session_id,
            "provider": "bubblewrap-pty",
            "state": session["state"],
            "createdAt": session["createdAt"],
            "expiresAt": session["expiresAt"],
        }

    def _schedule_expiry(self, session_id: str, session: dict) -> None:
        timer = threading.Timer(
            max(1, session["expiresAt"] - time.time()),
            self._expire_session,
            args=(session_id,),
        )
        timer.daemon = True
        session["timer"] = timer
        timer.start()

    def _expire_session(self, session_id: str) -> None:
        with self.lock:
            session = self.sessions.get(session_id)
            if not session or session["expiresAt"] > time.time():
                return
        try:
            self.destroy_session(session_id)
        except SidecarError:
            return

    def poll(self, session_id: str, payload: dict) -> dict:
        if set(payload) - {"cursor", "waitMs"}:
            raise SidecarError(400, "Only cursor and waitMs are accepted.")
        cursor = payload.get("cursor", 0)
        wait_ms = payload.get("waitMs", 0)
        if isinstance(cursor, bool) or not isinstance(cursor, int) or cursor < 0:
            raise SidecarError(400, "cursor must be a non-negative integer.")
        if isinstance(wait_ms, bool) or not isinstance(wait_ms, int) or not 0 <= wait_ms <= 1000:
            raise SidecarError(400, "waitMs must be an integer from 0 to 1000.")
        session = self._get_session(session_id)
        with self.condition:
            if cursor > session["totalBytes"]:
                raise SidecarError(400, "cursor is beyond the available terminal output.")
            if cursor == session["totalBytes"] and session["state"] == "running" and wait_ms:
                self.condition.wait(wait_ms / 1000)
            base_cursor = session["baseCursor"]
            output_cursor = session["totalBytes"]
            offset = max(cursor, base_cursor) - base_cursor
            output = bytes(session["output"][offset:])
            state = session["state"]
            quota_limited = session["quotaLimited"]
        return {
            "id": session_id,
            "state": state,
            "cursor": output_cursor,
            "output": output.decode("utf-8", errors="replace"),
            "truncated": cursor < base_cursor,
            "quotaLimited": quota_limited,
            "exitCode": session["exitCode"],
        }

    def send_input(self, session_id: str, payload: dict) -> dict:
        if set(payload) != {"text"} or not isinstance(payload.get("text"), str):
            raise SidecarError(400, "Terminal input must contain only a text field.")
        try:
            data = payload["text"].encode("utf-8")
        except UnicodeEncodeError as error:
            raise SidecarError(400, "Terminal input must be valid UTF-8 text.") from error
        if not data or len(data) > MAX_TERMINAL_INPUT:
            raise SidecarError(400, "Terminal input must be between 1 byte and 4 KiB.")
        session = self._get_session(session_id)
        if session["state"] != "running" or session["process"].poll() is not None:
            raise SidecarError(409, "This terminal session is not running. Reset it to start a new shell.")
        try:
            os.write(session["masterFd"], data)
        except OSError as error:
            raise SidecarError(409, "Terminal input could not be written because the shell has stopped.") from error
        return {"id": session_id, "state": "running"}

    def resize(self, session_id: str, payload: dict) -> dict:
        if set(payload) != {"columns", "rows"}:
            raise SidecarError(400, "Terminal resize requires columns and rows.")
        columns, rows = payload["columns"], payload["rows"]
        if (
            isinstance(columns, bool)
            or not isinstance(columns, int)
            or isinstance(rows, bool)
            or not isinstance(rows, int)
            or not 20 <= columns <= 250
            or not 5 <= rows <= 80
        ):
            raise SidecarError(400, "Terminal size must be 20–250 columns by 5–80 rows.")
        session = self._get_session(session_id)
        try:
            fcntl.ioctl(session["masterFd"], termios.TIOCSWINSZ, struct.pack("HHHH", rows, columns, 0, 0))
        except OSError as error:
            raise SidecarError(409, "The terminal window could not be resized.") from error
        return {"id": session_id, "columns": columns, "rows": rows}

    def _terminate(self, session: dict) -> None:
        process = session["process"]
        if process is not None and process.poll() is None:
            try:
                os.killpg(process.pid, signal.SIGTERM)
                process.wait(timeout=0.25)
            except subprocess.TimeoutExpired:
                try:
                    os.killpg(process.pid, signal.SIGKILL)
                except ProcessLookupError:
                    pass
            except ProcessLookupError:
                pass
        reader = session.get("reader")
        if reader and reader is not threading.current_thread():
            reader.join(timeout=1)
        try:
            os.close(session["masterFd"])
        except OSError:
            pass

    def stop_session(self, session_id: str) -> dict:
        session = self._get_session(session_id)
        session["state"] = "stopped"
        self._terminate(session)
        return {"id": session_id, "state": "stopped"}

    def reset_session(self, session_id: str) -> dict:
        session = self._get_session(session_id)
        self._terminate(session)
        shutil.rmtree(session["workspace"], ignore_errors=True)
        shutil.rmtree(self._system_etc_path(session["workspace"]), ignore_errors=True)
        workspace = Path(tempfile.mkdtemp(prefix="cyberquest-terminal-"))
        workspace.chmod(0o700)
        self._seed_terminal_workspace(workspace)
        try:
            process, master_fd = self._launch(workspace)
        except (OSError, SidecarError) as error:
            shutil.rmtree(workspace, ignore_errors=True)
            shutil.rmtree(self._system_etc_path(workspace), ignore_errors=True)
            session["state"] = "stopped"
            raise SidecarError(503, "The isolated Bash PTY could not be restarted.") from error
        session.update(
            {
                "state": "running",
                "exitCode": None,
                "workspace": workspace,
                "process": process,
                "masterFd": master_fd,
                "output": bytearray(),
                "baseCursor": 0,
                "totalBytes": 0,
                "quotaLimited": False,
            }
        )
        session["expiresAt"] = time.time() + TERMINAL_SESSION_TTL
        timer = session.get("timer")
        if timer:
            timer.cancel()
        with self.condition:
            self._schedule_expiry(session_id, session)
            self._start_reader(session_id, session)
        return {"id": session_id, "state": "running", "expiresAt": session["expiresAt"], "cursor": 0}

    def destroy_session(self, session_id: str) -> dict:
        with self.lock:
            session = self.sessions.pop(session_id, None)
        if not session:
            raise SidecarError(404, "Terminal practice session not found.")
        timer = session.get("timer")
        if timer and threading.current_thread() is not timer:
            timer.cancel()
        self._terminate(session)
        shutil.rmtree(session["workspace"], ignore_errors=True)
        shutil.rmtree(self._system_etc_path(session["workspace"]), ignore_errors=True)
        return {"id": session_id, "state": "destroyed"}

    def close(self) -> None:
        with self.lock:
            session_ids = list(self.sessions)
        for session_id in session_ids:
            try:
                self.destroy_session(session_id)
            except SidecarError:
                pass
        self.launch_queue.put(None)
        self.launcher.join(timeout=2)


class ComposeRangeManager:
    """Runs only packaged, fixed Compose manifests; never accepts arbitrary host commands or paths."""

    LABS = {
        "office-network": {
            "title": "Office Network — web, records and analyst workstation",
            "description": "Three disposable containers on an internal-only network. Only the training web target is published to loopback port 8088.",
            "path": "labs/ranges/office-network/compose.yaml",
            "readme": "labs/ranges/office-network/README.md",
            "url": "http://127.0.0.1:8088/",
            "project": "cyberquest-office-network",
            "published_port": 8088,
            "pid_limits": {"web": 64, "records": 48, "analyst": 48},
            "readiness": {
                "container": "analyst",
                "command": ["python3", "/lab-tools/network-check.py"],
                "expected": ("web: reachable at web:8080", "records: reachable at records:9000"),
            },
            "required_markers": (
                '127.0.0.1:8088:8080',
                'pids_limit: 64',
                'pids_limit: 48',
            ),
        },
        "blue-team-incident": {
            "title": "Blue-team Incident — synthetic identity telemetry",
            "description": "A dashboard, synthetic event service and analyst workstation on an internal-only network. Only the dashboard is published to loopback port 8090.",
            "path": "labs/ranges/blue-team-incident/compose.yaml",
            "readme": "labs/ranges/blue-team-incident/README.md",
            "url": "http://127.0.0.1:8090/",
            "project": "cyberquest-blue-team-incident",
            "published_port": 8090,
            "pid_limits": {"dashboard": 64, "events": 48, "analyst": 48},
            "readiness": {
                "container": "analyst",
                "command": ["python3", "/lab-tools/network-check.py"],
                "expected": (
                    "dashboard: reachable at dashboard:8080",
                    "events: reachable at events:9001",
                ),
            },
            "required_markers": (
                '127.0.0.1:8090:8080',
                'pids_limit: 64',
                'pids_limit: 48',
            ),
        },
    }

    REQUIRED_MANIFEST_MARKERS = (
        'internal: true',
        'cap_drop: [ALL]',
        'no-new-privileges:true',
        'read_only: true',
        'user: "65532:65532"',
    )

    def __init__(self, project_root: Path):
        self.root = Path(project_root).resolve()
        self.lock = threading.RLock()
        self.active: set[str] = set()

    @staticmethod
    def _run_probe(command: list[str], timeout: float = 4.0) -> subprocess.CompletedProcess:
        return subprocess.run(command, capture_output=True, text=True, timeout=timeout, check=False)

    def _docker_context_is_local(self, executable: str) -> bool:
        try:
            context = self._run_probe([executable, "context", "show"], timeout=2)
            if context.returncode != 0:
                return False
            name = context.stdout.strip()
            endpoint = self._run_probe(
                [executable, "context", "inspect", name, "--format", "{{.Endpoints.docker.Host}}"],
                timeout=2,
            )
            if endpoint.returncode != 0:
                return False
            host = endpoint.stdout.strip().lower()
            return host.startswith("unix://") or host.startswith("npipe://") or host.startswith("tcp://127.0.0.1:") or host.startswith("tcp://localhost:")
        except (OSError, subprocess.TimeoutExpired):
            return False

    def detect_engine(self) -> dict | None:
        docker_host = os.environ.get("DOCKER_HOST", "").strip().lower()
        if docker_host and not (docker_host.startswith("unix://") or docker_host.startswith("npipe://") or docker_host.startswith("tcp://127.0.0.1:") or docker_host.startswith("tcp://localhost:")):
            return None
        if os.environ.get("CONTAINER_CONNECTION", "").strip():
            return None
        docker = shutil.which("docker")
        if docker:
            try:
                if self._docker_context_is_local(docker):
                    info = self._run_probe([docker, "info", "--format", "{{.ServerVersion}}"], timeout=4)
                    compose = self._run_probe([docker, "compose", "version"], timeout=4)
                    if info.returncode == 0 and compose.returncode == 0:
                        return {"name": "docker", "command": [docker, "compose"], "version": info.stdout.strip()[:80]}
            except (OSError, subprocess.TimeoutExpired):
                pass

        podman = shutil.which("podman")
        if podman:
            # Remote Podman service endpoints are refused; this provider must be local.
            remote = os.environ.get("CONTAINER_HOST", "").strip().lower()
            if not remote or remote.startswith("unix://") or remote.startswith("npipe://"):
                try:
                    version = self._run_probe([podman, "--version"], timeout=3)
                    compose = self._run_probe([podman, "compose", "version"], timeout=4)
                    if version.returncode == 0 and compose.returncode == 0:
                        return {
                            "name": "podman",
                            "command": [podman, "compose"],
                            "runtime": podman,
                            "version": version.stdout.strip()[:80],
                        }
                except (OSError, subprocess.TimeoutExpired):
                    pass
        return None

    def _manifest(self, lab_id: str) -> tuple[dict, Path]:
        lab = self.LABS.get(lab_id)
        if not lab:
            raise SidecarError(404, "Unknown CyberQuest range. Only packaged range IDs are accepted.")
        path = (self.root / lab["path"]).resolve()
        try:
            path.relative_to(self.root)
        except ValueError:
            raise SidecarError(500, "The packaged range manifest is outside the CyberQuest project.")
        if not path.is_file():
            raise SidecarError(503, "The packaged range manifest is missing. Re-extract the complete CyberQuest project.")
        manifest = path.read_text(encoding="utf-8")
        required_markers = (*self.REQUIRED_MANIFEST_MARKERS, *lab["required_markers"])
        if any(marker not in manifest for marker in required_markers):
            raise SidecarError(503, "The range manifest failed its required isolation checks and will not be launched.")
        lowered = manifest.lower()
        if (
            "privileged: true" in lowered
            or "network_mode: host" in lowered
            or "pid: host" in lowered
            or "cap_add:" in lowered
            or "docker.sock" in lowered
            or re.search(r"^\s*volumes:\s*$", manifest, re.MULTILINE)
        ):
            raise SidecarError(503, "The range manifest contains a prohibited privilege, host namespace, mount or Docker-socket setting.")
        return lab, path

    def catalog(self) -> dict:
        engine = self.detect_engine()
        items = []
        for lab_id, lab in self.LABS.items():
            _, path = self._manifest(lab_id)
            with self.lock:
                active = lab_id in self.active
            items.append({
                "id": lab_id,
                "title": lab["title"],
                "description": lab["description"],
                "url": lab["url"],
                "manifestPresent": path.is_file(),
                "state": "running" if active else "stopped",
            })
        return {"available": engine is not None, "engine": engine["name"] if engine else None,
                "engineVersion": engine["version"] if engine else None, "labs": items,
                "note": "Only fixed packaged Compose manifests are accepted. The container engine is never exposed to the browser."}

    def _compose(self, lab_id: str, action: str) -> dict:
        if action not in ("up", "down", "reset", "status"):
            raise SidecarError(400, "Unsupported range operation.")
        lab, compose_path = self._manifest(lab_id)
        engine = self.detect_engine()
        if not engine:
            raise SidecarError(503, f"A local Docker or Podman CLI with Compose support is required. The range was not started. Follow {lab['readme']}.")
        command = [*engine["command"], "-f", str(compose_path), "-p", lab["project"]]
        if action == "up":
            command.extend(["up", "--build", "--detach"])
            timeout = 600
        elif action == "down":
            command.extend(["down", "--remove-orphans"])
            timeout = 90
        elif action == "reset":
            down = [*command, "down", "--remove-orphans", "--volumes"]
            self._execute(down, timeout=90)
            command.extend(["up", "--build", "--detach"])
            timeout = 600
        else:
            command.extend(["ps", "-q"])
            timeout = 20
        result = self._execute(command, timeout=timeout)
        if action in ("up", "reset"):
            if engine["name"] == "podman":
                try:
                    containers = self._apply_podman_pid_limits(engine, lab)
                    self._wait_for_podman_range(engine, lab, containers[lab["readiness"]["container"]])
                except SidecarError as error:
                    try:
                        self._execute(
                            [*engine["command"], "-f", str(compose_path), "-p", lab["project"], "down", "--remove-orphans"],
                            timeout=90,
                        )
                    except SidecarError as cleanup_error:
                        with self.lock:
                            self.active.add(lab_id)
                        raise SidecarError(
                            error.status,
                            f"{error.message} Automatic cleanup also failed: {cleanup_error.message}",
                        ) from error
                    with self.lock:
                        self.active.discard(lab_id)
                    raise
            with self.lock:
                self.active.add(lab_id)
            state = "running"
        elif action == "down":
            with self.lock:
                self.active.discard(lab_id)
            state = "stopped"
        else:
            state = "running" if result.get("stdout", "").strip() else "stopped"
            with self.lock:
                if state == "running":
                    self.active.add(lab_id)
                else:
                    self.active.discard(lab_id)
        return {"ok": True, "id": lab_id, "state": state, "url": lab["url"], "engine": engine["name"], **result}

    def _apply_podman_pid_limits(self, engine: dict, lab: dict) -> dict[str, str]:
        runtime = engine.get("runtime")
        if not runtime:
            raise SidecarError(503, "The local Podman executable was not available to apply container process limits.")
        containers = {}
        for service, limit in lab["pid_limits"].items():
            result = self._execute(
                [
                    runtime,
                    "ps",
                    "--quiet",
                    "--filter",
                    f"label=com.docker.compose.project={lab['project']}",
                    "--filter",
                    f"label=com.docker.compose.service={service}",
                ],
                timeout=20,
            )
            container_ids = result["stdout"].split()
            if len(container_ids) != 1:
                raise SidecarError(
                    502,
                    f"Could not identify exactly one Podman {service} container to enforce its process limit.",
                )
            containers[service] = container_ids[0]
            self._execute(
                [runtime, "update", "--pids-limit", str(limit), container_ids[0]],
                timeout=20,
            )
            verification = self._execute(
                [runtime, "exec", container_ids[0], "cat", "/sys/fs/cgroup/pids.max"],
                timeout=20,
            )
            if verification["stdout"].strip() != str(limit):
                raise SidecarError(
                    502,
                    f"Podman did not apply the expected {limit}-process limit to the {service} container.",
                )
        return containers

    def _wait_for_podman_range(self, engine: dict, lab: dict, analyst_id: str) -> None:
        runtime = engine["runtime"]
        deadline = time.monotonic() + 90
        last_output = ""
        while time.monotonic() < deadline:
            readiness = lab["readiness"]
            try:
                result = self._execute(
                    [runtime, "exec", analyst_id, *readiness["command"]],
                    timeout=30,
                )
            except SidecarError as error:
                if error.status != 504:
                    raise
                last_output = error.message
                time.sleep(0.5)
                continue
            last_output = result["stdout"].strip()
            if all(marker in last_output for marker in readiness["expected"]):
                try:
                    with socket.create_connection(("127.0.0.1", lab["published_port"]), timeout=2):
                        return
                except OSError:
                    pass
            time.sleep(0.5)
        raise SidecarError(
            504,
            "The Podman range did not become reachable within 90 seconds. "
            f"Analyst connectivity check: {last_output or 'no output'}.",
        )

    @staticmethod
    def _execute(command: list[str], timeout: int) -> dict:
        try:
            result = subprocess.run(command, capture_output=True, text=True, timeout=timeout, check=False)
        except subprocess.TimeoutExpired:
            raise SidecarError(504, "The local range operation timed out. Inspect the container engine, then stop or reset the lab before retrying.")
        except OSError:
            raise SidecarError(503, "The local container engine could not be started.")
        stdout = (result.stdout or "")[-8000:]
        stderr = (result.stderr or "")[-8000:]
        if result.returncode != 0:
            detail = stderr.strip() or stdout.strip() or f"Process exited with code {result.returncode}."
            raise SidecarError(502, "The packaged range operation failed: " + detail[-1200:])
        return {"stdout": stdout, "stderr": stderr}

    def start(self, lab_id: str) -> dict:
        return self._compose(lab_id, "up")

    def stop(self, lab_id: str) -> dict:
        result = self._compose(lab_id, "down")
        return result

    def reset(self, lab_id: str) -> dict:
        return self._compose(lab_id, "reset")

    def status(self, lab_id: str) -> dict:
        return self._compose(lab_id, "status")

    def close(self) -> None:
        with self.lock:
            active = list(self.active)
        for lab_id in active:
            try:
                self.stop(lab_id)
            except SidecarError:
                pass




class AnalystContainerTerminalManager(TerminalLabManager):
    """Connects xterm.js to the analyst service in one fixed, running Compose range.

    The browser never receives an engine socket, container ID, manifest path or
    command selector. The only host process launched is the reviewed Compose
    CLI with a fixed manifest, project, service and Bash executable.
    """

    def __init__(self, range_manager: ComposeRangeManager):
        super().__init__()
        self.range_manager = range_manager
        self._launch_context_lock = threading.RLock()
        self._creation_lock = threading.Lock()
        self._launch_lab_id: str | None = None

    @staticmethod
    def _seed_terminal_workspace(workspace: Path) -> None:
        # The actual writable scratch area is the analyst container's bounded
        # /tmp tmpfs. This host directory is retained only to reuse the common
        # bounded PTY/session lifecycle implementation.
        (workspace / "reports").mkdir(mode=0o700, parents=True, exist_ok=True)

    def available(self) -> bool:
        return bool(
            sys.platform.startswith("linux")
            and resource is not None
            and self.range_manager.detect_engine()
        )

    @staticmethod
    def _engine_environment() -> dict[str, str]:
        # Keep only the settings required by local rootless engines. In
        # particular, never inherit arbitrary COMPOSE_FILE, profile, endpoint
        # or remote-container context overrides into a terminal session.
        environment = {
            "PATH": os.environ.get("PATH", "/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin"),
            "HOME": str(Path.home()),
            "TERM": "xterm-256color",
            "LANG": "C.UTF-8",
        }
        for name in ("XDG_RUNTIME_DIR", "XDG_CONFIG_HOME", "DOCKER_CONFIG", "DOCKER_CONTEXT", "DOCKER_HOST", "CONTAINER_HOST"):
            value = os.environ.get(name)
            if value:
                environment[name] = value
        return environment

    def _compose_command(self, lab_id: str, engine: dict, *, tty: bool) -> list[str]:
        lab, manifest = self.range_manager._manifest(lab_id)
        command = [
            *engine["command"],
            "-f", str(manifest),
            "-p", lab["project"],
            "exec",
        ]
        if tty:
            # No -T: Compose sees the local PTY and allocates a remote PTY.
            command.extend([
                "--interactive",
                "--workdir", "/lab",
                "--env", "TERM=xterm-256color",
                "--env", "PS1=cyberquest$ ",
                "analyst",
                "/bin/bash", "--noprofile", "--norc", "-i",
            ])
        else:
            command.extend(["-T", "analyst", "/usr/bin/true"])
        return command

    def _launch(self, workspace: Path) -> tuple[subprocess.Popen, int]:
        # The inherited launch worker gives a single place to start processes
        # safely. Serialize the selected, validated range while it launches.
        with self._launch_context_lock:
            if self._launch_lab_id not in self.range_manager.LABS:
                raise SidecarError(400, "An allow-listed analyst range must be selected.")
            return super()._launch(workspace)

    def _launch_process(self, workspace: Path) -> tuple[subprocess.Popen, int]:
        lab_id = self._launch_lab_id
        if lab_id not in self.range_manager.LABS:
            raise SidecarError(400, "An allow-listed analyst range must be selected.")
        lab, _ = self.range_manager._manifest(lab_id)
        engine = self.range_manager.detect_engine()
        if not engine:
            raise SidecarError(503, "A reachable local Docker or Podman Compose engine is required.")
        command = self._compose_command(lab_id, engine, tty=True)
        master_fd, slave_fd = pty.openpty()
        fcntl.ioctl(slave_fd, termios.TIOCSWINSZ, struct.pack("HHHH", 24, 80, 0, 0))
        tty.setraw(slave_fd)
        try:
            process = subprocess.Popen(
                command,
                stdin=slave_fd,
                stdout=slave_fd,
                stderr=slave_fd,
                env=self._engine_environment(),
                close_fds=True,
                start_new_session=True,
                pass_fds=(slave_fd,),
            )
        except OSError:
            os.close(master_fd)
            raise
        finally:
            os.close(slave_fd)
        os.set_blocking(master_fd, False)
        return process, master_fd

    def create_session(self, lab_id: str) -> dict:
        with self._creation_lock:
            lab, manifest = self.range_manager._manifest(lab_id)
            engine = self.range_manager.detect_engine()
            if not engine:
                raise SidecarError(503, "A local Docker or Podman Compose engine is required.")
            with self.lock:
                if any(session.get("state") == "running" for session in self.sessions.values()):
                    raise SidecarError(409, "Only one analyst-container terminal may be active at a time.")
            # Check that the chosen fixed analyst service is already running.
            # This probe executes only /usr/bin/true; it accepts no user command.
            self.range_manager._execute(self._compose_command(lab_id, engine, tty=False), timeout=8)
            self._launch_lab_id = lab_id
            try:
                session = super().create_session()
            finally:
                self._launch_lab_id = None
            session_record = self.sessions.get(session["id"])
            if session_record is None:
                raise SidecarError(500, "The analyst-container terminal session could not be registered.")
            session_record["labId"] = lab_id
            return {
                **session,
                "provider": "compose-analyst",
                "labId": lab_id,
                "terminal": f"Interactive Bash inside the {lab['title']} analyst service",
                "isolation": "Fixed local Compose service; non-root UID 65532; internal-only training network",
                "filesystem": "Read-only image and evidence; temporary writes limited to the analyst container's bounded /tmp tmpfs",
            }

    def _require_range_session(self, session_id: str, lab_id: str) -> dict:
        if lab_id not in self.range_manager.LABS:
            raise SidecarError(404, "Unknown CyberQuest range.")
        session = self._get_session(session_id)
        if session.get("labId") != lab_id:
            raise SidecarError(404, "Analyst terminal session not found in this range.")
        return session

    def poll_for_range(self, lab_id: str, session_id: str, payload: dict) -> dict:
        self._require_range_session(session_id, lab_id)
        return super().poll(session_id, payload)

    def input_for_range(self, lab_id: str, session_id: str, payload: dict) -> dict:
        self._require_range_session(session_id, lab_id)
        return super().send_input(session_id, payload)

    def resize_for_range(self, lab_id: str, session_id: str, payload: dict) -> dict:
        session = self._require_range_session(session_id, lab_id)
        result = super().resize(session_id, payload)
        process = session["process"]
        if process is not None and process.poll() is None:
            try:
                os.killpg(process.pid, signal.SIGWINCH)
            except ProcessLookupError as error:
                raise SidecarError(409, "The analyst terminal process has stopped.") from error
        return result

    def stop_for_range(self, lab_id: str, session_id: str) -> dict:
        self._require_range_session(session_id, lab_id)
        return super().stop_session(session_id)

    def reset_for_range(self, lab_id: str, session_id: str) -> dict:
        self._require_range_session(session_id, lab_id)
        with self._creation_lock:
            self._launch_lab_id = lab_id
            try:
                return super().reset_session(session_id)
            finally:
                self._launch_lab_id = None

    def destroy_for_range(self, lab_id: str, session_id: str) -> dict:
        self._require_range_session(session_id, lab_id)
        return super().destroy_session(session_id)


class CyberQuestSidecar:
    def __init__(
        self,
        db_path: Path,
        token: str | None = None,
        allowed_origins: set[str] | None = None,
    ):
        self.db_path = Path(db_path)
        self.db_path.parent.mkdir(parents=True, mode=0o700, exist_ok=True)
        self.token = token or secrets.token_urlsafe(32)
        self.started_at = time.monotonic()
        self.request_times: dict[str, list[float]] = {}
        self.sessions: dict[str, dict] = {}
        self.lock = threading.Lock()
        self.allowed_origins = allowed_origins or {
            "http://127.0.0.1:3000",
            "http://localhost:3000",
            "http://127.0.0.1:5173",
            "http://localhost:5173",
            "http://127.0.0.1:5500",
            "http://localhost:5500",
            "http://127.0.0.1:8000",
            "http://localhost:8000",
        }
        self.python_lab = PythonLabManager()
        self.terminal_lab = TerminalLabManager()
        self.range_manager = ComposeRangeManager(Path(__file__).resolve().parent.parent)
        self.analyst_terminal = AnalystContainerTerminalManager(self.range_manager)
        self._migrate()
        self.db_path.chmod(0o600)

    def _connect(self) -> sqlite3.Connection:
        connection = sqlite3.connect(self.db_path, timeout=5)
        connection.row_factory = sqlite3.Row
        return connection

    def _migrate(self) -> None:
        with self._connect() as connection:
            connection.execute(
                "CREATE TABLE IF NOT EXISTS schema_migrations "
                "(version INTEGER PRIMARY KEY, applied_at TEXT NOT NULL)"
            )
            applied = connection.execute(
                "SELECT version FROM schema_migrations"
            ).fetchall()
            applied_versions = {row["version"] for row in applied}
            if SCHEMA_VERSION not in applied_versions:
                connection.executescript(
                    """
                    CREATE TABLE IF NOT EXISTS learner_progress (
                        id INTEGER PRIMARY KEY CHECK (id = 1),
                        payload TEXT NOT NULL,
                        updated_at TEXT NOT NULL
                    );
                    CREATE TABLE IF NOT EXISTS lab_sessions (
                        id TEXT PRIMARY KEY,
                        provider TEXT NOT NULL,
                        state TEXT NOT NULL,
                        created_at REAL NOT NULL,
                        expires_at REAL NOT NULL,
                        detail TEXT NOT NULL
                    );
                    """
                )
                connection.execute(
                    "INSERT INTO schema_migrations(version, applied_at) "
                    "VALUES (?, datetime('now'))",
                    (SCHEMA_VERSION,),
                )

    def authenticate(self, authorization: str | None) -> None:
        if not authorization or not authorization.startswith("Bearer "):
            raise SidecarError(401, "A bearer token is required.")
        if not secrets.compare_digest(authorization.removeprefix("Bearer "), self.token):
            raise SidecarError(403, "The bearer token is invalid.")

    def check_origin(self, origin: str | None) -> None:
        if not origin or origin not in self.allowed_origins:
            raise SidecarError(403, "The request Origin is not in the local allowlist.")

    def rate_limit(self, key: str, limit: int = 30, window_seconds: int = 60) -> None:
        now = time.monotonic()
        with self.lock:
            times = [stamp for stamp in self.request_times.get(key, []) if now - stamp < window_seconds]
            if len(times) >= limit:
                raise SidecarError(429, "Too many requests. Wait before trying again.")
            times.append(now)
            self.request_times[key] = times

    def capabilities(self) -> dict:
        shutil_which = shutil.which
        docker = shutil_which("docker")
        podman = shutil_which("podman")
        python = shutil_which("python3") or shutil_which("python")
        tauri = shutil_which("cargo")
        sandbox_ready = self.python_lab.available()
        terminal_ready = self.terminal_lab.available()
        range_engine = self.range_manager.detect_engine()
        return {
            "platform": platform.system().lower(),
            "architecture": platform.machine(),
            "python": bool(python),
            "docker": bool(docker),
            "podman": bool(podman),
            "tauri_build_tool": bool(tauri),
            "realPty": terminal_ready,
            "terminalIsolationProvider": "bubblewrap" if terminal_ready else None,
            "xtermBundled": True,
            "pyodideBundled": True,
            "nativePythonIsolated": sandbox_ready,
            "pythonIsolationProvider": "bubblewrap" if sandbox_ready else None,
            "containerRanges": range_engine is not None,
            "analystContainerTerminal": bool(range_engine and sys.platform.startswith("linux")),
            "analystTerminalProvider": range_engine["name"] if range_engine and sys.platform.startswith("linux") else None,
            "rangeProvider": range_engine["name"] if range_engine else None,
            "virtualMachines": False,
            "storage": "sqlite",
            "sqliteSchemaVersion": SCHEMA_VERSION,
        }

    def diagnostics(self) -> dict:
        capabilities = self.capabilities()
        try:
            memory_bytes = os.sysconf("SC_PAGE_SIZE") * os.sysconf("SC_PHYS_PAGES")
            if memory_bytes <= 0:
                memory_bytes = None
        except (AttributeError, OSError, ValueError):
            memory_bytes = None
        try:
            free_disk_bytes = shutil.disk_usage(self.db_path.parent).free
        except OSError:
            free_disk_bytes = None
        kvm_device = Path("/dev/kvm")
        return {
            "platform": capabilities["platform"],
            "architecture": capabilities["architecture"],
            "cpuCount": os.cpu_count(),
            "memoryBytes": memory_bytes,
            "freeDiskBytes": free_disk_bytes,
            "tools": {name: probe_tool_version(name) for name in DIAGNOSTIC_TOOLS},
            "virtualization": {
                "kvmDevicePresent": kvm_device.exists(),
                "kvmDeviceAccessible": os.access(kvm_device, os.R_OK | os.W_OK),
                "vmProviderImplemented": False,
            },
            "features": {
                "realLinuxBash": capabilities["realPty"],
                "isolatedNativePython": capabilities["nativePythonIsolated"],
                "containerEngineInstalled": capabilities["docker"] or capabilities["podman"],
                "containerEngineReachable": capabilities["containerRanges"],
                "containerLabsImplemented": True,
                "vulnerableWebTargetsImplemented": True,
                "windowsActiveDirectoryLabsImplemented": False,
                "tauriDesktopImplemented": False,
            },
            "reportScope": (
                "Local capability snapshot only. Tool presence does not prove a daemon, "
                "sandbox, VM provider, container lab or desktop installer is usable."
            ),
        }

    def close(self) -> None:
        self.analyst_terminal.close()
        self.range_manager.close()
        self.python_lab.close()
        self.terminal_lab.close()

    def create_session(self, payload: dict) -> dict:
        provider = payload.get("provider")
        if provider not in ("docker", "podman", "pty", "range"):
            raise SidecarError(400, "Unsupported provider.")
        if provider == "pty":
            session = self.terminal_lab.create_session()
            return {**session, "provider": "bubblewrap-pty"}
        caps = self.capabilities()
        capability_key = {
            "docker": "docker",
            "podman": "podman",
            "pty": "realPty",
            "range": "containerRanges",
        }[provider]
        if not caps[capability_key]:
            raise SidecarError(
                503,
                "This capability is unavailable on the current machine. "
                "Use the simulated browser mode until its runtime is installed and verified.",
            )
        session_id = secrets.token_urlsafe(18)
        now = time.time()
        session = {
            "id": session_id,
            "provider": provider,
            "state": "started",
            "createdAt": now,
            "expiresAt": now + 1800,
            "detail": "Verified provider session",
        }
        with self.lock:
            self.sessions[session_id] = session
        with self._connect() as connection:
            connection.execute(
                "INSERT INTO lab_sessions(id,provider,state,created_at,expires_at,detail) "
                "VALUES(?,?,?,?,?,?)",
                (
                    session_id,
                    provider,
                    session["state"],
                    session["createdAt"],
                    session["expiresAt"],
                    session["detail"],
                ),
            )
        return session

    def get_session(self, session_id: str) -> dict:
        if self.terminal_lab.has_session(session_id):
            return self.terminal_lab.get_session(session_id)
        now = time.time()
        with self.lock:
            session = self.sessions.get(session_id)
        if not session:
            raise SidecarError(404, "Laboratory session not found.")
        if session["expiresAt"] <= now:
            self.destroy_session(session_id)
            raise SidecarError(410, "Laboratory session expired.")
        return session

    def stop_session(self, session_id: str) -> dict:
        if self.terminal_lab.has_session(session_id):
            return self.terminal_lab.stop_session(session_id)
        session = self.get_session(session_id)
        session["state"] = "stopped"
        with self._connect() as connection:
            connection.execute("UPDATE lab_sessions SET state='stopped' WHERE id=?", (session_id,))
        return session

    def reset_session(self, session_id: str) -> dict:
        if self.terminal_lab.has_session(session_id):
            return self.terminal_lab.reset_session(session_id)
        session = self.get_session(session_id)
        session["state"] = "started"
        session["expiresAt"] = time.time() + 1800
        with self._connect() as connection:
            connection.execute(
                "UPDATE lab_sessions SET state='started',expires_at=? WHERE id=?",
                (session["expiresAt"], session_id),
            )
        return session

    def destroy_session(self, session_id: str) -> dict:
        if self.terminal_lab.has_session(session_id):
            return self.terminal_lab.destroy_session(session_id)
        with self.lock:
            session = self.sessions.pop(session_id, None)
        with self._connect() as connection:
            connection.execute("DELETE FROM lab_sessions WHERE id=?", (session_id,))
        if not session:
            raise SidecarError(404, "Laboratory session not found.")
        session["state"] = "destroyed"
        return session

    def save_progress(self, payload: dict) -> dict:
        payload_text = json.dumps(payload, ensure_ascii=False, separators=(",", ":"))
        with self._connect() as connection:
            connection.execute(
                "INSERT INTO learner_progress(id,payload,updated_at) "
                "VALUES(1,?,datetime('now')) "
                "ON CONFLICT(id) DO UPDATE SET payload=excluded.payload,"
                "updated_at=excluded.updated_at",
                (payload_text,),
            )
        return {"ok": True, "schemaVersion": SCHEMA_VERSION}

    def load_progress(self) -> dict:
        with self._connect() as connection:
            row = connection.execute(
                "SELECT payload,updated_at FROM learner_progress WHERE id=1"
            ).fetchone()
        if not row:
            return {"schemaVersion": SCHEMA_VERSION, "payload": None}
        return {
            "schemaVersion": SCHEMA_VERSION,
            "payload": json.loads(row["payload"]),
            "updatedAt": row["updated_at"],
        }

    def backup(self) -> dict:
        progress = self.load_progress()
        sessions = []
        with self._connect() as connection:
            rows = connection.execute(
                "SELECT id,provider,state,created_at,expires_at,detail FROM lab_sessions"
            ).fetchall()
            sessions = [dict(row) for row in rows]
        return {
            "format": "cyberquest-sidecar-backup",
            "formatVersion": 1,
            "schemaVersion": SCHEMA_VERSION,
            "progress": progress,
            "sessions": sessions,
        }

    def restore(self, payload: dict) -> dict:
        if payload.get("format") != "cyberquest-sidecar-backup" or payload.get("formatVersion") != 1:
            raise SidecarError(400, "Unsupported backup format.")
        if payload.get("schemaVersion") != SCHEMA_VERSION:
            raise SidecarError(400, "Unsupported SQLite schema version.")
        progress = payload.get("progress")
        if not isinstance(progress, dict) or ("payload" in progress and progress["payload"] is not None and not isinstance(progress["payload"], dict)):
            raise SidecarError(400, "The backup progress payload is invalid.")
        with self._connect() as connection:
            connection.execute("DELETE FROM learner_progress")
            if progress.get("payload") is not None:
                connection.execute(
                    "INSERT INTO learner_progress(id,payload,updated_at) VALUES(1,?,datetime('now'))",
                    (json.dumps(progress["payload"], ensure_ascii=False),),
                )
        return {"ok": True, "restored": True}


class SidecarHandler(BaseHTTPRequestHandler):
    server: "SidecarServer"

    def log_message(self, fmt: str, *args) -> None:
        return

    def send_json(self, status: int, payload: dict) -> None:
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        origin = self.headers.get("Origin")
        if origin in self.server.sidecar.allowed_origins:
            self.send_header("Access-Control-Allow-Origin", origin)
            self.send_header("Vary", "Origin")
        self.end_headers()
        self.wfile.write(body)

    def read_json(self) -> dict:
        content_type = self.headers.get("Content-Type", "").split(";", 1)[0].strip().lower()
        if content_type != "application/json":
            raise SidecarError(415, "Content-Type must be application/json.")
        try:
            length = int(self.headers.get("Content-Length", "0"))
        except ValueError:
            raise SidecarError(400, "Invalid Content-Length.")
        if length < 1 or length > 2 * 1024 * 1024:
            raise SidecarError(413, "The JSON body must be between 1 byte and 2 MB.")
        try:
            payload = json.loads(self.rfile.read(length).decode("utf-8"))
        except (UnicodeDecodeError, json.JSONDecodeError):
            raise SidecarError(400, "Malformed JSON.")
        if not isinstance(payload, dict):
            raise SidecarError(400, "A JSON object is required.")
        return payload

    def dispatch(self) -> None:
        try:
            parsed = urlparse(self.path)
            if parsed.query:
                raise SidecarError(400, "Query parameters are not supported.")
            if self.command == "OPTIONS":
                self.server.sidecar.check_origin(self.headers.get("Origin"))
                self.send_response(204)
                self.send_header("Access-Control-Allow-Origin", self.headers["Origin"])
                self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
                self.send_header("Access-Control-Allow-Headers", "Authorization, Content-Type")
                if self.headers.get("Access-Control-Request-Private-Network") == "true":
                    self.send_header("Access-Control-Allow-Private-Network", "true")
                self.send_header("Access-Control-Max-Age", "600")
                self.send_header("Vary", "Origin")
                self.send_header("Content-Length", "0")
                self.end_headers()
                return
            self.server.sidecar.authenticate(self.headers.get("Authorization"))
            if self.command in ("POST", "PUT", "DELETE", "PATCH"):
                self.server.sidecar.check_origin(self.headers.get("Origin"))
                if "/terminal/" in parsed.path and parsed.path.endswith("/poll"):
                    rate_scope, rate_limit = "terminal-poll", 180
                elif "/terminal/" in parsed.path and parsed.path.endswith("/input"):
                    rate_scope, rate_limit = "terminal-input", 2400
                elif "/terminal/" in parsed.path and parsed.path.endswith("/resize"):
                    rate_scope, rate_limit = "terminal-resize", 120
                elif "/terminal/" in parsed.path:
                    rate_scope, rate_limit = "terminal", 20
                elif "/python/" in parsed.path:
                    rate_scope, rate_limit = "python", 20
                else:
                    rate_scope, rate_limit = "general", 20
                self.server.sidecar.rate_limit(
                    f"{self.client_address[0]}:{self.headers.get('Authorization')}:{rate_scope}",
                    limit=rate_limit,
                )

            if self.command == "GET" and parsed.path == "/api/v1/capabilities":
                self.send_json(200, self.server.sidecar.capabilities())
            elif self.command == "GET" and parsed.path == "/api/v1/diagnostics":
                self.send_json(200, self.server.sidecar.diagnostics())
            elif self.command == "GET" and parsed.path == "/api/v1/progress":
                self.send_json(200, self.server.sidecar.load_progress())
            elif self.command == "POST" and parsed.path == "/api/v1/progress":
                self.send_json(200, self.server.sidecar.save_progress(self.read_json()))
            elif self.command == "GET" and parsed.path == "/api/v1/storage/backup":
                self.send_json(200, self.server.sidecar.backup())
            elif self.command == "POST" and parsed.path == "/api/v1/storage/restore":
                self.send_json(200, self.server.sidecar.restore(self.read_json()))
            elif self.command == "POST" and parsed.path == "/api/v1/sessions":
                self.send_json(201, self.server.sidecar.create_session(self.read_json()))
            elif parsed.path == "/api/v1/ranges" and self.command == "GET":
                self.send_json(200, self.server.sidecar.range_manager.catalog())
            elif parsed.path.startswith("/api/v1/ranges/") and "/terminal/sessions" in parsed.path:
                parts = parsed.path.strip("/").split("/")
                if len(parts) == 6 and parts[:3] == ["api", "v1", "ranges"] and parts[4:] == ["terminal", "sessions"] and self.command == "POST":
                    payload = self.read_json()
                    if payload:
                        raise SidecarError(400, "Analyst terminal session creation takes an empty JSON object.")
                    self.send_json(201, self.server.sidecar.analyst_terminal.create_session(parts[3]))
                elif len(parts) == 8 and parts[:3] == ["api", "v1", "ranges"] and parts[4:6] == ["terminal", "sessions"] and self.command == "POST":
                    lab_id, session_id, action = parts[3], parts[6], parts[7]
                    manager = self.server.sidecar.analyst_terminal
                    if action == "poll":
                        self.send_json(200, manager.poll_for_range(lab_id, session_id, self.read_json()))
                    elif action == "input":
                        self.send_json(200, manager.input_for_range(lab_id, session_id, self.read_json()))
                    elif action == "resize":
                        self.send_json(200, manager.resize_for_range(lab_id, session_id, self.read_json()))
                    elif action == "stop":
                        if self.read_json():
                            raise SidecarError(400, "The stop action takes an empty JSON object.")
                        self.send_json(200, manager.stop_for_range(lab_id, session_id))
                    elif action == "reset":
                        if self.read_json():
                            raise SidecarError(400, "The reset action takes an empty JSON object.")
                        self.send_json(200, manager.reset_for_range(lab_id, session_id))
                    elif action == "destroy":
                        if self.read_json():
                            raise SidecarError(400, "The destroy action takes an empty JSON object.")
                        self.send_json(200, manager.destroy_for_range(lab_id, session_id))
                    else:
                        raise SidecarError(404, "Unknown analyst terminal action.")
                else:
                    raise SidecarError(404, "Unknown analyst terminal route.")
            elif parsed.path.startswith("/api/v1/ranges/"):
                parts = parsed.path.strip("/").split("/")
                if len(parts) != 5 or parts[:3] != ["api", "v1", "ranges"]:
                    raise SidecarError(404, "Unknown range route.")
                lab_id, action = parts[3], parts[4]
                if action == "status" and self.command == "GET":
                    self.send_json(200, self.server.sidecar.range_manager.status(lab_id))
                elif self.command == "POST":
                    if self.read_json():
                        raise SidecarError(400, "Range lifecycle actions take an empty JSON object.")
                    actions = {"start": self.server.sidecar.range_manager.start,
                               "stop": self.server.sidecar.range_manager.stop,
                               "reset": self.server.sidecar.range_manager.reset}
                    if action not in actions:
                        raise SidecarError(404, "Unknown range action.")
                    self.send_json(200, actions[action](lab_id))
                else:
                    raise SidecarError(405, "Unsupported range method.")
            elif self.command == "POST" and parsed.path == "/api/v1/terminal/sessions":
                payload = self.read_json()
                if payload:
                    raise SidecarError(400, "Terminal session creation takes an empty JSON object.")
                self.send_json(201, self.server.sidecar.terminal_lab.create_session())
            else:
                parts = parsed.path.strip("/").split("/")
                if len(parts) == 6 and parts[:4] == ["api", "v1", "terminal", "sessions"]:
                    session_id, action = parts[4], parts[5]
                    if self.command == "POST" and action == "poll":
                        self.send_json(200, self.server.sidecar.terminal_lab.poll(session_id, self.read_json()))
                    elif self.command == "POST" and action == "input":
                        self.send_json(200, self.server.sidecar.terminal_lab.send_input(session_id, self.read_json()))
                    elif self.command == "POST" and action == "resize":
                        self.send_json(200, self.server.sidecar.terminal_lab.resize(session_id, self.read_json()))
                    elif self.command == "POST" and action == "stop":
                        if self.read_json():
                            raise SidecarError(400, "The stop action takes an empty JSON object.")
                        self.send_json(200, self.server.sidecar.terminal_lab.stop_session(session_id))
                    elif self.command == "POST" and action == "reset":
                        if self.read_json():
                            raise SidecarError(400, "The reset action takes an empty JSON object.")
                        self.send_json(200, self.server.sidecar.terminal_lab.reset_session(session_id))
                    elif self.command == "POST" and action == "destroy":
                        if self.read_json():
                            raise SidecarError(400, "The destroy action takes an empty JSON object.")
                        self.send_json(200, self.server.sidecar.terminal_lab.destroy_session(session_id))
                    else:
                        raise SidecarError(404, "Unknown isolated terminal action.")
                elif (
                    len(parts) == 6
                    and parts[:4] == ["api", "v1", "python", "sessions"]
                ):
                    session_id = parts[4]
                    action = parts[5]
                    if self.command == "POST" and action == "execute":
                        result = self.server.sidecar.python_lab.execute(
                            session_id,
                            self.read_json(),
                        )
                        self.send_json(200, result)
                    elif self.command == "POST" and action == "stop":
                        if self.read_json():
                            raise SidecarError(400, "The stop action takes an empty JSON object.")
                        self.send_json(
                            200,
                            self.server.sidecar.python_lab.stop_session(session_id),
                        )
                    elif self.command == "POST" and action == "reset":
                        if self.read_json():
                            raise SidecarError(400, "The reset action takes an empty JSON object.")
                        self.send_json(
                            200,
                            self.server.sidecar.python_lab.reset_session(session_id),
                        )
                    elif self.command == "POST" and action == "destroy":
                        if self.read_json():
                            raise SidecarError(400, "The destroy action takes an empty JSON object.")
                        self.send_json(
                            200,
                            self.server.sidecar.python_lab.destroy_session(session_id),
                        )
                    else:
                        raise SidecarError(404, "Unknown Python practice action.")
                elif parsed.path == "/api/v1/python/sessions" and self.command == "POST":
                    payload = self.read_json()
                    if payload:
                        raise SidecarError(400, "Python session creation takes an empty JSON object.")
                    self.send_json(201, self.server.sidecar.python_lab.create_session())
                elif len(parts) == 5 and parts[:3] == ["api", "v1", "sessions"]:
                    session_id = parts[3]
                    action = parts[4]
                    if self.command == "GET":
                        self.send_json(200, self.server.sidecar.get_session(session_id))
                    elif self.command == "POST" and action == "stop":
                        self.send_json(200, self.server.sidecar.stop_session(session_id))
                    elif self.command == "POST" and action == "reset":
                        self.send_json(200, self.server.sidecar.reset_session(session_id))
                    elif self.command == "POST" and action == "destroy":
                        self.send_json(200, self.server.sidecar.destroy_session(session_id))
                    else:
                        raise SidecarError(404, "Unknown session action.")
                else:
                    raise SidecarError(404, "Unknown API route.")
        except SidecarError as error:
            self.send_json(error.status, {"ok": False, "error": error.message})
        except sqlite3.Error:
            self.send_json(500, {"ok": False, "error": "The local SQLite database could not be accessed."})
        except BrokenPipeError:
            return

    do_GET = dispatch
    do_POST = dispatch
    do_PUT = dispatch
    do_DELETE = dispatch
    do_PATCH = dispatch
    do_OPTIONS = dispatch


class SidecarServer(ThreadingHTTPServer):
    allow_reuse_address = True

    def __init__(self, address: tuple[str, int], sidecar: CyberQuestSidecar):
        super().__init__(address, SidecarHandler)
        self.sidecar = sidecar

    def server_close(self) -> None:
        self.sidecar.close()
        super().server_close()


def main() -> None:
    parser = argparse.ArgumentParser(description="Run the CyberQuest local authenticated sidecar.")
    parser.add_argument("--host", default="127.0.0.1")
    parser.add_argument("--port", type=int, default=8765)
    data_base = Path(os.environ.get("XDG_DATA_HOME", Path.home() / ".local" / "share"))
    config_base = Path(os.environ.get("XDG_CONFIG_HOME", Path.home() / ".config"))
    data_dir = data_base / "cyberquest"
    config_dir = config_base / "cyberquest"
    data_dir.mkdir(parents=True, mode=0o700, exist_ok=True)
    config_dir.mkdir(parents=True, mode=0o700, exist_ok=True)
    data_dir.chmod(0o700)
    config_dir.chmod(0o700)
    parser.add_argument("--db", default=str(data_dir / "cyberquest.sqlite3"))
    parser.add_argument("--token-output", default=str(config_dir / "sidecar-token.txt"))
    parser.add_argument(
        "--allowed-origin",
        action="append",
        default=None,
        help="Exact local frontend origin allowed to call the sidecar (repeatable).",
    )
    args = parser.parse_args()
    if args.host not in ("127.0.0.1", "::1", "localhost"):
        raise SystemExit("Refusing to bind outside loopback.")
    sidecar = CyberQuestSidecar(
        Path(args.db),
        allowed_origins=set(args.allowed_origin) if args.allowed_origin else None,
    )
    def handle_sigterm(_signum, _frame) -> None:
        raise KeyboardInterrupt

    signal.signal(signal.SIGTERM, handle_sigterm)
    token_path = Path(args.token_output)
    token_path.parent.mkdir(parents=True, exist_ok=True)
    flags = os.O_WRONLY | os.O_CREAT | os.O_TRUNC | getattr(os, "O_NOFOLLOW", 0)
    token_fd = os.open(token_path, flags, 0o600)
    with os.fdopen(token_fd, "w", encoding="utf-8") as token_file:
        token_file.write(sidecar.token)
    token_path.chmod(0o600)
    server = SidecarServer((args.host, args.port), sidecar)
    print(f"CyberQuest sidecar listening on http://{args.host}:{args.port}")
    print(f"Read the bearer token from {token_path}; do not place it in a URL.")
    try:
        server.serve_forever(poll_interval=0.25)
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
