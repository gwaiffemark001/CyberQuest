# Terminal architecture and current limits

## Mode 1: optional browser command simulator

command-lab.js contains a JavaScript command simulator over a fixed in-memory filesystem. It is an optional beginner primer, now visually collapsed beneath the real Bash terminal. It supports only a limited subset of commands and simplified output/file behavior. It does not invoke Bash, a host process, GNU utilities, Nmap, TShark or a PTY. It cannot read personal files, access network targets or run system tools. It is not professional shell practice and must not be represented as a real machine.

## Mode 2: genuine isolated Linux Bash PTY

sidecar/cyberquest_sidecar.py contains TerminalLabManager. It:

- Locates Bash at /usr/bin/bash, Python 3 and Bubblewrap (bwrap).
- Creates a POSIX PTY pair and connects xterm.js to a real interactive Bash child process.
- Launches the child through Bubblewrap with separate user, PID, IPC, UTS and network namespaces and dropped Linux capabilities.
- Mounts /usr and selected runtime libraries read-only; personal host folders, the host's container socket and the host network are not exposed.
- Uses a private temporary home, /tmp and writable /workspace for ordinary practice outputs.
- Seeds the synthetic IR-2026-014 case beneath /workspace/evidence/IR-2026-014 and professional scripts beneath /workspace/tools.
- Creates a small synthetic /etc tree containing passwd, group, nsswitch.conf, hosts, hostname, os-release and issue. Identity and hostname inspection behave coherently without mounting the laptop's actual /etc.
- Mounts evidence and tools as nested read-only paths in the Bash namespace. Reports belong in the writable reports/ folder or /tmp.
- Clears the inherited environment and sets a small explicit environment for the learner process.
- Applies CPU, memory, file-size, open-file, process and core-dump limits.
- Maintains bounded output, session lifecycle operations and automatic expiry. Reset, destroy, expiry and sidecar shutdown remove the temporary workspace and synthetic /etc directory.

The identity cq-sandbox is UID 0 only inside its unprivileged user namespace. It is not the laptop's root account. The sandbox capability probe exercises whoami, id, getent and hostname before advertising this provider.

## Mode 3: in-app analyst-container Bash PTY

The Command Laboratory's **Terminal environment** selector can connect xterm.js to the fixed `analyst` service in either packaged Compose range:

- Office Network analyst workstation.
- Blue-team Incident analyst workstation.

This is separate from the Bubblewrap PTY. The sidecar's AnalystContainerTerminalManager accepts only the two hard-coded lab IDs, resolves the reviewed Compose manifest itself, checks that the fixed analyst service is already running, and runs an interactive Bash through a host PTY using the local Docker/Podman Compose CLI. It accepts no container ID, arbitrary service, manifest path, host command, mount or image from the browser. The API routes are authenticated, origin-checked, rate-limited and session-scoped to the selected range.

The analyst container runs as UID/GID 65532 with capabilities dropped, a read-only root filesystem, a bounded tmpfs at /tmp, fixed CPU/memory/process limits, no host mounts, no engine socket and an internal-only training network. The shell can reach the intentionally supplied services in its selected range but not the public internet. The browser does not receive the container-engine socket. Docker/Podman must be local; remote engine contexts/endpoints are rejected.

Start the selected range first from **Labs & practice → Local container lab manager**. Then open **Labs & practice → Command laboratory**, choose the matching analyst workstation in **Terminal environment**, enter the private sidecar token when running in a browser, and choose **Connect & create session**. The Linux desktop runtime supplies its managed local sidecar token. Commands are normal Bash commands inside the selected analyst container.

Stop or Destroy closes the shell session. Reset restarts the shell but does not clear files that the analyst container wrote under /tmp. Use the range manager's **Reset** action to recreate the disposable range and remove its temporary container filesystem. Sessions expire automatically after 30 minutes and are destroyed on sidecar shutdown.

This provider is implemented in source and has policy tests, but it still requires live acceptance on supported Docker and rootless Podman hosts. Verify that keyboard input, output polling, Ctrl+C, resize, Stop, Reset, Destroy, expiry and cleanup all work on the target browser/engine before describing it as runtime verified. If the analyst container terminal is unavailable, the original host-terminal Compose exec path remains a manual fallback.

## Browser terminal interface

The browser bundles xterm.js and its fit addon locally; terminal rendering does not depend on a CDN. xterm.js is the input/display layer. All commands go to the authenticated local sidecar and one of the two explicitly selected providers. Terminal size, input size, output history, request frequency and session duration are bounded. The in-app terminal supports one active session, not multiple tabs. Full-screen programs such as nano, vim and top still require manual testing across target browsers and are not promised as supported.

## Separate Python runner

The same sidecar has a native Python runner using a fixed interpreter rather than invoking a shell. It is capability-gated by Bubblewrap and has timeout/resource limits. It uses standard-library Python only. Separately, locally bundled Pyodide 0.29.3 supports browser-only Python practice offline; it uses virtual files and is not an OS-level security boundary.

## Windows / Active Directory

The Windows AD range under labs/windows-ad/ is a real VM lab using libvirt/QEMU on an Ubuntu Linux host, not a container or browser simulator. It includes a no-forwarding private network definition, fixed DC/client VM creation helper and PowerShell provisioning/audit scripts. It requires the learner's licensed Windows Server and Windows client ISOs and a working KVM/libvirt host. VM creation and domain setup are manual; there is no authenticated VM API or in-app VM manager, and the sidecar capability response correctly reports virtualMachines=false.

## Real-world command workflows and evidence

The synthetic IR-2026-014 case contains OpenSSH-style authentication, Nginx combined access, application JSONL, DNS and asset inventory records plus a nine-frame Ethernet PCAP. IP addresses use RFC 5737 documentation ranges; the sample domain ends in .test. The PCAP contains DNS/HTTP traffic and does not contain SSH packets. The analysis scripts preserve source evidence and create derived outputs. Correlation is an investigation lead, not proof of compromise or attribution.

See labs/PROFESSIONAL_REAL_WORLD_LABS.md and labs/windows-ad/EXERCISES.md for the command-by-command workflows and reporting criteria.
