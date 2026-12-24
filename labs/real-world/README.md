# Real-world Linux operations and investigation labs

This pack supplements the browser simulator with **real Linux commands and real tool behavior**. It is data-only until the learner explicitly starts the disposable workstation defined in this directory.

## Important distinctions

- Browser command simulation teaches syntax safely; it is not Bash.
- The analyst workstation is a disposable container with actual GNU/Linux utilities.
- A container shares the host kernel. It is not a VM and is not a suitable boundary for hostile kernel exploits or unknown malware.
- Use a dedicated VM for kernel, privilege-boundary, malware and Windows/AD exercises.
- The supplied evidence is synthetic and labelled. It is not represented as captured production telemetry.

## Start (Linux host with Docker Compose)

From this directory:

```bash
docker compose build
docker compose up -d
docker compose exec analyst bash
```

The compose network is internal-only. The analyst container has no published ports and no Docker socket. It runs as an unprivileged account. It receives only this lab's evidence directory as read-only data.

Inside the workstation:

```bash
cd /evidence/auth-incident
sha256sum -c SHA256SUMS
less CASE_NOTES.md
```

Run each command in the workflow guide and explain the output. Do not paste commands blindly: understand the fields, quoting, exit status and limitations.

Stop and destroy the environment:

```bash
exit
docker compose down --remove-orphans
```

Remove the built image only when you intentionally want to rebuild it:

```bash
docker image rm cyberquest-realworld-analyst
```

## Evidence handling

1. Preserve the supplied evidence unchanged.
2. Verify SHA-256 checksums before analysis.
3. Write derived output to `/work/output`, never over source evidence.
4. Record command line, tool version, UTC time and analyst interpretation.
5. Distinguish observed fact, inference and hypothesis.
6. State limitations and alternative explanations.

## Host requirements

Docker Engine with Compose v2, or adapt the same Dockerfile to Podman Compose. Do not run the analyst container privileged, mount the host root, mount `/var/run/docker.sock`, or add an external network. If the host cannot provide an internal network, do not silently substitute a bridged network; use the browser simulation until the isolated setup is available.

## Included case

`evidence/auth-incident/` contains synthetic OpenSSH authentication records, a small Nginx access log, a host inventory, case notes and checksums. `workflows/auth-incident.md` is the analyst workflow. The timestamps, usernames, addresses and events are fictional and use documentation-only IP ranges.
