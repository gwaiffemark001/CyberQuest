# Live Zeek + Suricata sensors on the CyberQuest private VM network

This range installs **real** Zeek and Suricata services on the Ubuntu/Kali hypervisor host, uses the existing libvirt bridge as a capture point, and forwards the JSON event files through the local Wazuh 5.x agent to a dedicated Wazuh manager VM. It is not a pre-generated dataset.

## Topology and data path

| Component | Example address/path | Purpose |
|---|---|---|
| Linux/Windows lab guests | 192.168.77.0/24 | Generate test traffic |
| Hypervisor bridge | `virbr77`, 192.168.77.1/24 | Candidate capture interface |
| Wazuh manager guest | replace with its actual 192.168.77.x address | Receives agent events |
| Zeek | `/var/log/zeek/cyberquest/*.log` | JSON connection/DNS/HTTP metadata |
| Suricata | `/var/log/suricata/cyberquest/eve.json` | EVE JSON, including alert events |
| Wazuh agent on Ubuntu hypervisor | localfile JSON readers | Ships both log feeds to manager |

All guest VMs must use the existing `cyberquest-isolated` libvirt network in forward mode `none`. The bridge has no default route and must not be bridged to your home/office LAN.

**Important visibility test:** a Linux bridge does not automatically guarantee that every guest-to-guest unicast frame is visible at the bridge capture point on every kernel/offload configuration. First prove that the packet path is visible. If the capture point cannot see the flow, stop and configure a deliberate, documented bridge mirror/TAP or a sensor attached to the routed traffic path. Do not claim sensor coverage because the daemons are running.

## 1. Prepare the Ubuntu hypervisor

Use the Ubuntu installation that hosts libvirt/KVM. Do not run this installer inside a Windows VM. From the repository root, check:

```bash
ip -br addr show virbr77
ip route show default dev virbr77
virsh --connect qemu:///system net-info cyberquest-isolated
virsh --connect qemu:///system net-dumpxml cyberquest-isolated
```

Expected:
- `virbr77` owns `192.168.77.1/24`;
- no default route is attached to `virbr77`;
- the network is named `cyberquest-isolated`;
- the XML explicitly contains `<forward mode='none'/>`.

Stop if the interface or XML differs. Do not create a new bridge or replace the existing network as a workaround.

Check package candidates and versions before installation:

```bash
sudo apt update
apt-cache policy zeek suricata
```

Install the packages from your configured Ubuntu/Kali repositories only if candidates are available and compatible:

```bash
sudo apt install zeek suricata tcpdump tshark jq logrotate
zeek --version
suricata --build-info | head -n 20
tcpdump --version
```

If your configured repository has no Zeek package, use the official Zeek installation instructions for your OS release rather than an untrusted package archive. Record the actual versions. The Wazuh agent on this host must be a 5.x agent compatible with your Wazuh 5.x manager and already enrolled. For Ubuntu agent installation, follow the matching official package instructions in `WAZUH_DOCKER_LAB.md`.

Check the Wazuh service and agent account:

```bash
systemctl status wazuh-agent --no-pager
id wazuh
```

The manager address used below must be the address the agent is enrolled to. It must be a real guest address in `192.168.77.0/24), not the hypervisor bridge address.

## 2. Verify packet visibility before starting sensors

Start the disposable Linux target and the disposable API/server target. Verify their addresses from the guest consoles or libvirt leases. For the example topology, a Linux guest is `192.168.77.20` and the IIS API host is `192.168.77.41`.

In a terminal on the Ubuntu hypervisor, run a short bounded capture:

```bash
sudo timeout --signal=INT 30 tcpdump -ni virbr77 \
  'host 192.168.77.20 and host 192.168.77.41 and tcp port 80' \
  -w /tmp/cq-bridge-visibility.pcap
```

In another terminal on the Linux guest, generate one normal HTTP request with the training marker:

```bash
curl --noproxy '*' --resolve cq-api.cq-lab.test:80:192.168.77.41 \
  -A 'CQ-SOC-LIVE-MARKER' -i \
  http://cq-api.cq-lab.test/whoami.aspx
