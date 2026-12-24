# CyberQuest learner handbook

This is the single first-stop guide for opening CyberQuest, following its learning order, checking your computer, using the optional labs, working offline and solving common setup problems. It is written for a learner who may be new to computers, terminals and cybersecurity.

## 1. First session: extract, open, check

### Extract the application

1. Extract the complete CyberQuest ZIP into a normal folder that you can write to, such as `Documents/CyberQuest`.
2. Do not run it from inside a ZIP preview.
3. Keep the complete folder together. It contains the application, lessons, local Python runtime, terminal display, exercises and offline documentation.

### Start the local website

CyberQuest is a local browser application. It does not need an account, Node.js or administrator access for the browser lessons.

**Windows:** open PowerShell in the extracted folder and run:

```powershell
py launch_cyberquest.py
```

**Linux:**

```bash
python3 launch_cyberquest.py
```

**macOS:**

```bash
python3 launch_cyberquest.py
```

Run the command from the latest extracted `CyberQuest` folder, not from an older copy or the system Trash. You can check the folder in the terminal with `pwd` before starting it.

The launcher prints the exact folder it is serving, then serves the application only on this computer at `http://127.0.0.1:8000/` and opens the browser. Check that printed folder is the latest CyberQuest folder. On Linux it also starts the optional authenticated sidecar on `127.0.0.1:8765`, if the host meets the Python version requirement. Keep the terminal window open. Press `Ctrl+C` there to stop the services.

If the browser does not open, enter `http://127.0.0.1:8000/` yourself. If the Linux sidecar cannot start but you want the browser lessons, run `python3 launch_cyberquest.py --web-only`. Windows also runs in browser-only mode.

The addresses beginning with `127.0.0.1` mean “this computer.” Do not change the server binding to `0.0.0.0` or expose the training services to a public network.

If the launcher says port `8000` is already in use, stop the other local service or use another web port:

```bash
python3 launch_cyberquest.py --web-port 8001
```

On Windows, use `py launch_cyberquest.py --web-port 8001`. The app will print/open the matching local address. This changes only the website port; the optional Linux sidecar keeps its default port unless you set `--sidecar-port` too.

### Check setup and readiness

On the first launch for this CyberQuest local address in a browser, CyberQuest opens its **Setup & readiness** wizard automatically. Follow its five steps in order: start the local app, verify the browser's offline cache, optionally check the Linux sidecar, check optional container ranges, then review the Windows VM and desktop-sidecar limitations. You can skip the wizard and reopen it later from the navigation; that choice is remembered only for this browser and local address.

The offline check looks for the local app shell, app script, stylesheet, Pyodide worker and Pyodide loader in CyberQuest's service-worker cache, and confirms that the active service worker controls this page. It runs only in this browser. If it reports missing files, stay online, reload the local app once and retry. Browser lessons work without Docker, a VM or the optional Linux sidecar.

The wizard reports observations and links to setup instructions; it does not install software, enable services, change system settings or download operating-system media. A detected program is not proof that a lab or sandbox works.

The sidecar check requires the private token printed or saved by the launcher. Its Linux location is:

```text
~/.config/cyberquest/sidecar-token.txt
```

Enter the token in the password-style field at the Linux sidecar step. It is sent only in that authenticated local request, is cleared after the check and is not saved in browser storage. Never put it in a URL, screenshot, source file or public message. Restarting the sidecar creates a new token.

Read each result precisely:

- **Detected/installed** means a tool executable was found. It does not prove a service is running.
- **Reachable** means the sidecar could contact the local provider at the time of the check.
- **Implemented** means the corresponding feature is included in this CyberQuest package.
- **Host probe passed** means the sidecar's capability probe passed at that moment. It is not a guarantee that every lab workflow or target browser works.
- **Not implemented** means installing another program will not create that missing CyberQuest feature.

The sidecar check does not install software, alter system settings, create VMs, validate a container lab's network isolation or build a desktop installer. Start each available range and verify its health separately before use.

