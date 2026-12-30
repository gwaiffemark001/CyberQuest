# Wazuh 5.0.0 single-node SOC lab — Docker manager, indexer, dashboard and real agents

This guide builds a real Wazuh stack, not a simulated dashboard. It uses the official Wazuh Docker repository pinned to release tag v5.0.0 and enrolls the CyberQuest Linux and Windows disposable endpoints. The official deployment guide currently lists a minimum of 4 CPU cores, 8 GB RAM and 50 GB storage for a single-node stack. A laptop below those requirements should not run all SOC containers and both target VMs simultaneously.

**Network boundary:** run the stack on a dedicated SOC VM or host attached to the private CyberQuest lab network. Do not expose the dashboard, manager API or agent enrollment port to the public internet. Only allow agent port 1517/TCP from the private lab subnet. The dashboard is bound to loopback in this guide. The indexer API remains inside the Docker network.

**Version rule:** this lab pins manager/indexer/dashboard to Wazuh Docker release v5.0.0 and uses 5.x agents. Do not enroll 4.x agents into this exercise. The 5.x agent connection/enrollment port is 1517/TCP; 1514/1515 are the 4.x agent ports.

Official references:
- Wazuh Docker deployment: https://documentation.wazuh.com/current/deployment-options/docker/wazuh-container.html
- Linux agent installation: https://documentation.wazuh.com/current/installation-guide/wazuh-agent/wazuh-agent-package-linux.html
- Windows agent installation: https://documentation.wazuh.com/current/installation-guide/wazuh-agent/wazuh-agent-package-windows.html
- Wazuh offline agent installation: https://documentation.wazuh.com/current/deployment-options/offline-installation/install-agents.html

## Learning outcomes

By the end of the lab you will:
1. check whether a host has enough CPU, memory, disk and kernel settings for the SIEM;
2. clone the official versioned deployment repository and inspect the Docker Compose services;
3. create the internal node certificate configuration and unique deployment credentials;
4. restrict published ports to the private manager interface and loopback dashboard/API access;
5. verify all three central components become healthy;
6. create one-use, short-lived enrollment tokens without putting their literal values into shell history;
7. enroll one Linux endpoint and one Windows endpoint;
8. prove endpoint telemetry reaches the manager/indexer/dashboard;
9. run harmless positive and benign negative tests;
10. preserve evidence, stop the stack and protect or remove lab data appropriately.

## Architecture and data flow

The single-node stack has three containers:
- **Wazuh manager:** receives agent events, processes them, applies decoders/rules and manages agent identities.
- **Wazuh indexer:** stores and indexes alerts/events. Its API is not published to the host in the official stack.
- **Wazuh dashboard:** web interface for agents, events, searches and investigations.

A Wazuh agent runs on each endpoint. The agent sends authenticated, encrypted event data to the manager on TCP 1517. The agent must validate the manager certificate against the address used to connect. A certificate Subject Alternative Name (SAN) mismatch can therefore break enrollment even when the port is open.

A green dashboard, a running container or an active agent alone does not prove full telemetry ingestion. This lab requires an event generated on the endpoint to be visible in the dashboard with the correct source host and timestamp.

## Lesson 1 — Preflight and deploy the central stack

### 1.1 Confirm this is the intended SOC host

Run the following on the Linux SOC VM, not on an arbitrary server:

~~~bash
hostnamectl
nproc
free -h
df -h /var/lib/docker
ip -br addr
ip route
docker version
docker compose version
git --version
openssl version
sysctl vm.max_map_count
~~~

What each command checks:
- hostnamectl identifies the operating system and host.
- nproc reports available processing units.
- free -h reports memory in human-readable units.
- df -h /var/lib/docker reports free space where Docker stores images/data. If your Docker data root is different, check that path.
- ip -br addr lists local interfaces and addresses.
- ip route shows which networks the host can reach.
- docker version and docker compose version verify the runtime and Compose plugin.
- git --version and openssl version check support tools.
- sysctl vm.max_map_count reads the Linux kernel mapping limit.

