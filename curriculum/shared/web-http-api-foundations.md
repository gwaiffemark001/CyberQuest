# Shared foundation: web architecture, HTTP, browser security and APIs

**Execution boundary:** every network example in this module targets the local CyberQuest Juice Shop at 127.0.0.1:3000. Do not replace the URL with an unrelated website. Use synthetic accounts and records only.

## Learning outcomes

By the end of this foundation module you should be able to:
1. explain the roles of browser, DNS, TCP, TLS, reverse proxy, application, API and database;
2. break a URL into scheme, host, port, path, query and fragment;
3. read an HTTP request and response line by line;
4. explain GET, HEAD, POST, PUT, PATCH, DELETE and OPTIONS;
5. interpret common HTTP status codes and distinguish protocol status from application-level success;
6. understand headers, content types, encodings, caches and redirects;
7. explain cookies, sessions, bearer tokens, JWT structure and server-side validation;
8. describe TLS certificates, hostname validation and trust termination at a proxy;
9. distinguish same-origin policy, CORS and CSRF;
10. inspect a JSON API request without confusing client-side values with server-side authority;
11. capture a redacted request/response pair for later security assessment.

## Technical model — from a URL to an application response

When you enter an HTTP URL in a browser, several layers work together:

1. **URL parsing:** the browser identifies the scheme, host, port, path, query and fragment.
2. **Name resolution:** for a hostname, DNS returns an address. A literal IP address bypasses DNS resolution.
3. **Transport:** TCP creates a reliable byte stream, or QUIC is used by HTTP/3 over UDP.
4. **TLS:** for HTTPS, the client and server negotiate encryption and verify the server certificate and hostname.
5. **HTTP:** the client sends a method, request target, headers and possibly a body.
6. **Reverse proxy/load balancer:** may terminate TLS, apply routing and forward the request to an application.
7. **Application:** authenticates the principal, authorises the operation, validates input and runs business logic.
8. **Data store:** the application may query a database or another service.
9. **Response:** the application returns a status, headers and body. The browser interprets the response and renders content.

The same HTTP request can pass through several systems. The server name visible in a browser may not be the hostname of the internal application server. A response header can be added, removed or rewritten by a reverse proxy.

### URL anatomy

Consider this example:

~~~text
https://shop.example.test:8443/catalog/search?q=keyboard&sort=price#results
~~~

- **https** is the scheme. It means HTTP over TLS.
- **shop.example.test** is the host name.
- **8443** is the explicit service port in the URL.
- **/catalog/search** is the path.
- **q=keyboard&sort=price** is the query string.
- **#results** is the fragment. It is interpreted by the browser and is not normally sent in the HTTP request target.

The default port is 80 for HTTP and 443 for HTTPS. An explicit port overrides the default.

### HTTP request anatomy

An HTTP/1.1 request can look like this:

~~~http
GET /catalog/search?q=keyboard HTTP/1.1
Host: shop.example.test
Accept: application/json
User-Agent: CyberQuest-Lab
Connection: close
~~~

The first line contains method, request target and protocol version. Each following header is a name/value pair. The blank line ends the header section. Some methods include a body after that blank line.

A POST request with JSON might look like:

~~~http
POST /api/lab/items HTTP/1.1
Host: 127.0.0.1:3000
Content-Type: application/json
Accept: application/json

{"name":"CyberQuest marker","quantity":1}
~~~

The body is data. Its syntax is defined by Content-Type. The server must still validate that the caller may create the object and that the submitted values are acceptable.

### HTTP response anatomy

A response can look like:

~~~http
HTTP/1.1 200 OK
Content-Type: application/json
Cache-Control: no-store
Content-Length: 42

{"status":"ok","message":"Training marker"}
~~~

The status line contains protocol version, numeric status and reason phrase. Headers provide metadata. A blank line separates headers from the response body.

HTTP status alone does not prove that a business operation succeeded. An application can return HTTP 200 with a JSON error object, or HTTP 400 with a useful validation message. Inspect the body and application context.

## Lesson 1 — Understand requests, responses, methods and status codes

### Command walkthrough — verify the local target

From the CyberQuest repository root:

~~~bash
docker compose -f labs/juice-shop/compose.yaml config
docker compose -f labs/juice-shop/compose.yaml up -d
docker compose -f labs/juice-shop/compose.yaml ps
curl -i http://127.0.0.1:3000/
~~~

