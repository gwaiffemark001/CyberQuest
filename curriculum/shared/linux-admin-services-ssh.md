# Linux administration, services, SSH and remote device access

**Execution boundary:** read-only inspection commands run on Kali as your normal user. Package installation and service changes must be performed only on your own disposable CyberQuest Linux/Windows VMs or devices you control. SSH connections in this practical use the private CyberQuest VM network. Do not expose a lab SSH server to the public internet.

## Short forms you may see in this module

You do not need to know these before you begin. Use this table when a short form appears in the instructions. The [CyberQuest beginner dictionary](../../docs/BEGINNER_GLOSSARY.md) explains more terms.

| Short form | Full name and simple meaning |
|---|---|
| **APT** | **Advanced Package Tool** — The software installation and update tools used by Kali and other Debian-based systems. |
| **IP** | **Internet Protocol** — The addressing system used to send data between computers and networks. |
| **KDF** | **Key Derivation Function** — A function that turns a password or key into derived cryptographic data. |
| **SOC** | **Security Operations Center** — The team that monitors activity and investigates security alerts. |
| **SSH** | **Secure Shell** — A secure way to sign in to and manage another computer over a network. |
| **TCP** | **Transmission Control Protocol** — A network method that establishes a connection and checks that data arrives in order. |
| **VM** | **Virtual Machine** — A computer created in software that runs inside another computer. |

## Learning outcomes

You will:
1. use APT safely and confirm installed package versions;
2. understand processes, systemd services, logs and listening sockets;
3. distinguish an SSH client from an SSH server;
4. install and start an SSH server on a disposable Linux VM;
5. connect from Kali to Linux, Windows OpenSSH Server and an Android Termux environment;
6. verify the server's host key before trusting the connection;
7. create a dedicated Ed25519 key pair and install only the public key on the target;
8. run remote commands, copy files with SCP and transfer files using SFTP;
9. create a local SSH tunnel to one lab service and remove it cleanly;
10. troubleshoot routes, ports, firewall rules, credentials and key permissions.

## Technical model — what SSH does

SSH is an encrypted remote administration protocol. It has two roles:

- **SSH client:** the program that initiates a connection. On Kali, the command is normally ssh.
- **SSH server:** the daemon that listens for incoming connections. On Linux it is usually sshd, managed by a systemd unit named ssh or sshd.

An SSH connection has two separate trust checks:

1. **Server identity:** the client checks the server's host key. This helps detect connecting to an unexpected or impersonated host.
2. **User authentication:** the server checks whether the requested user may log in, commonly using a public key or password.

A password login succeeding does not prove the client connected to the correct server. A host key matching does not prove the user has the correct permissions after login.

### TCP port 22

The default SSH port is TCP 22. A service must be listening on the target, the target firewall must allow the connection and the route must reach that target. Changing the port number is not a substitute for authentication, updates or firewall controls.

### Public/private key authentication

An SSH key pair contains:
- **Private key:** stays on the client, is protected by filesystem permissions and preferably a passphrase.
- **Public key:** can be copied to the target account's authorized_keys file.

The client proves that it possesses the private key without sending the private key to the server. A passphrase protects the private key file at rest; it does not replace the server host-key check.

### Remote shell and file transfer

- ssh user@host starts a remote shell.
- ssh user@host command runs one command and exits.
- scp copies files using the SSH transport.
- sftp provides an interactive file-transfer session.
- -L local forwarding creates an attacker-side listener and sends connections through SSH to a destination reachable from the SSH server.
- -D dynamic forwarding creates a local SOCKS proxy for applications explicitly configured to use it.

A tunnel does not automatically change all network traffic. The application must use the local port or SOCKS proxy.

## Lesson 1 — Set up an SSH server on a Linux device

### First understand what you are setting up

You are going to make one disposable Linux virtual machine accept a secure remote connection from your Kali computer. A **client** is the computer that starts the connection. A **server** is the computer that waits for connections. In this exercise, Kali is the client and your named CyberQuest Linux VM is the server.

Do not install an SSH server on your everyday Kali host for this task. Open the console of the disposable target VM and confirm its name first. The commands `hostnamectl`, `whoami`, `id`, `ip -br addr` and `ip route` answer these questions:

