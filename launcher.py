#!/usr/bin/env python3
"""Serve the static CyberQuest academy on loopback only. This program never runs lab commands."""
from __future__ import annotations

import argparse
import os
import threading
import webbrowser
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

ROOT = Path(__file__).resolve().parent


class AcademyHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def end_headers(self):
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Referrer-Policy", "no-referrer")
        self.send_header("Permissions-Policy", "camera=(), microphone=(), geolocation=()")
        self.send_header(
            "Content-Security-Policy",
            "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; "
            "connect-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'",
        )
        super().end_headers()

    def log_message(self, fmt, *args):
        print("[CyberQuest] " + fmt % args)


def parse_args():
    parser = argparse.ArgumentParser(description="Run CyberQuest locally. No terminal or command execution is exposed to the browser.")
    parser.add_argument("--host", default="127.0.0.1", help="Loopback only; other addresses are refused.")
    parser.add_argument("--port", type=int, default=8000)
    parser.add_argument("--no-browser", action="store_true")
    args = parser.parse_args()
    if args.host not in ("127.0.0.1", "localhost", "::1"):
        parser.error("CyberQuest's learning interface may bind only to loopback.")
    if not 1 <= args.port <= 65535:
        parser.error("--port must be between 1 and 65535.")
    return args


def main():
    args = parse_args()
    server = ThreadingHTTPServer((args.host, args.port), AcademyHandler)
    server.daemon_threads = True
    address = f"http://127.0.0.1:{server.server_port}/"
    print("CyberQuest Professional Academy")
    print(f"Serving local learning content at {address}")
    print("Commands are displayed for you to run manually in your real Kali/VM terminal.")
    print("This server does not execute shell commands or expose a terminal API.")
    print("Press Ctrl+C to stop.")
    if not args.no_browser:
        threading.Timer(0.7, lambda: webbrowser.open(address)).start()
    try:
        server.serve_forever(poll_interval=0.4)
    except KeyboardInterrupt:
        print("\nStopping CyberQuest.")
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