## 2. Follow the learning sequence

Open **Study sequence** in the left navigation. CyberQuest unlocks course checkpoints in order. A passed module remains available for review, but a future topic stays locked until the current checkpoint and its prerequisites are complete.

### Stage 1: shared foundations

Complete these 12 checkpoints in order:

1. Computer basics.
2. Computer systems.
3. Linux and command-line basics.
4. Linux administration.
5. Windows administration.
6. Networking basics.
7. Networking and packet-analysis foundations.
8. Security basics.
9. Security principles, risk, scope and ethics.
10. Web foundations.
11. Python foundations.
12. Python files and security exercises.

Each module includes beginner explanations, examples, practice and a checkpoint. Read the lesson before answering. You may mark lessons studied, but the checkpoint is what unlocks the next topic.

### Stage 2: compare and choose a career

After passing the shared foundations, open **Choose a career**. You can preview the eight roles earlier, but choosing a route is locked until the shared checkpoints are complete. Compare the work, typical responsibilities, skills and common challenges; select one route to start.

Changing your chosen career later does not erase passed foundation or specialist checkpoints.

### Stage 3: specialist lessons

The selected career workspace presents its specialist modules in prerequisite order. If a module depends on an additional course, CyberQuest includes that prerequisite in the route instead of leaving the checkpoint permanently locked.

Complete the specialist course checkpoints before moving on to the Expert Track. Career practice plans and portfolio guidance unlock after the selected course route is complete.

### Stage 4: Expert Track

Expert modules unlock one at a time for the selected career after its course route is complete. Each module contains four explanation levels, a practical workflow, evidence requirements, pass criteria and an assessment. Passed modules remain available for review.

### Stage 5: practice and evidence

Use practice that matches the topic you have studied. Browser simulations are available as learning aids; they are not real operating systems or proof of professional competence. Advanced labs should be attempted only after reading their boundaries and confirming the required environment is ready.

The **Study sequence** page links to the labs and setup checks. **Guides & documents** lets you search and read the other supplied Markdown documents without leaving the application.

## 3. Browser lessons and offline operation

The browser edition includes the lessons, glossary, documentation reader, missions, fictional command simulator, simulated network range and locally bundled Python-in-the-browser runtime. The local vulnerable web workshop and course exercises use fictional training data. External learning links require internet access.

To enable offline reading:

1. Start CyberQuest from the local website address, not by double-clicking `index.html`.
2. Wait for the application page to load and the browser service worker to install.
3. Open **Guides & documents** and confirm the learner handbook loads.
4. Later, reopen the same local address. Browser cache and saved progress belong to that browser profile on this computer.

The local service worker does not require an external CDN. A first local visit is still needed to install the offline cache. Clearing all browser site data can remove cached files, local notes or progress; export a progress backup before using the browser's general “clear site data” control.

If the page still shows the old v5.0 interface after an update, keep the launcher running and open `http://127.0.0.1:8000/refresh-cache.html`. Select **Refresh application files**. This removes only CyberQuest's offline cache and service-worker registration; it does not delete progress or notes. The page then reloads the current app and rebuilds its offline cache. Use the exact port printed by the launcher if you chose a different web port. Avoid the browser's general “clear site data” control unless you have exported a progress backup first.

## 4. Command-line practice: simulator first

A **terminal** is the text interface. A **shell** is the program that interprets commands. Bash is one common shell.

Start with **Labs & practice > Command laboratory > Virtual command simulator**. It uses a fictional in-memory filesystem and a safe subset of commands. It is not Bash, does not open your personal files and cannot change your computer. Try `pwd`, `ls`, `cd`, `mkdir`, `touch` and `cat`, then read the challenge explanations.

A **PTY** (pseudo-terminal) is the software connection that lets Bash receive typed input and send its output to the browser. **Bubblewrap** (`bwrap`) is the Linux tool that gives the Bash process a restricted view of the system. The **sidecar** is CyberQuest's small local Python service; it creates and controls the sandbox but does not provide an unrestricted host shell. The real session has no network access, mounts the system runtime read-only and exposes only its disposable `/workspace` as writable.

