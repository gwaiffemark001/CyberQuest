# Penetration Testing — Module 1: Kali workstation operations

**Environment:** your own Kali installation. **Privilege:** normal user except where sudo is shown. **Scope:** inspect your own computer only.

## Outcomes
You will identify your Kali release, kernel, architecture and user; understand APT; install a focused set of tools; verify executable paths and versions; and create an engagement workspace with hashed evidence.

## 1. Identify the machine

Run each command separately:

    whoami
    id
    hostnamectl
    uname -a
    cat /etc/os-release
    dpkg --print-architecture

whoami prints the effective username. id shows UID, primary GID and supplementary groups; UID 0 is root. hostnamectl reports configured host and OS details. uname -a reports kernel identity, not the Kali release. /etc/os-release identifies the distribution. dpkg --print-architecture reports package architecture, commonly amd64.

Representative output (your values differ):

    kali
    uid=1000(kali) gid=1000(kali) groups=1000(kali),...
    PRETTY_NAME="Kali GNU/Linux Rolling"
    ID=kali
    amd64

Do not publish usernames, hostnames, serial numbers or private network details without review.

## 2. Understand package management

APT update downloads repository indexes; it does not upgrade installed packages. apt install resolves dependencies. dpkg queries the installed package database.

    sudo apt update
    apt policy nmap

Read the output. Identify the installed version, candidate version and repository origin. If apt update reports signature, DNS or repository errors, stop and resolve them. Do not mix Ubuntu repositories into Kali or add random third-party repositories.

## 3. Install a focused toolset

    sudo apt install --no-install-recommends nmap tcpdump wireshark tshark curl jq git python3 python3-venv python3-pip

Review the proposed package transaction before confirming. sudo runs APT with administrative privileges. --no-install-recommends avoids optional recommended packages. Do not install every Kali tool merely because it exists.

Verify:

    nmap --version
    tcpdump --version
    tshark --version
    curl --version
    python3 --version
    git --version

A version banner proves the executable starts. It does not prove a service is running or that hardware capabilities are available.

## 4. Resolve command paths

    type -a nmap
    command -v python3
    readlink -f "$(command -v nmap)"
    dpkg -S "$(readlink -f "$(command -v nmap)")"

type -a lists shell resolutions. command -v shows the selected executable. readlink -f resolves symbolic links. dpkg -S identifies the owning package. This helps detect unexpected PATH changes and multiple installed versions.

## 5. Create an engagement workspace

    mkdir -p ~/assessments/lab-001/{scope,notes,scans,evidence,reports}
    cd ~/assessments/lab-001
    printf '%s\n' 'LAB-001: authorised local training environment' > scope/authorisation.txt
    find . -maxdepth 2 -type d -print | sort

mkdir -p creates missing parents and tolerates existing directories. Bash brace expansion creates the five subdirectories. find -maxdepth 2 limits traversal; -type d selects directories. Expected paths include ./scope, ./notes, ./scans, ./evidence and ./reports.

## 6. Record a workstation inventory

    {
      date -Is
      printf 'User: '; id
      printf 'Kernel: '; uname -r
      for tool in nmap tcpdump tshark curl jq python3 git; do
        if command -v "$tool" >/dev/null 2>&1; then
          printf '%-10s %s\n' "$tool" "$(command -v "$tool")"
        else
          printf '%-10s MISSING\n' "$tool"
        fi
      done
    } | tee evidence/workstation-inventory.txt
    sha256sum evidence/workstation-inventory.txt | tee evidence/workstation-inventory.sha256

tee displays and writes output. sha256sum records a digest. A matching digest supports byte-integrity verification; it does not prove who created the file or whether the contents are truthful.

## Practice
1. Explain the difference between the kernel and distribution release.
2. Identify Nmap's installed and candidate versions.
3. Install only the focused packages after reviewing APT's plan.
4. Create lab-002 and generate a second inventory.
5. Explain why installed does not mean configured, running or authorised.

## Independent challenge
Write a workstation readiness report containing OS, kernel, architecture, privilege, free disk space, repository health, tool versions and missing capabilities. Redact private host details.

## Troubleshooting
- DNS failure: verify connectivity and DNS before editing repository definitions.
- Missing candidate: inspect apt update errors and repository configuration.
- Permission denied: determine whether root is genuinely required.
- Unexpected executable: inspect type -a, PATH and virtual environments.

## References
- https://www.kali.org/docs/general-use/metapackages/
- https://www.kali.org/docs/general-use/kali-linux-sources-list-repositories/
- https://manpages.debian.org/apt/apt.8.en.html
