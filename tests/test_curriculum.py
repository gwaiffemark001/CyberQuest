import json
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DATA = json.loads((ROOT / "data/curriculum.json").read_text(encoding="utf-8"))


class CurriculumContractTests(unittest.TestCase):
    def test_exactly_two_job_role_paths(self):
        self.assertEqual([path["id"] for path in DATA["paths"]], ["pentest", "soc"])

    def test_shared_foundations_are_embedded_in_both_careers(self):
        foundation = set(DATA["shared_foundation_ids"])
        self.assertEqual(len(foundation), 9)
        for path in DATA["paths"]:
            self.assertTrue(foundation.issubset(set(path["modules"])))

    def test_each_path_contains_only_resolvable_modules(self):
        ids = {module["id"] for module in DATA["modules"]}
        self.assertEqual(len(ids), len(DATA["modules"]))
        for path in DATA["paths"]:
            self.assertGreater(len(path["modules"]), len(DATA["shared_foundation_ids"]))
            self.assertTrue(set(path["modules"]).issubset(ids))

    def test_each_module_has_three_ordered_lesson_sections(self):
        for module in DATA["modules"]:
            self.assertEqual(len(module["sections"]), 3, module["id"])
            self.assertTrue(module["doc"].startswith("curriculum/"))
            self.assertTrue((ROOT / module["doc"]).is_file(), module["doc"])

    def test_checkpoint_is_valid(self):
        for module in DATA["modules"]:
            check = module["checkpoint"]
            self.assertGreaterEqual(len(check["choices"]), 3)
            self.assertGreaterEqual(check["answer"], 0)
            self.assertLess(check["answer"], len(check["choices"]))
            self.assertTrue(check["explanation"])

    def test_lesson_docs_meet_minimum_depth_contract(self):
        required = ("Learning outcomes", "Technical model", "Command walkthrough",
                    "Guided practical", "Independent task", "Defensive", "Evidence", "Cleanup")
        for module in DATA["modules"]:
            content = (ROOT / module["doc"]).read_text(encoding="utf-8")
            self.assertGreater(len(content), 2500, module["id"])
            for marker in required:
                self.assertIn(marker.lower(), content.lower(), f"{module['id']} missing {marker}")
            self.assertGreaterEqual(content.count("## Lesson"), 3, module["id"])

    def test_no_third_career_or_browser_shell(self):
        serialized = json.dumps(DATA).lower()
        for banned in ("core-operator-career", "purple-team-path", "command-gym", "embedded-shell"):
            self.assertNotIn(banned, serialized)


if __name__ == "__main__":
    unittest.main()
