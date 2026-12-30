#!/usr/bin/env python3
"""Guarded libvirt lifecycle manager for CyberQuest's isolated Linux target."""
from __future__ import annotations
import argparse
import json
import re
import shutil
import subprocess
import sys
import xml.etree.ElementTree as ET
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
NETWORK_XML = ROOT / "labs/linux-target/cyberquest-isolated.xml"
DOMAIN = "cq-linux-target"
NETWORK = "cyberquest-isolated"
URI = "qemu:///system"
IMAGE_DIR = Path("/var/lib/libvirt/images")
DISK = IMAGE_DIR / f"{DOMAIN}.qcow2"
TOOLS = ("virsh", "virt-install", "qemu-img")
SNAPSHOT = re.compile(r"^[A-Za-z0-9][A-Za-z0-9_.-]{0,63}$")

class LabError(RuntimeError):
    """A preflight or safety check refused an operation."""

def run(argv, check=True):
    try:
        result = subprocess.run(list(argv), text=True, capture_output=True, check=False)
    except FileNotFoundError as exc:
        raise LabError(f"Required command not found: {argv[0]}") from exc
    if check and result.returncode:
        raise LabError(f"Command failed ({result.returncode}): {' '.join(argv)}\n{(result.stderr or result.stdout).strip()}")
    return result

def virsh(*args, check=True):
    return run(("virsh", "--connect", URI, *args), check)

def validate_network_xml(text, expected_name=NETWORK):
    try:
        root = ET.fromstring(text)
    except ET.ParseError as exc:
        raise LabError(f"Invalid network XML: {exc}") from exc
    forward = root.find("forward")
    if root.findtext("name") != expected_name or forward is None or forward.get("mode") != "none" or forward.findall("interface"):
        raise LabError(f"Only {expected_name} with explicit forward mode none is permitted.")

def validate_domain_xml(text, image_dir=IMAGE_DIR, expected_domain=DOMAIN, expected_network=NETWORK):
    try:
        root = ET.fromstring(text)
    except ET.ParseError as exc:
        raise LabError(f"Invalid domain XML: {exc}") from exc
    devices = root.find("devices")
    if root.findtext("name") != expected_domain or devices is None:
        raise LabError(f"Expected libvirt domain {expected_domain} with a devices section.")
    nics = devices.findall("interface")
    if len(nics) != 1 or nics[0].get("type") != "network":
        raise LabError("The guest must have exactly one network interface.")
    source = nics[0].find("source")
    if source is None or source.get("network") != expected_network:
        raise LabError(f"The guest NIC must attach only to {expected_network}.")
    for graphics in devices.findall("graphics"):
        listen = graphics.get("listen")
        node = graphics.find("listen")
        if node is not None:
            listen = node.get("address", listen)
        if listen not in ("127.0.0.1", "::1"):
            raise LabError("Graphics console must listen on loopback only.")
    disks = [d for d in devices.findall("disk") if d.get("device", "disk") == "disk"]
    if len(disks) != 1:
        raise LabError("The guest must have exactly one hard disk.")
    driver, source = disks[0].find("driver"), disks[0].find("source")
    if driver is None or driver.get("type") != "qcow2" or source is None or not source.get("file"):
        raise LabError("The guest disk must be a file-backed qcow2 image.")
    raw = Path(source.get("file"))
    if raw.is_symlink():
        raise LabError("Refusing a symlinked guest disk.")
    path = raw.resolve()
    if path.parent != Path(image_dir).resolve() or path.name != f"{expected_domain}.qcow2":
        raise LabError(f"Guest disk is not the dedicated CyberQuest disk: {path}")
    return path

def validate_qcow2_info(text):
    try:
        info = json.loads(text)
    except json.JSONDecodeError as exc:
        raise LabError(f"Invalid qemu-img JSON: {exc}") from exc
    if info.get("format") != "qcow2" or info.get("backing-filename"):
        raise LabError("Disk must be a standalone qcow2 image with no backing file.")

def validate_snapshot_name(name):
    if not SNAPSHOT.fullmatch(name):
        raise LabError("Snapshot name must start with a letter/digit and contain only letters, digits, dot, underscore or hyphen (maximum 64 characters).")
    return name

def require_destroy_confirmation(confirmation, delete_disk):
    if confirmation != DOMAIN or not delete_disk:
        raise LabError(f"Permanent deletion requires --confirm-domain {DOMAIN} and --delete-disk.")

