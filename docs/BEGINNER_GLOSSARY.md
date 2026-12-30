# CyberQuest beginner dictionary

This dictionary explains common short forms and technical words used in the Penetration Testing and Security Operations Center (SOC) courses. It is written for learners who may be meeting these terms for the first time.

**How to use it:** when a lesson uses a short form you do not recognise, look it up here. Each lesson should also explain important short forms the first time they appear. You should not have to memorise this list before starting.

## Everyday terms

| Term | Meaning in ordinary language |
|---|---|
| **Asset** | Something an organisation owns or is responsible for, such as a computer, website, account or network. |
| **Asset owner** | The person or organisation responsible for the asset and able to approve testing. |
| **Scope** | The exact computers, websites, accounts or activities included in a test permission. |
| **Rules of engagement (ROE)** | The written instructions describing what a test team may do, what it must not do, when it may work and when it must stop. |
| **Objective** | The reason for a test or task: what question are you trying to answer? |
| **Test window** | The approved start and finish times for a test. |
| **Exclusion** | A system or activity that is specifically outside the permission. |
| **Stop condition** | A situation that means the learner must stop the test immediately. |
| **Enumeration** | Collecting details about a system or service after identifying that it exists. For example, checking which features a web server offers. |
| **Reconnaissance** | Finding out what is known about a target before deeper testing. |
| **Passive check** | Learning from information that is already available, without directly testing the target. |
| **Active check** | Sending a request or probe to a target and observing its response. |
| **Evidence** | The information that supports what you say happened, such as a log entry, command output or saved request. |
| **Finding** | A security problem supported by evidence, with an explanation of its impact and how to fix it. |
| **False positive** | An alert or suspected problem that turns out not to be a real security issue. |
| **Persistence** | A way an intruder could keep access to a computer after the original access method ends. In a lab, persistence exercises must be explicitly allowed and controlled. |
| **Telemetry** | Information a computer or security tool records about activity, such as logins, programs starting or network connections. |
| **Correlation** | Comparing two or more pieces of information to see whether they are related. |
| **Remediation** | Fixing the cause of a security problem. |
| **Retest** | Checking again after a fix to see whether the problem is gone. |
| **Pivoting** | Using an already approved practice computer as a route to reach another approved network in a segmented lab. |
| **Token** | A piece of digital information that a system uses to recognise a logged-in user or grant a specific permission. |
| **Hash** | A fixed-length result calculated from a file or other data. It can help check whether the data has changed. |
| **Salt** | Extra random data added before a password is processed for storage, making identical passwords produce different stored results. |
| **Port** | A numbered connection point used by a computer program. Think of it as a numbered door for a particular network service. |
| **Service** | A program that provides a function, such as a website or remote login, often while running in the background. |
| **Protocol** | An agreed set of rules that computers follow when they communicate. |
| **Loopback address** | A special address that sends traffic back to the same computer. The common IPv4 example is 127.0.0.1. |
| **Virtual machine (VM)** | A computer created in software that runs inside another computer. It can have its own operating system and network settings. |
| **Container** | A way to run an application in an isolated environment while sharing the host computer's operating-system kernel. It is not the same as a full virtual machine. |
| **Terminal** | The text window where you type commands and read their output. |
| **Shell** | The program that reads commands you type in a terminal. Bash is one example. |
| **Command-line interface (CLI)** | A way to control a computer by typing commands instead of clicking buttons. |
| **Graphical user interface (GUI)** | A way to use a computer through windows, menus, icons and buttons. |
| **Administrator/root** | A powerful account that can make system-wide changes. Use it only when a lesson explains why it is necessary. |
| **Environment variable** | A named value that a program can read while it is running. It is sometimes used to provide configuration without writing it into a script. |

### More basic computer words

| Term | Meaning in ordinary language |
|---|---|
| **Router** | A device that forwards network traffic between computers or networks. A home router often connects household devices to the internet. |
| **Gateway** | The next device your computer sends traffic to when that traffic needs to leave the local network. |
| **Network interface** | A connection your computer uses to communicate on a network, such as a Wi-Fi adapter, Ethernet adapter or virtual adapter. |
| **Kernel** | The central part of an operating system. It manages the computer's hardware and provides services that programs need. |
| **Process** | A program that is currently running. |
| **Log** | A record written by a computer or application describing something that happened. |
| **Event** | One recorded occurrence, such as a user signing in or a program starting. |
| **Alert** | A warning raised when a monitoring tool notices activity that may need investigation. |
| **Endpoint** | A computer, server, laptop or other device connected to a network. |
| **Package** | A bundle containing a program and the files or information needed to install it. |
| **System service** | A program that runs in the background and provides a function to other programs or users. |
| **Snapshot** | A saved state of a virtual machine that can be used to return it to an earlier condition. |

