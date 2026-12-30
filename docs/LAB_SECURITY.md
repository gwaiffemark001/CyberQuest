# Lab isolation, break/fix and recovery standard

CyberQuest is intended to use real systems and real tools. “Real” does not mean pointing a training exercise at a public system or making the daily Kali installation disposable. The operator workstation, targets and monitoring systems have separate roles.

## Required topology

- **Kali operator:** your daily Kali installation. It runs tools and stores engagement notes. Do not deliberately weaken its services, permissions, firewall or user accounts.
- **Disposable targets:** one or more Linux/Windows VMs created for a course exercise. They live on a private isolated virtual network and can be reverted to a known snapshot.
- **SOC node:** optional dedicated VM/container deployment for Wazuh, Zeek and Suricata. It should receive traffic/events from the private lab, not monitor unrelated household or workplace devices.
- **Wireless hardware lab:** a spare access point/router, a dedicated wireless adapter and one test client you control. No production devices or upstream internet access should be present during active testing.

## Before a state-changing task

1. Confirm the VM name and current state with the hypervisor.
2. Confirm the VM is connected only to the CyberQuest isolated network.
3. Confirm the target address from inside the VM and from the hypervisor; do not guess it.
4. Take a snapshot and list it before making changes.
5. Record what the task is meant to change and how it will be verified.
6. Use the least privilege that can complete the task.
7. Keep a second terminal open for logs/console recovery.

Example snapshot commands for a libvirt VM:

```bash
virsh list --all
virsh snapshot-list cq-linux-target
virsh snapshot-create-as cq-linux-target pre-permission-exercise "Before permissions exercise"
virsh snapshot-list cq-linux-target
```

Replace the domain name with the VM you created. Snapshot support depends on the VM disk format, storage pool and hypervisor configuration. Verify the snapshot exists and can be reverted before relying on it.

After a deliberate break/fix exercise:

```bash
virsh snapshot-revert cq-linux-target pre-permission-exercise
virsh snapshot-list cq-linux-target
virsh domstate cq-linux-target
```

Reverting discards changes made after the snapshot. Preserve evidence first if the lesson requires it. Do not run snapshot commands against an unknown VM or production host.


## Guarded VM lifecycle

For the supported CyberQuest Linux target, use `labs/linux-target/vmctl.py` from the Kali hypervisor host. Its `preflight`, `create`, `status`, `start`, `shutdown`, `snapshot`, `restore` and `destroy` commands operate only on the fixed `cq-linux-target` domain. The tool requires the explicitly non-forwarding `cyberquest-isolated` network, a single guest NIC, the dedicated qcow2 disk path and a loopback-only graphics listener. It refuses missing KVM/libvirt prerequisites and does not fall back to simulation.

Snapshot/restore requires a shut-off guest. Permanent removal requires both `--confirm-domain cq-linux-target` and `--delete-disk`, and removes only that guest and its dedicated disk. The shared lab network remains. Inspect the exact VM state and export evidence before any destructive operation.

## Guarded Windows / Active Directory VM lifecycle

Use `labs/windows-ad/vmctl.py` to manage only `cq-ad-dc` and `cq-ad-client`. It validates the live guest's sole NIC on `cyberquest-isolated`, loopback-only graphics console, dedicated standalone qcow2 disk and UEFI/NVRAM definition; the Windows 11 guest must also have its TPM device. It does not download Windows images or execute guest commands. The network must explicitly use forward mode none.

Start the DC before the client and allow AD DS/DNS to become healthy. Shut down the client before the DC. Snapshot/restore requires the relevant guest(s) to be shut off. Pair snapshots check both VMs before beginning. Permanent deletion is one guest at a time and requires the exact confirmation name plus `--delete-disk`; the manager checks for shared disk references and asks libvirt to remove managed NVRAM/TPM state. It leaves the shared network intact.
## Container boundaries

Containers are useful for disposable web targets and repeatable services, but they share the host kernel. They are not equivalent to a full VM. Bind exposed web ports to 127.0.0.1, avoid privileged mode, drop unnecessary capabilities, do not mount the host root filesystem, and remove the lab after the exercise. Read each Compose file before starting it.

## Stop conditions

Stop immediately if:
- target address, BSSID, network interface or VM identity is uncertain;
- traffic appears to reach an unexpected network;
- unrelated devices disconnect or show symptoms;
- the target becomes unstable outside the planned exercise;
- a command's side effects differ from the lesson;
- the evidence source may be production, personal or customer data.

Do not delete logs to hide an exercise. Do not test a neighbour's, school, employer's or public network. Do not submit real passwords into training forms or third-party sandboxes.

## Evidence preservation

Keep originals read-only where practical. Record SHA-256 hashes, acquisition time and timezone, source host, collection command/tool and any transformations. Store customer or private evidence outside the repository; the repository must contain no personal or operational credentials. Mark all prepared examples as prepared examples.
