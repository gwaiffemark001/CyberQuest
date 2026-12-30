# Kali setup and tool installation

CyberQuest's learner application uses Python's standard library and static browser files. It does not need a JavaScript package install, Pyodide, a browser shell or an authenticated sidecar. The security tools used in lessons are installed on Kali as normal Linux applications and run by you from the real terminal.

## 1. Confirm the host before changing it

Open your Kali terminal and run:

```bash
cat /etc/os-release
uname -a
python3 --version
git --version
df -h /
free -h
```

These are read-only checks. Confirm that the release is Kali Linux, that Python 3 and Git are present, and that the machine has enough disk and memory for the labs you plan to run. Do not use a command intended for an Ubuntu target VM on your Kali host unless the lesson says it is for Kali.

## 2. Update package metadata and inspect package candidates

```bash
sudo apt update
apt-cache policy nmap wireshark tshark aircrack-ng hostapd dnsmasq
```

- `sudo` runs the following command with administrative privileges.
- `apt update` refreshes package indexes; it does not itself upgrade installed software.
- `apt-cache policy` shows candidate and installed package versions and their configured repositories.

Read the output before installing. Kali publishes metapackages, but a large metapackage may install much more than a single lesson needs. Prefer the smallest package set that supports the current module. Do not run `apt full-upgrade -y` as a reflex; read Kali's current upgrade guidance and plan a maintenance window before a large host upgrade.

## 3. Install a modest foundation toolset

The following is an example starting set; inspect the package candidates first and install only what you need:

```bash
sudo apt install --no-install-recommends git python3 python3-venv python3-pip curl wget jq nmap dnsutils netcat-openbsd tcpdump wireshark tshark
```

The command installs the package names listed after `apt install`. `--no-install-recommends` avoids optional recommended packages. Review the proposed package list before confirming. If you do not need Wireshark's GUI, you can use TShark and defer the GUI package. Capture permissions should be configured according to the current Kali/Wireshark documentation; do not run all analysis tools as root simply to bypass permission problems.

Verify installed binaries:

```bash
for tool in python3 git curl jq nmap dig nc tcpdump tshark; do
    printf '%-10s' "$tool"
    command -v "$tool" || true
done
nmap --version
tshark --version
```

The output confirms whether each command is in PATH and shows tool versions. A tool being installed does not mean its service, driver or capture capability is configured.

## 4. Install career tools when the relevant module calls for them

Use `apt-cache policy PACKAGE` first. Typical Kali package names include:

- Web and API assessment: `burpsuite`, `zaproxy`, `ffuf`, `gobuster`, `sqlmap`.
- Credentials and exploitation: `john`, `hashcat`, `hydra`, `metasploit-framework`.
- Windows/AD assessment: `impacket-scripts`, `netexec`, `bloodhound` where available in your Kali release.
- Wireless: `aircrack-ng`, `kismet`, `hostapd`, `dnsmasq`, `wifite`.
- Network analysis: `wireshark`, `tshark`, `zeek`, `suricata`.
- Detection/forensics: `yara`, `volatility3`, `sleuthkit`, `autopsy` where available.

Do not install all of these at once. Some tools need special drivers, kernel headers, capture privileges, substantial disk space, or separate configuration. Install the package when the lesson explains why it is needed.

## 5. Use Python virtual environments correctly

Kali's system Python is managed by APT. Do not use `sudo pip install` and do not use `--break-system-packages` as a shortcut.

Create a private workspace:

```bash
mkdir -p ~/cyberquest-practice/python
cd ~/cyberquest-practice/python
python3 -m venv .venv
source .venv/bin/activate
python -m pip install --upgrade pip
python -m pip --version
```

The prompt normally shows `(.venv)` after activation. The `python -m pip --version` path should point inside `~/cyberquest-practice/python/.venv`. To leave the environment, run `deactivate`.

For the Python security-libraries module, install the packages inside the active venv, not system-wide:

```bash
python -m pip install requests scapy pyshark pandas python-evtx beautifulsoup4 cryptography
python -m pip freeze > requirements-lock.txt
```

PyShark uses the TShark binary; installing the Python package alone does not install Wireshark dissectors. Scapy can send packets and capture traffic; start by parsing saved PCAP files and only use live packet functions in your own isolated lab. Python-evtx parses Windows EVTX files on an analysis workstation. Requests performs HTTP client work. pandas is useful for structured event analysis but should not replace learning CSV/JSON and data structures.

Check the interpreter and library locations:

```bash
python -c "import sys; print(sys.executable); print(sys.prefix != sys.base_prefix)"
python -c "import requests, scapy, pyshark, Evtx; print('libraries imported')"
```

The first command should show the venv interpreter and `True` for being inside the virtual environment. If a library import fails, capture the full error and inspect the active interpreter and package installation before changing anything.

## 6. Run CyberQuest

From the repository directory:

```bash
python3 launcher.py
```

The launcher binds only to loopback and prints the local URL. It serves course files; it does not start a terminal, execute security tools or listen on your LAN. Stop it with Ctrl+C.

## 7. Hardware and virtualisation checks

For Wi-Fi, run `iw dev` and `iw list` before purchasing or configuring an adapter. Confirm the adapter/driver supports monitor mode and, separately, AP mode. Some adapters support one but not the other. Do not assume a built-in laptop adapter supports packet injection.

For disposable Linux/Windows VMs, verify CPU virtualisation and libvirt/KVM support before following the VM guide. The host operating system and the virtual machine are different environments. Keep the target network private and use snapshots before deliberate changes.
