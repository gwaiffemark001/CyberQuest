#!/usr/bin/env python3
"""Start CyberQuest on loopback and optionally open it in the default browser."""

import argparse
import socket
import subprocess
import sys
import time
import urllib.error
import urllib.request
import webbrowser
from pathlib import Path


ROOT = Path(__file__).resolve().parent
LOOPBACK = "127.0.0.1"


def port_number(value):
    try:
        port = int(value)
    except ValueError as error:
        raise argparse.ArgumentTypeError("Port must be a number.") from error
    if not 1024 <= port <= 65535:
        raise argparse.ArgumentTypeError("Port must be between 1024 and 65535.")
    return port


def ensure_port_available(port, label):
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as listener:
        try:
            listener.bind((LOOPBACK, port))
        except OSError as error:
            raise RuntimeError(
                f"The {label} port {port} is already in use on {LOOPBACK}. "
                f"Stop the other service or choose another port with the launcher option."
            ) from error


def start_process(command, label):
    try:
        return subprocess.Popen(command, cwd=ROOT)
    except OSError as error:
        raise RuntimeError(f"Could not start the {label}: {error}") from error


def wait_for_http(url, process, label, timeout=10):
    deadline = time.monotonic() + timeout
    last_error = "not ready yet"
    while time.monotonic() < deadline:
        if process.poll() is not None:
            raise RuntimeError(f"The {label} exited with status {process.returncode}.")
        try:
            with urllib.request.urlopen(url, timeout=1) as response:
                if response.status < 400:
                    return
                last_error = f"HTTP {response.status}"
        except (urllib.error.URLError, TimeoutError, OSError) as error:
            last_error = str(error)
        time.sleep(0.2)
    raise RuntimeError(f"The {label} did not become ready: {last_error}")


def wait_for_port(port, process, label, timeout=10):
    deadline = time.monotonic() + timeout
    last_error = "not ready yet"
    while time.monotonic() < deadline:
        if process.poll() is not None:
            raise RuntimeError(f"The {label} exited with status {process.returncode}.")
        try:
            with socket.create_connection((LOOPBACK, port), timeout=1):
                return
        except OSError as error:
            last_error = str(error)
        time.sleep(0.2)
    raise RuntimeError(f"The {label} did not open port {port}: {last_error}")


def stop_processes(processes):
    for process in reversed(processes):
        if process.poll() is None:
            try:
                process.terminate()
            except ProcessLookupError:
                continue
            try:
                process.wait(timeout=5)
            except subprocess.TimeoutExpired:
                process.kill()
                process.wait(timeout=5)


def main():
    parser = argparse.ArgumentParser(description="Run CyberQuest on this computer only.")
    parser.add_argument("--web-port", type=port_number, default=8000, help="Local browser port (default: 8000).")
    parser.add_argument("--sidecar-port", type=port_number, default=8765, help="Optional Linux sidecar port (default: 8765).")
    parser.add_argument("--web-only", action="store_true", help="Start only the browser app; do not start the Linux sidecar.")
    parser.add_argument("--no-browser", action="store_true", help="Print the local address without opening a browser.")
    args = parser.parse_args()

    start_sidecar = sys.platform.startswith("linux") and not args.web_only
    if start_sidecar and args.web_port == args.sidecar_port:
        parser.error("The website and sidecar must use different ports.")
    ensure_port_available(args.web_port, "website")
    if start_sidecar:
        ensure_port_available(args.sidecar_port, "sidecar")

    page_url = f"http://{LOOPBACK}:{args.web_port}/"
    processes = []
    try:
        web_command = [
            sys.executable, "-m", "http.server", str(args.web_port),
            "--bind", LOOPBACK, "--directory", str(ROOT)
        ]
        web_process = start_process(web_command, "CyberQuest website")
        processes.append(web_process)
        wait_for_http(page_url, web_process, "CyberQuest website")

        if start_sidecar:
            if sys.version_info < (3, 10):
                raise RuntimeError(
                    "The local sidecar requires Python 3.10 or newer. "
                    "Restart with --web-only to use browser learning without it."
                )
            sidecar_command = [
                sys.executable, str(ROOT / "sidecar" / "cyberquest_sidecar.py"),
                "--host", LOOPBACK,
                "--port", str(args.sidecar_port),
                "--allowed-origin", f"http://{LOOPBACK}:{args.web_port}"
            ]
            sidecar_process = start_process(sidecar_command, "Linux sidecar")
            processes.append(sidecar_process)
            wait_for_port(args.sidecar_port, sidecar_process, "Linux sidecar")

        print(f"Serving CyberQuest files from: {ROOT}", flush=True)
        print(f"CyberQuest is ready at {page_url}", flush=True)
        if start_sidecar:
            print(f"The optional Linux sidecar is listening on http://{LOOPBACK}:{args.sidecar_port}.", flush=True)
            print("Its private token is stored at ~/.config/cyberquest/sidecar-token.txt.", flush=True)
            print("The browser-only lessons need no token; paste it only when connecting an isolated Linux lab.", flush=True)
        else:
            print("Browser-only mode is ready. Linux Bash and native Python require the optional Linux sidecar.", flush=True)
        print(
            f"If the browser shows the old v5.0 interface, open {page_url}refresh-cache.html "
            "to refresh app files without deleting saved progress.",
            flush=True,
        )
        print("Keep this window open while using the app. Press Ctrl+C here to stop the services.", flush=True)
        if not args.no_browser and not webbrowser.open(page_url):
            print(f"Open this address manually: {page_url}", flush=True)

        while True:
            for label, process in (("website", web_process),):
                if process.poll() is not None:
                    raise RuntimeError(f"The {label} exited with status {process.returncode}.")
            if start_sidecar and sidecar_process.poll() is not None:
                raise RuntimeError(f"The Linux sidecar exited with status {sidecar_process.returncode}.")
            time.sleep(0.5)
    except KeyboardInterrupt:
        print("\nStopping CyberQuest services.")
    except RuntimeError as error:
        print(f"CyberQuest startup failed: {error}", file=sys.stderr)
        raise SystemExit(1) from error
    finally:
        stop_processes(processes)


if __name__ == "__main__":
    main()
