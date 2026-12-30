#!/usr/bin/env bash
set -euo pipefail
source /etc/cyberquest-sensor.env
exec "$CQ_SURICATA_BIN" -c /etc/suricata/suricata.yaml \
  -i "$CQ_SENSOR_INTERFACE" \
  -s /etc/suricata/rules/cyberquest-local.rules \
  -l /var/log/suricata/cyberquest \
  --set "vars.address-groups.HOME_NET=$CQ_HOME_NET"