```

A 401 response is acceptable for this visibility check if the endpoint requires Windows Authentication: the marker is in the HTTP request even when the application rejects anonymous access. The test is about whether the sensor sees the request, not whether the user authenticates.

Inspect the capture summary:

```bash
capinfos /tmp/cq-bridge-visibility.pcap
tshark -r /tmp/cq-bridge-visibility.pcap \
  -Y 'http.request' -T fields \
  -e frame.time -e ip.src -e ip.dst -e http.request.method \
  -e http.host -e http.request.uri -e http.user_agent
```

If no packet appears:
1. confirm the two VM addresses and route;
2. confirm the guests are attached to `cyberquest-isolated`;
3. check the host bridge and guest vNIC state;
4. inspect whether the hypervisor is using bridge/VLAN offload or a path that bypasses the bridge master capture;
5. configure an explicit mirror/TAP or place the sensor on a point the traffic actually traverses.

Do not continue to the acceptance test until you know which traffic the sensor can see. Remove the temporary visibility PCAP after recording its hash and observations, or preserve it as a restricted lab evidence item.

## 3. Validate Suricata EVE JSON before installation

Open `/etc/suricata/suricata.yaml` and inspect the existing `outputs:` section. The `eve-log` output must be enabled, write JSON, and name the file `eve.json`. Include at least `alert`, `http`, `dns`, `flow` and `tls` event types if they are supported by your installed version. Do not duplicate the `eve-log` block; edit the existing one.

The installer verifies that EVE is enabled, the expected filename is present and both HTTP and alert event types are enabled. It also installs a bounded logrotate policy (daily/size-based rotation with five retained compressed copies) to prevent unbounded disk growth. It will stop rather than invent a simulated log if Suricata or its EVE output is missing.

## 4. Install the CyberQuest sensor services

From the CyberQuest repository root, replace the example manager address with the actual private Wazuh manager guest address:

```bash
sudo bash labs/soc/sensor/setup-sensor.sh \
  --interface virbr77 \
  --manager-ip 192.168.77.120
```

The setup script:
- refuses an interface other than `virbr77`;
- checks the bridge address, absence of a default route and the non-forwarding libvirt network;
- requires real Zeek, Suricata and the enrolled Wazuh agent;
- installs a Zeek JSON policy, a local Suricata marker rule, log directories and systemd units;
- sets a shared log group and adds the Wazuh agent account to it;
- validates the Suricata configuration before enabling the services.

Inspect the resulting services:

```bash
sudo systemctl status cyberquest-zeek cyberquest-suricata wazuh-agent --no-pager
sudo journalctl -u cyberquest-zeek -n 50 --no-pager
sudo journalctl -u cyberquest-suricata -n 50 --no-pager
sudo find /var/log/zeek/cyberquest /var/log/suricata/cyberquest \
  -maxdepth 2 -type f -printf '%M %u:%g %p %s bytes\\n'
```

Do not assume the services are healthy from the systemd active state alone. Confirm their output files are created and updated.

## 5. Forward the JSON logs to Wazuh

The file `wazuh-agent-localfile.xml` contains two `<localfile>` elements. Open the agent configuration:

```bash
sudoedit /var/ossec/etc/ossec.conf
```

Insert the two elements from `labs/soc/sensor/wazuh-agent-localfile.xml` inside the existing top-level `<ossec_config>` element. Do not paste a second root element and do not replace the other agent configuration. Validate that the paths match the actual sensor output files.

Restart the Wazuh agent so it picks up the supplementary group and localfile configuration:

```bash
sudo systemctl restart wazuh-agent
sudo systemctl status wazuh-agent --no-pager
sudo journalctl -u wazuh-agent -n 80 --no-pager
```

The Wazuh manager should now ingest JSON events from the local Zeek and Suricata files. In the dashboard, select the index/data view appropriate to your Wazuh version and verify the event source, agent name, timestamp and decoded fields. Use the Wazuh API/dashboard version's current field mappings rather than assuming all versions expose identical names.

## 6. Generate a live marker and prove both sensors saw it

From a lab guest that can reach the API server, send a new request:

```bash
curl --noproxy '*' --resolve cq-api.cq-lab.test:80:192.168.77.41 \
  -A 'CQ-SOC-LIVE-MARKER' -i \
  http://cq-api.cq-lab.test/whoami.aspx