## Computer and network short forms

| Short form | Full name | What it means |
|---|---|---|
| **IP** | Internet Protocol | The system used to address computers and move data between networks. An IP address identifies a network interface for communication. |
| **IPv4 / IPv6** | Internet Protocol version 4 / version 6 | Two versions of the addressing system. IPv4 addresses look like 192.168.1.10; IPv6 addresses are longer and use hexadecimal characters and colons. |
| **TCP** | Transmission Control Protocol | A network method that establishes a connection and checks that data arrives in order. |
| **UDP** | User Datagram Protocol | A network method that sends individual packets without setting up the same kind of connection as TCP. |
| **ICMP** | Internet Control Message Protocol | A network protocol used for messages about reachability and network problems. The ping tool commonly uses it. |
| **DNS** | Domain Name System | The system that looks up names such as example.com and finds the associated network address. |
| **DHCP** | Dynamic Host Configuration Protocol | A service that can automatically give a computer its network address and other network settings. |
| **MAC address** | Media Access Control address | An address used to identify a network interface on a local network. |
| **CIDR** | Classless Inter-Domain Routing | A way to write a network range, such as 192.168.77.0/24. The /24 describes how much of the address identifies the network. |
| **LAN** | Local Area Network | A network covering a limited area, such as a home, office or private lab. |
| **WAN** | Wide Area Network | A network covering a much larger area or connecting separate local networks. |
| **NAT** | Network Address Translation | A method a router can use to translate addresses between networks. |
| **NIC** | Network Interface Card | The physical or virtual component that connects a computer to a network. |
| **VPN** | Virtual Private Network | An encrypted connection that links a device to another network over an existing network. |
| **SSID** | Service Set Identifier | The name shown for a Wi-Fi network. |
| **BSSID** | Basic Service Set Identifier | The identifier for a particular Wi-Fi access point radio, commonly shown as a MAC address. |
| **AP** | Access Point | The device that provides Wi-Fi connectivity. |
| **WPA2 / WPA3** | Wi-Fi Protected Access 2 / 3 | Security standards used to protect Wi-Fi networks. |
| **WPS** | Wi-Fi Protected Setup | A feature designed to make connecting devices to Wi-Fi easier. Its security depends on how it is implemented and configured. |

## Remote access and operating-system short forms

| Short form | Full name | What it means |
|---|---|---|
| **SSH** | Secure Shell | A secure way to sign in to and manage another computer over a network. Use it only with a computer you own or are authorised to access. |
| **SSHD** | Secure Shell Daemon | The background service that accepts incoming SSH connections. |
| **SMB** | Server Message Block | A protocol commonly used by Windows computers to share files and printers. |
| **LDAP** | Lightweight Directory Access Protocol | A protocol used to look up and manage information in directory services. |
| **AD** | Active Directory | Microsoft's directory system for managing users, computers and access in a Windows domain. |
| **AD DS** | Active Directory Domain Services | The Windows Server role that provides the central directory and domain sign-in services. |
| **OU** | Organizational Unit | A container inside Active Directory used to organise users, computers and other directory objects. |
| **ACL** | Access Control List | A list that says which users or groups may access an object and what they may do. |
| **SPN** | Service Principal Name | A name that identifies a service for Kerberos authentication in a Windows domain. |
| **KDC** | Key Distribution Center | The Kerberos service that helps issue authentication tickets. |
| **TGT** | Ticket-Granting Ticket | A Kerberos ticket that lets a user request access tickets for services without repeatedly entering a password. |
| **S4U** | Service for User | A set of Kerberos extensions that allow a service to obtain tickets on behalf of a user under defined conditions. |
| **SUID** | Set User ID | A Linux file permission bit that can make a program run with the file owner's identity. |
| **SGID** | Set Group ID | A Linux permission bit that can make a program run with the file's group identity or affect group ownership on a directory. |
| **APT** | Advanced Package Tool | The package-management tools used by Debian-based systems such as Kali to install and update software. |
| **OS** | Operating System | The main software that manages a computer and lets applications use its hardware. |
| **CPU** | Central Processing Unit | The main processor that executes program instructions. |
| **GPU** | Graphics Processing Unit | A processor designed for graphics and other highly parallel calculations. |

## Web and application short forms

