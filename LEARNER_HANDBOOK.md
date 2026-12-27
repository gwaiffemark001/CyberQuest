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

On the first launch for this CyberQuest local address in a browser, CyberQuest opens its **Setup & readiness** wizard automatically. Follow its five steps in order: start the local app, verify the browser's offline cache, optionally check the Linux sidecar, check optional container ranges, then review the Windows VM prerequisites and desktop-sidecar limitations. You can skip the wizard and reopen it later from the navigation; that choice is remembered only for this browser and local address.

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

The sidecar check does not install software, alter system settings or create VMs. It reports whether the host can use the optional local runtime; each range and VM lab must still be tested separately. Start each available range and verify its health separately before use.

## 2. Follow the learning sequence

Open **Start here · Study plan** in the left navigation. It shows the complete foundation syllabus in chronological order. Follow the route from top to bottom: Path → Module → Lesson → Topic practice → Checkpoint → Lab readiness. A path is the complete foundation or career route; a module is one subject; lessons are the short numbered sections inside it. Each foundation row shows its subject, stage, lesson count, expected study time and why it matters. Passed topics remain available for review, the next available topic is marked NEXT, and later topics remain visible but locked until the current checkpoint and prerequisites are complete.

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

Each module contains short, numbered lessons. Work through them in order:

1. Read the explanation and open any definitions you do not understand.
2. Follow the worked example. Read the option explanations under recognised command examples; do not treat a flag as decoration.
3. Attempt the lesson exercise or explain the steps in your own words.
4. Use the **Ready to continue** checklist. You should be able to explain the idea, follow the example and attempt the exercise.
5. Click **I understand this lesson — mark it complete**. Only then does the next lesson unlock. You can revisit any completed lesson, but you cannot skip forward over an unfinished one.
6. After the final lesson, the module practice appears. Complete it, check the result and click **I have completed this topic's practice**.
7. The module checkpoint then unlocks. Pass it to open the next module in the path.

The outline shows which lesson is complete, current, next or locked. The Previous/Next controls keep the reading sequence clear. If a lesson is not clear, revisit it before marking it complete; there is no penalty for taking more time.

**Practise while learning Linux:** open **Linux Command Gym** from the Practice group in the sidebar or from the card directly beneath the foundation syllabus. It has 122 short, progressive command-recall exercises, similar in spirit to a command-memory challenge site: read one task, write the command yourself, inspect the result, then reveal hints or the solution only when needed. Whenever a task's command contains options such as `-i`, `-n`, `-d` or `-f`, the Gym shows what each option means and what value follows it. Combined options are explained individually, and similar-looking options are not treated as interchangeable (for example, Nmap `-Pn` and `-n` do different jobs). The same option-reference panel is used for recognised command snippets in lesson prose, worked examples and real Bash workflows. The browser drills do not require Linux or a sidecar. They are a constrained simulator, not a real shell. When ready, move down to the optional real Bash terminal on the same page.

### Stage 2: compare and choose a career

After passing the shared foundations, open **Choose a career**. You can preview the eight roles earlier, but choosing a route is locked until the shared checkpoints are complete. Compare the work, typical responsibilities, skills and common challenges; select one route to start.

Changing your chosen career later does not erase passed foundation or specialist checkpoints.

### Stage 3: specialist lessons

The selected career workspace presents its specialist modules in prerequisite order. If a module depends on an additional course, CyberQuest includes that prerequisite in the route instead of leaving the checkpoint permanently locked.

Complete the specialist course checkpoints before moving on to the Expert Track. Career practice plans and portfolio guidance unlock after the selected course route is complete.

### Stage 4: Expert Track

Expert modules unlock one at a time for the selected career after its course route is complete. Each module contains four explanation levels, a practical workflow, evidence requirements, pass criteria and an assessment. Passed modules remain available for review.

### Stage 5: guided labs and evidence

Use the guided labs after studying their related topics. A lab-readiness panel appears on relevant modules only after you pass the module checkpoint. It states what you should already know, whether the lab is browser-simulated or requires a local runtime, and what setup is needed. Read the scope and environment requirements before opening it. Start with fictional browser-based exercises, then use isolated ranges and analyst tools when their prerequisites are met. Follow the written scope and reset instructions. Browser simulators are learning aids, not real operating systems or proof of professional competence.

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

## 4. Real command-line practice: genuine Bash first

A terminal is the input/output interface. A shell is the program that interprets commands. Bash is a real shell. GNU grep, GNU Awk, findutils, coreutils and Nmap are separate programs that Bash launches. They are not CyberQuest-defined words.

