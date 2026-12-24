# Terminal architecture and current limits

## Mode 1: browser command simulator

`command-lab.js` implements a small command interpreter over a fixed in-memory file and directory set. It supports a safe subset of commands, simple pipelines and output redirection. Challenge state is saved in browser storage. It does not invoke Bash, PowerShell, a host process or a PTY. It cannot read personal files, access network targets, execute arbitrary code or run system tools. It is intentionally the first learning environment.

## Mode 2: real isolated Linux Bash

`sidecar/cyberquest_sidecar.py` contains `TerminalLabManager`. It:

- Locates Bash at `/usr/bin/bash`, Python 3 and Bubblewrap (`bwrap`).
- Creates a POSIX PTY pair and starts a terminal bridge connected to a Bash child process.
- Launches the child through Bubblewrap with separate user, PID, IPC, UTS and network namespaces and dropped Linux capabilities.
- Mounts `/usr` read-only, uses a private temporary home and `/tmp`, and exposes only the generated per-session directory as writable `/workspace`.
- Clears the inherited environment and sets a small, explicit environment for the learner process.
- Applies CPU, memory, file-size, open-file, process and core-dump limits.
- Maintains bounded output, session lifecycle operations and automatic expiry. Reset, destroy, expiry and sidecar shutdown remove the temporary workspace.

The namespace capability probe must pass before a Bash session is created. The sidecar listens only on a loopback address and requires a per-launch bearer token. See `LEARNER_HANDBOOK.md` for setup steps and beginner explanations.

## Browser terminal interface

The browser bundles pinned xterm.js and its fit addon locally, so terminal rendering does not depend on a CDN or internet access. xterm.js is only the input/display layer: all commands are sent to the authenticated sidecar and the Bubblewrap-isolated Bash PTY. Terminal size changes are validated by the sidecar and forwarded to the PTY. The sidecar caps input, output, workspace use and session duration.

The terminal UI currently supports one active session, not multiple tabs. Common control sequences and PTY resize are implemented, but full-screen programs such as `nano`, `vim` and `top` have not yet been verified across target browsers and should not be treated as supported. Use the simulator first and follow the beginner setup guide.

## Real-world command workflows

The real Bash session is seeded with synthetic `logs/auth.log`, `logs/web_access.log`, `data/users.csv`, `data/indicators.txt` and a reports directory. It teaches normal Bash workflows rather than simulated command names:

- inventory a directory with `pwd`, `ls -la`, `find` and `file`;
- triage authentication events with `grep -nE` and `awk`;
- summarize repeated records with `sort | uniq -c`;
- inspect web status codes and source addresses;
- establish source hashes with `sha256sum`;
- write derived reports under a separate directory;
- verify the integrity of a derived report package.

The browser virtual command simulator remains available for beginners. It is not used as the authority for Bash syntax and must not be described as real shell practice. The real session uses the same command names, pipes, redirection, permissions and process model as the installed Bash implementation. Bubblewrap still hides personal host files and denies network access; the sandbox is for learning command behaviour, not for executing arbitrary host operations or attacking external targets.

## What this sandbox is not

It is not a full virtual machine, not Docker, and not an unrestricted host shell. It has no network access and does not mount user files. The writable workspace is temporary. The system runtime is read-only. It is intended for harmless command-line education, not malware execution or testing attacks against other systems. Bubblewrap isolation is Linux-specific and depends on host kernel and namespace policy. Never weaken host protections to force it to start.

## Separate Python runner

The same sidecar has a native Python runner that uses a fixed Python interpreter rather than invoking a shell. It is capability-gated by Bubblewrap and has its own timeout and resource limits. It uses the Python standard library only. Separately, a locally bundled Pyodide 0.29.3 worker supports browser-only Python practice offline; that worker uses virtual files and is not an OS-level security boundary.

## Future work

A future Tauri desktop shell and Docker/Podman or VM provider integrations remain separate work. Do not expose a container-engine socket or an arbitrary host-shell endpoint to the browser. Every provider must have an explicit capability check and negative isolation tests.
