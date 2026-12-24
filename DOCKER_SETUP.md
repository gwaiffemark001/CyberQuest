# Docker and Podman setup — local CyberQuest range

CyberQuest v6 includes two **real, packaged three-container scenarios**. These are separate from the browser's fictional range simulator.

- **Office Network:** intentionally vulnerable training application, synthetic internal records service and analyst workstation.
- **Blue-team Incident:** synthetic identity-event dashboard, fixed event service and analyst workstation.

Each Compose network is `internal: true`. Only the web target is published for Office Network (`127.0.0.1:8088`); only the dashboard is published for Blue-team Incident (`127.0.0.1:8090`). The sidecar accepts only the fixed `office-network` and `blue-team-incident` IDs and lifecycle operations; it does not expose arbitrary Docker/Podman commands or the engine socket to the browser.

## Requirements

- Local Docker Engine or Podman with a compatible Compose provider.
- Permission to use the local engine.
- At least 2 GB free disk space; 4 GB RAM is recommended.
- A first build requires the pinned Python 3.12 Alpine base image (`sha256:3ed2b2d6f92e4b4fce1ae0ea0e6759f05799626387ec288962e947565ab7d3dc`). This is the verified x86_64 image used by this package. For a completely offline computer, prepare and import the images while connected (see the range-specific README files).

Prefer rootless Docker or rootless Podman where supported. On Linux, membership in the traditional `docker` group can grant root-equivalent control on many installations; do not add yourself to it without understanding the consequence. Use official vendor installation instructions for the exact OS release. CyberQuest does not silently install a daemon, change user groups, disable firewalls or request administrator access.

### Podman process-limit note

On the verified host, Podman 4.9.3 with `podman-compose` 1.0.6 ignored the Compose `pids_limit` field. When using Podman, start a range with **Labs & practice → Local container lab manager** in CyberQuest: its authenticated sidecar applies each cgroup PID limit with `podman update`, verifies the live `pids.max` value, and waits until the analyst can reach the range's fixed services. Do not treat a plain `podman-compose up` as having applied the PID limits.

If you need to start it manually, apply and verify the limits immediately after `up`:

```bash
podman-compose -f labs/ranges/office-network/compose.yaml -p cyberquest-office-network up --build -d
web=$(podman ps -q --filter label=io.podman.compose.project=cyberquest-office-network --filter label=com.docker.compose.service=web)
records=$(podman ps -q --filter label=io.podman.compose.project=cyberquest-office-network --filter label=com.docker.compose.service=records)
analyst=$(podman ps -q --filter label=io.podman.compose.project=cyberquest-office-network --filter label=com.docker.compose.service=analyst)
test -n "$web" && test -n "$records" && test -n "$analyst" || { echo "Could not identify every range container; stop the range."; exit 1; }
podman update --pids-limit 64 "$web"
podman update --pids-limit 48 "$records"
podman update --pids-limit 48 "$analyst"
podman exec "$web" cat /sys/fs/cgroup/pids.max
podman exec "$records" cat /sys/fs/cgroup/pids.max
podman exec "$analyst" cat /sys/fs/cgroup/pids.max
```

The final three commands must print `64`, `48`, and `48` respectively. Stop the range and investigate if any update fails or the values do not match.

## Start from the terminal

Open the extracted project directory and run:

```bash
docker compose -f labs/ranges/office-network/compose.yaml config
docker compose -f labs/ranges/office-network/compose.yaml up --build -d
docker compose -f labs/ranges/office-network/compose.yaml ps
```

Open `http://127.0.0.1:8088/`. Use the links on the lab home page to compare vulnerable and fixed behavior. The `/lab/topology` route checks the private `records` service.

The same allow-listed start/stop/reset/status actions are available in **Labs & practice → Local container lab manager** after connecting to the local authenticated sidecar. The private launch token is stored at `~/.config/cyberquest/sidecar-token.txt` on Linux. Do not share or paste it into a URL.

## Blue-team Incident

Follow [`labs/ranges/blue-team-incident/README.md`](./labs/ranges/blue-team-incident/README.md) for the fictional event data, beginner triage exercise, analyst commands, loopback URL (`http://127.0.0.1:8090/`) and offline image archive commands. It is a synthetic incident-response exercise, not an Active Directory domain or production SIEM.

## Open the analyst workstation

```bash
docker compose -f labs/ranges/office-network/compose.yaml exec analyst sh
python /lab-tools/network-check.py
```

The script checks only the fixed training aliases `web:8080` and `records:9000`; it has no arbitrary target parameter.

## Stop and reset

```bash
docker compose -f labs/ranges/office-network/compose.yaml down --remove-orphans
# To remove all scenario containers and their disposable volumes/networks:
docker compose -f labs/ranges/office-network/compose.yaml down --remove-orphans --volumes
# Recreate from the packaged baseline:
docker compose -f labs/ranges/office-network/compose.yaml up --build -d
```

The current web lab uses an in-memory synthetic database, recreated on process restart. Do not place personal or customer data in the lab.

## Prepare for offline use

While internet is available, fetch the base image and build the scenario:

```bash
docker pull python:3.12-alpine@sha256:3ed2b2d6f92e4b4fce1ae0ea0e6759f05799626387ec288962e947565ab7d3dc
docker compose -f labs/ranges/office-network/compose.yaml build
docker image save -o cyberquest-office-range-images.tar cyberquest/office-web:1.0 cyberquest/office-records:1.0 cyberquest/office-analyst:1.0
```

Move the archive by trusted local media. On the offline computer:

```bash
docker image load -i cyberquest-office-range-images.tar
docker compose -f labs/ranges/office-network/compose.yaml up -d
```

Retain the archive with the same CyberQuest release and record the base image digest. Do not trust container archives from unknown sources.

## Isolation checklist

- Only the web target (`127.0.0.1:8088`) or the incident dashboard (`127.0.0.1:8090`) is published, depending on the selected fixed range; internal services are not host-published.
- The training network is internal-only.
- All services run as UID/GID 65532, drop all Linux capabilities, use read-only root filesystems, and have memory/CPU limits. Docker Compose applies the declared per-service PID limits; Podman requires the sidecar or the manual `podman update` procedure above.
- No service uses privileged mode, host networking, host PID namespace, host directory mounts or the Docker socket.
- The sidecar verifies the key manifest controls and only starts the fixed manifest.

These are design and static-policy checks. Runtime isolation must still be verified on the learner's own engine and host. Docker Desktop, Podman and Linux kernel behavior differ; never infer successful isolation only from a Compose file.

## Scope boundary

This is a first local multi-container training range, not a complete Windows/Active Directory lab or a full-scale Hack The Box machine. Windows VMs, AD, more topologies and Tauri desktop packaging are covered in `COPILOT_EXPERT_RANGE_HANDOFF.md` and require host-specific setup and licensed OS media.