### Optional genuine Linux Bash

The separate real Bash mode runs a genuine Bash process connected through a PTY (a software terminal connection) inside a Bubblewrap Linux sandbox. It is optional and requires:

- Native Linux and Python 3.10 or newer.
- Bash and Bubblewrap (`bwrap`).
- Working unprivileged Linux user and network namespaces.
- A successful sidecar isolation probe.

Windows native Bash isolation is not included. WSL has not been verified as a supported sandbox provider. macOS does not provide the Bubblewrap sidecar.

On Linux, the normal launcher starts the website and sidecar together. To inspect basic host prerequisites, use:

```bash
python3 --version
bash --version
bwrap --version
```

If Bubblewrap is missing on Ubuntu/Debian, an administrator may install it after reviewing and approving the system change:

```bash
sudo apt update
sudo apt install bubblewrap
```

Do not disable AppArmor, SELinux, namespace restrictions or other host protections if the isolation probe fails. Continue with the browser simulator instead.

Once connected, the real Bash workspace is temporary. Start with `pwd`, `whoami`, `ls -la`, `mkdir`, `cd`, `printf`, `cat` and `wc`. Do not store important work there. Stop or destroy the session when finished; reset and expiry remove its workspace. Never use the lab for malware or attacks against external systems.

| Command | Meaning | What to check |
| --- | --- | --- |
| `pwd` | Print the current directory. | It should identify the isolated `/workspace`, not a personal folder. |
| `whoami` | Print the current sandbox user. | It shows the identity available inside this session. |
| `ls -la` | List files, including hidden entries. | A new workspace should be nearly empty. |
| `mkdir first-lab` | Create a practice directory. | The change is confined to the temporary workspace. |
| `cd first-lab` | Enter that directory. | Run `pwd` again and compare the path. |
| `printf 'Hello from my lab\\n' > notes.txt` | Write one line to a file. | `>` can overwrite a file; check the destination before using it. |
| `cat notes.txt` | Display the text file. | It should show the greeting you wrote. |
| `wc -l notes.txt` | Count the lines in the file. | The result should be `1`. |
| `exit` | End the Bash process. | Use the page controls to destroy the temporary session when finished. |

## 5. Python practice

CyberQuest has three distinct ways to learn Python:

1. **Offline browser Python (Pyodide):** Python runs in a local Web Worker with a virtual practice filesystem. It needs no sidecar or host Python installation. It is not an operating-system security boundary; do not run untrusted code or enter secrets.
2. **Optional native isolated Python:** on supported Linux hosts, the authenticated sidecar runs Python inside Bubblewrap with no network, a temporary workspace and resource limits. Use it only when the host capability probe passes.
3. **Standalone exercise scripts:** six standard-library Python scripts use fictional files. These run on your computer and write reports into `labs/python/lab_output/`.

Read the lesson and attempt the task before opening a solution. The standalone scripts are:

```text
lab01_read_write.py
lab02_csv_summary.py
lab03_json_inventory.py
lab04_auth_triage.py
lab05_ioc_frequency.py
lab06_evidence_hash.py
```

Keep each script beside its sample data. On Linux, open a terminal in `labs/python` and run `python3 lab01_read_write.py`. On Windows, use `py lab01_read_write.py`. Repeat with the other numbered scripts.

The exercise explanations, expected outputs and sample-data details remain in `labs/python/README.md` and `labs/python/EXPLANATIONS.md`.

## 6. Local web security workshop

The Web Security Lab is a genuine local application with intentionally vulnerable and corrected comparisons using synthetic, in-memory records. It demonstrates read-only SQL injection, object-level access checks, reflected HTML handling and debug disclosure. The object-access `actor` value is a teaching stand-in, not real authentication. The reflected preview blocks scripts, forms, navigation and external network resources.

