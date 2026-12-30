#!/usr/bin/env python3
"""Guarded lifecycle manager for CyberQuest's isolated Windows/AD VMs."""
from __future__ import annotations

import argparse
import ipaddress
import json
import re
import shutil
import subprocess
import sys
import xml.etree.ElementTree as ET
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
NETWORK_XML = ROOT / "labs/linux-target/cyberquest-isolated.xml"
NETWORK = "cyberquest-isolated"
NETWORK_ADDRESS = "192.168.77.1"
URI = "qemu:///system"
IMAGE_DIR = Path("/var/lib/libvirt/images")
DOMAINS = ("cq-ad-dc", "cq-ad-client", "cq-ad-svc")
START_ORDER = ("cq-ad-dc", "cq-ad-svc", "cq-ad-client")
SHUTDOWN_ORDER = ("cq-ad-client", "cq-ad-svc", "cq-ad-dc")
TOOLS = ("virsh", "qemu-img")
SNAPSHOT_NAME = re.compile(r"^[A-Za-z0-9][A-Za-z0-9_.-]{0,63}$")


class LabError(RuntimeError):
    """A safety or prerequisite check refused a VM operation."""


def run(argv, check=True):
    try:
        result = subprocess.run(list(argv), text=True, capture_output=True, check=False)
    except FileNotFoundError as exc:
        raise LabError(f"Required command not found: {argv[0]}") from exc
    if check and result.returncode:
        detail = (result.stderr or result.stdout or "no diagnostic output").strip()
        raise LabError(f"Command failed ({result.returncode}): {' '.join(argv)}\n{detail}")
    return result


def virsh(*args, check=True):
    return run(("virsh", "--connect", URI, *args), check)


def validate_network_xml(text):
    try:
        root = ET.fromstring(text)
    except ET.ParseError as exc:
        raise LabError(f"Invalid libvirt network XML: {exc}") from exc
    forward = root.find("forward")
    ip = root.find("ip")
    if root.findtext("name") != NETWORK:
        raise LabError(f"Only the {NETWORK} network is permitted.")
    if forward is None or forward.get("mode") != "none" or forward.findall("interface"):
        raise LabError("The Windows/AD lab network must explicitly use forward mode none and no physical interface.")
    if ip is None or ip.get("address") != NETWORK_ADDRESS:
        raise LabError("The Windows/AD lab network must use 192.168.77.1/24.")
    prefix = ip.get("prefix")
    if prefix is None and ip.get("netmask"):
        try:
            prefix = str(ipaddress.IPv4Network(f"0.0.0.0/{ip.get('netmask')}").prefixlen)
        except ipaddress.NetmaskValueError as exc:
            raise LabError("The Windows/AD lab network has an invalid IPv4 netmask.") from exc
    if prefix != "24":
        raise LabError("The Windows/AD lab network must use a /24 subnet.")
    return True


def validate_domain_xml(text, expected_domain, image_dir=IMAGE_DIR, expected_network=NETWORK):
    if expected_domain not in DOMAINS:
        raise LabError(f"Unsupported CyberQuest Windows domain: {expected_domain}")
    try:
        root = ET.fromstring(text)
    except ET.ParseError as exc:
        raise LabError(f"Invalid libvirt domain XML: {exc}") from exc
    devices = root.find("devices")
    if root.findtext("name") != expected_domain or devices is None:
        raise LabError(f"Expected domain {expected_domain} with a devices section.")

    nics = devices.findall("interface")
    if len(nics) != 1 or nics[0].get("type") != "network":
        raise LabError("Each Windows guest must have exactly one libvirt network NIC.")
    nic_source = nics[0].find("source")
    if nic_source is None or nic_source.get("network") != expected_network:
        raise LabError(f"The only guest NIC must attach to {expected_network}.")

    graphics = devices.findall("graphics")
    if len(graphics) != 1:
        raise LabError("Each Windows guest must have exactly one graphical console.")
    listen = graphics[0].get("listen")
    listen_node = graphics[0].find("listen")
    if listen_node is not None:
        listen = listen_node.get("address", listen)
    if listen not in ("127.0.0.1", "::1"):
        raise LabError("The Windows VM graphical console must listen on loopback only.")

    disks = [d for d in devices.findall("disk") if d.get("device", "disk") == "disk"]
    if len(disks) != 1:
        raise LabError("Each Windows guest must have exactly one hard disk.")
    disk = disks[0]
    driver = disk.find("driver")
    source = disk.find("source")
    if disk.get("type") != "file" or driver is None or driver.get("type") != "qcow2":
        raise LabError("The Windows guest hard disk must be a file-backed qcow2 image.")
    if source is None or not source.get("file"):
        raise LabError("The Windows guest hard disk must have an explicit file path.")
    raw_path = Path(source.get("file"))
    if raw_path.is_symlink():
        raise LabError("Refusing a symlinked Windows guest disk.")
    disk_path = raw_path.resolve()
    expected_path = (Path(image_dir) / f"{expected_domain}.qcow2").resolve()
    if disk_path != expected_path:
        raise LabError(f"Guest disk must be the dedicated path {expected_path}; found {disk_path}.")

    os_node = root.find("os")
    nvram = os_node.find("nvram") if os_node is not None else None
    loader = os_node.find("loader") if os_node is not None else None
    if nvram is None or not nvram.text or loader is None:
        raise LabError("The Windows guests must retain their UEFI loader and managed NVRAM definition.")
    has_tpm = devices.find("tpm") is not None
    if expected_domain == "cq-ad-client" and not has_tpm:
        raise LabError("The Windows 11 client is expected to have its TPM 2.0 device.")
    return {"disk_path": disk_path, "has_tpm": has_tpm, "has_nvram": True}


