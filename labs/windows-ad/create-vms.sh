#!/usr/bin/env bash
set -eo pipefail

NETWORK="cyberquest-isolated"
SCRIPT_DIR="$(cd -- "$(dirname -- "$0")" && pwd)"
ROOT="$(cd -- "$SCRIPT_DIR/../.." && pwd)"
NETWORK_XML="$ROOT/labs/linux-target/cyberquest-isolated.xml"
IMAGE_DIR="/var/lib/libvirt/images"

usage() {
  echo "Usage:"
  echo "  $0 network"
  echo "  $0 create-dc <Windows-Server-ISO> [RAM-MiB] [disk-GiB]"
  echo "  $0 create-client <Windows-11-Pro-ISO> [RAM-MiB] [disk-GiB]"
  echo "  $0 create-svc <Windows-Server-ISO> [RAM-MiB] [disk-GiB]"
  echo "  $0 status"
}

ensure_network() {
  if ! virsh --connect qemu:///system net-info "$NETWORK" >/dev/null 2>&1; then
    virsh --connect qemu:///system net-define "$NETWORK_XML"
  fi
  XML="$(virsh --connect qemu:///system net-dumpxml "$NETWORK")"
  echo "$XML" | grep -q "<name>$NETWORK</name>"
  echo "$XML" | grep -q "mode='none'"
  echo "$XML" | grep -q "192.168.77.1"
  if ! virsh --connect qemu:///system net-info "$NETWORK" | grep -q "Active: yes"; then
    virsh --connect qemu:///system net-start "$NETWORK"
  fi
  virsh --connect qemu:///system net-autostart "$NETWORK"
  echo "Verified private network without forwarding."
}

create_vm() {
  NAME="$1"; ISO="$2"; RAM="$3"; DISK="$4"; TPM="$5"
  [ -f "$ISO" ] || { echo "ISO not found: $ISO" >&2; exit 2; }
  [ -d "$IMAGE_DIR" ] || { echo "Image directory not found: $IMAGE_DIR" >&2; exit 2; }
  [ "$RAM" -ge 2048 ] && [ "$RAM" -le 32768 ] || { echo "RAM must be 2048-32768 MiB." >&2; exit 2; }
  [ "$DISK" -ge 40 ] && [ "$DISK" -le 250 ] || { echo "Disk must be 40-250 GiB." >&2; exit 2; }
  DISK_PATH="$IMAGE_DIR/$NAME.qcow2"
  if virsh --connect qemu:///system dominfo "$NAME" >/dev/null 2>&1 || [ -e "$DISK_PATH" ]; then
    echo "Refusing to overwrite existing VM or disk: $NAME" >&2
    exit 2
  fi
  ensure_network
  if [ "$TPM" = "yes" ]; then
    command -v swtpm >/dev/null 2>&1 || { echo "Install swtpm and swtpm-tools for TPM 2.0." >&2; exit 2; }
    virt-install --connect qemu:///system --name "$NAME" --memory "$RAM" --vcpus 2 --machine q35 --os-variant generic --disk "path=$DISK_PATH,format=qcow2,size=$DISK,bus=sata" --cdrom "$ISO" --network "network=$NETWORK,model=e1000e" --graphics spice,listen=127.0.0.1 --video qxl --boot uefi --tpm backend.type=emulator,backend.version=2.0,model=tpm-crb --noautoconsole
  else
    virt-install --connect qemu:///system --name "$NAME" --memory "$RAM" --vcpus 2 --machine q35 --os-variant generic --disk "path=$DISK_PATH,format=qcow2,size=$DISK,bus=sata" --cdrom "$ISO" --network "network=$NETWORK,model=e1000e" --graphics spice,listen=127.0.0.1 --video qxl --boot uefi --noautoconsole
  fi
  echo "Created $NAME. Finish Windows Setup in virt-manager."
  echo "Only one NIC was attached: $NETWORK."
}

ACTION="$1"
case "$ACTION" in
  network) ensure_network ;;
  create-dc)
    shift
    ISO="$1"; RAM=6144; DISK=80
    shift
    if [ "$#" -ge 1 ]; then RAM="$1"; fi
    if [ "$#" -ge 2 ]; then DISK="$2"; fi
    create_vm "cq-ad-dc" "$ISO" "$RAM" "$DISK" no
    ;;
  create-client)
    shift
    ISO="$1"; RAM=4096; DISK=64
    shift
    if [ "$#" -ge 1 ]; then RAM="$1"; fi
    if [ "$#" -ge 2 ]; then DISK="$2"; fi
    create_vm "cq-ad-client" "$ISO" "$RAM" "$DISK" yes
    ;;
  create-svc)
    shift
    ISO="$1"; RAM=6144; DISK=80
    shift
    if [ "$#" -ge 1 ]; then RAM="$1"; fi
    if [ "$#" -ge 2 ]; then DISK="$2"; fi
    create_vm "cq-ad-svc" "$ISO" "$RAM" "$DISK" no
    ;;
  status)
    virsh --connect qemu:///system net-info "$NETWORK" || true
    virsh --connect qemu:///system list --all --name | grep -E '^cq-ad-(dc|client|svc) || true
    ;;
  *) usage ;;
esac
 || true
    ;;
  *) usage ;;
esac