The Wazuh Docker single-node minimum is 4 CPU cores, 8 GB RAM and 50 GB storage for images/data. The Linux host must have vm.max_map_count at least 262144. If the displayed value is lower, set it for the current boot:

~~~bash
sudo sysctl -w vm.max_map_count=262144
sysctl vm.max_map_count
~~~

The first command changes the live kernel setting. The second verifies the result. To persist it across reboots:

~~~bash
echo 'vm.max_map_count=262144' | sudo tee /etc/sysctl.d/99-cyberquest-wazuh.conf
sudo sysctl --system
sysctl vm.max_map_count
~~~

Do not proceed if the host lacks enough RAM/disk or Docker/Compose is unavailable. Do not add your daily user to the Docker group merely to avoid sudo; membership in that group effectively grants high host privileges.

### 1.2 Choose and verify the manager address

The manager must have a stable IP address that the disposable endpoints can route to. This guide uses the placeholder SOC_LAB_IP. Replace it with the actual private address assigned to the SOC VM's lab interface.

Inspect the address and route from each endpoint. The Linux and Windows clients must be able to reach SOC_LAB_IP on TCP 1517. Do not use a changing DHCP address unless you reserve it. Do not use a public address.

The manager certificate must include the exact IP or DNS name used by the agents. This guide uses the private IP and creates the manager certificate SAN for that address.

### 1.3 Clone the official release

Choose a working folder outside your CyberQuest repository so vendor files, generated certificates and deployment passwords are not committed with the course:

~~~bash
mkdir -p ~/LabServices
cd ~/LabServices
git clone https://github.com/wazuh/wazuh-docker.git -b v5.0.0
cd wazuh-docker/single-node
git describe --tags --exact-match
~~~

git clone downloads the official source. The -b option selects the versioned release. git describe --tags --exact-match confirms the checked-out commit is exactly tagged v5.0.0; if it prints a different tag or fails, stop and resolve that before continuing.

Read the Compose file before editing:

~~~bash
sed -n '1,260p' docker-compose.yml
~~~

Identify the manager, indexer and dashboard services. Notice that the stock file publishes several ports on all host interfaces. The next step narrows these publications.

### 1.4 Restrict host port exposure

Open docker-compose.yml in a text editor. Under wazuh.manager, replace the published port list with:

~~~yaml
    ports:
      - "SOC_LAB_IP:1517:1517"
      - "127.0.0.1:55000:55000"
~~~

Replace SOC_LAB_IP with the actual private IP. Keep the manager's internal Docker port mapping and the rest of the service configuration unchanged.

This exposes TCP 1517 only on the SOC VM's private lab interface, for Wazuh 5.x agents, and TCP 55000 only on loopback for local API administration when needed. Also use the host firewall to permit 1517 only from the disposable endpoint subnet. For a host using UFW, the pattern is: `sudo ufw allow from LAB_SUBNET to SOC_LAB_IP port 1517 proto tcp`. Replace both placeholders with the actual private subnet and manager IP; do not add an allow-from-anywhere rule.

Remove the stock host bindings for 1514 and 1515 because this lab does not enroll Wazuh 4.x agents. The dashboard itself uses the manager API through the Docker network, so do not publish the API to the lab LAN just for the dashboard.

Under wazuh.dashboard, replace the published port mapping with:

~~~yaml
    ports:
      - "127.0.0.1:8443:443"
~~~

This makes the dashboard reachable only from a browser running on the SOC VM. It is not available to other devices on the LAN. Do not change the indexer service to publish port 9200 on the host.

Validate the YAML and rendered service configuration:

~~~bash
docker compose config --quiet
docker compose config
~~~

The first command should exit without a validation error. In the second output, confirm the manager port is bound to the private SOC IP, the API and dashboard are bound to 127.0.0.1, and indexer port 9200 is not published to the host. If any management service is still exposed on 0.0.0.0, correct the Compose file before starting it.

### 1.5 Generate and verify certificates using the Wazuh 5.0.0 Docker procedure