- `hostnamectl`: what is this computer called and what operating system is it using?
- `whoami`: which account am I using?
- `id`: which user and groups does this account belong to?
- `ip -br addr`: which network connections and addresses does this VM have? `-br` means brief; `addr` asks for addresses.
- `ip route`: which network paths does the VM know about?
- `systemd-detect-virt`: is the operating system running inside a virtual machine or another supported virtual environment?

Record the actual name and address. Then go to Kali and replace `TARGET_IP` in `ip route get TARGET_IP` with the address you just recorded. This asks Linux which route it would use. The output should name a source address and network interface. It does not attempt a login.

### What the installation commands do

Run the installation commands only inside your disposable Debian/Ubuntu-based target VM:

```bash
sudo apt update
sudo apt install -y openssh-server
sudo systemctl enable --now ssh
sudo sshd -t
sudo systemctl status ssh --no-pager
```

- `sudo` asks to run the following command with administrator privileges. It may ask for your account password. Do not use it on a computer you do not control.
- `apt update` refreshes the list of available software. It does not upgrade all installed software.
- `apt install -y openssh-server` installs the SSH server program. `-y` automatically answers “yes” to the install prompt.
- `systemctl enable --now ssh` makes the service start automatically when the VM boots and starts it now.
- `sshd -t` checks the server configuration for syntax errors. No output usually means the check succeeded.
- `systemctl status ssh --no-pager` shows whether the service is active. Look for `Active: active (running)`.

If your system says the service named `ssh` does not exist, do not repeatedly reinstall it. The unit may be named `sshd`; use the lesson's `systemctl list-unit-files` command to check.

To see whether it is listening, run `sudo ss -lntp | grep ':22'`. The letters mean listening sockets, numeric output, TCP and process information. Look for `sshd` and port `22`. If nothing appears, check the service status first. If it listens only on `127.0.0.1:22`, it is only accepting connections from that same VM.

From Kali, `nc -vz -w 3 TARGET_IP 22` checks whether a TCP connection can reach port 22. `-v` asks for detail, `-z` checks without sending application data and `-w 3` sets a three-second wait limit.

- A message containing `succeeded` or `open` means a program accepted the connection. It does not prove that you can sign in.
- `Connection refused` usually means the target answered but no program accepted the connection on that port.
- `timed out` means no answer arrived before the limit. Check the address, route and firewall; do not scan other devices to troubleshoot.

The UFW firewall rule later in the lesson changes the target VM. Read its current rules first and create only the CyberQuest private-network rule if needed. Keep a note so you can remove that exact rule during cleanup.


### Command walkthrough — install and inspect the SSH server

The commands below establish the target identity, install the server, verify the listener and check the private route before a remote login.



### 1.1 Identify the target before installing anything

On the disposable Linux VM, open its console and run:

~~~bash
hostnamectl
whoami
id
ip -br addr
ip route
systemd-detect-virt
~~~

Record the hostname, user, interface, IP address and route. Stop if this is not the intended disposable VM. Do not infer its IP from an example.

On Kali, confirm the route to that exact address. Replace TARGET_IP with the address shown by the VM:

~~~bash
ip route get TARGET_IP
~~~

The output identifies the interface and source address Kali would use. This is a route lookup; it does not send a scan.

### 1.2 Install and start the SSH server

Inside the disposable Debian/Ubuntu-family target VM:

~~~bash
sudo apt update
sudo apt install -y openssh-server
sudo systemctl enable --now ssh
sudo sshd -t
sudo systemctl status ssh --no-pager
~~~

What the commands do:
- apt update refreshes package metadata; it does not upgrade every package.
- apt install -y openssh-server installs the SSH server and automatically answers yes to the package prompt.
- systemctl enable --now ssh configures automatic startup and starts the service immediately.
- sshd -t checks server configuration syntax and exits without starting a second daemon.
- systemctl status shows the service state and recent messages.

Some distributions name the unit sshd. If ssh is not found, inspect available unit files:

~~~bash
systemctl list-unit-files --type=service | grep -E '^ssh(d)?\.service'
~~~

### 1.3 Verify the listener and firewall

On the target VM:

~~~bash
sudo ss -lntp | grep ':22'
sudo systemctl status ssh --no-pager
~~~

ss inspects sockets. The options mean:
- -l: listening sockets;
- -n: numeric addresses and ports;
- -t: TCP sockets;
- -p: process information, which may require sudo.

