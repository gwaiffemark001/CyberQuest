# Disposable VMs, containers, snapshots and isolated lab operations

**Execution boundary:** hypervisor commands run on the Kali host; guest commands run inside the VM. Read every command and confirm the VM/network name before changing its state. Do not bridge a vulnerable target to the household router or public network.

## Short forms you may see in this module

You do not need to know these before you begin. Use this table when a short form appears in the instructions. The [CyberQuest beginner dictionary](../../docs/BEGINNER_GLOSSARY.md) explains more terms.

| Short form | Full name and simple meaning |
|---|---|
| **CPU** | **Central Processing Unit** — The main processor that carries out a computer's instructions. |
| **DHCP** | **Dynamic Host Configuration Protocol** — A service that can automatically give a computer its network address and other network settings. |
| **IP** | **Internet Protocol** — The addressing system used to send data between computers and networks. |
| **ISO** | An **ISO image** is a file containing the contents of an installer disc, such as a Linux installation disc. |
| **KVM** | **Kernel-based Virtual Machine** — A Linux feature that allows your computer to run virtual machines. |
| **libvirt** | A management service and set of tools for creating and controlling virtual machines and virtual networks. |
| **NAT** | **Network Address Translation** — A method a router can use to translate addresses between networks. |
| **NIC** | **Network Interface Card** — The physical or virtual part of a computer that connects it to a network. |
| **OS** | **Operating System** — The main software that manages a computer and its applications. |
| **QCOW2** | **QEMU Copy-On-Write version 2** — A disk-file format commonly used by QEMU/KVM virtual machines. |
| **RAM** | **Random Access Memory** — The short-term working memory used by programs while they are running. |
| **SIEM** | **Security Information and Event Management** — A system that gathers security records from computers so analysts can search them. |
| **SOC** | **Security Operations Center** — A team that monitors computer activity and investigates security alerts. |
| **SPICE** | **Simple Protocol for Independent Computing Environments** — A method for showing a virtual machine's screen on the host computer. |
| **vCPU** | **Virtual Central Processing Unit** — A virtual processor assigned to a virtual machine. |
| **VM** | **Virtual Machine** — A computer created in software that runs inside another computer. |
| **XML** | **Extensible Markup Language** — A structured text format that stores information using named tags. |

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

### First check whether your computer can run the practice machines

A virtual machine is a computer created in software. Your normal Kali computer is called the host; the virtual machine running inside it is called the guest. The host provides memory, processor time and disk space to the guests.

Run these inspection commands on the Kali host:

~~~bash
hostnamectl
systemd-detect-virt
lscpu | grep -i virtualization
free -h
df -h /var/lib/libvirt/images
lsmod | grep -E 'kvm|vhost'
virsh --version
sudo virsh --connect qemu:///system list --all
~~~

- hostnamectl identifies the host computer and operating system.
- systemd-detect-virt checks whether the current operating system is already running inside a virtual machine.
- lscpu shows processor information; | sends it to grep; -i makes grep ignore letter case. The word virtualization is the text being searched for.
- free -h shows memory use; -h means human-readable units such as MiB or GiB.
- df -h /var/lib/libvirt/images checks how much disk space is available where the virtual disks are stored.
- lsmod lists loaded kernel modules; grep keeps entries containing kvm or vhost.
- virsh --version prints the virtual-machine management tool version.
- virsh list --all lists all virtual machines known to the current connection, including stopped ones.

Record the actual memory and free disk space. A host with too little space or memory may be unable to run several guests at once.

Here is what to look for:
- hostnamectl should identify the Kali computer you booted.
- systemd-detect-virt usually prints none if Kali is running directly on your laptop. If it prints kvm or another virtualisation type, Kali itself is running inside a virtual machine.
- lscpu may show a line containing Virtualization: VT-x or AMD-V. These are names for processor features that help run virtual machines. If there is no matching line, check that hardware virtualisation is enabled in the computer's firmware settings.
- free -h shows a row named Mem. Record the total and available memory. The -h option asks for easy-to-read units such as GiB.
- df -h shows disk space. Look at the Available column for the disk containing the virtual-machine images. If /var/lib/libvirt/images does not exist, check storage pools with sudo virsh --connect qemu:///system pool-list --all; do not create that folder by guessing.
- lsmod may show kvm_intel or kvm_amd. These are kernel components used by virtualisation. An empty result does not by itself prove that the processor cannot run virtual machines; use the validation check below too.
- virsh list --all should show a table with headings such as Id, Name and State. It may contain no machines if you are starting from scratch.

