# CyberQuest Professional Academy — Learner Handbook

This handbook explains the new learner journey from the first launch to the two career paths. It assumes that you are starting with limited computer and cybersecurity experience.

## 1. First launch

Extract the complete repository/download into a normal folder. Do not run CyberQuest from a ZIP preview. Keep the project folders together because lessons and labs refer to files inside them.

**Kali Linux / Ubuntu**
\`\`\`bash
cd ~/Projects/CyberQuest
python3 launch_cyberquest.py
\`\`\`

**Windows PowerShell**
\`\`\`powershell
cd "$HOME\Projects\CyberQuest"
py launch_cyberquest.py --web-only
\`\`\`

CyberQuest is served locally at:

\`\`\`text
http://127.0.0.1:8000/
\`\`\`

The address 127.0.0.1 means this computer. If the browser does not open, enter the address yourself. Keep the launcher terminal open while using the local application. Press Ctrl+C in the launcher terminal to stop it.

On Linux, the launcher can start the optional local sidecar as well. The browser lessons work without the sidecar. Sidecar/range capability depends on the host's configured container engine and lab setup; follow the individual lab guide and verify its status before using a range.

## 2. The replacement learning journey

The application no longer starts with the old eight-career chooser. The new academy has a single shared foundation followed by two specialist job-role paths:

- Core Operator Skills
- Penetration Tester
- SOC Analyst
- Purple-Team Integration, after both careers

Do not skip ahead just because a later module is visible. Locked means that an earlier prerequisite still needs to be completed.

### Core Operator Skills — eight modules

Complete these in the displayed order:

1. **Security foundations, scope and professional practice.** Security objectives, risk, authorization, rules of engagement and evidence handling.
2. **Linux fundamentals and the Bash command line.** Terminal versus shell, paths, files, ownership, permissions, processes, services and logs.
3. **Linux administration, SSH and hardening.** APT/package provenance, accounts, SSH host keys, remote access, services and privilege boundaries.
4. **Windows, PowerShell and Active Directory foundations.** Windows identities, processes, services, Event Logs, DNS, LDAP, Kerberos and Group Policy.
5. **Networking fundamentals and packet flow.** Ethernet, IP/CIDR, routes, TCP/UDP, DNS, HTTP, TLS, ports and packet visibility.
6. **Web applications, HTTP requests and APIs.** Request anatomy, server architecture, sessions, authentication and object-level authorization.
7. **Python programming for security work.** Language fundamentals, files, structured logs, hashes, HTTP and packet analysis.
8. **Bash scripting and command-line automation.** Quoting, variables, exit status, pipelines, text processing and evidence manifests.

### Penetration Tester — 15 modules

The ordered specialist journey covers:

1. Methodology and rules of engagement.
2. Assessment workstation and isolated lab setup.
3. Network enumeration with Nmap.
4. SSH, DNS, SMB, HTTP and database service enumeration.
5. Web proxy workflows with Burp Suite Community and OWASP ZAP.
6. Web reconnaissance and content discovery with ffuf.
7. Network traffic analysis.
8. Authentication, sessions and broken access control.
9. SQL injection and scoped SQLMap use.
10. XSS, command injection, uploads, SSRF and API vulnerabilities.
11. Password security and offline auditing with learner-generated hashes.
12. Linux privilege assessment and hardening.
13. Active Directory assessment in the private CyberQuest domain.
14. Wireless security assessment of equipment/networks you own.
15. Professional findings, client reporting and retesting.

### SOC Analyst — 11 modules

The ordered defensive path covers:

1. SOC operations, alert triage and incident handling.
2. Linux logs, journald, auditd and privilege monitoring.
3. Windows Event Logs, PowerShell logging and Sysmon.
4. SIEM fundamentals and investigations with Wazuh, Elastic and Splunk.
5. Network traffic analysis with Wireshark, TShark and Zeek.
6. Intrusion detection with Suricata and Snort.
7. Threat hunting and MITRE ATT&CK.
8. Detection engineering with Sigma and YARA.
9. Malware triage, digital forensics and evidence integrity.
10. Vulnerability and patch management.
11. Incident response, recovery and purple-team validation.

### Purple-Team Integration

After completing both specialist paths, perform one approved, low-impact lab action, collect the real supporting telemetry, compare expected and observed events, improve a control, test a benign case, repeat the original action and write a joint report. The capstone is not unlocked until both career paths are complete.

## 3. How to complete a lesson

Every module contains focused lessons. Follow this routine:

1. Read **The Concept** first. Make sure you understand the terms before trying to memorise a command.
2. Open **Go deeper** for the technical explanation. This adds the details needed to understand professional use.
3. Follow the numbered workflow.
4. Read the command's **Execution environment**. It tells you exactly where the command belongs.
5. Copy the command or type it yourself in that environment. Read the explanation of every option/flag and compare the result with **Expected result / what to look for**.
6. Complete **Now do this yourself**. Do not use the knowledge check as a replacement for practice.
7. Answer the Knowledge Check. A wrong answer can be changed after reviewing the explanation.
8. Select **I ran or carefully reviewed this command** and mark the lesson complete. The next lesson then unlocks.

A lesson's command acknowledgement is a study record, not remote proof that a command ran. You are responsible for executing it in the named environment and understanding the output.

## 4. Module checkpoints and your portfolio

After all lessons in a module are complete, the module checkpoint appears. Answer it correctly, then save a short evidence note of at least 20 characters. Describe the command/tool or lab you used, what you observed and what you learned. The note is stored locally in this browser and can be reviewed in **Progress & portfolio**.

A module passes only when all lessons are complete, the module question is correct and the practical evidence note is saved. The next module unlocks after that checkpoint. You can review completed lessons and modules later.

## 5. Command execution: understand the machine first

CyberQuest labels the environment for every command:

- **Kali native terminal:** command executes on your installed Kali system as the current user.
- **Disposable Linux target VM:** command executes inside the target guest, not on the Kali host.
- **Windows lab VM PowerShell:** command executes inside the designated Windows guest.
- **Local Web Security Lab:** command interacts with the local service on 127.0.0.1:8088.
- **Private CyberQuest AD VM:** command addresses the domain controller only if you created it on the documented isolated network.

Do not assume a command is safe just because it appears in a lesson. Read the stated boundary. Never run a command with a guessed target address or against an employer, school, neighbour or public service.

### Make a safe practice folder

On Kali/Linux:

\`\`\`bash
mkdir -p ~/cyberquest-practice
cd ~/cyberquest-practice
pwd
\`\`\`

Expected output from pwd should end in:

\`\`\`text
/cyberquest-practice
\`\`\`

The complete path will include your own home-directory name. Keep beginner file, grep and permission exercises in this folder.

### SSH learning rule

SSH is introduced after you understand Linux accounts, paths and permissions. The SSH examples use a dedicated key and a private VM. Verify the guest IP from the hypervisor and verify the server's host-key fingerprint through a trusted channel. Do not accept an unexpected new fingerprint without investigating. Never share your private key.

## 6. Real labs and virtual machines

Open **Labs & real machines** in the academy. Each entry links to a detailed project guide. Read the relevant guide before starting a service or VM.

- The local web lab is an executable Python application with SQLite and synthetic records. It binds to loopback.
- The Office Network and Blue-team Incident ranges are isolated Compose projects with fixed topology. Use only the project instructions and designated container engine.
- The Windows AD lab is a real Windows Server and Windows client setup using learner-provided licensed/evaluation media and a private libvirt network. It requires suitable host resources and a separate Ubuntu/KVM setup.
- Professional evidence files are prepared training artifacts; their fictional records must not be represented as real incident victims.

Kali is used for native security tooling. Ubuntu is used by the Windows AD libvirt guide. You do not need to move the entire CyberQuest project from Kali to Ubuntu for the browser lessons.

## 7. Offline use and troubleshooting

The app includes a service worker that caches local academy files. First load requires the repository server to be running. Open the app once while online so the browser can cache the academy and local resources. Then test offline use by disconnecting and reloading.

If updates do not appear after pulling a new version, close all CyberQuest tabs, start the newly updated folder, reload the page and, if necessary, clear only the site data for 127.0.0.1:8000.

Your browser progress is stored separately from the Git repository. Use **Progress & portfolio → Export progress JSON** to make a backup. Resetting the academy deletes the new Professional Academy progress record in this browser.

## 8. Study routine

For each module, reserve time to read and experiment. Keep a notebook containing terms, commands, options, expected results, actual results, errors and questions. When a command fails, record the exact error and check current directory, account, environment, package version and target boundary before trying again. Do not blindly add sudo to make a command work.

Professional competence is demonstrated by explaining what happened, supporting it with evidence, understanding limitations and communicating a safe next action—not by memorising tool names.


## 6A. Connect the genuine Bash terminal (Linux)

The new Labs page has an optional **genuine Bash terminal**. This is different from a browser command simulator: it connects to the CyberQuest Linux sidecar, which creates a real interactive pseudo-terminal.

1. On Linux, close any CyberQuest process started with `--web-only`.
2. From the repository root, start the regular launcher:

   ```bash
   python3 launch_cyberquest.py
   ```

3. Keep the launcher running. It starts the web page and, on supported Linux hosts, the sidecar on `127.0.0.1:8765`.
4. Read the private token from the file path printed by the launcher. The standard location is:

   ```bash
   cat ~/.config/cyberquest/sidecar-token.txt
   ```

5. In CyberQuest, open **Labs & real machines**. Enter `http://127.0.0.1:8765` and paste the token into the password-style field. Select **Connect & verify**.
6. Choose **Isolated Bubblewrap Bash** and select **Start Bash**. The app enables this option only when the sidecar reports that its isolation capability is available.
7. Type a simple read-only command such as `pwd`, `whoami` or `id` to inspect the sandbox identity and working directory.

