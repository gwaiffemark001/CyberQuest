# Office Network — three-machine training range

This is a real local Docker/Podman Compose topology, not the browser's fictional range simulator. It creates three disposable containers on an internal-only network:

- `web`: intentionally vulnerable CyberQuest web training target.
- `records`: synthetic internal records API, not published to the host.
- `analyst`: small Python workstation used to test reachability between the lab services.

Only `web` is published, and only on `127.0.0.1:8088`. The training network is marked `internal: true`. Containers drop Linux capabilities, run as an unprivileged UID, have read-only roots, bounded memory/CPU/PIDs and no host directory mounts. No Docker socket is mounted in any container.

## Requirements

- Docker Engine or Docker Desktop with the Compose v2 plugin.
- Or local Podman with a compatible Compose provider.
- Permission to use the local Docker engine.
- At least 2 GB free disk space for image layers and working data; 4 GB RAM is recommended for the full workstation experience.
- The first build needs the pinned Python 3.12 Alpine x86_64 image available locally or downloadable. Its base digest is `sha256:3ed2b2d6f92e4b4fce1ae0ea0e6759f05799626387ec288962e947565ab7d3dc`. This packaged digest targets x86_64; do not silently substitute a different architecture or image. For fully offline use, import the prepared image archive first (see below).

## Start

From this folder:

```bash
docker compose -f compose.yaml up --build -d
docker compose -f compose.yaml ps
```

Open `http://127.0.0.1:8088/` in a browser. The `/lab/topology` page makes a request from the web container to the private `records` service.

For Podman, prefer the in-app start/stop/reset controls. Podman Compose 1.0.6 does not apply the manifest's `pids_limit` values; the in-app sidecar applies and verifies the cgroup limits and waits for the internal services to become reachable. For manual Podman startup, follow the Podman process-limit procedure in [`DOCKER_SETUP.md`](../../../DOCKER_SETUP.md).

Open a shell in the analyst workstation:

```bash
docker compose -f compose.yaml exec analyst sh
python /lab-tools/network-check.py
```

The check uses fixed in-range service names only. Do not change it to scan arbitrary public addresses.

## Stop and reset

```bash
docker compose -f compose.yaml down --remove-orphans
```

The application uses an in-memory synthetic database. Restarting the web container resets it. To force a clean rebuild of all lab containers:

```bash
docker compose -f compose.yaml down --remove-orphans --volumes
docker compose -f compose.yaml up --build -d
```

## Prepare for offline use

While internet is available, fetch the base image and build all three local images:

```bash
docker pull python:3.12-alpine@sha256:3ed2b2d6f92e4b4fce1ae0ea0e6759f05799626387ec288962e947565ab7d3dc
docker compose -f compose.yaml build
docker image save -o cyberquest-office-range-images.tar cyberquest/office-web:1.0 cyberquest/office-records:1.0 cyberquest/office-analyst:1.0
```

Move the tar file using trusted local media. On the offline computer:

```bash
docker image load -i cyberquest-office-range-images.tar
docker compose -f compose.yaml up -d
```

Keep the archive with the CyberQuest version. The base-image digest is pinned in the Dockerfiles; verify the archive source before loading it.

## Safety checks before a session

- Confirm the browser URL starts with `http://127.0.0.1:`.
- Confirm the Compose network is internal: `docker network inspect cyberquest-office-network_training` (the exact generated name can vary with project name).
- Confirm only the web service has a loopback-published port: `docker compose -f compose.yaml ps`.
- Do not add privileged mode, host networking, host mounts, host PID namespace or Docker socket mounts.
- Do not attach this training network to any public or home network segment.

## What this lab is and is not
It is a multi-container, stateful, local training topology. It is not a full Windows/Active Directory lab, does not contain a commercial SIEM, and is not a hardened production web app. The web service has deliberately unsafe training routes and corrected comparison routes. Its reflected-HTML preview runs inside a sandboxed iframe with scripts and network access disabled.