If a command is missing, record the exact message and check the CyberQuest prerequisites. Do not install packages from an unknown source.

Run the validation check:

~~~bash
sudo virt-host-validate
~~~

This checks whether Linux has the hardware support and permissions needed to run virtual machines. Look beside each requirement for:
- PASS: that check succeeded.
- WARN: the requirement needs attention or an explanation.
- FAIL: that part is not ready and may prevent a virtual machine from starting.

Do not assume the whole computer is ready just because some lines say PASS. Resolve any FAIL before creating a VM. Keep the full output so you can identify the exact requirement that needs attention.

The virsh commands later in this lesson use --connect qemu:///system. This tells virsh to talk to the system-wide QEMU/KVM service, rather than a per-user session. The option is not interchangeable with every other virtualisation connection. The named network cyberquest-isolated should exist before you try to attach a lab machine to it. Use net-info and net-dumpxml to inspect it; they do not create or modify it.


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
sudo virsh --connect qemu:///system list --all
~~~

These commands report host identity, whether the current system is itself virtualised, CPU virtualisation flags, memory, libvirt storage capacity, KVM modules and libvirt VM inventory. A bare-metal dual-boot Kali host may use KVM if hardware virtualisation is enabled in firmware and supported by the running kernel. A Kali guest inside another VM may require nested virtualisation.

Check host validation:

~~~bash
sudo virt-host-validate
~~~

Review any warning before creating VMs. Do not assume the hypervisor is ready just because virsh is installed.

### 1.2 Check the CyberQuest private network

A private network is a small network reserved for your practice virtual machines. CyberQuest names this network cyberquest-isolated. It is designed not to connect the practice machines to your home router or the public internet.

First, make sure you are in the CyberQuest repository folder — the folder that contains the labs directory:

~~~bash
pwd
ls labs/linux-target/cyberquest-isolated.xml
~~~

pwd prints the folder you are currently in. The second command should print the name of the network configuration file. If it says that the file does not exist, open the CyberQuest repository folder in VS Code and use its terminal.

The network file describes:
- network name: cyberquest-isolated;
- virtual network bridge: virbr77;
- network address: 192.168.77.1 with a /24 network prefix;
- automatic address range: 192.168.77.100 through 192.168.77.150;
- forward mode: none, meaning libvirt does not pass the guests' traffic to another network.

Before creating the network, check whether your Kali computer already has a route using this address range:

~~~bash
ip route | grep -F '192.168.77.'
~~~

- ip route lists the network paths configured on Kali.
- The vertical bar | sends that list to the next command.
- grep -F looks for the exact text that follows it.

**Expected result:** if nothing is printed and the terminal returns to the prompt, Kali has no matching route shown for this range. That is the expected starting point. If a line is printed, stop. Another network may already use the CyberQuest range. Do not start the lab until the overlap is understood.

Now ask the CyberQuest VM manager to check whether the private network is already present:

~~~bash
python3 labs/linux-target/vmctl.py preflight
~~~

If it reports a permission problem connecting to the system virtual-machine service, repeat the check with sudo:

~~~bash
sudo python3 labs/linux-target/vmctl.py preflight
~~~

The manager checks the network configuration. If the network already exists, it checks that the network uses forward mode none. If the network does not exist, it reports that it is ready to define it when you create the VM. It does not create the VM during preflight.

The VM manager creates and starts this private network during the later create step. Do not run net-define repeatedly and do not create a second network with a different name. After the VM has been created, check the route again:

~~~bash
ip route get 192.168.77.100
~~~

The result should identify virbr77 as the outgoing interface. If it points through your household Wi-Fi or another unrelated interface, stop and do not start a lab target. The private network should stay on the virtual bridge.

To inspect an already-created network without changing it, use:

~~~bash
sudo virsh --connect qemu:///system net-info cyberquest-isolated
sudo virsh --connect qemu:///system net-dumpxml cyberquest-isolated
~~~

net-info shows whether the network is active. net-dumpxml prints the network configuration. Look for a line containing forward mode='none'. This is the setting that prevents libvirt from forwarding guest traffic out to another network.

### 1.3 Create the CyberQuest Linux virtual machine

This part creates a separate Linux computer inside your Kali computer. The Kali computer is the **host**. The new virtual machine is the **guest**.

