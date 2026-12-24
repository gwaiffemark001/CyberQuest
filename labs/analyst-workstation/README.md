# Genuine CyberQuest analyst workstation

Both fixed Compose scenarios use a shared Debian Bookworm workstation with real Bash and real Linux utilities. It is not a JavaScript command simulator. It includes Bash, Git, coreutils, GNU grep, ripgrep, GNU Awk, sed, findutils, jq, SQLite, procps, iproute2, DNS tools, curl, Nmap, TShark, tcpdump, YARA, OpenSSL, file, Python 3, lsof, strace, binutils and netcat.

Start Office Network in CyberQuest, then from the repository root:

```bash
docker compose -f labs/ranges/office-network/compose.yaml exec analyst bash
```

For rootless Podman:

```bash
podman compose -f labs/ranges/office-network/compose.yaml exec analyst bash
```

For Blue-team Incident, use its Compose manifest. Verify the real shell with `id`, `bash --version`, `git --version`, `rg --version`, `sqlite3 -version`, `yara --version`, `nmap --version` and `tshark --version`. Run `python3 /lab-tools/tool-inventory.py` to create a versioned local inventory of bundled and optional tools.

The analyst runs as UID/GID 65532, with no added capabilities, a read-only root filesystem, no host mounts, no container socket and only the scenario's internal-only network. Evidence is baked into the image read-only; write reports to /tmp. Nmap uses fixed internal service aliases and TCP connect scanning. TShark/tcpdump read the packaged PCAP with -r; live capture capabilities are not granted.

Never add host networking, privileged mode, Docker socket mounts, public networks or extra capabilities to make a tool work. Offline operation requires building and saving the approved images while connected, hashing the archive, then loading that trusted archive on the offline computer.

## Professional case data and scripts

The workstation image includes the IR-2026-014 case, the CQ-IR-004 beginner case, and a synthetic vulnerability register under `/lab/evidence/vulnerability-management/`. The copied `/lab-tools/` directory contains SSH, Nginx, hashing, offline PCAP, fixed-alias Nmap, correlation, local IOC extraction, vulnerability triage and tool-inventory scripts.

Run `python3 /lab-tools/tool-inventory.py` to record which required tools are installed and which optional tools are absent. The IOC extractor does not make DNS or reputation lookups. The vulnerability prioritizer uses explicitly synthetic fields and must not be used as an official score. The YARA rule matches a harmless text marker; it is not a malware signature.

Open `PROFESSIONAL_TOOLKIT.md` and `labs/professional-workflows/README.md` for the full tool-role matrix, usage boundaries and expected reports.