The Docker deployment uses the certificate tools from the checked-out Wazuh Docker repository. Do not replace this procedure with an unrelated Compose generator or a certificate command from another Wazuh release.

Create a file named config.yml in the single-node directory, the same directory as docker-compose.yml and wazuh-certs-tool.sh:

~~~yaml
nodes:
  indexer:
    - name: wazuh.indexer
      dns: "wazuh.indexer"

  manager:
    - name: wazuh.manager
      dns: "wazuh.manager"

  dashboard:
    - name: wazuh.dashboard
      dns: "wazuh.dashboard"
~~~

The node and DNS names must match the service names in the Compose file. This file describes certificates for the indexer, manager and dashboard. The address that agents use to reach the manager is added with the --agent-san option below; do not put the external Docker-host address into the node list instead.

Download the Wazuh 5.0.0 certificate creation tool into this same single-node directory:

~~~bash
curl -fsS -o wazuh-certs-tool.sh https://packages.wazuh.com/production/5.x/installation-assistant/wazuh-certs-tool-5.0.0.sh
chmod 700 wazuh-certs-tool.sh
~~~

Generate and copy the certificates by running the repository helper from the single-node directory:

~~~bash
sudo bash ../tools/utils/deployment/certificates-conf.sh --cert --copy --priv --agent-san SOC_LAB_IP
~~~

Replace SOC_LAB_IP with the exact private address that the Linux and Windows agents will use to connect. The options mean:
- --cert generates the certificates.
- --copy copies them into the config directories mounted by Docker Compose.
- --priv applies the owner, group and file mode required by the Wazuh containers.
- --agent-san adds the address to the manager certificate presented to agents.

If the agents use both an IP address and a DNS name, add a separate --agent-san option for each name, and make sure both resolve to the same SOC host. Use --api-san only when an API client connects to port 55000 through a host address whose certificate name must be verified. This guide binds 55000 to loopback and the dashboard reaches the API through the Docker network, so an additional API SAN is not required for this topology.

The script keeps the root CA certificate and private key in wazuh-ca/ under the single-node directory. It also copies the public root CA certificate to config/root-ca/certs/root-ca.pem for the containers. Back up wazuh-ca/ securely: the same CA is needed when issuing replacement certificates or adding another agent address. Always run the helper from the single-node directory; running it elsewhere can create a different CA, which existing agents will not trust.

Inspect the generated certificate files and verify that the manager agent-listener certificate includes the address the agents will use:

~~~bash
find config -type f -path '*certs*' -name '*.pem' -print
openssl x509 -in config/wazuh_manager/certs/wazuh.manager-remoted.pem -noout -subject -issuer -ext subjectAltName
~~~

The Subject Alternative Name output must contain SOC_LAB_IP. If you configured a DNS name with another --agent-san option, confirm it appears too. Do not proceed with a missing SAN, and do not disable certificate verification to bypass a mismatch.

Protect the CA private key and all node private keys. The --priv option sets the certificate ownership and permissions expected by the containers; retain those settings if you later replace a certificate. Never commit wazuh-ca/, generated private keys or credentials to CyberQuest.

### 1.6 Generate the deployment passwords

Wazuh's Docker images do not include the passwords for the deployment. Generate them once:

~~~bash
bash ../tools/utils/deployment/credentials-conf.sh
~~~

The script creates config/credentials/indexer.env, manager.env and dashboard.env. These files contain real deployment secrets. Protect them with owner-only access and keep the entire wazuh-docker folder outside the CyberQuest repository. Do not paste the contents into chat, commit them, or include them in screenshots. Editing these files after the stack starts does not automatically change the passwords stored inside the running components.

### 1.7 Pull and start the stack

When internet access is available, download the version-pinned images:

~~~bash
docker compose pull
docker compose config --quiet
docker compose up -d
docker compose ps
~~~

The first command pulls images. The second checks the Compose definition. The third starts the services in the background. The fourth shows their status.

**Expected observation:** the single-node stack is ready when wazuh.manager, wazuh.indexer and wazuh.dashboard all report healthy. First startup can take several minutes while the indexer initialises. Do not assume it has failed solely because the dashboard does not load immediately.

