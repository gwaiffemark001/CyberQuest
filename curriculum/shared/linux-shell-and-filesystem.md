# Linux operating system, filesystem and Bash

**Execution boundary:** all commands in this module run in your real Kali terminal as your normal user unless a step explicitly says otherwise. File and permission changes are restricted to `~/cyberquest-practice`. Do not practise destructive commands against `/`, `/etc`, `/usr`, your personal home files or the CyberQuest repository.

## Learning outcomes

Explain the relationship between the kernel, shell, terminal and process; navigate the filesystem; read manuals; understand command syntax, quoting, globbing, redirection and pipelines; inspect files and permissions; and diagnose basic process/service behaviour.

## Technical model

Linux is a kernel plus user-space programs and services. The kernel manages processes, memory, devices, filesystems and networking. A shell such as Bash is a program that reads commands, expands variables and globs, performs redirection and starts other programs. A terminal emulator displays input/output; it is not the shell itself.

A command line has a program name, options, operands and sometimes redirections or pipelines. For example, `grep -n "failed" auth.log` runs `grep`, uses `-n` to print line numbers, searches for the literal pattern `failed` and reads `auth.log`. Options change matching, output, recursion, case sensitivity or scope.

Linux presents many resources through a filesystem tree. `/` is the root of the tree; `/home` contains user home directories; `/etc` holds configuration; `/var/log` commonly stores logs; `/usr` contains installed software and shared resources; `/tmp` is temporary space. A file path is either absolute (starts at `/`) or relative to the current directory.

## Lesson 1 — Terminal, shell, commands and paths

### Learning outcomes

Identify your shell, current user and working directory. Read manual pages and use absolute/relative paths safely.

### Command walkthrough — Kali host, normal user

```bash
whoami
id
pwd
printf 'Configured shell: %s\n' "$SHELL"
printf 'PATH=%s\n' "$PATH"
type -a ls grep python3
```

- `whoami` prints the effective username.
- `id` shows user ID (UID), primary group and supplementary groups.
- `pwd` prints the current working directory.
- `$SHELL` is an environment variable containing the configured login shell; the current running shell can differ.
- `PATH` is a colon-separated search list used to find executables.
- `type -a` shows matching aliases, functions and binaries in lookup order.

Read a manual:

```bash
man ls
ls --help
```

Inside `man`, search with `/pattern` and quit with `q`. The help summary is short; the manual explains details and edge cases.

Create a safe workspace:

```bash
mkdir -p ~/cyberquest-practice/linux
cd ~/cyberquest-practice/linux
pwd
```

`~` expands to your home directory. `-p` creates missing parent directories and does not fail if the directory already exists. The displayed absolute path should end in `/cyberquest-practice/linux`.

### Worked example

If the current directory is `/home/student`, then `cd Documents` moves to `/home/student/Documents` if it exists. `cd /var/log` moves to the absolute path regardless of the starting directory. `cd ..` moves to the parent. `cd -` returns to the previous directory.

### Guided practical

Create `files`, `logs` and `reports` beneath the practice directory. Use `pwd` to confirm every location. Create an empty file with `touch notes.txt`, then inspect it with `ls -l` and `stat notes.txt`.

### Independent task

Explain the difference between `.`, `..`, `~`, an absolute path and a relative path. Demonstrate each one without leaving the practice directory.

## Lesson 2 — Files, streams, quoting, redirection and text processing

### Technical model

A process normally has three standard streams: standard input (file descriptor 0), standard output (1) and standard error (2). The terminal displays output, but the shell can redirect a stream to a file or another command. A pipe connects the output of one process to the input of another.

- `>` replaces a file with standard output.
- `>>` appends standard output.
- `2>` redirects standard error.
- `2>&1` sends standard error to the same destination as standard output at that point in the command.
- `|` pipes standard output to the next program.
- Single quotes preserve literal characters; double quotes still expand variables and command substitutions.

### Command walkthrough — Kali host, normal user

```bash
printf 'failed login\naccepted login\nfailed login\n' > auth-demo.log
cat auth-demo.log
grep -n -i 'failed' auth-demo.log
grep -c 'failed' auth-demo.log
head -n 2 auth-demo.log
tail -n 1 auth-demo.log
wc -l auth-demo.log
```

- `grep` searches lines for a pattern.
- `-n` prints the line number.
- `-i` ignores case.
- `-c` counts matching lines, not total occurrences.
- `head -n 2` prints the first two lines; `tail -n 1` prints the last line.
- `wc -l` counts newline-terminated lines.

Expected observations: `grep -n` identifies lines 1 and 3; `grep -c` returns 2; `head` returns the first two entries.

Pipeline example:

```bash
grep -i 'failed' auth-demo.log | wc -l
```

The first process emits matching lines; the second counts them. The result is 2 for this exact example.

### Guided practical

Create a file with a mix of normal and failed events. Use `grep`, `sort`, `uniq -c`, `cut` and `awk` to count and summarise them. Check each intermediate command before combining it into a pipeline.

### Independent task

Use `find` to list only files beneath the practice directory, then search for the word `failed` in text files. Explain why quoting a path matters when it contains spaces.

## Lesson 3 — Permissions, users, processes and safe repair

### Technical model

Traditional Unix permissions apply to three classes: owner, group and others. Each class has read (4), write (2) and execute (1) bits. For a regular file, execute permits running it if the file is a valid executable; for a directory, execute means traversing/searching it. A mode of 640 means owner read/write, group read and no permissions for others.

The permission string also includes a file type character. Ownership is separate from the mode. ACLs can grant permissions beyond the basic owner/group/other model. Linux capabilities split some root powers into smaller privileges. SUID/SGID bits change the effective user/group context for an executable and must be understood carefully.

### Command walkthrough — Kali host, normal user

```bash
printf '#!/bin/sh\necho practice-only\n' > report.sh
chmod 640 report.sh
stat -c '%A %a %U:%G %n' report.sh
chmod u+x report.sh
stat -c '%A %a %n' report.sh
```

- `chmod 640` sets owner read/write, group read, other none.
- `u+x` adds execute for the owner without replacing other permission bits.
- `stat -c` prints a custom format; `%A` is symbolic mode, `%a` octal mode, `%U` owner, `%G` group and `%n` filename.

Inspect processes and services:

```bash
ps -eo pid,ppid,user,stat,comm --sort=pid | head -n 12
systemctl --type=service --state=running --no-pager | head -n 15
journalctl -n 20 --no-pager
```

- `ps -e` selects all processes; `-o` selects columns; `--sort=pid` sorts by process ID.
- `systemctl --type=service --state=running` filters active service units.
- `journalctl -n 20` displays the most recent 20 journal entries. Output varies by host and current permissions.

### Controlled break/fix

Within the practice directory, remove the owner execute bit from `report.sh`, observe that direct execution fails with a permission error, then restore it using `chmod u+x report.sh`. Do not change system service files or system directories for this lesson.

### Defensive connection

SOC analysts use file ownership, mode, process ancestry and service logs to investigate unauthorised changes. Penetration testers check whether privileged services execute files writable by untrusted users. The technical question is always “which identity can modify this object, and which identity later uses it?”

### Evidence and cleanup

Record the before/after mode, command and error. Keep the task under `~/cyberquest-practice/linux`. Remove the practice directory only after exporting your notes.
