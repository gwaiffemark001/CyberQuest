# Shared foundation: web architecture, HTTP, browser security and APIs

**Execution boundary:** every network example in this module targets the local CyberQuest Juice Shop at 127.0.0.1:3000. Do not replace the URL with an unrelated website. Use synthetic accounts and records only.

## Short forms you may see in this module

You do not need to know these before you begin. Use this table when a short form appears in the instructions. The [CyberQuest beginner dictionary](../../docs/BEGINNER_GLOSSARY.md) explains more terms.

| Short form | Full name and simple meaning |
|---|---|
| **API** | **Application Programming Interface** — A defined way for one program to request information or actions from another. |
| **CORS** | **Cross-Origin Resource Sharing** — Browser rules controlling whether one website may read certain responses from another. |
| **CSRF** | **Cross-Site Request Forgery** — A trick that causes a signed-in browser to send an unwanted request. |
| **DNS** | **Domain Name System** — The service that looks up computer names and finds their network addresses. |
| **HTTP** | **Hypertext Transfer Protocol** — The rules browsers and websites use to exchange requests and responses. |
| **SNI** | **Server Name Indication** — A name sent during a TLS handshake so a server can select the correct certificate. |
| **HTTPS** | **Hypertext Transfer Protocol Secure** — HTTP protected by encryption using TLS. |
| **IP** | **Internet Protocol** — The addressing system used to send data between computers and networks. |
| **JSON** | **JavaScript Object Notation** — A text format for storing and exchanging structured information. |
| **SOC** | **Security Operations Center** — The team that monitors activity and investigates security alerts. |
| **TCP** | **Transmission Control Protocol** — A network method that establishes a connection and checks that data arrives in order. |
| **TLS** | **Transport Layer Security** — The protocol that encrypts data sent between systems and helps verify the server. |
| **UDP** | **User Datagram Protocol** — A network method that sends packets without setting up a TCP-style connection. |
| **URL** | **Uniform Resource Locator** — The address used to identify a webpage or other online resource. |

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

### What happens when you open a website?

A browser sends a request to a web server. The server sends a response back. A request is like asking for a page; the response is what the server sends in reply.

This lesson uses the deliberately vulnerable CyberQuest practice website, Juice Shop, on your own computer. From the CyberQuest repository's main folder, first check and start it:

~~~bash
docker compose -f labs/juice-shop/compose.yaml config
docker compose -f labs/juice-shop/compose.yaml up -d
docker compose -f labs/juice-shop/compose.yaml ps
docker compose -f labs/juice-shop/compose.yaml port juice-shop 3000
curl -i http://127.0.0.1:3000/
~~~

- docker compose manages the application's containers using its Compose file.
- -f labs/juice-shop/compose.yaml tells it which configuration file to use.
- config checks the configuration and prints the resulting setup; it does not start the application.
- up -d creates/starts the application in the background. -d means detached, so it does not keep printing logs in this terminal.
- ps lists the containers and their current state. Look for a running state.
- port juice-shop 3000 shows which host address is connected to port 3000 inside the container. It should print 127.0.0.1:3000. That means the service is reachable only from your own computer.
- curl -i requests the local page and includes the response headers in the output.

The first lines from curl should include an HTTP status line and headers such as Content-Type. Below the blank line, you should see the returned page content. The actual page may be large. If curl says it cannot connect, check the output of Compose ps and the container logs. Do not substitute another site.

A Uniform Resource Locator (URL) has parts. In http://127.0.0.1:3000/, http is the connection method, 127.0.0.1 means your own computer, 3000 is the service port and / asks for the site's home page.

To see a shorter summary instead of the full page, run the command in subsection 1.1. It hides the page body and prints the final address and the three-digit response status. The status may differ from 200 depending on the application.

The OPTIONS request asks which methods the server says are available for that resource. The -I option sends a HEAD request, which asks for the headers without the page body. These requests help you observe normal server behaviour; they do not prove a vulnerability.


### Command walkthrough — verify the local target

From the CyberQuest repository root:

~~~bash
docker compose -f labs/juice-shop/compose.yaml config
docker compose -f labs/juice-shop/compose.yaml up -d
docker compose -f labs/juice-shop/compose.yaml ps
docker compose -f labs/juice-shop/compose.yaml port juice-shop 3000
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

Open the local application in Chrome or Chromium:

~~~text
http://127.0.0.1:3000/
~~~

Now follow these steps:
1. Press F12 on your keyboard. A panel called Developer Tools should open.
2. Select the Network tab. This tab records the web requests the browser makes.
3. Reload the page using Ctrl+R.
4. Look at the list that appears. Click the first request whose name is `/` or the main page.
5. Open the Headers section. Find Request Method, Request URL and Status Code.
6. Scroll to Response Headers and find Content-Type.
7. Select the Response section to see part of the data the server sent back.
8. Return to the terminal and repeat the page request with `curl -i http://127.0.0.1:3000/`.

Write down the method, URL, status and content type. The status and content type should broadly match the curl result. The browser may add headers such as User-Agent and Accept-Language.

Do not copy cookie or token values into your report. If you do not see the Network tab, widen the Developer Tools panel or click the small double-arrow to see more tabs.

## Lesson 2 — Headers, content types, cookies, sessions and TLS

### Read the labels attached to a web message

A web request and response contain a start line, headers and sometimes a body. Headers are short pieces of information describing the message. For example, Content-Type says what kind of data the body contains; Cookie can carry a session identifier; Set-Cookie asks the browser to store a cookie.

Run:

~~~bash
curl -sS -D - -o /dev/null http://127.0.0.1:3000/
~~~

- -sS hides the progress meter but shows errors.
- -D - prints response headers to the terminal. The second dash means standard output.
- -o /dev/null discards the body so only the headers are visible.

You should see a status line and headers. The precise values depend on the Juice Shop version and configuration.

The small Python example loads a JSON string. JavaScript Object Notation (JSON) is a text format for structured information. When you run it, the output is:

~~~text
dict
login
False
2
~~~

The first word means Python created a dictionary (a collection of named values). The next lines are the values for event, success and attempts. False means the sample login did not succeed.

Cookies are small pieces of information the browser stores and sends back to the same website under defined rules. A session is the server's way of remembering that several requests belong to the same signed-in user.

The lesson's curl -c evidence/http-foundation/cookies.txt saves cookies sent by the server into a file. -b tells curl to send cookies from that file on the next request. The chmod 600 command restricts the file so only your account can read or write it. Cookie files may contain login information; keep them private and delete them after the exercise.

Transport Layer Security (TLS) protects HTTPS connections. A browser checks the website's certificate and name. If a certificate warning appears, do not simply click through it. For this local lesson, use the exact target and follow the documented local-certificate setup.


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

Inspect the local home page response headers:

~~~bash
curl -sS -D - -o /dev/null http://127.0.0.1:3000/
~~~

Look for Content-Type. The value tells the browser what kind of information the server returned. A server should not trust a filename or Content-Type supplied by a client for uploaded files; it should check the content and store files safely.

Now create a small Python program that reads JSON without sending anything over the network. Make sure you are in your CyberQuest repository folder, then create the file:

~~~bash
cat > json_demo.py <<'PY'
import json

sample = '{"event":"login","success":false,"attempts":2}'
record = json.loads(sample)

print(type(record).__name__)
print(record["event"])
print(record["success"])
print(record["attempts"])
PY
~~~

- cat > json_demo.py creates a file named json_demo.py.
- The lines between the first and last PY markers are saved as Python code.
- import json loads Python's built-in JSON reader.
- json.loads changes the JSON text into Python values.
- record["event"] looks up the value stored under the name event.

Run the program:

~~~bash
python3 json_demo.py
~~~

Expected output:

~~~text
dict
login
False
2
~~~

dict means Python created a dictionary, which stores named values. False means the sample login did not succeed. The number 2 is stored as a number, not as text.

Treat untrusted JSON as data. Do not pass its contents to eval or exec, because those features can run Python instructions.

### 2.3 Cookies and session state

HTTP is stateless at the protocol level. Applications create continuity using cookies, session IDs, bearer tokens or server-side session records.

