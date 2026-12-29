#!/usr/bin/env python3
"""Synthetic-only captive portal for the CyberQuest isolated wireless lab.

Only one fixed training marker is accepted. Submitted values are never stored.
Sessions are in-memory and expire after five minutes.
"""
from __future__ import annotations

import argparse
import json
import os
import secrets
import threading
import time
from datetime import datetime, timezone
from http.cookies import SimpleCookie
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs

DEFAULT_LOG = Path(__file__).resolve().parent / "logs" / "portal-events.jsonl"
MAX_BODY = 2048
SESSION_TTL = 300
LOG_LOCK = threading.Lock()
SESSION_LOCK = threading.Lock()
SESSIONS = {}

PAGE = """<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>CyberQuest wireless lab portal</title>
<style>
body{font:16px system-ui,sans-serif;max-width:38rem;margin:3rem auto;padding:0 1rem;background:#f4f6fa;color:#172033}
main{background:white;border:1px solid #d8deea;border-radius:14px;padding:1.5rem}
label{display:block;margin:1rem 0 .3rem}input{box-sizing:border-box;width:100%;padding:.7rem;border:1px solid #aeb8ca;border-radius:7px}
button{margin-top:1.2rem;padding:.75rem 1rem;background:#172f57;color:white;border:0;border-radius:7px}
.notice{background:#fff4d6;padding:.8rem;border-radius:8px}small{color:#536176}
</style></head>
<body><main><h1>CyberQuest test-network sign-in</h1>
<p class="notice"><strong>Controlled training page.</strong> Enter only the synthetic values shown below. Never enter a real Wi-Fi, email, school, work or personal password.</p>
<p>Training user: <code>training-user</code><br>Training token: <code>demo-only</code></p>
<form method="post" action="/login">
<label for="u">Synthetic training user</label><input id="u" name="lab_user" autocomplete="off" required>
<label for="t">Synthetic demo token</label><input id="t" name="lab_token" type="password" autocomplete="off" required>
<button type="submit">Submit lab marker</button></form>
<small>This lab checks a fixed marker and records only accepted/rejected status, time and client IP. Submitted values are not written to disk.</small>
<p><a href="/protected">Open protected lab resource</a></p>
</main></body></html>
"""


class PortalHandler(BaseHTTPRequestHandler):
    server_version = "CyberQuestTrainingPortal/1.1"
    sys_version = ""
    log_path = DEFAULT_LOG

    def _send(self, status, message, content_type="text/plain; charset=utf-8", extra_headers=None):
        body = message.encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", content_type)
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("X-Frame-Options", "DENY")
        self.send_header("Referrer-Policy", "no-referrer")
        self.send_header("Content-Security-Policy", "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'")
        for name, value in (extra_headers or []):
            self.send_header(name, value)
        self.end_headers()
        self.wfile.write(body)

    def _session(self):
        cookie = SimpleCookie()
        try:
            cookie.load(self.headers.get("Cookie", ""))
        except Exception:
            return None
        morsel = cookie.get("cq_lab_session")
        if not morsel:
            return None
        token = morsel.value
        now = time.time()
        with SESSION_LOCK:
            expiry = SESSIONS.get(token)
            if expiry is None:
                return None
            if expiry <= now:
                SESSIONS.pop(token, None)
                return None
        return token

    def do_GET(self):
        if self.path == "/health":
            self._send(200, "CyberQuest synthetic portal ready\n")
        elif self.path == "/":
            self._send(200, PAGE, "text/html; charset=utf-8")
        elif self.path == "/protected":
            if self._session():
                self._send(200, "Synthetic protected lab resource: access granted.\n")
            else:
                self._send(403, "Access denied: a valid lab session is required.\n")
        elif self.path == "/logout":
            token = self._session()
            if token:
                with SESSION_LOCK:
                    SESSIONS.pop(token, None)
            self._send(200, "Lab session revoked.\n", extra_headers=[
                ("Set-Cookie", "cq_lab_session=; Max-Age=0; Path=/; HttpOnly; SameSite=Lax")
            ])
        else:
            self._send(404, "Not found\n")

    def do_POST(self):
        if self.path != "/login":
            self._send(404, "Not found\n")
            return
        try:
            length = int(self.headers.get("Content-Length", "0"))
        except ValueError:
            self._send(400, "Invalid content length\n")
            return
        if length <= 0 or length > MAX_BODY:
            self._send(413, "Request body size is not accepted\n")
            return
        try:
            fields = parse_qs(self.rfile.read(length).decode("utf-8", errors="strict"), keep_blank_values=True)
            user = fields.get("lab_user", [""])[0][:64]
            token = fields.get("lab_token", [""])[0][:64]
        except (UnicodeDecodeError, ValueError):
            self._send(400, "Invalid form data\n")
            return

        accepted = user == "training-user" and token == "demo-only"
        record = {
            "timestamp": datetime.now(timezone.utc).isoformat(),
            "client_ip": self.client_address[0],
            "result": "accepted" if accepted else "rejected",
        }
        try:
            self.log_path.parent.mkdir(parents=True, exist_ok=True)
            with LOG_LOCK:
                fd = os.open(self.log_path, os.O_CREAT | os.O_APPEND | os.O_WRONLY, 0o600)
                try:
                    os.write(fd, (json.dumps(record, sort_keys=True) + "\n").encode("utf-8"))
                finally:
                    os.close(fd)
                os.chmod(self.log_path, 0o600)
        except OSError:
            self._send(500, "Could not write the lab event record\n")
            return

        if not accepted:
            self._send(401, "Synthetic marker rejected. No submitted values were stored.\n")
            return
        session_token = secrets.token_urlsafe(24)
        with SESSION_LOCK:
            SESSIONS[session_token] = time.time() + SESSION_TTL
        # Secure is intentionally omitted because this isolated demonstration uses HTTP.
        cookie = "cq_lab_session={}; Max-Age={}; Path=/; HttpOnly; SameSite=Lax".format(session_token, SESSION_TTL)
        self._send(200, "Synthetic marker accepted. No submitted values were stored.\n", extra_headers=[("Set-Cookie", cookie)])

    def log_message(self, fmt, *args):
        super().log_message(fmt, *args)


def parse_args():
    parser = argparse.ArgumentParser(description="Run the synthetic-only CyberQuest wireless captive portal.")
    parser.add_argument("--bind", default="127.0.0.1", help="Bind address; default is loopback only.")
    parser.add_argument("--port", type=int, default=8080, help="TCP port; default 8080.")
    parser.add_argument("--log", type=Path, default=DEFAULT_LOG, help="JSONL event log path.")
    args = parser.parse_args()
    if not 1 <= args.port <= 65535:
        parser.error("--port must be between 1 and 65535")
    return args


def main():
    args = parse_args()
    handler = type("ConfiguredPortalHandler", (PortalHandler,), {"log_path": args.log})
    try:
        server = ThreadingHTTPServer((args.bind, args.port), handler)
    except OSError as exc:
        raise SystemExit("Could not bind portal to {}:{}: {}".format(args.bind, args.port, exc))
    print("CyberQuest synthetic portal listening on http://{}:{}/".format(args.bind, args.port))
    print("Accepted marker: training-user / demo-only. Submitted values are not stored.")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nStopping CyberQuest synthetic portal.")
    finally:
        server.server_close()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