The browser academy does not automatically start this standalone workshop. To run the no-Docker version, open a terminal in `labs/web-security-lab`:

```bash
python3 app.py
```

On Windows, use `py app.py`. Open `http://127.0.0.1:8088/` and stop the process with `Ctrl+C`. It binds to loopback and resets its fictional records when restarted. Do not change the bind address or enter personal or customer data.

## 7. Optional container ranges

The package includes two fixed three-container Docker/Podman Compose ranges. **Office Network** has a vulnerable training web target, private synthetic records service and analyst workstation; **Blue-team Incident** has a dashboard, fixed synthetic identity events and analyst workstation. Each network is internal-only; only the web target (`127.0.0.1:8088`) or dashboard (`127.0.0.1:8090`) is published. The sidecar allows only these packaged ranges and their fixed lifecycle actions.

Running the range requires a local Docker Engine or Podman installation, compatible Compose support, permission to use the engine and sufficient disk/memory. A first build needs the `python:3.12-alpine` base image. CyberQuest does not install Docker/Podman, modify groups or firewall rules, or grant administrative access.

Before setting up an engine, read [`DOCKER_SETUP.md`](./DOCKER_SETUP.md) and the selected range's README. The packaged Python base image is pinned to an x86_64 digest. For offline hosts, build and import the trusted image archive using the corresponding guide. When using Podman, start either range from the in-app **Labs & practice → Local container lab manager** controls: the sidecar applies and verifies process limits, then waits for fixed-service connectivity. Podman Compose 1.0.6 does not apply `pids_limit` by itself. For manual Office Network terminal startup, use the explicit update-and-verify commands in `DOCKER_SETUP.md`. Docker Compose can use the ordinary Office Network commands below:

```bash
docker compose -f labs/ranges/office-network/compose.yaml config
docker compose -f labs/ranges/office-network/compose.yaml up --build -d
docker compose -f labs/ranges/office-network/compose.yaml ps
```

For Blue-team Incident, open [`labs/ranges/blue-team-incident/README.md`](./labs/ranges/blue-team-incident/README.md) for the fictional event workflow, analyst commands, loopback URL and offline image steps. Stop either range with its documented Compose `down` command. Runtime isolation must be checked on the actual engine and host; passing static manifest tests does not prove runtime isolation. Do not expose the container-engine socket to the browser or add host mounts, privileged mode, external networks or arbitrary targets.

## 8. What is not supplied as a working provider

- A Windows/Active Directory VM provider and real domain are not implemented. The lessons and simulated scenarios do not create Windows machines.
- A Linux/amd64 Tauri desktop shell and Debian installer have been built on the development host. Build it from the source checkout with `npm run tauri:build -- --bundles deb`; the package is created at `src-tauri/target/release/bundle/deb/CyberQuest_6.0.0_amd64.deb`. To install that generated package on a compatible Debian/Ubuntu system, run `sudo apt install ./src-tauri/target/release/bundle/deb/CyberQuest_6.0.0_amd64.deb` from the project directory. Apt installs the declared GTK 3 and WebKitGTK 4.1 runtime dependencies.
- The desktop shell contains the offline learning UI, but it does not package or start a managed Python sidecar. Use the browser launcher for isolated Linux Bash/native Python and container-range controls. Windows desktop installers and recipient-computer verification remain outstanding.
- Installing Docker, Podman, QEMU, Rust or a hypervisor by itself will not add those missing CyberQuest features.
- Both packaged Compose ranges were verified with rootless Podman on the development host. Each recipient computer still needs a compatible local engine and its own runtime-isolation verification.
- The packaged container ranges are not Windows/Active Directory VMs; a host capability report is a snapshot, not proof of an end-to-end VM or installer on another computer.

For the exact current implementation and verification status, read [`IMPLEMENTATION_STATUS.md`](./IMPLEMENTATION_STATUS.md). VM/provider constraints are documented in [`VIRTUALIZATION_SETUP.md`](./VIRTUALIZATION_SETUP.md).

