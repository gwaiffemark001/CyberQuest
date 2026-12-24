# Blue-team Incident — synthetic identity telemetry

This is a real three-container practice range. It contains a read-only dashboard, a fixed synthetic sign-in event service, and an analyst workstation. It does not contact real identity systems or contain real people, passwords, tokens, or customer data.

Only the dashboard is published, on `127.0.0.1:8090`. The `events` and `analyst` services are private to an internal-only Compose network. All containers run as UID/GID 65532, drop capabilities, use read-only root filesystems, have bounded CPU/memory/process counts, and have no host directory or container-socket mounts. The Python base image is pinned to a verified x86_64 digest; this package targets the current x86_64 laptop.

## Start and study

Connect the app to its local sidecar from **Labs & practice** and use the **Blue-team Incident** start control. Open `http://127.0.0.1:8090/` after the range reports running.

1. Read the scope statement before interpreting the events.
2. Record the observed failure count, affected synthetic accounts, top source and timestamps.
3. Keep observations separate from hypotheses. Shared source IPs or failed logins alone do not prove a compromise.
4. In the analyst workstation, run:

   ```bash
   python /lab-tools/network-check.py
   python /lab-tools/triage.py
   ```

5. Propose a proportionate containment action, a way to preserve evidence, and the additional evidence needed before escalating.

The expected summary is nine events, six failed sign-ins, and two affected synthetic accounts (`backup-admin` and `j.smith`); `192.0.2.44` is the repeated source. The successful events are intentionally included so the learner must distinguish event types rather than count every record as suspicious.

## Stop and reset

Use the sidecar's **Stop** or **Reset** controls. Reset removes the disposable project containers and network, then recreates the baseline. No persistent evidence is written by the lab.

For manual Docker use:

```bash
docker compose -f compose.yaml config
docker compose -f compose.yaml up --build -d
docker compose -f compose.yaml exec analyst python /lab-tools/triage.py
docker compose -f compose.yaml down --remove-orphans --volumes
```

For Podman, use the in-app lifecycle. The tested Podman Compose provider does not apply PID limits from the manifest; the sidecar applies and verifies the declared limits before it reports startup success.

## Prepare offline

While connected to the internet, build the fixed images and save them:

```bash
docker compose -f compose.yaml build
docker image save -o cyberquest-blue-team-incident.tar \
  cyberquest/incident-dashboard:1.0 \
  cyberquest/incident-events:1.0 \
  cyberquest/incident-analyst:1.0
```

On the offline machine, load the trusted archive and start the range without `--build`:

```bash
docker image load -i cyberquest-blue-team-incident.tar
docker compose -f compose.yaml up -d
```

Keep the archive with this project version. Do not load an image archive from an unknown source.

This is a synthetic incident-response exercise, not an Active Directory domain or a production SIEM.
