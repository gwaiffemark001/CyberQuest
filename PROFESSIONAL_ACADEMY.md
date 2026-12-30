# Professional Academy curriculum map

The current application presents **two job-role paths only**: Penetration Testing and SOC Analyst. Both paths begin with the same eight foundation modules. They are shared modules within the careers, not a third career or separate Core Operator path.

## Published curriculum size

- **58 unique modules**
- **116 lesson sections**
- **Penetration Testing:** 47 ordered module positions, including eight shared foundations and 39 specialist modules.
- **SOC Analyst:** 19 ordered module positions, including the same eight shared foundations and 11 specialist modules.

The shared modules are counted once in the unique-module total and recognised in both paths when completed.

## Shared foundations in both paths

1. Security foundations, scope and professional practice.
2. Linux fundamentals and the Bash command line.
3. Linux administration, SSH and hardening.
4. Windows, PowerShell and Active Directory foundations.
5. Networking fundamentals and packet flow.
6. Web applications, HTTP requests and APIs.
7. Python programming for security work.
8. Bash scripting and command-line automation.

## Penetration Testing

The specialist sequence covers engagement methodology and scope; assessment workstation and isolated-lab setup; file transfers; shells and payload validation; Metasploit; pivoting and tunnelling; password attacks; Nmap and service enumeration; Burp Suite, OWASP ZAP and ffuf; traffic assessment; web authentication, access control and vulnerability classes; SQL injection, XSS, file inclusion, uploads and command injection; Linux and Windows privilege assessment; Active Directory and enterprise networks; common applications; and professional reporting/retesting.

The ten-module wireless specialisation covers wireless architecture and assessment; WPS; WEP; WPA/WPA2; evil twins and rogue APs; WPA3/OWE; captive portals; offline password auditing; tools/techniques; and corporate 802.1X/EAP networks. Its hands-on environment is the personally controlled AP range in `labs/wireless/README.md`.

## SOC Analyst

The specialist sequence covers SOC operations and triage; Linux telemetry; Windows Event Logs and Sysmon; SIEM investigations; Wireshark/TShark/Zeek; Suricata/Snort; threat hunting and ATT&CK; Sigma/YARA detection engineering; malware triage and forensics; vulnerability management; and incident response and case closure.

## Lesson and module progression

Each module contains two lesson sections. A learner completes both sections, passes the module checkpoint and saves an evidence note before the next module unlocks. Progress is stored locally in the browser.

CyberQuest displays and explains commands for the learner to run in the named environment. It does not silently execute commands on the host or provide an in-browser host shell.

## Practical environments

- Kali native terminal for learner-run security tools and commands.
- Local loopback Web Security Lab with synthetic records and vulnerable/fixed route comparisons.
- Fixed Office Network and Blue-team Incident container ranges.
- Real Windows Server/client VMs on the private libvirt AD network.
- Controlled wireless range for an owned AP, dedicated adapter and test client.
- Synthetic professional evidence artifacts for investigation and reporting practice.

Read each lab README and verify its isolation boundary before use. Wireless assessment must remain on the learner's personally controlled AP and dedicated test client. The synthetic captive portal never stores submitted text or accepts real credentials.
