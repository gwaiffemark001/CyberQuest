# Terminal architecture and current limits

## Mode 1: optional browser command simulator

command-lab.js contains a JavaScript command simulator over a fixed in-memory filesystem. It is an optional beginner primer, now visually collapsed beneath the real Bash terminal. It supports only a limited subset of commands and simplified output/file behavior. It does not invoke Bash, a host process, GNU utilities, Nmap, TShark or a PTY. It cannot read personal files, access network targets or run system tools. It is not professional shell practice and must not be represented as a real machine.

## Mode 2: genuine isolated Linux Bash PTY

sidecar/cyberquest_sidecar.py contains TerminalLabManager. It:

- Locates Bash at /usr/bin/bash, Python 3 and Bubblewrap (bwrap).
- Creates a POSIX PTY pair and connects xterm.js to a real interactive Bash child process.
- Launches the child through Bubblewrap with separate user, PID, IPC, UTS and network namespaces and dropped Linux capabilities.
- Mounts /usr and selected runtime libraries read-only; personal host folders, the host container socket and the host network are not exposed.
- Uses a private temporary home, /tmp and writable /workspace for ordinary practice outputs.
- Seeds the synthetic IR-2026-014 case beneath /workspace/evidence/IR-2026-014 and professional scripts beneath /workspace/tools.
- Creates a small synthetic /etc tree containing passwd, group, nsswitch.conf, hosts, hostname, os-release and issue. This makes whoami, id, getent, hostname and os-release inspection coherent without mounting the laptop's actual /etc.
- Mounts evidence and tools as nested read-only paths in the Bash namespace. Reports belong in the writable reports/ folder or /tmp, not inside source evidence.
- Clears the inherited environment and sets a small explicit environment for the learner process.
- Applies CPU, memory, file-size, open-file, process and core-dump limits.
- Maintains bounded output, session lifecycle operations and automatic expiry. Reset, destroy, expiry and sidecar shutdown remove both the temporary workspace and synthetic /etc directory.

The identity cq-sandbox is UID 0 only inside its unprivileged user namespace. It is not the laptop's root account. The sandbox capability probe seeds the same workspace and exercises whoami, id, getent and hostname before the sidecar advertises the Bash PTY as available.

The Bash PTY uses the host's read-only /usr runtime and selected libraries. It is a restricted Linux shell, not a full general-purpose distribution. Nmap, TShark and jq are not guaranteed inside this minimal PTY. Use the analyst workstation container for the complete professional toolset.

## Browser terminal interface

The browser bundles pinned xterm.js and its fit addon locally, so terminal rendering does not depend on a CDN or internet access. xterm.js is the input/display layer; all commands are sent to the authenticated local sidecar and Bubblewrap-isolated Bash PTY. Terminal size changes are validated by the sidecar and forwarded to the PTY. The sidecar caps input, output, workspace use and session duration.

The in-app xterm.js terminal is attached to the isolated Bash PTY, not to a Docker/Podman container. It currently supports one active session, not multiple tabs. Common control sequences and PTY resize are implemented, but full-screen programs such as nano, vim and top have not yet been verified across target browsers and should not be treated as supported. Follow the real Bash setup steps; the browser simulator is optional.

## Separate professional analyst workstation

Both fixed Compose ranges use a shared Debian stable workstation image from labs/analyst-workstation/Dockerfile. It contains real Bash, coreutils, GNU grep, GNU Awk, sed, findutils, jq, procps, iproute2, DNS tools, curl, Nmap, TShark, tcpdump, file, Python 3, lsof, strace and binutils.

The workstation runs as UID/GID 65532, drops all capabilities, uses a read-only root filesystem and bounded tmpfs/resources, has no host mounts or container socket, and joins only the selected internal-only training network. The case evidence is baked into /lab/evidence/IR-2026-014 and made read-only. Analysis scripts are in /lab-tools; write reports under /tmp/reports.

At present, the workstation is entered from a separate host terminal after starting the fixed range:

~~~bash
docker compose -f labs/ranges/office-network/compose.yaml exec analyst bash
~~~

For rootless Podman:

~~~bash
podman compose -f labs/ranges/office-network/compose.yaml exec analyst bash
~~~

Use the Blue-team Incident manifest for that range. The dedicated in-app xterm.js-to-analyst-container PTY is not implemented yet. Do not claim the in-app terminal is already connected to the analyst container.

Nmap's supplied script accepts no arbitrary target input; it checks only the Office Network service aliases web and records and uses TCP connect scans. TShark/tcpdump workflows read the saved PCAP with -r; the container has no CAP_NET_RAW or CAP_NET_ADMIN for live capture.

## Real-world command workflows and evidence

The synthetic IR-2026-014 case contains OpenSSH-style authentication, Nginx combined access, application JSONL, DNS and asset inventory records plus a nine-frame Ethernet PCAP. IP addresses use RFC 5737 documentation ranges; the example domain ends in .test. The PCAP contains DNS/HTTP traffic and does not contain SSH packets. The case metadata supplies 2026 UTC for syslog entries with no year/timezone.

The analysis scripts preserve source evidence and create derived outputs:

- ssh-auth-summary.sh parses failed and accepted OpenSSH authentication events.
- nginx-access-summary.sh extracts status codes from the quoted Nginx request format without assuming unstable AWK field numbers.
- hash-evidence.sh writes or verifies SHA-256 manifests outside the evidence source directory.
- correlate-incident.py normalizes event times, validates source IP addresses and computes sliding-window failure bursts across SSH, HTTP and application records. Correlation is an investigation lead, not proof of compromise or attribution.
- pcap-summary.sh uses TShark to read the saved PCAP.
- nmap-office-inventory.sh checks fixed in-range service aliases only.

See labs/PROFESSIONAL_REAL_WORLD_LABS.md for the command-by-command walkthrough, explanations and reporting rubric.

## Separate Python runner

The same sidecar has a native Python runner that uses a fixed Python interpreter rather than invoking a shell. It is capability-gated by Bubblewrap and has its own timeout and resource limits. It uses the Python standard library only. Separately, a locally bundled Pyodide 0.29.3 worker supports browser-only Python practice offline; that worker uses virtual files and is not an OS-level security boundary.

## Future work

The Compose analyst terminal still needs an allow-listed sidecar PTY integration if it is to be rendered inside the application. That integration must attach only to the fixed analyst service in the two reviewed ranges, preserve resource/session limits and avoid exposing the container-engine socket or arbitrary commands to the browser. A native Windows shell, Windows/Active Directory VM provider, additional multi-machine ranges and clean-recipient desktop validation remain separate tasks. Every provider must have explicit capability checks and negative isolation tests.
