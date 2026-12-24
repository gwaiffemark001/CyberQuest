# Virtualization setup — Windows and multi-machine expert labs

CyberQuest v6 includes a real three-container office-network scenario. It does **not** yet provision Windows or Linux virtual machines, nor does it create an Active Directory domain. The Expert Track lessons and simulated AD exercises remain available offline without a hypervisor.

## Check support before installing anything

A VM provider depends on host operating system and edition, CPU architecture, firmware virtualization settings, memory, disk, hypervisor, permissions and possibly licensing. CyberQuest must detect the available provider before enabling a start button.

Potential providers:

- **Hyper-V** on supported Windows editions and hardware. It is not included in every Windows edition. Consult Microsoft's current edition and hardware requirements.
- **QEMU/KVM** on Linux when hardware virtualization and `/dev/kvm` access are available.
- **VirtualBox** where installed and supported by the host operating system.

Official references: [Hyper-V installation](https://learn.microsoft.com/en-us/windows-server/virtualization/hyper-v/get-started/install-hyper-v) · [Windows Sandbox requirements](https://learn.microsoft.com/en-us/windows/security/application-security/application-isolation/windows-sandbox/windows-sandbox-install/).

## Windows and Active Directory lab media

The learner must supply legally obtained Windows Server and Windows client installation media and applicable licences. CyberQuest does not redistribute proprietary ISO files, product keys or activation bypasses.

The proposed domain topology is:

1. Windows Server domain controller with DNS and a synthetic domain.
2. Windows client joined to the domain.
3. Optional member server / second client.
4. Analyst workstation with sample collection and reporting tools.

All VMs must use a dedicated isolated virtual switch or host-only network by default. Do not bridge the training domain to a home or work network. Take clean snapshots of all related VMs before exercises and revert them together to avoid domain-controller/client state mismatch.

## Copilot implementation boundary

`COPILOT_EXPERT_RANGE_HANDOFF.md` defines a VM-provider interface and the remaining work. Copilot can write provider adapters and setup checks, but actual VM creation and reset must be tested on the learner's machine. It must not enable firmware settings, install hypervisors or change virtual switches without explicit approval.

If the learner cannot run Windows VMs, use the offline AD concepts, diagrams and audit scenario data. Clearly label these as simulated; do not call them a real domain.
