# Linux operating system, filesystem and Bash

**Execution boundary:** all commands in this module run in your real Kali terminal as your normal user unless a step explicitly says otherwise. File and permission changes are restricted to `~/cyberquest-practice`. Do not practise destructive commands against `/`, `/etc`, `/usr`, your personal home files or the CyberQuest repository.

## Short forms you may see in this module

You do not need to know these before you begin. Use this table when a short form appears in the instructions. The [CyberQuest beginner dictionary](../../docs/BEGINNER_GLOSSARY.md) explains more terms.

| Short form | Full name and simple meaning |
|---|---|
| **SGID** | **Set Group ID** — A Linux permission bit that can make a program run with the file's group identity. |
| **SOC** | **Security Operations Center** — The team that monitors activity and investigates security alerts. |
| **SUID** | **Set User ID** — A Linux permission bit that can make a program run with the file owner's identity. |

## Learning outcomes

Explain the relationship between the kernel, shell, terminal and process; navigate the filesystem; read manuals; understand command syntax, quoting, globbing, redirection and pipelines; inspect files and permissions; and diagnose basic process/service behaviour.

## Technical model

Linux is a kernel plus user-space programs and services. The kernel manages processes, memory, devices, filesystems and networking. A shell such as Bash is a program that reads commands, expands variables and globs, performs redirection and starts other programs. A terminal emulator displays input/output; it is not the shell itself.

A command line has a program name, options, operands and sometimes redirections or pipelines. For example, `grep -n "failed" auth.log` runs `grep`, uses `-n` to print line numbers, searches for the literal pattern `failed` and reads `auth.log`. Options change matching, output, recursion, case sensitivity or scope.

Linux presents many resources through a filesystem tree. `/` is the root of the tree; `/home` contains user home directories; `/etc` holds configuration; `/var/log` commonly stores logs; `/usr` contains installed software and shared resources; `/tmp` is temporary space. A file path is either absolute (starts at `/`) or relative to the current directory.

## Lesson 1 — Terminal, shell, commands and paths

### Before you type — what are the terminal, shell and path?

Think of the terminal as the window where you type. The shell is the program inside that window that understands what you type and starts other programs. A command is one instruction. A path is the address of a file or folder.

You will first ask the computer three simple questions: “Which user am I?”, “Which groups do I belong to?” and “Which folder am I in?” Then you will find out where commands such as ls and grep are located. This is an inspection exercise; it does not change the computer.

Run the commands one at a time:

- `whoami` prints the name of the current user. Expect one username, for example `cqstudent`.
- `id` prints the user's numeric ID, main group and other groups. The numbers are identifiers; they are not passwords.
- `pwd` means “print working directory”. It prints the folder your terminal is currently using.
- `printf 'Configured shell: %s\n' "$SHELL"` prints the configured login shell. `$SHELL` is a variable: the shell replaces it with its value before running printf. You may see a path ending in `/bash`.
- `printf 'PATH=%s\n' "$PATH"` prints the list of folders the shell searches when you type a program name. The entries are separated by colons.
- `type -a ls grep python3` shows which command or commands the shell would find for those names. You may see paths such as `/usr/bin/ls`. The number and exact paths vary by installation.

When you type `man ls`, a manual page opens. Press `q` to leave it. In the manual, type `/sort` and press Enter to search for the word “sort”; press `n` to move to the next match.

Next, create your safe practice folder:

```bash
mkdir -p ~/cyberquest-practice/linux
cd ~/cyberquest-practice/linux
pwd
```

- `mkdir` means make a folder. `-p` also creates missing parent folders and does not complain if the folder already exists.
- `~` is a shortcut for your own home folder.
- `cd` means change directory. It moves the terminal into the named folder.
- The final `pwd` should end with `/cyberquest-practice/linux`.

**What success looks like:** the folder exists, the final `pwd` shows that you are inside it, and no error appears. If you see “Permission denied”, stop and check that you typed the path under your own home folder; do not add sudo to get around the error.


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

### Follow the file examples one step at a time

A file is a container for information. A command may show information on the screen, write it into a file, or pass it to another command.

Create a small pretend log. A **log** is a record of things that happened:

```bash
printf 'failed login\naccepted login\nfailed login\n' > auth-demo.log
```

- `printf` writes the three lines.
- `\n` means start a new line.
- `>` sends the output into a file. It replaces the file's previous contents if that filename already exists.
- `auth-demo.log` is only a practice filename.

Now display the file:

```bash
cat auth-demo.log
```

Expected result:

```text
failed login
accepted login
failed login
```

Search for failed lines:

```bash
grep -n -i 'failed' auth-demo.log
```

- `grep` searches text.
- `-n` adds the line number.
- `-i` ignores upper/lowercase differences.
- The quoted word `'failed'` is the word to find.
- The last part is the file to search.

Expected result:

```text
1:failed login
3:failed login
```

Count the matching lines:

```bash
grep -c 'failed' auth-demo.log
```

Expected result: `2`. This counts lines containing the word, not every time the word appears.

Compare the other display commands:

- `head -n 2 auth-demo.log` displays the first two lines.
- `tail -n 1 auth-demo.log` displays the last line.
- `wc -l auth-demo.log` counts the lines. In this example it should print `3 auth-demo.log`.

A **pipe**, written as `|`, takes the text produced by one command and gives it to the next command. For example:

```bash
grep -i 'failed' auth-demo.log | wc -l
```

Expected result: `2`. Read it from left to right: first find the failed lines, then count those lines.

The symbols `>`, `>>`, `2>` and `2>&1` do different jobs. `>` replaces a file, `>>` adds to the end, and `2>` sends error messages to a file. Learn these with practice files only; they can overwrite data when aimed at the wrong path.

**If your answer differs:** first run `cat auth-demo.log` to check what is in the file. If the file has different lines, the count will also differ. Do not assume grep is broken.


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

### What the permission numbers mean

Linux uses three permission groups: **owner** (the account that owns the file), **group** (members of the file's group) and **others** (everyone else). Each group can have read, write and execute permission.

For a file, the number 640 means:
- first digit 6: owner can read (4) and write (2), because 4 + 2 = 6;
- second digit 4: group can read;
- third digit 0: others have no access.

Run the example:

```bash
printf '#!/bin/sh\necho practice-only\n' > report.sh
chmod 640 report.sh
stat -c '%A %a %U:%G %n' report.sh
```

- `printf` creates a harmless text file that contains a tiny shell script.
- `chmod` changes the file's permissions.
- `stat` displays information about the file.
- In the `stat -c` format, `%A` is the permission letters, `%a` is the number, `%U` is the owner, `%G` is the group and `%n` is the filename.

You should see a permission value similar to `-rw-r-----` and the number `640`. The exact owner and group names depend on your account.

Now add execute permission for the owner only:

```bash
chmod u+x report.sh
stat -c '%A %a %n' report.sh
```

Here, `u` means owner, `+` means add, and `x` means execute. The displayed number should now be `740`. This is different from `chmod 740`, which sets all three permission groups to exactly the requested values.

The next commands inspect running programs and services:

```bash
ps -eo pid,ppid,user,stat,comm --sort=pid | head -n 12
systemctl --type=service --state=running --no-pager | head -n 15
journalctl -n 20 --no-pager
```

- `ps` displays running processes. `-e` asks for all processes; `-o` selects the columns; `pid` is the process number, `ppid` is its parent process number, `user` is the account, `stat` is the state and `comm` is the program name.
- `--sort=pid` sorts by process number.
- `|` sends that output into `head`; `head -n 12` keeps the first 12 lines.
- `systemctl` asks the service manager for information. `--type=service` selects services, `--state=running` selects running ones and `--no-pager` prints directly instead of opening a scrollable viewer.
- `journalctl -n 20` displays the latest 20 system log messages. Some messages may be hidden from an ordinary user; that is normal.

**What to look for:** one process has a process number; running services have a name and a running state; log entries have timestamps and messages. Your output will not match an example computer exactly.

For the controlled exercise, remove execute permission from `report.sh`, try to run it, and observe the permission error. Then restore execute permission with `chmod u+x report.sh`. Only do this inside `~/cyberquest-practice/linux`; never practise permission changes on `/etc`, `/usr` or system service files.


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