What each command does:
- docker compose ... config validates the local Compose configuration.
- up -d starts the containers in the background.
- ps shows service/container state and published ports.
- curl -i makes a GET request and prints response headers followed by the body.

Expected observation: the application container reports running and curl receives an HTTP response from loopback port 3000. The exact status, headers and body depend on the image version and target state. Do not publish this training service to an external network.

### 1.1 Read the URL and request target

~~~bash
curl -sS -o /dev/null -w 'effective_url=%{url_effective}\nstatus=%{http_code}\n' http://127.0.0.1:3000/
~~~

- -sS hides the progress display but still prints errors.
- -o /dev/null discards the body.
- -w prints selected transfer information after the request.
- %{url_effective} is the final URL used.
- %{http_code} is the HTTP response status.

The response should include the local URL and a numeric status. If the request fails, inspect Docker Compose state rather than trying a different public target.

### 1.2 Understand HTTP methods

| Method | Common purpose | Important property |
|---|---|---|
| GET | Retrieve a representation | Should not make a state-changing business update |
| HEAD | Retrieve response headers without the body | Useful for checking metadata; server behaviour can vary |
| POST | Submit data or trigger an operation | Not inherently idempotent |
| PUT | Create/replace a resource at a known URI | Defined as idempotent in HTTP semantics |
| PATCH | Apply a partial resource update | Exact semantics depend on the API |
| DELETE | Request removal of a resource | May be asynchronous or implemented as a soft delete |
| OPTIONS | Ask about communication options for a resource | Often used by browser CORS preflight |

Do not assume a method is safe because of its name. The application must implement the intended semantics and authorise the caller. A GET route that changes a password or deletes a record is a design problem.

### 1.3 Inspect a method without guessing endpoints

Use the known local root path:

~~~bash
curl -i -X OPTIONS http://127.0.0.1:3000/
curl -I http://127.0.0.1:3000/
~~~

- -X OPTIONS explicitly sends an OPTIONS request.
- -I sends a HEAD request and prints response headers.
- -i includes response headers in output.

Record the status and any Allow or Access-Control headers. OPTIONS may return no Allow header, or the router may respond differently depending on the path. Do not infer that all methods are accepted because one OPTIONS request returned 200.

### 1.4 Common response status codes

| Code | Meaning | Typical interpretation |
|---|---|---|
| 200 | OK | Request was processed; inspect the body to learn the application result |
| 201 | Created | A new resource was created |
| 204 | No Content | Request succeeded and no response body is returned |
| 301/302 | Redirect | Client may be directed to another URL |
| 304 | Not Modified | Cache validator indicates a stored response may be reused |
| 400 | Bad Request | Request syntax or values were unacceptable |
| 401 | Unauthorized | Authentication is missing or invalid |
| 403 | Forbidden | Server understood the request but refuses the operation |
| 404 | Not Found | Resource is absent or deliberately not disclosed |
| 405 | Method Not Allowed | Method is not supported for that resource |
| 409 | Conflict | Request conflicts with current resource state |
| 415 | Unsupported Media Type | Server does not accept the submitted representation type |
| 429 | Too Many Requests | Rate/usage control rejected the request |
| 500 | Internal Server Error | Unexpected server-side failure; inspect server logs safely |

401 and 403 are not interchangeable. A 401 normally means the caller needs valid authentication. A 403 normally means the request is understood but not authorised. Some applications deliberately return 404 to reduce resource-existence disclosure.

### Guided practical — compare request and response

Open the local application in a browser. In Developer Tools → Network:
1. select the main document request;
2. record method, URL, status and remote address;
3. inspect request headers and response headers;
4. inspect content type and a small part of the response body;
5. repeat the same request with curl;
6. explain which details match and which are browser-specific.

Do not copy cookie or token values into your report.

## Lesson 2 — Headers, content types, cookies, sessions and TLS

### 2.1 Headers describe the request/response

Important request headers include:
- **Host:** host authority for HTTP/1.1 routing.
- **Accept:** representation formats the client can process.
- **Content-Type:** format of a submitted body.
- **Authorization:** authentication material, often a bearer token or other credential.
- **Cookie:** browser-managed key/value state sent to the server.
- **Origin:** origin that initiated a browser request, relevant to CORS and CSRF controls.
- **User-Agent:** client identification string; it can be changed and is not a trusted identity.

