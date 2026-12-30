#!/usr/bin/env bash
set -euo pipefail
VM="cq-linux-target"
FRONT="cyberquest-isolated"
BACKEND="cyberquest-pivot-backend"
ACTION=""
if [[ $# -gt 0 ]]; then ACTION="$1"; fi

if [[ "$EUID" -ne 0 ]]; then
  echo "Run with sudo on the Kali/libvirt host." >&2
  exit 1
fi

virsh --connect qemu:///system dominfo "$VM" >/dev/null
virsh --connect qemu:///system net-info "$FRONT" >/dev/null
virsh --connect qemu:///system net-info "$BACKEND" >/dev/null
XML="$(virsh --connect qemu:///system net-dumpxml "$BACKEND")"
grep -Eq "forward mode=['\"]none['\"]" <<<"$XML" || {
  echo "Refusing: backend network must use forward mode none." >&2
  exit 1
}
STATE="$(virsh --connect qemu:///system domstate "$VM" | tr -d '\r')"
if [[ "$STATE" != "shut off" ]]; then
  echo "Shut down $VM before changing its persistent NIC list." >&2
  exit 1
fi
IFACES="$(virsh --connect qemu:///system domiflist "$VM")"

case "$ACTION" in
  attach)
    grep -q "$FRONT" <<<"$IFACES" || {
      echo "Refusing: expected front network $FRONT is missing." >&2
      exit 1
    }
    if grep -q "$BACKEND" <<<"$IFACES"; then
      echo "$VM already has a backend NIC."
      exit 0
    fi
    virsh --connect qemu:///system attach-interface \
      --domain "$VM" --type network --source "$BACKEND" --model virtio --config
    ;;
  detach)
    MAC="$(awk -v net="$BACKEND" 'NR > 2 && $3 == net {print $5; exit}' <<<"$IFACES")"
    if [[ -z "$MAC" ]]; then
      echo "$VM has no backend NIC."
      exit 0
    fi
    virsh --connect qemu:///system detach-interface \
      --domain "$VM" --type network --mac "$MAC" --config
    ;;
  *)
    echo "Usage: sudo bash attach-pivot-interface.sh attach|detach" >&2
    exit 2
    ;;
esac
virsh --connect qemu:///system domiflist "$VM"
