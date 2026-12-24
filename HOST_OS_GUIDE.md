# CyberQuest host operating-system guide — Ubuntu or Kali?

## Recommendation for this computer

**Use Ubuntu as the primary CyberQuest development and lab-host operating system. Keep Kali as an optional specialist environment. You do not need to boot Kali merely to use the new labs.**

CyberQuest is designed so its analyst workstation runs as a local, isolated Debian container. It already contains the real command-line and security tools needed for the supplied exercises. The host mainly needs to run the local app, the Linux Bubblewrap sidecar and Docker/Podman.

Ubuntu LTS is the better default for this combined development workflow because it is a general-purpose desktop with a long support window and a straightforward local container-development setup. As of 24 December 2026, Ubuntu 26.04 LTS is the current LTS release (standard support until May 2031); Ubuntu 24.04 LTS receives standard security maintenance through May 2029. Ubuntu interim releases have shorter support windows. Check the release table before deciding whether to upgrade: [Ubuntu release lifecycle](https://ubuntu.com/about/release-cycle) and [Ubuntu 26.04 release notes](https://documentation.ubuntu.com/release-notes/26.04/).

Kali is purpose-built for penetration testing and security auditing. Its documentation says its material assumes prior Linux knowledge and does not recommend it as a general-purpose desktop for people unfamiliar with Linux. Kali is also a rolling distribution, so package updates can change tool behavior more frequently. It is useful as a separate testing workstation, but it is not a prerequisite for CyberQuest. See [What is Kali Linux?](https://www.kali.org/docs/introduction/what-is-kali-linux/), [Should I use Kali?](https://www.kali.org/docs/introduction/should-i-use-kali-linux/) and [Kali's release model](https://www.kali.org/docs/general-use/kali-branches/).

## Which OS should I boot?

| Task | Recommended OS | Reason |
|---|---|---|
| Edit CyberQuest, run tests, use VS Code/Copilot | Ubuntu | General development environment |
| Run the local CyberQuest browser and Python launcher | Ubuntu | Supported Linux host path |
| Run Bubblewrap-isolated Bash PTY | Ubuntu | Linux namespaces and Bubblewrap are required |
| Run rootless Podman Compose ranges | Ubuntu | Preferred local container host |
| Learn Kali-specific tools and workflows | Kali optional | Use as a specialist workstation, not as a prerequisite |
| Run tools inside CyberQuest's analyst container | Either host can run the app's supported container engine | The analyst image supplies the real toolset itself |

**Do not reinstall or repartition either operating system just for CyberQuest.** Boot Ubuntu first. Use the Kali partition when you deliberately want to work in Kali itself or need a host-specific Kali tool/kernel feature. The included analyst container already provides Nmap, TShark, tcpdump, jq, GNU core tools, Bash and other utilities.

## 1. Identify your Ubuntu release and architecture

Open a terminal in Ubuntu:

```bash
cat /etc/os-release
uname -m
python3 --version
bash --version | head -n 1
```

The standard x86-64 container build expects `x86_64` (reported as `x86_64` by `uname -m`). If your output is `aarch64` or `arm64`, do not assume the pinned app's container image and native sandbox have been tested for that architecture; tell Copilot to validate multi-architecture image builds and update the manifest/image policy before claiming support.

Ubuntu 24.04 LTS and Ubuntu 26.04 LTS are suitable starting points. If you are already using a supported Ubuntu LTS, do not upgrade the OS just to get CyberQuest working. Ubuntu 22.04 LTS reaches the end of standard support in May 2027, so plan a normal supported upgrade rather than treating this lab as a reason for a rushed OS change.

## 2. Install one local container engine

CyberQuest supports local Docker Engine or Podman Compose. On Linux, **prefer rootless Podman** unless you already have a correctly configured rootless Docker installation.

Rootless means Podman and the containers run under your ordinary user account, not through a root-owned Docker daemon. It does not make containers invulnerable; container isolation still depends on the kernel, namespaces, engine configuration and lab policy.

### Option A — rootless Podman (recommended)

On Ubuntu, package availability depends on the Ubuntu release and enabled repositories. First inspect what apt will install:

```bash
sudo apt update
apt policy podman podman-compose uidmap slirp4netns fuse-overlayfs
```

If the candidate packages are available from your Ubuntu repositories, install them:

```bash
sudo apt install podman podman-compose uidmap slirp4netns fuse-overlayfs
```

These packages provide the Podman engine, Compose provider and common rootless namespace/network/storage helpers. If your release packages a different Compose provider, follow the official Podman installation guidance: [Podman installation](https://podman.io/docs/installation).

Log out and back in if the user namespace/subordinate-ID setup was changed. Check:

```bash
podman --version
podman info --format '{{.Host.Security.Rootless}}'
podman compose version
podman info --debug
```

The rootless status command should print `true`. If it prints `false`, do not assume the environment is rootless. Do not run CyberQuest with `sudo podman` as a workaround.

Check that the current user has subordinate UID/GID ranges:

```bash
grep "^$(id -un):" /etc/subuid /etc/subgid
```

If the output is empty, inspect the official distribution guidance before editing those files. Do not invent or overlap ranges already assigned to other users. Do not disable user namespaces, AppArmor or other host protections to make the lab start.

### Option B — Docker Engine

Use Docker if it is already installed and you deliberately choose it, preferably configured in rootless mode on Linux.

Official installation instructions: [Install Docker Engine on Ubuntu](https://docs.docker.com/engine/install/ubuntu/) and [Docker rootless mode](https://docs.docker.com/engine/security/rootless/).

Check:

```bash
docker version
docker info
docker compose version
```

The Docker client existing on disk does not prove that a local daemon is running. The selected Docker context must resolve to a local endpoint. Be careful: membership in the traditional `docker` group can confer root-equivalent control on many Linux installations. Do not add your user to that group merely to avoid learning about the permission boundary.

**Do not install both engines just because you can.** Choose one, configure it, and test the CyberQuest ranges with that engine.

## 3. Install the optional isolated Bash prerequisites

The browser UI is still available without these packages, but the genuine Linux Bash PTY requires Python 3, Bash, Bubblewrap and working unprivileged user/network namespaces.

On Ubuntu, inspect packages first:

```bash
apt policy python3 bubblewrap bash
```

Install missing prerequisites with approval:

```bash
sudo apt update
sudo apt install python3 bubblewrap bash
```

Check:

```bash
python3 --version
bwrap --version
bash --version
```

Then launch CyberQuest using `python3 launch_cyberquest.py`. The sidecar performs its own live capability probe. A package being installed is not proof that the kernel permits the required namespaces. If the probe fails, keep host protections enabled and use the genuine analyst container shell instead; do not weaken AppArmor/SELinux or globally enable unsafe settings.

## 4. Build and enter the real analyst workstation

The first image build needs network access to retrieve the Debian base image and packages. From the CyberQuest project root:

```bash
podman compose -f labs/ranges/office-network/compose.yaml config
```

Or with Docker:

```bash
docker compose -f labs/ranges/office-network/compose.yaml config
```

Start the range in CyberQuest's **Labs & practice → Local container lab manager** controls. For Podman this uses the sidecar's process-limit enforcement and readiness check. Then open the real analyst terminal from the Ubuntu host:

```bash
podman compose -f labs/ranges/office-network/compose.yaml exec analyst bash
```

With Docker:

```bash
docker compose -f labs/ranges/office-network/compose.yaml exec analyst bash
```

Inside the analyst container:

```bash
id
bash --version
grep --version
awk --version
nmap --version
tshark --version
```

This is a genuine Debian Bash process and real executable tools inside the container. It is not the browser simulator and it is not a full Kali VM. Its scope is the internal-only CyberQuest training network. Nmap is constrained to the fixed aliases in its supplied script, and TShark reads the supplied PCAP using `-r`; no live capture capability is granted.

## 5. Verify isolation before doing exercises

Read `LAB_SECURITY.md` and the selected range's README. Confirm the Compose network is internal, only the documented service is published on loopback, analyst user is 65532, capabilities are dropped, root filesystem is read-only and there are no host mounts or Docker sockets.

Stop the lab from CyberQuest or with the matching Compose `down` command when finished. Never add `privileged: true`, host networking, public networks, host filesystem mounts, container sockets or extra Linux capabilities just to make a command succeed.

## 6. Offline use

An offline computer must have the local images already loaded. While connected, build the approved CyberQuest images, save them with the container engine, create a SHA-256 manifest for the archive, and transfer the archive together with this project version. On the offline computer, verify the archive hash before loading it. Then start the range without rebuilding.

A local app cache is not the same as an offline container image cache. Lessons may work offline while a range still fails because the required image was never downloaded.

## 7. If you boot Kali instead

The browser academy can run on Kali, and the analyst container remains the intended real-tool environment. However, do not mix Kali repositories into Ubuntu or Ubuntu repositories into Kali. Kali's documentation recommends a VM when unsure, and explains that rolling updates can occasionally introduce breaking changes. If you choose Kali as the host, repeat the same checks for architecture, Python, Bubblewrap, Podman/Docker, Compose provider and rootless status before using the range.

For this dual-boot setup, Ubuntu is the recommended default host for CyberQuest. Kali is optional for separate specialist workflows.


## 6. Run the real Windows / Active Directory VM lab

The repository includes a real, manual libvirt lab. It does not run inside the browser and does not rely on Kali. Use Ubuntu with hardware virtualization, KVM/QEMU, libvirt, virt-install, virt-manager, OVMF and swtpm/swtpm-tools. The learner supplies legitimately licensed Windows Server and Windows 11 Pro/Enterprise/Education installation media; no ISO or key is included.

Read `labs/windows-ad/README.md` before running any VM helper. The short sequence is:

~~~bash
bash labs/windows-ad/scripts/cyberquest-ad-lab.sh network
bash labs/windows-ad/scripts/cyberquest-ad-lab.sh create-dc /absolute/path/to/WindowsServer.iso
bash labs/windows-ad/scripts/cyberquest-ad-lab.sh create-client /absolute/path/to/Windows11-Pro.iso
bash labs/windows-ad/scripts/cyberquest-ad-lab.sh status
~~~

Before starting AD DS, verify the DC has only the `cyberquest-ad-isolated` NIC and that its libvirt network XML has no `<forward>` element:

~~~bash
virsh --connect qemu:///system domiflist cyberquest-ad-dc
virsh --connect qemu:///system net-dumpxml cyberquest-ad-isolated
~~~

The PowerShell scripts configure `cyberquest.test`, create fictional users/groups, join the Windows client and export a read-only directory audit. The server and client remove their default routes during setup; the only expected subnet is `10.77.0.0/24`. Do not attach a NAT/default, bridged or public NIC after the domain is created. This is not an in-app VM provider; `virtualMachines` remains false in sidecar diagnostics. See `VIRTUALIZATION_SETUP.md` for recovery, licensing and host boundaries.
