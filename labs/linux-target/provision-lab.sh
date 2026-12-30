#!/usr/bin/env bash
set -euo pipefail

if [[ "${EUID}" -ne 0 ]]; then
  echo "Run inside the disposable target VM as root (sudo)." >&2
  exit 1
fi
if [[ "${1:-}" != "--confirm-disposable-vm" ]]; then
  echo "Refusing to modify this machine. Required flag: --confirm-disposable-vm" >&2
  exit 1
fi
if ! systemd-detect-virt --vm >/dev/null 2>&1; then
  echo "Refusing to run: this system does not report itself as a VM." >&2
  exit 1
fi

LAB_GROUP="cq-lab"
LAB_USER="cqstudent"
LAB_DIR="/opt/cq-lab"

getent group "$LAB_GROUP" >/dev/null || groupadd "$LAB_GROUP"
if ! id "$LAB_USER" >/dev/null 2>&1; then
  useradd --create-home --shell /bin/bash "$LAB_USER"
fi
usermod -aG "$LAB_GROUP" "$LAB_USER"

install -d -o root -g "$LAB_GROUP" -m 0750 "$LAB_DIR"
cat > "$LAB_DIR/maintenance.sh" <<'SCRIPT'
#!/usr/bin/env bash
set -euo pipefail
printf 'CyberQuest benign maintenance marker: %s\n' "$(date --iso-8601=seconds)" >> /var/tmp/cq-lab-marker.log
SCRIPT
chown root:"$LAB_GROUP" "$LAB_DIR/maintenance.sh"
chmod 0775 "$LAB_DIR/maintenance.sh"

cat > /etc/systemd/system/cq-lab-maintenance.service <<'UNIT'
[Unit]
Description=CyberQuest disposable lab maintenance marker

[Service]
Type=oneshot
User=root
Group=root
ExecStart=/opt/cq-lab/maintenance.sh
NoNewPrivileges=false
UNIT

cat > /etc/systemd/system/cq-lab-maintenance.timer <<'UNIT'
[Unit]
Description=CyberQuest disposable lab maintenance timer

[Timer]
OnBootSec=90s
OnUnitActiveSec=5min
Unit=cq-lab-maintenance.service

[Install]
WantedBy=timers.target
UNIT

systemctl daemon-reload
systemctl enable --now cq-lab-maintenance.timer
echo "Provisioned the deliberately vulnerable CyberQuest lab in $LAB_DIR."
echo "The cq-lab group can write a root-run script. Repair it using the lab guide."
echo "Only the marker file /var/tmp/cq-lab-marker.log is written by the service."
