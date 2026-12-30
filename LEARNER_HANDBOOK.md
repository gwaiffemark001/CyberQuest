# CyberQuest Professional Academy — Learner Handbook

This handbook explains how to start CyberQuest, choose a career path, work through lessons and use the practical labs. It assumes that you may be new to computers, terminals and cybersecurity.

## 1. First launch

Extract or clone the complete repository into a normal folder. Keep all folders together because lessons refer to files inside the repository.

**Kali Linux / Ubuntu**
```bash
cd ~/Desktop/Projects/CyberQuest
python3 launch_cyberquest.py
```

**Windows PowerShell**
```powershell
cd "$HOME\Projects\CyberQuest"
py launch_cyberquest.py --web-only
```

CyberQuest is served locally at:

```text
http://127.0.0.1:8000/
```

The address `127.0.0.1` means “this computer.” If the browser does not open automatically, enter the address yourself. Keep the launcher terminal open while using the application. Press `Ctrl+C` in that terminal to stop it.

## 2. Choose one of the two career paths

The current application has exactly two career paths: **Penetration Testing** and **SOC Analyst**. Both start with the same eight foundation modules. Those foundations are part of each job-role path, not a third career. You may start either career and study the other later. There is no separate Core Operator route or mandatory Purple-Team capstone in this version.

The curriculum contains **58 unique modules and 116 lesson sections**. Penetration Testing has 47 ordered module positions; SOC Analyst has 19. The first eight modules are shared, so you do not have to repeat them when you open the other path.

### Shared foundations — the first eight modules in both paths

1. **Security foundations, scope and professional practice.** Security objectives, threats, vulnerabilities, risk, authorisation and evidence.
2. **Linux fundamentals and the Bash command line.** Terminals, shells, paths, files, permissions, users, processes and services.
3. **Linux administration, SSH and hardening.** APT/package state, users, SSH keys and host verification, remote access and service administration.
4. **Windows, PowerShell and Active Directory foundations.** Windows accounts, processes, services, Event Logs, DNS, LDAP, Kerberos and Group Policy.
5. **Networking fundamentals and packet flow.** Ethernet, IP/CIDR, routing, TCP/UDP, DNS, HTTP, TLS and ports.
6. **Web applications, HTTP requests and APIs.** Browser/server architecture, cookies, sessions, authentication and authorisation.
7. **Python programming for security work.** Data types, control flow, files, structured logs, hashes, HTTP and packet analysis.
8. **Bash scripting and command-line automation.** Quoting, variables, exit status, pipelines, text processing and evidence manifests.

### Penetration Testing

The specialist part of this path develops professional assessment methodology, target scoping, Kali workstation setup, file transfers, shells and payload validation, Metasploit, pivoting and tunnels, Nmap, service enumeration, web proxies, ffuf, traffic analysis, authentication and access-control testing, SQL injection, XSS, file inclusion, uploads, command injection, password auditing, Linux and Windows privilege assessment, Active Directory, enterprise networks, common applications, reporting and retesting.

The wireless specialisation contains ten modules: wireless architecture; WPS; WEP; WPA/WPA2; evil twins and rogue APs; WPA3 and OWE; captive portals; offline password auditing; wireless tool selection; and corporate 802.1X/EAP networks. Practical commands and the controlled hardware setup are documented in `labs/wireless/README.md`.

### SOC Analyst

The specialist part of this path covers SOC operations and alert triage, Linux logs and auditd, Windows Event Logs and Sysmon, SIEM investigations, Wireshark/TShark/Zeek, Suricata/Snort, threat hunting and MITRE ATT&CK, Sigma/YARA, malware triage and digital forensics, vulnerability management, incident response, recovery and case closure.

## 3. How to complete a lesson

Each module contains two focused lesson sections. Follow this routine:

1. Read **The Concept**. Make sure you understand the terms before trying to memorise a command.
2. Open **Go deeper** for the technical explanation.
3. Follow the workflow in order.
4. Read the command's **Execution environment**. It tells you where the command belongs.
5. Read the purpose, option/argument explanations and expected result before running anything.
6. Execute the command yourself only in the named environment and only within its stated scope. Compare your real output with the expected result; machine-specific values may differ.
7. Complete the practical task and answer the Knowledge Check. Review the explanation if your answer is wrong.
8. Acknowledge the command/practice and mark the lesson complete. The next lesson unlocks after the current lesson is completed.

A command acknowledgement is a study record, not remote proof that a command ran. CyberQuest does not automatically execute commands, request administrator privileges or open a shell on your host.

## 4. Module checkpoints and your portfolio

