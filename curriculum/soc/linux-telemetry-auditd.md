# SOC Analyst: Linux telemetry, authentication logs, journald and auditd

**Execution boundary:** start with read-only commands on the disposable Linux target. Audit-rule changes belong inside cq-linux-target and must be removed after the practical. Do not weaken logging or change security policy on Kali or a production endpoint.

## Short forms you may see in this module

You do not need to know these before you begin. Use this table when a short form appears in the instructions. The [CyberQuest beginner dictionary](../../docs/BEGINNER_GLOSSARY.md) explains more terms.

| Short form | Full name and simple meaning |
|---|---|
| **IP** | **Internet Protocol** — The addressing system used to send data between computers and networks. |
| **NAT** | Network Address Translation — A method a router can use to translate addresses between networks. |
| **SOC** | **Security Operations Center** — The team that monitors activity and investigates security alerts. |
| **SSH** | **Secure Shell** — A secure way to sign in to and manage another computer over a network. |
| **SUID** | Set User ID — A Linux file permission bit that can make a program run with the file owner's identity. |
| **UTC** | **Coordinated Universal Time** — A common time reference used to compare events across locations. |
| **VM** | **Virtual Machine** — A computer created in software that runs inside another computer. |

## Learning outcomes

You will:
1. distinguish journald, rsyslog, authentication logs, auditd and application logs;
2. identify the actual log source used by the installed Linux distribution;
3. filter journal entries by service, time, boot and priority;
4. interpret SSH and sudo records and recognise missing fields;
5. inspect auditd status, backlog and rule coverage;
6. create a temporary audit rule for a harmless file;
7. correlate login, privilege, process and file-change records;
8. configure an appropriate Wazuh collection source and verify ingestion.

## Technical model — where Linux logs come from

Linux does not have one universal event log file. A host may use several systems:

- **systemd-journald:** receives structured events from the kernel, services and applications. It can store data persistently or only in volatile runtime storage.
- **rsyslog/syslog-ng:** receives, filters and forwards system/application messages. It may write files under /var/log.
- **Authentication logs:** commonly /var/log/auth.log on Debian-derived systems or /var/log/secure on Red Hat-derived systems. Some machines rely primarily on journald.
- **auditd:** records security-relevant system events selected by audit rules, including identity, syscall, file access and policy changes.
- **Application logs:** service-specific logs from SSH, web servers, databases, package managers or custom software.
- **Endpoint agent logs:** Wazuh or another agent's own diagnostics. These prove what the agent attempted to collect, not necessarily what the source system recorded.

A missing file does not mean an event did not happen. It may mean the host uses another logging backend, the service logs to journald, retention expired, permissions block access or the event source was not configured.

### Time and record structure

A journal entry can contain:
- timestamp and boot ID;
- unit or process name;
- PID and UID;
- message text;
- priority;
- structured fields such as _SYSTEMD_UNIT and SYSLOG_IDENTIFIER.

Audit records can contain multiple lines sharing one audit event serial number. A single action may generate SYSCALL, PATH, CWD and PROCTITLE records. Read the full event group rather than treating one line as the entire action.

## Lesson 1 — Discover log sources and investigate authentication

### Beginner checkpoint — discover the log sources that really exist

**Where:** inside the disposable `cq-linux-target` VM, initially as the normal user. `hostnamectl` identifies the guest; `date -u` and `timedatectl` record time; `systemctl is-active` reports whether journald, rsyslog and auditd are active; `journalctl --disk-usage` shows stored journal size; `journalctl --list-boots` lists retained boot sessions.

For `systemctl is-active`, expect words such as `active`, `inactive` or `unknown`. An inactive service or missing `/var/log/auth.log` is a collection gap to record, not proof that no login occurred. SSH may be called `ssh` or `sshd`; use `systemctl list-units` to discover the actual unit before filtering the journal. Empty `journalctl` output may mean the service name or time range was wrong, retention expired, or the event was not recorded.

### Find where the Linux computer records activity

Telemetry means information a computer records about what happened. Linux can keep it in the system journal and in text files such as authentication logs.

Run these on the disposable Linux target:

~~~bash
hostnamectl
date -u --iso-8601=seconds
timedatectl status
systemctl is-active systemd-journald
systemctl is-active rsyslog
systemctl is-active auditd
journalctl --disk-usage
journalctl --list-boots
~~~

- hostnamectl identifies the computer.
- date records the time using UTC.
- timedatectl shows timezone and clock status.
- systemctl is-active checks whether the named background service is running. It normally prints active or inactive.
- journalctl --disk-usage shows how much disk space the journal uses.
- journalctl --list-boots lists the boot sessions whose logs are available.

