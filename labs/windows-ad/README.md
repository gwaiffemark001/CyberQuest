# CyberQuest isolated Windows / Active Directory lab

This is a real Windows Server Active Directory Domain Services lab, not a Windows emulator, Samba mock or browser simulation. CyberQuest does not distribute Windows installation media, activation keys or credentials.

## Components
- **Domain controller:** learner-installed Windows Server 2022/2025 VM; domain cyberquest.test; static IP 10.77.0.10.
- **Domain member:** learner-installed Windows 11 Pro/Enterprise/Education VM.
- **Virtual network:** cyberquest-ad-isolated, 10.77.0.0/24, no libvirt forwarding element, NAT, bridged adapter or external route.
- **Provisioning:** Bash helper creates the private libvirt network and fixed VM definitions; PowerShell scripts configure AD DS, fictional OUs/users/groups, client join and read-only audit.

Windows media remains on the learner's computer. Use legitimately licensed media or official evaluation media. Microsoft Windows Server 2025 Evaluation Center: https://www.microsoft.com/en-us/evalcenter/download-windows-server-2025. Complete any required evaluation activation/servicing before the domain is formed, then remove temporary external adapters. Do not leave a DC connected to a general-purpose network.

## Host requirements
Use Ubuntu with hardware virtualization enabled (Intel VT-x or AMD-V), KVM, libvirt, QEMU, virt-install, virt-manager, OVMF and swtpm/swtpm-tools. Kali is not required. Recommended resources for both VMs together: 16 GB RAM, 4 CPU cores and 150 GB free storage. Defaults: DC 6144 MiB/80 GiB; Windows client 4096 MiB/64 GiB.
The helper uses qemu:///system and /var/lib/libvirt/images by default. The image folder must exist and be QEMU-readable. For alternate paths use CYBERQUEST_AD_IMAGE_DIR and CYBERQUEST_AD_LIBVIRT_URI deliberately.

## Create network and VMs
From the repository root:
    bash labs/windows-ad/scripts/cyberquest-ad-lab.sh network
    bash labs/windows-ad/scripts/cyberquest-ad-lab.sh create-dc /absolute/path/to/WindowsServer.iso
    bash labs/windows-ad/scripts/cyberquest-ad-lab.sh create-client /absolute/path/to/Windows11-Pro.iso
    bash labs/windows-ad/scripts/cyberquest-ad-lab.sh status
The helper refuses an existing VM/disk. Optional third/fourth arguments set RAM MiB and disk GiB. Complete Windows installation in virt-manager.

Before promoting the DC verify:
    virsh --connect qemu:///system domiflist cyberquest-ad-dc
It must show only cyberquest-ad-isolated. Do not attach default, virbr0, a host bridge, USB NIC or public network. Existing network XML containing any <forward> element is refused.

## Configure the domain
Copy Configure-DomainController.ps1 into the Server VM; run elevated. It configures 10.77.0.10/24 and DNS-to-self, installs AD DS and promotes cyberquest.test. DSRM password is prompted securely, not stored in the repository. Server reboots.
After restart run Seed-DemoDirectory.ps1 elevated. It creates CyberQuest OUs and fictional users/groups, prompting separately for each temporary password. No sample user is made a Domain Admin.

## Join and audit
Install Windows 11 Pro, Enterprise or Education. Windows Home cannot perform the normal AD domain join. Set its only NIC to DHCP, DNS to 10.77.0.10, verify nslookup cyberquest.test, then run Join-WindowsClient.ps1 elevated. It prompts for credentials and puts the computer under CyberQuest Workstations.
Run Audit-Directory.ps1 on the DC. It writes read-only CSV/JSON evidence; it does not modify accounts, passwords, ACLs, groups, GPOs or domain policy. Complete EXERCISES.md for guided practice.

## Safety and recovery
The VM network has no public internet. Windows Update, public DNS, Azure/Entra and online activation are unavailable while guests are on this isolated switch. Use licensed media activated/serviced before isolation; never join production or school domains or use real credentials.
Scripts do not forward network traffic, open firewall ports, install remote access, store passwords or delete VM disks. They create only cyberquest-ad-dc and cyberquest-ad-client. Shut down guests before snapshot/revert and follow Microsoft AD DS backup/VM-Generation ID recovery guidance instead of reverting an arbitrary live DC disk.
