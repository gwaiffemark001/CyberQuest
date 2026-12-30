# Web architecture, HTTP, browser security and APIs

**Execution boundary:** the curl examples target only the local Juice Shop instance at 127.0.0.1:3000. Do not replace the URL with an unrelated website.

## Learning outcomes

Trace a request through browser, proxy, application and database; explain HTTP methods, status codes, headers, cookies, sessions, TLS and APIs; understand authentication versus authorization; and capture requests for later security testing.

## Technical model

A browser normally resolves a hostname, establishes a connection, negotiates TLS for HTTPS, then sends an HTTP request. A reverse proxy may terminate TLS and forward requests to one or more application services. The application authenticates a principal, authorises an action on a resource, validates input, interacts with a database and generates a response.

HTTP is stateless at the protocol level. Applications create continuity with cookies, session IDs, bearer tokens or other state. Authentication asks “who are you?”; authorization asks “may this authenticated principal perform this action on this resource?” A secure application validates authorization on the server for each relevant operation.

TLS protects data in transit between the client and the TLS endpoint. If a proxy terminates TLS, the proxy becomes part of the trust boundary. A browser security indicator does not prove that application-level authorization is correct.

## Lesson 1 — Request and response anatomy

### Command walkthrough — Kali host to your local target

```bash
curl -i http://127.0.0.1:3000/
curl -sS -D - -o /dev/null http://127.0.0.1:3000/
```

- `-i` includes response headers in output.
- `-sS` suppresses the progress meter while still displaying errors.
- `-D -` writes response headers to standard output; the hyphen means the terminal.
- `-o /dev/null` discards the response body.

Look for the HTTP status line, content type, cache headers, server metadata and redirects. Headers are observations and may be hidden or rewritten by a proxy. Do not infer the backend framework from one header alone.

### Guided practical

Open a request in the browser developer tools and inspect method, path, query, headers, cookies, status and body. Repeat with curl and explain which values are created by the browser and which are returned by the server.

## Lesson 2 — Cookies, sessions and authorization

A cookie is a browser-managed value associated with a domain/path and policy attributes. Common defensive attributes include:
- `Secure`: send only over a secure transport.
- `HttpOnly`: do not expose the cookie to ordinary page JavaScript.
- `SameSite`: restrict some cross-site cookie sending patterns.
- `Path` and `Domain`: constrain where the cookie is sent.
- expiry/max-age: control lifetime.

These attributes do not fix broken authorization. An authenticated user may still be able to access another user's object if the server trusts a user-supplied object ID without checking ownership.

### Command walkthrough

```bash
curl -i -c cookies.txt http://127.0.0.1:3000/
curl -i -b cookies.txt http://127.0.0.1:3000/
```

- `-c` writes cookies received from the server to a cookie jar file.
- `-b` sends cookies from a cookie jar.
The page may not issue an authentication cookie; inspect the headers and file rather than assuming a session exists. Protect cookie jars as credentials and remove them after the lab.

## Lesson 3 — APIs, JSON, tokens, CORS and CSRF

An API exposes application operations and data through HTTP. JSON describes structured values, not permissions. A JWT is a signed token format; its contents may be readable, and a signature does not make a token safe if the application accepts the wrong algorithm, fails to validate claims or does not enforce authorization.

CORS is a browser policy controlling which origins may read cross-origin responses. CORS is not server-side authorization and does not prevent non-browser clients from sending requests. CSRF attacks exploit a browser's ambient credentials; protections depend on same-site cookie policy, anti-CSRF tokens, request design and server validation.

### Independent task

Use Burp or ZAP against the local Juice Shop, record one API request and change a single input. Compare authenticated and unauthenticated behaviour and identify which decision must be enforced server-side. Do not use another learner's account or real personal data.

### Defensive connection

A penetration tester checks whether a server trusts a client-controlled value. A SOC analyst correlates API requests, identity events, application logs and database access to understand whether a suspicious request succeeded.

### Evidence and cleanup

Save a redacted request/response pair without passwords, bearer tokens or session cookies. Delete `cookies.txt` after the exercise.