Expected observation: sshd should be listening on TCP 22 on the interface intended for the lab. If it listens only on 127.0.0.1, remote devices cannot connect to it.

If UFW is enabled on the target, inspect current rules before changing them:

~~~bash
sudo ufw status verbose
~~~

For the private CyberQuest network only, a narrowly scoped rule can allow that lab subnet to reach TCP 22:

~~~bash
sudo ufw allow from 192.168.77.0/24 to any port 22 proto tcp
sudo ufw status numbered
~~~

This is a target-side firewall change. Do not run it on Kali or a production machine as part of this exercise. Remove only the rule you created after the lab if it is no longer needed.

### 1.4 Check connectivity from Kali

On Kali, replace TARGET_IP with the actual lab address:

~~~bash
nc -vz -w 3 TARGET_IP 22
~~~

- -v prints a verbose connection result.
- -z checks whether a listener accepts a connection without sending application data.
- -w 3 sets a three-second timeout.

A successful result means the TCP connection reached a listener. It does not prove user authentication works. A refusal usually means no service is listening or the target actively rejected the connection. A timeout may mean a firewall or route issue.

### 1.5 Create the ordinary account that you will use to sign in

The computer now has an SSH server, but you still need a normal user account to sign in with. Do not use the administrator account for routine remote practice.

On the disposable Linux VM, check whether the practice account already exists:

~~~bash
getent passwd cqstudent
~~~

- `getent` asks Linux to look up an account.
- `passwd` here means the account database; it is not asking you to type a password.
- `cqstudent` is the practice username.

**What you should see:** if the account already exists, Linux prints one line containing `cqstudent`, a user number, a group number and a home-folder path. If nothing is printed and the prompt returns, the account was not found.

Only when no line is printed, create it:

~~~bash
sudo adduser cqstudent
~~~

Linux asks you to choose a password. Use a new password only for this disposable lab account. It then asks for optional details such as the person's full name. You may press Enter to leave those optional details blank.

Check that the account now exists:

~~~bash
id cqstudent
~~~

Example output (the numbers will differ on your VM):

~~~text
uid=1001(cqstudent) gid=1001(cqstudent) groups=1001(cqstudent)
~~~

This confirms that the username exists and belongs to its own group. Do not add this account to the `sudo` group for this SSH exercise. Later, use `cqstudent` wherever the commands show the practice username.

If `adduser` says the name already exists, do not delete it or change its password blindly. Use the existing account only if you know it belongs to this CyberQuest lab.

### Guided practical

Start the SSH service, confirm the listener, and test TCP 22 from Kali. Record the actual target address, route, service state and connection result. Do not continue until the target is correct.

## Lesson 2 — Verify host identity and connect with an SSH key

### How to confirm you are trusting the right computer

Before entering a password or using a key, you must check the identity of the computer answering the connection. SSH does this with a **host key** — a cryptographic identity belonging to the server. It is different from your personal login key.

On the target VM console, run:

```bash
sudo ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub
```

- `ssh-keygen` is the SSH key utility.
- `-l` means display a fingerprint in readable form.
- `-f` says which key file to read.
- The final path points to the server's public host key.

Write down the fingerprint shown on the target's console. Then, on Kali, run:

```bash
ssh-keyscan -t ed25519 -p 22 TARGET_IP | ssh-keygen -lf -
```

This asks the remote computer to show the public key it presents over the network. It does **not** prove that the computer is genuine. Compare its fingerprint with the fingerprint you just read directly from the target console. Only accept it if they match.

Next, create a separate login key for this CyberQuest lab:

```bash
mkdir -p ~/.ssh
chmod 700 ~/.ssh
ssh-keygen -t ed25519 -a 64 -C "CyberQuest private lab" -f ~/.ssh/cq_lab_ed25519
```

- `~/.ssh` is a hidden folder under your Kali user's home folder.
- `chmod 700` makes the folder accessible only to you.
- `-t ed25519` selects the key type.
- `-a 64` sets the number of key-derivation rounds used to protect the private key with your passphrase.
- `-C` adds a label to help you recognise this key.
- `-f` selects the filename where the two key files will be created.

When asked, choose a passphrase. The private key is the file without `.pub`; keep it on Kali. The public key ends in `.pub` and is the one you may copy to the target.

