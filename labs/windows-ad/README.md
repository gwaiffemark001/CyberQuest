# Windows and Active Directory lab

This lab provisions two genuine Windows virtual machines from evaluation/licensed media that you obtain directly from Microsoft. CyberQuest does not distribute Windows ISOs, activation keys or pre-built domain credentials.

## What you build

- **cq-ad-dc** — Windows Server, AD DS and DNS, static address 192.168.77.30.
- **cq-ad-client** — Windows 11 Pro/Enterprise/Education, DHCP address from the private lab range.
- Both guests have exactly one network adapter, attached to the same libvirt network used by the CyberQuest Linux target: cyberquest-isolated (192.168.77.0/24).
- The network uses libvirt forward mode none. There is no NAT, bridge, default route or internet uplink.

## Host requirements

- Kali Linux with working KVM/libvirt and hardware virtualisation.
- At least 16 GB RAM is a practical starting point for Kali plus the two Windows VMs.
- 120–150 GB free disk space, depending on the Windows images and snapshots.
- Windows Server evaluation/licensed media and a Windows 11 Pro/Enterprise/Education ISO.
- Packages: virt-manager, virt-install, qemu-system-x86, libvirt-daemon-system, swtpm and swtpm-tools.

Check the host first:

~~~bash
systemd-detect-virt
lscpu | grep -i virtualization
virsh --connect qemu:///system list --all
free -h
df -h
command -v virt-install
command -v swtpm
~~~

Install missing packages only after checking their Kali APT candidates. If qemu:///system access is denied, configure the local libvirt permissions before proceeding; do not switch to a bridged VM network to work around permissions.

## 1. Create or verify the private network

From the CyberQuest repository root:

~~~bash
sudo bash labs/windows-ad/create-vms.sh network
sudo virsh --connect qemu:///system net-info cyberquest-isolated
sudo virsh --connect qemu:///system net-dumpxml cyberquest-isolated
~~~

Expected properties include the network name cyberquest-isolated, IP 192.168.77.1/24, a DHCP range 192.168.77.100–192.168.77.150 and forward mode none. Stop if the XML contains NAT, bridge, route forwarding or an unexpected subnet. This is the same network used in the disposable Linux target guide.

## 2. Create the two Windows virtual machines

The helper checks the network definition, ISO path, RAM/disk bounds and existing VM/disk names. It refuses to overwrite a VM or disk. It creates one NIC only, attached to cyberquest-isolated, and has no disk-deletion command.

~~~bash
sudo bash labs/windows-ad/create-vms.sh create-dc "$HOME/Downloads/Windows_Server.iso"
sudo bash labs/windows-ad/create-vms.sh create-client "$HOME/Downloads/Windows_11.iso"
sudo bash labs/windows-ad/create-vms.sh status
~~~

Replace the ISO paths with the exact files you downloaded from Microsoft. The helper uses 6 GiB RAM/80 GiB disk for the domain controller and 4 GiB RAM/64 GiB disk for the client by default. For the Windows 11 client it requires a working swtpm installation and configures TPM 2.0. Finish Windows Setup in virt-manager.

If you create the guests manually, ensure each has a single NIC attached only to cyberquest-isolated. Do not add the default NAT network, a bridged NIC, USB tethering or a second physical network adapter.

## 3. Configure the domain controller

In virt-manager, open cq-ad-dc and install Windows Server. Rename the computer to CQ-DC01 before promoting it. Confirm Get-NetAdapter shows exactly one active lab NIC and that its interface alias is Ethernet (or pass the actual alias to the script).

Copy the CyberQuest Windows PowerShell scripts into the guest using an offline virtual CD or another trusted local file-transfer method. Do not give the Windows guests a public or home-network connection merely to download them.

In an elevated PowerShell window inside CQ-DC01:

~~~powershell
Get-NetAdapter
Get-NetIPConfiguration
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass -Force
.\Configure-DomainController.ps1
~~~

The script refuses to proceed unless exactly one active adapter is present, assigns 192.168.77.30/24, removes a default route on that adapter, configures DNS to the DC itself, installs AD DS management tools and prompts for a unique DSRM password. It then promotes the server into cq-lab.test and Windows restarts.

After reboot, verify:

~~~powershell
Get-ADDomain
Get-ADForest
Get-ADDomainController -Filter *
Get-DnsServerZone
ipconfig /all
Get-NetRoute -DestinationPrefix "0.0.0.0/0"
~~~

