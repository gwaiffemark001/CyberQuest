import pathlib
import shutil
import subprocess
import unittest

ROOT = pathlib.Path(__file__).resolve().parents[1]


class RecipientVerificationPolicyTests(unittest.TestCase):
    def test_clean_recipient_script_exists_and_is_executable(self):
        path = ROOT / "scripts/verify-recipient-machine.sh"
        self.assertTrue(path.is_file())
        self.assertTrue(path.stat().st_mode & 0o111)
        result = subprocess.run(["bash", "-n", str(path)], capture_output=True, text=True, check=False)
        self.assertEqual(result.returncode, 0, result.stderr)

    def test_recipient_script_runs_locked_checks_and_optional_builds(self):
        script = (ROOT / "scripts/verify-recipient-machine.sh").read_text(encoding="utf-8")
        for item in (
            "npm ci",
            "npm run check:js",
            "npm run check:python",
            "npm run check:shell",
            "npm test",
            "npm run build:desktop-assets",
            "docker compose",
            "podman compose",
            "docker context inspect",
            "CONTAINER_CONNECTION",
            "Refusing non-local Docker endpoint",
            "Refusing non-local Podman endpoint",
            "config >/dev/null",
            "npm run tauri:build",
            "npm run test:browser",
        ):
            self.assertIn(item, script)

    def test_recipient_script_does_not_change_host_configuration(self):
        script = (ROOT / "scripts/verify-recipient-machine.sh").read_text(encoding="utf-8").lower()
        for prohibited in (
            "apt install",
            "apt-get install",
            "systemctl enable",
            "usermod -a",
            "iptables",
            "ufw",
            "chmod -r",
            "sudo ",
        ):
            self.assertNotIn(prohibited, script)

    def test_pinned_workstation_image_and_package_snapshot_are_documented(self):
        dockerfile = (ROOT / "labs/analyst-workstation/Dockerfile").read_text(encoding="utf-8")
        self.assertRegex(dockerfile, r"(?m)^FROM --platform=linux/amd64 debian:bookworm-20261218-slim@sha256:[0-9a-f]{64}$")
        self.assertIn("CQ_DEBIAN_SNAPSHOT=20261218T000000Z", dockerfile)
        self.assertIn("build-manifest.txt", dockerfile)
        self.assertIn("dpkg-query -W", dockerfile)

    def test_sidecar_and_user_guides_no_longer_claim_analyst_terminal_is_unimplemented(self):
        architecture = (ROOT / "TERMINAL_ARCHITECTURE.md").read_text(encoding="utf-8")
        handbook = (ROOT / "LEARNER_HANDBOOK.md").read_text(encoding="utf-8")
        self.assertIn("in-app analyst-container Bash PTY".lower(), architecture.lower())
        self.assertIn("Terminal environment", handbook)
        self.assertNotIn("a dedicated in-app xterm.js-to-analyst-container session is not yet implemented", handbook.lower())


if __name__ == "__main__":
    unittest.main()