Check its fingerprint with `ssh-keygen -lf ~/.ssh/cq_lab_ed25519.pub`. Then the permissions commands set the private key to `600` (only you can read/write it) and the public key to `644` (others may read it). If ssh-keygen says that the file already exists, do not overwrite it; use a new filename.

Install the public key with:

```bash
ssh-copy-id -i ~/.ssh/cq_lab_ed25519.pub cqstudent@TARGET_IP
```

Replace `cqstudent` and `TARGET_IP` with the actual training account and target address. The `-i` option selects the public key file. You may be asked for the lab user's password once so SSH can add the public key to that account's `authorized_keys` file. The private key is not sent.

Now connect with the chosen key. The command's `-i` selects the private key, `IdentitiesOnly=yes` limits which key is offered, and `StrictHostKeyChecking=ask` asks before trusting a host key that has not been saved before. Verify the fingerprint before accepting.

After login, run `hostname`, `whoami`, `id`, `pwd` and `uptime`. These report the remote computer name, remote username, groups, current folder and how long the computer has been running. The hostname should be the lab target, not your Kali machine. Type `exit` to end the remote shell.

A message saying `Permission denied (publickey)` means the server did not accept the offered key for that user. Check the username, public key installation and file permissions. A host-key warning is a different problem: stop and verify the computer's fingerprint; do not delete the warning just to make the connection work.


### 2.1 Read the server host-key fingerprint

On the target VM console:

~~~bash
sudo ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub
~~~

This prints the fingerprint of the server's Ed25519 host public key. Record it from the console or another trusted channel.

On Kali, collect the key that the network connection presents:

~~~bash
ssh-keyscan -t ed25519 -p 22 TARGET_IP | ssh-keygen -lf -
~~~

The pipe symbol `|` passes the key returned by `ssh-keyscan` into `ssh-keygen`. The final `-lf -` tells `ssh-keygen` to print a readable fingerprint from the key it receives.

**Compare the part beginning with `SHA256:`.** It must match the fingerprint you wrote down directly from the target VM console. The example below is only a shape, not a fingerprint to copy:

~~~text
256 SHA256:example-fingerprint-value TARGET_IP (ED25519)
~~~

The real fingerprint is a long value and will be different on your VM. If the two SHA256 values do not match, stop. Do not accept the key and do not enter a password. Recheck that you are looking at the intended VM and that you used its actual address.

If the command prints no fingerprint, check that the target SSH service is running, that TCP port 22 is listening, and that `TARGET_IP` was replaced with the address you recorded. Do not try other machines to find the right one.

Remember: `ssh-keyscan` only collects the key presented over the network. The trusted comparison with the fingerprint read directly from the VM console is what helps you confirm the server identity.

### 2.2 Create a dedicated client key

On Kali, as your normal user:

~~~bash
mkdir -p ~/.ssh
chmod 700 ~/.ssh
ssh-keygen -t ed25519 -a 64 -C "CyberQuest private lab" -f ~/.ssh/cq_lab_ed25519
~~~

The options mean:
- -t ed25519 selects the Ed25519 key algorithm.
- -a 64 sets the number of KDF rounds used to protect the private key with its passphrase.
- -C adds a descriptive comment.
- -f selects the output path.

Choose a passphrase when prompted. If the file already exists, do not overwrite it; choose a new lab-specific filename.

Check the public key fingerprint and set permissions:

~~~bash
ssh-keygen -lf ~/.ssh/cq_lab_ed25519.pub
chmod 600 ~/.ssh/cq_lab_ed25519
chmod 644 ~/.ssh/cq_lab_ed25519.pub
~~~

The private key is owner-readable/writable only. The public key can be readable by others.

### 2.3 Install the public key on the target

Use the target's normal synthetic lab user. On Kali:

~~~bash
ssh-copy-id -i ~/.ssh/cq_lab_ed25519.pub cqstudent@TARGET_IP
~~~

Replace cqstudent and TARGET_IP with the actual target account and address. ssh-copy-id makes an initial SSH login, then appends the public key to that account's authorized_keys file. Enter the lab account password when prompted. The private key is not uploaded.

If ssh-copy-id is unavailable, use the VM console to create ~/.ssh with mode 700, append the public key to ~/.ssh/authorized_keys and set authorized_keys mode 600.

### 2.4 Connect and verify the session identity

