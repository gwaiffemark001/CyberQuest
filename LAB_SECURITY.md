# Laboratory security model

## Current package — real and simulated environments are separate

### Browser command simulator

The browser command simulator is a JavaScript in-memory filesystem with an intentionally limited command subset. It is a teaching aid only. It does not execute Bash, GNU find, GNU grep, Nmap, TShark, network requests or host commands. It is not a security boundary and must not be counted as professional shell practice.

### Real Bash PTY

The Linux sidecar starts a genuine Bash process connected to xterm.js through a PTY. Bubblewrap provides user, PID, IPC, UTS and network namespaces, drops capabilities, mounts the system runtime read-only and exposes a per-session writable workspace. The workspace now contains a copy of the synthetic IR-2026-014 evidence and the professional analysis scripts.

The sidecar creates a minimal synthetic /etc tree for passwd, group, nsswitch.conf, hosts, hostname, os-release and issue. It does not bind the laptop's real /etc, home directory, container socket or network. The sandbox identity (cq-sandbox, UID 0 in its user namespace) is not the host's root account. Verify whoami, id, getent passwd, hostname and /etc/os-release in the real PTY. All session workspaces and synthetic /etc copies are removed on reset, destroy, expiry, launch failure and sidecar shutdown.

The Bash PTY uses the host's read-only /usr runtime and selected libraries. It is a restricted Linux shell, not a full general-purpose distro. Tools such as Nmap, TShark and jq are not guaranteed inside that minimal PTY.

### Analyst workstation container

Both fixed Compose ranges now build a shared Debian analyst image from labs/analyst-workstation/Dockerfile. It contains genuine Bash, GNU core utilities, grep, GNU Awk, sed, findutils, jq, procps, iproute2, DNS tools, curl, Nmap, TShark, tcpdump, file, Python 3, lsof, strace and binutils.

The analyst runs as UID/GID 65532, has all Linux capabilities dropped, no-new-privileges, a read-only root filesystem and bounded tmpfs/CPU/memory/PID limits. It has no host mounts, no container socket and joins only the selected internal-only Compose network. The source evidence is baked into the image as read-only data; reports belong in /tmp.

The supplied Nmap workflow has fixed targets (the Office Network service aliases web and records) and uses TCP connect scans (-sT); it does not accept arbitrary user-supplied targets. The TShark/tcpdump workflows use a saved PCAP with -r. The analyst image is not granted CAP_NET_RAW or CAP_NET_ADMIN for live packet capture or raw-packet scans.

The Command Laboratory now includes an xterm.js provider selector for the fixed Office Network and Blue-team Incident analyst services. The sidecar attaches to the selected running analyst service using a local Compose exec PTY. This is implemented in source but still requires live acceptance for both ranges, keyboard I/O, resize, Ctrl+C, Stop, Reset, Destroy, expiry and cleanup. Do not claim it is runtime-verified until those checks pass.

### Synthetic IR-2026-014 case

All supplied event, host and network data are synthetic. Addresses are RFC 5737 documentation ranges; the domain ends in .test. The capture includes DNS and HTTP but no SSH packets. The syslog date omits year/timezone and the case metadata explicitly supplies 2026 UTC. A correlation script computes a sliding-window count and a sequence relationship; it reports leads, not attribution or proof of compromise.

### Local web security workshop

The vulnerable profile endpoint intentionally omits object-level authorization. The fixed endpoint now derives the actor from a server-issued, expiring HttpOnly/SameSite session cookie and checks that session identity against the record owner; an actor query parameter is ignored. The local training login has disclosed demo credentials, a small in-memory session store and a 30-minute TTL. This is a teaching implementation, not a production identity provider. Never reuse the demo passwords or deploy the local lab as a business service. The reflected HTML preview remains sandboxed so learner-supplied scripts/forms/navigation/network requests do not run.

### Container/runtime caveats

The shared analyst Dockerfile is now pinned to the official Debian Bookworm 12.15 linux/amd64 manifest digest and the fixed APT snapshot `20261218T000000Z`. It records exact installed package versions in `/usr/share/cyberquest/build-manifest.txt`. The new image has not yet been built or tested on the learner's own engine. Static YAML text is not proof of a running network boundary. The host acceptance sequence is in `COPILOT_NEXT_STEPS.md`.

## Requirements before adding real execution

- Place all untrusted learner code and targets in disposable restricted environments.
- Do not run arbitrary learner commands on the host.
- Do not expose Docker/Podman management APIs or sockets to the renderer.
- Use localhost-only sidecar binding and authenticated IPC/HTTP.
- Use random per-launch tokens, strict schemas, origin restrictions, rate limits and session expiry.
- Apply non-root identities, capability dropping, seccomp/AppArmor/SELinux where available, read-only base filesystems, resource caps and isolated networks.
- Do not attach external networks to targets unless the task explicitly requires them and the scope has been verified.
- Use safe synthetic data and harmless educational samples only.
- Require explicit approval for installation, privileged configuration and VM image import.
- Log lab lifecycle events without logging tokens or unnecessary personal information.
- Implement cleanup after normal exit, crash and timeout.
- The current Bubblewrap runner is a Linux Python/Bash sandbox, not a Windows VM. The new Compose range runs genuine containers when a compatible local engine is present, but a container is not a VM. The Compose source has static policy tests; runtime isolation must be verified on the learner's installed engine and host. The local web workshop's `actor` query parameter is a teaching stand-in, not real authentication, and its reflected HTML preview is sandboxed with scripts and network disabled. Pyodide is available separately for browser practice only.

Security testing must include negative tests that attempt to cross each boundary. A successful start is not proof of isolation.


## Analyst-container terminal boundary

The in-app terminal selector may attach to only the `analyst` service in the fixed Office Network or Blue-team Incident Compose manifest. The browser never supplies a Compose file, project name, container ID, host command, mount or image. The sidecar resolves a reviewed manifest from its allow-list and invokes local Compose exec through a PTY. The analyst container has no host mounts or engine socket, runs as UID/GID 65532, drops capabilities, has a read-only root and bounded tmpfs/resources, and connects only to its selected internal training network. Local Docker/Podman endpoints are required; remote contexts are rejected.

## Windows / Active Directory VM boundary

The Windows/AD lab is a manual Ubuntu/libvirt workflow. Its private libvirt network has no forwarding/NAT, and the helper creates only the fixed DC/client VMs on that network. Windows media and licenses are supplied by the learner. No VM manager or arbitrary hypervisor API is exposed to the browser or sidecar. Inspect guest NICs and libvirt network XML before every exercise.
