"""Tests for the real-YARA validation runner using mocked subprocess output."""
import subprocess
import unittest
from types import SimpleNamespace
from unittest.mock import patch

from labs.soc import detection_validation as validation


class YaraValidationTests(unittest.TestCase):
    def test_positive_and_negative_controls_must_both_pass(self):
        replies = [
            SimpleNamespace(returncode=0, stdout="4.5.2\n", stderr=""),
            SimpleNamespace(returncode=0, stdout="CyberQuest_Strict_Training_Marker\n", stderr=""),
            SimpleNamespace(returncode=0, stdout="", stderr=""),
        ]
        def runner(command, **kwargs):
            return replies.pop(0)

        with patch.object(validation.shutil, "which", return_value="/usr/bin/yara"):
            report = validation.validate_yara(runner=runner)
        self.assertEqual(report["status"], "pass")
        self.assertTrue(report["positive_control"]["matched_expected_rule"])
        self.assertTrue(report["negative_control"]["matched_no_rule"])

    def test_positive_control_miss_fails(self):
        replies = [
            SimpleNamespace(returncode=0, stdout="4.5.2\n", stderr=""),
            SimpleNamespace(returncode=0, stdout="", stderr=""),
            SimpleNamespace(returncode=0, stdout="", stderr=""),
        ]
        def runner(command, **kwargs):
            return replies.pop(0)

        with patch.object(validation.shutil, "which", return_value="/usr/bin/yara"):
            report = validation.validate_yara(runner=runner)
        self.assertEqual(report["status"], "fail")

    def test_negative_control_false_positive_fails(self):
        replies = [
            SimpleNamespace(returncode=0, stdout="4.5.2\n", stderr=""),
            SimpleNamespace(returncode=0, stdout="CyberQuest_Strict_Training_Marker\n", stderr=""),
            SimpleNamespace(returncode=0, stdout="CyberQuest_Strict_Training_Marker\n", stderr=""),
        ]
        def runner(command, **kwargs):
            return replies.pop(0)

        with patch.object(validation.shutil, "which", return_value="/usr/bin/yara"):
            report = validation.validate_yara(runner=runner)
        self.assertEqual(report["status"], "fail")
        self.assertFalse(report["negative_control"]["matched_no_rule"])

    def test_missing_yara_is_not_simulated(self):
        with patch.object(validation.shutil, "which", return_value=None):
            with self.assertRaises(validation.DetectionValidationError):
                validation.validate_yara()

    def test_yara_engine_failure_is_rejected(self):
        replies = [
            SimpleNamespace(returncode=0, stdout="4.5.2\n", stderr=""),
            SimpleNamespace(returncode=2, stdout="", stderr="syntax error"),
            SimpleNamespace(returncode=0, stdout="", stderr=""),
        ]
        def runner(command, **kwargs):
            return replies.pop(0)

        with patch.object(validation.shutil, "which", return_value="/usr/bin/yara"):
            report = validation.validate_yara(runner=runner)
        self.assertEqual(report["status"], "fail")
        self.assertFalse(report["positive_control"]["matched_expected_rule"])


if __name__ == "__main__":
    unittest.main()
