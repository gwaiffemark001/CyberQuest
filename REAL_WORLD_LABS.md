# Real-world Linux analyst practice

CyberQuest provides genuine Linux command-line work through two connected environments: the disposable Bubblewrap Bash PTY for everyday Linux commands, and the shared Debian analyst workstation used by the fixed Office Network and Blue-team Incident Compose ranges for Nmap, TShark, YARA and the fuller professional toolset.

## Beginner case: CQ-IR-004

CQ-IR-004 is a smaller SSH authentication and web-access investigation dataset. It is stored under `labs/real-world/evidence/auth-incident/` in the source tree and copied into the existing analyst workstation as `/lab/evidence/CQ-IR-004`. It does not create a separate Compose stack or analyst image.

Start Office Network in CyberQuest, enter the analyst workstation and follow [the step-by-step authentication investigation](./labs/real-world/workflows/auth-incident.md). The exercise covers evidence integrity, line counts, source/account aggregation, Nginx status analysis, a Python summary and the distinction between observations and hypotheses.

## Larger professional case: IR-2026-014

The larger IR-2026-014 case is copied to `/lab/evidence/IR-2026-014`. It contains synthetic OpenSSH authentication events, Nginx combined access logs, application JSONL, DNS events, an asset inventory and a nine-frame Ethernet PCAP. Use it with the scripts under `/lab-tools/` and the [professional workflow guide](./labs/professional-workflows/README.md).

## Professional tools and work products

Run the local tool inventory first:

~~~bash
python3 /lab-tools/tool-inventory.py --output-dir /tmp/reports/tool-inventory
~~~

The workstation includes the core tools listed in [PROFESSIONAL_TOOLKIT.md](./PROFESSIONAL_TOOLKIT.md). Optional platforms such as SIEM, EDR, commercial proxy, cloud and enterprise vulnerability-scanning tools are not bundled or connected by default.

Use [the portfolio guide](./PROFESSIONAL_PORTFOLIO_GUIDE.md) to turn exercises into sanitized work samples containing scope, method, evidence references, findings, limitations, remediation and retest.

## Security boundary

The analyst runs as a non-root user with dropped capabilities, no-new-privileges, a read-only root filesystem, bounded resources, no host mounts or engine socket, and an internal-only training network. Containers share the host kernel; they are not full virtual machines. Windows/Active Directory, malware detonation, kernel-exploit and full multi-host enterprise ranges require separate isolated VM infrastructure and licensed media.
