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


## 8. Controlled wireless assessment range

The wireless range is a real hardware exercise, not a browser simulation. Use a spare access point that you own, a dedicated Kali wireless adapter and one dedicated phone/laptop test client. Configure a unique lab SSID, keep unrelated devices off the AP and disconnect its internet uplink.

Read `labs/wireless/README.md` before changing interface modes or starting services. The guide covers adapter capability checks, passive discovery, monitor mode, WPS, WEP, WPA/WPA2, bounded management-frame testing, duplicate-SSID/rogue-AP observation, WPA3/OWE, captive portals and enterprise 802.1X/EAP. Confirm the actual interface names and BSSID from your own lab; names shown in examples are placeholders.

The synthetic captive portal accepts only `training-user` and `demo-only`. It records timestamp, client IP and accepted/rejected status, but not the submitted values. Do not enter a personal, shared, school, work or production password. The lab does not intercept HTTPS, bypass certificate validation or provide an upstream internet connection.

Stop the portal, DHCP/DNS and AP processes after the exercise. Remove only the firewall/network rules you added for this lab, restore NetworkManager and confirm the dedicated test adapter and client have returned to their normal state. Follow the wireless guide's cleanup checklist.

## 9. How CyberQuest command practice works

The current Professional Academy displays commands for you to run yourself. It does not provide a browser shell, a remote host-command endpoint or the old Linux Command Gym simulator. Read the command's named environment, privilege, purpose, option explanations, expected result and safety boundary before you execute it.

A **Kali native terminal** command runs on your Kali installation and can affect that host within your account's permissions. A **target VM** command runs inside the named guest. A **container** command runs inside the selected fixed training container. A **loopback web-lab** command addresses a local service such as `127.0.0.1:8088`. These are different environments; do not substitute one target for another.

CyberQuest does not silently execute copied commands or add `sudo` for you. You remain responsible for checking the target, privilege, side effects and cleanup before running each command.