The three service checks tell you which logging services are active; they do not prove that each log source contains the event you need. If a service is inactive, record that as a telemetry gap rather than assuming the event did not happen.

Next, find the actual SSH service unit. Depending on the Linux distribution, it may be named ssh or sshd. Use the lesson's list-unit-files command to see the installed name, then inspect only the one that exists.

The journal filters use --since to select a time period, -u to select one service, -p to select a severity level, and -b 0 to select the current boot. If the result is empty, check the unit name, time window and whether the service was active during that period.

Some distributions also write authentication records to /var/log/auth.log or /var/log/secure. The lesson checks which file exists before reading it. If neither file is present, use journald and note the difference; do not create a fake log file.


### Command walkthrough — identify the host, boot and logging services

On cq-linux-target:

~~~bash
hostnamectl
date -u --iso-8601=seconds
timedatectl status
systemctl is-active systemd-journald
systemctl is-active rsyslog
systemctl is-active auditd
journalctl --disk-usage
journalctl --list-boots
~~~

- is-active returns the service state such as active, inactive or unknown.
- --disk-usage reports the amount of disk used by journal files.
- --list-boots lists retained boot sessions. The index 0 is the current boot; older boots have negative indexes.

The output differs by distribution and installed services. Record what exists instead of assuming rsyslog and auditd are both present.

### Find the SSH service's real unit name

~~~bash
systemctl list-units --type=service --all | grep -Ei 'ssh|sshd'
systemctl status ssh --no-pager
systemctl status sshd --no-pager
~~~

One of the service names may not exist. A failed status for the unused name is not evidence of an SSH service failure. Use the unit that actually appears as loaded.

### Filter journal records

~~~bash
sudo journalctl -u ssh --since "1 hour ago" --no-pager
sudo journalctl --utc -p warning..alert --since today --no-pager
sudo journalctl -b 0 -n 50 --no-pager
sudo journalctl -k -n 30 --no-pager
~~~

- -u selects a systemd unit.
- --since sets a time boundary.
- --utc normalises displayed timestamps to UTC.
- -p filters priority. warning..alert selects warning and more urgent levels.
- -b 0 selects the current boot.
- -n 50 returns only the last 50 matching entries.
- -k selects kernel messages.

If your SSH service is sshd, replace ssh with sshd.

### Inspect file-based authentication logs

~~~bash
if test -r /var/log/auth.log; then
  sudo tail -n 40 /var/log/auth.log
elif test -r /var/log/secure; then
  sudo tail -n 40 /var/log/secure
else
  echo "No readable auth.log or secure file; inspect journald and rsyslog configuration."
fi
~~~

test -r checks whether a file exists and is readable by the current command context. tail -n 40 limits the display. The command deliberately does not create a missing file.

### Read a representative SSH record

A representative OpenSSH failure can resemble:

~~~text
sshd[2418]: Failed password for invalid user demo from 192.168.77.10 port 51124 ssh2
~~~

Interpretation:
- sshd is the process that wrote the message.
- [2418] is the process ID.
- invalid user demo means the account name was not recognised by that host.
- from 192.168.77.10 is the source address as observed by the SSH server.
- port 51124 is the client's ephemeral source port.
- ssh2 identifies the SSH protocol version.

This line alone does not identify the human operator. The source IP may be a NAT gateway, jump host or other intermediary.

### Guided practical — one failed and one successful lab login

Use only your own cq-linux-target guest and a second disposable client VM on the private CyberQuest network. Confirm the target address first:

~~~bash
ip -br addr
ip route
ss -lntp | grep ':22'
~~~

From the client, make one intentionally incorrect password attempt for the synthetic test account, then one correct attempt. Do not perform a password-guessing loop. Return to cq-linux-target and inspect the SSH service records in the time window. Record:
- source address and client port;
- account name and whether it exists;
- failure/success message;
- authentication method;
- event timestamp and timezone;
- any corresponding session or process evidence.

If password authentication is disabled, do not enable it on a normal host just to force the exercise. Use the SSH key-based lesson or the synthetic records instead.

## Lesson 2 — Auditd and privilege/file-change telemetry

### Beginner checkpoint — watch one harmless file and read the audit event

**Where:** inside `cq-linux-target`; use `sudo` only for audit service/rule operations and for creating the root-owned practice marker. `auditctl -s` shows subsystem status and lost-event count; `auditctl -l` lists current rules. Create only `/opt/cq-lab/marker.txt` using the supplied `install` commands and confirm it with `stat`.

