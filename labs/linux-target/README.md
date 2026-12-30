# Disposable Linux target VM: controlled privilege and service lab

This is a real Linux guest intended for controlled break/fix exercises. It is not your Kali workstation. The VM is attached to a libvirt network with no NAT, no forwarding and no bridge to your home router.

## Requirements

- KVM/libvirt installed and working on the Kali host.
- One Linux ISO you obtained from its official distribution site.
- At least 2 vCPU, 2–4 GB RAM and 20 GB virtual disk.
- A snapshot-capable disk format/storage pool.
- The isolated CyberQuest virtual network defined in cyberquest-isolated.xml.

Do not proceed if your VM network is attached to the physical LAN or if you cannot restore a known-good snapshot.


## Managed lifecycle with `vmctl.py`

The repository includes `vmctl.py` to manage only the fixed `cq-linux-target` guest. It checks the real KVM/libvirt prerequisites, verifies that the named CyberQuest network explicitly uses `forward mode=none`, and refuses unexpected network interfaces, remote graphics listeners, other disk paths, non-qcow2 disks and backing chains. It does not run commands inside a guest and does not simulate VM operations.

Run these commands on the **Kali hypervisor host**, from the CyberQuest repository root. Use your normal account when it has permission to access `qemu:///system`; prefix the command with `sudo` only if your host's libvirt permissions require it.

```bash
python3 labs/linux-target/vmctl.py preflight
python3 labs/linux-target/vmctl.py create --iso "$HOME/Downloads/debian.iso" --memory-mib 3072 --vcpus 2 --disk-gib 20
python3 labs/linux-target/vmctl.py status
python3 labs/linux-target/vmctl.py start
python3 labs/linux-target/vmctl.py shutdown
python3 labs/linux-target/vmctl.py snapshot --name clean-install
python3 labs/linux-target/vmctl.py restore --name clean-install
```

`create` requires an existing Linux `.iso` path and refuses to overwrite a VM or disk with the fixed name. It defines or starts only the non-forwarding CyberQuest network and creates one guest NIC, one dedicated qcow2 disk and a loopback-only SPICE console. Complete the guest operating-system installation in the VM console before taking the clean snapshot. If `virt-install` fails part-way through, inspect its output and the libvirt inventory before retrying; the manager deliberately does not delete partially created resources automatically.

`status` reports the VM state, disk, attached interfaces and snapshots. `start` revalidates the guest topology before starting it. `shutdown` requests a graceful guest shutdown; run `status` again until the state is `shut off` before snapshotting or restoring. Snapshot creation and restore both require the guest to be shut off. Export any evidence needed for the lesson before restoring, because rollback discards post-snapshot changes.

For permanent removal, first preserve evidence and verify the exact guest is shut off. This command requires both the exact domain name and an explicit disk-deletion flag:

```bash
python3 labs/linux-target/vmctl.py destroy --confirm-domain cq-linux-target --delete-disk
```

This permanently removes the `cq-linux-target` libvirt definition and its dedicated `/var/lib/libvirt/images/cq-linux-target.qcow2` disk. It deliberately leaves the shared `cyberquest-isolated` network in place. Do not run the destroy command if you are unsure which VM or disk it will remove.

## 1. Define and start the isolated network

From the Kali host:

~~~bash
sudo virsh net-define labs/linux-target/cyberquest-isolated.xml
sudo virsh net-start cyberquest-isolated
sudo virsh net-autostart cyberquest-isolated
sudo virsh net-list --all
sudo virsh net-dumpxml cyberquest-isolated
~~~

The XML uses forward mode none. Confirm that no NAT or bridge forwarding is present. The subnet in this example is 192.168.77.0/24; check that it does not overlap an existing route before starting it.

## 2. Create your VM

Use virt-manager or virt-install and select:
- the Linux ISO you downloaded and verified;
- a qcow2 disk stored in your libvirt pool;
- 2 or more vCPUs and 2–4 GB RAM;
- one NIC attached to the cyberquest-isolated network;
- no default NAT interface, no bridged NIC and no USB passthrough.

Name the VM cq-linux-target. Install a supported Debian/Ubuntu-family guest and create a normal user named cqstudent. Do not reuse your Kali password.

After installation, open the VM console and run:

~~~bash
hostname
ip -br addr
ip route
systemd-detect-virt
~~~

Record the guest IP lease from the VM console and compare it to the DHCP lease in libvirt. Do not guess the address.

## 3. Take a clean snapshot

From the Kali host:

~~~bash
sudo virsh snapshot-create-as cq-linux-target clean-install "Clean Linux target after installation"
sudo virsh snapshot-list cq-linux-target
~~~

Verify the snapshot exists before provisioning the lab exercise. Snapshot behaviour depends on disk format and storage configuration; test a restore before relying on it for destructive training.

## 4. Provision the controlled misconfiguration

Copy the repository's provision-lab.sh into the guest using the VM console or an approved file-transfer method. Run it inside the guest, not on Kali:

~~~bash
sudo bash provision-lab.sh --confirm-disposable-vm
~~~

The script refuses to run unless it detects virtualisation, has root privilege and receives the explicit confirmation flag. It creates a lab group/user, a root-run systemd timer and a group-writable script under /opt/cq-lab. The script's only privileged action is writing a marker in /var/tmp/cq-lab-marker.log.

This is intentionally vulnerable: members of the cq-lab group can alter a script later executed by a root service. It is only safe because the VM is isolated and disposable. Do not copy the script or systemd unit to a production machine.

## 5. Investigate, break, repair and retest

Inside the guest, inspect:

~~~bash
id
sudo -l
stat -c '%A %a %U:%G %n' /opt/cq-lab/maintenance.sh
systemctl status cq-lab-maintenance.timer --no-pager
systemctl cat cq-lab-maintenance.service
journalctl -u cq-lab-maintenance.service -n 30 --no-pager
~~~

Explain:
- which users belong to cq-lab;
- who owns the script;
- who can write it;
- which identity the service runs as;
- which event proves that the service ran.

The guided exercise will ask you to change a harmless marker-writing line, observe the resulting marker, then repair the ownership and mode so only root can modify the script. Never replace it with a command that changes accounts, installs remote access, deletes data or modifies the host.

Repair:

~~~bash
sudo chown root:root /opt/cq-lab/maintenance.sh
sudo chmod 0750 /opt/cq-lab/maintenance.sh
sudo systemctl restart cq-lab-maintenance.timer
stat -c '%A %a %U:%G %n' /opt/cq-lab/maintenance.sh
~~~

Verify cqstudent can no longer write the script, but the root service still runs and writes the expected benign marker. Then inspect the journal again.

## 6. Restore and clean up

From the Kali host, preserve the notes/logs you need, shut down the guest and revert to the clean snapshot:

~~~bash
sudo virsh shutdown cq-linux-target
sudo virsh snapshot-revert cq-linux-target clean-install
sudo virsh domstate cq-linux-target
~~~

Verify the guest boots and has its expected baseline. When the entire lab is no longer needed, remove the VM/disk deliberately and then remove the isolated network. Do not delete a disk or network until you have confirmed its name and backed up evidence.

## Expected learning outcome

You will have used real Linux users/groups, filesystem ownership and modes, systemd timers, logs, sudo and libvirt snapshots. The activity teaches why a writable file executed by a privileged service is dangerous, how to prove the execution context and how to repair the root cause.
