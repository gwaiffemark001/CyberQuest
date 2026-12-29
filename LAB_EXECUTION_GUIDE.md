# Lab execution and environment guide

CyberQuest distinguishes host commands, target guests, local applications, containers and training evidence. Read the boundary on each command before running it.

## 1. Kali native terminal

Kali is the principal workstation for native Linux/offensive-tool lessons. Open a terminal as your ordinary user. Keep a dedicated practice workspace:

\`\`\`bash
mkdir -p ~/cyberquest-practice
cd ~/cyberquest-practice
pwd
\`\`\`

Expected result: the displayed working directory ends in /cyberquest-practice.

Do not use the daily Kali host as the vulnerable target for privilege escalation or service-remediation exercises. Use a disposable guest for state-changing work. Use sudo only when a lesson explains the reason and target.

Install only the tools needed by the module. Inspect package candidates and versions with apt-cache policy and dpkg-query before making package changes.

## 2. Local Web Security Lab

This is a real Python/SQLite web application, not a browser-only mock. It contains fictional records and intentionally vulnerable/fixed route comparisons.

From the repository root:

\`\`\`bash
cd labs/web-security-lab
python3 app.py
\`\`\`

Open http://127.0.0.1:8088/. Stop the service with Ctrl+C. The standalone process binds to loopback. The in-memory dataset resets on restart.

The fixed authorization comparison uses the documented student/admin training accounts. Those sample credentials are deliberately disclosed for this local exercise only. Never reuse them.

## 3. Office Network container range

Read labs/ranges/office-network/README.md and inspect its compose.yaml before starting. The Compose topology is fixed and should not be edited to add public exposure, host mounts or privileged services.

Docker example from the repository root:

\`\`\`bash
docker compose -f labs/ranges/office-network/compose.yaml config
docker compose -f labs/ranges/office-network/compose.yaml up --build -d
docker compose -f labs/ranges/office-network/compose.yaml ps
\`\`\`

To open the analyst shell:

\`\`\`bash
docker compose -f labs/ranges/office-network/compose.yaml exec analyst bash
\`\`\`

Stop and remove the project according to the range README:

\`\`\`bash
docker compose -f labs/ranges/office-network/compose.yaml down --remove-orphans --volumes
\`\`\`

For Podman, use the Podman instructions in the range README. Confirm that the installed Compose provider enforces the resource and network constraints required by the lab. Do not expose the range to a LAN or public interface.

## 4. Blue-team Incident container range

Read labs/ranges/blue-team-incident/README.md first. Its dashboard is published on 127.0.0.1:8090; internal services are not intended to be exposed.

Docker example from the repository root:

\`\`\`bash
docker compose -f labs/ranges/blue-team-incident/compose.yaml config
docker compose -f labs/ranges/blue-team-incident/compose.yaml up --build -d
docker compose -f labs/ranges/blue-team-incident/compose.yaml ps
docker compose -f labs/ranges/blue-team-incident/compose.yaml exec analyst bash
\`\`\`

Inside the analyst shell, follow the README's read-only triage commands. The event dataset is synthetic. Do not describe its fictional usernames/IPs as real victims or a live breach.

To stop and reset:

\`\`\`bash
docker compose -f labs/ranges/blue-team-incident/compose.yaml down --remove-orphans --volumes
\`\`\`

For rootless Podman, follow the range's tested lifecycle instructions and sidecar notes; verify status before using the lab.

## 5. Windows Server / Active Directory VMs

This is a real Windows lab using Windows media you supply and are entitled to use. The repository does not include operating-system media, activation keys or prebuilt Windows guests.

Use Ubuntu with hardware virtualization, KVM/libvirt, QEMU and dependencies listed in labs/windows-ad/README.md. Follow that guide in order. The helper creates the named private network and VMs. Before domain promotion, verify the domain controller has only the isolated lab NIC.

The lab network must not have NAT, a bridge, port forwarding or a route to your home, school or work network. Keep the domain controller isolated after initial installation and servicing. Do not attach production credentials or join a production domain.

## 6. Training evidence

labs/professional-evidence/ contains prepared logs, JSONL, CSV inventories, PCAP and marker artifacts. They are synthetic/fictional training evidence. Preserve originals, record hashes, write analysis separately and clearly label the source as a repository training case.

## 7. Safety checklist before every lab

- Confirm target and owner.
- Read the lab README and scope.
- Check bind address and port publication.
- Confirm VM/container network is private and isolated.
- Snapshot or record the supported reset procedure.
- Use lab-only accounts and synthetic data.
- Collect only the evidence the exercise requires.
- Stop immediately if traffic reaches an unexpected target.
- Reset/stop the lab when finished.


## 8. The authenticated Bash PTY in the new academy

The Professional Academy Labs view connects directly to the existing sidecar API. It does not create an arbitrary host shell, arbitrary Docker command runner or public listener.

On a supported Linux host, run the normal launcher and use the sidecar token file described in the Learner Handbook. The app checks `/api/v1/capabilities`, then requests only one of these allow-listed environments:

- Bubblewrap isolated Bash PTY; or
- the analyst terminal in the fixed Office Network or Blue-team Incident range.

For a container terminal, the selected range must already report `running`. The browser verifies the range status before requesting its analyst session. Terminal input, output polling, resize, stop, reset and destroy actions are sent through the authenticated loopback API. Sessions expire after 30 minutes.

Never expose the sidecar to a LAN, public interface or reverse proxy. Do not share its bearer token. The Bubblewrap PTY has no network access and no personal host-folder mounts. The range analyst PTY is restricted to the selected training container. Read each range README before starting it.


## 9. Command Gym simulator versus real Bash

The **Linux Command Gym** contains 122 progressive challenges. It has a fictional in-memory Linux filesystem and a command interpreter designed for learning. Commands typed there do not invoke the host shell, change Kali files or access the network. It is a simulator, not Bash.

The **genuine Bash PTY** is separate. It starts a real Bash process inside the Bubblewrap workspace or one of the fixed analyst containers. It has a real working directory and process state, but the isolation boundary is not the same as your daily Kali filesystem. It is not connected to the simulated Command Gym filesystem.

Use the Command Gym for safe command syntax and task repetition. Use the genuine terminal for real command behaviour in its isolated environment. Use your own Kali terminal for host commands only when a lesson explicitly says Kali native terminal and the command's scope is appropriate. Check the environment label before every command.
