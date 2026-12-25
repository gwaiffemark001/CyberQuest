# Blue-team Incident — synthetic identity telemetry

This is a real three-container practice range. It contains a read-only dashboard, a fixed synthetic sign-in event service, and a genuine Debian Bash analyst workstation with GNU tools, jq, Nmap, TShark, tcpdump and Python. It does not contact real identity systems or contain real people, passwords, tokens, or customer data.

Only the dashboard is published, on `127.0.0.1:8090`. The `events` and `analyst` services are private to an internal-only Compose network. All containers run as UID/GID 65532, drop capabilities, use read-only root filesystems, have bounded CPU/memory/process counts, and have no host directory or container-socket mounts. The dashboard and event service use pinned x86_64 Python base images. The shared analyst image is pinned to the Debian Bookworm 12.15 `linux/amd64` manifest digest `sha256:89752e4ca018819124905ecbc6990f385c0e2aab3b7cf7ccb104d7ad3fc5ab5b` and APT snapshot `20261218T000000Z`; its build manifest records the exact installed package versions.

## Start and study

Connect the app to its local sidecar from **Labs & practice** and use the **Blue-team Incident** start control. Open `http://127.0.0.1:8090/` after the range reports running.

1. Read the scope statement before interpreting the events.
2. Record the observed failure count, affected synthetic accounts, top source and timestamps.
3. Keep observations separate from hypotheses. Shared source IPs or failed logins alone do not prove a compromise.
4. In the analyst workstation, run:

   ```bash
   docker compose -f labs/ranges/blue-team-incident/compose.yaml exec analyst bash
   ```

   Or, for rootless Podman:

   ```bash
   podman compose -f labs/ranges/blue-team-incident/compose.yaml exec analyst bash
   ```

   Inside the analyst shell:

   ```bash
   id
   bash --version
   nmap --version
   tshark --version
   python3 /lab-tools/network-check.py
   python3 /lab-tools/triage.py
   ```

   The synthetic incident dataset is available in `/lab-tools` and its helper scripts are read-only. Write any additional report files under `/tmp/reports`.

5. Propose a proportionate containment action, a way to preserve evidence, and the additional evidence needed before escalating.

The expected summary is nine events, six failed sign-ins, and two affected synthetic accounts (`backup-admin` and `j.smith`); `192.0.2.44` is the repeated source. The successful events are intentionally included so the learner must distinguish event types rather than count every record as suspicious.

## Stop and reset

Use the sidecar's **Stop** or **Reset** controls. Reset removes the disposable project containers and network, then recreates the baseline. No persistent evidence is written by the lab.

For manual Docker use:

```bash
docker compose -f compose.yaml config
docker compose -f compose.yaml up --build -d
docker compose -f compose.yaml exec analyst bash -lc 'python3 /lab-tools/network-check.py && python3 /lab-tools/triage.py'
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
  cyberquest/incident-analyst:2.0
```

On the offline machine, load the trusted archive and start the range without `--build`:

```bash
docker image load -i cyberquest-blue-team-incident.tar
docker compose -f compose.yaml up -d
```

Keep the archive with this project version. The analyst base digest and APT snapshot are immutable; rebuild and export a new archive only when the project intentionally changes those pins or its workstation package list. Do not load an image archive from an unknown source.

This is a synthetic incident-response exercise, not an Active Directory domain or a production SIEM.
