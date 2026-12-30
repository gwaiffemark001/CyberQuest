"""Tests for the read-only CyberQuest forensic case manifest utility."""
from __future__ import annotations

import csv
import importlib.util
import os
import tempfile
import unittest
from pathlib import Path

SCRIPT = Path(__file__).resolve().parents[1] / "labs" / "soc" / "forensics" / "case_manifest.py"
SPEC = importlib.util.spec_from_file_location("cq_case_manifest", SCRIPT)
assert SPEC and SPEC.loader
MODULE = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(MODULE)


class CaseManifestTests(unittest.TestCase):
    def test_create_and_verify_manifest(self):
        with tempfile.TemporaryDirectory() as temp:
            root = Path(temp) / "original"
            root.mkdir()
            (root / "event.evtx").write_bytes(b"CyberQuest event sample")
            nested = root / "sub"
            nested.mkdir()
            (nested / "network.pcap").write_bytes(b"CyberQuest PCAP sample")
            manifest = Path(temp) / "notes" / "manifest.csv"

            count = MODULE.create_manifest(root, manifest)
            checked, errors = MODULE.verify_manifest(root, manifest)

            self.assertEqual(count, 2)
            self.assertEqual(checked, 2)
            self.assertEqual(errors, [])

    def test_modified_evidence_fails_hash_verification(self):
        with tempfile.TemporaryDirectory() as temp:
            root = Path(temp) / "original"
            root.mkdir()
            evidence = root / "event.evtx"
            evidence.write_bytes(b"original evidence")
            manifest = Path(temp) / "manifest.csv"
            MODULE.create_manifest(root, manifest)

            evidence.write_bytes(b"changed evidence")
            checked, errors = MODULE.verify_manifest(root, manifest)

            self.assertEqual(checked, 1)
            self.assertTrue(any("SHA-256 mismatch" in error for error in errors))
            self.assertTrue(any("Size mismatch" in error for error in errors))

    def test_added_and_missing_files_are_reported(self):
        with tempfile.TemporaryDirectory() as temp:
            root = Path(temp) / "original"
            root.mkdir()
            source = root / "source.log"
            source.write_text("original", encoding="utf-8")
            manifest = Path(temp) / "manifest.csv"
            MODULE.create_manifest(root, manifest)

            source.unlink()
            (root / "extra.log").write_text("extra", encoding="utf-8")
            checked, errors = MODULE.verify_manifest(root, manifest)

            self.assertEqual(checked, 0)
            self.assertTrue(any("Missing evidence file" in error for error in errors))
            self.assertTrue(any("Unlisted evidence file" in error for error in errors))

    def test_manifest_is_not_allowed_inside_evidence_tree(self):
        with tempfile.TemporaryDirectory() as temp:
            root = Path(temp) / "original"
            root.mkdir()
            with self.assertRaises(MODULE.ManifestError):
                MODULE.create_manifest(root, root / "manifest.csv")

    def test_symlink_is_not_included_or_followed(self):
        if not hasattr(os, "symlink"):
            self.skipTest("Symlinks are unavailable on this platform")
        with tempfile.TemporaryDirectory() as temp:
            root = Path(temp) / "original"
            root.mkdir()
            external = Path(temp) / "outside.txt"
            external.write_text("outside", encoding="utf-8")
            link = root / "outside-link.txt"
            try:
                link.symlink_to(external)
            except OSError:
                self.skipTest("Unable to create a test symlink")
            manifest = Path(temp) / "manifest.csv"
            self.assertEqual(MODULE.create_manifest(root, manifest), 0)
            checked, errors = MODULE.verify_manifest(root, manifest)
            self.assertEqual(checked, 0)
            self.assertEqual(errors, [])

    def test_manifest_records_relative_paths_and_sha256(self):
        with tempfile.TemporaryDirectory() as temp:
            root = Path(temp) / "original"
            root.mkdir()
            (root / "marker.txt").write_text("marker", encoding="utf-8")
            manifest = Path(temp) / "manifest.csv"
            MODULE.create_manifest(root, manifest)

            with manifest.open("r", encoding="utf-8", newline="") as stream:
                rows = list(csv.DictReader(stream))

            self.assertEqual(rows[0]["path"], "marker.txt")
            self.assertEqual(len(rows[0]["sha256"]), 64)
            self.assertEqual(rows[0]["size"], "6")


if __name__ == "__main__":
    unittest.main()
