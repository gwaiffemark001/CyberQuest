# Genuine CyberQuest analyst workstation

Both fixed Compose scenarios use a shared Debian stable workstation with real Bash and real Linux utilities. It is not a JavaScript command simulator. It includes coreutils, GNU grep, GNU Awk, sed, findutils, jq, procps, iproute2, DNS tools, curl, Nmap, TShark, tcpdump, file, Python 3, lsof, strace and binutils.

Start Office Network in CyberQuest, then from the repository root:

```bash
docker compose -f labs/ranges/office-network/compose.yaml exec analyst bash
```

For rootless Podman:

```bash
podman compose -f labs/ranges/office-network/compose.yaml exec analyst bash
```

For Blue-team Incident, use its Compose manifest. Verify the real shell with `id`, `bash --version`, `grep --version`, `awk --version`, `nmap --version` and `tshark --version`.

The analyst runs as UID/GID 65532, with no added capabilities, a read-only root filesystem, no host mounts, no container socket and only the scenario's internal-only network. Evidence is baked into the image read-only; write reports to /tmp. Nmap uses fixed internal service aliases and TCP connect scanning. TShark/tcpdump read the packaged PCAP with -r; live capture capabilities are not granted.

Never add host networking, privileged mode, Docker socket mounts, public networks or extra capabilities to make a tool work. Offline operation requires building and saving the approved images while connected, hashing the archive, then loading that trusted archive on the offline computer.
