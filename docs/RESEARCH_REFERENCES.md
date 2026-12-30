# Primary research and technical references

CyberQuest uses standards, project-maintained guidance and vendor documentation as the source of truth. Version-specific command syntax must be rechecked against the installed Kali package and the official documentation before a lesson is updated.

## Penetration testing and web application security

- NIST SP 800-115, *Technical Guide to Information Security Testing and Assessment*: https://csrc.nist.gov/pubs/sp/800/115/final
- OWASP Web Security Testing Guide (select the Stable version for production-oriented guidance): https://wstg.owasp.org/
- OWASP Web Security Testing Guide — latest introduction and scope: https://wstg.org/latest/02-Introduction/
- OWASP Juice Shop official companion guide and running instructions: https://help.owasp-juice.shop/part1/running.html
- Kali Linux metapackages and package-selection guidance: https://www.kali.org/docs/general-use/metapackages/
- Kali Tools index: https://www.kali.org/tools/
- Nmap reference guide: https://nmap.org/book/man.html
- Burp Suite documentation: https://portswigger.net/burp/documentation
- OWASP ZAP documentation: https://www.zaproxy.org/docs/
- Aircrack-ng suite documentation: https://www.aircrack-ng.org/documentation.html
- Airmon-ng: https://aircrack-ng.com/doku.php?id=airmon-ng
- Airodump-ng: https://aircrack-ng.com/doku.php?id=airodump-ng
- Aireplay-ng: https://aircrack-ng.com/doku.php?id=aireplay-ng

NIST SP 800-115 is an established assessment-methodology reference, not a replacement for current engagement policy. OWASP WSTG supplies web-testing objectives, methodology and test cases. The learner must adapt both to approved scope and current tool versions.

## SOC, detection and incident response

- NIST SP 800-61 Revision 3 (final April 3, 2025): https://csrc.nist.gov/pubs/sp/800/61/r3/final
- NIST announcement: SP 800-61 Rev. 3 supersedes Revision 2 and aligns incident response with CSF 2.0: https://www.nist.gov/news-events/news/2025/04/nist-revises-sp-800-61-incident-response-recommendations-and-considerations
- MITRE ATT&CK Enterprise Matrix: https://attack.mitre.org/matrices/enterprise/
- MITRE ATT&CK analytics: https://attack.mitre.org/analytics/
- Wazuh architecture: https://documentation.wazuh.com/current/getting-started/architecture.html
- Wazuh components: https://documentation.wazuh.com/current/getting-started/components/index.html
- Zeek log files: https://docs.zeek.org/en/current/reference/zeekscript/log-files.html
- Suricata EVE JSON output: https://docs.suricata.io/en/latest/output/eve/eve-json-output.html
- Microsoft Sysmon: https://learn.microsoft.com/en-us/sysinternals/downloads/sysmon
- Sigma rule specification: https://sigmahq.io/sigma-specification/specification/sigma-rules-specification.html
- Sigma rule authoring: https://sigmahq.io/docs/basics/rules.html
- YARA rule-writing documentation: https://yara.readthedocs.io/en/stable/writingrules.html

MITRE ATT&CK provides a behavioural knowledge base for describing observed tactics and techniques. A mapping is a classification, not evidence that an actor used a technique. ATT&CK data-source pages include deprecation notices for the older data-source model; new detection work should use the current analytics and data-component resources.

## Linux, Python and network engineering

- Python tutorial: https://docs.python.org/3/tutorial/
- Python virtual environments: https://docs.python.org/3/library/venv.html
- Requests documentation: https://requests.readthedocs.io/en/latest/
- Scapy documentation: https://scapy.readthedocs.io/en/stable/
- PyShark: https://github.com/KimiNewt/pyshark
- python-evtx: https://github.com/williballenthin/python-evtx
- Wireshark User's Guide: https://www.wireshark.org/docs/wsug_html_chunked/
- Zeek documentation: https://docs.zeek.org/
- libvirt documentation: https://libvirt.org/docs.html
- QEMU documentation: https://www.qemu.org/docs/master/

## How references are used

1. Standards explain process and assurance goals.
2. Official tool manuals explain exact options, configuration and output.
3. Project documentation explains supported deployment and data models.
4. CyberQuest lessons provide beginner explanations, worked steps, practical exercises and interpretation.
5. Lab-specific output is labelled as representative; the learner's own terminal, PCAP and event logs are the evidence for their run.
