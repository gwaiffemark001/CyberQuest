# Professional real-world command-line practice

The genuine Bash section is the primary command-learning environment. The browser's in-memory command model is only an introductory simulator; it is not Bash and must not be presented as professional execution.

## Two genuine Linux practice environments

### Isolated Bash PTY

The sidecar creates a real Bash process connected to xterm.js through a PTY and Bubblewrap. Commands use normal Bash parsing and installed Linux binaries. The workspace is disposable and has no host home directories or network namespace interface. Use `pwd`, `whoami`, `id`, `ls -la`, `find`, `file`, `grep`, `awk`, `sha256sum` and the real tools available in the sandbox.

The current sidecar mounts `/usr` and selected library paths, not a full Linux distribution. If identity tools such as `whoami` or `getent` fail because no synthetic `/etc/passwd` and `/etc/group` are mounted, Copilot must fix this safely: create per-session synthetic passwd/group/hosts/nsswitch files and mount only those into the namespace. Never bind the laptop's real `/etc` into the sandbox. Verify `whoami`, `id`, `getent passwd`, `hostname`, `date -u`, and `uname -a` in a PTY test.

### Analyst workstation in the Compose ranges

Start Office Network in CyberQuest, then on the host from the project root:

```bash
docker compose -f labs/ranges/office-network/compose.yaml exec analyst bash
```

For Podman:

```bash
podman compose -f labs/ranges/office-network/compose.yaml exec analyst bash
```

For Blue-team Incident, use its Compose manifest. The analyst image is a genuine Debian stable command-line workstation with Bash, coreutils, GNU grep/Awk/sed, findutils, jq, iproute2, DNS utilities, curl, Nmap, TShark, tcpdump, file, Python 3, lsof, strace and binutils. It runs non-root with no extra capabilities, read-only root FS, bounded tmpfs, resource limits, no host mounts, no Docker socket and only its internal-only lab network.

## Case IR-2026-014

The update pack supplies OpenSSH-style authentication logs, Nginx combined access logs, application JSONL, DNS events, asset inventory and a nine-frame Ethernet PCAP. All addresses are RFC 5737 documentation ranges and the DNS name ends in `.test`. They are examples and must not be contacted outside the local range.

### Preserve and inventory

```bash
CASE=/lab/evidence/IR-2026-014
OUT=/tmp/reports/IR-2026-014
mkdir -p "$OUT"
find "$CASE" -type f -printf '%P\t%s bytes\n' | LC_ALL=C sort | tee "$OUT/file-inventory.tsv"
file "$CASE"/logs/* "$CASE"/network/IR-2026-014.pcap
bash /lab-tools/hash-evidence.sh create "$CASE" "$OUT/SHA256SUMS"
```

Verify with `bash /lab-tools/hash-evidence.sh verify "$CASE" "$OUT/SHA256SUMS"`. Never put the checksum manifest in the evidence source directory. A matching SHA-256 digest supports a claim that bytes did not change between checks; it does not prove that a file is safe, authentic or correctly acquired.

### SSH authentication

```bash
AUTH="$CASE/logs/auth.log"
grep -nE 'sshd\[[0-9]+\]: (Failed password|Accepted (password|publickey))' "$AUTH"
bash /lab-tools/ssh-auth-summary.sh "$AUTH" "$OUT"
```

The script handles OpenSSH's `for invalid user admin` and `for deploy` record formats by locating the `for` and `from` markers. Four failed attempts followed by an accepted key from the same synthetic source is an investigation lead, not proof the key was unauthorized.

### Nginx access logs

```bash
WEB="$CASE/logs/nginx_access.log"
grep -nE '"(GET|POST|HEAD) ' "$WEB" | head -n 20
awk '{
  source=$1
  time_end=index($0, "] \"")
  if (!time_end) next
  request=substr($0, time_end + 3)
  request_end=index(request, "\" ")
  if (!request_end) next
  request_line=substr(request, 1, request_end - 1)
  split(request_line, fields, " ")
  response=substr(request, request_end + 2)
  split(response, status_fields, " ")
  if (status_fields[1] == "401" || status_fields[1] == "403")
    print source, fields[1], fields[2], status_fields[1]
}' "$WEB"
bash /lab-tools/nginx-access-summary.sh "$WEB" "$OUT"
```

The access-summary script locates the closing timestamp and quoted request, then reads the HTTP status after that request; this avoids relying on AWK whitespace fields that shift because both the timestamp and request contain spaces. Verify the actual Nginx `log_format` before reusing this parser. A 401, 403 or 404 alone does not prove malicious intent.

