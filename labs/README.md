# Practical lab catalogue

The courses use tools and systems that run on your Kali workstation or on a target/SOC VM you control. The browser is only the guide. It does not execute the lab commands.

## Lab sequence

1. [OWASP Juice Shop](juice-shop/README.md) — run a real local web application in a loopback-bound container. Use the [full web security worksheets](juice-shop/WORKSHEETS.md) for HTTP, SQLi, XSS, BOLA/IDOR, file handling, SSRF, XXE, evidence and retesting; the [local assessment runner](pentest/README.md) records a safe HTTP baseline.
2. [Disposable Linux target](linux-target/README.md) — use `vmctl.py` for guarded create/start/shutdown/snapshot/restore/destroy operations on one isolated Linux guest, then perform a controlled permissions/service exercise and revert.
3. [Windows / Active Directory](windows-ad/README.md) — build a private domain controller and Windows client using licensed/evaluation media you provide; `vmctl.py` manages guarded start/shutdown/snapshot/restore and explicitly confirmed per-VM deletion. Use the Pentest curriculum module for SPN, Kerberos, delegation and ACL-path audit exercises.
4. [Controlled wireless lab](wireless/README.md) — your own spare AP, dedicated adapter and one test client; create a duplicate SSID with hostapd, inspect client behaviour and examine a fixed-account local portal simulation.
5. [SOC platform](soc/README.md) — collect actual Linux/Windows/network telemetry with Wazuh, Zeek and Suricata, then complete the [SOC query workbook](soc/QUERY_WORKBOOK.md) for Wazuh, SPL, KQL and detection validation. Run the telemetry acceptance tool against exported JSONL evidence.

## Evidence rule

Do not use sample data as if it came from your activity. Capture the traffic, export the event logs and record hashes from your own lab run. When a lesson uses a prepared example, it is labelled as a prepared example.

## Segmented pivoting range

The [pivoting lab](pivoting/README.md) adds a second isolated libvirt network, a two-NIC pivot VM and a backend-only VM. It includes a narrow temporary host OUTPUT guard, SSH local forwarding and SOCKS tests, and explicit NIC/firewall cleanup.


## Penetration-testing practicals

Use [pentest/README.md](pentest/README.md) for the fixed-scope loopback HTTP assessment and the explicit-target Nmap inventory. Both preserve reviewable evidence; neither replaces manual application, authentication, service or privilege testing.

## Python security-library practical

Use [labs/python/README.md](python/README.md) to run the local event normaliser. It uses synthetic JSONL events, redacts sensitive fields, normalises timezone-aware timestamps and writes SHA-256 evidence. Automated tests cover malformed input and redaction behaviour.
## Newly integrated PenTest and SOC tools

- `labs/pentest/engagement_scope.py` — expiry-aware scope manifest, CIDR/exclusion checks, web-origin/path controls and DNS/IP pinning.
- `labs/pentest/authorized_web_assessment.py` — plan-driven HTTP with synthetic bodies and optional environment-supplied authentication, per-request markers, response metadata and private evidence.
- `labs/pentest/scoped_nmap_scan.py` — scope-aware TCP-connect, light service/version and UDP Nmap profiles.
- `labs/soc/case_triage.py` — offline multi-source event normalisation, heuristic alert/case generation and host/IP timelines.
- `labs/soc/engagement_correlation.py` — correlates authorised web assessment v2 with Zeek HTTP records.
- `labs/wireless/deauth_lab_test.py` — optional five-frame maximum resilience test against one verified owned AP and one verified test client.

See each lab README for prerequisites, commands, evidence handling and cleanup. These are real-tool runners, not simulations; absent prerequisites cause an error rather than a fabricated success.


## Live SOC sensor and advanced Web/API exercises

- [Live Zeek + Suricata sensor deployment](soc/sensor/README.md) — real bridge capture, JSON logging and Wazuh agent forwarding.
- [Advanced Web/API security workbook](pentest/ADVANCED_WEB_API_WORKBOOK.md) — authenticated two-account testing, access control, injection, uploads, SSRF/XXE canaries and business logic.
- [Live AD constrained-delegation/S4U practical](windows-ad/README_S4U.md) — third Windows service host, IIS front/back services and Kerberos delegation proof.


## Professional career-path capstones

- [SOC detection-engineering capstone](soc/DETECTION_ENGINEERING_CAPSTONE.md) — Sigma rule pack, field mapping, regression fixtures, false-positive tuning and release/rollback governance.
- [SOC incident-response playbook](soc/IR_PLAYBOOK_WORKBOOK.md) — evidence acquisition, hash-chained decision ledger, approval gates, containment verification, eradication and recovery.
- [Penetration Testing capstone program](pentest/CAPSTONE_PROGRAM.md) — authenticated Web/API assessment, internal network/Linux/AD assessment and a purple-team engagement with SOC response.