Do this on the Kali host, not inside another VM. Open the CyberQuest repository folder in VS Code and use its terminal. Check that the terminal is in the repository root:

~~~bash
pwd
ls labs/linux-target/vmctl.py
~~~

The second command should show vmctl.py. If it says the file is missing, you are in the wrong folder.

First check that the host is ready:

~~~bash
python3 labs/linux-target/vmctl.py preflight
~~~

The manager prints status words:
- [FOUND] means it found a required program.
- [MISSING] means a required program is not installed.
- [READY] means the named CyberQuest VM has not yet been created and the manager can prepare it.
- [SAFE] means the existing private network passed its isolation check.
- [UNSUPPORTED] means an essential requirement, such as access to /dev/kvm, is missing.
- [UNAVAILABLE] means the manager could not connect to the system virtual-machine service.

Do not continue if it reports MISSING or UNSUPPORTED. If it reports UNAVAILABLE or permission denied, try the same check with sudo:

~~~bash
sudo python3 labs/linux-target/vmctl.py preflight
~~~

Next, check that your Linux installation file is really in your Downloads folder. This example expects it to be named debian.iso:

~~~bash
ls -lh "$HOME/Downloads/debian.iso"
~~~

You should see the file name and a size greater than zero. If your ISO has a different name or is in another folder, use its actual path in the create command below. Do not type the sample path if that file is not there.

Because the CyberQuest practice network is deliberately disconnected from external networks, use an installer image that can install Linux without downloading packages from the internet. A full/offline installation image is suitable. Do not add a temporary Wi-Fi, NAT or bridged network card just to make the installer download packages.

Before creating the network, check for an address-range conflict:

~~~bash
ip route | grep -F '192.168.77.'
~~~

No output means no matching route was found. If a line is printed, stop and investigate the conflict before continuing.

Now create the VM:

~~~bash
python3 labs/linux-target/vmctl.py create --iso "$HOME/Downloads/debian.iso" --memory-mib 3072 --vcpus 2 --disk-gib 20
~~~

What these parts mean:
- create tells CyberQuest to make its Linux practice VM.
- --iso gives the location of the Linux installer file.
- --memory-mib 3072 gives the VM 3072 mebibytes of memory, approximately 3 gibibytes.
- --vcpus 2 gives the VM two virtual processors.
- --disk-gib 20 creates a virtual hard disk with a maximum size of 20 gibibytes.

The manager gives the VM its fixed name cq-linux-target. It creates one network card on cyberquest-isolated and one dedicated virtual disk. It refuses to overwrite an existing VM or disk with that name. It also keeps the VM's graphical console listening only on the Kali computer.

If the create command reports permission denied while connecting to qemu:///system, repeat the same command using sudo python3. Do not change the VM name or add another network card to get around a refusal.

A successful creation prints a message beginning with [CREATED]. The command does not display the Linux installer because it creates the VM without opening a console. On Kali, open Virtual Machine Manager, select cq-linux-target and open its screen. Complete the normal Debian installation. Create a normal user named cqstudent.

When the installer asks about downloading updates or using an online package mirror, skip that step. The private practice network is not connected to the internet. Do not add a second network card, choose NAT or bridge it to your household router.

After installation, open the VM's own terminal and run these commands **inside the guest**:

~~~bash
hostnamectl
systemd-detect-virt
ip -br addr
ip route
~~~

What you should see:
- hostnamectl should identify the guest computer. If the name is not cq-linux-target, set its hostname to that name during installation or correct it before continuing.
- systemd-detect-virt should print a value such as kvm or qemu, showing that this Linux system is running inside a virtual machine.
- ip -br addr should show the guest's network connection and its private IP address. The address is normally assigned from 192.168.77.100 through 192.168.77.150.
- ip route should show a route for the 192.168.77.0/24 network. A default route, if one is displayed, does not by itself mean the guest has internet access; the libvirt network still uses forward mode none. Do not add a route through your home router.

If the guest has no private address, do not add another network card. On the Kali host, use Lesson 1.4 to check that the private network is active and the guest's one network card is attached to it.

Finally, return to the Kali host and check the VM manager's view:

~~~bash
python3 labs/linux-target/vmctl.py status
~~~

It should print the VM name, its state, its dedicated disk path, its network card and any snapshots. Keep a note of the actual private IP address shown inside the guest. Do not assume every computer will receive the same address.

