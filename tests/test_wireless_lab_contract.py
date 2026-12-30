"""Static safety and documentation checks for the owned CyberQuest wireless range."""
from pathlib import Path
import unittest

ROOT = Path(__file__).resolve().parents[1]
HOSTAPD = ROOT / "labs" / "wireless" / "configs" / "hostapd-rogue.conf"
DNSMASQ = ROOT / "labs" / "wireless" / "configs" / "dnsmasq-rogue.conf"
GUIDE = ROOT / "curriculum" / "pentest" / "wireless-assessment-evil-twin.md"
README = ROOT / "labs" / "wireless" / "README.md"


def active_config_lines(path):
    return [
        line.strip()
        for line in path.read_text(encoding="utf-8").splitlines()
        if line.strip() and not line.lstrip().startswith("#")
    ]


class WirelessLabContractTests(unittest.TestCase):
    def test_ap_uses_named_training_interface_and_ssid(self):
        lines = active_config_lines(HOSTAPD)
        self.assertIn("interface=wlan2", lines)
        self.assertIn("ssid=CQ-OWNED-LAB", lines)
        self.assertIn("channel=6", lines)
        self.assertFalse(any(line.startswith("bridge=") for line in lines))

    def test_dhcp_and_dns_are_confined_to_the_training_subnet(self):
        lines = active_config_lines(DNSMASQ)
        self.assertTrue(any(line.startswith("dhcp-range=192.168.78.20") for line in lines))
        self.assertIn("no-resolv", lines)
        self.assertFalse(any(line.startswith("server=") for line in lines))
        self.assertFalse(any(line.startswith("dhcp-option=option:router,") and "192.168.78.1" not in line for line in lines))

    def test_field_practical_uses_bounded_single_bssid_capture(self):
        guide = GUIDE.read_text(encoding="utf-8")
        self.assertIn("--bssid LAB_BSSID", guide)
        self.assertIn("--channel LAB_CHANNEL", guide)
        self.assertIn("timeout --signal=INT 60 airodump-ng", guide)
        self.assertIn("set type monitor", guide)
        self.assertIn("set type managed", guide)

    def test_wps_practical_does_not_require_pin_guessing_or_deauthentication(self):
        guide = GUIDE.read_text(encoding="utf-8").lower()
        self.assertIn("do not run pin-guessing", guide)
        self.assertIn("do not force deauthentication", guide)

    def test_lab_index_links_to_owned_adapter_practical(self):
        readme = README.read_text(encoding="utf-8").lower()
        self.assertIn("monitor mode and bssid capture", readme)


if __name__ == "__main__":
    unittest.main()
