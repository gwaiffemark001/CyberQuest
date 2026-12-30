"""Ensure every authored lesson and practical lab resource is cached offline."""
import json
from pathlib import Path
import re
import unittest

ROOT = Path(__file__).resolve().parents[1]
SW = ROOT / "sw.js"


def cached_assets() -> list[str]:
    text = SW.read_text(encoding="utf-8")
    match = re.search(r"const APP_FILES = (\[.*?\]);", text, re.DOTALL)
    if not match:
        raise AssertionError("Service worker must declare a static APP_FILES inventory.")
    return json.loads(match.group(1))


class OfflineAssetTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.assets = cached_assets()
        cls.asset_set = set(cls.assets)
        cls.service_worker = SW.read_text(encoding="utf-8")

    def test_cache_inventory_has_no_duplicates(self):
        self.assertEqual(len(self.assets), len(self.asset_set))

    def test_every_curriculum_document_is_cached(self):
        required = [p for p in (ROOT / "curriculum").rglob("*") if p.is_file() and "__pycache__" not in p.parts]
        self.assertGreaterEqual(len(required), 30, "The authoritative curriculum tree must be present in the test checkout.")
        for path in required:
            asset = "./" + path.relative_to(ROOT).as_posix()
            with self.subTest(asset=asset):
                self.assertIn(asset, self.asset_set)

    def test_every_documentation_and_lab_resource_is_cached(self):
        for folder, minimum in (("docs", 5), ("labs", 20)):
            required = [p for p in (ROOT / folder).rglob("*") if p.is_file() and "__pycache__" not in p.parts]
            self.assertGreaterEqual(len(required), minimum, f"The {folder} tree must be present in the test checkout.")
            for path in required:
                asset = "./" + path.relative_to(ROOT).as_posix()
                with self.subTest(asset=asset):
                    self.assertIn(asset, self.asset_set)

    def test_every_cached_path_exists(self):
        for asset in self.assets:
            with self.subTest(asset=asset):
                self.assertTrue((ROOT / asset.removeprefix("./")).is_file(), f"Stale cache entry: {asset}")

    def test_application_runtime_resources_are_cached(self):
        for path in ("index.html", "styles.css", "app.js", "sw.js", "data/curriculum.json", "manifest.webmanifest", "README.md", "launcher.py"):
            self.assertIn("./" + path, self.asset_set)

    def test_removed_legacy_curriculum_is_not_reintroduced_or_cached(self):
        legacy = (
            "curriculum/penetration-testing/01-kali-linux-workstation.md",
            "curriculum/penetration-testing/02-linux-shell-foundations.md",
            "curriculum/soc-analyst/01-soc-operations-and-triage.md",
        )
        for relative in legacy:
            self.assertFalse((ROOT / relative).exists(), relative)
            self.assertNotIn("./" + relative, self.asset_set)


if __name__ == "__main__":
    unittest.main()
