# Local Web Security Lab

This is an intentionally vulnerable application containing synthetic records only. It is for CyberQuest training, not a production application.

## Safest way to run it
Use the `office-network` Compose range in `../ranges/office-network/`. The target is published only to `127.0.0.1:8088`; its other services are on an internal-only container network.

## Local fallback (no Docker)
From this directory run:

```bash
python3 app.py
```

Then open `http://127.0.0.1:8088/`. The standalone server binds to loopback only. Stop it with Ctrl+C. It uses an in-memory database that is recreated on every start.

## Local training authentication for the fixed authorization example

Open `/training/login` and use one of the deliberately disclosed, local-only demo accounts:

- Student: `student` / `student-training-only`
- Administrator: `admin` / `admin-training-only`

The POST login handler verifies the demo password hash with PBKDF2-HMAC-SHA256, creates a random server-side session token, and returns an HttpOnly, SameSite=Strict cookie. The server keeps the actor and expiry in an in-memory session table. The protected route obtains the actor from that session, not from the query string. Sessions expire after 30 minutes; logout invalidates the server-side record.

Try these comparisons:

1. Without logging in, request `/fixed/profile?id=2`: expect 401.
2. Log in as student and request `/fixed/profile?id=2`: expect 403.
3. While still a student, add `&actor=admin`: expect 403 again; the server ignores this parameter.
4. Log out, log in as admin and request `/fixed/profile?id=2`: expect 200.
5. Compare with `/lab/profile?id=2`, which deliberately has no ownership check.

The credentials are published because this is an educational local application. This is not a production identity provider: it has no external identity integration, no persistent account store, and no production-grade account lifecycle. Do not reuse its passwords or deploy it as a business service.

## Exercises

1. `/lab/sql?q=...` uses unsafe SQL string construction against fictional rows. Compare `/fixed/sql` which uses a parameterized query.
2. `/lab/profile?id=...` omits an object-level permission check. Compare `/fixed/profile`, which requires a server-issued, expiring session cookie and checks the session identity against the record owner. The protected route ignores an `actor` query parameter.
3. `/lab/reflect?name=...` reflects content into a sandboxed iframe. The iframe blocks scripts, forms, navigation and external network resources; it demonstrates unsafe HTML context handling without running learner-provided scripts. Compare `/fixed/reflect`.
4. `/lab/debug` reveals simulated implementation details. Compare `/fixed/debug`.
5. In the multi-container range, `/lab/topology` asks the internal `records` service for a fictional inventory response.

## Important boundary
- Bind only to `127.0.0.1` on a host.
- Never change the bind address to `0.0.0.0` outside the packaged Compose environment.
- Never expose the lab port on a public interface.
- Use only synthetic data included here.
- Do not add host directory mounts, secrets, privileged containers or external network access.

The application is intentionally vulnerable in selected read-only routes. The protected profile route demonstrates a server-side session and ownership check. Restarting the process resets the demo database and in-memory sessions.


## Additional controlled web vulnerability exercises

The local web lab includes path traversal, file upload validation and command injection. The path-traversal endpoint can read only synthetic fixtures within its fixture root. The upload route stores bytes in memory and never executes or serves them as active content. The command-injection route is enabled only in the locked-down Office Network Compose range; it is disabled when the app runs directly on Kali.

### Path traversal

Read the public fixture:

```bash
curl -iG --data-urlencode 'name=notice.txt' http://127.0.0.1:8088/lab/file
```

Then request the synthetic internal marker by escaping the public subdirectory:

```bash
curl -iG --data-urlencode 'name=../internal/marker.txt' http://127.0.0.1:8088/lab/file
```

The lab route is intentionally vulnerable only within the synthetic fixture root. It cannot read arbitrary host files. Compare the fixed allow-list route:

```bash
curl -iG --data-urlencode 'name=../internal/marker.txt' http://127.0.0.1:8088/fixed/file
```

The fixed route should reject the path with HTTP 403.

### File upload validation

Create a harmless text sample:

```bash
printf 'CyberQuest harmless upload sample\n' > upload-note.txt
```

Send it while falsely declaring it to be a PNG:

```bash
curl -i -X POST -H 'Content-Type: image/png' --data-binary @upload-note.txt 'http://127.0.0.1:8088/lab/upload?name=note.png'
```

The weak route trusts the client-declared content type. Compare the fixed route:

```bash
curl -i -X POST -H 'Content-Type: image/png' --data-binary @upload-note.txt 'http://127.0.0.1:8088/fixed/upload?name=note.png'
```

The fixed route rejects the mismatch with HTTP 415. Both routes hold uploaded bytes in memory only; output is escaped text/metadata and is never executed or stored in an executable directory.

### Command injection

The intentionally vulnerable route is available only in the Office Network Compose range. The web container runs as UID 65532, has a read-only filesystem, drops all Linux capabilities, uses no-new-privileges, has CPU/memory/process limits and runs on an internal-only network. The host-published service is bound to 127.0.0.1. The same route is disabled in standalone host mode.

Start the range:

```bash
cd labs/ranges/office-network
docker compose up -d --build
```

A normal request:

```bash
curl -iG --data-urlencode 'host=127.0.0.1' http://127.0.0.1:8088/lab/command
```

The controlled proof executes only a harmless printf inside the restricted container:

```bash
curl -iG --data-urlencode 'host=127.0.0.1; printf CQ_COMMAND_MARKER' http://127.0.0.1:8088/lab/command
```

The response should include CQ_COMMAND_MARKER, showing that shell metacharacters changed the command executed by the application. Compare the fixed handler:

```bash
curl -iG --data-urlencode 'host=127.0.0.1; printf CQ_COMMAND_MARKER' http://127.0.0.1:8088/fixed/command
```

The fixed route should return HTTP 400 because the value is not a literal IP address. It parses and validates the address and does not concatenate user input into a shell command.

Do not expose the vulnerable container on a LAN interface, add volume mounts, or remove its read-only/internal/no-capability restrictions. Stop the range after the exercise:

```bash
docker compose down
```