The token is a private bearer credential. It is held only in the current page's memory; it is not stored in browser progress. Do not paste it into lessons, chat messages, screenshots or Git commits. Do not change the sidecar address to a LAN/public address: the app deliberately accepts loopback only.

Bubblewrap terminal mode is a real Bash process running in an isolated workspace with no network access and no personal host-directory mounts. It is not an unrestricted shell on your Kali installation. The separate analyst-container options are enabled only when the sidecar detects their capability and the chosen fixed range is running. Container terminal commands execute inside that disposable analyst container.

A session expires after 30 minutes. **Stop shell** stops the process; **Reset shell** starts a fresh shell session; **Disconnect** ends the terminal session. Disconnecting does not stop the whole container range. Use the range's own Stop or Reset control when you finish.

If the terminal is unavailable, continue with the normal Kali terminal or browser lessons. Do not use `--web-only` if you need the local sidecar. On systems without the supported Linux sidecar, the browser courses still work; the isolated terminal is unavailable.



## 3A. Practise Linux commands in the Command Gym

Open **Linux Command Gym** from the navigation. It contains 122 drills arranged from beginner tasks to more involved command combinations. Work through them in order when learning Linux command syntax:

1. Read the objective and the numbered workflow.
2. Type a command in the challenge input and select **Run command**.
3. Inspect the simulated output and decide whether it satisfies the task.
4. Use **Show a hint** when you are stuck. Reveal the suggested solution only after trying.
5. Read the option explanations so that you understand flags such as \`-n\`, \`-i\`, \`-A\`, \`-B\`, \`-r\` and \`-p\`.
6. Move to the next challenge after the current task is complete.

The Command Gym is a safe in-memory Linux-like simulator. It uses a fictional filesystem and does not run shell commands on Kali, access your personal files or connect to a network. This makes it suitable for practising the syntax without risking the host. It is **not** a genuine Bash shell and its output is simulated.

For real execution, open **Labs & real machines → Open a genuine Bash terminal** and connect to the isolated local PTY. Use that terminal only when the lesson says its environment is appropriate. The Bubblewrap terminal is a separate isolated workspace; it is not the same filesystem as the Command Gym or your everyday Kali home directory.
