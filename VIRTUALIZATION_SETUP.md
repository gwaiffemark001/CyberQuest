# Virtualization setup — Windows and Active Directory lab

## Current state

CyberQuest now includes a **real, manually provisioned Windows Server / Active Directory lab** under `labs/windows-ad/`. It provides a fixed libvirt network definition, Bash helper to create two virtual machines, PowerShell scripts to promote a domain controller, seed fictional directory objects, join a client and export a read-only directory audit, plus guided exercises.

This is not an in-app VM manager. The browser and Linux sidecar do not create, start, snapshot, or delete VMs. Use the scripts on an Ubuntu Linux host with KVM/libvirt and learner-supplied Windows installation media. The sidecar capability response deliberately continues to report `virtualMachines: false`.

## Supported topology

- **Host:** Ubuntu Linux x86-64 with hardware virtualization (Intel VT-x or AMD-V), KVM, QEMU, libvirt, virt-install, virt-manager, OVMF and swtpm.
- **Domain controller:** Windows Server 2022/2025, static address `10.77.0.10/24`, domain `cyberquest.test`.
- **Domain member:** Windows 11 Pro, Enterprise or Education, DHCP address from the private range and DNS pointed at the DC. Windows Home is not suitable for the standard domain-join exercise.
- **Network:** libvirt network `cyberquest-ad-isolated`, subnet `10.77.0.0/24`, bridge `virbr-cqad`, no `<forward>` element, no NAT and no bridged/public interface.

Both VMs have exactly one virtual NIC at creation time. The DC PowerShell setup and client-join scripts remove the default route and use the private domain controller for DNS. The scripts refuse an existing libvirt network whose XML contains forwarding. Before using the domain, independently inspect the network XML and each guest's interfaces; never add a second adapter to a public/default/bridged network.

## Media, licensing and host requirements

CyberQuest does not distribute Windows ISOs, product keys, activation bypasses, recovery keys or credentials. Use licensed media or official evaluation media that you are entitled to use. Complete any evaluation activation or servicing that legally requires internet access before isolating the guests. Do not reconnect the domain controller to an ordinary NAT or bridged network after promotion.

Recommended memory for both VMs together is 16 GB or more, with four CPU cores and at least 150 GB free storage. Defaults are 6144 MiB RAM / 80 GiB disk for the server and 4096 MiB RAM / 64 GiB disk for the client. The client VM also requires a virtual TPM 2.0; install `swtpm` and `swtpm-tools`. The helper does not install hypervisor packages or change BIOS/UEFI settings.

## Create the lab

Read `labs/windows-ad/README.md` first. From the repository root:

~~~bash
bash labs/windows-ad/scripts/cyberquest-ad-lab.sh network
bash labs/windows-ad/scripts/cyberquest-ad-lab.sh create-dc /absolute/path/to/WindowsServer.iso
bash labs/windows-ad/scripts/cyberquest-ad-lab.sh create-client /absolute/path/to/Windows11-Pro.iso
bash labs/windows-ad/scripts/cyberquest-ad-lab.sh status
~~~

The helper uses `qemu:///system` and `/var/lib/libvirt/images` by default. Set `CYBERQUEST_AD_LIBVIRT_URI` or `CYBERQUEST_AD_IMAGE_DIR` only when you understand the alternate path. It refuses to overwrite an existing VM definition or disk and has no command to delete VM disks or attach external NICs. Complete ordinary Windows installation in virt-manager.

Before promoting the DC, verify its NIC list:

~~~bash
virsh --connect qemu:///system domiflist cyberquest-ad-dc
virsh --connect qemu:///system net-dumpxml cyberquest-ad-isolated
~~~

The DC must have only the CyberQuest network. The network XML must contain no forwarding element.

## Provision and practise

Copy `Configure-DomainController.ps1` into the Server VM and run it from an elevated PowerShell session. It sets the DC's static address and DNS, removes its default route, installs AD DS and promotes `cyberquest.test`. The DSRM password is requested as a SecureString and is not stored in the repository.

After the DC reboots, run `Seed-DemoDirectory.ps1` elevated. It creates the fictional CyberQuest OUs and groups, and prompts for a unique temporary password for each sample account. No sample user is made a Domain Admin.

Install Windows 11 Pro/Enterprise/Education in the client VM. Confirm the client's only NIC is attached to the private network, then run `Join-WindowsClient.ps1` elevated. It points DNS at `10.77.0.10`, removes the default route, obtains credentials interactively and joins the CyberQuest Workstations OU.

Run `Audit-Directory.ps1` on the DC to create CSV/JSON inventories of users, groups, computers, privileged-group membership and password policy. This script is read-only. Follow `labs/windows-ad/EXERCISES.md` for GPO, event-log and professional reporting exercises.

## Reset and recovery

Shut down both guests before creating or reverting snapshots. Snapshot/recovery of a domain controller must follow Microsoft's Active Directory backup and VM-Generation ID-aware recovery guidance; reverting only one VM can create inconsistent domain state. The helper intentionally does not delete disks or automate DC snapshot recovery. Preserve evidence you need before removing VM storage in virt-manager.

## Other host operating systems

Windows browser mode does not provide this Linux libvirt helper. Hyper-V, VirtualBox, WSL and Windows-hosted VM provisioning are not wired into CyberQuest and have not been verified for this lab. Do not describe those options as supported providers. If the learner's computer cannot run the two VMs, use the offline AD lessons and clearly labelled simulated exercises instead.