Important response headers include:
- **Content-Type:** representation format returned.
- **Set-Cookie:** asks the browser to store cookie state.
- **Cache-Control:** cache policy.
- **Location:** redirect destination or URI of a created resource.
- **Access-Control-Allow-Origin:** CORS origin response policy.
- **Strict-Transport-Security:** instructs browsers to use HTTPS for a domain after a successful secure visit.

Headers are client/server input, not proof of identity by themselves. A User-Agent string can be forged. A Host header can be manipulated if the server/proxy does not validate allowed hostnames.

### 2.2 Content types and request bodies

A browser form may submit application/x-www-form-urlencoded or multipart/form-data. A JSON API commonly uses application/json.

Inspect the local root response:

~~~bash
curl -sS -D - -o /dev/null http://127.0.0.1:3000/
~~~

Look for Content-Type. The value tells you how the browser should interpret the representation. A server should not trust a filename or Content-Type supplied by the client for uploaded files; it should validate content and store files safely.

Use Python to parse a small JSON example without sending a request:

~~~bash
python3 - <<'PY'
import json
sample = '{"event":"login","success":false,"attempts":2}'
record = json.loads(sample)
print(type(record).__name__)
print(record["event"])
print(record["success"])
print(record["attempts"])
PY
~~~

Expected output:

~~~text
dict
login
False
2
~~~

JSON objects become Python dictionaries. JSON booleans become Python True/False values, and JSON numbers become numeric Python values. Treat untrusted JSON as data; do not pass its contents to eval or exec.

### 2.3 Cookies and session state

HTTP is stateless at the protocol level. Applications create continuity using cookies, session IDs, bearer tokens or server-side session records.

A cookie may have these defensive attributes:
- **Secure:** browser sends it only over secure transport.
- **HttpOnly:** ordinary page JavaScript cannot read it.
- **SameSite:** controls some cross-site cookie sending patterns.
- **Path/Domain:** constrain where the browser sends it.
- **Expires/Max-Age:** control its lifetime.

These attributes do not fix broken authorisation. A logged-in user may still access another user's object if the server trusts a client-controlled object ID without checking ownership.

A cookie jar is a credential. Demonstrate cookie handling only with a synthetic local application session:

~~~bash
umask 077
mkdir -p evidence/http-foundation
curl -i -c evidence/http-foundation/cookies.txt http://127.0.0.1:3000/
curl -i -b evidence/http-foundation/cookies.txt http://127.0.0.1:3000/
chmod 600 evidence/http-foundation/cookies.txt
~~~

- -c writes cookies received from the server to a cookie-jar file.
- -b sends cookies from a cookie jar.
- umask 077 makes newly created files private by default.
- chmod 600 limits access to the owner.

The page may not issue an authentication cookie. Inspect the response headers and cookie file rather than assuming a session exists. Do not include cookie values in screenshots or reports.

### 2.4 TLS and certificate trust

TLS protects data in transit between the client and the TLS endpoint. For HTTPS, the client checks that the certificate chains to a trusted authority and is valid for the hostname being used. A certificate that is valid for one host is not automatically valid for another host.

For a service you own and have explicitly enabled with TLS:

~~~bash
openssl s_client -connect LAB_IP:443 -servername LAB_HOST </dev/null
~~~

Replace the placeholders with the exact private lab IP and hostname. -connect sets the network target; -servername sets TLS SNI. The handshake output includes negotiated protocol, cipher and certificate information. Do not use this example against a public service.

If a reverse proxy terminates TLS and forwards HTTP to a backend, the proxy is part of the trust boundary. The browser's encrypted connection may end at the proxy rather than at the application process.

### Guided practical — inspect cookie and TLS behaviour

Use browser DevTools on the local target:
1. identify any Set-Cookie response header;
2. inspect cookie attributes without copying its value;
3. determine whether the cookie is associated with authentication or only application state;
4. identify whether the local service uses HTTP or HTTPS;
5. explain what transport protection is present and where TLS would terminate in a reverse-proxy design.

## Lesson 3 — Browser origins, CORS, CSRF and JSON APIs

### 3.1 Same-origin policy

A browser origin is the combination of scheme, host and port. For example:
- http://127.0.0.1:3000
- http://127.0.0.1:8080
- https://127.0.0.1:3000