A cookie may have these defensive attributes:
- **Secure:** browser sends it only over secure transport.
- **HttpOnly:** ordinary page JavaScript cannot read it.
- **SameSite:** controls some cross-site cookie sending patterns.
- **Path/Domain:** constrain where the browser sends it.
- **Expires/Max-Age:** control its lifetime.

These attributes do not fix broken authorisation. A logged-in user may still access another user's object if the server trusts a client-controlled object ID without checking ownership.

A cookie jar is a file that stores cookies received from the website. It may contain login information, so create it with private permissions.

Run these commands from the CyberQuest repository root:

~~~bash
umask 077
mkdir -p evidence/http-foundation
curl -i -c evidence/http-foundation/cookies.txt http://127.0.0.1:3000/
ls -l evidence/http-foundation/cookies.txt
curl -i -b evidence/http-foundation/cookies.txt http://127.0.0.1:3000/
chmod 600 evidence/http-foundation/cookies.txt
ls -l evidence/http-foundation/cookies.txt
~~~

- umask 077 makes newly created files private to your account by default.
- mkdir -p creates the folder evidence/http-foundation. It does not complain if that folder already exists.
- curl -c saves cookies sent by the server into cookies.txt.
- ls -l shows the file name, size and permissions.
- curl -b sends saved cookies back to the local website.
- chmod 600 makes the file readable and writable only by its owner.

The file may be empty or contain no authentication cookie if the home page did not set one. That is a valid observation; do not invent a cookie or log in with a real account for this exercise.

- -c writes cookies received from the server to a cookie-jar file.
- -b sends cookies from a cookie jar.
- umask 077 makes newly created files private by default.
- chmod 600 limits access to the owner.

The page may not issue an authentication cookie. Inspect the response headers and cookie file rather than assuming a session exists. Do not include cookie values in screenshots or reports.

### 2.4 TLS and certificate trust

TLS protects information while it travels between a client and the computer that receives the connection. For HTTPS, the browser checks that the certificate is trusted and that the name in the address matches a name listed on the certificate.

The Juice Shop training website in this lesson uses HTTP on port 3000, not HTTPS. Do not try to force an HTTPS connection to that port. Instead, make a separate, temporary HTTPS service on your own Kali computer so you can see how certificate checking works.

First create a private practice folder:

~~~bash
mkdir -p ~/cyberquest-practice/web/tls
cd ~/cyberquest-practice/web/tls
umask 077
~~~

Now create a short-lived, self-signed certificate for localhost:

~~~bash
openssl req -x509 -newkey rsa:2048 -keyout lab-key.pem -out lab-cert.pem -sha256 -days 1 -nodes -subj "/CN=localhost" -addext "subjectAltName=DNS:localhost,IP:127.0.0.1"
chmod 600 lab-key.pem
openssl x509 -in lab-cert.pem -noout -subject -issuer -dates -ext subjectAltName
~~~

What the command options mean:
- req creates a certificate request or certificate.
- -x509 tells OpenSSL to create a self-signed certificate.
- -newkey rsa:2048 creates a new RSA key that is 2048 bits long.
- -keyout lab-key.pem saves the private key in that file.
- -out lab-cert.pem saves the certificate in that file.
- -sha256 selects the SHA-256 signing hash.
- -days 1 makes this temporary certificate valid for one day.
- -nodes means the practice private key is not protected by a password. This is only for a disposable local test.
- -subj supplies the certificate's subject name without asking questions.
- -addext adds the Subject Alternative Name entries for localhost and 127.0.0.1.
- chmod 600 restricts the private key so only your account can read or write it.

The last command should show a subject containing CN = localhost, an issuer matching that subject, a validity period and the two alternative names. A self-signed certificate is not automatically trusted by a normal browser. You will explicitly tell the test client to trust this one local certificate.

Start a temporary HTTPS server in this terminal:

~~~bash
openssl s_server -accept 127.0.0.1:8443 -cert lab-cert.pem -key lab-key.pem -www
~~~

Leave that terminal open. You should see a message that the server is listening on port 8443. The server is bound to 127.0.0.1, so it accepts connections from Kali itself.

Open a second Kali terminal and inspect the certificate:

~~~bash
cd ~/cyberquest-practice/web/tls
openssl s_client -connect 127.0.0.1:8443 -servername localhost -verify_hostname localhost -CAfile lab-cert.pem -verify_return_error </dev/null
~~~

- s_client is OpenSSL's client for testing a TLS connection.
- -connect gives the address and port to connect to.
- -servername sends the name localhost during the TLS handshake. This is called Server Name Indication (SNI).
- -verify_hostname checks that the certificate is valid for localhost.
- -CAfile tells this test command to trust the local certificate file.
- -verify_return_error tells the command to treat a certificate-verification problem as an error.
- </dev/null closes the client's input after connecting, so it does not wait for you to type.

Look near the bottom of the output for:

~~~text
Verify return code: 0 (ok)
~~~

This means the test client trusted the certificate because you explicitly supplied the local certificate as a trust source and its name matched localhost. It does not mean a public browser or computer would trust this self-signed certificate automatically.

You can also request the local page with curl:

~~~bash
curl --cacert lab-cert.pem https://localhost:8443/
~~~

You should receive a small HTML page generated by OpenSSL's test server. If the connection fails, check that the first terminal is still running the server and that you used port 8443.

When finished, return to the first terminal and press Ctrl+C to stop the HTTPS server. Keep lab-key.pem private. Remove the temporary certificate and key only after you have finished the exercise and recorded your observations.

### Guided practical — inspect cookie and TLS behaviour

Use browser DevTools on the local target:
1. identify any Set-Cookie response header;
2. inspect cookie attributes without copying its value;
3. determine whether the cookie is associated with authentication or only application state;
4. identify whether the local service uses HTTP or HTTPS;
5. explain what transport protection is present and where TLS would terminate in a reverse-proxy design.

## Lesson 3 — Browser origins, CORS, CSRF and JSON APIs

### Understand the browser rules before testing the API

A browser origin is made from three parts: the connection type (http or https), the host name/address and the port. These are different origins:
- http://127.0.0.1:3000
- http://127.0.0.1:8080
- https://127.0.0.1:3000

Only one part has to differ to make a different origin.

Cross-Origin Resource Sharing (CORS) is a browser rule that lets a server say which other website origins may read its responses. A Cross-Site Request Forgery (CSRF) is a trick that makes a browser send an unwanted request while it is already signed in.

You will send a preflight request and observe the browser's behaviour in Lesson 3.2. That practical uses two different local ports so you can see what makes two web pages different origins. It also explains why curl can display CORS headers but does not enforce the browser's CORS rules.

The JSON file exercise creates a harmless example object. cat > request.json writes the text between the labelled markers into that file. python3 -m json.tool request.json checks whether it is valid JSON and prints it in a readable layout. You should see the same name, quantity and active values with indentation. If Python reports a JSON error, check quotation marks, commas and braces.

When the lesson ends, the rm -f commands remove only the two named practice files. -f means do not display an error if a file is already missing. Read the path carefully before pressing Enter. The final Compose stop command stops the local training containers but does not delete their images.


### 3.1 Same-origin policy

A browser origin is the combination of scheme, host and port. For example:
- http://127.0.0.1:3000
- http://127.0.0.1:8080
- https://127.0.0.1:3000

These are three different origins because at least one component differs. The browser's same-origin policy restricts scripts from reading responses from other origins unless the server permits access through CORS or another mechanism.

CORS is a browser-enforced response-reading policy. It is not authentication and is not an authorisation system. A non-browser client such as curl does not enforce CORS.

### 3.2 Inspect a CORS preflight request in the terminal and browser

A browser considers two web addresses to be different origins if the scheme, host or port differs. These two local addresses have different origins because their port numbers differ:

~~~text
http://127.0.0.1:3000
http://127.0.0.1:8080
~~~

Both addresses refer to your Kali computer, but port 3000 is the Juice Shop website and port 8080 will be a separate test page.

First, send a sample browser preflight request to the local Juice Shop:

~~~bash
curl -i -X OPTIONS http://127.0.0.1:3000/ \
  -H 'Origin: http://127.0.0.1:8080' \
  -H 'Access-Control-Request-Method: GET' \
  -H 'Access-Control-Request-Headers: x-cyberquest-demo'
