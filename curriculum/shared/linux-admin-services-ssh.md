# Linux administration, services, SSH and host security

**Execution boundary:** read-only inspection commands run on Kali as your normal user. Package installation and service changes require elevated privileges and should be performed only when the lesson explicitly says. SSH exercises connect only to the disposable Linux VM you created.

## Learning outcomes

Use APT safely, verify package provenance and installed versions, understand systemd units, inspect logs, configure a dedicated SSH key for a private target, validate host identity and explain common Linux hardening controls.

## Technical model

Kali is a rolling distribution built from Debian. APT resolves package dependencies using configured repositories and signed metadata. A package candidate is not necessarily the same as the installed version; package version, repository origin and update date should be recorded before relying on a tool.

systemd manages services through units. A running process is not automatically a systemd service, and a service can be active but unhealthy at the application level. Logs may be available through journald, traditional log files, application-specific files or a remote collector.

SSH provides encrypted remote access. The client authenticates the server using its host key, then authenticates the user using a password, key or another configured method. Host-key verification and user authentication are different checks. A successful login does not prove that the server is correctly hardened.

## Lesson 1 — APT, package versions and service state


### Command walkthrough

Run each example in the environment named by the lesson. Confirm the machine identity and target before execution. Read the options, run one command at a time, and record the actual output; do not broaden the target scope to resolve an error.

### Command walkthrough — Kali host, read-only first

```bash
apt-cache policy nmap
dpkg-query -W -f='${Package} ${Version}\n' nmap
command -v nmap
nmap --version
systemctl status ssh --no-pager
```

- `apt-cache policy` shows the installed and candidate versions and repository sources.
- `dpkg-query -W` asks the local package database for the installed package; the format string prints package and version.
- `command -v` resolves the executable through PATH.
- `--version` asks Nmap to print its own version.
- `systemctl status` queries service state; it does not start or stop the service.

If a service name is unknown, inspect installed unit files with `systemctl list-unit-files --type=service`. Do not enable or start a daemon because a lesson mentions it; first decide whether it is required and which interface it will listen on.

### Guided practical

Choose one Kali tool required by a current module. Record its package candidate, installed version, executable path and documentation command. Compare with the official project's version information. If missing, review the APT proposal before installing.

## Lesson 2 — SSH keys, server identity and remote access

### Technical model

An SSH public/private key pair provides an asymmetric authentication credential. The private key stays with the client; the public key is installed for the target account. The SSH server presents a host key to identify itself. The first connection creates a trust decision, not a formality.

### Command walkthrough — Kali host, normal user

```bash
ssh-keygen -t ed25519 -a 64 -f ~/.ssh/cq_lab_ed25519
chmod 700 ~/.ssh
chmod 600 ~/.ssh/cq_lab_ed25519
ssh-keygen -lf ~/.ssh/cq_lab_ed25519.pub
```

- `-t ed25519` selects the key algorithm.
- `-a 64` increases the bcrypt KDF rounds used to protect the private key passphrase.
- `-f` chooses the output path.
- `chmod 700` makes the SSH directory accessible only to its owner.
- `chmod 600` allows only the owner to read/write the private key.
- `ssh-keygen -lf` displays the public key fingerprint.

If the file already exists, do not overwrite it. Choose a new lab-specific filename. A passphrase protects the private key at rest; do not copy it into the target VM or repository.

Copy the public key using your hypervisor console or a verified trusted method. On the target VM, confirm the username and install it under that user's `~/.ssh/authorized_keys`. Then verify the host fingerprint through the VM console before first SSH login.

```bash
ssh -o StrictHostKeyChecking=ask -i ~/.ssh/cq_lab_ed25519 labuser@192.168.77.20
```

Replace the address and username with values verified from the actual VM. `-o StrictHostKeyChecking=ask` asks you to approve a previously unseen host key; compare the fingerprint to the console value. Do not approve an unexpected changed key.

### Guided practical

Log into the disposable target, run `whoami`, `id`, `hostname` and `ip -br addr`, then exit. Verify that the private key remains on Kali and that the target's host key is present in your known_hosts file.

## Lesson 3 — Services, logs, firewall and recovery

### Command walkthrough — Kali host or named target as stated

```bash
systemctl is-active ssh
systemctl is-enabled ssh
journalctl -u ssh -n 30 --no-pager
ss -lntup
```

- `is-active` checks whether the service is active now.
- `is-enabled` checks whether it is configured to start automatically.
- `journalctl -u ssh` filters logs for the SSH unit.
- `ss -lntup` shows listening TCP/UDP sockets and process details; process names may require elevated privileges.

Do not expose SSH to a public interface to complete this exercise. Keep the target on a private lab network and use its console if the service becomes unreachable.

### Controlled break/fix

On the disposable target only, change an SSH setting using a configuration backup, validate syntax with `sshd -t`, restart only after syntax passes, and confirm a new login from a second terminal before closing the existing session. Restore the original configuration if authentication fails. Never perform this exercise on your daily Kali host.


### Independent task

On the disposable target VM, compare password and public-key SSH authentication without changing the Kali host. Record the server host-key fingerprint from the VM console, verify it on the client, then document the difference between server identity verification and user authentication. Finish by showing that your private key remains on Kali and that the target account has only the intended group membership.

### Defensive connection

A SOC investigation may correlate SSH authentication failures, successful logins, source IP, account group membership, sudo activity and subsequent process execution. A penetration tester may check weak authentication or excessive remote privileges, then recommend key-based access, MFA where supported, source restrictions and least privilege.

### Evidence and cleanup

Record package version, service state, listening address, host-key fingerprint source and test result. Revert the target configuration to the intended secure state and confirm remote access still works.
