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
