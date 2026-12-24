import signal
import tempfile
import threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT))

from sidecar.cyberquest_sidecar import CyberQuestSidecar, SidecarServer


class ReadinessHandler(BaseHTTPRequestHandler):
    def do_GET(self):
        self.send_response(200)
        self.end_headers()
        self.wfile.write(b"ready")

    def log_message(self, *_args):
        return


with tempfile.TemporaryDirectory(prefix="cyberquest-playwright-") as data_dir:
    sidecar = CyberQuestSidecar(
        Path(data_dir) / "sidecar.sqlite3",
        token="playwright-only-test-token",
        allowed_origins={"http://tauri.localhost:8880"},
    )
    api_server = SidecarServer(("127.0.0.1", 8876), sidecar)
    api_thread = threading.Thread(target=api_server.serve_forever, daemon=True)
    api_thread.start()
    ready_server = ThreadingHTTPServer(("127.0.0.1", 8877), ReadinessHandler)
    signal.signal(
        signal.SIGTERM,
        lambda *_args: threading.Thread(target=ready_server.shutdown, daemon=True).start(),
    )
    try:
        ready_server.serve_forever()
    finally:
        ready_server.server_close()
        api_server.shutdown()
        api_server.server_close()
        api_thread.join(timeout=3)
