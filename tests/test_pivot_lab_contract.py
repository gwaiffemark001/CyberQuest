"""Static contract tests for the CyberQuest segmented pivot lab."""
from pathlib import Path
import unittest

ROOT = Path(__file__).resolve().parents[1]
LAB = ROOT / "labs" / "pivoting"
MODULE = ROOT / "curriculum" / "pentest" / "internal-networks-pivoting.md"


class PivotLabContractTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.module = MODULE.read_text(encoding="utf-8")
        cls.network = (LAB / "cyberquest-pivot-backend.xml").read_text(encoding="utf-8")
        cls.prepare = (LAB / "prepare-network.sh").read_text(encoding="utf-8")
        cls.attach = (LAB / "attach-pivot-interface.sh").read_text(encoding="utf-8")
        cls.guard = (LAB / "host-guard.sh").read_text(encoding="utf-8")

    def test_backend_network_is_private_and_not_forwarded(self):
        self.assertIn("cyberquest-pivot-backend", self.network)
        self.assertIn('forward mode="none"', self.network)
        self.assertIn("198.18.77.1", self.network)
        self.assertNotIn("nat", self.network.lower())

    def test_helpers_are_scoped_to_named_vm_and_backend_subnet(self):
        self.assertIn('VM="cq-linux-target"', self.attach)
        self.assertIn('BACKEND="cyberquest-pivot-backend"', self.attach)
        self.assertIn("198.18.77.0/24", self.guard)
        self.assertIn("OUTPUT", self.guard)
        self.assertNotIn("FORWARD", self.guard)

    def test_lesson_does_not_enable_kernel_forwarding(self):
        self.assertIn("net.ipv4.ip_forward", self.module)
        self.assertNotIn("sysctl -w net.ipv4.ip_forward=1", self.module)
        self.assertIn("SSH local forwarding", self.module)
        self.assertIn("dynamic SOCKS forwarding", self.module)

    def test_lesson_contains_three_lessons_and_cleanup(self):
        for value in (
            "## Lesson 1",
            "## Lesson 2",
            "## Lesson 3",
            "ssh -i ~/.ssh/cyberquest-pivot -N -o ExitOnForwardFailure=yes -L",
            "ssh -i ~/.ssh/cyberquest-pivot -N -o ExitOnForwardFailure=yes -D",
            "host-guard.sh unblock",
            "attach-pivot-interface.sh detach",
            "Independent task",
        ):
            self.assertIn(value, self.module)


if __name__ == "__main__":
    unittest.main()