These are three different origins because at least one component differs. The browser's same-origin policy restricts scripts from reading responses from other origins unless the server permits access through CORS or another mechanism.

CORS is a browser-enforced response-reading policy. It is not authentication and is not an authorisation system. A non-browser client such as curl does not enforce CORS.

### 3.2 Inspect a CORS preflight request

A browser may send an OPTIONS preflight before a cross-origin request that uses certain methods or headers. You can inspect the local application response without contacting another origin:

~~~bash
curl -i -X OPTIONS http://127.0.0.1:3000/ \
  -H 'Origin: http://127.0.0.1:3000' \
  -H 'Access-Control-Request-Method: GET' \
  -H 'Access-Control-Request-Headers: content-type, authorization'
~~~

Record status, Access-Control-Allow-Origin, Access-Control-Allow-Methods, Access-Control-Allow-Headers and Access-Control-Allow-Credentials. The output depends on the app/router. A permissive CORS header is not automatically exploitable; evaluate which origins, credentials and browser-readable data are involved.

### 3.3 CSRF and ambient credentials

Cross-Site Request Forgery (CSRF) abuses credentials that a browser may attach automatically, especially cookies. A malicious website may try to cause a victim's browser to submit a state-changing request to another site.

Defences can include:
- appropriate SameSite cookie policy;
- anti-CSRF tokens validated by the server;
- checking request origin where applicable;
- designing state-changing operations to require appropriate methods and content types;
- re-authentication or additional confirmation for sensitive actions.

CORS does not by itself prevent all CSRF because a browser may send some cross-origin requests even when the attacker cannot read the response. Server-side authorisation and CSRF controls are still required.

### 3.4 REST-style APIs and JSON

An API exposes operations and data through a defined interface. A REST-style API often uses resource paths and HTTP methods, but the word REST does not guarantee a consistent or secure implementation.

A JSON object describes data, not permissions. The client may submit fields such as userId, role, price or ownerId, but the server must decide which values the caller is allowed to set. Never trust a client-supplied role, ownership field or price merely because it is valid JSON.

An API request may contain route/path parameters, query parameters, headers, body, authentication credential and a resource identifier. The server must validate syntax/data types, required fields, permitted values, maximum size, authenticated principal, authorisation for the action/object and business rules.

### 3.5 Inspect JSON locally

Create a harmless JSON file:

~~~bash
cat > evidence/http-foundation/request.json <<'JSON'
{
  "name": "CyberQuest training object",
  "quantity": 1,
  "active": true
}
JSON
python3 -m json.tool evidence/http-foundation/request.json
~~~

cat writes the training data. python3 -m json.tool parses and pretty-prints valid JSON. If the JSON is malformed, the parser reports an error and location. Do not put real credentials in the file.

### Guided practical — API request anatomy

In the local browser, choose one API request that the application itself made. Record method, route, query, content type, request fields, response status and response shape. Do not invent an endpoint. If an account/session is present, redact the credential value. Identify which fields should be trusted only after server-side validation.

### Independent task

Build a small table that compares a GET request, a POST request with JSON, a request that receives 401 or 403, and an OPTIONS preflight request. For each, explain method semantics, credential state, response status, content type and what the response does or does not prove.

### Defensive connection

A penetration tester checks whether the server trusts a client-controlled value. A SOC analyst correlates reverse-proxy requests, identity/session events, application logs and backend access to understand whether a suspicious request succeeded. A 200 response alone is not proof of a security impact.

### Evidence and cleanup

Save a redacted request/response pair without passwords, bearer tokens or session cookies. Delete the cookie jar and temporary JSON file after the exercise:

~~~bash
rm -f evidence/http-foundation/cookies.txt
rm -f evidence/http-foundation/request.json
~~~

Stop the local application when finished:

~~~bash
docker compose -f labs/juice-shop/compose.yaml stop
~~~

Never commit credentials, cookies, bearer tokens or real application data to Git.

## References

- HTTP Semantics (RFC 9110): https://www.rfc-editor.org/rfc/rfc9110
- HTTP Caching (RFC 9111): https://www.rfc-editor.org/rfc/rfc9111
- MDN HTTP overview: https://developer.mozilla.org/docs/Web/HTTP
- OWASP API Security Top 10: https://owasp.org/www-project-api-security/
- OWASP Web Security Testing Guide: https://owasp.org/www-project-web-security-testing-guide/