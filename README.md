# CyberQuest — Professional Cybersecurity Academy

CyberQuest is an offline-first cybersecurity academy with **two job-role paths**:

1. **Penetration Testing** — authorised assessment, Kali/Linux tooling, network and service enumeration, web/API testing, vulnerability validation, credential auditing, Linux/Windows/Active Directory, enterprise and wireless security, and professional reporting.
2. **SOC Analyst** — alert triage, Linux/Windows telemetry, SIEM, network monitoring, IDS, threat hunting, detection engineering, forensics, vulnerability management and incident response.

Both paths begin with the same eight foundation modules. These are shared modules inside the two careers, not a third career. Choose either path or study both. There is no separate Core Operator career and no mandatory Purple-Team capstone in the current application.

## Start CyberQuest

Extract or clone the complete repository. Open a terminal in the repository root.

**Kali Linux / Ubuntu**
```bash
python3 launch_cyberquest.py
```

**Windows PowerShell**
```powershell
py launch_cyberquest.py --web-only
```

Open [http://127.0.0.1:8000/](http://127.0.0.1:8000/) if the browser does not open automatically. Keep the launcher terminal open while studying. Press `Ctrl+C` there to stop the local application.

The address `127.0.0.1` means the current computer. Do not change the local application to a public or LAN listener.

## Curriculum at a glance

| Career path | Ordered module positions | Structure |
|---|---:|---|
| Penetration Testing | 47 | Eight shared foundations followed by 39 specialist modules |
| SOC Analyst | 19 | The same eight shared foundations followed by 11 SOC modules |

The published curriculum contains **58 unique modules and 116 lesson sections**. The eight foundation modules appear at the beginning of both paths, so completing them in one path also records them as complete in the other. Each module has two lesson sections, followed by a module checkpoint and a short evidence note.

### The eight shared foundations

1. Security foundations, scope and professional practice.
2. Linux fundamentals and the Bash command line.
3. Linux administration, SSH and hardening.
4. Windows, PowerShell and Active Directory foundations.
5. Networking fundamentals and packet flow.
6. Web applications, HTTP requests and APIs.
7. Python programming for security work.
8. Bash scripting and command-line automation.

### Penetration Testing

After the shared foundations, the path develops engagement methodology and lab setup; file transfers, shells and payload validation; Metasploit and pivoting; Nmap and service enumeration; Burp Suite, OWASP ZAP and ffuf; traffic analysis; authentication, authorisation and web vulnerabilities; password auditing; Linux/Windows privilege assessment; Active Directory and enterprise networks; and professional findings, reporting and retesting.

The wireless specialisation is a ten-module series covering 802.11 fundamentals, WPS, WEP, WPA/WPA2, evil twins and rogue APs, WPA3/OWE, captive portals, offline password auditing, wireless tools, and corporate 802.1X/EAP networks. Its practical range is documented in [labs/wireless/README.md](./labs/wireless/README.md).

### SOC Analyst

After the shared foundations, the SOC path covers SOC operations and triage; Linux and Windows telemetry; SIEM investigations; Wireshark, TShark and Zeek; Suricata and Snort; threat hunting and MITRE ATT&CK; Sigma and YARA detection engineering; malware triage and digital forensics; vulnerability management; and incident response and case closure.

## Learning progression

Follow the sequence shown in the application:

**Career path → Module → Lesson 1 → Lesson 2 → Module checkpoint → Evidence note → Next module**

Read the concept and technical explanation, follow the workflow, execute or inspect the command in its stated environment, complete the practical task, answer the lesson check, then pass the module checkpoint. The browser stores progress locally on this device. Export your progress from **Progress & portfolio** before clearing browser data.

## Real commands and execution boundaries

CyberQuest **displays and explains commands; it does not execute them on your computer**. You run each command yourself in the named environment. A command card identifies its environment, purpose, options/arguments, expected result and safety boundary. A command acknowledgement is a study record, not proof that the command ran.

- **Kali native terminal:** commands run on your Kali installation with your current user's permissions. They are not automatically sandboxed. Use a normal account and a dedicated practice folder for beginner exercises.
- **Local Web Security Lab:** a real local Python/SQLite application with deliberately vulnerable and fixed comparison routes. It uses fictional records and binds to loopback.
- **Office Network and Blue-team Incident:** fixed, local container ranges. Read each range README and verify the runtime before starting it.
- **Windows / Active Directory:** real Windows Server and client VMs created from media you supply and are entitled to use. The documented libvirt network must remain private and isolated.
- **Wireless range:** a spare access point you own, a dedicated wireless adapter and a dedicated test client. Use a unique lab SSID and no production clients or internet uplink. The captive-portal demonstration accepts only fixed synthetic training values and does not store submitted credentials.
- **Professional evidence:** sample logs, PCAPs, inventories and marker files are fictional training artifacts, not evidence from real victims or organisations.

For Windows Active Directory VM setup, use the documented Ubuntu/KVM/libvirt process. You do not need to move the entire CyberQuest project out of Kali for normal lessons or Kali-based practical work.

## Offline use

The application uses a service worker to cache the academy and required local resources. Start CyberQuest and open it once so the browser can install the cache. Then disconnect from the internet and reload the local application to check offline availability. The wireless README, portal and configuration files are included in the offline cache.

If an update does not appear after pulling new files, close all CyberQuest tabs, start the updated repository, reload the page and, if necessary, clear only the site data for `127.0.0.1:8000`.

## Development checks

Node.js is required for repository tests, not for reading the browser curriculum. From the repository root:

```bash
npm ci
npm run check:js
npm run check:python
npm test
```

The browser tests use:

```bash
npm run test:browser
```

Kali is appropriate for native security tooling. Ubuntu is used by the Windows AD libvirt guide. Read the relevant lab README before installing packages, changing network interfaces, starting containers or creating VMs.

## Professional boundaries

Only assess systems you own or have explicit written permission to test. Keep wireless exercises on your personally controlled AP and dedicated client. Use synthetic accounts and data. Never substitute a public, school, employer or third-party target into a lab command. Do not connect the private AD domain controller or wireless test range to a production network.
