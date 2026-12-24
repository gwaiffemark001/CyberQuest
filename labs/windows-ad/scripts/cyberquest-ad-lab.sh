#!/usr/bin/env bash
set -euo pipefail
readonly NETWORK_NAME="cyberquest-ad-isolated"
readonly NETWORK_XML="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd)/network.xml"
readonly LIBVIRT_URI="${CYBERQUEST_AD_LIBVIRT_URI:-qemu:///system}"
readonly IMAGE_DIR="${CYBERQUEST_AD_IMAGE_DIR:-/var/lib/libvirt/images}"

virsh_cmd() { command virsh --connect "$LIBVIRT_URI" "$@"; }
virt_install() { command virt-install --connect "$LIBVIRT_URI" "$@"; }
require_command() {
  command -v "$1" >/dev/null 2>&1 || {
    printf 'Missing required command: %s\n' "$1" >&2
    exit 127
  }
}

ensure_network() {
  require_command virsh
  if ! virsh_cmd net-info "$NETWORK_NAME" >/dev/null 2>&1; then
    virsh_cmd net-define "$NETWORK_XML"
  fi
  local network_xml
  network_xml="$(virsh_cmd net-dumpxml "$NETWORK_NAME")"
  if grep -Eiq '<forward([[:space:]>])' <<<"$network_xml"; then
    printf 'Refusing %s: libvirt XML contains a forwarding rule.\n' "$NETWORK_NAME" >&2
    exit 1
  fi
  if ! grep -q '<name>cyberquest-ad-isolated</name>' <<<"$network_xml" ||
     ! grep -q '10.77.0.1' <<<"$network_xml" ||
     ! grep -q 'virbr-cqad' <<<"$network_xml"; then
    printf 'Refusing network with unexpected name, bridge or subnet.\n' >&2
    exit 1
  fi
  if ! virsh_cmd net-info "$NETWORK_NAME" | grep -Eiq '^Active:[[:space:]]+yes$'; then
    virsh_cmd net-start "$NETWORK_NAME"
  fi
  virsh_cmd net-autostart "$NETWORK_NAME" >/dev/null
  printf 'Ready: %s — 10.77.0.0/24, no forwarding/NAT/external bridge.\n' "$NETWORK_NAME"
}

create_vm() {
  local name="$1" iso="$2" memory_mib="$3" disk_gib="$4" needs_tpm="$5"
  require_command virt-install
  [[ -f "$iso" ]] || { printf 'Windows ISO not found: %s\n' "$iso" >&2; exit 2; }
  [[ "$memory_mib" =~ ^[0-9]+$ && "$memory_mib" -ge 2048 && "$memory_mib" -le 32768 ]] || {
    printf 'RAM must be 2048–32768 MiB.\n' >&2; exit 2;
  }
  [[ "$disk_gib" =~ ^[0-9]+$ && "$disk_gib" -ge 40 && "$disk_gib" -le 250 ]] || {
    printf 'Disk must be 40–250 GiB.\n' >&2; exit 2;
  }
  [[ -d "$IMAGE_DIR" ]] || { printf 'Libvirt image directory not found: %s\n' "$IMAGE_DIR" >&2; exit 2; }
  local disk_path="$IMAGE_DIR/$name.qcow2"
  if virsh_cmd dominfo "$name" >/dev/null 2>&1 || [[ -e "$disk_path" ]]; then
    printf 'Refusing to overwrite existing VM or disk: %s\n' "$name" >&2
    exit 2
  fi
  ensure_network
  local -a install_args=(
    --name "$name"
    --memory "$memory_mib"
    --vcpus 2
    --machine q35
    --os-variant generic
    --disk "path=$disk_path,format=qcow2,size=$disk_gib,bus=sata"
    --cdrom "$iso"
    --network "network=$NETWORK_NAME,model=e1000"
    --graphics spice,listen=127.0.0.1
    --video qxl
    --boot uefi,firmware.feature0.name=secure-boot,firmware.feature0.enabled=yes,firmware.feature1.name=enrolled-keys,firmware.feature1.enabled=yes
  )
  if [[ "$needs_tpm" == "yes" ]]; then
    command -v swtpm >/dev/null 2>&1 || {
      printf 'Windows 11 requires TPM 2.0; install swtpm and swtpm-tools first.\n' >&2
      exit 2
    }
    install_args+=(--tpm backend.type=emulator,backend.version=2.0,model=tpm-crb)
  fi
  install_args+=(--noautoconsole)
  virt_install "${install_args[@]}"
  printf 'Created %s. Open virt-manager to finish Windows Setup.\n' "$name"
  printf 'Only one NIC is attached: %s. Do not add NAT, bridged or public networking.\n' "$NETWORK_NAME"
}

show_status() {
  require_command virsh
  printf 'Libvirt connection: %s\n' "$LIBVIRT_URI"
  virsh_cmd net-info "$NETWORK_NAME" || true
  printf '\nCyberQuest AD VMs:\n'
  virsh_cmd list --all --name | grep -E '^cyberquest-ad-(dc|client)$' || true
}
usage() {
  cat <<'USAGE'
CyberQuest isolated Windows / Active Directory lab
  cyberquest-ad-lab.sh network
  cyberquest-ad-lab.sh create-dc <Windows-Server-ISO> [RAM-MiB] [disk-GiB]
  cyberquest-ad-lab.sh create-client <Windows-11-Pro-ISO> [RAM-MiB] [disk-GiB]
  cyberquest-ad-lab.sh status
Defaults: qemu:///system; /var/lib/libvirt/images; DC 6144 MiB/80 GiB; client 4096 MiB/64 GiB.
Windows media is not bundled. This helper has no external-NIC or disk-deletion command.
USAGE
}
action="${1:-}"
case "$action" in
  network) ensure_network ;;
  create-dc)
    shift; iso="${1:-}"; ram="${2:-6144}"; disk="${3:-80}"
    [[ -n "$iso" ]] || { usage; exit 2; }
    create_vm "cyberquest-ad-dc" "$iso" "$ram" "$disk" no ;;
  create-client)
    shift; iso="${1:-}"; ram="${2:-4096}"; disk="${3:-64}"
    [[ -n "$iso" ]] || { usage; exit 2; }
    create_vm "cyberquest-ad-client" "$iso" "$ram" "$disk" yes ;;
  status) show_status ;;
  -h|--help|help|"") usage ;;
  *) printf 'Unknown command: %s\n' "$action" >&2; usage >&2; exit 2 ;;
esac
