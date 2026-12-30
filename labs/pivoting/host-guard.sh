#!/usr/bin/env bash
set -euo pipefail
SUBNET="198.18.77.0/24"
ACTION=""
if [[ $# -gt 0 ]]; then ACTION="$1"; fi

if [[ "$EUID" -ne 0 ]]; then
  echo "Run with sudo on the Kali/libvirt host." >&2
  exit 1
fi
command -v iptables >/dev/null 2>&1 || {
  echo "iptables is unavailable; use a separate Kali attacker VM." >&2
  exit 1
}

case "$ACTION" in
  block)
    if ! iptables -C OUTPUT -d "$SUBNET" -j REJECT 2>/dev/null; then
      iptables -I OUTPUT 1 -d "$SUBNET" -j REJECT
    fi
    echo "Host-originated OUTPUT traffic to $SUBNET is blocked."
    ;;
  status)
    if iptables -C OUTPUT -d "$SUBNET" -j REJECT 2>/dev/null; then
      echo "Host OUTPUT guard is active for $SUBNET."
    else
      echo "Host OUTPUT guard is not active for $SUBNET."
    fi
    ;;
  unblock)
    while iptables -C OUTPUT -d "$SUBNET" -j REJECT 2>/dev/null; do
      iptables -D OUTPUT -d "$SUBNET" -j REJECT
    done
    echo "Host OUTPUT guard removed for $SUBNET."
    ;;
  *)
    echo "Usage: sudo bash host-guard.sh block|status|unblock" >&2
    exit 2
    ;;
esac
