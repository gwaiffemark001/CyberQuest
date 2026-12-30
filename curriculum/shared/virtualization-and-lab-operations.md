# Disposable VMs, containers, snapshots and isolated lab operations

**Execution boundary:** hypervisor commands run on the Kali host; guest commands run inside the VM. Read every command and confirm the VM/network name before changing its state. Do not bridge a vulnerable target to the household router or public network.

## Learning outcomes

You will:
1. distinguish a host, a guest VM and a container;
2. inspect KVM/libvirt readiness and resource capacity;
3. define and verify a private libvirt network with no forwarding;
4. create a disposable Linux VM with one private NIC;
5. inspect disks, interfaces, routes and DHCP leases;
6. create, verify and restore a snapshot;
7. understand why a snapshot is not a separate backup;
8. run a loopback-bound vulnerable application in Docker;
9. plan RAM/CPU/disk so the SIEM and target VMs are not overloaded;
10. document and restore the known-good lab baseline.

## Technical model — VM versus container

A **virtual machine** emulates hardware and runs its own kernel. Guest processes, users and filesystems are separate from the host. A KVM guest is suitable for kernel, privilege and operating-system exercises.

A **container** isolates processes using namespaces, cgroups and other kernel facilities but shares the host kernel. It is useful for application targets such as Juice Shop, but it is not a full replacement for a separate VM in kernel or low-level privilege exercises.

A **private virtual network** connects only the intended lab VMs. The CyberQuest Linux target network uses libvirt forward mode none. That means libvirt does not provide NAT, a physical bridge or an external route for the guests.

A **snapshot** records a VM state for rollback. Snapshot support and consistency depend on disk format, storage backend, guest state and snapshot type. A snapshot is not an independent backup: deletion or corruption of the underlying disk can destroy both the current state and snapshot chain.

## Lesson 1 — Inspect virtualisation readiness and define the private network

### Command walkthrough — check host capacity and libvirt readiness

The following commands are read-only preflight checks. Record the actual CPU, memory, disk, KVM and libvirt state before defining a network or VM.



### 1.1 Check the Kali host

~~~bash
hostnamectl
systemd-detect-virt
lscpu | grep -i virtualization
free -h
df -h /var/lib/libvirt/images
lsmod | grep -E 'kvm|vhost'
virsh --version
virsh list --all
~~~

These commands report host identity, whether the current system is itself virtualised, CPU virtualisation flags, memory, libvirt storage capacity, KVM modules and libvirt VM inventory. A bare-metal dual-boot Kali host may use KVM if hardware virtualisation is enabled in firmware and supported by the running kernel. A Kali guest inside another VM may require nested virtualisation.

Check host validation:

~~~bash
sudo virt-host-validate
~~~

Review any warning before creating VMs. Do not assume the hypervisor is ready just because virsh is installed.

### 1.2 Inspect the CyberQuest isolated network

From the repository root:

~~~bash
sudo virsh --connect qemu:///system net-info cyberquest-isolated
sudo virsh --connect qemu:///system net-dumpxml cyberquest-isolated
~~~

The network XML is in labs/linux-target/cyberquest-isolated.xml. It defines:
- network name cyberquest-isolated;
- bridge virbr77;
- address 192.168.77.1/24;
- DHCP range 192.168.77.100–192.168.77.150;
- forward mode none.

Before defining the network, check that 192.168.77.0/24 does not overlap a route already used on your host:

~~~bash
ip route
ip route get 192.168.77.100
~~~

If the subnet overlaps an existing network, stop and resolve the conflict before starting the lab. Do not change the range without updating the network XML, lab instructions and test inventory together.

Define and start the private network if it is not already present:

~~~bash
sudo virsh --connect qemu:///system net-define labs/linux-target/cyberquest-isolated.xml
sudo virsh --connect qemu:///system net-start cyberquest-isolated
sudo virsh --connect qemu:///system net-autostart cyberquest-isolated
sudo virsh --connect qemu:///system net-list --all
~~~

If the network already exists, do not define a duplicate. Inspect net-info and net-dumpxml first.

### 1.3 Create a Linux guest

Use virt-manager or virt-install and choose:
- an official Debian/Ubuntu ISO that you obtained and verified;
- a qcow2 virtual disk in the libvirt pool;
- at least 2 vCPUs, 2–4 GB RAM and 20 GB disk;
- exactly one NIC attached to cyberquest-isolated;
- no NAT NIC, bridged NIC or USB passthrough.

A typical installation command:

~~~bash
sudo virt-install \
  --connect qemu:///system \
  --name cq-linux-target \
  --memory 3072 \
  --vcpus 2 \
  --machine q35 \
  --os-variant generic \
  --disk path=/var/lib/libvirt/images/cq-linux-target.qcow2,format=qcow2,size=20 \
  --cdrom "$HOME/Downloads/debian.iso" \
  --network network=cyberquest-isolated,model=virtio \
  --graphics spice,listen=127.0.0.1 \
  --noautoconsole
~~~

Replace the ISO path with the actual file on your host. The command creates a guest with one private NIC. virt-install options vary by distribution/virt-install version; check virt-install --help if an option is unavailable rather than adding a public network to make installation easier.

After installation, create the normal synthetic user cqstudent and verify the guest from its console:

~~~bash
hostnamectl
ip -br addr
ip route
systemd-detect-virt
~~~

Record the guest IP from the console and compare it with the libvirt DHCP lease.

### 1.4 Inspect the guest network from the hypervisor

On the Kali host:

~~~bash
sudo virsh --connect qemu:///system domiflist cq-linux-target
sudo virsh --connect qemu:///system net-dhcp-leases cyberquest-isolated
sudo virsh --connect qemu:///system domblklist cq-linux-target --details
~~~

domiflist reports virtual NICs, dom-dhcp-leases reports leases issued by the private network, and domblklist reports the guest's backing disk. The guest should have one NIC on cyberquest-isolated. Do not assume the current DHCP address is permanent unless you reserve it or configure a static address inside the isolated network.

## Lesson 2 — Snapshots, storage and safe recovery

### 2.1 Inspect the virtual disk

~~~bash
sudo qemu-img info /var/lib/libvirt/images/cq-linux-target.qcow2
sudo virsh --connect qemu:///system domstate cq-linux-target
~~~

qemu-img info reports image format, virtual size, actual disk use and backing information. domstate reports whether the guest is running or shut off.

### 2.2 Take a clean snapshot

After the OS, updates and synthetic user are ready, shut down the VM cleanly:

~~~bash
sudo virsh --connect qemu:///system shutdown cq-linux-target
sudo virsh --connect qemu:///system domstate cq-linux-target
~~~

When it reports shut off, create the snapshot:

~~~bash
sudo virsh --connect qemu:///system snapshot-create-as cq-linux-target clean-install "Clean Linux target after installation"
sudo virsh --connect qemu:///system snapshot-list cq-linux-target
~~~

Use the exact domain name shown by virsh list --all. Snapshot behaviour depends on disk format and storage configuration; test a restore before relying on it for destructive training.

### 2.3 Provision and verify the controlled exercise

Boot the guest and run the guarded provisioning script inside the guest, not on Kali:

~~~bash
sudo bash labs/linux-target/provision-lab.sh --confirm-disposable-vm
~~~

If you copied the script to the guest, use its actual local path. The script requires root, detects virtualisation and requires the explicit confirmation flag. It creates the cq-lab group/user, root-run timer and group-writable script under /opt/cq-lab. The privileged action is restricted to writing the benign marker file in /var/tmp/cq-lab-marker.log.

Inspect the service and permissions:

~~~bash
id cqstudent
stat -c '%A %a %U:%G %n' /opt/cq-lab/maintenance.sh
systemctl cat cq-lab-maintenance.service
systemctl cat cq-lab-maintenance.timer
journalctl -u cq-lab-maintenance.service -n 20 --no-pager
~~~

The exercise is intentionally vulnerable only inside this disposable guest. Do not copy the script or unit file to a production machine.

### 2.4 Preserve evidence before reverting

Before reverting, export and hash the evidence required by the lesson. A snapshot revert discards later changes, so do not revert first and then expect to recover unexported logs.

From the host:

~~~bash
sudo virsh --connect qemu:///system shutdown cq-linux-target
sudo virsh --connect qemu:///system snapshot-list cq-linux-target
~~~

Confirm the exact snapshot name and VM before continuing.

### 2.5 Revert and verify

~~~bash
sudo virsh --connect qemu:///system snapshot-revert cq-linux-target clean-install
sudo virsh --connect qemu:///system domstate cq-linux-target
sudo virsh --connect qemu:///system domiflist cq-linux-target
~~~

Start the guest from virt-manager or virsh and verify its baseline hostname, IP, services and expected user. The snapshot reverts changes made after the snapshot; it may also revert logs and configuration that you intended to preserve.

### Guided practical — create, snapshot, change and restore one VM

Complete this practical with cq-linux-target only:

1. Verify the isolated network XML and the guest's single NIC.
2. Create the clean-install snapshot only after the OS and normal user are ready.
3. Boot the guest and record hostname, IP, route and service state.
4. Provision the controlled lab script and capture the before-state hash.
5. Complete the break/fix task and export the evidence before reverting.
6. Shut down the guest and revert to clean-install.
7. Boot again and prove that the VM returned to the expected hostname, account, network and service baseline.

