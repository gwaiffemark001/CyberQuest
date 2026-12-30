"""Tests for the explicitly bounded owned-AP deauthentication resilience lab."""
import csv
import subprocess
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

from labs.wireless import deauth_lab_test as lab

BSSID = "02:11:22:33:44:55"
CLIENT = "02:aa:bb:cc:dd:ee"


def capture_csv(path: Path):
    with path.open("w", newline="") as stream:
        writer = csv.writer(stream)
        writer.writerow(["BSSID", "First time seen", "Last time seen", "channel", "Speed", "Privacy", "Cipher", "Auth", "Power", "# beacons", "# IV", "LAN IP", "ID-length", "ESSID", "Key"])
        writer.writerow([BSSID, "a", "b", "6", "54", "WPA2", "CCMP", "PSK", "-40", "10", "0", "0.0.0.0", "13", "CQ-OWNED-LAB", ""])
        writer.writerow([])
        writer.writerow(["Station MAC", "First time seen", "Last time seen", "Power", "# packets", "BSSID", "Probed ESSIDs"])
        writer.writerow([CLIENT, "a", "b", "-42", "10", BSSID, ""])


class WirelessDeauthLabTests(unittest.TestCase):
    def test_mac_and_frame_count_validation_rejects_broadcast_and_large_bursts(self):
        self.assertEqual(lab.validate_mac(BSSID, "BSSID"), BSSID)
        with self.assertRaises(lab.WirelessLabError):
            lab.validate_mac("ff:ff:ff:ff:ff:ff", "client")
        with self.assertRaises(lab.WirelessLabError):
            lab.validate_mac("01:00:5e:00:00:01", "client")
        with self.assertRaises(lab.WirelessLabError):
            lab.validate_frame_count(6)
        self.assertEqual(lab.validate_frame_count(3), 3)

    def test_capture_must_match_exact_bssid_client_ssid_and_channel(self):
        with tempfile.TemporaryDirectory() as temporary:
            path = Path(temporary) / "capture.csv"
            capture_csv(path)
            self.assertTrue(lab.parse_capture_csv(path, BSSID, CLIENT, "CQ-OWNED-LAB", 6)["client_association_verified"])
            with self.assertRaises(lab.WirelessLabError):
                lab.parse_capture_csv(path, BSSID, "02:aa:bb:cc:dd:ff", "CQ-OWNED-LAB", 6)
            with self.assertRaises(lab.WirelessLabError):
                lab.parse_capture_csv(path, BSSID, CLIENT, "OTHER-SSID", 6)

    def test_verification_only_does_not_transmit_deauth_frames(self):
        def fake_runner(command, **kwargs):
            if command[:3] == ["iw", "dev", "wlan2mon"]:
                return subprocess.CompletedProcess(command, 0, stdout="Interface wlan2mon\n\ttype monitor\n", stderr="")
            prefix = Path(command[command.index("--write") + 1])
            capture_csv(Path(str(prefix) + "-01.csv"))
            return subprocess.CompletedProcess(command, 124, stdout="", stderr="")
        with patch.object(lab.shutil, "which", side_effect=lambda name: "/usr/bin/" + name):
            report = lab.run_test("wlan2mon", BSSID, CLIENT, "CQ-OWNED-LAB", 6, 3,
                                  execute=False, confirm_owned_ap=True, runner=fake_runner)
        self.assertEqual(report["execution_mode"], "verification-only")
        self.assertEqual(report["deauthentication_frames_requested"], 0)

    def test_transmission_requires_both_confirmations_and_targets_only_one_client(self):
        commands = []
        def fake_runner(command, **kwargs):
            commands.append(command)
            if command[:3] == ["iw", "dev", "wlan2mon"]:
                return subprocess.CompletedProcess(command, 0, stdout="type monitor\n", stderr="")
            if command[0].endswith("timeout") or command[0] == "/usr/bin/timeout":
                prefix = Path(command[command.index("--write") + 1])
                capture_csv(Path(str(prefix) + "-01.csv"))
                return subprocess.CompletedProcess(command, 124, stdout="", stderr="")
            return subprocess.CompletedProcess(command, 0, stdout="sent", stderr="")
        with patch.object(lab.shutil, "which", side_effect=lambda name: "/usr/bin/" + name):
            with self.assertRaises(lab.WirelessLabError):
                lab.run_test("wlan2mon", BSSID, CLIENT, "CQ-OWNED-LAB", 6, 3,
                             execute=True, confirm_owned_ap=True, confirm_client_impact=False,
                             runner=fake_runner)
            report = lab.run_test("wlan2mon", BSSID, CLIENT, "CQ-OWNED-LAB", 6, 3,
                                  execute=True, confirm_owned_ap=True, confirm_client_impact=True,
                                  runner=fake_runner)
        self.assertEqual(report["execution_mode"], "executed")
        command = commands[-1]
        self.assertIn("--deauth", command)
        self.assertEqual(command[command.index("-a") + 1], BSSID)
        self.assertEqual(command[command.index("-c") + 1], CLIENT)
        self.assertNotIn("broadcast", " ".join(command).lower())


if __name__ == "__main__":
    unittest.main()
