# Disposable VMs, containers, snapshots and recovery

**Execution boundary:** hypervisor commands run on the Kali host; guest commands run inside the VM. Read every command and confirm the VM name before changing its state.

## Learning outcomes

Explain host/guest separation, virtual networks, container boundaries, VM snapshots, restore procedures, resource limits and evidence preservation.

## Technical model

A virtual machine emulates hardware and runs its own kernel. A guest filesystem and process tree are separate from the host. A container isolates processes and namespaces but shares the host kernel; it is useful for application targets, not a complete replacement for a VM in kernel/privilege exercises.

A private virtual network should allow the attacker VM, target VM and SOC sensor to communicate only with each other and the host as required. Do not bridge the vulnerable target to your home router. A VM snapshot captures a point in the VM's disk/device state; it is a rollback mechanism, not a substitute for backups or evidence preservation.

## Lesson 1 — Inspect virtualisation readiness


### Command walkthrough

Run the following examples only in the named Windows VM, Linux target VM or Kali hypervisor context. Confirm the hostname/domain or VM identity first. Interpret the output in the context of your actual build; do not assume a successful query proves a security condition without validating permissions and configuration.

### Kali host — read-only checks

```bash
systemd-detect-virt
lscpu | grep -i virtualization
lsmod | grep -E 'kvm|vhost'
virsh --version
virsh list --all
```

These commands check whether the current environment is virtualised, whether CPU virtualisation flags are visible, whether KVM modules are loaded, and whether libvirt tools are installed. Results vary by CPU, BIOS/UEFI settings, kernel and host configuration. A dual-boot Kali installation on bare metal may be able to use KVM if hardware virtualisation is enabled; a guest inside another VM may not support nested virtualisation.

## Lesson 2 — Snapshots before controlled break/fix

### Kali host — hypervisor control

```bash
virsh list --all
virsh snapshot-list cq-linux-target
virsh snapshot-create-as cq-linux-target before-lab-change "Known-good before exercise"
virsh snapshot-list cq-linux-target
```

Replace `cq-linux-target` with the exact domain name shown by `virsh list --all`. Do not paste a guessed name. If snapshot support is not available, stop and configure a supported storage/snapshot strategy before destructive tasks.

After evidence is saved, a lab may be restored:

```bash
virsh snapshot-revert cq-linux-target before-lab-change
virsh domstate cq-linux-target
```

A revert discards later changes. Preserve the evidence you need first and verify the guest boots and returns to the expected network.

## Lesson 3 — Container target lifecycle

The Juice Shop Compose file binds its service to loopback and uses an internal network. Review the YAML before starting it. Then:

```bash
docker compose -f labs/juice-shop/compose.yaml config
docker compose -f labs/juice-shop/compose.yaml up -d
docker compose -f labs/juice-shop/compose.yaml ps
docker compose -f labs/juice-shop/compose.yaml down
```

If you use Podman, verify its Compose implementation and networking behaviour first. A successful `config` command validates syntax; `up` creates containers; `ps` shows current state; `down` removes the lab containers/network. Do not run `--privileged` to fix an ordinary lab permission problem.

### Guided practical

Create a Linux target VM and private network. Record the VM name, MAC address, guest IP, storage path and snapshot name. Start and stop the VM, revert the snapshot and prove the guest returns to the known-good state.

### Independent task

Document a recovery plan for a failed SSH configuration, a bad file permission and a broken web service. The plan must say where the console is, which snapshot to restore and what evidence to preserve.

### Defensive connection

A SOC analyst needs to know whether a host was restored or rebuilt after an incident. A penetration tester needs an agreed rollback mechanism before testing a service that could fail.

### Evidence and cleanup

Record the hypervisor, VM identity, network isolation and snapshot. Shut down unused guests to reclaim RAM and CPU.
