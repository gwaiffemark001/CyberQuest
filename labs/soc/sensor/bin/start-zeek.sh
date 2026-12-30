#!/usr/bin/env bash
set -euo pipefail
source /etc/cyberquest-sensor.env
cd /var/log/zeek/cyberquest
exec "$CQ_ZEEK_BIN" -i "$CQ_SENSOR_INTERFACE" /etc/zeek/site/cyberquest.zeek