After both lesson sections in a module are complete, answer the module checkpoint and save a short evidence note. Describe the tool or workflow you used, what you observed, what the result proves and what it does not prove. Do not claim that you ran a command if you only reviewed it.

The note is saved in this browser on this device. Use **Progress & portfolio → Export progress JSON** to back it up. Progress is not automatically uploaded to GitHub.

## 5. Understand where commands run

Every command card names the expected environment:

- **Kali native terminal:** executes on your installed Kali system as your current user.
- **Disposable Linux target VM:** executes inside the designated guest, not on the Kali host.
- **Windows lab VM PowerShell:** executes inside the named Windows guest.
- **Local Web Security Lab:** interacts with the local service, normally at `127.0.0.1:8088`.
- **Private CyberQuest AD VM:** addresses only the domain controller in the documented isolated network.
- **Wireless lab adapter/AP/client:** affects only the personally owned AP and dedicated test device identified in the wireless lab guide.

Do not assume that a command is safe merely because it appears in a lesson. Read the boundary and check the target before execution. Do not replace a lab address with an employer, school, neighbour or public target.

### Make a safe practice folder

On Kali/Linux, open a terminal as your normal user and run:

```bash
mkdir -p ~/cyberquest-practice
cd ~/cyberquest-practice
pwd
```

- `mkdir` creates a directory.
- `-p` creates missing parent directories and does not complain if the directory already exists.
- `~` means your home directory.
- `cd` changes the current working directory.
- `pwd` prints the current directory.

Expected output ends in:

```text
/cyberquest-practice
```

The complete path includes your Linux home-directory path. Keep beginner file, grep, permissions and scripting exercises in this folder.

### SSH learning rule

SSH is taught after Linux accounts, paths and permissions. The practical examples use a dedicated key and a private VM. Verify the guest IP through the hypervisor and independently verify the server's host-key fingerprint. Do not accept an unexpected host-key change without investigating. Never share your private key or copy your personal SSH keys into a lab guest.

## 6. Real labs and virtual machines

Open **Labs & real machines** in the academy, choose the lab relevant to the lesson and read its README before starting anything.

- **Local Web Security Lab:** a real Python/SQLite application with fictional records and deliberately vulnerable/fixed route comparisons. It binds to loopback. From the repository root, follow its README; the normal standalone workflow is to enter `labs/web-security-lab` and run `python3 app.py`. Stop it with `Ctrl+C`.
- **Office Network and Blue-team Incident:** fixed Compose ranges with designated analyst containers and synthetic data. Inspect the Compose configuration and follow the range README. Do not publish internal services to your LAN or the internet.
- **Windows / Active Directory:** real Windows Server and client virtual machines created from licensed/evaluation media you supply. Use the Ubuntu/KVM/libvirt instructions and keep the lab network private, with no NAT, bridge or route to a home, school or work network.
- **Controlled Wi-Fi assessment:** a personally owned spare access point, a dedicated Kali wireless adapter and a dedicated phone/laptop test client. Use a unique lab SSID, physically control the test area and keep unrelated devices off the lab AP. Follow `labs/wireless/README.md` for monitor mode, WPS, WEP, WPA/WPA2, deauthentication protection, evil-twin indicators, WPA3/OWE, captive portals, password auditing and enterprise EAP.
- **Professional evidence:** logs, JSONL, CSV inventories, PCAPs and marker files are fictional training artifacts. Preserve originals, record hashes and label all reports as synthetic training work.

The synthetic wireless portal accepts only the fixed training marker `training-user` / `demo-only`. It records only time, client IP and accepted/rejected result; it does not store the submitted values. Never enter a real Wi-Fi, email, school, work or personal password into a training portal.

Kali is appropriate for the native security-tool lessons. Ubuntu is required by the documented Windows AD libvirt setup. You do not need to move the whole project out of Kali for normal study.

## 7. Offline use and troubleshooting

The service worker caches the local academy and its required practice resources. Start CyberQuest and open it once so the browser can install the cache. Then disconnect from the internet and reload the local application to test offline availability.

If a change does not appear after updating the repository, close all CyberQuest tabs, start the updated folder and reload the page. If necessary, clear only the site data for `127.0.0.1:8000`; export your progress first.

If a command fails, record the exact error. Check your current directory, account, execution environment, installed package version and target address before trying again. Do not blindly add `sudo` to make a command work.

## 8. A good study routine

Keep a notebook containing new terms, commands, option meanings, expected results, actual results, errors and questions. For each practical task, write what you observed, what the evidence demonstrates, the limitations and the next safe action.

Professional competence is demonstrated by explaining what happened, supporting it with evidence, understanding uncertainty and communicating a safe next step—not by memorising tool names.
