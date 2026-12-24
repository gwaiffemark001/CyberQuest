# CyberQuest professional cybersecurity toolkit

This guide separates tools actually supplied in CyberQuest's shared analyst workstation from optional tools that must be installed and validated separately. A tool being listed here does not mean it is bundled, licensed, configured or connected to a real enterprise service.

## 1. What is already bundled

The shared analyst workstation is a real Debian command-line environment used by the Office Network and Blue-team Incident ranges. Its build installs:

| Capability | Bundled tools | Typical professional work |
|---|---|---|
| Shell and automation | Bash, Python 3, GNU Awk, sed, grep, ripgrep, coreutils, Git | Repeatable triage, parsing, evidence handling and version-controlled work |
| Network diagnostics | Nmap, iproute2, ping, DNS utilities, curl, wget, netcat | Scoped service inventory, name resolution and connectivity troubleshooting |
| Packet analysis | TShark, tcpdump | Offline packet inspection and protocol summaries |
| Host and process inspection | procps, lsof, strace, file | Process, file and socket investigation in the disposable lab |
| Data formats | jq, SQLite, Python CSV/JSON libraries | Structured log and inventory analysis |
| Evidence and file triage | sha256sum, OpenSSL, xxd, YARA | Integrity verification, certificate inspection, byte-level inspection and harmless pattern-matching exercises |

The authoritative local list is produced by:

~~~bash
python3 /lab-tools/tool-inventory.py --output-dir /tmp/reports/tool-inventory
~~~

The inventory command checks a fixed set of local executable names and their version output. It does not scan the network, install packages or contact online services. Missing required tools mean the workstation image needs attention; missing optional tools are not an image failure.

## 2. Added offline professional scripts

| Script | Purpose | Example |
|---|---|---|
| tool-inventory.py | Records installed and optional tools | python3 /lab-tools/tool-inventory.py |
| ioc-extract.py | Extracts candidate IPs, domains and URLs from a local text file, with evidence line numbers | python3 /lab-tools/ioc-extract.py "$CASE/logs/auth.log" --output "$OUT/iocs.csv" |
| vulnerability-triage.py | Applies transparent teaching rules to a synthetic findings register | python3 /lab-tools/vulnerability-triage.py /lab/evidence/vulnerability-management/findings.csv |
| ssh-auth-summary.sh | Groups OpenSSH success and failure events | bash /lab-tools/ssh-auth-summary.sh "$CASE/logs/auth.log" "$OUT/ssh" |
| nginx-access-summary.sh | Groups Nginx requests by status, source and path | bash /lab-tools/nginx-access-summary.sh "$CASE/logs/nginx_access.log" "$OUT/nginx" |
| hash-evidence.sh | Creates and verifies SHA-256 manifests outside the evidence source | bash /lab-tools/hash-evidence.sh verify "$CASE" "$OUT/SHA256SUMS" |
| pcap-summary.sh | Reads a saved PCAP using TShark | bash /lab-tools/pcap-summary.sh "$CASE/network/IR-2026-014.pcap" "$OUT/pcap" |
| correlate-incident.py | Correlates SSH, Nginx, application and DNS data with asset inventory | python3 /lab-tools/correlate-incident.py --evidence "$CASE" --output-dir "$OUT/correlation" |
| nmap-office-inventory.sh | Inventories the fixed internal web and records lab aliases only | bash /lab-tools/nmap-office-inventory.sh "$OUT/nmap" |

Set the case and report paths before using the examples:

~~~bash
CASE=/lab/evidence/IR-2026-014
OUT=/tmp/reports/IR-2026-014
mkdir -p "$OUT"
~~~

The tools are deliberately conservative. The Nmap script has a fixed target list and port list; the packet script reads supplied files with -r; the IOC extractor does not perform DNS or reputation lookups; and the vulnerability triage tool does not fetch CVEs or make remediation decisions.

## 3. Optional professional tools — not bundled