~~~bash
ssh -i ~/.ssh/cq_lab_ed25519 -o IdentitiesOnly=yes -o StrictHostKeyChecking=ask cqstudent@TARGET_IP
~~~

- -i selects the private key file.
- IdentitiesOnly=yes tells the client to offer only the specified identity rather than every key loaded in the agent.
- StrictHostKeyChecking=ask asks for confirmation of an unseen host key. Compare the fingerprint before accepting.

After connecting, run:

~~~bash
hostname
whoami
id
pwd
uptime
exit
~~~

These commands report the remote host, remote account, UID/groups, current directory and uptime. exit closes the remote shell. The output should identify the disposable target, not Kali.

### 2.5 Run one remote command without opening a shell

From Kali:

~~~bash
ssh -i ~/.ssh/cq_lab_ed25519 -o IdentitiesOnly=yes cqstudent@TARGET_IP 'hostname; whoami; id; uptime'
~~~

The commands inside single quotes are interpreted by the remote shell. The SSH client exits after the command completes. Quotes protect the command sequence from being interpreted prematurely by the local shell.

### 2.6 Understand known_hosts

When you accept a verified host key, SSH records it in ~/.ssh/known_hosts. On later connections the client compares the presented key with the saved key.

Inspect the entry:

~~~bash
ssh-keygen -F TARGET_IP
~~~

If a lab VM is rebuilt and legitimately receives a new host key, verify the new fingerprint at its console before removing the old entry:

~~~bash
ssh-keygen -R TARGET_IP
~~~

Do not remove a changed key merely to bypass a warning. An unexpected key change must be investigated first.

## Lesson 3 — Access Windows and Android devices, transfer files and forward one service

### Connecting to Windows and Android — which commands go where?

**Windows section:** open PowerShell *inside the disposable CQ-WIN01 virtual machine*. The first command, `Get-WindowsCapability -Online`, checks whether the Windows SSH server feature is installed. `Where-Object` keeps only the matching row. You may see a state such as `NotPresent` or `Installed`.

Run `Add-WindowsCapability` only if the feature is not installed. `Start-Service sshd` starts the server now. `Set-Service -StartupType Automatic` asks it to start on later boots. `Get-Service sshd` should show its status, and `Get-NetTCPConnection -State Listen -LocalPort 22` should show whether it is listening on port 22.

The Windows firewall section checks for an existing OpenSSH rule first. Only create the CyberQuest rule if no suitable rule exists. Its remote-address setting limits incoming connections to the private CyberQuest network. Do not set the profile to Public or allow every remote address. Remove only the rule named `CQ-SSH-Private` during cleanup if you created it.

**Android section:** Termux is a terminal app that gives your own Android phone a Linux-like command environment. The commands in this section must be typed inside Termux, not Kali. `pkg update` refreshes Termux's package list; `pkg install openssh iproute2` installs the SSH tools and network commands. `whoami` displays the Termux username, `ip -br addr` displays network addresses, `passwd` sets the Termux password, and `sshd` starts the SSH server.

Termux commonly listens on port **8022**, not 22. On Kali, use `nc -vz -w 3 PHONE_LAB_IP 8022` to check the exact phone address and port, then connect with `ssh -p 8022 TERMUX_USER@PHONE_LAB_IP`. Here `-p` chooses the port, and the two uppercase names are placeholders you must replace with the real values. The Termux account can access its app storage; it does not automatically give full access to Android's private system files. Android may pause the app in the background, which can stop the service.

**File transfer:** `scp` copies a file over SSH. In its command, `-i` selects the private key and uppercase `-P` selects the port. The two paths show which file to copy and where it should go. Use a harmless practice file first. After copying, run `ls -l` on both computers and check that the filename and size are sensible. `sftp` opens an interactive file-transfer prompt: `put` sends a file to the remote side, `get` retrieves one, and `bye` closes the session. `pwd` and `ls` refer to the remote side; `lpwd` and `lls` refer to the local Kali side.

**Port forwarding:** a local SSH tunnel makes a port on Kali connect to a port reachable from the SSH server. In the example, `127.0.0.1:18080` is the local listening address on Kali; `127.0.0.1:8080` is the destination as seen from the remote Linux VM. The `-N` option means “do not open a remote shell”; `-L` creates the local forward. Keep the tunnel command running in one terminal and use `curl -i http://127.0.0.1:18080/` in a second. You should see an HTTP response from the practice service. Press Ctrl+C in the first terminal to close the tunnel, then check that port 18080 is no longer listening.

