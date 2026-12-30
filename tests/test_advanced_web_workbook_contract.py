"""Static coverage checks for the practical advanced Web/API assessment workbook."""
from pathlib import Path
import unittest

ROOT = Path(__file__).resolve().parents[1]
WORKBOOK = ROOT / "labs/pentest/ADVANCED_WEB_API_WORKBOOK.md"


class AdvancedWebWorkbookTests(unittest.TestCase):
    def test_covers_required_authenticated_web_and_api_assessment_areas(self):
        text = WORKBOOK.read_text(encoding="utf-8").lower()
        for phrase in (
            "authentication and session lifecycle",
            "object-level authorisation",
            "function-level",
            "sql injection",
            "cross-site scripting",
            "xml external entity",
            "file upload",
            "server-side request forgery",
            "cross-site request forgery",
            "business-logic",
            "two synthetic accounts",
            "retest",
        ):
            with self.subTest(phrase=phrase):
                self.assertIn(phrase, text)

    def test_requires_scope_synthetic_accounts_and_redacted_evidence(self):
        text = WORKBOOK.read_text(encoding="utf-8").lower()
        self.assertIn("engagement manifest", text)
        self.assertIn("synthetic", text)
        self.assertIn("authorization_env", text)
        self.assertIn("query-string values", text)
        self.assertIn("zeek", text)
        self.assertIn("never", text)
        self.assertIn("cleanup", text)

    def test_does_not_recommend_third_party_or_cloud_metadata_testing(self):
        text = WORKBOOK.read_text(encoding="utf-8").lower()
        self.assertIn("do not probe cloud metadata", text)
        self.assertIn("written lab scope", text)


if __name__ == "__main__":
    unittest.main()