There should be no default route on the isolated domain-controller NIC. The domain name is a private .test namespace and must not be used as a production identity domain.

## 4. Seed fictional users and groups

In an elevated PowerShell window on CQ-DC01, run:

~~~powershell
.\Seed-DemoDirectory.ps1
~~~

The script creates a CyberQuest OU tree, three security groups and fictional accounts:

| Account | Group | Training purpose |
|---|---|---|
| maya.chen | CQ-SOC-Analysts | SOC investigation account |
| leo.morgan | CQ-Helpdesk | Helpdesk permissions |
| svc.backup | CQ-Service-Account-Review | Service-account review |

It prompts for unique lab-only passwords. None of these accounts is placed in Domain Admins. Passwords are never stored in the repository. Take a clean snapshot of the DC after the domain and training identities are ready.

## 5. Join the Windows client

Install Windows 11 Pro, Enterprise or Education in cq-ad-client. Windows Home does not support the standard AD domain-join workflow. Rename it CQ-WIN01, ensure its single NIC is attached to cyberquest-isolated and confirm that it receives an address in 192.168.77.100–192.168.77.150.

Copy the Join-WindowsClient.ps1 script into the client VM. In an elevated PowerShell window:

~~~powershell
Get-NetAdapter
Get-NetIPConfiguration
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass -Force
.\Join-WindowsClient.ps1
~~~

The script enables DHCP for the client address, sets DNS to 192.168.77.30, verifies the domain-controller LDAP SRV record and prompts for the synthetic CQ-LAB administrator credential. It joins the client to the CyberQuest Workstations OU and restarts.

After reboot, sign in using a synthetic domain account and verify:

~~~powershell
whoami
whoami /groups
nltest /dsgetdc:cq-lab.test
ipconfig /all
~~~

If the client cannot locate the domain controller, check its address, DNS server and private network before changing firewall settings. Do not add an internet gateway.

## 6. Run a read-only directory audit

On CQ-DC01, open elevated PowerShell and run:

~~~powershell
.\Audit-Directory.ps1
~~~

The script writes CSV/JSON inventory files under the current user's Desktop\CyberQuest-AD-Audit directory. It records users, groups, computers, selected account properties, privileged-group members and the default password policy. It does not modify AD objects.

Treat exported identity inventory as sensitive even when it contains fictional lab users. Do not commit real enterprise directories, passwords, recovery keys or authentication material.

## 7. Controlled break/fix and SOC investigation

Before changing any group, ACL, Group Policy setting or service configuration:

1. Shut down or snapshot both VMs.
2. Record the starting group membership, ACL and policy.
3. Change one training object at a time.
4. Generate benign test activity only with the fictional users.
5. Inspect Windows Security and Sysmon events on the client/DC.
6. Restore the intended least-privilege configuration.
7. Retest using the same lab account and verify that valid access still works.

Useful evidence includes Security events 4624/4625 for logons and 4720/4728 for account/group changes. Interpret IDs with provider, event fields, OS version and time context; an ID alone is not proof of an incident.

Forward only selected lab event channels to the CyberQuest SOC VM/Wazuh manager. Verify that the raw event actually arrives before writing a detection. Sysmon configuration determines which event types are collected.

## 8. Snapshot, shutdown and recovery

Take clean snapshots after the domain and client are built. Use snapshots before each deliberate misconfiguration. Preserve required evidence first; reverting a snapshot discards later changes.

From the Kali host:

~~~bash
sudo virsh --connect qemu:///system snapshot-list cq-ad-dc
sudo virsh --connect qemu:///system snapshot-list cq-ad-client
sudo virsh --connect qemu:///system shutdown cq-ad-client
sudo virsh --connect qemu:///system shutdown cq-ad-dc
sudo virsh --connect qemu:///system list --all
~~~

Do not delete VM disks until you have confirmed their names and paths and deliberately decided the lab is no longer needed. The VM builder does not delete VMs or disks.


## Advanced AD attack-path practical

Complete [AD_ATTACK_PATH_WORKSHEET.md](AD_ATTACK_PATH_WORKSHEET.md) after the base domain and client are provisioned. It uses guarded PowerShell seed/reset scripts to create a dedicated LabScenarios OU with a Kerberoast SPN, an AS-REP account, constrained/unconstrained/RBCD directory settings and a harmless delegated group-membership ACL. It includes Kali-side Impacket requests, offline John checks, Windows verification, detection evidence and cleanup. The exercise is restricted to cq-lab.test and requires a VM snapshot before it changes the directory.
