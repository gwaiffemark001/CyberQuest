"""Small fixed-target connectivity check for the CyberQuest Office Network lab."""
import socket

TARGETS = [("web", "web", 8080), ("records", "records", 9000)]
for label, host, port in TARGETS:
    try:
        with socket.create_connection((host, port), timeout=2):
            print(f"{label}: reachable at {host}:{port}")
    except OSError as error:
        print(f"{label}: not reachable ({error.__class__.__name__})")