The temporary rule uses `-a always,exit` to evaluate relevant system calls when they finish, `-F path=` to limit it to the one marker file, `-F perm=wa` to watch writes and attribute changes, and `-k` to assign a searchable label. After the harmless `printf`, `chmod` and `chown` changes, `ausearch -k cq_lab_marker` should return one or more records. Related SYSCALL/PATH/CWD records can share an event serial number. Read the whole event group to identify the process, UID, file and operation. A non-zero lost-event count means the evidence may be incomplete.

### Understand what Auditd watches

Auditd is the Linux audit service. It can record selected security-relevant actions such as a file being changed. It records events according to configured rules; it does not automatically record every action on the computer.

First, inspect the audit service and existing rules:

~~~bash
sudo systemctl status auditd --no-pager
sudo auditctl -s
sudo auditctl -l
~~~

- systemctl status shows whether the audit service is running.
- auditctl -s displays the current audit subsystem status, including whether it is enabled and whether events have been lost.
- auditctl -l lists the active audit rules.

The file exercise creates a harmless marker under /opt/cq-lab. install -d creates the directory with the named owner, group and permissions. install -o, -g and -m create an empty file owned by root with the stated mode. stat then checks the result. These changes belong only in the disposable CyberQuest Linux VM.

The temporary audit rule watches that exact file:

~~~bash
sudo auditctl -a always,exit -F path=/opt/cq-lab/marker.txt -F perm=wa -k cq_lab_marker
sudo auditctl -l | grep cq_lab_marker
~~~

- -a always,exit adds a rule that checks relevant system calls when they exit.
- -F path selects the exact file.
- -F perm=wa watches write and attribute changes.
- -k gives the rule a label that makes it easier to search.
- auditctl -l lists rules; grep keeps the one with the matching label.

The harmless printf/tee command appends a marker line to the file. chmod changes its mode and chown changes its ownership. These are deliberate changes to the practice marker only. Then use ausearch with the rule key to find the records. Look for the time, process, account identity, operation and result.

Remove only the temporary rule after the exercise. Confirm it no longer appears in auditctl -l. Do not disable auditd or remove unrelated rules.


### Audit subsystem status

~~~bash
sudo systemctl status auditd --no-pager
sudo auditctl -s
sudo auditctl -l
~~~

- auditctl -s reports enabled state, backlog, lost-event count and other kernel audit status.
- auditctl -l lists loaded audit rules.

If auditd is not installed, install it only in the disposable Debian/Ubuntu guest using its package manager. Confirm the distribution first with cat /etc/os-release.

### Create a harmless watched file

~~~bash
sudo install -d -o root -g root -m 0755 /opt/cq-lab
sudo install -o root -g root -m 0644 /dev/null /opt/cq-lab/marker.txt
stat -c '%A %a %U:%G %n' /opt/cq-lab/marker.txt
~~~

install -d creates the directory. The second install creates an empty file with a fixed owner, group and permission mode. stat -c prints symbolic permissions, numeric mode, owner/group and path.

### Add a temporary audit rule

~~~bash
sudo auditctl -a always,exit -F path=/opt/cq-lab/marker.txt -F perm=wa -k cq_lab_marker
sudo auditctl -l | grep cq_lab_marker
~~~

- -a always,exit adds a rule evaluated on system-call exit.
- -F path selects the exact file.
- -F perm=wa records write and attribute-change access.
- -k assigns the searchable key cq_lab_marker.

This is a runtime rule. It is not persistent across reboot. Apply it only after the file exists and confirm that the exact rule appears in auditctl -l.

### Generate auditable changes

~~~bash
printf '%s\n' 'CyberQuest audit training marker' | sudo tee -a /opt/cq-lab/marker.txt
sudo chmod 0600 /opt/cq-lab/marker.txt
sudo chown root:root /opt/cq-lab/marker.txt
~~~

The commands append harmless text, change the mode and set the owner. They change only the training marker inside the disposable VM.

### Search and interpret the audit event

~~~bash
sudo ausearch -k cq_lab_marker --start recent -i
sudo aureport -f -i
sudo auditctl -s
~~~

- ausearch -k filters events by key.
- --start recent limits the time range.
- -i interprets numeric fields where possible.
- aureport -f summarises file-related audit records.
- A non-zero lost value in auditctl -s means events were dropped and the evidence may be incomplete.

Audit event output may include SYSCALL, PATH, CWD and PROCTITLE records with a shared serial number. Correlate the records by event serial and timestamp. Identify the syscall, process, executable, UID, effective UID, object path and result.

### Remove only the temporary rule

~~~bash
sudo auditctl -d always,exit -F path=/opt/cq-lab/marker.txt -F perm=wa -k cq_lab_marker
sudo auditctl -l | grep cq_lab_marker || echo "Temporary audit rule removed"
~~~

The delete command must match the rule added. Do not use auditctl -D because it deletes all loaded audit rules, not just this exercise's rule.

