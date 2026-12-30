#!/usr/bin/env python3
"""A harmless wireless-lab landing page. It accepts no credentials and stores no requests."""
from __future__ import annotations

import argparse
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

PAGE = b"""<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width">
<title>CyberQuest wireless lab</title></head>
<body>
<h1>CyberQuest owned-hardware wireless lab</h1>
<p>This is a training notice on your isolated test access point.</p>
<p>This page is not an authentication portal. Do not enter passwords, tokens
or personal information. The lab demonstrates SSID/BSSID identity, client
roaming, DHCP/DNS behaviour and rogue-access-point detection.</p>
</body></html>"""


class Handler(BaseHTTPRequestHandler):
    server_version = "CyberQuestWirelessLab/1.0"

    def do_GET(self) -> None:
        if self.path not in ("/", "/index.html"):
            self.send_error(404)
            return
        self.send_response(200)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.send_header("Content-Length", str(len(PAGE)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.end_headers()
        self.wfile.write(PAGE)

    def do_POST(self) -> None:
        self.send_error(405, "This training notice does not accept form submissions.")

    def log_message(self, fmt: str, *args: object) -> None:
        print("[CyberQuest wireless lab] request received")


def main() -> None:
    parser = argparse.ArgumentParser(description="Serve the no-login CyberQuest wireless training notice.")
    parser.add_argument("--bind", default="127.0.0.1")
    parser.add_argument("--port", type=int, default=8080)
    args = parser.parse_args()
    if args.bind not in ("127.0.0.1", "192.168.78.1"):
        parser.error("Bind only to loopback or the documented isolated lab gateway.")
    if not 1 <= args.port <= 65535:
        parser.error("Port must be between 1 and 65535.")
    server = ThreadingHTTPServer((args.bind, args.port), Handler)
    print(f"CyberQuest wireless training notice: http://{args.bind}:{args.port}/")
    print("GET only; no credential form; no request body storage. Press Ctrl+C to stop.")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nStopping training notice.")
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
