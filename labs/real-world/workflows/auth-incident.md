# Workflow: investigate SSH authentication activity with real Linux tools

## 0. Prepare and preserve

Inside the disposable analyst container:

```bash
cd /evidence/auth-incident
pwd
find . -maxdepth 1 -type f -printf '%f\t%s bytes\n' | sort
sha256sum -c SHA256SUMS
mkdir -p /work/output/CQ-IR-004
date -u --iso-8601=seconds | tee /work/output/CQ-IR-004/analysis-started-utc.txt
```

Explain each command:
- `cd` changes the shell's current working directory.
- `pwd` prints the absolute current directory.
- `find` traverses the directory tree; `-maxdepth 1` limits traversal to this directory; `-printf` formats path and size.
- `sort` orders the inventory for repeatable comparison.
- `sha256sum -c` verifies each file against the supplied manifest.
- `tee` writes standard input to both the terminal and a file.

If checksum verification fails, stop and record the mismatch. Do not edit the source evidence.

## 1. Establish event counts

```bash
grep -c 'Failed password' auth.log
grep -c 'Accepted publickey' auth.log
grep -nE 'Failed password|Accepted publickey|session opened|Connection closed' auth.log
```

Understand the difference:
- `grep -c` counts matching lines, not necessarily unique sessions or people.
- `-n` prints line numbers.
- `-E` enables extended regular expressions.
- One event line may represent one authentication attempt; log completeness is not guaranteed.

## 2. Extract source addresses from failed password records

```bash
awk '
/Failed password/ {
    for (i = 1; i <= NF; i++) {
        if ($i == "from") {
            source = $(i + 1)
            failures[source]++
        }
    }
}
END {
    for (source in failures)
        printf "%5d %s\n", failures[source], source
}' auth.log | sort -nr
```

Algorithm:
1. Read one input record at a time.
2. Ignore records that do not contain the exact phrase `Failed password`.
3. Iterate through whitespace-separated fields.
4. When the field `from` is found, treat the following field as the source address.
5. Increment that address's counter.
6. Print the counters and sort numerically in descending order.

Limitations: this parser is tailored to the supplied OpenSSH message format. Production log formats vary; malformed or alternate messages may not contain the same field sequence. Validate against the actual daemon version and preserve unparsed records for review.

## 3. Count failed attempts by account

```bash
awk '
/Failed password/ {
    if ($0 ~ /invalid user/) {
        for (i = 1; i <= NF; i++)
            if ($i == "user") account = $(i + 1)
    } else {
        for (i = 1; i <= NF; i++) {
            if ($i == "for") {
                account = $(i + 1)
                break
            }
        }
    }
    if (account != "") attempts[account]++
}
END {
    for (account in attempts)
        printf "%5d %s\n", attempts[account], account
}' auth.log | sort -nr
```

Explain why the invalid-user and known-user messages have different wording. Do not assume that an account name in a failed attempt exists on the system.

## 4. Correlate successful authentication

```bash
grep -E 'Accepted (publickey|password)|session opened' auth.log
```

For the supplied case, compare the successful source address with the sources in the failed-event summary. A nearby timestamp is not proof of causation. Check account, authentication method, source, session-open record and key fingerprint.

## 5. Review web access records

```bash
awk '$9 >= 400 { print }' nginx_access.log
awk '{print $1}' nginx_access.log | sort | uniq -c | sort -nr
grep -nE 'POST /login|/\.env|/admin|/login' nginx_access.log
```

Field assumptions: this particular Nginx combined-style log has the HTTP status in field 9 and client address in field 1. Quoted request fields contain spaces, so naive whitespace splitting is not a general-purpose parser for every access-log format. Use a parser that understands the configured log format for production investigations.

A 404 for `/.env` shows the request was logged with a not-found status; it does not prove that a secret file was disclosed. A 401 indicates the application/server reported unauthorized for that request; it does not identify the human behind the source address.

## 6. Produce a defensible report

Create `/work/output/CQ-IR-004/findings.md` containing:
- Scope and evidence filenames.
- Hash verification result.
- Exact commands and tool versions.
- Failed attempts by source and account.
- Successful authentication event details.
- Web requests and response codes.
- Observed facts, inferences and unknowns in separate sections.
- Additional evidence requested (identity provider logs, full journal, application authentication logs, endpoint telemetry, firewall records, clock status and account/key ownership).
- Limitations and confidence.

Do not label the host compromised solely from this evidence. The exercise is about defensible interpretation, not guessing the intended story.