### Guided practical — trace a file change to an actor

1. Preserve the output of auditctl -s and auditctl -l before the test.
2. Add the single-file watch.
3. Append a line to marker.txt and change its mode.
4. Query the event group by key.
5. Identify the process, UID, file path and action.
6. Remove the exact temporary rule.
7. Confirm the remaining audit rules are unchanged.

## Lesson 3 — Correlate authentication, privilege and endpoint collection

### Beginner checkpoint — correlate sources and verify the Wazuh copy

**Where:** run local Linux timeline commands inside `cq-linux-target`; configure the Wazuh agent only on the endpoint where it is installed; verify ingestion in the Wazuh dashboard on the SOC host. Replace the sample dates with the actual time window of your own test, in the timezone you record. `journalctl --utc` normalises journal display times; `ausearch` returns audit events; `last -ai` lists sign-in history; `ps --forest` displays process parent/child relationships; `ss -tupna` is a current socket snapshot, not historical evidence.

Adding a `localfile` entry to the agent XML does not prove collection. Validate the XML, restart the agent only after a safe backup, inspect its log for the monitored path, then generate a new harmless marker. Search for that exact marker in the dashboard. If it exists locally but not in Wazuh, investigate the agent connection, parsing, time range and indexer before claiming ingestion.

### Build a timeline from more than one source

A timeline is a list of events sorted by time. It helps you see what happened first and which actions may be related.

The lesson combines:
- journal entries for logins and service messages;
- audit records for the watched file change;
- last output for sign-in sessions;
- process information for programs that were running.

The commands use the same time window. Use UTC when comparing times from multiple computers. ausearch can display interpreted records with -i, which makes numeric fields easier to read. A record may identify a user by a numeric identifier; compare that with the account list rather than guessing.

When Wazuh collection is introduced, the lesson explains how to add a custom log file to an agent. An agent is a small program installed on an endpoint that sends selected information to the monitoring server. Adding a file path to the agent configuration does not prove the records arrived. Generate the harmless marker and check both the agent log and the Wazuh dashboard for the matching event.

Your timeline should list the source, UTC time, account, action, result and confidence. If one source was not enabled, say so. A missing record is not automatically proof that the action did not occur.


### Build a local timeline

Use the same UTC time window across:
- SSH authentication events;
- sudo records;
- auditd events;
- journal service events;
- process/socket snapshots;
- Wazuh alert and raw event records.

On the endpoint:

~~~bash
sudo journalctl --utc --since "2026-12-30 09:00:00" --until "2026-12-30 09:30:00" --no-pager
sudo ausearch -ts 09:00:00 -te 09:30:00 -i
sudo last -ai | head -n 20
ps -eo pid,ppid,user,lstart,cmd --forest | head -n 40
~~~

Replace the example time window with your actual test time. Record the endpoint timezone and clock status. PID values can be reused; correlate them with timestamps, process paths and user identity.

### Wazuh collection of a custom file

When Wazuh is installed, a file does not automatically become a monitored source. Add the exact test file to the Linux agent's ossec.conf inside the top-level ossec_config element:

~~~xml
<localfile>
  <location>/opt/cq-lab/marker.txt</location>
  <log_format>syslog</log_format>
</localfile>
~~~

For a single-line text file, syslog is a suitable line-oriented format. Save the file and restart the agent, then inspect its own log for the monitored path. A Wazuh agent reporting Active is not proof that this new source is indexed. Generate a fresh marker, search it in the Wazuh dashboard and compare the local file with the indexed event.

### Independent task

Build a timeline that connects:
1. a failed SSH attempt;
2. a successful SSH login;
3. a sudo command;
4. the audit record for the marker file change;
5. the corresponding Wazuh event, if collection is configured.

For each step, name the source, event time, timezone, principal, host and evidence reference. State whether the link is direct or inferred.

### Defensive connection

Linux permission, SUID, capability and service changes from the Penetration Testing path should produce meaningful evidence. The SOC analyst must know whether auditd, journald and Wazuh were actually configured to capture the behaviour. A missing event is a telemetry gap until the source and parser are validated.

### Evidence and cleanup

Export the minimum required journal/audit window, hash the export and preserve the exact rule text used. Remove the temporary audit rule. Remove the marker file only after evidence is preserved and the case owner approves. Restore the VM snapshot if a clean starting point is required. Do not clear authentication or audit logs.

## References

- Linux audit subsystem: auditctl and ausearch manual pages on the installed distribution.
- Wazuh log collection: https://documentation.wazuh.com/current/user-manual/capabilities/log-data-collection/configuring-log-collection/configuration.html
- systemd journal: https://www.freedesktop.org/software/systemd/man/latest/journalctl.html
