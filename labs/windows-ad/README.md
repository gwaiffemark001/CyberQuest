# Windows and Active Directory lab

The Windows/AD path uses real Windows Server and Windows client virtual machines created from evaluation/licensed media that you obtain directly from Microsoft. CyberQuest does not distribute Windows ISOs, activation keys or pre-built domain credentials.

## Host requirements

- KVM/libvirt working on the Kali host (or another supported hypervisor).
- Hardware virtualisation enabled in firmware.
- 16 GB RAM is a practical starting point for a small DC plus client and Kali; more is better.
- Two Windows VM disks stored on a dedicated VM storage pool.
- The private CyberQuest libvirt network. Do not bridge the DC or client to your home/work network.
- A Windows Server evaluation/licensed ISO and a Windows client evaluation/licensed ISO.

Check host capability before creating VMs:

~~~bash
systemd-detect-virt
lscpu | grep -i virtualization
virsh list --all
virsh net-list --all
free -h
df -h
~~~

If KVM is unavailable or nested virtualisation is disabled, stop and resolve the hypervisor prerequisite before building a domain.

## Network design

Use a dedicated isolated virtual network such as cyberquest-isolated (192.168.77.0/24). The domain controller, client and Linux target may communicate on this network. Do not add:
- a bridged interface to the physical LAN;
- a NAT interface;
- a second adapter to the home router;
- port forwarding from the physical network;
- real corporate credentials or production DNS.

Create VM snapshots before domain promotion, client joining, group-policy changes and each controlled misconfiguration.

## Suggested VM sizing

| Guest | vCPU | RAM | Disk | Purpose |
|---|---:|---:|---:|---|
| CQ-DC01 | 2 | 4–6 GB | 60 GB | Windows Server, AD DS and DNS |
| CQ-WIN01 | 2 | 4 GB | 50 GB | Windows client joined to the private domain |

The values are starting points. Reduce resource allocations only if the guest remains stable and the feature you are studying still works.

## Build sequence

1. Create each VM with a single NIC attached only to the isolated network.
2. Install Windows from the ISO you obtained and verify Windows Update/build information.
3. Rename the Server guest CQ-DC01 and the client CQ-WIN01.
4. Configure the domain controller with a static lab IP on the private subnet and the intended DNS setting.
5. Install the AD DS and DNS roles and promote the server to a new lab forest such as cq-lab.test.
6. Reboot and verify the domain controller, DNS SRV records and time synchronisation.
7. Create synthetic users, groups, OUs and computer accounts. Use randomly generated lab-only passwords.
8. Join CQ-WIN01 to the domain through the Windows System settings or PowerShell.
9. Verify logon with a synthetic domain user and verify the computer account in AD.
10. Take a clean snapshot of both guests before starting the Active Directory assessment lessons.

PowerShell promotion commands vary by Server release and selected options. Follow the current Microsoft AD DS deployment guidance for your Windows Server version. Do not paste an example forest-promotion command without checking the server name, domain name, DNS plan, static IP and local administrator recovery details.

## Configure the domain controller network and promote the forest

Inside the Windows Server VM, identify the adapter alias first:

~~~powershell
Get-NetAdapter
Get-NetIPConfiguration
~~~

The example below assumes the isolated network interface is named Ethernet and assigns the domain controller 192.168.77.30/24. Replace the interface alias only after confirming it. This network has no router/internet gateway; the VM does not need a default route for the isolated domain exercises.

~~~powershell
New-NetIPAddress -InterfaceAlias "Ethernet" -IPAddress 192.168.77.30 -PrefixLength 24
Set-DnsClientServerAddress -InterfaceAlias "Ethernet" -ServerAddresses 127.0.0.1
Install-WindowsFeature AD-Domain-Services,DNS -IncludeManagementTools
Install-ADDSForest -DomainName "cq-lab.test" -DomainNetbiosName "CQ-LAB" -InstallDNS
~~~

The final command prompts for the Directory Services Restore Mode (DSRM) password and restarts the server after promotion. Use a unique lab-only DSRM password, save it securely and do not commit it. Check the interface and IP plan before changing an existing address.

On the Windows client VM, configure its NIC on the same private network, for example 192.168.77.31/24, with DNS set to 192.168.77.30. Then join the domain from an elevated PowerShell session:

~~~powershell
Add-Computer -DomainName "cq-lab.test" -Credential (Get-Credential) -Restart
~~~

Enter the synthetic CQ-LAB domain administrator credential in the secure prompt. Do not place it directly on the command line. After restart, sign in using a synthetic domain user and verify the domain controller can be located.

## Read-only verification

On the domain controller:

~~~powershell
Get-ADDomain
Get-ADForest
Get-ADDomainController -Filter *
Get-ADUser -Filter * | Select-Object -First 10 SamAccountName, Enabled
Get-ADGroup -Filter * | Select-Object -First 10 Name, GroupScope
~~~

On the client:

~~~powershell
whoami
whoami /groups
nltest /dsgetdc:cq-lab.test
ipconfig /all
~~~

Replace cq-lab.test with the domain you actually created. These commands should identify the domain, domain controller and current user context. If the client cannot locate the DC, check its DNS server and private network before changing firewall rules.

## Controlled break/fix sequence

The course creates a synthetic over-privileged group membership and a deliberately weak test share/ACL. Before changing either:
1. snapshot both guests;
2. record the current group membership and ACL;
3. identify the expected least-privilege model;
4. make one change at a time;
5. capture Windows Security and directory audit events;
6. restore the intended group/ACL;
7. retest using the same lab user.

Never use real accounts, production trusts, school/work domains, real service-account secrets or production GPOs.

## SOC telemetry

Enable relevant Windows Security auditing and Sysmon on the client and domain controller where supported. Forward the selected channels to the CyberQuest SOC VM/Wazuh manager using the supported Wazuh agent procedure. Record which events are expected and confirm they actually arrive. Do not assume that installing Sysmon enables every event; the configuration determines coverage.

## Shutdown and recovery

Stop the client and server guests when not in use. Preserve evidence, then revert snapshots if you need a clean state. Verify the isolated network still has no forwarding. When deleting the lab, confirm VM names and disk paths to avoid removing unrelated virtual machines.