## 9. Safety and privacy

- Practise only with the supplied simulations, fictional data and local training targets.
- Test a real system only when you own it or have written authorization and a defined scope.
- Do not use the host terminal for commands you do not understand.
- Do not paste the sidecar token into a URL or share it.
- Do not put personal, customer or real credentials in training data.
- Do not disable host security protections to make an optional sandbox run.
- Export important progress and notes before moving to another browser profile or computer.

Read [`LAB_SECURITY.md`](./LAB_SECURITY.md) for the technical boundaries and required isolation controls.

## 10. Troubleshooting

### The page is blank or does not load

- Start the local launcher from the extracted project folder.
- Use `http://127.0.0.1:8000/`; do not open the HTML directly using a `file://` address.
- Keep the launcher terminal open. Check its error output and the browser console if the page still fails.

### The launcher says a port is already used

Stop the other local service or choose an unused port. For example:

```bash
python3 launch_cyberquest.py --web-port 8001 --sidecar-port 8766
```

Open the exact web address printed by the launcher. If you start the sidecar separately, its allowed origin must match the browser address exactly.

### The sidecar token is rejected or diagnostics cannot connect

- Confirm the Linux sidecar is still running and the address is a loopback URL such as `http://127.0.0.1:8765`.
- Restart the sidecar and use the newly generated token from the private token file.
- Paste the token without extra spaces. It is a password-like secret.
- Confirm that the browser page was opened from the origin allowed by the sidecar.
- Use browser-only lessons if the sidecar is unavailable.

### Bash or native Python isolation is unavailable

- Confirm the host is Linux and run the prerequisite checks in the Bash section.
- Read the in-app setup readiness result. A failed namespace probe means the host cannot safely provide the mode as configured.
- Do not weaken system security. Use the simulator and browser Pyodide runner.

### Offline content is missing

- Reopen the local website while the server is running and wait for the service worker to install.
- Reload the page. If required, reconnect and allow the application to fetch its local cache files again.
- Browser storage may have been cleared; saved progress and notes do not automatically transfer between devices.

### A course checkpoint is locked

This is expected if an earlier checkpoint is incomplete. Return to **Study sequence** and continue with the displayed next topic. Completed topics can be reviewed; future topics unlock in order. Choosing a career requires all shared foundations, and Expert modules require completion of that career's course route.

## 11. Optional developer verification

Learners do not need Node.js or npm to use the browser academy. Developers need Node.js, npm and Python 3. A clean project checkout can restore its exact pinned JavaScript packages with:

```bash
npm ci
npm run check:js
npm run check:python
npm test
```

These checks validate the code and static lab policies available in the checkout. Container, VM, desktop-installer, broad browser and accessibility claims still require tests on the relevant host and target browser. Never describe an untested runtime as working.

## More detailed references

- [`DOCUMENTATION_INDEX.md`](./DOCUMENTATION_INDEX.md) — searchable catalogue of the remaining project guides.
- [`CAREER_PATHS_AND_RESOURCES.md`](./CAREER_PATHS_AND_RESOURCES.md) — career route details and curated external resources.
- [`labs/python/README.md`](./labs/python/README.md) and [`labs/python/EXPLANATIONS.md`](./labs/python/EXPLANATIONS.md) — detailed Python exercises.
- [`labs/web-security-lab/README.md`](./labs/web-security-lab/README.md) — workshop routes and safe launch steps.
- [`labs/ranges/office-network/README.md`](./labs/ranges/office-network/README.md) — container range lifecycle and offline image preparation.
- [`TERMINAL_ARCHITECTURE.md`](./TERMINAL_ARCHITECTURE.md) — simulator, real Bash and Python execution differences.
- [`COPILOT_SETUP_REQUIRED.md`](./COPILOT_SETUP_REQUIRED.md) — development milestones that need additional host capabilities.
