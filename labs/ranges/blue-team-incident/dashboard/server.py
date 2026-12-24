import json
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.error import URLError
from urllib.request import urlopen


APP_ROOT = Path(__file__).resolve().parent
EVENTS_URL = "http://events:9001/events"
CONTENT_TYPES = {
    ".html": "text/html; charset=utf-8",
    ".js": "text/javascript; charset=utf-8",
    ".css": "text/css; charset=utf-8",
}


class Handler(BaseHTTPRequestHandler):
    def send_body(self, status: int, content_type: str, body: bytes) -> None:
        self.send_response(status)
        self.send_header("Content-Type", content_type)
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("Content-Security-Policy", "default-src 'self'; script-src 'self'; style-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Referrer-Policy", "no-referrer")
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self) -> None:
        path = self.path.split("?", 1)[0]
        if path == "/api/incident":
            self.send_incident()
            return
        if path == "/healthz":
            self.send_body(200, "application/json", b'{"ok":true}')
            return
        if path not in ("/", "/index.html", "/app.js", "/styles.css"):
            self.send_body(404, "text/plain; charset=utf-8", b"Not found")
            return
        file_path = APP_ROOT / ("index.html" if path == "/" else path.lstrip("/"))
        self.send_body(200, CONTENT_TYPES[file_path.suffix], file_path.read_bytes())

    def send_incident(self) -> None:
        try:
            with urlopen(EVENTS_URL, timeout=3) as response:
                events = json.loads(response.read())
            if not isinstance(events, list) or any(not isinstance(event, dict) for event in events):
                raise ValueError("The fixed event service returned an invalid data shape.")
        except (OSError, URLError, ValueError, json.JSONDecodeError):
            self.send_body(503, "application/json", b'{"error":"The internal synthetic event service is not ready."}')
            return

        failures = [event for event in events if event.get("event_type") == "signin_failure"]
        accounts = sorted({str(event.get("username", "unknown")) for event in failures})
        sources = {}
        for event in failures:
            source = str(event.get("source_ip", "unknown"))
            sources[source] = sources.get(source, 0) + 1
        summary = {
            "event_count": len(events),
            "failed_signins": len(failures),
            "accounts_with_failures": accounts,
            "failures_by_source": sources,
            "events": events,
        }
        self.send_body(200, "application/json; charset=utf-8", json.dumps(summary).encode("utf-8"))

if __name__ == "__main__":
    server = ThreadingHTTPServer(("0.0.0.0", 8080), Handler)
    print(f"Blue-team dashboard listening on {server.server_address[0]}:{server.server_address[1]}", flush=True)
    server.serve_forever()
