#!/usr/bin/env bash
set -euo pipefail

usage() {
  echo "Usage: sudo $0 --interface virbr77 [--manager-ip 192.168.77.100]"
  echo "Runs Zeek and Suricata on the CyberQuest libvirt bridge and configures the local Wazuh agent."
}

INTERFACE=""
MANAGER_IP=""
while [[ $# -gt 0 ]]; do
  case "$1" in
    --interface) INTERFACE="${2:-}"; shift 2 ;;
    --manager-ip) MANAGER_IP="${2:-}"; shift 2 ;;
    -h|--help) usage; exit 0 ;;
    *) echo "Unknown argument: $1" >&2; usage >&2; exit 2 ;;
  esac
done
[[ $EUID -eq 0 ]] || { echo "Run with sudo on the Ubuntu libvirt hypervisor." >&2; exit 2; }
[[ "$INTERFACE" == "virbr77" ]] || { echo "Only the named CyberQuest isolated bridge virbr77 is supported." >&2; exit 2; }
[[ -n "$MANAGER_IP" ]] || { echo "Specify the private Wazuh manager address with --manager-ip." >&2; exit 2; }
CQ_HOME_NET="[192.168.77.0/24]"

python3 - "$INTERFACE" "$MANAGER_IP" <<'PY'
import ipaddress, json, subprocess, sys
iface, manager = sys.argv[1:3]
try:
    target = ipaddress.ip_address(manager)
except ValueError as error:
    raise SystemExit(f"Invalid manager IP: {error}")
if target not in ipaddress.ip_network("192.168.77.0/24") or target == ipaddress.ip_address("192.168.77.1"):
    raise SystemExit("Wazuh manager must be an explicit guest address in 192.168.77.0/24, not the hypervisor bridge.")
try:
    value = json.loads(subprocess.check_output(["ip", "-j", "-4", "address", "show", "dev", iface], text=True))
except (OSError, subprocess.CalledProcessError, json.JSONDecodeError) as error:
    raise SystemExit(f"Cannot inspect {iface}: {error}")
addresses = [a.get("local") for entry in value for a in entry.get("addr_info", []) if a.get("family") == "inet"]
if "192.168.77.1" not in addresses:
    raise SystemExit(f"{iface} must own the expected hypervisor address 192.168.77.1; found {addresses}.")
routes = subprocess.check_output(["ip", "route", "show", "default", "dev", iface], text=True).strip()
if routes:
    raise SystemExit(f"Refusing a capture interface with a default route: {routes}")
PY

for tool in zeek suricata systemctl virsh ip python3 logrotate; do
  command -v "$tool" >/dev/null || { echo "Required executable not found: $tool. Install the real package first." >&2; exit 2; }
done
[[ -f /etc/suricata/suricata.yaml ]] || { echo "Missing /etc/suricata/suricata.yaml; install Suricata first." >&2; exit 2; }
systemctl list-unit-files wazuh-agent.service --no-legend | grep -q '^wazuh-agent.service' || {
  echo "Install and enrol the supported Wazuh 5.x agent on this Ubuntu host first." >&2; exit 2;
}
virsh --connect qemu:///system net-dumpxml cyberquest-isolated | grep -q "<forward mode='none'/>" || {
  echo "cyberquest-isolated must explicitly use forward mode none." >&2; exit 2;
}
python3 - <<'PY'
from pathlib import Path
import re

lines = Path("/etc/suricata/suricata.yaml").read_text(encoding="utf-8").splitlines()
start = None
indent = 0
for index, line in enumerate(lines):
    node = re.match(r"^(\s*)-\s*eve-log:\s*(?:#.*)?$", line)
    if node:
        start = index
        indent = len(node.group(1))
        break
if start is None:
    raise SystemExit("Suricata eve-log output block was not found.")
end = len(lines)
for index in range(start + 1, len(lines)):
    node = re.match(r"^(\s*)-\s*[A-Za-z0-9_-]+:", lines[index])
    if node and len(node.group(1)) == indent:
        end = index
        break