~~~

What each part means:
- -X OPTIONS sends a request using the OPTIONS method.
- -H adds a header to the request.
- Origin says the request is being made by the page at port 8080.
- Access-Control-Request-Method says the browser wants to use GET.
- Access-Control-Request-Headers says the browser wants to send the extra header x-cyberquest-demo.
- The backslash at the end of a line lets the same command continue on the next line.

Look for response headers such as Access-Control-Allow-Origin, Access-Control-Allow-Methods and Access-Control-Allow-Headers. The application may allow or reject the request. Record what it actually returns. Curl shows you the server's response, but curl itself does not enforce browser CORS rules.

Now create a simple page that runs in the browser from port 8080 and asks the Juice Shop for its local home page. This request includes a harmless custom header so that the browser has a reason to send a preflight OPTIONS request first.

~~~bash
mkdir -p ~/cyberquest-practice/web/cors-demo
cd ~/cyberquest-practice/web/cors-demo
cat > index.html <<'HTML'
<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><title>CyberQuest local CORS test</title></head>
<body>
  <h1>CyberQuest local CORS test</h1>
  <button id="run">Send local test request</button>
  <pre id="result">Press the button to start the test.</pre>
  <script>
    document.getElementById("run").addEventListener("click", async () => {
      const result = document.getElementById("result");
      result.textContent = "Sending request...";
      try {
        const response = await fetch("http://127.0.0.1:3000/", {
          headers: { "X-CyberQuest-Demo": "1" }
        });
        result.textContent = "Browser could read the response. HTTP status: " + response.status;
      } catch (error) {
        result.textContent = "Browser blocked the cross-origin read. Check the Console and Network tabs.";
        console.error(error);
      }
    });
  </script>
</body>
</html>
HTML
~~~

The text between HTML markers is the page that the browser will display. The button asks the browser to send a GET request to port 3000. X-CyberQuest-Demo is a made-up header used only for this demonstration. Do not add a password, session cookie or real token.

Start the test page:

~~~bash
python3 -m http.server 8080 --bind 127.0.0.1
~~~

You should see a message saying that the server is listening on 127.0.0.1 port 8080. Leave this terminal running.

Open Chrome or Chromium and visit:

~~~text
http://127.0.0.1:8080/
~~~

Press the Send local test request button. The page will either show that the browser could read the response, or that the browser blocked the cross-origin read. Both are useful results. They depend on the CORS headers sent by the local Juice Shop version.

To see exactly what the browser did:
1. Press F12 to open Developer Tools.
2. Select Network.
3. Press the Send local test request button again.
4. Look for an OPTIONS request to 127.0.0.1:3000. That is the preflight.
5. Click it and inspect Request Headers and Response Headers.
6. If the preflight was accepted, look for the following GET request. If the preflight was rejected, the browser will not send the GET.

The browser's Console tab may also show a CORS error. That error is generated by the browser; it is not necessarily an error from the web server itself. When finished, stop the Python test page by returning to its terminal and pressing Ctrl+C.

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
mkdir -p evidence/http-foundation
cat > evidence/http-foundation/request.json <<'JSON'
{
  "name": "CyberQuest training object",
  "quantity": 1,
  "active": true
}
JSON
python3 -m json.tool evidence/http-foundation/request.json
~~~

mkdir -p creates the evidence/http-foundation folder if it does not already exist. cat writes the training data into request.json. python3 -m json.tool reads the file, checks whether it is valid JSON and prints it with indentation. You should see the same name, quantity and active values. If the JSON is malformed, Python reports where it found the problem. Do not put real credentials in the file.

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

Stop the local Python test page with Ctrl+C in its terminal. Stop the temporary HTTPS server with Ctrl+C in its terminal. Then remove only the two temporary private TLS files from their dedicated practice folder when you no longer need them:

~~~bash
rm -f "$HOME/cyberquest-practice/web/tls/lab-key.pem" "$HOME/cyberquest-practice/web/tls/lab-cert.pem"
~~~

The rm command deletes only the two named files. Do not replace these file names with a folder path.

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