### JSONL and timeline correlation

```bash
jq -c 'select(.source_ip == "198.51.100.35") | {timestamp,event,username,path,result}' "$CASE/logs/application.jsonl"
python3 /lab-tools/correlate-incident.py --evidence "$CASE" --year 2026 --window-minutes 10 --output-dir "$OUT/correlation"
```

The script parses syslog timestamps using the case's explicit year and UTC metadata, Nginx's offset-bearing timestamps, and JSONL ISO-8601 timestamps. It validates addresses, groups by source, sorts events and uses a sliding window to find the maximum SSH failure burst. It checks whether an accepted SSH event follows the burst in the chosen window and counts related HTTP denials and application events. The output includes JSON, Markdown, evidence line references and malformed-record counts. A correlation is not proof of a common actor; validate account ownership, key fingerprint, approved changes, endpoint telemetry and collection completeness.

### Offline packet analysis

```bash
PCAP="$CASE/network/IR-2026-014.pcap"
tshark -r "$PCAP" -q -z io,phs
tshark -r "$PCAP" -Y 'dns || http' -T fields -E header=y -E separator=$'\t' -E quote=d -e frame.time_utc -e ip.src -e ip.dst -e dns.qry.name -e http.request.method -e http.request.uri -e http.response.code
bash /lab-tools/pcap-summary.sh "$PCAP" "$OUT"
```

`-r` reads the saved capture and does not open a live interface. `-Y` is a Wireshark display filter. The nine-frame PCAP contains a DNS exchange, TCP handshake, HTTP GET `/admin` with a 401 and GET `/robots.txt` with a 404. It contains no SSH packets. Absence from a small capture is not proof that an event did not occur.

### In-range service inventory only

```bash
bash /lab-tools/nmap-office-inventory.sh "$OUT/port-scan"
```

The script uses the fixed Compose service aliases `web` and `records`, checks that they resolve on the internal lab DNS and then uses `-sT` TCP connect scanning, limited service detection and conservative timeouts. It does not accept arbitrary user-supplied targets. A responding port is not automatically a vulnerability.

## Professional reporting

Separate observed facts (file, line, timestamp and command), interpretation and alternative explanations, confidence and its basis, potential impact, missing evidence, and proportionate next action. Never attribute an address to a person or country using synthetic records. A successful SSH key authentication is not an intrusion unless the key, account, source and timing are shown to be unauthorized.

## Beginner case CQ-IR-004 — SSH authentication and web access triage

A smaller starter dataset is bundled at `labs/real-world/evidence/auth-incident/` and copied into the existing shared analyst image at `/lab/evidence/CQ-IR-004`. It is not a second Compose environment. Start Office Network, enter the existing analyst workstation and follow `labs/real-world/workflows/auth-incident.md`. The case introduces integrity verification, line counts, GNU Awk aggregation by source/account, Nginx status review, a Python JSON summary and careful separation of observations from hypotheses. The script and tests are part of the root test suite. This complements the richer IR-2026-014 evidence set.

## Professional reporting

Separate observed facts (file, line, timestamp and command), interpretation and alternative explanations, confidence and its basis, potential impact, missing evidence, and proportionate next action. Never attribute an address to a person or country using synthetic records. A successful SSH key authentication is not an intrusion unless the key, account, source and timing are shown to be unauthorized.

## Additional professional tools and workflows

The shared analyst image now includes Git, ripgrep, SQLite and YARA in addition to Bash/GNU tools, Python, Nmap, TShark and tcpdump. The local `tool-inventory.py` reports actual executable presence/version and distinguishes required workstation tools from optional tools. New offline scripts provide candidate IOC extraction with source-line references and transparent synthetic vulnerability triage.

A harmless YARA training rule under the IR-2026-014 evidence tree matches a training marker only. A match does not establish malware or execution. The synthetic vulnerability-management register uses invented SIM identifiers and synthetic KEV/EPSS fields; use current authoritative feeds and vendor advisories for real tickets.

For full workflows and job-oriented artifacts, read:
- `PROFESSIONAL_TOOLKIT.md` — bundled vs optional tools and authoritative references.
- `labs/professional-workflows/README.md` — SOC/DFIR, web, network and vulnerability-management command sequences.
- `labs/professional-workflows/report-templates/` — incident, security-finding, chain-of-custody, exception and cloud IAM templates.
- `PROFESSIONAL_PORTFOLIO_GUIDE.md` — role-based portfolio projects and review standards.
