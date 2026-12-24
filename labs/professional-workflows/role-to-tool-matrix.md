# Cybersecurity role-to-tool matrix

Tools marked bundled are present in the CyberQuest analyst workstation image specification. Tools marked optional are professional examples, not pre-installed or automatically configured.

| Career path | Common tasks | Bundled tools to practise | Optional industry tools / platforms | Portfolio evidence |
|---|---|---|---|---|
| SOC analyst | Alert triage, log search, event correlation, detection content, incident handoff | Bash, grep/ripgrep, Awk, jq, Python, TShark, YARA, Nmap (fixed lab aliases) | Microsoft Sentinel, Splunk, Elastic Security, Sigma tooling, Sysmon, Zeek, Suricata, Velociraptor | Case notes, timeline, Sigma rule, ATT&CK mapping, false-positive analysis |
| Penetration tester | Scoping, reconnaissance, web testing, validation, reporting and retest | Nmap (fixed lab aliases), curl, netcat, TShark, Bash, Python | Burp Suite, OWASP ZAP, ffuf, Gobuster, sqlmap, testssl.sh, Nikto | Rules of engagement, asset inventory, finding, evidence, fix/retest |
| DFIR analyst | Evidence preservation, artifact review, timeline, packet analysis, incident reconstruction | SHA-256 tools, YARA, file, TShark, tcpdump, Python, jq, SQLite | Autopsy, The Sleuth Kit, Volatility 3, Plaso, KAPE, Velociraptor | Chain-of-custody log, hash manifest, timeline, acquisition notes, report |
| Application security | Threat modeling, source review, SAST, dependency/secret review, secure fixes | Git, Bash, Python, grep/ripgrep, SQLite, local vulnerable/fixed web lab | Semgrep, Gitleaks, Trivy, OWASP ZAP, Burp Suite, dependency/SBOM tools | Threat model, validated issue, code fix, regression test, retest |
| Cloud security | IAM review, cloud audit logs, infrastructure policy, secrets and workload posture | Python, jq, Git, OpenSSL, local JSON/CSV practice | AWS CLI, Azure CLI, Prowler, ScoutSuite, Terraform, Checkov, Trivy, CloudTrail | IAM review, policy diff, asset map, evidence, least-privilege remediation |
| GRC analyst | Risk assessment, control mapping, evidence collection, exceptions, audit readiness | Python, CSV/JSON, Git, hash tooling, report templates | NIST CSF, ISO 27001, CIS Controls, SOC 2 criteria, GRC platforms | Risk register, control/evidence map, exception approval, treatment plan |
| Security engineer | Hardening, automation, CI guardrails, observability, root-cause remediation | Bash, Python, Git, OpenSSL, jq, SQLite, strace, lsof | Semgrep, Gitleaks, Trivy, Checkov, Terraform, OPA/Conftest, CI platforms | Hardened baseline, test automation, pipeline results, rollback and retest |
| Vulnerability management | Asset inventory, finding validation, prioritization, remediation tracking, retest | Nmap (fixed lab aliases), Python, CSV/JSON, jq, hash tooling | Greenbone/OpenVAS, Nessus, NVD, CISA KEV, FIRST EPSS, vendor advisories | Deduplicated register, priority rationale, remediation queue, exception and retest |

## Choose tools from the question, not from a checklist

- For log correlation, start with the data source and a clear question. Use a SIEM only when there is an authorized tenant and a defined retention/data boundary.
- For packet analysis, start with an existing PCAP. Use TShark/Wireshark filters to answer a specific protocol question; do not infer that an absent packet proves an event did not happen.
- For web assessment, establish scope, authentication state and test window. Use manual verification and a controlled proxy; scanner output alone is not a finding.
- For DFIR, identify the artifact and acquisition requirements before selecting Autopsy, memory tools or timeline tools. Do not open unknown samples on the normal host.
- For cloud, use temporary least-privilege identities and read-only audit access where practical. The bundled exercises contain no live account credentials.
- For vulnerability management, keep CVSS severity, EPSS likelihood, KEV listing, reachability and business criticality separate. Validate the finding before raising a real ticket.

## Safe tool acquisition

Download only from the vendor or project's official site, verify signatures/checksums where provided, check licences and record the version. Do not add untrusted APT repositories, run curl-to-shell installers without inspection or paste personal access tokens into training scripts.
