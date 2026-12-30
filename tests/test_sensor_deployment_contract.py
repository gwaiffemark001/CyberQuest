"""Static safety contracts for the live CyberQuest network-sensor installation."""
from pathlib import Path
import unittest

ROOT = Path(__file__).resolve().parents[1]
SETUP = ROOT / "labs/soc/sensor/setup-sensor.sh"
ZEEK = ROOT / "labs/soc/sensor/zeek/cyberquest.zeek"
SURICATA = ROOT / "labs/soc/sensor/suricata/cyberquest-local.rules"
SENSOR_GUIDE = ROOT / "labs/soc/sensor/README.md"
UNIT_ZEEK = ROOT / "labs/soc/sensor/systemd/cyberquest-zeek.service"
UNIT_SURI = ROOT / "labs/soc/sensor/systemd/cyberquest-suricata.service"
ROTATE = ROOT / "labs/soc/sensor/logrotate/cyberquest-sensors"


class SensorDeploymentContractTests(unittest.TestCase):
    def test_setup_is_locked_to_named_non_forwarding_cyberquest_bridge(self):
        text = SETUP.read_text(encoding="utf-8")
        self.assertIn('[[ "$INTERFACE" == "virbr77" ]]', text)
        self.assertIn("192.168.77.1", text)
        self.assertIn("192.168.77.0/24", text)
        self.assertIn("forward mode='none'", text)
        self.assertNotIn("ip link set", text)
        self.assertNotIn("iptables -F", text)

    def test_setup_requires_http_and_alert_eve_and_installs_log_rotation(self):
        text = SETUP.read_text(encoding="utf-8")
        self.assertIn('event_type in ("alert", "http")', text)
        self.assertIn("/etc/logrotate.d/cyberquest-sensors", text)
        self.assertIn("logrotate", text)

    def test_zeek_json_and_suricata_marker_rule_are_configured(self):
        self.assertIn("@load policy/tuning/json-logs", ZEEK.read_text(encoding="utf-8"))
        rule = SURICATA.read_text(encoding="utf-8")
        self.assertIn("CQ-SOC-LIVE-MARKER", rule)
        self.assertIn("9901001", rule)
        self.assertIn("http.user_agent", rule)

    def test_log_rotation_is_bounded(self):
        text = ROTATE.read_text(encoding="utf-8")
        self.assertIn("rotate 5", text)
        self.assertIn("maxsize 100M", text)
        self.assertIn("copytruncate", text)

    def test_live_guide_requires_packet_visibility_and_manager_ingestion(self):
        guide = SENSOR_GUIDE.read_text(encoding="utf-8")
        self.assertIn("virbr77", guide)
        self.assertIn("tcpdump", guide)
        self.assertIn("forward mode", guide)
        self.assertIn("Wazuh", guide)
        self.assertIn("freshness", guide)
        self.assertIn("does not automatically guarantee", guide.lower())

    def test_services_write_only_to_cyberquest_sensor_log_paths(self):
        zeek = UNIT_ZEEK.read_text(encoding="utf-8")
        suricata = UNIT_SURI.read_text(encoding="utf-8")
        self.assertIn("/var/log/zeek/cyberquest", zeek)
        self.assertIn("/var/log/suricata/cyberquest", suricata)
        self.assertIn("cq-sensorlogs", zeek)
        self.assertIn("cq-sensorlogs", suricata)


if __name__ == "__main__":
    unittest.main()
