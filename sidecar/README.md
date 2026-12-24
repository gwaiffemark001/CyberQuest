# CyberQuest local sidecar

The sidecar stores progress in SQLite and exposes authenticated, high-level
local lab APIs. It does not expose a host shell or a Docker/Podman socket.

## Start the local app and sidecar on Linux

In the first terminal, from the project directory:

```bash
python3 -m http.server 8000 --bind 127.0.0.1
```

In a second terminal, from the same directory:

```bash
python3 sidecar/cyberquest_sidecar.py \
  --host 127.0.0.1 \
  --port 8765 \
  --allowed-origin http://127.0.0.1:8000
```

Open `http://127.0.0.1:8000`, select **Labs & practice → Command laboratory**, and follow the Bash section in `LEARNER_HANDBOOK.md` for the optional real Bash mode. Paste the private token from `~/.config/cyberquest/sidecar-token.txt` into the password-style token field. The token stays in page memory; never put it in a URL or share it.

The sidecar creates `~/.local/share/cyberquest/cyberquest.sqlite3` and a
permission-restricted token under `~/.config/cyberquest/`. Both paths are
outside the static website root, so the HTTP server cannot serve the token or
database. Each restart creates a new token and preserves the database.

## Verify the service without printing the token

From a third terminal:

```bash
TOKEN="$(cat ~/.config/cyberquest/sidecar-token.txt)"
curl --fail \
  --header "Authorization: Bearer $TOKEN" \
  --header "Origin: http://127.0.0.1:8000" \
  http://127.0.0.1:8765/api/v1/capabilities
```

For in-app Python, the returned `nativePythonIsolated` value must be `true`. For real Bash, the returned `realPty` value must be `true` and the isolation provider must report Bubblewrap. The interface presents these as separate capabilities.
This requires Linux, Bubblewrap with working unprivileged user/network
namespaces, and a system Python interpreter below `/usr`. Check with:

```bash
python3 --version
bwrap --version
```

If Bubblewrap is missing on Ubuntu/Debian, installing it requires
administrator approval:

```bash
sudo apt install bubblewrap
```

The Python sandbox has no network interface, a private temporary workspace,
resource/output limits, stdin, 1–5 second timeouts, reset, stop, destroy and
30-minute session expiry. The sandbox uses standard-library Python only; it
does not support external packages or operating-system integrations.

The Bash PTY uses a separate disposable Bubblewrap workspace with no network,
no personal host-folder mounts and a read-only system runtime. The browser
bundles xterm.js and its fit addon locally, so the display works offline and
resizes the PTY. Common terminal control sequences are rendered; full-screen
program compatibility is not yet verified on target browsers. See
`LEARNER_HANDBOOK.md` for the beginner walkthrough. Do not weaken
operating-system namespace settings if either sandbox capability check fails.

Stop both servers with `Ctrl+C`. Docker/Podman range orchestration,
Tauri desktop packaging and VM labs still require separately configured and
verified providers.
