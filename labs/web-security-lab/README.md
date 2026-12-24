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

## Exercises

1. `/lab/sql?q=...` uses unsafe SQL string construction against fictional rows. Compare `/fixed/sql` which uses a parameterized query.
2. `/lab/profile?id=...` omits an object-level permission check. Compare `/fixed/profile`; the `actor` query value is an educational stand-in only, not real authentication.
3. `/lab/reflect?name=...` reflects content into a sandboxed iframe. The iframe blocks scripts, forms, navigation and external network resources; it demonstrates unsafe HTML context handling without running learner-provided scripts. Compare `/fixed/reflect`.
4. `/lab/debug` reveals simulated implementation details. Compare `/fixed/debug`.
5. In the multi-container range, `/lab/topology` asks the internal `records` service for a fictional inventory response.

## Important boundary
- Bind only to `127.0.0.1` on a host.
- Never change the bind address to `0.0.0.0` outside the packaged Compose environment.
- Never expose the lab port on a public interface.
- Use only synthetic data included here.
- Do not add host directory mounts, secrets, privileged containers or external network access.

The application is intentionally vulnerable in selected read-only routes. The fixed routes and `app_fixed.py` show defensive patterns. Restarting the process resets all demo records.
