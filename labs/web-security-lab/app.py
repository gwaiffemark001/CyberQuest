#!/usr/bin/env python3
"""CyberQuest intentionally vulnerable web lab. Loopback-only unless run by its isolated Compose stack."""
from __future__ import annotations
import html
import json
import os
import sqlite3
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, urlparse

HOST = "0.0.0.0" if os.environ.get("CQ_LAB_CONTAINER") == "1" else "127.0.0.1"
PORT = int(os.environ.get("CQ_LAB_PORT", "8088"))

SCHEMA = """
CREATE TABLE IF NOT EXISTS profiles (id INTEGER PRIMARY KEY, username TEXT NOT NULL, department TEXT NOT NULL, owner TEXT NOT NULL, note TEXT NOT NULL);
INSERT OR IGNORE INTO profiles VALUES
 (1, 'alex', 'Support', 'student', 'Fictional sample account'),
 (2, 'riley', 'Finance', 'admin', 'Fictional restricted training record'),
 (3, 'sam', 'Engineering', 'student', 'Fictional application test record');
"""
DB = sqlite3.connect(":memory:", check_same_thread=False)
DB.row_factory = sqlite3.Row
DB.executescript(SCHEMA)


def page(title: str, content: str) -> str:
    return """<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>CyberQuest Web Lab — %s</title><style>body{font:16px/1.5 system-ui;max-width:980px;margin:2rem auto;padding:0 1rem;background:#111813;color:#e6eee5}a{color:#b6ee80}code,pre{background:#202b23;padding:.2rem .4rem;border-radius:.3rem}section{border:1px solid #465649;padding:1rem;margin:1rem 0;border-radius:.6rem}input{padding:.55rem;margin:.25rem}button{padding:.55rem;background:#b6ee80;border:0;border-radius:.3rem}small{color:#b6c5b5}.warn{color:#ffd28a}</style></head><body><p><a href="/">CyberQuest Web Security Lab</a></p>%s</body></html>""" % (html.escape(title), content)


