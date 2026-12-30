#!/usr/bin/env python3
"""Loopback/private-lab captive-portal exercise with a fixed synthetic account.

The handler inspects submitted values only in process memory, compares them with
one documented dummy account, and immediately discards them. It never logs,
stores, hashes, echoes, forwards or otherwise retains submitted values.
"""
from __future__ import annotations

import argparse
import hmac
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs

DEMO_USERNAME = "cq-demo-user"
DEMO_PASSWORD = "-".join(("CQ", "ONLY", "TEST", "PASS", "2026"))
MAX_FORM_BYTES = 1024

PAGE = f"""<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>CyberQuest isolated wireless lab</title>
  <style>
    body {{ max-width: 42rem; margin: 3rem auto; padding: 0 1rem;
           font: 1rem/1.5 system-ui,sans-serif; }}
    form {{ display: grid; gap: .8rem; max-width: 24rem; }}
    input,button {{ font: inherit; padding: .65rem; }}
    .warning {{ border-left: .3rem solid #b45309; padding: .7rem 1rem;
                background: #fff7ed; }}
  </style>
</head>
<body>
  <h1>CyberQuest owned-hardware captive-portal exercise</h1>
  <p class="warning"><strong>Training system only.</strong>
     This is a local simulation. Never enter a real password, token or personal
     information. Only the synthetic account shown below is accepted.</p>
  <p>Dummy username: <code>{DEMO_USERNAME}</code><br>
     Dummy password: <code>{DEMO_PASSWORD}</code></p>
  <form method="post" action="/login" autocomplete="off">
    <label>Lab username
      <input name="username" required maxlength="80" autocomplete="off">
    </label>
    <label>Lab password
      <input name="password" type="password" required maxlength="120"
             autocomplete="new-password">
    </label>
    <button type="submit">Submit synthetic test values</button>
  </form>
  <p>The server compares the form to one fixed dummy account. It does not
     create sessions, save values or forward requests to another service.</p>
</body>
</html>
""".encode("utf-8")


def response(handler: BaseHTTPRequestHandler, status: int, message: str) -> None:
    body = (message + "\n").encode("utf-8")
    handler.send_response(status)
    handler.send_header("Content-Type", "text/plain; charset=utf-8")
    handler.send_header("Content-Length", str(len(body)))
    handler.send_header("Cache-Control", "no-store")
    handler.send_header("Pragma", "no-cache")
    handler.send_header("X-Content-Type-Options", "nosniff")
    handler.send_header("Content-Security-Policy", "default-src 'none'; frame-ancestors 'none'")
    handler.send_header("Referrer-Policy", "no-referrer")
    handler.end_headers()
    handler.wfile.write(body)


class Handler(BaseHTTPRequestHandler):
    server_version = "CyberQuestWirelessLab/1.1"
    sys_version = ""

    def do_GET(self) -> None:
        if self.path not in ("/", "/index.html"):
            response(self, 404, "Not found.")
            return
        self.send_response(200)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.send_header("Content-Length", str(len(PAGE)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("Pragma", "no-cache")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Content-Security-Policy",
                         "default-src 'none'; style-src 'unsafe-inline'; "
                         "form-action 'self'; base-uri 'none'; frame-ancestors 'none'")
        self.send_header("Referrer-Policy", "no-referrer")
        self.end_headers()
        self.wfile.write(PAGE)

    def do_POST(self) -> None:
        if self.path != "/login":
            response(self, 404, "Not found.")
            return

        if self.headers.get_content_type() != "application/x-www-form-urlencoded":
            response(self, 415, "Use the training form encoding.")
            return

        try:
            length = int(self.headers.get("Content-Length", "0"))
        except ValueError:
            response(self, 400, "Invalid request length.")
            return
        if length <= 0 or length > MAX_FORM_BYTES:
            response(self, 413, "Training form body is empty or too large.")
            return

        # Read only a bounded request body. Values remain local variables and
        # are not written to logs, files, cookies, databases or external hosts.
        raw_body = self.rfile.read(length)
        try:
            fields = parse_qs(raw_body.decode("utf-8"), keep_blank_values=True,
                              strict_parsing=True)
        except (UnicodeDecodeError, ValueError):
            response(self, 400, "Malformed training form.")
            return

        usernames = fields.get("username", [])
        passwords = fields.get("password", [])
        username = usernames[0] if len(usernames) == 1 else ""
        password = passwords[0] if len(passwords) == 1 else ""

        accepted = (
            len(usernames) == 1
            and len(passwords) == 1
            and hmac.compare_digest(username, DEMO_USERNAME)
            and hmac.compare_digest(password, DEMO_PASSWORD)
        )

        # Drop references before returning. No request body or submitted value
        # is included in the response or access log.
        del raw_body, fields, usernames, passwords, username, password

        if accepted:
            response(self, 200,
                     "Synthetic lab account matched. No submitted values were retained.")
        else:
            response(self, 401,
                     "Synthetic account did not match. No submitted values were retained.")

    def log_message(self, fmt: str, *args: object) -> None:
        # Do not include the URL, request line, headers or request body.
        print("[CyberQuest wireless lab] HTTP request processed; values omitted.")


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Serve the fixed-account CyberQuest captive-portal simulation."
    )
    parser.add_argument("--bind", default="127.0.0.1")
    parser.add_argument("--port", type=int, default=8081)
    args = parser.parse_args()

    if args.bind not in ("127.0.0.1", "192.168.78.1"):
        parser.error("Bind only to loopback or the isolated lab gateway 192.168.78.1.")
    if not 1 <= args.port <= 65535:
        parser.error("Port must be between 1 and 65535.")

    server = ThreadingHTTPServer((args.bind, args.port), Handler)
    print(f"CyberQuest wireless training portal: http://{args.bind}:{args.port}/")
    print("Only the fixed synthetic account is accepted. No values are stored or forwarded.")
    print("Use dummy values only. Press Ctrl+C to stop.")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nStopping the training portal.")
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