### 1.4 Check the virtual machine's network connection from Kali

These commands run on the Kali host, not inside the Linux guest. They only display information:

~~~bash
sudo virsh --connect qemu:///system domiflist cq-linux-target
sudo virsh --connect qemu:///system net-dhcp-leases cyberquest-isolated
sudo virsh --connect qemu:///system domblklist cq-linux-target --details
~~~

- domiflist lists the virtual network cards attached to the named VM.
- net-dhcp-leases lists the addresses handed out by the private network's DHCP service.
- domblklist lists the VM's virtual disks.
- --details asks for more information about each disk.

What to look for:
- domiflist should show exactly one network card and name cyberquest-isolated as its network.
- net-dhcp-leases should show the virtual card's hardware address and the guest's private IP address. The address should normally be inside 192.168.77.100–192.168.77.150.
- domblklist should show the dedicated disk cq-linux-target.qcow2.

If no DHCP lease is shown, check that the guest is running and its one network card is connected to cyberquest-isolated. Do not guess the address or attach a second network card. A DHCP address may change after a restart unless a fixed lease or static address has been configured.

## Lesson 2 — Snapshots, storage and safe recovery

A snapshot is a saved point in the life of a VM. It lets you return to an earlier state after a practice change. It is not a separate backup. If the underlying virtual disk is damaged or deleted, the snapshot may be lost too.

The CyberQuest VM manager provides guarded snapshot commands. It checks that the VM is the expected CyberQuest machine and refuses to take or restore a snapshot while the guest is running. The commands below explain how to use it.

### 2.1 Inspect the virtual disk

~~~bash
sudo qemu-img info /var/lib/libvirt/images/cq-linux-target.qcow2
sudo virsh --connect qemu:///system domstate cq-linux-target
~~~

qemu-img info reports the disk format, the maximum virtual size, the amount of storage the file currently uses, and whether it depends on another disk file. You should see format qcow2 and no backing file for the dedicated CyberQuest disk.

domstate reports whether the guest is running or shut off. The snapshot procedure below requires the guest to be shut off. If the disk path is missing or the format is not qcow2, stop and inspect the VM manager status; do not take a snapshot of a different disk.

### 2.2 Shut down the VM and create a clean snapshot

A clean snapshot is a saved starting point. You will return to it after practice so that the next lesson starts with the same VM state.

From the CyberQuest repository root on Kali, ask the VM to shut down normally:

~~~bash
python3 labs/linux-target/vmctl.py shutdown
python3 labs/linux-target/vmctl.py status
~~~

shutdown asks Linux inside the guest to close normally. It does not immediately cut the power. Run the status command again after a short wait. Continue only when it says:

~~~text
State: shut off
~~~

If the status still says running, open the VM console and find out why Linux has not shut down. Do not force-stop it to hurry the lesson.

Now create the clean-install snapshot:

~~~bash
python3 labs/linux-target/vmctl.py snapshot --name clean-install
python3 labs/linux-target/vmctl.py status
~~~

The snapshot command asks the VM manager to save a point named clean-install. The --name option supplies that name. A successful command prints a line beginning with [SNAPSHOT CREATED]. The status command should now list clean-install in the snapshot list.

If the command says the VM must be shut off, run status and shut it down normally. If it says the snapshot already exists, do not try a different name without checking the snapshot list and your lesson notes. If permission is denied, repeat the manager command with sudo python3.

The lower-level libvirt commands below perform similar actions. They are included so you can recognise them in professional guides; use either the manager workflow above or the lower-level method, not both for the same snapshot:

~~~bash
sudo virsh --connect qemu:///system shutdown cq-linux-target
sudo virsh --connect qemu:///system domstate cq-linux-target
sudo virsh --connect qemu:///system snapshot-create-as cq-linux-target clean-install "Clean Linux target after installation" --atomic
sudo virsh --connect qemu:///system snapshot-list cq-linux-target
~~~

The state must say shut off before snapshot creation. The snapshot list should contain clean-install. The --atomic option asks libvirt to complete the snapshot as one operation or fail rather than leaving a partial snapshot.

### 2.3 Copy and run the controlled practice setup

The file that prepares this deliberately weak practice service is stored in the CyberQuest repository on Kali. You must copy it into the disposable Linux VM before running it.

First start the VM using the VM manager:

~~~bash
python3 labs/linux-target/vmctl.py start
python3 labs/linux-target/vmctl.py status
~~~

