# Professional workflows and practical job simulations

This directory turns the offline courses into practical work products. Use it with the genuine Bash PTY and the shared Debian analyst workstation, not the optional browser command simulator.

## Before every exercise

- Confirm the target is a CyberQuest local service or a supplied synthetic evidence set.
- Read the case scope and boundary. Never scan public IPs or systems outside written authorization.
- Start the relevant range from CyberQuest's lab manager. Use the analyst container for Nmap, TShark, YARA and the professional scripts.
- Record tool versions with python3 /lab-tools/tool-inventory.py.
- Keep evidence read-only and save reports under /tmp/reports.

## Workflow 1 — SOC / incident triage

Case: /lab/evidence/IR-2026-014.

~~~bash
CASE=/lab/evidence/IR-2026-014
OUT=/tmp/reports/IR-2026-014
mkdir -p "$OUT"
python3 /lab-tools/tool-inventory.py --output-dir "$OUT/tool-inventory"
find "$CASE" -type f -printf '%P\t%s bytes\n' | sort > "$OUT/evidence-inventory.tsv"
bash /lab-tools/hash-evidence.sh create "$CASE" "$OUT/SHA256SUMS"
bash /lab-tools/ssh-auth-summary.sh "$CASE/logs/auth.log" "$OUT/ssh"
bash /lab-tools/nginx-access-summary.sh "$CASE/logs/nginx_access.log" "$OUT/nginx"
python3 /lab-tools/ioc-extract.py "$CASE/logs/auth.log" --output "$OUT/auth-iocs.csv"
python3 /lab-tools/correlate-incident.py --evidence "$CASE" --year 2026 --window-minutes 10 --output-dir "$OUT/correlation"
yara "$CASE/rules/training-marker.yar" "$CASE/host/training-artifact.txt"
tshark -r "$CASE/network/IR-2026-014.pcap" -q -z io,phs
~~~

Expected work products: inventory, hash manifest, normalized SSH/Nginx reports, candidate indicators with line references, correlation report, YARA match and a concise incident report.

Analyst questions:
- Which source has the SSH failure burst, and what evidence shows an accepted authentication afterwards?
- What does the Nginx status pattern establish? What does it not establish?
- Which DNS and application events are temporally related? Are the source addresses in the asset inventory?
- What packets are actually present in this nine-frame capture? What is absent?
- What follow-up evidence is needed before describing the event as unauthorized access?

## Workflow 2 — Vulnerability management

The case file /lab/evidence/vulnerability-management/findings.csv is synthetic.

~~~bash
python3 /lab-tools/vulnerability-triage.py \
  /lab/evidence/vulnerability-management/findings.csv \
  --output-dir /tmp/reports/vulnerability-triage
~~~

Review every priority. Confirm that KEV status, EPSS, CVSS, external exposure, business criticality and owner context are separate fields. Explain any item that should be promoted or downgraded under a different organization's policy. The local teaching rules are transparent but are not an official risk-scoring system.

For real tickets, validate the product/version and consult current sources such as CISA KEV, NVD, FIRST EPSS and the vendor advisory. Record the access date and the evidence used.

## Workflow 3 — Network security and packet analysis

Use the Office Network only. Nmap is constrained to fixed internal aliases web and records; the script does not accept an arbitrary target.

~~~bash
bash /lab-tools/nmap-office-inventory.sh /tmp/reports/office-network
bash /lab-tools/pcap-summary.sh \
  /lab/evidence/IR-2026-014/network/IR-2026-014.pcap \
  /tmp/reports/IR-2026-014/pcap
~~~

Explain the difference between a host being reachable, a port responding, a service being identified and a vulnerability being confirmed. A banner or open port is not a vulnerability by itself.

## Workflow 4 — Web application security / penetration testing

Run the CyberQuest local web-security lab or the fixed Office Network web target. Keep requests on 127.0.0.1 or the designated internal Compose service. Use the vulnerable and fixed pairs to compare:
- SQL injection and parameterized queries;
- object-level authorization and server-side identity;
- reflected HTML and contextual output encoding;
- error/debug disclosure and safe public errors;
- session creation, expiry, cookie flags and logout revocation.

Write one finding using the security-finding template. Include request/response evidence, preconditions, impact, a remediation, a regression test and retest output. The intentional vulnerable routes are for this local lesson only.

Optional Burp Suite or OWASP ZAP can be used as an intercepting proxy against the local target if installed separately. Do not point them at an unrelated public website.

## Workflow 5 — DFIR and evidence handling

Preserve the original dataset. Verify the supplied files with a manifest, use a working copy for experiments, preserve original timestamps and state the timezone. Use the chain-of-custody and incident-report templates.

Do not infer execution from a YARA string match. The included YARA rule detects a harmless synthetic marker and demonstrates rule structure, not malware classification.

## Workflow 6 — Cloud, GRC and security engineering

These areas are taught through offline designs and synthetic records until a dedicated cloud account, tenant or endpoint environment is provisioned. Do not insert personal cloud credentials into CyberQuest.

Use least-privilege and audit principles for cloud IAM reviews; a documented control objective, evidence source, owner and testing method for GRC; and a before/after baseline, automated test, rollback and retest for security engineering.

A written design exercise must be labelled as a design exercise. It is not evidence that a real cloud tenant, SIEM, endpoint fleet or Active Directory domain was audited.

## Completion standard

For each workflow, save:
1. the scope and environment;
2. tool versions and exact commands/queries;
3. source evidence and integrity information;
4. findings with supporting references and limitations;
5. remediation or recommended next action;
6. retest or explicit reason why retest was not possible.

Use the role-to-tool matrix to select the right tools and the portfolio guide to prepare a shareable, sanitized artifact.
