# Linux administration, services, SSH and remote device access

**Execution boundary:** read-only inspection commands run on Kali as your normal user. Package installation and service changes must be performed only on your own disposable CyberQuest Linux/Windows VMs or devices you control. SSH connections in this practical use the private CyberQuest VM network. Do not expose a lab SSH server to the public internet.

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

### Guided practical

Start the SSH service, confirm the listener, and test TCP 22 from Kali. Record the actual target address, route, service state and connection result. Do not continue until the target is correct.

## Lesson 2 — Verify host identity and connect with an SSH key

### 2.1 Read the server host-key fingerprint

On the target VM console:

~~~bash
sudo ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub
~~~

This prints the fingerprint of the server's Ed25519 host public key. Record it from the console or another trusted channel.

On Kali, collect the key that the network connection presents:

~~~bash
ssh-keyscan -t ed25519 -p 22 TARGET_IP
~~~

ssh-keyscan asks the host for public host keys. It does not validate that the host is legitimate. Compare its fingerprint with the one obtained from the target console before accepting it.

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
ssh-copy-id -i ~/.ssh/cq_lab_ed25519.pub labuser@TARGET_IP
~~~

Replace labuser and TARGET_IP with the actual target account and address. ssh-copy-id makes an initial SSH login, then appends the public key to that account's authorized_keys file. Enter the lab account password when prompted. The private key is not uploaded.

If ssh-copy-id is unavailable, use the VM console to create ~/.ssh with mode 700, append the public key to ~/.ssh/authorized_keys and set authorized_keys mode 600.

### 2.4 Connect and verify the session identity

~~~bash
ssh -i ~/.ssh/cq_lab_ed25519 -o IdentitiesOnly=yes -o StrictHostKeyChecking=ask labuser@TARGET_IP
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
ssh -i ~/.ssh/cq_lab_ed25519 -o IdentitiesOnly=yes labuser@TARGET_IP 'hostname; whoami; id; uptime'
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
Get-NetFirewallRule -Name "OpenSSH-Server-In-TCP" -ErrorAction SilentlyContinue
New-NetFirewallRule -Name "CQ-SSH-Private" -DisplayName "CyberQuest private SSH lab" -Direction Inbound -Protocol TCP -LocalPort 22 -RemoteAddress 192.168.77.0/24 -Profile Private -Action Allow
~~~

This creates a private-profile inbound rule limited to the CyberQuest subnet. Do not open the SSH server to Public profiles or a broad remote-address range.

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

### 3.3 Copy files with SCP

From Kali, copy a harmless report to your disposable Linux VM:

~~~bash
scp -i ~/.ssh/cq_lab_ed25519 -P 22 ./report.txt labuser@TARGET_IP:/home/labuser/
~~~

- -i selects the key.
- -P (uppercase) selects the SSH port for SCP.
- The final argument is the remote destination path.
- SCP uses SSH encryption and the same host-key trust model.

Copy a file back:

~~~bash
scp -i ~/.ssh/cq_lab_ed25519 -P 22 labuser@TARGET_IP:/home/labuser/report.txt ./report-from-target.txt
~~~

For a directory, use -r to copy recursively. Check filenames and destination before using it.

### 3.4 Transfer files interactively with SFTP

~~~bash
sftp -i ~/.ssh/cq_lab_ed25519 -P 22 labuser@TARGET_IP
~~~

Inside the SFTP prompt:

~~~text
sftp> pwd
sftp> lpwd
sftp> ls
sftp> lls
sftp> put report.txt
sftp> get report.txt
sftp> bye
~~~

pwd and ls inspect the remote side. lpwd and lls inspect the local Kali side. put uploads a file. get downloads a file. bye closes SFTP. SFTP is file transfer, not an interactive remote shell.

### 3.5 Local SSH port forwarding to one lab service

Suppose the disposable Linux VM can reach a training web service at its own loopback port 8080. From Kali:

~~~bash
ssh -i ~/.ssh/cq_lab_ed25519 -N -L 127.0.0.1:18080:127.0.0.1:8080 labuser@TARGET_IP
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

The request travels through the SSH connection. Stop the tunnel with Ctrl+C and verify the listener is gone. Do not bind the listener to 0.0.0.0 unless the exercise explicitly needs another device to access it.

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