def validate_qcow2_info(text):
    try:
        info = json.loads(text)
    except json.JSONDecodeError as exc:
        raise LabError(f"Invalid qemu-img JSON: {exc}") from exc
    if info.get("format") != "qcow2" or info.get("backing-filename"):
        raise LabError("The Windows VM disk must be a standalone qcow2 image without a backing chain.")
    return info


def validate_snapshot_name(name):
    if not SNAPSHOT_NAME.fullmatch(name):
        raise LabError("Snapshot names must start with a letter/digit and contain only letters, digits, dot, underscore or hyphen (maximum 64 characters).")
    return name


def validate_domain_name(name):
    if name not in DOMAINS:
        raise LabError(f"Domain must be one of: {', '.join(DOMAINS)}.")
    return name


def require_destroy_confirmation(domain, confirmation, delete_disk):
    validate_domain_name(domain)
    if confirmation != domain or not delete_disk:
        raise LabError(f"Permanent deletion requires --confirm-domain {domain} and --delete-disk.")


def domain_exists(domain):
    validate_domain_name(domain)
    return virsh("dominfo", domain, check=False).returncode == 0


def domain_xml(domain):
    validate_domain_name(domain)
    if not domain_exists(domain):
        raise LabError(f"VM {domain} does not exist.")
    return virsh("dumpxml", domain).stdout


def live_domain(domain):
    details = validate_domain_xml(domain_xml(domain), domain)
    if not details["disk_path"].is_file():
        raise LabError(f"Expected Windows VM disk is missing: {details['disk_path']}")
    info = run(("qemu-img", "info", "--output=json", str(details["disk_path"]))).stdout
    validate_qcow2_info(info)
    return details


def domain_state(domain):
    return virsh("domstate", validate_domain_name(domain)).stdout.strip().lower()


def require_shutdown(domain):
    if domain_state(domain) not in ("shut off", "shutoff"):
        raise LabError(f"{domain} must be shut off before snapshot, restore or destroy. Run shutdown and verify status.")


def snapshot_names(domain):
    result = virsh("snapshot-list", validate_domain_name(domain), "--name", check=False)
    if result.returncode:
        return set()
    return {line.strip() for line in result.stdout.splitlines() if line.strip()}


def require_private_network(active=False):
    result = virsh("net-info", NETWORK, check=False)
    if result.returncode:
        if not NETWORK_XML.is_file():
            raise LabError(f"The private network definition is missing: {NETWORK_XML}")
        validate_network_xml(NETWORK_XML.read_text(encoding="utf-8"))
        raise LabError(f"{NETWORK} is not defined. Run: sudo bash labs/windows-ad/create-vms.sh network")
    validate_network_xml(virsh("net-dumpxml", NETWORK).stdout)
    info = virsh("net-info", NETWORK).stdout
    is_active = re.search(r"^Active:\s+yes\s*$", info, re.M) is not None
    if active and not is_active:
        raise LabError(f"{NETWORK} is inactive. Start it with the documented create-vms.sh network command.")
    return is_active