class Handler(BaseHTTPRequestHandler):
    server_version = "CyberQuestTrainingLab/1.0"

    def log_message(self, *_args):
        return

    def send_html(self, body: str, status: int = 200):
        data = body.encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.send_header("Content-Length", str(len(data)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Referrer-Policy", "no-referrer")
        self.send_header("Content-Security-Policy", "default-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'self'")
        self.end_headers()
        self.wfile.write(data)

    def do_GET(self):
        parsed = urlparse(self.path)
        q = parse_qs(parsed.query, keep_blank_values=True)
        value = lambda key, default="": q.get(key, [default])[0][:1000]
        if parsed.path == "/health":
            self.send_html(page("Health", "<h1>Training target is running</h1><p>Loopback-only training service.</p>"))
            return
        if parsed.path == "/":
            content = """<h1>Local web security training target</h1><p class="warn"><strong>Intentionally vulnerable training application.</strong> It contains synthetic records only. The server binds to loopback on the host, or to the private Compose network when containerized.</p>
<section><h2>Challenge 1 — SQL query construction</h2><p>Compare unsafe string concatenation with a parameterized query. Only fictional profiles are stored.</p><form action="/lab/sql"><label>Search user <input name="q" value="alex"></label><button>Run vulnerable query</button></form><p><a href="/fixed/sql?q=alex">Compare fixed query</a></p></section>
<section><h2>Challenge 2 — Object-level authorization</h2><p>Compare access to object identifiers with server-side owner checks.</p><p><a href="/lab/profile?id=2">Open vulnerable profile 2</a> · <a href="/fixed/profile?id=2&amp;actor=student">Try fixed profile as student</a> · <a href="/fixed/profile?id=2&amp;actor=admin">Try fixed profile as admin</a></p></section>
<section><h2>Challenge 3 — HTML injection / XSS context</h2><p>Enter HTML into the training preview. The preview is placed in a sandboxed iframe with scripts and network resources disabled; this demonstrates context handling without executing learner-supplied script.</p><form action="/lab/reflect"><label>Preview content <input name="name" value="Hello training team"></label><button>Preview in sandbox</button></form><p><a href="/fixed/reflect?name=Hello%20training%20team">Compare escaped output</a></p></section>
<section><h2>Challenge 4 — Debug information disclosure</h2><p><a href="/lab/debug">Inspect the simulated debug response</a> · <a href="/fixed/debug">Inspect the fixed response</a></p></section>
<section><h2>Challenge 5 — Internal service topology</h2><p><a href="/lab/topology">View the local topology and internal records service result</a>.</p></section>
<p><small>Use this target only for CyberQuest exercises. Stop it when finished. Resetting the process recreates the synthetic database.</small></p>"""
            self.send_html(page("Home", content))
            return
        if parsed.path == "/lab/sql":
            term = value("q")
            # Deliberately unsafe: synthetic training data, one read-only SELECT.
            query = "SELECT id, username, department, note FROM profiles WHERE username LIKE '%" + term + "%'"
            try:
                rows = DB.execute(query).fetchall()
                result = "<pre>" + html.escape(json.dumps([dict(r) for r in rows], indent=2)) + "</pre>"
            except sqlite3.Error as error:
                result = "<p>SQLite error: " + html.escape(str(error)) + "</p>"
            self.send_html(page("Vulnerable SQL", "<h1>Vulnerable search endpoint</h1><p>The application concatenates the search value into query text. Inspect the source and compare the fixed route.</p><p>Input: <code>" + html.escape(term) + "</code></p>" + result + "<a href='/'>Back</a>"))
            return
        if parsed.path == "/fixed/sql":
            term = value("q")
            rows = DB.execute("SELECT id, username, department, note FROM profiles WHERE username LIKE ?", (f"%{term}%",)).fetchall()
            result = "<pre>" + html.escape(json.dumps([dict(r) for r in rows], indent=2)) + "</pre>"
            self.send_html(page("Fixed SQL", "<h1>Parameterized query</h1><p>The query structure is fixed; user data is passed separately as a value.</p>" + result + "<a href='/'>Back</a>"))
            return
        if parsed.path == "/lab/profile":
            raw_id = value("id", "1")
            try:
                row = DB.execute("SELECT id, username, department, owner, note FROM profiles WHERE id = ?", (int(raw_id),)).fetchone()
            except ValueError:
                row = None
            if not row:
                self.send_html(page("Not found", "<h1>Profile not found</h1>"), 404)
                return
            self.send_html(page("Vulnerable object access", "<h1>Vulnerable profile endpoint</h1><p>This endpoint returns a profile solely because its identifier was supplied. It does not check the requesting actor's permission.</p><pre>" + html.escape(json.dumps(dict(row), indent=2)) + "</pre><a href='/'>Back</a>"))
            return
        if parsed.path == "/fixed/profile":
            raw_id, actor = value("id", "1"), value("actor", "student")
            try:
                row = DB.execute("SELECT id, username, department, owner, note FROM profiles WHERE id = ?", (int(raw_id),)).fetchone()
            except ValueError:
                row = None
            if not row or (row["owner"] != actor and actor != "admin"):
                self.send_html(page("Forbidden", "<h1>Access denied</h1><p>The server checked the actor against the record owner. In this lab, the <code>actor</code> parameter stands in for an authenticated identity; it is not a real authentication system.</p><a href='/'>Back</a>"), 403)
                return
            self.send_html(page("Authorized profile", "<h1>Authorized profile</h1><p>The actor query parameter is only an educational stand-in for a server-authenticated identity. A real application must derive the actor from a trusted authenticated session.</p><pre>" + html.escape(json.dumps(dict(row), indent=2)) + "</pre><a href='/'>Back</a>"))
            return
        if parsed.path == "/lab/reflect":
            supplied = value("name", "")
            # Deliberately reflected into srcdoc; the iframe sandbox and CSP block scripts and network.
            srcdoc = "<meta http-equiv=\"Content-Security-Policy\" content=\"default-src 'none'; img-src data:; style-src 'unsafe-inline'\"><h2>Untrusted preview</h2>" + supplied
            body = "<h1>Reflected HTML context demonstration</h1><p>Untrusted text is inserted into an HTML document. This embedded preview is sandboxed: scripts, forms, navigation and network access are disabled.</p><iframe title='Sandboxed preview' sandbox='' style='width:100%;height:180px;background:white' srcdoc=\"" + html.escape(srcdoc, quote=True) + "\"></iframe><p><a href='/'>Back</a></p>"
            self.send_html(page("Reflected output", body))
            return
        if parsed.path == "/fixed/reflect":
            supplied = value("name", "")
            self.send_html(page("Escaped output", "<h1>Escaped text</h1><p>The value is encoded for an HTML text context and is displayed as text.</p><pre>" + html.escape(supplied) + "</pre><a href='/'>Back</a>"))
            return
        if parsed.path == "/lab/debug":
            self.send_html(page("Debug disclosure", "<h1>Simulated debug information</h1><p>This training response intentionally reveals non-secret diagnostic metadata.</p><pre>" + html.escape(json.dumps({"mode": "training", "debug": True, "framework": "CyberQuest demo", "sourceRoot": "/srv/cyberquest-training", "database": "synthetic-memory-store"}, indent=2)) + "</pre><a href='/'>Back</a>"))
            return
        if parsed.path == "/fixed/debug":
            self.send_html(page("Generic error", "<h1>Service information unavailable</h1><p>The public response avoids exposing internal paths and implementation details. Detailed diagnostics belong in access-controlled logs.</p><a href='/'>Back</a>"))
            return
        if parsed.path == "/lab/topology":
            result = "Internal records service is available only in the multi-container Compose lab. Start `office-network` to see it."
            if os.environ.get("CQ_LAB_CONTAINER") == "1":
                try:
                    from urllib.request import urlopen
                    with urlopen("http://records:9000/records", timeout=2) as response:
                        result = response.read(4096).decode("utf-8", "replace")
                except Exception as error:
                    result = "Internal service unavailable: " + str(error)
            self.send_html(page("Topology", "<h1>Office network topology</h1><p>web-target → records-service over an internal-only container network. analyst-workstation also joins that internal network.</p><pre>" + html.escape(result) + "</pre><a href='/'>Back</a>"))
            return
        self.send_html(page("Not found", "<h1>Not found</h1>"), 404)


if __name__ == "__main__":
    print(f"CyberQuest training web app listening on {HOST}:{PORT}; synthetic data only.", flush=True)
    ThreadingHTTPServer((HOST, PORT), Handler).serve_forever()