If a service is reachable directly but not through the tunnel, check the destination from the remote VM, not from Kali. A tunnel does not make every remote network accessible; it only forwards the exact connection you configured.


### 3.1 Windows OpenSSH Server on your own Windows VM

Inside CQ-WIN01, open elevated PowerShell and check whether the optional server capability is installed:

~~~powershell
Get-WindowsCapability -Online | Where-Object Name -like 'OpenSSH.Server*'
~~~

Install and start the server on the disposable Windows VM:

~~~powershell
Add-WindowsCapability -Online -Name OpenSSH.Server~~~~0.0.1.0
Start-Service sshd
Set-Service -Name sshd -StartupType Automatic
Get-Service sshd
Get-NetTCPConnection -State Listen -LocalPort 22
~~~

Add a Windows Firewall rule only if the installation did not create the expected rule. For the private CyberQuest lab subnet:

~~~powershell
Get-NetFirewallRule -Name "OpenSSH-Server-In-TCP" -ErrorAction SilentlyContinue |
  Format-List Name,Enabled,Profile,Direction,Action
$existingRule = Get-NetFirewallRule -Name "CQ-SSH-Private" -ErrorAction SilentlyContinue
if ($null -eq $existingRule) {
  New-NetFirewallRule -Name "CQ-SSH-Private" -DisplayName "CyberQuest private SSH lab" -Direction Inbound -Protocol TCP -LocalPort 22 -RemoteAddress 192.168.77.0/24 -Profile Private -Action Allow
} else {
  Write-Output "CQ-SSH-Private already exists; no duplicate rule was created."
}
~~~

The first command displays the standard OpenSSH firewall rule if Windows created one. Check its Enabled and Profile values before continuing. The second part creates the named CyberQuest rule only if it does not already exist, preventing a duplicate-rule error.

The CyberQuest rule allows incoming SSH only from `192.168.77.0/24` and only on the Private network profile. Do not open the SSH server to Public profiles or a broad remote-address range. If the standard Windows rule is enabled for a wider profile or address range than this lab allows, stop and correct the disposable VM's firewall configuration before connecting; the narrower CyberQuest rule does not cancel a separate broader rule.

From Kali, verify and connect:

~~~bash
nc -vz -w 3 WINDOWS_LAB_IP 22
ssh -o StrictHostKeyChecking=ask WINDOWS_USER@WINDOWS_LAB_IP
~~~

Replace both placeholders with the Windows VM address and a normal Windows lab account. After login, use whoami, hostname and Get-Service sshd to verify the remote context.

Remove only the temporary firewall rule after the practical:

~~~powershell
Remove-NetFirewallRule -Name "CQ-SSH-Private"
~~~

Do not remove a pre-existing OpenSSH rule created by Windows setup unless you know it belongs to this lesson.

### 3.2 Android as an SSH server with Termux

This example applies to an Android phone you own. Install Termux from its official maintained distribution channel and keep the app updated. The exact Android permissions and battery behaviour depend on the device.

Inside Termux:

~~~bash
pkg update
pkg install openssh iproute2
whoami
ip -br addr
passwd
sshd
~~~

- pkg update refreshes Termux package metadata.
- pkg install openssh installs the SSH client/server tools.
- whoami prints the Termux app user name, often a numeric Android UID.
- ip -br addr displays addresses available to the app.
- passwd sets the Termux account password.
- sshd starts the SSH server. Termux commonly uses TCP port 8022 rather than the Linux default 22.

Find the phone's Wi-Fi IP address in Android network settings or with the ip output. Keep the phone and Kali on your private lab Wi-Fi and do not configure router port forwarding.

From Kali:

~~~bash
nc -vz -w 3 PHONE_LAB_IP 8022
ssh -p 8022 TERMUX_USER@PHONE_LAB_IP
~~~

- -p 8022 selects the Termux SSH server port.
- TERMUX_USER is the value returned by whoami inside Termux.
- PHONE_LAB_IP is the phone's actual private Wi-Fi address.