eve_block = "\n".join(lines[start + 1:end])
if not re.search(r"(?m)^\s*enabled:\s*(?:yes|true)\s*$", eve_block, re.I):
    raise SystemExit("Suricata EVE JSON output is not enabled. Enable the eve-log output in /etc/suricata/suricata.yaml first.")
if not re.search(r"(?m)^\s*filename:\s*eve\.json\s*$", eve_block):
    raise SystemExit("Suricata EVE filename must be eve.json for the CyberQuest agent integration.")
types = re.search(r"(?m)^\s*types:\s*$", eve_block)
if not types:
    raise SystemExit("Suricata EVE must declare event types including alert and http.")
types_block = eve_block[types.end():]
for event_type in ("alert", "http"):
    if not re.search(rf"(?m)^\s*-\s*{event_type}\s*(?::|$)", types_block):
        raise SystemExit(f"Suricata EVE must include the {event_type} event type for this live sensor test.")
PY

groupadd --system cq-sensorlogs 2>/dev/null || true
id wazuh >/dev/null 2>&1 || { echo "Wazuh agent service account 'wazuh' does not exist." >&2; exit 2; }
usermod -a -G cq-sensorlogs wazuh
ZEeK_BIN="$(command -v zeek)"
SURI_BIN="$(command -v suricata)"
install -d -o root -g cq-sensorlogs -m 2770 /var/log/zeek/cyberquest /var/log/suricata/cyberquest
install -d -o root -g root -m 0755 /etc/zeek/site /etc/suricata/rules /usr/local/sbin

cat > /etc/cyberquest-sensor.env <<EOF
CQ_SENSOR_INTERFACE=$INTERFACE
CQ_HOME_NET=[192.168.77.0/24]
CQ_ZEEK_BIN=$ZEeK_BIN
CQ_SURICATA_BIN=$SURI_BIN
CQ_MANAGER_IP=$MANAGER_IP
EOF
chmod 0640 /etc/cyberquest-sensor.env
chown root:cq-sensorlogs /etc/cyberquest-sensor.env

install -m 0644 "$(dirname "$0")/zeek/cyberquest.zeek" /etc/zeek/site/cyberquest.zeek
install -m 0644 "$(dirname "$0")/suricata/cyberquest-local.rules" /etc/suricata/rules/cyberquest-local.rules
install -m 0755 "$(dirname "$0")/bin/start-zeek.sh" /usr/local/sbin/cq-start-zeek
install -m 0755 "$(dirname "$0")/bin/start-suricata.sh" /usr/local/sbin/cq-start-suricata
install -m 0644 "$(dirname "$0")/systemd/cyberquest-zeek.service" /etc/systemd/system/cyberquest-zeek.service
install -m 0644 "$(dirname "$0")/systemd/cyberquest-suricata.service" /etc/systemd/system/cyberquest-suricata.service
install -m 0644 "$(dirname "$0")/logrotate/cyberquest-sensors" /etc/logrotate.d/cyberquest-sensors

"$SURI_BIN" -T -c /etc/suricata/suricata.yaml -i "$INTERFACE" -s /etc/suricata/rules/cyberquest-local.rules --set "vars.address-groups.HOME_NET=$CQ_HOME_NET" >/tmp/cq-suricata-config-check.log 2>&1 || {
  cat /tmp/cq-suricata-config-check.log >&2
  echo "Suricata config/rule validation failed; services were not started." >&2
  exit 2
}
"$ZEeK_BIN" --version

systemctl daemon-reload
systemctl enable --now cyberquest-zeek.service cyberquest-suricata.service
sleep 2
systemctl --no-pager --full status cyberquest-zeek.service cyberquest-suricata.service

echo
echo "Sensor services installed on $INTERFACE."
echo "Next: append labs/soc/sensor/wazuh-agent-localfile.xml blocks to /var/ossec/etc/ossec.conf,"
echo "then restart wazuh-agent so the JSON logs are forwarded to manager $MANAGER_IP."
echo "Verify visibility with tcpdump on $INTERFACE before treating a missing Zeek/Suricata event as a detection gap."