If a component remains unhealthy, inspect its logs:

~~~bash
docker compose logs --tail=100 wazuh.indexer
docker compose logs --tail=100 wazuh.manager
docker compose logs --tail=100 wazuh.dashboard
~~~

Use the output to identify certificate mount problems, insufficient memory, disk exhaustion, port conflicts or indexer bootstrap errors. Do not delete Docker volumes as a first troubleshooting step; they may contain the manager configuration, agent registry and index data.

### 1.8 Open the dashboard locally

The dashboard is published on 127.0.0.1:8443. The certificate is issued for the service name wazuh.dashboard, so use that name from the SOC host. Add this local hosts-file entry:

~~~bash
echo '127.0.0.1 wazuh.dashboard' | sudo tee -a /etc/hosts
~~~

Import the lab CA certificate config/root-ca/certs/root-ca.pem into a dedicated browser trust store or follow your browser's managed certificate-import procedure. Only trust the CA you generated for this isolated lab. Then browse to:

~~~text
https://wazuh.dashboard:8443
~~~

Sign in with the admin username and the password created in config/credentials/indexer.env. Retrieve it locally using a file viewer or password manager; avoid printing it into a recorded terminal transcript. Never reuse this password elsewhere.

Confirm the dashboard loads, then open Agents management. No enrolled agent should be shown as active yet.

## Lesson 2 — Enroll the Linux and Windows lab endpoints

### 2.1 Generate a one-use enrollment token

The token must be valid for the private IP included in the manager certificate SAN. Create a token for one agent and a one-hour lifetime:

~~~bash
docker compose exec wazuh.manager \
  /var/wazuh-manager/bin/wazuh-manager-authd \
  --create-enrollment-token \
  --address SOC_LAB_IP --max-uses 1 --ttl 1h
~~~

Replace SOC_LAB_IP with the actual address. The first output line is the enrollment token. Treat it like a password. The options mean:
- --address is the address the agent will use to reach the manager and must match the certificate SAN;
- --max-uses 1 prevents the token from enrolling multiple devices;
- --ttl 1h makes it expire after one hour.

Generate a separate one-use token for each endpoint. Do not paste a token into a Git-tracked file or shell command history. The safest practice is to create the token in the dashboard, copy it once, transfer it to the target through the private VM console, and delete the temporary token file immediately after enrollment.

### 2.2 Linux endpoint — install the official 5.x agent

Use the disposable Linux target VM or a dedicated Linux test VM, not an unrelated production host. Confirm it can route to SOC_LAB_IP.

For a supported Debian or Ubuntu endpoint, add the official Wazuh 5.x package repository. Kali Linux is not listed as a supported Wazuh 5.0 operating system, so use Ubuntu or a supported Debian VM for the reproducible agent practical. You may attempt the same package on Kali as an unsupported compatibility experiment, but do not count it as a validated installation:

~~~bash
sudo apt-get update
sudo apt-get install -y gnupg apt-transport-https curl
curl -fsS https://packages.wazuh.com/key/GPG-KEY-WAZUH | \
  sudo gpg --no-default-keyring \
  --keyring gnupg-ring:/usr/share/keyrings/wazuh.gpg --import
sudo chmod 644 /usr/share/keyrings/wazuh.gpg
echo "deb [signed-by=/usr/share/keyrings/wazuh.gpg] https://packages.wazuh.com/production/5.x/apt/ stable main" | \
  sudo tee /etc/apt/sources.list.d/wazuh.list
sudo apt-get update
apt-cache madison wazuh-agent
~~~

The last command lists available package versions. Select the entry that begins with 5.0.0. Install that exact repository version without embedding the enrollment token in the command:

~~~bash
AGENT_VERSION="$(apt-cache madison wazuh-agent | awk '$3 ~ /^5\.0\.0([+-]|$)/ {print $3; exit}')"
printf 'Selected Wazuh agent package version: %s\n' "$AGENT_VERSION"
test -n "$AGENT_VERSION" || { echo "The 5.0.0 agent package is not available in the configured repository."; exit 1; }
sudo apt-get install -y "wazuh-agent=$AGENT_VERSION"
~~~

