# Penetration Testing — Module 2: Linux and Bash foundations

**Environment:** Kali host, normal user. All destructive practice stays under your home directory.

## Command anatomy

A command such as:

    grep -n "failed password" /var/log/auth.log

contains an executable (grep), an option (-n), a quoted pattern and a file operand. The terminal forwards keystrokes. Bash parses quoting, expansions, pipes and redirection. grep interprets its own option and arguments. Exit status is separate from displayed output: grep returns 0 for a match, 1 for no match and greater than 1 for an error.

## 1. Create a safe practice tree

    mkdir -p ~/cq-linux-practice/{logs,data,reports}
    cd ~/cq-linux-practice
    printf '%s\n' 'Accepted login user=amina source=192.0.2.10' 'Failed login user=admin source=198.51.100.23' 'Failed login user=admin source=198.51.100.23' 'Accepted login user=dan source=192.0.2.11' > logs/auth.log
    printf '%s\n' 'host,role,status' 'web01,web,active' 'db01,database,active' 'old01,web,retired' > data/assets.csv
    pwd
    find . -maxdepth 2 -type f -print

The IPs are documentation-only examples, not live targets.

## 2. Read and search

    cat logs/auth.log
    head -n 2 logs/auth.log
    tail -n 2 logs/auth.log
    grep -n 'Failed login' logs/auth.log
    wc -l logs/auth.log

head -n 2 selects the first two lines; tail -n 2 selects the last two. grep -n adds line numbers. wc -l counts lines.

Expected grep output:

    2:Failed login user=admin source=198.51.100.23
    3:Failed login user=admin source=198.51.100.23

## 3. Pipes and redirection

    grep 'Failed login' logs/auth.log | wc -l
    grep 'Failed login' logs/auth.log > reports/failed-logins.txt
    grep 'Accepted login' logs/auth.log >> reports/failed-logins.txt
    cat reports/failed-logins.txt

A pipe sends stdout from one process to another process's stdin. > creates or truncates a file. >> appends. A common evidence-handling mistake is using > on an important existing file and destroying its previous contents. Work on copies.

## 4. Quoting, wildcards and variables

    touch "data/host inventory.txt"
    name='host inventory.txt'
    printf 'Selected file: %s\n' "$name"
    ls -l "data/$name"
    printf '%s\n' data/*.csv

Double quotes preserve spaces while allowing variable expansion. Single quotes preserve literal text. An unquoted wildcard is expanded by Bash before the program receives arguments.

## 5. Permissions

    printf '%s\n' 'synthetic incident notes' > reports/case-notes.txt
    stat -c '%A %a %U:%G %n' reports/case-notes.txt
    chmod 640 reports/case-notes.txt
    stat -c '%A %a %U:%G %n' reports/case-notes.txt

chmod 640 means owner read/write (6), group read (4), others no access (0). Read=4, write=2, execute=1. stat prints symbolic mode, numeric mode, owner:group and path. Never practise recursive permission changes on /, /etc, /home or shared folders.

## 6. Find files

    find . -type f -name '*.log' -print
    find . -type f -size +1k -print
    find . -maxdepth 2 -type f -print

-type f selects regular files. -name matches a filename; quotes prevent Bash expanding the wildcard before find receives it. -size +1k selects files above the specified size threshold. -maxdepth limits descent.

## 7. Processes and exit status

    sleep 30 &
    jobs
    ps -o pid,ppid,stat,cmd -p "$!"
    kill "$!"
    echo "$?"

& backgrounds the job. $! expands to the last background process ID. kill sends SIGTERM by default. $? is the exit status of the immediately preceding command—in this sequence, kill, not the terminated sleep process.

## Guided practice
- Create three log files with different accounts.
- Find and count failed logins, saving results separately.
- Restrict one report to owner read/write and verify using stat.
- Search for a pattern that does not exist and inspect the exit status.
- Create a filename with spaces and demonstrate why quoting matters.
- Use find to locate files; do not delete them.

## Independent challenge
Write a Bash script that accepts a log filename, checks it exists and is readable, counts successful and failed authentication records and writes a timestamped report. Quote variables, validate arguments, avoid eval and return non-zero on errors.

## Troubleshooting
- No such file: inspect pwd and ls -la; relative paths depend on the current directory.
- Permission denied: inspect each parent directory's execute/search permission.
- Unexpected wildcard: quote it when it is intended for find or grep.
- Empty output file: > truncates; use a new output name.

## References
- https://www.gnu.org/software/bash/manual/
- https://www.gnu.org/software/coreutils/manual/
- https://manpages.debian.org/findutils/find.1.en.html
