"""Safety and contract tests for the guarded Windows/AD VM lifecycle manager."""
import importlib.util
from pathlib import Path
import sys
import tempfile
import unittest
from unittest.mock import patch
from types import SimpleNamespace

ROOT = Path(__file__).resolve().parents[1]
VMCTL_PATH = ROOT / "labs" / "windows-ad" / "vmctl.py"
VMCTL_SPEC = importlib.util.spec_from_file_location("cq_windows_vmctl", VMCTL_PATH)
assert VMCTL_SPEC and VMCTL_SPEC.loader
vmctl = importlib.util.module_from_spec(VMCTL_SPEC)
sys.modules[VMCTL_SPEC.name] = vmctl
VMCTL_SPEC.loader.exec_module(vmctl)


NETWORK_XML = """<network>
  <name>cyberquest-isolated</name>
  <forward mode='none'/>
  <bridge name='virbr77'/>
  <ip address='192.168.77.1' netmask='255.255.255.0'>
    <dhcp><range start='192.168.77.100' end='192.168.77.150'/></dhcp>
  </ip>
</network>"""


def make_domain_xml(image_dir: Path, name="cq-ad-dc", *, extra_nic=False,
                    remote_graphics=False, raw_disk=False, missing_nvram=False,
                    tpm=False, external_disk=False):
    second_nic = '<interface type="bridge"><source bridge="br0"/></interface>' if extra_nic else ""
    listen = "0.0.0.0" if remote_graphics else "127.0.0.1"
    disk = image_dir / ("other.qcow2" if external_disk else f"{name}.qcow2")
    fmt = "raw" if raw_disk else "qcow2"
    nvram = "" if missing_nvram else (
        "<nvram>/var/lib/libvirt/qemu/nvram/" + name + "_VARS.fd</nvram>"
    )
    tpm_xml = (
        "<tpm model='tpm-crb'><backend type='emulator' version='2.0'/></tpm>"
        if tpm else ""
    )
    return f"""<domain type='kvm'>
      <name>{name}</name>
      <os><type arch='x86_64' machine='q35'>hvm</type>
        <loader readonly='yes' type='pflash'>/usr/share/OVMF/OVMF_CODE.fd</loader>
        {nvram}
      </os>
      <devices>
        <disk type='file' device='disk'>
          <driver name='qemu' type='{fmt}'/>
          <source file='{disk}'/><target dev='sda' bus='sata'/>
        </disk>
        <disk type='file' device='cdrom'>
          <source file='/var/lib/libvirt/images/windows.iso'/>
          <target dev='sdb' bus='sata'/>
        </disk>
        <interface type='network'><source network='cyberquest-isolated'/></interface>
        {second_nic}
        <graphics type='spice' listen='{listen}' port='5900'/>
        {tpm_xml}
      </devices>
    </domain>"""