def resolve_targets(selection, *, require_all=False):
    if selection == "all":
        found = [name for name in DOMAINS if domain_exists(name)]
        if require_all and len(found) != len(DOMAINS):
            missing = [name for name in DOMAINS if name not in found]
            raise LabError(f"Both Windows VMs must exist for this operation. Missing: {', '.join(missing)}.")
        if not found:
            raise LabError("Neither CyberQuest Windows VM has been created.")
        return found
    name = validate_domain_name(selection)
    if not domain_exists(name):
        raise LabError(f"{name} has not been created. Use create-vms.sh with licensed/evaluation Windows media first.")
    return [name]


def preflight(_):
    missing = [tool for tool in TOOLS if shutil.which(tool) is None]
    for tool in TOOLS:
        print(("[MISSING] " if tool in missing else "[FOUND]   ") + tool)
    if missing:
        print("[UNSUPPORTED] Install the real libvirt/QEMU tools. CyberQuest does not simulate Windows VMs.")
        return 2
    if not Path("/dev/kvm").exists():
        print("[UNSUPPORTED] /dev/kvm is absent; hardware virtualisation is unavailable.")
        return 2
    connection = virsh("uri", check=False)
    if connection.returncode:
        print("[UNAVAILABLE] Cannot connect to qemu:///system; check libvirt service and local permissions.")
        return 2
    try:
        network_active = require_private_network()
    except LabError as exc:
        print(f"[NETWORK NOT READY] {exc}")
        return 2
    print(f"[SAFE] {NETWORK} is explicitly configured without forwarding; active={network_active}.")
    print("[INFO] Windows ISOs and activation are supplied by the learner; no images or keys are downloaded.")
    print(f"[FOUND] swtpm: {shutil.which('swtpm') or 'not found (required before creating cq-ad-client)'}")
    for name in DOMAINS:
        if domain_exists(name):
            live_domain(name)
            print(f"[VALID] {name}: {domain_state(name)}; disk, UEFI, NIC and console checks passed.")
        else:
            print(f"[NOT CREATED] {name}")
    print(f"[CONNECTED] {connection.stdout.strip()}")
    return 0


def status(_):
    existing = [name for name in DOMAINS if domain_exists(name)]
    if not existing:
        print("No CyberQuest Windows/AD VMs have been created.")
        return 0
    require_private_network()
    for name in existing:
        details = live_domain(name)
        print(f"VM: {name}\nState: {domain_state(name)}\nDisk: {details['disk_path']}\nTPM device: {'yes' if details['has_tpm'] else 'no'}")
        print(virsh("domiflist", name).stdout.rstrip())
        print("Snapshots: " + (", ".join(sorted(snapshot_names(name))) or "none"))
    return 0


def start(args):
    targets = resolve_targets(args.domain)
    require_private_network(active=True)
    order = [name for name in START_ORDER if name in targets]
    for name in order:
        live_domain(name)
        if domain_state(name) == "running":
            print(f"[ALREADY RUNNING] {name}")
        else:
            virsh("start", name)
            print(f"[START REQUESTED] {name}; check its console and service readiness before starting dependent guests.")
    return 0


def shutdown(args):
    targets = resolve_targets(args.domain)
    order = [name for name in SHUTDOWN_ORDER if name in targets]
    for name in order:
        live_domain(name)
        if domain_state(name) in ("shut off", "shutoff"):
            print(f"[ALREADY SHUT OFF] {name}")
        else:
            virsh("shutdown", name)
            print(f"[SHUTDOWN REQUESTED] {name}; verify status before snapshot/restore.")
    return 0


def snapshot(args):
    targets = resolve_targets(args.domain, require_all=args.domain == "all")
    name = validate_snapshot_name(args.name)
    require_private_network()
    for domain in targets:
        live_domain(domain)
        require_shutdown(domain)
        if name in snapshot_names(domain):
            raise LabError(f"Snapshot {name} already exists on {domain}; no snapshots were created.")
    created = []
    for domain in targets:
        virsh("snapshot-create-as", domain, name, f"CyberQuest offline snapshot: {name}", "--atomic")
        if name not in snapshot_names(domain):
            raise LabError(f"Snapshot verification failed for {domain}. Created snapshots so far: {', '.join(created) or 'none'}.")
        created.append(domain)
        print(f"[SNAPSHOT CREATED] {domain}:{name}")
    return 0