Inside the session, run whoami, pwd and ls. This provides access only to Termux's app sandbox, not unrestricted Android system files. Android may pause or terminate background apps; if the service stops, check Termux and that phone's battery/background settings.

For key-based login, copy the Kali public key into the Termux user's authorized_keys file and set permissions:

~~~bash
mkdir -p ~/.ssh
chmod 700 ~/.ssh
cat >> ~/.ssh/authorized_keys
chmod 600 ~/.ssh/authorized_keys
~~~

Paste the public key as one line, press Enter, then Ctrl+D. Reconnect from Kali using the dedicated key and port 8022.

On iPhone/iPad, normal iOS does not provide a general-purpose built-in SSH server for remote shell access. You can use an SSH client app to connect outward to your own Linux/Windows/Termux host. Do not assume the phone can accept inbound SSH without an explicitly installed, supported server environment.

### Prepare a harmless file before transferring it

On Kali, create a small file that contains no password or personal information:

~~~bash
mkdir -p ~/cyberquest-practice/ssh-transfer
cd ~/cyberquest-practice/ssh-transfer
printf 'This is a CyberQuest file-transfer practice file.\n' > report.txt
cat report.txt
ls -l report.txt
~~~

- `mkdir -p` creates the practice folder if it does not already exist.
- `cd` moves your terminal into that folder.
- `printf` writes one line into `report.txt`.
- `> report.txt` creates the file or replaces the contents of a file with that name in this practice folder.
- `cat` displays the file so you can confirm its contents.
- `ls -l` shows the file name, size, owner and permissions.

Expected `cat` output:

~~~text
This is a CyberQuest file-transfer practice file.
~~~

The file size shown by `ls -l` depends on the exact text. Continue only when you can see `report.txt` in the practice folder.

### 3.3 Copy files with SCP

From Kali, copy the harmless report to your disposable Linux VM:

~~~bash
scp -i ~/.ssh/cq_lab_ed25519 -P 22 ./report.txt cqstudent@TARGET_IP:/home/cqstudent/
~~~

- -i selects the key.
- -P (uppercase) selects the SSH port for SCP.
- The final argument is the remote destination path.
- SCP uses SSH encryption and the same host-key trust model.

**What success looks like:** SCP prints a progress line for `report.txt`, often ending with `100%`. The exact speed and transfer time vary. On the target VM, run:

~~~bash
ls -l /home/cqstudent/report.txt
cat /home/cqstudent/report.txt
~~~

The file should exist, and `cat` should print the same practice sentence. If it says “No such file or directory”, check the destination path and whether the SCP command completed. If it says “Permission denied”, check that you connected as `cqstudent` and that the destination is that user's home folder.

Copy a file back:

~~~bash
scp -i ~/.ssh/cq_lab_ed25519 -P 22 cqstudent@TARGET_IP:/home/cqstudent/report.txt ./report-from-target.txt
~~~

For a directory, use -r to copy recursively. Check filenames and destination before using it.

### 3.4 Transfer files interactively with SFTP

~~~bash
sftp -i ~/.ssh/cq_lab_ed25519 -P 22 cqstudent@TARGET_IP
~~~

Inside the SFTP prompt, type one line at a time:

~~~text
sftp> pwd
sftp> lpwd
sftp> ls
sftp> lls
sftp> put report.txt
sftp> get report.txt received-report.txt
sftp> bye
~~~

Example observations:
- `pwd` prints the remote folder, often `/home/cqstudent`.
- `lpwd` prints the local Kali folder, which should end in `/cyberquest-practice/ssh-transfer`.
- `ls` lists files on the remote VM; `lls` lists files on Kali.
- `put report.txt` uploads the local file.
- `get report.txt received-report.txt` downloads the remote file and saves the local copy under a different name.
- `bye` closes SFTP.

After you return to the Kali prompt, check the downloaded copy:

~~~bash
ls -l received-report.txt
cat received-report.txt
~~~

It should contain the same practice sentence. SFTP's exact progress messages vary by version.

pwd and ls inspect the remote side. lpwd and lls inspect the local Kali side. put uploads a file. get downloads a file. bye closes SFTP. SFTP is file transfer, not an interactive remote shell.

### 3.5 Local SSH port forwarding to one lab service

A tunnel is a protected passage for one network connection. First, you must start a small practice website on the remote Linux VM. You will make it listen only to that VM itself, not to the wider network.

