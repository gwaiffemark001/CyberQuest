# CyberQuest segmented pivot lab support

This folder contains the second libvirt network and narrowly scoped helpers used by the internal-network pivoting lesson.

- cyberquest-pivot-backend.xml defines 198.18.77.0/24 with forward mode none.
- prepare-network.sh creates and verifies only that network.
- attach-pivot-interface.sh attaches/detaches only the backend NIC on cq-linux-target.
- host-guard.sh temporarily blocks host-originated traffic to the backend subnet. It does not persist the rule and does not block traffic originated by the pivot VM.

Read curriculum/pentest/internal-networks-pivoting.md before changing the network.

The Kali host is also the libvirt hypervisor and can normally reach its libvirt bridges directly. When using it as the attacker, enable host-guard.sh during the tunnel tests. If another firewall manager owns the OUTPUT chain or the helper is incompatible, use a separate Kali attacker VM attached only to cyberquest-isolated instead.

No helper creates a VM, deletes a disk, enables IP forwarding, adds NAT, adds a physical bridge or creates an internet route.