These tools are useful in industry, but they are not included in the small base workstation image. Install them only through their official distribution channels, verify checksums/signatures where provided, record the exact version and licence, and use them only in a suitable isolated lab or with written authorization.

| Tool family | Examples | Useful for | CyberQuest status |
|---|---|---|---|
| SIEM and log platforms | Microsoft Sentinel, Splunk Enterprise/Cloud, Elastic Security | Detection, search, alert triage and dashboards | Concepts and local evidence are included; no external SIEM tenant is provisioned |
| Network IDS / NSM | Suricata, Zeek | Network detection rules and rich protocol metadata | Optional; not bundled or configured as a live sensor |
| Web testing | OWASP ZAP, Burp Suite Community/Professional | Intercepting proxy, manual testing and web issue validation | Optional GUI tools; use only with the local web lab or explicit scope |
| Web discovery | ffuf, feroxbuster, Gobuster, Nikto | Content discovery and web-server assessment | Optional; not part of the fixed Nmap script |
| Code and supply-chain security | Semgrep, Gitleaks, Trivy, Syft, Grype, Checkov | SAST, secret detection, SBOM, image and IaC review | Optional; the inventory report shows whether any are installed |
| Endpoint and host telemetry | Sysmon, osquery, Velociraptor | Endpoint visibility, collection and hunting | Not provisioned as endpoint agents in the current package |
| Digital forensics | Autopsy, The Sleuth Kit, Volatility 3, Plaso | Disk, memory and timeline analysis | Not bundled; use purpose-built evidence and isolated analysis systems |
| Cloud posture | Prowler, ScoutSuite, AWS CLI, Azure CLI, Terraform | Cloud identity, configuration and infrastructure review | Not bundled; no real cloud credentials or tenant are supplied |
| Vulnerability scanning | Greenbone/OpenVAS, Nessus, vendor scanners | Authorized asset and vulnerability assessment | Not bundled; the synthetic register teaches prioritization, not scanner coverage |

Do not install a large collection of tools just to increase a tool count. Select the tool that matches the task, understand its coverage and blind spots, and produce a reproducible work product.

## 4. Role-to-tool guidance

- **SOC / detection:** SIEM search, Sigma, MITRE ATT&CK, TShark, Suricata or Zeek, endpoint telemetry, and a case-management workflow.
- **Penetration testing:** scope and rules of engagement, Nmap, Burp or ZAP, a manual testing method, safe validation, severity reasoning and a client-ready report.
- **DFIR:** evidence acquisition notes, SHA-256, YARA, Autopsy/Sleuth Kit, Volatility or Plaso where the evidence type requires them, and a documented timeline.
- **Application security:** threat modelling, code review, Semgrep or another SAST tool, dependency and secret scanning, OWASP WSTG, secure fixes and regression tests.
- **Cloud security:** least-privilege IAM review, cloud audit logs, infrastructure-as-code review, policy-as-code and a documented remediation/retest.
- **Vulnerability management:** asset inventory, scanner validation, current KEV and EPSS context, ownership, remediation SLA, exception governance and retesting.
- **Security engineering:** hardening baselines, Git, CI checks, SAST, secret scanning, dependency/container scanning, infrastructure-as-code policy and operational verification.
- **GRC:** control mapping, risk register, evidence register, policy exception, risk treatment and control-owner review.

See the role-to-tool matrix in labs/professional-workflows/role-to-tool-matrix.md for deliverables and practical exercises.

## 5. Current authoritative learning resources

Use versioned or stable guidance for formal work. “Latest” development pages can change and should not be cited as a fixed standard.

