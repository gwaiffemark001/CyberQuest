"""Safety and contract tests for the guarded libvirt VM lifecycle manager."""
from pathlib import Path
import sys
import unittest

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "labs" / "linux-target"))
import vmctl  # noqa: E402

NETWORK_NONE = """<network><name>cyberquest-isolated</name><forward mode='none'/><bridge name='virbr77'/></network>"""


def domain_xml(image_dir: Path, *, extra_nic: bool = False, remote_graphics: bool = False) -> str:
    extra = '<interface type="bridge"><source bridge="br0"/></interface>' if extra_nic else ""
    listen = "0.0.0.0" if remote_graphics else "127.0.0.1"
    return f"""<domain type='kvm'>
      <name>cq-linux-target</name>
      <devices>
        <disk type='file' device='disk'><driver name='qemu' type='qcow2'/>
          <source file='{image_dir / 'cq-linux-target.qcow2'}'/><target dev='vda' bus='virtio'/></disk>
        <disk type='file' device='cdrom'><source file='/tmp/linux.iso'/><target dev='sda' bus='sata'/></disk>
        <interface type='network'><source network='cyberquest-isolated'/></interface>
        {extra}
        <graphics type='spice' listen='{listen}' port='5900'/>
      </devices>
    </domain>"""


class VmctlSafetyTests(unittest.TestCase):
    def test_accepts_only_explicit_non_forwarding_network(self):
        vmctl.validate_network_xml(NETWORK_NONE)

    def test_rejects_nat_network(self):
        with self.assertRaises(vmctl.LabError):
            vmctl.validate_network_xml(NETWORK_NONE.replace("mode='none'", "mode='nat'"))

    def test_rejects_network_without_explicit_forward_mode_none(self):
        with self.assertRaises(vmctl.LabError):
            vmctl.validate_network_xml(NETWORK_NONE.replace("<forward mode='none'/>", ""))

    def test_rejects_wrong_network_name(self):
        with self.assertRaises(vmctl.LabError):
            vmctl.validate_network_xml(NETWORK_NONE.replace("cyberquest-isolated", "default"))

    def test_accepts_one_private_nic_one_dedicated_qcow2_and_loopback_console(self):
        image_dir = Path("/var/lib/libvirt/images")
        result = vmctl.validate_domain_xml(domain_xml(image_dir))
        self.assertEqual(result, image_dir / "cq-linux-target.qcow2")

    def test_rejects_multiple_or_non_private_interfaces(self):
        with self.assertRaises(vmctl.LabError):
            vmctl.validate_domain_xml(domain_xml(Path("/var/lib/libvirt/images"), extra_nic=True))

    def test_rejects_remote_graphics_console(self):
        with self.assertRaises(vmctl.LabError):
            vmctl.validate_domain_xml(domain_xml(Path("/var/lib/libvirt/images"), remote_graphics=True))

    def test_rejects_wrong_or_external_disk_path(self):
        with self.assertRaises(vmctl.LabError):
            vmctl.validate_domain_xml(domain_xml(Path("/tmp")))

    def test_rejects_non_qcow2_and_backing_chain(self):
        with self.assertRaises(vmctl.LabError):
            vmctl.validate_qcow2_info('{"format":"raw"}')
        with self.assertRaises(vmctl.LabError):
            vmctl.validate_qcow2_info('{"format":"qcow2","backing-filename":"base.qcow2"}')

    def test_accepts_standalone_qcow2(self):
        vmctl.validate_qcow2_info('{"format":"qcow2","virtual-size":21474836480}')

    def test_snapshot_names_are_restricted(self):
        self.assertEqual(vmctl.validate_snapshot_name("clean-install_01"), "clean-install_01")
        for invalid in ("", "../disk", "has space", "-leading-hyphen", "a" * 65):
            with self.subTest(invalid=invalid), self.assertRaises(vmctl.LabError):
                vmctl.validate_snapshot_name(invalid)

    def test_destroy_requires_both_explicit_guards(self):
        with self.assertRaises(vmctl.LabError):
            vmctl.require_destroy_confirmation(None, False)
        with self.assertRaises(vmctl.LabError):
            vmctl.require_destroy_confirmation("cq-linux-target", False)
        with self.assertRaises(vmctl.LabError):
            vmctl.require_destroy_confirmation("other-vm", True)
        vmctl.require_destroy_confirmation("cq-linux-target", True)


if __name__ == "__main__":
    unittest.main()