On the disposable Linux VM, open a terminal and create the website:

~~~bash
mkdir -p ~/cyberquest-practice/ssh-web
cd ~/cyberquest-practice/ssh-web
printf '<h1>CyberQuest SSH tunnel works</h1>\n' > index.html
cat index.html
~~~

The last command should display:

~~~html
<h1>CyberQuest SSH tunnel works</h1>
~~~

Now start the practice web server on the remote VM:

~~~bash
python3 -m http.server 8080 --bind 127.0.0.1
~~~

- `python3` starts Python 3.
- `-m http.server` asks Python to run its built-in, simple web-server program.
- `8080` is the port number used by this practice website.
- `--bind 127.0.0.1` means “listen only for connections coming from this same VM”. This keeps the practice website from listening on the VM's other network interfaces.

You should see a message similar to `Serving HTTP on 127.0.0.1 port 8080`. Leave this terminal open. The server runs until you press Ctrl+C in this terminal.

**Now switch to Kali.** Open a second terminal there. Create the SSH tunnel with:

~~~bash
ssh -i ~/.ssh/cq_lab_ed25519 -N -L 127.0.0.1:18080:127.0.0.1:8080 cqstudent@TARGET_IP
~~~

- -N requests no remote shell or command.
- -L creates local forwarding.
- the first 127.0.0.1:18080 is the listener on Kali;
- the second 127.0.0.1:8080 is the destination as seen from the SSH server;
- the final host is the SSH target.

In another Kali terminal:

~~~bash
curl -i http://127.0.0.1:18080/
ss -lntp | grep ':18080'
~~~

The first command should show an HTTP response with a status line such as `HTTP/1.0 200 OK`, followed by the HTML heading `CyberQuest SSH tunnel works`. The second command should show that Kali is listening on local port 18080 while the tunnel is active.

The request travels through the encrypted SSH connection, then reaches port 8080 on the remote VM's loopback interface. This explains why the remote web server can remain hidden from other computers.

**Finish the exercise:** press Ctrl+C in the Kali terminal running the SSH tunnel. Run `ss -lntp | grep ':18080'` again; it should print no matching line. Then press Ctrl+C in the remote VM terminal running Python's web server. Only the two practice services you started should stop.

Do not bind the local tunnel to `0.0.0.0`; that would make the forwarded port available to other computers on Kali's networks unless separately blocked.

### Troubleshooting decision table

| Symptom | Check | Meaning |
|---|---|---|
| Connection timed out | ip route get, target IP, VM network and firewall | Path may be missing or packets filtered |
| Connection refused | systemctl status ssh, ss -lntp | Target reached but no listener accepted it, or it rejected the connection |
| Permission denied (publickey) | username, key path, authorized_keys, directory/file modes | The server did not accept the offered key for that account |
| Host identification changed | verify host-key fingerprint at target console | Server may have been rebuilt or identity may be unexpected |
| SSH works but remote command fails | remote shell, command path, permissions and quoting | Authentication succeeded; the remote command failed separately |
| Tunnel opens but curl fails | destination as seen from SSH server, target service bind, PermitOpen | SSH transport works but the target cannot reach the destination |

### Independent task

Connect from Kali to the Linux target and Windows VM. If you own an Android phone and have Termux installed, use the Termux section as an additional endpoint. Submit the hostname/private IP, host-key fingerprint source, SSH version/authentication method, remote whoami/id output, one file transfer in each direction, local tunnel request and listener cleanup, and firewall/service state after cleanup.

### Defensive connection

A SOC can observe SSH authentication, source address, user, process command line, new listeners, file transfers and long-lived tunnels. Defenders should correlate these records with asset inventory and expected administration windows rather than treating every SSH connection as malicious.

### Evidence and cleanup

Remove only the test firewall rule created for the exercise. Stop SSH daemons that you enabled solely for the lab unless the VM requires them for another course. Remove temporary keys only after confirming they are not reused elsewhere. Delete copied test files and close SSH/SFTP sessions. Keep private keys and known_hosts entries protected; never commit them to CyberQuest.

## References

- OpenSSH manual pages: https://man.openbsd.org/ssh
- Microsoft OpenSSH for Windows: https://learn.microsoft.com/windows-server/administration/openssh/openssh_install_firstuse
- Termux project: https://github.com/termux/termux-app