| Resource | Use |
|---|---|
| [NIST NICE Framework](https://www.nist.gov/itl/applied-cybersecurity/nice/nice-framework-resource-center/about) and [current component versions](https://www.nist.gov/itl/applied-cybersecurity/nice/nice-framework-resource-center/nice-framework-current-versions) | Describe work roles and the tasks, knowledge and skills associated with cybersecurity work |
| [NIST SP 800-61 Rev. 3](https://csrc.nist.gov/pubs/sp/800/61/r3/final) | Current NIST incident-response recommendations; it supersedes Rev. 2 |
| [MITRE ATT&CK](https://attack.mitre.org/) | Describe observed adversary behaviors and defensive coverage |
| [Sigma specification](https://sigmahq.io/sigma-specification/) | Write interoperable detection rules for supported log sources |
| [YARA documentation](https://yara.readthedocs.io/en/stable/) | Create and test file-pattern rules |
| [OWASP Top 10:2025](https://owasp.org/Top10/2025/) | Current web-application risk awareness |
| [OWASP Web Security Testing Guide](https://wstg.owasp.org/) | Methodology and test scenarios; consult the stable release for fixed references |
| [FIRST EPSS](https://www.first.org/epss/) | Interpret the daily probability estimate for exploitation of a published CVE in the next 30 days |
| [CISA Known Exploited Vulnerabilities Catalog](https://www.cisa.gov/known-exploited-vulnerabilities-catalog) | Check whether a vulnerability appears in the authoritative KEV catalog |
| [CVSS](https://www.first.org/cvss/) | Understand technical severity scoring; do not mistake a score for business risk |
| [Semgrep documentation](https://docs.semgrep.dev/) | Static analysis and rule-based code review |
| [Gitleaks](https://github.com/gitleaks/gitleaks) | Detect secrets in repositories and files |
| [Trivy documentation](https://trivy.dev/latest/docs/) | Scan packages, images, configuration and SBOM-related artifacts |
| [AWS IAM security best practices](https://docs.aws.amazon.com/IAM/latest/UserGuide/best-practices.html) | Apply least privilege, temporary credentials, MFA and policy review |

A link is a pointer to the current source, not a guarantee that a tool or standard remains at the same version. Record the edition, access date and version used in any assessed work.

## 6. Professional-use boundaries

1. Get written scope and permission before testing a real system. Record in-scope assets, excluded assets, approved test windows, permitted methods and emergency contacts.
2. Use CyberQuest's synthetic data and internal-only aliases for the bundled exercises. Do not point the fixed Nmap script at arbitrary networks.
3. Do not upload real customer evidence, secrets, personal data or proprietary source code into public scanning services.
4. Keep original evidence read-only; use working copies and retain hashes, tool versions, commands and timestamps.
5. Separate observed facts, hypotheses, impact and recommended actions. Do not call an IOC malicious solely because a parser found it.
6. A scanner finding is a lead. Validate product/version, reachability, compensating controls, vendor guidance and retest evidence.
7. Never claim that an optional tool, a SIEM integration, a cloud tenant, a Windows endpoint agent or a full Active Directory lab is implemented until it has been installed and exercised.

## 7. Work products

The aim is to leave each lab with a professional artifact, not only terminal history. Use the templates in labs/professional-workflows/ and the portfolio guide in PROFESSIONAL_PORTFOLIO_GUIDE.md.


## 8. Reference versions and use

The resource links above were reviewed on 25 December 2026. The source pages may change; record the exact version and access date in any report.

- The NIST NICE Framework components page currently lists version 2.2.0, dated 28 April 2025.
- NIST SP 800-61 Rev. 3 was finalized in April 2025 and supersedes Rev. 2. Use Rev. 3 for current NIST incident-response guidance.
- OWASP identifies the 2025 edition as its most current released Top 10.
- FIRST EPSS describes a calibrated probability that a published CVE will be exploited in the next 30 days. It is not a measure of impact and should not be used alone.
- MITRE ATT&CK is a knowledge base of observed adversary tactics and techniques, not a checklist proving an intrusion occurred.

The synthetic EPSS and KEV values in CyberQuest's vulnerability register are teaching data, not current feed values. Do not copy them into production risk records.
