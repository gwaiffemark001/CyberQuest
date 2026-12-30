# OWASP Juice Shop — real local web target

OWASP Juice Shop is an intentionally vulnerable web application maintained by OWASP. It is a real running web application with a database and browser/API behaviour, not a browser-side mock. The exercises are restricted to the local instance.

## Start it

From the repository root:

~~~bash
docker compose -f labs/juice-shop/compose.yaml config
docker compose -f labs/juice-shop/compose.yaml pull
docker compose -f labs/juice-shop/compose.yaml up -d
docker compose -f labs/juice-shop/compose.yaml ps
curl -I http://127.0.0.1:3000/
~~~

The port is published only on loopback. The Compose network is internal and the service has no outbound internet route. The container needs to be pulled before you disconnect from the internet. Review the image source and digest before using it; for reproducible classes, record the exact image digest shown by docker image inspect bkimminich/juice-shop --format '{{index .RepoDigests 0}}'.

Open http://127.0.0.1:3000 in your browser. Configure Burp or ZAP to proxy only this local target. Do not add a wildcard scope or a public site.

## Complete practical worksheets

Use [WORKSHEETS.md](WORKSHEETS.md) for the full sequential exercises: HTTP request anatomy, Burp/ZAP scope, authentication/session handling, SQL injection, XSS, BOLA/IDOR, file uploads, path traversal, SSRF, XXE, evidence recording and cleanup. The worksheets include exact commands, expected observations, stop conditions and retest requirements.

## Observe and stop

~~~bash
docker compose -f labs/juice-shop/compose.yaml logs --tail=100 juice-shop
docker compose -f labs/juice-shop/compose.yaml stop
docker compose -f labs/juice-shop/compose.yaml down
~~~

logs reads the actual container output. stop stops the service but preserves the container. down removes the container and its network. This configuration has no persistent volume; application state may reset when recreated.

## Practical expectations

- Start with passive browser observation and the HTTP request/response model.
- Record a request in Burp/ZAP, then change one parameter at a time.
- Compare authenticated and unauthenticated behaviour.
- Test object-level authorisation only against Juice Shop's own accounts and records.
- Use rate-limited content discovery and stop if the service becomes unhealthy.
- Verify findings manually and identify the vulnerable server-side decision.

The target is deliberately vulnerable. It is not a safe public demo server. Keep it on your own computer and do not expose port 3000 to your LAN or the internet.

The three-lesson browser/proxy/API module is in [web-application-api-testing.md](../../curriculum/pentest/web-application-api-testing.md). Use it with the detailed field exercises in this folder's WORKSHEETS.md.
