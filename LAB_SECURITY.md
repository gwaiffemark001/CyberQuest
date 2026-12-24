# Laboratory security model

## Current package

The browser terminal uses only a JavaScript in-memory filesystem. The original range displays predefined fictional observations. In addition, v6 includes a local vulnerable web target with synthetic in-memory records and a fixed three-container Compose range. The standalone web server binds to `127.0.0.1`; the Compose manifest publishes only the training web target to loopback and keeps `records` and `analyst` on an internal-only network. Python examples process supplied fictional files and write reports into their own `lab_output` directory.

The optional Linux Python sidecar runner uses Bubblewrap user/PID/network namespaces, an isolated interpreter mode, read-only system runtime files and a per-session writable folder. It disables network access and imposes CPU, address-space, file-size, descriptor, process-count, output, workspace-size and execution-time limits. Tests verify normal output, stdin, exception reporting, timeout, stop, private workspace, reset/expiry cleanup, host-file denial and network denial.
The browser Pyodide runner is a different convenience mode. It is compiled to WebAssembly, runs in a worker that the page can terminate, has a virtual practice filesystem and no JavaScript host globals exposed to Python. It does not provide the OS-level isolation guarantees of Bubblewrap and must not be presented as a sandbox for untrusted code.

The browser itself is not a security boundary against a learner who controls the browser. Only the sidecar can enforce isolation. The runner is not available if its live namespace probe fails; then it refuses execution.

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
