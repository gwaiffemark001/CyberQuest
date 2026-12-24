from http.server import BaseHTTPRequestHandler, HTTPServer
import json

RECORDS = {
    "service": "fictional-office-records",
    "classification": "synthetic-training-data",
    "assets": [
        {"host": "range-web", "role": "web application", "owner": "training-app-team"},
        {"host": "range-records", "role": "internal records API", "owner": "training-data-team"},
        {"host": "range-analyst", "role": "analyst workstation", "owner": "learner"},
    ],
    "note": "No real customer or credential data is present.",
}

class Handler(BaseHTTPRequestHandler):
    def do_GET(self):
        if self.path not in ("/health", "/records"):
            self.send_error(404)
            return
        body = b"ok" if self.path == "/health" else json.dumps(RECORDS).encode()
        self.send_response(200)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)
    def log_message(self, *_args):
        return

HTTPServer(("0.0.0.0", 9000), Handler).serve_forever()
