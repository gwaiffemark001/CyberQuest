"""Static contract tests for Sigma and YARA detection assets."""
from pathlib import Path
import unittest

ROOT = Path(__file__).resolve().parents[1]
SIGMA = ROOT / "labs" / "soc" / "rules" / "cyberquest-process-marker.yml"
YARA = ROOT / "labs" / "soc" / "rules" / "cyberquest-marker-strict.yar"
POSITIVE = ROOT / "labs" / "soc" / "samples" / "benign-marker.txt"
NEGATIVE = ROOT / "labs" / "soc" / "samples" / "benign-marker-negative.txt"


class DetectionAssetTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.sigma = SIGMA.read_text(encoding="utf-8")
        cls.yara = YARA.read_text(encoding="utf-8")
        cls.positive = POSITIVE.read_text(encoding="utf-8")
        cls.negative = NEGATIVE.read_text(encoding="utf-8")

    def test_sigma_rule_has_process_creation_logsource_and_marker(self):
        for value in (
            "title:",
            "id:",
            "status: test",
            "product: windows",
            "category: process_creation",
            "service: sysmon",
            "EventID: 1",
            "Image|endswith",
            "CommandLine|contains",
            "CQ-SIGMA-TRAINING-MARKER",
            "falsepositives:",
        ):
            self.assertIn(value, self.sigma)

    def test_yara_rule_requires_two_strings_and_file_size(self):
        self.assertIn("filesize < 4096", self.yara)
        self.assertIn("$prefix", self.yara)
        self.assertIn("$marker", self.yara)
        self.assertIn("$prefix and $marker", self.yara)

    def test_positive_and_negative_samples_are_distinct(self):
        self.assertIn("CYBERQUEST-BENIGN-TRAINING-MARKER", self.positive)
        self.assertNotIn("CYBERQUEST-BENIGN-TRAINING-MARKER", self.negative)


if __name__ == "__main__":
    unittest.main()
