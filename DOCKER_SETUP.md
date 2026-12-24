# Docker and Podman setup — professional CyberQuest ranges

CyberQuest has two fixed local multi-container scenarios:

- **Office Network:** deliberately vulnerable web target, private fictional records service and a genuine analyst workstation.
- **Blue-team Incident:** synthetic identity telemetry dashboard, private event service and a genuine analyst workstation.

Each Compose network is internal-only. Only the web target (127.0.0.1:8088) or incident dashboard (127.0.0.1:8090) is published on the host. The sidecar accepts only the packaged scenario IDs and fixed start/stop/reset/status and analyst-terminal actions. It does not expose the container-engine socket, arbitrary container IDs, arbitrary commands, host mounts or arbitrary manifest paths to the browser.

## Which host OS?

Use Ubuntu as your primary CyberQuest host. Kali is optional; it is not required to use the real command-line analyst container. See HOST_OS_GUIDE.md for the dual-boot recommendation, current Ubuntu release guidance, rootless Podman setup, Bubblewrap requirements and verification commands.

## Requirements

- Local Docker Engine or Podman with a Compose provider.
- Permission to use the local engine.
- Enough free disk space for the Debian analyst image and target images (allow several GB).
- Network access for the first build. A fully offline machine must receive the trusted, prebuilt images.
- The Linux Bubblewrap Bash PTY requires Python 3, Bash, Bubblewrap and working unprivileged user/network namespaces. The analyst-container terminal requires a local Docker or Podman Compose provider and a running packaged range.

Prefer **rootless Podman** on Linux. If Docker is already installed, prefer Docker rootless mode rather than casually adding your account to the traditional docker group; on many Linux systems that group grants root-equivalent control. Do not run the engine with sudo as a workaround for user-permission errors.

## Detect the host engine

Run from Ubuntu:

~~~bash
podman --version
podman info --format '{{.Host.Security.Rootless}}'
podman compose version
~~~

The rootless status should be true. If using Docker instead:

~~~bash
docker version
docker info
docker compose version
~~~

A Docker client existing on disk does not prove that its local daemon is running. The CyberQuest sidecar refuses remote Docker contexts and remote Podman endpoints.

## Validate and start Office Network

From the repository root:

~~~bash
podman compose -f labs/ranges/office-network/compose.yaml config
~~~

Or:

~~~bash
docker compose -f labs/ranges/office-network/compose.yaml config
~~~

Start the range from CyberQuest's **Labs & practice → Local container lab manager**. The manager accepts only the fixed packaged manifest and verifies runtime state. Open http://127.0.0.1:8088/ after the range reports ready.

The web port is bound only to loopback. The records service and analyst workstation are reachable only on the internal Compose network.

## Open a real analyst Bash workstation

This is the essential difference from the browser command simulator. The analyst is a genuine Debian-based Linux container with Bash, coreutils, GNU grep/Awk/sed, findutils, jq, procps, iproute2, DNS tools, curl, Nmap, TShark, tcpdump, file, Python 3, lsof, strace, Git, ripgrep, SQLite and YARA.

After the desired range is running, open **Labs & practice → Command laboratory**. Choose **Office Network analyst workstation** or **Blue-team Incident analyst workstation** in the **Terminal environment** selector, then choose **Connect & create session**. The xterm.js display is attached to Bash in that fixed analyst container. The private sidecar token is requested only in browser mode; the Linux desktop shell supplies its managed token.

For troubleshooting, a separate host terminal can still use Compose exec:

~~~bash
podman compose -f labs/ranges/office-network/compose.yaml exec analyst bash
~~~

For Docker:

~~~bash
docker compose -f labs/ranges/office-network/compose.yaml exec analyst bash
~~~

Verify that this is a real tool-equipped Linux container:

~~~bash
id
bash --version
grep --version
awk --version
nmap --version
tshark --version
~~~

For Blue-team Incident, use its manifest:

~~~bash
podman compose -f labs/ranges/blue-team-incident/compose.yaml exec analyst bash
~~~

Evidence is read-only at /lab/evidence/IR-2026-014. Write reports to /tmp/reports. The supplied Nmap script only targets the fixed in-range names web and records; it uses TCP connect scans (-sT) and does not accept arbitrary target input. TShark and tcpdump are included for reading the packaged PCAP with -r. The container has no CAP_NET_RAW or CAP_NET_ADMIN, so it is not a live packet-capture workstation.

The workstation does not mount the Docker/Podman socket or host files, does not use host networking or privileged mode, drops capabilities, runs as UID/GID 65532, uses a read-only root filesystem and bounded tmpfs/resource limits, and joins only the internal lab network. Do not weaken these boundaries to make a command succeed.

## Podman process limits