class WindowsVmctlTests(unittest.TestCase):
    def test_accepts_the_repository_private_network_xml(self):
        from_file = (ROOT / "labs/linux-target/cyberquest-isolated.xml").read_text(encoding="utf-8")
        self.assertTrue(vmctl.validate_network_xml(from_file))

    def test_rejects_forwarding_network(self):
        with self.assertRaises(vmctl.LabError):
            vmctl.validate_network_xml(NETWORK_XML.replace("mode='none'", "mode='nat'"))

    def test_rejects_missing_explicit_forward_none(self):
        with self.assertRaises(vmctl.LabError):
            vmctl.validate_network_xml(NETWORK_XML.replace("<forward mode='none'/>", ""))

    def test_rejects_wrong_network_or_subnet(self):
        for value in (
            NETWORK_XML.replace("cyberquest-isolated", "default"),
            NETWORK_XML.replace("192.168.77.1", "192.168.1.1"),
            NETWORK_XML.replace("255.255.255.0", "255.255.0.0"),
        ):
            with self.subTest(value=value), self.assertRaises(vmctl.LabError):
                vmctl.validate_network_xml(value)

    def test_accepts_dc_with_one_isolated_nic_uefi_and_dedicated_qcow2(self):
        with tempfile.TemporaryDirectory() as tmp:
            image_dir = Path(tmp)
            disk = image_dir / "cq-ad-dc.qcow2"
            disk.write_bytes(b"fixture")
            result = vmctl.validate_domain_xml(make_domain_xml(image_dir), "cq-ad-dc", image_dir)
            self.assertEqual(result["disk_path"], disk)
            self.assertFalse(result["has_tpm"])
            self.assertTrue(result["has_nvram"])


    def test_accepts_s4u_service_host_without_tpm(self):
        with tempfile.TemporaryDirectory() as tmp:
            image_dir = Path(tmp)
            (image_dir / "cq-ad-svc.qcow2").write_bytes(b"fixture")
            result = vmctl.validate_domain_xml(
                make_domain_xml(image_dir, name="cq-ad-svc"),
                "cq-ad-svc", image_dir
            )
            self.assertFalse(result["has_tpm"])
            self.assertTrue(result["has_nvram"])
            self.assertEqual(result["disk_path"], image_dir / "cq-ad-svc.qcow2")

    def test_vm_manager_knows_service_host_start_and_shutdown_order(self):
        self.assertIn("cq-ad-svc", vmctl.DOMAINS)
        self.assertLess(vmctl.START_ORDER.index("cq-ad-dc"), vmctl.START_ORDER.index("cq-ad-svc"))
        self.assertLess(vmctl.SHUTDOWN_ORDER.index("cq-ad-svc"), vmctl.SHUTDOWN_ORDER.index("cq-ad-dc"))

    def test_accepts_windows_client_only_with_tpm_2_device_present(self):
        with tempfile.TemporaryDirectory() as tmp:
            image_dir = Path(tmp)
            (image_dir / "cq-ad-client.qcow2").write_bytes(b"fixture")
            result = vmctl.validate_domain_xml(
                make_domain_xml(image_dir, name="cq-ad-client", tpm=True),
                "cq-ad-client", image_dir
            )
            self.assertTrue(result["has_tpm"])

    def test_rejects_windows_client_without_tpm(self):
        with tempfile.TemporaryDirectory() as tmp:
            image_dir = Path(tmp)
            (image_dir / "cq-ad-client.qcow2").write_bytes(b"fixture")
            with self.assertRaises(vmctl.LabError):
                vmctl.validate_domain_xml(
                    make_domain_xml(image_dir, name="cq-ad-client"),
                    "cq-ad-client", image_dir
                )

    def test_rejects_unapproved_domain_name(self):
        with self.assertRaises(vmctl.LabError):
            vmctl.validate_domain_name("production-dc")

    def test_rejects_extra_or_bridged_nic(self):
        with tempfile.TemporaryDirectory() as tmp:
            image_dir = Path(tmp)
            (image_dir / "cq-ad-dc.qcow2").write_bytes(b"fixture")
            xml = make_domain_xml(image_dir, extra_nic=True)
            with self.assertRaises(vmctl.LabError):
                vmctl.validate_domain_xml(xml, "cq-ad-dc", image_dir)

    def test_rejects_remote_console(self):
        with tempfile.TemporaryDirectory() as tmp:
            image_dir = Path(tmp)
            (image_dir / "cq-ad-dc.qcow2").write_bytes(b"fixture")
            xml = make_domain_xml(image_dir, remote_graphics=True)
            with self.assertRaises(vmctl.LabError):
                vmctl.validate_domain_xml(xml, "cq-ad-dc", image_dir)

    def test_rejects_raw_or_external_disk(self):
        with tempfile.TemporaryDirectory() as tmp:
            image_dir = Path(tmp)
            (image_dir / "cq-ad-dc.qcow2").write_bytes(b"fixture")
            for xml in (
                make_domain_xml(image_dir, raw_disk=True),
                make_domain_xml(image_dir, external_disk=True),
            ):
                with self.subTest(xml=xml), self.assertRaises(vmctl.LabError):
                    vmctl.validate_domain_xml(xml, "cq-ad-dc", image_dir)

    def test_rejects_missing_uefi_nvram_definition(self):
        with tempfile.TemporaryDirectory() as tmp:
            image_dir = Path(tmp)
            (image_dir / "cq-ad-dc.qcow2").write_bytes(b"fixture")
            with self.assertRaises(vmctl.LabError):
                vmctl.validate_domain_xml(
                    make_domain_xml(image_dir, missing_nvram=True), "cq-ad-dc", image_dir
                )

    def test_rejects_symlinked_disk(self):
        with tempfile.TemporaryDirectory() as tmp:
            image_dir = Path(tmp)
            actual = image_dir / "actual.qcow2"
            actual.write_bytes(b"fixture")
            linked = image_dir / "cq-ad-dc.qcow2"
            linked.symlink_to(actual)
            with self.assertRaises(vmctl.LabError):
                vmctl.validate_domain_xml(
                    make_domain_xml(image_dir), "cq-ad-dc", image_dir
                )

    def test_rejects_qcow2_backing_chain_or_wrong_format(self):
        with self.assertRaises(vmctl.LabError):
            vmctl.validate_qcow2_info('{"format":"raw"}')
        with self.assertRaises(vmctl.LabError):
            vmctl.validate_qcow2_info('{"format":"qcow2","backing-filename":"base.qcow2"}')
        self.assertEqual(
            vmctl.validate_qcow2_info('{"format":"qcow2","virtual-size":85899345920}')["format"],
            "qcow2"
        )

    def test_snapshot_name_is_restricted(self):
        self.assertEqual(vmctl.validate_snapshot_name("pre-AD-change_01"), "pre-AD-change_01")
        for invalid in ("", "../dc", "two words", "-bad", "x" * 65):
            with self.subTest(invalid=invalid), self.assertRaises(vmctl.LabError):
                vmctl.validate_snapshot_name(invalid)

    def test_destroy_requires_exact_domain_and_both_confirmations(self):
        for args in (
            ("cq-ad-dc", None, False),
            ("cq-ad-dc", "cq-ad-dc", False),
            ("cq-ad-dc", "cq-ad-client", True),
            ("production-dc", "production-dc", True),
        ):
            with self.subTest(args=args), self.assertRaises(vmctl.LabError):
                vmctl.require_destroy_confirmation(*args)
        vmctl.require_destroy_confirmation("cq-ad-dc", "cq-ad-dc", True)

    def test_refuses_deleting_disk_referenced_by_another_domain(self):
        listing = SimpleNamespace(returncode=0, stdout="cq-ad-dc\nother-lab\n")
        shared_xml = f"""<domain><name>other-lab</name><devices>
          <disk device='disk'><source file='/var/lib/libvirt/images/cq-ad-dc.qcow2'/></disk>
        </devices></domain>"""
        with patch.object(vmctl, "virsh", side_effect=lambda *args, **kwargs:
                          listing if args[:3] == ("list", "--all", "--name")
                          else SimpleNamespace(returncode=0, stdout=shared_xml)):
            refs = vmctl.other_domains_using_disk(
                "cq-ad-dc", Path("/var/lib/libvirt/images/cq-ad-dc.qcow2")
            )
        self.assertEqual(refs, ["other-lab"])

    def test_refuses_disk_delete_when_other_domain_cannot_be_inspected(self):
        listing = SimpleNamespace(returncode=0, stdout="cq-ad-dc\nother-lab\n")
        failed = SimpleNamespace(returncode=1, stdout="", stderr="permission denied")
        with patch.object(vmctl, "virsh", side_effect=lambda *args, **kwargs:
                          listing if args[:3] == ("list", "--all", "--name") else failed):
            with self.assertRaises(vmctl.LabError):
                vmctl.other_domains_using_disk(
                    "cq-ad-dc", Path("/var/lib/libvirt/images/cq-ad-dc.qcow2")
                )


if __name__ == "__main__":
    unittest.main()
