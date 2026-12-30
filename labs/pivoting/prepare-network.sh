#!/usr/bin/env bash
set -euo pipefail
NETWORK="cyberquest-pivot-backend"
SCRIPT_DIR="$(cd -- "$(dirname -- "$0")" && pwd)"
XML_FILE="$SCRIPT_DIR/cyberquest-pivot-backend.xml"
ACTION=""
if [[ $# -gt 0 ]]; then ACTION="$1"; fi

if [[ "$EUID" -ne 0 ]]; then
  echo "Run with sudo on the Kali/libvirt host." >&2
  exit 1
fi

verify_network() {
  local xml
  xml="$(virsh --connect qemu:///system net-dumpxml "$NETWORK")"
  grep -Eq "<name>$NETWORK</name>" <<<"$xml"
  grep -Eq "forward mode=['\"]none['\"]" <<<"$xml"
  grep -q "198.18.77.1" <<<"$xml"
  grep -q "198.18.77.100" <<<"$xml"
  grep -q "198.18.77.150" <<<"$xml"
  echo "Verified backend-only network 198.18.77.0/24."
}

case "$ACTION" in
  create)
    [[ -f "$XML_FILE" ]] || { echo "Missing $XML_FILE" >&2; exit 2; }
    if ! virsh --connect qemu:///system net-info "$NETWORK" >/dev/null 2>&1; then
      virsh --connect qemu:///system net-define "$XML_FILE"
    fi
    verify_network
    if ! virsh --connect qemu:///system net-info "$NETWORK" | grep -q "Active: yes"; then
      virsh --connect qemu:///system net-start "$NETWORK"
    fi
    virsh --connect qemu:///system net-autostart "$NETWORK"
    virsh --connect qemu:///system net-info "$NETWORK"
    ;;
  status)
    virsh --connect qemu:///system net-info "$NETWORK"
    verify_network
    virsh --connect qemu:///system net-dhcp-leases "$NETWORK"
    ;;
  *)
    echo "Usage: sudo bash prepare-network.sh create|status" >&2
    exit 2
    ;;
esac