def domain_exists():
    return virsh("dominfo", DOMAIN, check=False).returncode == 0

def domain_xml():
    if not domain_exists():
        raise LabError(f"VM {DOMAIN} does not exist; create it first.")
    return virsh("dumpxml", DOMAIN).stdout

def live_domain():
    path = validate_domain_xml(domain_xml())
    if not path.is_file():
        raise LabError(f"Expected VM disk is missing: {path}")
    validate_qcow2_info(run(("qemu-img", "info", "--output=json", str(path))).stdout)
    return path

def state():
    return virsh("domstate", DOMAIN).stdout.strip().lower()

def require_off():
    if state() not in ("shut off", "shutoff"):
        raise LabError("The VM must be shut off. Request shutdown and verify with status first.")

def snapshots():
    result = virsh("snapshot-list", DOMAIN, "--name", check=False)
    return {x.strip() for x in result.stdout.splitlines() if x.strip()} if result.returncode == 0 else set()

def ensure_network():
    info = virsh("net-info", NETWORK, check=False)
    if info.returncode:
        if not NETWORK_XML.is_file():
            raise LabError(f"Network definition is missing: {NETWORK_XML}")
        validate_network_xml(NETWORK_XML.read_text(encoding="utf-8"))
        virsh("net-define", str(NETWORK_XML))
    validate_network_xml(virsh("net-dumpxml", NETWORK).stdout)
    info = virsh("net-info", NETWORK).stdout
    if not re.search(r"^Active:\s+yes\s*$", info, re.M):
        virsh("net-start", NETWORK)
    virsh("net-autostart", NETWORK)

def preflight(_):
    missing = [x for x in TOOLS if shutil.which(x) is None]
    for tool in TOOLS:
        print(("[MISSING] " if tool in missing else "[FOUND]   ") + tool)
    if missing:
        print("[UNSUPPORTED] Install real KVM/libvirt tooling; no VM simulation is available.")
        return 2
    connection = virsh("uri", check=False)
    if connection.returncode:
        print("[UNAVAILABLE] Cannot connect to qemu:///system; check libvirt service and permissions.")
        return 2
    if not Path("/dev/kvm").exists():
        print("[UNSUPPORTED] /dev/kvm is absent; hardware virtualisation is unavailable.")
        return 2
    existing = virsh("net-info", NETWORK, check=False)
    if existing.returncode:
        validate_network_xml(NETWORK_XML.read_text(encoding="utf-8"))
        print("[READY] Isolated network will be defined by create.")
    else:
        validate_network_xml(virsh("net-dumpxml", NETWORK).stdout)
        print("[SAFE] CyberQuest network explicitly uses forward mode none.")
    if domain_exists():
        live_domain()
        print(f"[FOUND] {DOMAIN} exists and its disk/NIC topology passes validation.")
    else:
        print(f"[READY] {DOMAIN} has not been created.")
    print(f"[CONNECTED] {connection.stdout.strip()}")
    return 0

def create(args):
    missing = [x for x in TOOLS if shutil.which(x) is None]
    if missing:
        raise LabError("Missing required tools: " + ", ".join(missing) + "; run preflight.")
    iso = Path(args.iso).expanduser().resolve()
    if not iso.is_file() or iso.suffix.lower() != ".iso":
        raise LabError("Provide an existing Linux installation .iso file.")
    if domain_exists() or DISK.exists() or DISK.is_symlink():
        raise LabError("Refusing to overwrite an existing CyberQuest VM or disk.")
    if not IMAGE_DIR.is_dir():
        raise LabError(f"libvirt image directory does not exist: {IMAGE_DIR}")
    ensure_network()
    run(("virt-install", "--connect", URI, "--name", DOMAIN,
         "--memory", str(args.memory_mib), "--vcpus", str(args.vcpus),
         "--machine", "q35", "--os-variant", "generic",
         "--disk", f"path={DISK},format=qcow2,size={args.disk_gib}",
         "--cdrom", str(iso), "--network", f"network={NETWORK},model=virtio",
         "--graphics", "spice,listen=127.0.0.1", "--noautoconsole"))
    if not domain_exists():
        raise LabError("virt-install finished but libvirt did not report the guest; inspect output and inventory. No automatic cleanup was attempted.")
    live_domain()
    print(f"[CREATED] {DOMAIN} uses one isolated NIC and its dedicated qcow2 disk. Finish OS installation in virt-manager.")
    return 0