The tested Podman Compose provider on the original development host did not apply the Compose pids_limit field at container creation. CyberQuest's in-app manager applies the declared PID limit using the local Podman CLI, verifies the live cgroup value, and waits for analyst-to-service connectivity before reporting success. **Use the in-app manager for Podman.**

If the in-app manager cannot verify the limit, stop the lab and inspect the provider rather than assuming the setting took effect. Do not use sudo podman.

## Blue-team Incident

Start it from the same in-app manager. The published dashboard is http://127.0.0.1:8090/. The dashboard reads a fixed JSON event service over its internal-only network; the analyst workstation can query the same dataset. The expected observation is a synthetic failed-sign-in sequence with a later successful sign-in included as context. The supplied README explains the evidence, workflow and uncertainty. This is not a production SIEM or an Active Directory domain.

## Stop and reset

Use the in-app Stop/Reset controls. Manual Docker stop:

~~~bash
docker compose -f labs/ranges/office-network/compose.yaml down --remove-orphans
~~~

Manual rootless Podman stop:

~~~bash
podman compose -f labs/ranges/office-network/compose.yaml down --remove-orphans
~~~

Reset is destructive to disposable container state. Preserve any report you need before resetting; reports written under the analyst container's /tmp do not persist when the container is recreated.

## Prepare images for offline use

The first image build requires network access. While connected, build both ranges:

~~~bash
podman compose -f labs/ranges/office-network/compose.yaml build
podman compose -f labs/ranges/blue-team-incident/compose.yaml build
~~~

With Docker, replace podman compose with docker compose.

Export the six images. Docker example:

~~~bash
docker image save -o cyberquest-real-world-labs.tar \
  cyberquest/office-web:1.0 \
  cyberquest/office-records:1.0 \
  cyberquest/office-analyst:2.0 \
  cyberquest/incident-dashboard:1.0 \
  cyberquest/incident-events:1.0 \
  cyberquest/incident-analyst:2.0
sha256sum cyberquest-real-world-labs.tar > cyberquest-real-world-labs.tar.sha256
~~~

Keep the archive and hash with the same CyberQuest project version and transfer them using trusted media. On the offline machine:

~~~bash
sha256sum --check cyberquest-real-world-labs.tar.sha256
docker image load -i cyberquest-real-world-labs.tar
~~~

For Podman, use podman save and podman load. Do not load images from an unknown source. If you change the Compose manifests or Dockerfile, rebuild and export a matching image archive.

## Isolation and verification boundary

The manifests include internal-only networks, loopback-only published ports, non-root users, capability drops, no-new-privileges, read-only root filesystems, bounded tmpfs and resource/PID limits. These are necessary settings, not proof of runtime isolation. Run `bash scripts/verify-recipient-machine.sh --runtime podman` or `--runtime docker` to run the suite, validate both manifests and build both analyst images. Then start each range through CyberQuest and verify that the in-app terminal accepts keyboard input, returns output, resizes, handles Ctrl+C and cleans up on Stop/Destroy/expiry. Check that each terminal reaches only the selected analyst service. Do not add privileged mode, host networking, host PID, host path mounts, a Docker socket, extra capabilities or public targets.

The analyst workstation is a real container, not a VM. A separate real Windows/Active Directory VM lab is supplied in `labs/windows-ad/`; it requires Ubuntu KVM/libvirt and licensed or evaluation Windows media. It is not managed by the browser or sidecar. See `labs/windows-ad/README.md` and `VIRTUALIZATION_SETUP.md`.

## Analyst workstation toolset

The shared analyst image is pinned to `debian:bookworm-20261218-slim` by its linux/amd64 manifest digest and installs from the Debian snapshot `20261218T000000Z`. Both ranges declare the same linux/amd64 platform. The image writes `/usr/share/cyberquest/build-manifest.txt`, recording the snapshot and exact installed Debian package versions. It includes Bash, Git, GNU core utilities, GNU grep/ripgrep/Awk/sed, findutils, SQLite, jq, iproute2, DNS tools, curl/wget/netcat, Nmap, TShark, tcpdump, YARA, OpenSSL, xxd, file, Python 3, lsof and strace.

Inside the container, run:

~~~bash
python3 /lab-tools/tool-inventory.py --output-dir /tmp/reports/tool-inventory
~~~

This reports the installed tools and any missing required packages. Optional products such as Semgrep, Gitleaks, Trivy, Suricata, Zeek, Burp Suite, OWASP ZAP, AWS/Azure CLIs, Terraform and Checkov are not part of the base image. They require a separate, approved installation and validation.

The full job-oriented exercise sequence is in `labs/professional-workflows/README.md`. The image contains only local synthetic data and has no host filesystem mounts, container socket or permission for live packet capture. Do not make it privileged or attach it to public networks to enable optional tools.
