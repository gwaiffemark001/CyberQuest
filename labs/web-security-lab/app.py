#!/usr/bin/env python3
"""CyberQuest intentionally vulnerable web lab. Loopback-only unless run by its isolated Compose stack."""
from __future__ import annotations
import hashlib
import html
import hmac
import json
import os
import ipaddress
import subprocess
import secrets
import sqlite3
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from http.cookies import SimpleCookie
from urllib.parse import parse_qs, urlparse
from pathlib import Path

HOST = "0.0.0.0" if os.environ.get("CQ_LAB_CONTAINER") == "1" else "127.0.0.1"
PORT = int(os.environ.get("CQ_LAB_PORT", "8088"))
LAB_FIXTURES = Path(__file__).resolve().parent / "fixtures"
PUBLIC_FIXTURES = LAB_FIXTURES / "public"
UPLOADS: dict[str, tuple[str, bytes]] = {}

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

# Educational accounts only. Credentials are intentionally disclosed in the local lab.
# PBKDF2 is used to teach the server-side password-verification flow; this is not a
# production identity provider and must not be reused for real accounts.
DEMO_USERS = {
    "student": {
        "salt": b"cyberquest-demo-login-v1:student",
        "digest": "4b62e74b60aaa91c4eedcea467e562fd21e591620fe65ca8412a9fb3249ffd2a",
        "role": "student",
    },
    "admin": {
        "salt": b"cyberquest-demo-login-v1:admin",
        "digest": "f5565baec78de0ae8e1a1d9c6b654d9641d6dc04f139b17e185984fb66267dc1",
        "role": "admin",
    },
}
SESSIONS: dict[str, dict] = {}
SESSION_TTL_SECONDS = 1800
PBKDF2_ITERATIONS = 200_000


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

    def current_actor(self):
        cookie = SimpleCookie()
        try:
            cookie.load(self.headers.get("Cookie", ""))
        except Exception:
            return None
        morsel = cookie.get("cq_session")
        if not morsel:
            return None
        token = morsel.value
        session = SESSIONS.get(token)
        if not session:
            return None
        if session["expires_at"] <= time.time():
            SESSIONS.pop(token, None)
            return None
        return session["actor"]

    def do_POST(self):
        parsed = urlparse(self.path)
        try:
            length = int(self.headers.get("Content-Length", "0"))
        except ValueError:
            self.send_html(page("Bad request", "<h1>Invalid request length</h1>"), 400)
            return
        if length < 0 or length > 4096:
            self.send_html(page("Bad request", "<h1>Request too large</h1>"), 413)
            return
        raw_body = self.rfile.read(length)
        if parsed.path in {"/lab/upload", "/fixed/upload"}:
            if not raw_body or len(raw_body) > 2048:
                self.send_html(page("Upload rejected", "<h1>Upload size is not accepted</h1>"), 413)
                return
            upload_name = parse_qs(parsed.query, keep_blank_values=True).get("name", ["training.txt"])[0]
            upload_name = os.path.basename(upload_name)[:80]
            media_type = self.headers.get("Content-Type", "application/octet-stream").split(";", 1)[0].lower()
            if not upload_name:
                self.send_html(page("Upload rejected", "<h1>A file name is required</h1>"), 400)
                return
            if parsed.path == "/fixed/upload":
                if not upload_name.endswith(".txt") or media_type != "text/plain":
                    self.send_html(page("Upload rejected", "<h1>Only text/plain .txt fixtures are accepted</h1>"), 415)
                    return
                try:
                    raw_body.decode("utf-8", "strict")
                except UnicodeDecodeError:
                    self.send_html(page("Upload rejected", "<h1>File must be UTF-8 text</h1>"), 415)
                    return
                if b"\\x00" in raw_body:
                    self.send_html(page("Upload rejected", "<h1>Binary content is not accepted</h1>"), 415)
                    return
            # The vulnerable route trusts the client-declared MIME type.
            # Both routes keep the bytes in memory, outside executable paths.
            UPLOADS[upload_name] = (media_type, raw_body)
            self.send_html(page("Upload result", "<h1>Upload stored in memory</h1><p>Name: <code>" + html.escape(upload_name) + "</code></p><p>Declared content type: <code>" + html.escape(media_type) + "</code></p><p>Byte count: " + str(len(raw_body)) + "</p><p>The lab never executes or serves uploaded bytes as active content.</p>"))
            return
        form = parse_qs(raw_body.decode("utf-8", "replace"), keep_blank_values=True)
        if parsed.path == "/training/login":
            username = form.get("username", [""])[0][:64]
            password = form.get("password", [""])[0][:128]
            account = DEMO_USERS.get(username)
            if not account:
                # Perform a dummy PBKDF2 calculation for unknown users as well.
                hashlib.pbkdf2_hmac("sha256", password.encode(), b"cyberquest-demo-login-v1:unknown", PBKDF2_ITERATIONS)
                self.send_html(page("Login failed", "<h1>Invalid training credentials</h1><a href='/training/login'>Try again</a>"), 401)
                return
            candidate = hashlib.pbkdf2_hmac("sha256", password.encode(), account["salt"], PBKDF2_ITERATIONS).hex()
            if not hmac.compare_digest(candidate, account["digest"]):
                self.send_html(page("Login failed", "<h1>Invalid training credentials</h1><a href='/training/login'>Try again</a>"), 401)
                return
            token = secrets.token_urlsafe(32)
            SESSIONS[token] = {"actor": account["role"], "expires_at": time.time() + SESSION_TTL_SECONDS}
            self.send_response(303)
            self.send_header("Location", "/")
            self.send_header("Cache-Control", "no-store")
            self.send_header("Set-Cookie", f"cq_session={token}; HttpOnly; SameSite=Strict; Path=/; Max-Age={SESSION_TTL_SECONDS}")
            self.end_headers()
            return
        if parsed.path == "/training/logout":
            cookie = SimpleCookie()
            cookie.load(self.headers.get("Cookie", ""))
            morsel = cookie.get("cq_session")
            if morsel:
                SESSIONS.pop(morsel.value, None)
            self.send_response(303)
            self.send_header("Location", "/")
            self.send_header("Cache-Control", "no-store")
            self.send_header("Set-Cookie", "cq_session=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0")
            self.end_headers()
            return
        self.send_html(page("Not found", "<h1>Not found</h1>"), 404)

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
<section><h2>Challenge 2 — Object-level authorization</h2><p>First authenticate to the local training identity endpoint. The vulnerable endpoint ignores ownership; the fixed endpoint checks a server-created session. Changing a query-string identity will not change the authenticated user.</p><p><a href="/training/login">Open the demo login</a> · <a href="/lab/profile?id=2">Open vulnerable profile 2</a> · <a href="/fixed/profile?id=2">Open protected profile 2</a></p><p><small>Student: student / student-training-only. Admin: admin / admin-training-only. These disclosed credentials are training-only and must never be reused.</small></p></section>
<section><h2>Challenge 3 — HTML injection / XSS context</h2><p>Enter HTML into the training preview. The preview is placed in a sandboxed iframe with scripts and network resources disabled; this demonstrates context handling without executing learner-supplied script.</p><form action="/lab/reflect"><label>Preview content <input name="name" value="Hello training team"></label><button>Preview in sandbox</button></form><p><a href="/fixed/reflect?name=Hello%20training%20team">Compare escaped output</a></p></section>
<section><h2>Challenge 4 — Debug information disclosure</h2><p><a href="/lab/debug">Inspect the simulated debug response</a> · <a href="/fixed/debug">Inspect the fixed response</a></p></section>
<section><h2>Challenge 5 — Internal service topology</h2><p><a href="/lab/topology">View the local topology and internal records service result</a>.</p></section>
<section><h2>Challenge 6 — File path traversal</h2><p><a href="/lab/file?name=notice.txt">Open the public fixture</a> · <a href="/fixed/file?name=notice.txt">Open the fixed file route</a>. Try changing the file parameter to ../internal/marker.txt.</p></section>
<section><h2>Challenge 7 — File upload validation</h2><p>POST a harmless text fixture to /lab/upload and compare /fixed/upload. Uploaded data remains in memory and is never executed.</p></section>
<section><h2>Challenge 8 — OS command injection</h2><p>This endpoint is enabled only inside the locked-down Office Network container. It is not available when the app runs directly on your Kali host. The range container runs unprivileged, read-only and without external networking.</p><p><a href="/lab/command?host=127.0.0.1">Open vulnerable command example</a> · <a href="/fixed/command?host=127.0.0.1">Open fixed comparison</a></p></section>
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
        if parsed.path == "/training/login":
            content = """<h1>Local training login</h1><p>This endpoint creates an opaque, expiring server-side session after verifying a training password. The account identity is not accepted from the URL.</p><form method="post" action="/training/login"><label>Username <input name="username" autocomplete="username" required></label><label>Password <input type="password" name="password" autocomplete="current-password" required></label><button type="submit">Sign in</button></form><p>Training accounts: <code>student / student-training-only</code> and <code>admin / admin-training-only</code>.</p><p>These public demo credentials teach the session flow and are not suitable for a production service.</p>"""
            self.send_html(page("Training login", content))
            return
        if parsed.path == "/fixed/profile":
            raw_id = value("id", "1")
            actor = self.current_actor()
            if not actor:
                self.send_html(page("Authentication required", "<h1>Sign in required</h1><p>The protected endpoint derives the actor from an HttpOnly server-issued session cookie. A query-string actor is ignored.</p><a href='/training/login'>Open training login</a>"), 401)
                return
            try:
                row = DB.execute("SELECT id, username, department, owner, note FROM profiles WHERE id = ?", (int(raw_id),)).fetchone()
            except ValueError:
                row = None
            if not row:
                self.send_html(page("Not found", "<h1>Profile not found</h1>"), 404)
                return
            if row["owner"] != actor and actor != "admin":
                self.send_html(page("Forbidden", "<h1>Access denied</h1><p>The server obtained the actor from the authenticated session and checked it against the record owner.</p><form method='post' action='/training/logout'><button>Sign out</button></form><a href='/'>Back</a>"), 403)
                return
            self.send_html(page("Authorized profile", "<h1>Authorized profile</h1><p>Authenticated server-side actor: <strong>" + html.escape(actor) + "</strong>. The requested object was checked against its owner before disclosure.</p><pre>" + html.escape(json.dumps(dict(row), indent=2)) + "</pre><form method='post' action='/training/logout'><button>Sign out</button></form><a href='/'>Back</a>"))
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
        if parsed.path == "/lab/file":
            name = value("name", "notice.txt")
            candidate = (PUBLIC_FIXTURES / name).resolve()
            # The intentionally vulnerable route allows traversal from public/ to
            # another synthetic fixture directory, but never outside LAB_FIXTURES.
            if LAB_FIXTURES not in candidate.parents or not candidate.is_file():
                self.send_html(page("File not found", "<h1>Training fixture not found</h1>"), 404)
                return
            try:
                contents = candidate.read_text(encoding="utf-8")
            except (OSError, UnicodeDecodeError):
                self.send_html(page("File unavailable", "<h1>Training fixture is not readable text</h1>"), 415)
                return
            self.send_html(page("Vulnerable file path", "<h1>Path traversal demonstration</h1><p>The file path was joined to the public directory without enforcing that it remains inside that directory.</p><p>Requested: <code>" + html.escape(name) + "</code></p><pre>" + html.escape(contents) + "</pre>"))
            return
        if parsed.path == "/fixed/file":
            name = value("name", "notice.txt")
            allowed = {"notice.txt", "policy.txt"}
            if name not in allowed:
                self.send_html(page("File denied", "<h1>File identifier not allowed</h1>"), 403)
                return
            candidate = (PUBLIC_FIXTURES / name).resolve()
            if PUBLIC_FIXTURES.resolve() not in candidate.parents or not candidate.is_file():
                self.send_html(page("File not found", "<h1>Training fixture not found</h1>"), 404)
                return
            self.send_html(page("Fixed file route", "<h1>Allow-listed file</h1><pre>" + html.escape(candidate.read_text(encoding="utf-8")) + "</pre>"))
            return
        if parsed.path == "/lab/upload-result":
            name = value("name", "training.txt")
            entry = UPLOADS.get(os.path.basename(name))
            if not entry:
                self.send_html(page("Upload not found", "<h1>Upload not found</h1>"), 404)
                return
            media_type, data = entry
            self.send_html(page("Upload metadata", "<h1>Stored upload metadata</h1><p>Declared media type: <code>" + html.escape(media_type) + "</code></p><p>Bytes: " + str(len(data)) + "</p><pre>" + html.escape(data[:512].decode("utf-8", "replace")) + "</pre><p>Content is escaped and never executed.</p>"))
            return
        if parsed.path == "/lab/command":
            if os.environ.get("CQ_LAB_CONTAINER") != "1":
                self.send_html(page("Disabled", "<h1>Command-injection endpoint disabled</h1><p>Start the isolated Office Network container range to enable this lesson.</p>"), 404)
                return
            host = value("host", "127.0.0.1")[:120]
            # Deliberately unsafe shell concatenation, confined to the unprivileged,
            # read-only, internal-only training container. Never expose this route on host mode.
            command = "printf 'Checked host: %s\\n' " + host
            try:
                result = subprocess.run(command, shell=True, cwd=str(LAB_FIXTURES), env={"PATH": "/usr/bin:/bin"}, capture_output=True, text=True, timeout=2, check=False)
            except subprocess.TimeoutExpired:
                self.send_html(page("Command timed out", "<h1>Lab command timed out</h1>"), 504)
                return
            output = (result.stdout + result.stderr)[:2000]
            self.send_html(page("Vulnerable command invocation", "<h1>Shell command concatenation</h1><p>The application concatenated the supplied value into a shell command. This route is available only in the isolated container range.</p><p>Exit code: " + str(result.returncode) + "</p><pre>" + html.escape(output) + "</pre>"))
            return
        if parsed.path == "/fixed/command":
            host = value("host", "127.0.0.1")[:120]
            try:
                canonical = str(ipaddress.ip_address(host))
            except ValueError:
                self.send_html(page("Invalid input", "<h1>A literal IP address is required</h1><p>Shell metacharacters are rejected before the value is used.</p>"), 400)
                return
            self.send_html(page("Fixed command invocation", "<h1>Validated input</h1><p>The application parsed the value as an IP address and did not build a shell command.</p><pre>" + html.escape(canonical) + "</pre>"))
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
