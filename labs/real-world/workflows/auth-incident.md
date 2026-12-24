# Workflow: investigate SSH authentication with actual GNU/Linux tools

## 1. Preserve and verify

```bash
cd /evidence/auth-incident
pwd
find . -maxdepth 1 -type f -printf '%f\t%s bytes\n' | sort
sha256sum -c SHA256SUMS
mkdir -p /work/output/CQ-IR-004
date -u --iso-8601=seconds | tee /work/output/CQ-IR-004/analysis-started-utc.txt
```

Do not edit evidence. If a checksum fails, stop and document it. `find` traverses the directory; `-maxdepth 1` prevents recursion; `-printf` formats the name and size. `tee` duplicates standard input to the terminal and a file.

## 2. Count and inspect authentication events

```bash
grep -c 'Failed password' auth.log
grep -c 'Accepted publickey' auth.log
grep -nE 'Failed password|Accepted publickey|session opened|Connection closed' auth.log
```

A line count is not a count of unique people or sessions. Preserve line-level evidence.

## 3. Count failures by source using GNU Awk

```bash
awk '
/Failed password/ {
    for (i = 1; i <= NF; i++)
        if ($i == "from") failures[$(i+1)]++
}
END {
    for (ip in failures)
        printf "%5d %s\n", failures[ip], ip
}' auth.log | sort -nr
```

The algorithm processes each record, finds the literal field `from`, increments the following field as the source address, prints counts and sorts numerically descending. It is tailored to the supplied OpenSSH message shape; inspect unmatched lines and adapt parsers to the actual deployed version.

## 4. Count by account

```bash
awk '
/Failed password/ {
    for (i = 1; i <= NF; i++) {
        if ($i == "for") {
            if ($(i+1) == "invalid" && $(i+2) == "user")
                account = $(i+3)
            else
                account = $(i+1)
            break
        }
    }
    if (account != "") attempts[account]++
}
END {
    for (account in attempts)
        printf "%5d %s\n", attempts[account], account
}' auth.log | sort -nr
```

Invalid-user and known-user messages differ. A username in a failed attempt does not prove that the account exists.

## 5. Inspect Nginx access evidence

```bash
awk '$9 >= 400 { print }' nginx_access.log
awk '{print $1}' nginx_access.log | sort | uniq -c | sort -nr
grep -nE 'POST /login|/\.env|/admin|/login' nginx_access.log
```

This sample uses a conventional combined-style format where field 9 is the status and field 1 is the client address. Whitespace splitting is not a general parser for arbitrary quoted log formats. Use a parser matching the server's configured log format in production.

A 404 for `/.env` is a logged not-found response, not proof of disclosure. A 401 is an authentication response, not an attribution.

## 6. Generate a reproducible JSON summary

```bash
python3 /opt/cyberquest/analyze_auth_incident.py \
  --auth auth.log --nginx nginx_access.log \
  --output /work/output/CQ-IR-004/report.json
jq '.auth.failed_by_source, .auth.failed_by_account, .auth.accepted_events' \
  /work/output/CQ-IR-004/report.json
```

The Python parser is deliberately scoped to these supplied formats and reports unparsed candidate events. It does not decide whether compromise occurred.

## 7. Write the analyst conclusion

Separate observed facts, inferences and unknowns. State exact evidence paths, hashes, command lines, tool versions, collection time and limitations. Request application authentication logs, identity-provider records, endpoint telemetry, firewall records, key ownership and clock-offset evidence before making a compromise determination.

The raw OpenSSH sample uses traditional syslog timestamps without year or timezone. The case window is contextual metadata; real investigations must normalize timestamps only after verifying source timezone, year and clock offset.