The state should say running. Open the guest console and sign in as cqstudent. Check its IP address inside the guest:

~~~bash
ip -br addr
~~~

Write down the address shown on the private network interface. It should be in the CyberQuest private range. Do not use the Kali host's address.

On the Kali host, open a terminal in the CyberQuest repository root and copy the setup script to the guest. Replace GUEST_IP with the actual address you wrote down:

~~~bash
scp labs/linux-target/provision-lab.sh cqstudent@GUEST_IP:/home/cqstudent/
~~~

scp copies a file over the encrypted SSH connection. cqstudent is the normal account on the practice VM. GUEST_IP must be replaced with the guest's real private address; do not type the placeholder literally.

If the copy fails:
- check that the guest is running;
- check that you used its actual private IP address;
- check that the SSH service is running in the guest;
- check that you verified the SSH host fingerprint in the SSH lesson.

Do not disable host-key checking or connect to a different machine just to make the copy work.

Now go back to the guest console. Run the setup script from the location where you copied it:

~~~bash
sudo bash /home/cqstudent/provision-lab.sh --confirm-disposable-vm
~~~

- sudo runs the script with administrator permission.
- bash runs the file using the Bash command interpreter.
- --confirm-disposable-vm is a required confirmation that this is a disposable practice VM.

A successful run prints messages saying the practice lab was prepared, the cq-lab group can write the deliberately weak script, and the service writes only a harmless marker into /var/tmp/cq-lab-marker.log.

If the script says it is not running inside a VM or refuses the confirmation, stop. Check that you are inside cq-linux-target and that you typed the confirmation option exactly. Do not remove these safety checks.

Inspect the account, file permissions and timer:

~~~bash
id cqstudent
stat -c '%A %a %U:%G %n' /opt/cq-lab/maintenance.sh
systemctl cat cq-lab-maintenance.service
systemctl cat cq-lab-maintenance.timer
journalctl -u cq-lab-maintenance.service -n 20 --no-pager
~~~

- id cqstudent shows the account and its groups. You should see cq-lab in the list.
- stat shows the file's permissions, owner and group. It should show root as the owner and cq-lab as the group, with group write permission.
- systemctl cat displays the service and timer configuration.
- journalctl displays recent records from the practice service. It may be empty until the timer has run.

The exercise is deliberately vulnerable only inside this disposable VM. Do not copy the script or service files to your normal computer or a production machine.

### 2.4 Preserve evidence before reverting

Before restoring the clean snapshot, copy out the screenshots, notes, logs and files that the lesson asks you to keep. Restoring the snapshot removes changes made after that saved point, including files and logs that exist only inside the VM.

On Kali, confirm that the guest has shut down and that clean-install still appears:

~~~bash
python3 labs/linux-target/vmctl.py shutdown
python3 labs/linux-target/vmctl.py status
~~~

Wait until the state says shut off. Do not restore while the guest is running.

### 2.5 Restore the clean snapshot and verify the VM

First confirm that the VM is shut off and the clean-install snapshot appears in the status output. Then restore it:

~~~bash
python3 labs/linux-target/vmctl.py restore --name clean-install
python3 labs/linux-target/vmctl.py status
~~~

- restore tells the manager to return cq-linux-target to the saved snapshot.
- --name clean-install selects the saved point that you created in Lesson 2.2.

A successful command prints a message beginning with [RESTORED]. The VM should remain shut off after the restore. This is intentional.

Now start the restored VM:

~~~bash
python3 labs/linux-target/vmctl.py start
python3 labs/linux-target/vmctl.py status
~~~

The state should now say running. Open the VM console and check its name, user account, private network address and service state. These should match the state you recorded when you created clean-install.

If the VM is still running when you try to restore, the manager refuses. Shut it down normally and check status again. Do not delete the virtual disk to get around a refused restore.

Remember: restoring a snapshot discards later changes. That is why you must export any evidence you need before the restore command.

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

### Containers are not the same as virtual machines

A container packages an application and the files it needs so it can run in an isolated environment. Unlike a full virtual machine, a container shares the host computer's operating-system kernel. This makes a container useful for practising against a website, but it is not a replacement for a separate VM when you need to study operating-system or kernel security.

### 3.1 Start and check the local Juice Shop practice website

Do these commands on Kali, from the CyberQuest repository root — the folder that contains the labs directory:

~~~bash
pwd
ls labs/juice-shop/compose.yaml
~~~

The first command prints the folder you are in. The second command should show compose.yaml. If the file is missing, open the CyberQuest repository folder in VS Code and use its terminal.

First check that the container setup file is valid:

~~~bash
docker version
docker compose version
docker compose -f labs/juice-shop/compose.yaml config
~~~

- docker version checks whether the Docker program can talk to its background service.
- docker compose version checks the Compose add-on.
- -f tells Compose which setup file to use.
- config reads the setup and checks for errors. It does not start the website.

If the Docker commands are missing, check the CyberQuest installation requirements. If you see a permission error while talking to Docker's background service, repeat the Docker commands with sudo only if your host's Docker setup requires administrator access. Membership of the docker group can grant broad control over the host, so do not add yourself to it casually.

Now start the local practice website:

~~~bash
docker compose -f labs/juice-shop/compose.yaml up -d
docker compose -f labs/juice-shop/compose.yaml ps
~~~

- up starts the application.
- -d means detached: the website keeps running in the background and your terminal returns to the prompt.
- ps lists the application's containers and their current states.

Look for a container named cq-juice-shop with a state such as Up or running. If it says Exited, read the error using:

~~~bash
docker compose -f labs/juice-shop/compose.yaml logs --tail 50
~~~

logs displays recent messages from the container. --tail 50 limits the display to the last 50 lines. Read the error before trying to restart the service.

Check which address and port are available on Kali:

~~~bash
docker compose -f labs/juice-shop/compose.yaml port juice-shop 3000
~~~

The expected result is:

~~~text
127.0.0.1:3000
~~~

This is important. 127.0.0.1 means Kali itself. The practice website should not be exposed on 0.0.0.0, your Wi-Fi address or your household router.

Now ask the website for its home page:

~~~bash
curl -i http://127.0.0.1:3000/
~~~

curl sends a web request. -i includes the response headers in the display. You should see a status line, commonly HTTP/1.1 200 OK, followed by response headers and page content. The page may be long. If the connection is refused, check that the container is running and that the port command still prints 127.0.0.1:3000. Do not change the binding to every network interface to fix a local problem.

The Compose file also applies several safety limits:
- it uses the named Juice Shop application image;
- it publishes port 3000 only on Kali's loopback address;
- it places the application on an internal container network;
- no-new-privileges prevents the process from gaining additional operating-system privileges;
- cap_drop removes extra Linux capabilities from the container;
- pids_limit, mem_limit and cpus limit the number of processes, memory and CPU the application may use;
- restart no means Docker does not automatically restart the training website after it stops.

A container shares the host kernel. Use the Linux VM for operating-system privilege exercises and use Juice Shop for web application testing.

### 3.2 Stop the website when the exercise is finished

When you are finished using the website, stop it but keep its container so you can start it again later:

~~~bash
docker compose -f labs/juice-shop/compose.yaml stop
docker compose -f labs/juice-shop/compose.yaml ps
~~~

The container should now show as Exited or stopped. To start it again, repeat the up -d command from Lesson 3.1.

There is a different command called down:

~~~bash
docker compose -f labs/juice-shop/compose.yaml down
~~~

down removes the stopped containers and the dedicated network created for this application. It does not normally delete the image. Do not add --volumes to this command for this lesson; that option can delete stored application data.

If the container reports that it is still running when you try to stop or remove it, first check the container name and the Compose project. Do not stop a different container just because its name looks similar.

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
sudo virsh --connect qemu:///system list --all
docker stats --no-stream
~~~

Start only the VMs needed for the current lesson. Shut down idle guests instead of overcommitting RAM.

### Independent task

Create the CyberQuest Linux VM, private network and clean snapshot. Provision the controlled service, perform one break/fix practical, export the evidence, revert the snapshot and confirm the guest returns to its baseline. Record the hypervisor, VM identity, network XML and snapshot name.

### Defensive connection

A SOC analyst needs to know whether a host was restored or rebuilt after an incident and whether evidence was exported before the restore. A penetration tester needs an agreed rollback method before testing a service that could fail.

### Evidence and cleanup

Record the hypervisor, VM identity, network configuration, DHCP lease, disk path, snapshot name, commands, hashes and restore result. Shut down unused guests to reclaim RAM/CPU. Remove only the dedicated lab VM/network after confirming its exact name and evidence retention requirements.