| Short form | Full name | What it means |
|---|---|---|
| **URL** | Uniform Resource Locator | The address used to identify a website page or other resource. |
| **HTTP** | Hypertext Transfer Protocol | The rules a browser and web server use to exchange website requests and responses. |
| **HTTPS** | Hypertext Transfer Protocol Secure | HTTP protected using Transport Layer Security (TLS). |
| **TLS** | Transport Layer Security | The security protocol that encrypts data sent between systems and helps verify the server's identity. |
| **API** | Application Programming Interface | A defined way for one program to request information or actions from another program. |
| **REST** | Representational State Transfer | A common design style for web APIs, using resources and standard HTTP methods. |
| **JSON** | JavaScript Object Notation | A text format for storing and exchanging structured information. |
| **CSV** | Comma-Separated Values | A simple text format for tabular data, such as rows and columns. |
| **XML** | Extensible Markup Language | A structured text format that uses named tags to store data. |
| **HTML** | HyperText Markup Language | The language used to structure content on web pages. |
| **CSS** | Cascading Style Sheets | The language used to control the appearance and layout of web pages. |
| **DOM** | Document Object Model | The browser's structured representation of a web page that scripts can read or change. |
| **SQL** | Structured Query Language | A language used to ask questions of and change information in relational databases. |
| **SQL injection (SQLi)** | Structured Query Language injection | A weakness where untrusted input changes the database command a website intended to run. |
| **XSS** | Cross-Site Scripting | A weakness that allows attacker-controlled script to run in another user's browser on a website. |
| **CSRF** | Cross-Site Request Forgery | A trick that causes a signed-in browser to send an unwanted request to a website. |
| **CORS** | Cross-Origin Resource Sharing | Browser rules that control whether a website may read certain responses from another website origin. |
| **SSRF** | Server-Side Request Forgery | A weakness that tricks a server into making a network request the application did not intend. |
| **XXE** | XML External Entity | A weakness where unsafe XML processing may read external resources or cause other unwanted behaviour. |
| **IDOR** | Insecure Direct Object Reference | A weakness where changing an object identifier may expose or change an object the user is not allowed to access. |
| **BOLA** | Broken Object Level Authorization | An API access-control weakness where the server fails to check whether the user may access the specific object requested. |
| **SaaS** | Software as a Service | Software provided over the internet by a service provider, rather than installed and managed entirely on your own computer. |
| **MFA** | Multi-Factor Authentication | Sign-in that requires more than one kind of proof, such as a password and an authenticator prompt. |

## Security testing and vulnerability short forms

| Short form | Full name | What it means |
|---|---|---|
| **NIST** | National Institute of Standards and Technology | A United States government organisation that publishes technology and cybersecurity guidance. |
| **SP** | Special Publication | A type of publication in a NIST document series. |
| **CVE** | Common Vulnerabilities and Exposures | A public identifier assigned to a known cybersecurity vulnerability. |
| **CVSS** | Common Vulnerability Scoring System | A method for describing the technical severity of a vulnerability. A score alone does not decide how important it is to a particular organisation. |
| **PoC** | Proof of Concept | A small demonstration used to show whether a security weakness is real. It should use the least intrusive method that proves the point. |
| **NSE** | Nmap Scripting Engine | The feature in Nmap that runs selected scripts to collect more information or perform specific checks. |
| **WHOIS** | A query service for registration information | A way to look up information about registered domains or network resources. |
| **RDAP** | Registration Data Access Protocol | A newer standardised way to query domain and internet-number registration data. |
| **KDF** | Key Derivation Function | A function that turns a password or key material into derived cryptographic data. Password-storage KDFs are designed to make password guessing more expensive. |

## Security monitoring and incident-response short forms