Use the exact virsh commands in Lesson 2. Do not delete the disk or redefine the network during this assessment.


## Managed Linux target lifecycle — `vmctl.py`

The repository's `labs/linux-target/vmctl.py` provides real, guarded libvirt lifecycle commands for `cq-linux-target`. This is not a simulator and it does not run commands inside the guest. Run it on the Kali hypervisor host from the repository root. It checks `/dev/kvm`, installed hypervisor tools, access to `qemu:///system`, the explicit no-forwarding network configuration, and the live guest's disk and NIC topology.

```bash
python3 labs/linux-target/vmctl.py preflight
python3 labs/linux-target/vmctl.py create --iso "$HOME/Downloads/debian.iso" --memory-mib 3072 --vcpus 2 --disk-gib 20
python3 labs/linux-target/vmctl.py status
python3 labs/linux-target/vmctl.py start
python3 labs/linux-target/vmctl.py shutdown
python3 labs/linux-target/vmctl.py snapshot --name clean-install
python3 labs/linux-target/vmctl.py restore --name clean-install
```

`create` accepts an existing `.iso` and bounded CPU, memory and disk values. It uses one NIC on `cyberquest-isolated`, one dedicated qcow2 disk and a SPICE listener on loopback. Complete the guest OS installation before creating a baseline snapshot. If the preflight reports unsupported hardware, missing packages or a libvirt permission problem, resolve that exact prerequisite; do not treat a simulated VM as a successful lab.

`status` reports the guest state and snapshot inventory. `shutdown` requests a graceful guest shutdown. Confirm `State: shut off` using `status` before snapshot or restore; both operations refuse a running guest. Preserve evidence outside the guest before rollback. Snapshot support depends on the actual hypervisor/storage configuration, so verify the snapshot is listed and test a restore before relying on it.

Permanent deletion is a separate, irreversible operation. It requires the exact fixed domain name and the explicit disk-deletion flag, and only proceeds when the guest is shut off:

```bash
python3 labs/linux-target/vmctl.py destroy --confirm-domain cq-linux-target --delete-disk
```

The manager removes only the `cq-linux-target` definition and its dedicated qcow2 disk. It does not remove the shared private network, other VMs or any other disk. Use `sudo` only when required by the host's libvirt permissions.
## Lesson 3 — Container lifecycle and resource planning

### 3.1 Compare the local Juice Shop container

From the repository root:

~~~bash
docker version
docker compose version
docker compose -f labs/juice-shop/compose.yaml config
docker compose -f labs/juice-shop/compose.yaml up -d
docker compose -f labs/juice-shop/compose.yaml ps
docker port $(docker compose -f labs/juice-shop/compose.yaml ps -q)
~~~

The compose file publishes the application on loopback. Verify it does not bind a public host interface. A container shares the host kernel, so use the Linux VM for operating-system privilege exercises and use Juice Shop for web application testing.

Stop the app when finished:

~~~bash
docker compose -f labs/juice-shop/compose.yaml stop
~~~

The stop command stops containers but keeps them for later use. docker compose down removes the containers and its dedicated network. Do not add --volumes unless you deliberately intend to delete named data volumes.

### 3.2 Plan resources

A small laptop cannot necessarily run a SOC VM, two Windows VMs, Linux target, browser, Docker and multiple packet-analysis tools simultaneously.

Record:
- physical RAM and available disk;
- VM memory and vCPU allocations;
- number of running VMs;
- Docker image/container use;
- snapshot storage growth;
- CPU and memory pressure during the exercise.

Useful host checks:

~~~bash
free -h
df -h
top
virsh list --all
docker stats --no-stream
~~~

Start only the VMs needed for the current lesson. Shut down idle guests instead of overcommitting RAM.

### Independent task

Create the CyberQuest Linux VM, private network and clean snapshot. Provision the controlled service, perform one break/fix practical, export the evidence, revert the snapshot and confirm the guest returns to its baseline. Record the hypervisor, VM identity, network XML and snapshot name.

### Defensive connection

A SOC analyst needs to know whether a host was restored or rebuilt after an incident and whether evidence was exported before the restore. A penetration tester needs an agreed rollback method before testing a service that could fail.

### Evidence and cleanup

Record the hypervisor, VM identity, network configuration, DHCP lease, disk path, snapshot name, commands, hashes and restore result. Shut down unused guests to reclaim RAM/CPU. Remove only the dedicated lab VM/network after confirming its exact name and evidence retention requirements.
