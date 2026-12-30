# SOC Analyst: Linux telemetry, authentication logs, journald and auditd

**Execution boundary:** first use read-only commands on the disposable Linux target. Audit-rule changes belong inside that VM and should be recorded before/after. Do not weaken logging on Kali or a production endpoint.

## Learning outcomes

Identify Linux log sources, understand journald/syslog, investigate SSH/sudo events, read auditd records, correlate file/process changes and recognise telemetry gaps.

## Technical model

Linux telemetry may come from systemd-journald, rsyslog, application logs, auditd, package managers, process accounting, firewall logs and remote endpoint agents. Not every system enables every source. Some services log to journald; others write under /var/log. Logs may rotate or be forwarded, and retention can be shorter than the investigation window.

Authentication logs commonly record accepted/failed logins, service name, username, source address and process ID. sudo records the command and invoking user depending on configuration. auditd can record system calls, file access and identity changes under explicit rules. Logging configuration has cost: excessive rules can create noise and storage pressure; inadequate rules leave investigation gaps.

## Lesson 1 — Find the source and inspect authentication records

### Command walkthrough — Linux target VM, normal user

~~~bash
journalctl --list-boots
journalctl -u ssh -n 50 --no-pager
grep -Ei 'failed|accepted|sudo' /var/log/auth.log | tail -n 30
~~~

- --list-boots lists retained boots with identifiers.
- -u filters by systemd unit.
- -n 50 returns the most recent 50 entries.
- grep -E enables extended regular expressions; -i ignores case.
- tail -n 30 limits the displayed window.

On some Linux distributions authentication events are in /var/log/secure or only in the journal. If auth.log does not exist, inspect the journal and logging configuration rather than creating an empty file and claiming there were no events.

### Guided practical

Generate one failed SSH attempt and one successful test login to your own VM. Inspect the event source and record timestamp, account, source address and result. Preserve the actual time zone.

## Lesson 2 — auditd, sudo and file change telemetry

Check whether auditd is installed and running:

~~~bash
systemctl status auditd --no-pager
sudo auditctl -s
sudo ausearch -m USER_AUTH,USER_LOGIN,USER_CMD -ts recent
~~~

- auditctl -s displays audit subsystem status.
- ausearch selects records by message type and time.
- -ts recent selects recent events.

Access may require sudo because the audit log is sensitive. Do not disable auditing to make a test easier.

A controlled file watch can be added to a disposable VM:

~~~bash
sudo auditctl -w /opt/cq-lab -p wa -k cq_lab_change
sudo ausearch -k cq_lab_change -ts recent -i
~~~

- -w selects the file/directory path to watch.
- -p wa records write and attribute changes.
- -k assigns a searchable key.
- ausearch -k filters on that key.
- -i interprets numeric fields into human-readable values.

This is a temporary runtime rule. Auditctl syntax and filesystem support can differ by release. Confirm the path exists and is inside the lab VM. For persistent rules, follow the distribution's audit rules documentation and do not edit system policy on your Kali host.

### Guided practical

1. Create a file inside /opt/cq-lab on the disposable target.
2. Add the temporary audit watch.
3. Change the file mode and owner in the VM.
4. Query the audit events.
5. Identify the process/actor, object path, permission change and timestamp.
6. Remove the temporary rule when the exercise is complete.

## Lesson 3 — Correlate identity, process and service telemetry

### Technical model

An authentication success is a starting point, not a complete story. Correlate it with session creation, sudo, process execution, service changes and outbound connections. PID values can be reused; pair them with timestamps, executable paths and user identity. A missing event may indicate that telemetry was not configured or was rotated, not that the action did not happen.

### Independent task

Build a timeline of your SSH login, sudo command and file change. Record where each event came from and whether the time is local or UTC. Identify any missing process telemetry and propose a collection improvement.

### Defensive connection

The same Linux permissions and SUID/capability changes taught in the Pentest path should generate audit or endpoint events. The SOC analyst should compare expected and observed events and help improve the rule coverage.

### Evidence and cleanup

Export only the small audit/journal window needed for the exercise. Hash the export. Remove the temporary audit rule with the exact path/key used and verify the rule is gone. Revert the VM snapshot if the lab requires a clean baseline.