If the repository does not offer a 5.0.0 package, stop and use the official Wazuh 5.0.0 DEB package and its SHA-512 checksum from the Wazuh Packages list. Do not silently install a newer 5.x agent against this pinned lab manager.

After successful installation, prevent an automatic package upgrade until you intentionally upgrade the manager and agent together:

~~~bash
sudo apt-mark hold wazuh-agent
~~~

The package is installed but is not yet enrolled. Create a root-only temporary token file on the Linux endpoint:

~~~bash
sudo sh -c 'umask 077; cat > /root/cq-wazuh-token'
~~~

Paste the one-use token into the prompt, press Enter, then press Ctrl+D. The token file is readable only by root. Enroll, remove the file immediately and start the service:

~~~bash
sudo /var/ossec/bin/wazuh-agent-auth --token-file /root/cq-wazuh-token
sudo rm -f /root/cq-wazuh-token
sudo systemctl daemon-reload
sudo systemctl enable --now wazuh-agent
~~~

Verify local connection state:

~~~bash
sudo grep '^status' /var/ossec/var/run/wazuh-agentd.state
sudo grep 'Token bootstrap: enrollment succeeded' /var/ossec/logs/ossec.log
sudo systemctl status wazuh-agent --no-pager
~~~

**Expected observation:** the state file reports status='connected', the agent log includes Token bootstrap: enrollment succeeded, and the service is active. If the state is disconnected, inspect the agent log, manager reachability, token expiry/usage and certificate address.

### 2.3 Windows endpoint — install and enroll the agent

Use the disposable CQ-WIN01 Windows client VM. Confirm the Windows host can reach SOC_LAB_IP on TCP 1517. Download the Wazuh Agent 5.0.0 MSI and its corresponding SHA-512 checksum file from the official Wazuh Packages list. In elevated PowerShell, verify the installer before running it:

~~~powershell
$package = ".\wazuh-agent-5.0.0.msi"
$checksumFile = ".\wazuh-agent-5.0.0.msi.sha512"
$actual = (Get-FileHash $package -Algorithm SHA512).Hash
$expected = (Get-Content $checksumFile).Split(' ')[0].ToUpper()
$actual -eq $expected
~~~

The final expression must return True. Do not install the package if the checksum does not match.

Install the verified MSI without embedding the token in the installer command:

~~~powershell
$install = Start-Process -FilePath msiexec.exe -ArgumentList @('/i',(Resolve-Path $package).Path,'/qn','/l*v','C:\wazuh-agent-install.log') -Wait -PassThru
if ($install.ExitCode -notin @(0,3010)) {
    throw "Wazuh MSI installation failed with exit code $($install.ExitCode). Review C:\wazuh-agent-install.log."
}
~~~

Exit code 0 means installation completed. Exit code 3010 means installation completed and Windows needs a restart. Reboot the disposable VM before continuing if 3010 is returned.

Create a temporary token file readable only by Administrators and SYSTEM in elevated PowerShell:

~~~powershell
$tokenDirectory = Join-Path $env:ProgramData "CyberQuest"
$tokenPath = Join-Path $tokenDirectory "wazuh-enrollment-token.txt"
New-Item -ItemType Directory -Path $tokenDirectory -Force | Out-Null
icacls $tokenDirectory /inheritance:r /grant:r "SYSTEM:(OI)(CI)F" "Administrators:(OI)(CI)F"
New-Item -ItemType File -Path $tokenPath -Force | Out-Null
icacls $tokenPath /inheritance:r /grant:r "SYSTEM:F" "Administrators:F"