### Start the genuine isolated Bash PTY

Open **Labs & practice → Command laboratory**. The first terminal is the real Bash PTY, not the browser simulator. On a supported Linux host, CyberQuest's local sidecar starts the Bash process inside Bubblewrap. This gives you normal Bash parsing, pipelines, quoting, redirection, shell expansion and real Linux executables while keeping the host's personal files and network outside the session.

The session includes:
- a disposable /workspace directory;
- the professional synthetic evidence under evidence/IR-2026-014;
- the supplied analysis scripts under tools/;
- a synthetic minimal /etc/passwd, /etc/group, /etc/hosts, /etc/hostname and /etc/os-release so identity and host-inspection commands behave coherently without exposing the laptop's real /etc;
- no host home directory, no host container socket and no network interface.

The account name is cq-sandbox. Its UID is mapped inside the unprivileged user namespace; it is not your laptop's administrator account. Files in /workspace are disposable. Reset, destroy, timeout or sidecar shutdown removes the workspace.

Run these actual commands first:

~~~bash
pwd
whoami
id
getent passwd cq-sandbox
hostname
uname -a
ls -la
find . -maxdepth 3 -type f -printf '%M %u:%g %s %p\n' | sort
file evidence/IR-2026-014/logs/auth.log
~~~

Do not begin by memorizing simulator answers. Read the output and understand what each command is reporting.

### Investigate the supplied evidence in real Bash

The case files are fictional, but the formats and commands are genuine. Begin by inventorying and hashing them:

~~~bash
CASE=evidence/IR-2026-014
OUT=reports/IR-2026-014
mkdir -p "$OUT"
find "$CASE" -type f -printf '%P\t%s bytes\n' | LC_ALL=C sort | tee "$OUT/file-inventory.tsv"
file "$CASE"/logs/* "$CASE"/network/IR-2026-014.pcap
bash tools/hash-evidence.sh create "$CASE" "$OUT/SHA256SUMS"
~~~

Summarize OpenSSH authentication events:

~~~bash
grep -nE 'sshd\[[0-9]+\]: (Failed password|Accepted (password|publickey))' "$CASE/logs/auth.log"
bash tools/ssh-auth-summary.sh "$CASE/logs/auth.log" "$OUT"
~~~

Summarize Nginx access records:

~~~bash
grep -nE '"(GET|POST|HEAD) ' "$CASE/logs/nginx_access.log" | head -n 20
awk '{
  source=$1
  time_end=index($0, "] \"")
  if (!time_end) next
  request=substr($0, time_end + 3)
  request_end=index(request, "\" ")
  if (!request_end) next
  request_line=substr(request, 1, request_end - 1)
  split(request_line, fields, " ")
  response=substr(request, request_end + 2)
  split(response, status_fields, " ")
  if (status_fields[1] == "401" || status_fields[1] == "403")
    print source, fields[1], fields[2], status_fields[1]
}' "$CASE/logs/nginx_access.log"
bash tools/nginx-access-summary.sh "$CASE/logs/nginx_access.log" "$OUT"
~~~

Correlate SSH, HTTP and application telemetry:

~~~bash
python3 tools/correlate-incident.py --evidence "$CASE" --year 2026 --window-minutes 10 --output-dir "$OUT/correlation"
~~~

The case syslog entries omit year and timezone; its README explicitly defines them as 2026 UTC. Never silently infer missing time metadata in a real investigation.

The minimal Bubblewrap Bash environment uses the host's read-only /usr runtime. Nmap, TShark and other optional packages are not guaranteed to be installed there. Do not treat a missing binary as a reason to disable isolation.

### Use the real analyst workstation for Nmap and TShark

For the full toolset, start **Office Network** or **Blue-team Incident** in **Labs & practice → Local container lab manager**. Each includes a non-root Debian analyst container with Bash, GNU core utilities, GNU grep/Awk/sed, findutils, jq, iproute2, DNS tools, curl, Nmap, TShark, tcpdump, file, Python 3, lsof, strace, Git, ripgrep, SQLite and YARA.

Open **Labs & practice → Command laboratory**. In **Terminal environment**, choose **Office Network analyst workstation** or **Blue-team Incident analyst workstation**, then press **Connect & create session**. Enter the private sidecar launch token if the browser asks for it. The in-app xterm.js display is connected to Bash inside that fixed analyst container; it does not start a shell on your host computer.

The command-line fallback is available for diagnostics. Docker Engine:

~~~bash
docker compose -f labs/ranges/office-network/compose.yaml exec analyst bash
~~~

Rootless Podman:

~~~bash
podman compose -f labs/ranges/office-network/compose.yaml exec analyst bash
~~~

Inside that shell, the case is at /lab/evidence/IR-2026-014 and scripts are at /lab-tools. Reports should go under /tmp/reports. Example:

~~~bash
CASE=/lab/evidence/IR-2026-014
OUT=/tmp/reports/IR-2026-014
mkdir -p "$OUT"
bash /lab-tools/hash-evidence.sh create "$CASE" "$OUT/SHA256SUMS"
bash /lab-tools/ssh-auth-summary.sh "$CASE/logs/auth.log" "$OUT"
bash /lab-tools/nginx-access-summary.sh "$CASE/logs/nginx_access.log" "$OUT"
python3 /lab-tools/correlate-incident.py --evidence "$CASE" --year 2026 --window-minutes 10 --output-dir "$OUT/correlation"
bash /lab-tools/pcap-summary.sh "$CASE/network/IR-2026-014.pcap" "$OUT"
bash /lab-tools/nmap-office-inventory.sh "$OUT/port-scan"
~~~

The Nmap script checks only the fixed Compose aliases web and records, on the internal-only Office Network. It uses TCP connect scanning (-sT), not raw-packet SYN scanning. The TShark script reads the saved PCAP with -r; the container is not given live packet-capture capabilities. Do not change the targets or attach an external network.

For the complete step-by-step case, algorithm explanation, expected observations and reporting rubric, open **Guides & documents → Professional real-world labs** or read labs/PROFESSIONAL_REAL_WORLD_LABS.md.

### Optional browser command simulator

At the bottom of the Command laboratory, the collapsed beginner simulator is only a small JavaScript in-memory filesystem. It is useful for a first look at directory and file concepts, but it is not Bash, does not execute GNU/Linux utilities and cannot prove command competence. Use the genuine Bash PTY or analyst workstation for practical command work. When the simulator says that a command is unsupported, that limitation belongs to the simulator, not to Linux.

### Host requirements and safety

The genuine Bash PTY requires native Linux, Python 3.10+, Bash, Bubblewrap and working unprivileged user/network namespaces. The analyst container requires Docker or Podman with Compose. Windows browser mode does not provide native Bash isolation; WSL has not been verified for this Bubblewrap setup.

Do not disable AppArmor, SELinux, namespace restrictions or firewall protections to make a lab start. Do not bind the project services to 0.0.0.0. Do not use the labs against hosts outside the explicitly packaged range.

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

The Web Security Lab is a genuine local application with intentionally vulnerable and corrected comparisons using synthetic, in-memory records. It demonstrates read-only SQL injection, object-level access checks, reflected HTML handling and debug disclosure. The vulnerable profile route omits object-level authorization. The corrected route now requires a server-issued, expiring session cookie and ignores any actor supplied in the URL. The local training login has disclosed demo credentials and is not a production identity provider. The reflected preview blocks scripts, forms, navigation and external network resources.

The browser academy does not automatically start this standalone workshop. To run the no-Docker version, open a terminal in `labs/web-security-lab`:

```bash
python3 app.py
```

On Windows, use `py app.py`. Open `http://127.0.0.1:8088/` and stop the process with `Ctrl+C`. It binds to loopback and resets its fictional records and sessions when restarted. For the protected profile exercise, log in at `/training/login`: `student / student-training-only` receives 403 for the admin-owned sample profile, while `admin / admin-training-only` can access it. These intentionally disclosed accounts are for local training only. Do not change the bind address or enter personal or customer data.

## 7. Optional container ranges and real analyst workstation

The package includes two fixed three-container Docker/Podman Compose ranges. **Office Network** has a vulnerable training web target, private synthetic records service and the professional analyst workstation; **Blue-team Incident** has a dashboard, fixed synthetic identity events and the same real workstation image. Each network is internal-only; only the web target (127.0.0.1:8088) or dashboard (127.0.0.1:8090) is published. The sidecar allows only these packaged ranges and fixed lifecycle actions.

The analyst workstation is a Debian-based Linux environment, not a JavaScript command emulator. It includes genuine Bash and GNU tools plus Nmap and TShark. It runs as UID/GID 65532, with no added capabilities, a read-only container root filesystem, bounded tmpfs and resource limits. No host filesystem mounts or Docker socket are present. The saved case evidence is baked into the image as read-only data; write reports under /tmp.

Start the selected range from CyberQuest's **Labs & practice → Local container lab manager** controls. For Podman, use the in-app controls so the sidecar applies and verifies the process limits before reporting success. A plain Podman Compose command on providers where pids_limit is ignored is not sufficient.

To open the genuine workstation shell from a host terminal at the project root:

~~~bash
docker compose -f labs/ranges/office-network/compose.yaml exec analyst bash
~~~

For rootless Podman:

~~~bash
podman compose -f labs/ranges/office-network/compose.yaml exec analyst bash
~~~

For the Blue-team Incident fallback, replace the manifest path with `labs/ranges/blue-team-incident/compose.yaml`. Do not run Docker/Podman commands inside the analyst container; the local engine is managed by the host/sidecar, not exposed to the learner.

The in-app terminal is limited to one active session. **Stop** or **Destroy** closes the shell. Terminal **Reset** starts a fresh shell but does not erase files written to the container tmpfs. Use the range manager **Reset** action to recreate the disposable range and clear that temporary filesystem. Sessions expire after 30 minutes and are removed on sidecar shutdown.

The first image build needs network access to retrieve the Debian base image and package repositories. For fully offline operation, build the images while connected, export them with Docker/Podman image-save, transfer the trusted archive, verify its SHA-256 digest and load it on the offline computer. Read DOCKER_SETUP.md and labs/analyst-workstation/README.md for the exact image names and steps.

Runtime isolation must be checked on the actual engine and host; passing static manifest tests does not prove runtime isolation. Do not expose the container-engine socket to the browser or add host mounts, privileged mode, external networks or arbitrary targets.

## 8. What is not supplied as a working provider

- A real Windows/Active Directory VM lab is included under `labs/windows-ad/`. It is a manual Ubuntu/libvirt workflow, not an in-app VM provider: the learner supplies licensed/evaluation Windows Server and Windows 11 Pro/Enterprise/Education media, creates the private network and VMs with the helper script, then runs the PowerShell provisioning and audit scripts. The browser and sidecar do not create or manage these VMs.
- A Linux/amd64 Tauri desktop shell and Debian installer have been rebuilt from the current source on the development host. The package is created at `src-tauri/target/release/bundle/deb/CyberQuest_6.0.0_amd64.deb`. To install that generated package on a compatible Debian/Ubuntu system, run `sudo apt install ./src-tauri/target/release/bundle/deb/CyberQuest_6.0.0_amd64.deb` from the project directory. Apt installs the declared GTK 3 and WebKitGTK 4.1 runtime dependencies.
- The current bundle's resources and extracted-root launch are checked on the development host, and its managed sidecar starts and shuts down with the desktop process. This is not a clean-recipient installation or a claim that the actual desktop WebView completed the full authenticated analyst-terminal workflow. The Windows MSI workflow has not been validated and does not provide a Windows-native Bash, container or VM provider.
- Installing Docker, Podman, QEMU, Rust or a hypervisor by itself will not add those missing CyberQuest features.
- Previous range builds were tested on a development host, but the newly pinned shared analyst image and in-app terminal integration still require a fresh run. Every recipient computer needs its own local engine and live runtime-isolation verification.
- The Windows/AD lab is separate from the Compose ranges. It requires a working KVM/libvirt host and real Windows guest installation media. A capability report is not proof that VMs have been provisioned or joined to a domain.

For the exact current implementation and verification status, read [`IMPLEMENTATION_STATUS.md`](./IMPLEMENTATION_STATUS.md). The real Windows/AD VM setup is documented in [`labs/windows-ad/README.md`](./labs/windows-ad/README.md) and [`VIRTUALIZATION_SETUP.md`](./VIRTUALIZATION_SETUP.md).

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


## Professional tool practice and portfolio evidence

Use [PROFESSIONAL_TOOLKIT.md](./PROFESSIONAL_TOOLKIT.md) to see which tools are actually bundled in the Debian analyst workstation and which require separate installation. Run the local tool inventory before beginning a case. Follow [labs/professional-workflows/README.md](./labs/professional-workflows/README.md) for SOC, DFIR, vulnerability, network and web-security workflows. Save evidence, exact commands, tool versions, findings, remediation and retest output under the lab report directory.

For job preparation, build work samples with [PROFESSIONAL_PORTFOLIO_GUIDE.md](./PROFESSIONAL_PORTFOLIO_GUIDE.md). Be honest about synthetic lab work and clearly distinguish it from production experience. A finished portfolio artifact should show authorization/scope, repeatable method, source evidence, limitations, business impact, remediation and verification.