| Short form | Full name | What it means |
|---|---|---|
| **SOC** | Security Operations Center | The team or function that monitors systems, investigates alerts and coordinates security response. |
| **SIEM** | Security Information and Event Management | A system that collects security records from many devices so analysts can search and compare them. |
| **IDS** | Intrusion Detection System | A tool that watches activity and reports events that may be suspicious. |
| **IPS** | Intrusion Prevention System | A tool that can block traffic or activity it identifies as malicious. |
| **EDR** | Endpoint Detection and Response | Security software that watches computers for suspicious activity and supports investigation and response. |
| **FIM** | File Integrity Monitoring | Checking files for unexpected changes. |
| **IOC** | Indicator of Compromise | A clue that may show a system was involved in malicious activity, such as a suspicious file hash or domain. |
| **TTP** | Tactics, Techniques and Procedures | The goals, methods and practical steps used by an attacker. |
| **IR** | Incident Response | The work of investigating and managing a security incident. |
| **DFIR** | Digital Forensics and Incident Response | Preserving and examining digital evidence while investigating and responding to an incident. |
| **PCAP** | Packet Capture | A saved record of network packets, often used to examine network communication. |
| **UTC** | Coordinated Universal Time | A common time reference used to compare events across different locations. |
| **SHA-256** | Secure Hash Algorithm 256-bit | A cryptographic hash function that produces a 256-bit result for supplied data. It can help detect changes to a file. |
| **YARA** | YARA rule-matching tool (name, not an expanded acronym) | A tool used to describe patterns that may identify files or malware families. |
| **Sigma** | Sigma detection-rule format (name, not an expanded acronym) | A tool-independent format for describing security log detections. |
| **ATT&CK** | Adversarial Tactics, Techniques, and Common Knowledge | MITRE's knowledge base of behaviours used by real-world attackers. It helps defenders describe and investigate behaviour. |
| **EVE JSON** | Extensible Event Format in JavaScript Object Notation | Suricata's structured text event output. It records details about network events and alerts. |
| **EVTX** | Windows Event Log file format | The file format Windows uses to store exported event logs. |

## Common tool names you will meet

These are names of real programs, not short forms you must decode.

| Tool | What it does |
|---|---|
| **Kali Linux** | A Linux operating system that comes with many tools used for cybersecurity training and testing. |
| **Nmap** | Checks named computers to find which network ports respond and which services may be running. |
| **Burp Suite** | Lets you see and examine the messages your browser sends to a website and the replies it receives. |
| **OWASP ZAP** | A free web-testing tool that can inspect browser-to-website messages in an authorised practice lab. |
| **curl** | A command-line program that sends requests to websites and displays their responses. |
| **ffuf** | A tool that tests a web application for names or paths by sending a list of candidate requests. Use it only on an explicitly approved training website and keep the request rate controlled. |
| **Wireshark** | A program that displays network conversations so you can inspect what computers sent to one another. |
| **TShark** | The command-line version of Wireshark's packet-analysis engine. |
| **tcpdump** | A command-line program that captures network packets from a selected network connection. |
| **Zeek** | A network-monitoring tool that turns observed network conversations into useful records. |
| **Suricata** | A network security tool that can inspect traffic and raise alerts for matching rules. |
| **Snort** | A network intrusion-detection and prevention tool that checks traffic against rules. |
| **Wazuh** | A security monitoring platform that collects information from computers and helps analysts investigate alerts. |
| **Sysmon** | A Windows tool that records detailed information about selected system activity. |
| **PowerShell** | Microsoft's command and scripting environment for managing Windows and other systems. |
| **Bash** | A common Linux command interpreter used to run commands and scripts. |
| **Python** | A programming language used to write scripts and applications. |
| **Metasploit Framework** | A security testing framework with modules for checking and demonstrating known weaknesses in authorised labs. |
| **John the Ripper** | A password-auditing program used to test the strength of password hashes, including synthetic practice hashes. |
| **Hashcat** | A password-auditing program that can test candidate passwords against hashes, including synthetic practice hashes. |
| **BloodHound** | A tool that helps visualise relationships and permissions in a Windows Active Directory environment. |
| **SharpHound** | A data-collection component used with BloodHound in an authorised Active Directory lab. |
| **QEMU/KVM** | Software used to run virtual machines on a Linux computer. |
| **libvirt** | A management system for creating, starting, stopping and inspecting virtual machines and their networks. |
| **virsh** | A command-line tool used to manage virtual machines and virtual networks through libvirt. |
| **Docker / Podman** | Tools for running applications in containers. |

## More safety and testing short forms

| Short form | Full name | What it means |
|---|---|---|
| **DoS** | Denial of Service | An attempt to make a computer service unavailable to its users. It is disruptive and must not be performed unless specifically authorised in a properly isolated lab. |
| **DDoS** | Distributed Denial of Service | A denial-of-service attempt sent from many devices or locations at once. It can affect people beyond the intended target. |
| **MITM** | Man-in-the-Middle | A situation where someone secretly intercepts or changes communication between two parties. |
| **OWASP** | Open Worldwide Application Security Project | A global community that publishes application-security guidance and tools. |
| **UAC** | User Account Control | A Windows feature that asks for confirmation before certain system-level changes are made. |
| **X.509** | X.509 certificate standard | A standard format for digital certificates used to identify systems and public keys. |

## Important reminder

An abbreviation can have different meanings in different subjects. A lesson must explain the meaning intended in that lesson. When you are unsure, do not guess from the letters alone. Ask for the term to be explained in the context of the command or exercise you are doing.