$secureToken = Read-Host "Paste the one-use Wazuh enrollment token" -AsSecureString
$pointer = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secureToken)
try {
    $plainToken = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($pointer)
    [System.IO.File]::WriteAllText($tokenPath, $plainToken)
}
finally {
    [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($pointer)
    Remove-Variable plainToken,secureToken -ErrorAction SilentlyContinue
}

Stop-Service -Name WazuhSvc -ErrorAction SilentlyContinue
& "C:\Program Files (x86)\ossec-agent\wazuh-agent-auth.exe" --token-file $tokenPath
Remove-Item -LiteralPath $tokenPath -Force
Start-Service -Name WazuhSvc
Get-Service WazuhSvc
Select-String -Path "C:\Program Files (x86)\ossec-agent\ossec.log" -Pattern "enrollment succeeded"
~~~

The token file is temporary and should be deleted immediately after enrollment. If enrollment fails, inspect the Wazuh agent log and the error shown by wazuh-agent-auth.exe; do not leave the token file behind. The service name is WazuhSvc.

**Expected observation:** the Wazuh service is running, its log contains the enrollment success message, and the dashboard lists the Windows endpoint as Active.

### 2.4 Prove network reachability separately from enrollment

On Linux:

~~~bash
ip route get SOC_LAB_IP
nc -vz SOC_LAB_IP 1517
~~~

On Windows PowerShell:

~~~powershell
Test-NetConnection -ComputerName SOC_LAB_IP -Port 1517
~~~

These commands test routing and TCP connectivity. They do not prove the certificate or token is accepted. A successful TCP connection followed by enrollment failure usually points to token, certificate SAN, identity or agent-version issues rather than simple routing.

### 2.5 Configure the Windows Sysmon event channel

The Windows agent collects the Application, Security and System event channels by default. Sysmon and PowerShell Operational are additional channels and must be configured explicitly. This practical adds Sysmon so the later process-creation test can be proved at source and in Wazuh.

On CQ-WIN01, download Sysmon from the official Microsoft Sysinternals page. Extract it into a dedicated folder and verify the executable's digital signature before running it:

~~~powershell
Get-AuthenticodeSignature .\Sysmon64.exe |
  Format-List Status,StatusMessage,SignerCertificate
~~~

The status must be Valid and the signer must be Microsoft. Install Sysmon with its default configuration on this disposable VM:

~~~powershell
.\Sysmon64.exe -accepteula -i
Get-Service Sysmon64
Get-WinEvent -ListLog "Microsoft-Windows-Sysmon/Operational"
~~~

The service must be running and the event channel must exist. If Sysmon is already installed, inspect its current configuration first; do not overwrite a configuration you need for another lab.

Back up the Wazuh agent configuration before editing:

~~~powershell
$agentConfig = "C:\Program Files (x86)\ossec-agent\ossec.conf"
Copy-Item $agentConfig "$agentConfig.cyberquest-backup"
notepad $agentConfig
~~~

Add this block inside the existing top-level ossec_config element. Do not create a second root element and do not remove existing channels:

~~~xml
<localfile>
  <location>Microsoft-Windows-Sysmon/Operational</location>
  <log_format>eventchannel</log_format>
</localfile>
~~~

Save the file, restart the Wazuh agent and verify that its log collector has opened the exact channel:

~~~powershell
Restart-Service -Name WazuhSvc
Get-Service WazuhSvc
Select-String -Path "C:\Program Files (x86)\ossec-agent\ossec.log" -Pattern "Analyzing event log: 'Microsoft-Windows-Sysmon/Operational'"
~~~

Expected observation: the Wazuh agent log reports that it is analysing the Microsoft-Windows-Sysmon/Operational channel. This proves local collection has started; it does not yet prove events are arriving in the indexer. Verify an actual event in Lesson 3.

If the channel does not appear, check that Sysmon is installed, the channel exists, the XML block is inside the existing root element and the Wazuh service restarted successfully.

## Lesson 3 — Prove telemetry, create an investigation and clean up

### 3.1 Verify endpoint inventory

In Wazuh dashboard → Agents management → Summary:
- confirm the Linux agent name, ID and Active status;
- confirm the Windows agent name, ID and Active status;
- compare each displayed address with your lab notes;
- confirm each agent version is 5.x;
- confirm the last keepalive/event time is recent.

Do not treat an Active status as proof that every required log source is configured.

### 3.2 Configure and generate a harmless Linux event

Do not assume the default agent configuration collects every file or journal source. On the Linux endpoint, create a dedicated test log and explicitly configure the agent to monitor it.

~~~bash
sudo install -m 0644 -o root -g root /dev/null /var/log/cyberquest-lab.jsonl
sudoedit /var/ossec/etc/ossec.conf
~~~

In the editor, add this block inside the top-level ossec_config element, before its closing tag. Do not create a second root element or delete the existing configuration:

~~~xml
<localfile>
  <location>/var/log/cyberquest-lab.jsonl</location>
  <log_format>json</log_format>
</localfile>
~~~

The localfile block tells the agent to monitor this exact file and parse each line as a JSON event. Save the file, then restart the agent:

~~~bash
sudo systemctl restart wazuh-agent
sudo systemctl status wazuh-agent --no-pager
~~~

Generate one unique marker and inspect the source file:

~~~bash
printf '{"timestamp":"%s","host":"%s","message":"CQ-WAZUH-TRAINING-MARKER linux endpoint check"}\n' "$(date -Is)" "$(hostname)" | sudo tee -a /var/log/cyberquest-lab.jsonl
sudo tail -n 5 /var/log/cyberquest-lab.jsonl
~~~

The source file is the ground-truth record. Search for the marker in Wazuh and compare the host and timestamp. If it is missing, inspect /var/ossec/logs/ossec.log, confirm that the XML block is inside the correct element, and check the agent restart. Do not claim successful ingestion until the indexed event is visible.

### 3.3 Generate and verify a harmless Windows process event

On CQ-WIN01, open PowerShell as the normal lab user and generate a unique marker through the Windows command processor:

~~~powershell
Start-Process -FilePath "$env:WINDIR\System32\cmd.exe" -ArgumentList "/c","echo CQ-WAZUH-TRAINING-MARKER windows endpoint check" -Wait -NoNewWindow
Get-WinEvent -FilterHashtable @{LogName='Microsoft-Windows-Sysmon/Operational'; Id=1} -MaxEvents 50 |
  Where-Object { $_.Message -match "CQ-WAZUH-TRAINING-MARKER" } |
  Select-Object TimeCreated,ProviderName,Id,Message
~~~

Expected observation: a Sysmon Event ID 1 process-creation record whose command line contains the unique marker. If no source event appears, check Sysmon service status, the channel and the event time before troubleshooting Wazuh.

In the Wazuh dashboard, open Explore then Discover, choose the wazuh-events-v5* data view if it is present in your release, and search for event.dataset: sysmon together with the marker text. Confirm that the event has the CQ-WIN01 host identity and a timestamp close to the source event. If the raw event is present in Event Viewer but absent from Wazuh, check the agent's Sysmon channel collection log, network connection, manager ingestion and indexer health.

This positive marker proves the configured Sysmon event source reaches the SIEM only when the indexed record is visible. A running agent or a local Sysmon event by itself does not prove ingestion.

### 3.4 Compare raw event and indexed result

For each endpoint, record:
- source host and local event channel/file;
- source timestamp and timezone;
- event ID or unique marker;
- Wazuh agent name/ID;
- dashboard/indexed timestamp;
- parsed fields;
- event/rule identifier;
- whether the marker appears exactly once or is duplicated.

If the source event exists locally but not in Wazuh, check agent configuration, service log, manager connection, decoder/parser and indexer health. Do not claim successful monitoring until the event is visible.

### 3.5 Query and investigation practice

Use labs/soc/QUERY_WORKBOOK.md for failed Windows authentication, success-after-failure, safe group-membership audit events, process context, DNS/network metadata from Zeek/Suricata and Wazuh custom marker rules. Keep the raw event and the alert separate. A rule match is an analytic decision; the raw event is source evidence. Document false positives and missing telemetry.

### 3.6 Offline preparation

The central stack requires Docker images, source files, certificates and packages to be downloaded before the SOC VM is disconnected from the internet. While online:
1. clone the Wazuh Docker repository at v5.0.0;
2. run docker compose pull;
3. download the Wazuh 5.0.0 Linux and Windows agent installers/packages needed;
4. record image/package versions and published checksums;
5. generate and back up the CA and node certificates;
6. generate deployment credentials and protect them;
7. confirm the stack can start with the network uplink disconnected.

Docker containers still communicate over their local Docker network after internet disconnection. Agent packages and Windows MSI must already be available locally for offline installation. Do not remove the Docker image cache or certificate files after going offline.

### 3.7 Stop the stack safely

From the single-node directory:

~~~bash
docker compose stop
docker compose ps
~~~

This stops the services but retains their named volumes and data. It is appropriate when you plan to resume the same lab later.

To remove containers and the network but retain named volumes:

~~~bash
docker compose down
~~~

To permanently destroy the lab data after exporting only the evidence you need:

~~~bash
docker compose down --volumes --remove-orphans
~~~

The --volumes option deletes the manager registry, indexer data and dashboard volumes. This is destructive. Do not use it if you want to keep enrolled agents, rules, dashboards or indexed alerts. Host-side certificate, credentials and CA directories are not automatically erased by Compose; preserve or securely remove them separately.

## Troubleshooting decision table

| Observation | Check first | Do not do this first |
|---|---|---|
| Indexer never becomes healthy | docker compose logs wazuh.indexer, vm.max_map_count, RAM, disk and certificates | Delete all volumes |
| Manager is unhealthy | docker compose logs wazuh.manager, certificate paths, manager config, disk | Publish extra ports |
| Dashboard is unhealthy | dashboard logs, manager/indexer health, certificate mounts | Expose the dashboard on every host interface |
| Port 1517 cannot be reached | ip route, firewall between lab subnets, Compose binding, manager health | Open the port to the internet |
| Token says address not in certificate SAN | compare token address with --agent-san and actual destination | Disable certificate verification |
| Token rejected or expired | create a new one-use token and check it was not consumed | Reuse the same expired token |
| Agent active but no expected event | local event source, agent log collection settings, manager decoder and dashboard time range | Claim endpoint monitoring is complete |
| Agent version mismatch | verify 5.x agent and manager compatibility | Enroll a legacy 4.x agent in this lab |

## Evidence and independent task

Create a deployment record containing:
- SOC VM hostname, OS, CPU, RAM, disk and vm.max_map_count;
- Docker Engine and Compose versions;
- Wazuh Docker Git tag and image versions;
- private SOC IP and exact host port bindings;
- certificate SAN address (not the private key);
- agent names, IDs, versions and Active/connected state;
- Linux and Windows source marker timestamps;
- raw event and indexed result comparison;
- dashboard health and component status;
- query/rule used, positive and negative results;
- troubleshooting performed and remaining blind spots;
- cleanup choice: stopped, down with data retained, or destroyed.

**Independent task:** repeat the event-ingestion proof after restarting only the Linux agent. Explain the difference between a service restart, a fresh enrollment and a new agent identity. Then produce a short SOC handover note stating which endpoints have verified telemetry, which are merely enrolled and which data sources remain unconfigured.

After preserving your evidence:
- remove the temporary Linux JSONL test log and the localfile block you added for it, then restart the Linux agent;
- remove only the Sysmon localfile block you added to the Windows agent configuration, then restart the Windows agent;
- uninstall Sysmon from CQ-WIN01 only if it was installed solely for this lesson, using the official Sysmon uninstall procedure;
- verify both Wazuh agents are healthy and no temporary test file remains. Keep the Wazuh agent package pinned while the manager is on this version; only remove the package hold when you deliberately plan a matched upgrade.

## Security and data handling

Never commit config/credentials, wazuh-ca private keys, node private keys, enrollment tokens, agent keys, EVTX files, PCAPs or private endpoint logs to CyberQuest. Use one-use tokens and delete temporary token files immediately after enrollment. Keep the SOC stack and endpoints on the private lab network.