def status(_):
    if not domain_exists():
        print(f"[NOT CREATED] {DOMAIN}")
        return 0
    disk = live_domain()
    print(f"VM: {DOMAIN}\nState: {state()}\nDisk: {disk}\nNetwork attachments:\n{virsh('domiflist', DOMAIN).stdout.rstrip()}")
    print("Snapshots: " + (", ".join(sorted(snapshots())) or "none"))
    return 0

def start(_):
    live_domain()
    if state() != "running":
        virsh("start", DOMAIN)
        print(f"[START REQUESTED] {DOMAIN}; confirm with status.")
    else:
        print(f"[ALREADY RUNNING] {DOMAIN}")
    return 0

def shutdown(_):
    live_domain()
    if state() not in ("shut off", "shutoff"):
        virsh("shutdown", DOMAIN)
        print(f"[SHUTDOWN REQUESTED] {DOMAIN}; re-run status until it reports shut off.")
    else:
        print(f"[ALREADY SHUT OFF] {DOMAIN}")
    return 0

def snapshot(args):
    name = validate_snapshot_name(args.name)
    live_domain()
    require_off()
    if name in snapshots():
        raise LabError(f"Snapshot already exists: {name}")
    virsh("snapshot-create-as", DOMAIN, name, f"CyberQuest snapshot: {name}", "--atomic")
    if name not in snapshots():
        raise LabError("Snapshot was not listed after creation; inspect VM storage before proceeding.")
    print(f"[SNAPSHOT CREATED] {DOMAIN}:{name}")
    return 0

def restore(args):
    name = validate_snapshot_name(args.name)
    live_domain()
    require_off()
    if name not in snapshots():
        raise LabError(f"Snapshot does not exist: {name}")
    virsh("snapshot-revert", DOMAIN, name)
    require_off()
    live_domain()
    print(f"[RESTORED] {DOMAIN} reverted to {name} and remains shut off.")
    return 0

def destroy(args):
    require_destroy_confirmation(args.confirm_domain, args.delete_disk)
    disk = live_domain()
    require_off()
    virsh("undefine", DOMAIN, "--snapshots-metadata")
    try:
        disk.unlink()
    except OSError as exc:
        raise LabError(f"VM definition removed but disk remains at {disk}: {exc}") from exc
    print(f"[DESTROYED] Removed {DOMAIN} and {disk}; shared {NETWORK} was left intact.")
    return 0

def parser():
    p = argparse.ArgumentParser(description="Manage only the isolated CyberQuest cq-linux-target VM; no browser shell is exposed.")
    sub = p.add_subparsers(dest="action", required=True)
    for name, fn, help_text in (
        ("preflight", preflight, "check KVM/libvirt and isolation prerequisites"),
        ("status", status, "show validated VM state, disk, NIC and snapshots"),
        ("start", start, "start the validated guest"),
        ("shutdown", shutdown, "request graceful guest shutdown"),
    ):
        sub.add_parser(name, help=help_text).set_defaults(func=fn)
    c = sub.add_parser("create", help="create the fixed isolated Linux guest")
    c.add_argument("--iso", required=True)
    c.add_argument("--memory-mib", type=int, default=3072)
    c.add_argument("--vcpus", type=int, default=2)
    c.add_argument("--disk-gib", type=int, default=20)
    c.set_defaults(func=create)
    for name, fn in (("snapshot", snapshot), ("restore", restore)):
        s = sub.add_parser(name)
        s.add_argument("--name", required=True)
        s.set_defaults(func=fn)
    d = sub.add_parser("destroy", help="permanently remove this guest and its dedicated disk")
    d.add_argument("--confirm-domain", default=None)
    d.add_argument("--delete-disk", action="store_true")
    d.set_defaults(func=destroy)
    return p

def main(argv=None):
    p = parser()
    args = p.parse_args(argv)
    if args.action == "create" and not (2048 <= args.memory_mib <= 32768 and 1 <= args.vcpus <= 16 and 16 <= args.disk_gib <= 250):
        p.error("create limits: memory 2048-32768 MiB, vCPUs 1-16, disk 16-250 GiB")
    try:
        return args.func(args)
    except LabError as exc:
        print(f"[REFUSED] {exc}", file=sys.stderr)
        return 2

if __name__ == "__main__":
    raise SystemExit(main())