def restore(args):
    targets = resolve_targets(args.domain, require_all=args.domain == "all")
    name = validate_snapshot_name(args.name)
    for domain in targets:
        live_domain(domain)
        require_shutdown(domain)
        if name not in snapshot_names(domain):
            raise LabError(f"Snapshot {name} is missing from {domain}; no VM was restored.")
    for domain in targets:
        virsh("snapshot-revert", domain, name)
        require_shutdown(domain)
        live_domain(domain)
        print(f"[RESTORED] {domain} reverted to {name} and remains shut off.")
    return 0


def other_domains_using_disk(target, disk_path):
    names = [line.strip() for line in virsh("list", "--all", "--name").stdout.splitlines() if line.strip()]
    references = []
    for name in names:
        if name == target:
            continue
        result = virsh("dumpxml", name, check=False)
        if result.returncode:
            raise LabError(f"Cannot inspect domain {name}; refusing to delete a disk whose sharing status is unknown.")
        try:
            root = ET.fromstring(result.stdout)
        except ET.ParseError as exc:
            raise LabError(f"Cannot parse domain {name} while checking shared disk references: {exc}") from exc
        for source in root.findall("./devices/disk/source"):
            candidate = source.get("file")
            if candidate and Path(candidate).resolve() == disk_path:
                references.append(name)
    return references


def destroy(args):
    domain = validate_domain_name(args.domain)
    require_destroy_confirmation(domain, args.confirm_domain, args.delete_disk)
    details = live_domain(domain)
    require_shutdown(domain)
    references = other_domains_using_disk(domain, details["disk_path"])
    if references:
        raise LabError(f"Disk is also referenced by another VM ({', '.join(references)}); refusing deletion.")
    undefine_args = ["undefine", domain, "--managed-save", "--snapshots-metadata"]
    if details["has_nvram"]:
        undefine_args.append("--nvram")
    if details["has_tpm"]:
        undefine_args.append("--tpm")
    virsh(*undefine_args)
    if domain_exists(domain):
        raise LabError(f"libvirt still reports {domain} after undefine; disk was not deleted.")
    try:
        details["disk_path"].unlink()
    except OSError as exc:
        raise LabError(f"{domain} was undefined, but the dedicated disk remains at {details['disk_path']}: {exc}") from exc
    print(f"[DESTROYED] Removed only {domain}, its managed NVRAM/TPM state and its dedicated disk. Shared {NETWORK} remains.")
    return 0


def parser():
    root = argparse.ArgumentParser(description="Manage only the named CyberQuest Windows/AD guests on the isolated network.")
    sub = root.add_subparsers(dest="action", required=True)
    for name, fn, help_text in (
        ("preflight", preflight, "check KVM, libvirt, private network and existing guest topology"),
        ("status", status, "show each existing VM, disk, TPM, NIC and snapshot"),
    ):
        sub.add_parser(name, help=help_text).set_defaults(func=fn)
    for name, fn, help_text in (
        ("start", start, "start one VM or both (DC first)"),
        ("shutdown", shutdown, "request graceful shutdown (client first when using all)"),
    ):
        s = sub.add_parser(name, help=help_text)
        s.add_argument("--domain", choices=(*DOMAINS, "all"), default="all")
        s.set_defaults(func=fn)
    for name, fn in (("snapshot", snapshot), ("restore", restore)):
        s = sub.add_parser(name)
        s.add_argument("--domain", choices=(*DOMAINS, "all"), default="all")
        s.add_argument("--name", required=True)
        s.set_defaults(func=fn)
    d = sub.add_parser("destroy", help="permanently remove one named VM and its dedicated disk")
    d.add_argument("--domain", choices=DOMAINS, required=True)
    d.add_argument("--confirm-domain", required=True)
    d.add_argument("--delete-disk", action="store_true")
    d.set_defaults(func=destroy)
    return root


def main(argv=None):
    root = parser()
    args = root.parse_args(argv)
    try:
        return args.func(args)
    except LabError as exc:
        print(f"[REFUSED] {exc}", file=sys.stderr)
        return 2


if __name__ == "__main__":
    raise SystemExit(main())