```

Confirm that new records appear in both files:

```bash
sudo grep -F 'CQ-SOC-LIVE-MARKER' /var/log/zeek/cyberquest/http.log | tail -n 3
sudo grep -F 'CyberQuest SOC live sensor HTTP marker' \
  /var/log/suricata/cyberquest/eve.json | tail -n 3
```

If Zeek logs use a different filename or output directory in your installed build, locate the current file under `/var/log/zeek/cyberquest` and update the agent localfile path to match. Do not redirect production sensor logs into the repository.

Create a private evidence folder and copy only the two restricted JSONL source files:

```bash
umask 077
mkdir -p evidence/soc/live-sensors
sudo grep -F 'CQ-SOC-LIVE-MARKER' /var/log/zeek/cyberquest/http.log \
  | sudo tee evidence/soc/live-sensors/http.jsonl >/dev/null
sudo grep -F 'CyberQuest SOC live sensor HTTP marker' \
  /var/log/suricata/cyberquest/eve.json \
  | sudo tee evidence/soc/live-sensors/eve.jsonl >/dev/null
sudo chown -R "$USER":"$USER" evidence/soc/live-sensors
chmod 600 evidence/soc/live-sensors/*
```

Run the live freshness acceptance utility:

```bash
python3 labs/soc/sensor/sensor_acceptance.py \
  --zeek-http evidence/soc/live-sensors/http.jsonl \
  --suricata-eve evidence/soc/live-sensors/eve.jsonl \
  --marker CQ-SOC-LIVE-MARKER \
  --window-seconds 600 \
  --output evidence/soc/live-sensors/acceptance.json
```

The report passes only when both sources contain the expected marker inside the last ten minutes and have usable timestamps. Old records cannot make a new deployment appear healthy. A partial result means only one source observed the marker. A failure means no recent marker was seen or the data was malformed/unverifiable. The report includes counts and source hashes only; the original log files may contain IP addresses, hostnames and URLs, so keep them private.

## 7. Prove Wazuh ingestion, not just local file output

In the Wazuh dashboard:
1. select the current time window (last 15 minutes);
2. search for the unique User-Agent marker in Zeek HTTP events;
3. search for the exact Suricata signature `CyberQuest SOC live sensor HTTP marker`;
4. verify the Wazuh agent is the Ubuntu hypervisor host;
5. compare event timestamps with the local source files;
6. confirm the Zeek/Suricata records are parsed and searchable.

If the files contain the marker but the Wazuh dashboard does not:
- check the agent's localfile path and log format;
- inspect the Wazuh agent journal;
- check read permission/group membership;
- check the manager's incoming event/decoder logs and dashboard time filter;
- verify the manager sees the same agent ID.

A running sensor + growing file does not prove Wazuh ingestion. A running agent does not prove that the right file is collected. Record each stage separately.

## 8. Shutdown and cleanup

After exporting restricted evidence and hashes:

```bash
sudo systemctl disable --now cyberquest-zeek.service cyberquest-suricata.service
sudo systemctl status cyberquest-zeek cyberquest-suricata --no-pager
```

Keep the sensor log files until the SOC case is closed. When the lab is reset, preserve any evidence you still need, then remove only the named CyberQuest configuration and service files. Do not delete `/var/log/suricata`, `/var/log/zeek` or Wazuh data wholesale. Remove only the lines you added to `/var/ossec/etc/ossec.conf`, then restart the agent. The shared libvirt network is not changed by this setup/teardown.

## Evidence checklist

Record the hypervisor OS and sensor versions, interface name, bridge XML/forward mode, manager address and Wazuh agent ID, visibility-test PCAP hash, Zeek/Suricata marker timestamps, EVE rule ID 9901001, agent localfile paths, manager-side search result, freshness acceptance report and cleanup state.

A successful result proves only this particular marker traversed the observed capture point and reached the selected log files/index. It does not prove complete network visibility, full detection coverage or the absence of incidents.
