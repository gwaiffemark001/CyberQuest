import os
import pathlib
import shutil
import subprocess
import unittest
import xml.etree.ElementTree as ET

ROOT = pathlib.Path(__file__).resolve().parents[1]
LAB = ROOT / "labs/windows-ad"


class WindowsActiveDirectoryLabTests(unittest.TestCase):
    def test_private_network_has_no_forwarding_or_external_gateway(self):
        network = ET.parse(LAB / "network.xml").getroot()
        self.assertEqual(network.findtext("name"), "cyberquest-ad-isolated")
        self.assertIsNotNone(network.find("bridge[@name='virbr-cqad']"))
        self.assertIsNone(network.find("forward"))
        self.assertEqual(network.find("ip").attrib["address"], "10.77.0.1")
        self.assertEqual(network.find("ip/dhcp/range").attrib["start"], "10.77.0.100")

    def test_vm_helper_uses_fixed_names_and_only_private_network(self):
        script_path = LAB / "scripts/cyberquest-ad-lab.sh"
        script = script_path.read_text(encoding="utf-8")
        self.assertTrue(script_path.stat().st_mode & 0o111)
        for marker in (
            "cyberquest-ad-isolated",
            "cyberquest-ad-dc",
            "cyberquest-ad-client",
            "--machine q35",
            "firmware.feature0.name=secure-boot",
            "firmware.feature1.name=enrolled-keys",
            "backend.version=2.0",
            "grep -Eiq '<forward",
            'network=$NETWORK_NAME,model=e1000',
            "virbr-cqad",
            "swtpm",
        ):
            self.assertIn(marker, script)
        for prohibited in ("network=default", "network=host", "--network bridge", "rm -f", "virsh undefine"):
            self.assertNotIn(prohibited, script)

    def test_domain_controller_uses_secure_password_and_no_default_route(self):
        script = (LAB / "scripts/Configure-DomainController.ps1").read_text(encoding="utf-8")
        self.assertIn("10.77.0.10", script)
        self.assertIn("Read-Host", script)
        self.assertIn("-AsSecureString", script)
        self.assertIn("Install-ADDSForest", script)
        self.assertIn('DestinationPrefix "0.0.0.0/0"', script)
        self.assertIn("Set-DnsClientServerAddress", script)
        self.assertNotIn("ConvertTo-SecureString", script)

    def test_domain_seed_has_no_embedded_passwords_or_domain_admin_assignment(self):
        script = (LAB / "scripts/Seed-DemoDirectory.ps1").read_text(encoding="utf-8")
        self.assertIn("Read-Host", script)
        self.assertIn("-AsSecureString", script)
        self.assertIn("CQ-SOC-Analysts", script)
        self.assertIn("CQ-Helpdesk", script)
        self.assertIn("CQ-Service-Account-Review", script)
        self.assertNotIn("Domain Admins", script)
        self.assertNotIn("ConvertTo-SecureString", script)

    def test_join_client_is_private_and_targets_the_workstations_ou(self):
        script = (LAB / "scripts/Join-WindowsClient.ps1").read_text(encoding="utf-8")
        self.assertIn("10.77.0.10", script)
        self.assertIn("Set-DnsClientServerAddress", script)
        self.assertIn('DestinationPrefix "0.0.0.0/0"', script)
        self.assertIn("Add-Computer", script)
        self.assertIn("OU=Workstations", script)
        self.assertIn("Get-Credential", script)

    def test_directory_audit_exports_read_only_inventory(self):
        script = (LAB / "scripts/Audit-Directory.ps1").read_text(encoding="utf-8")
        for marker in ("Get-ADUser", "Get-ADGroup", "Get-ADComputer", "Get-ADGroupMember",
                       "Get-ADDefaultDomainPasswordPolicy", "Export-Csv"):
            self.assertIn(marker, script)
        for prohibited in ("New-ADUser", "Remove-ADUser", "Set-ADUser", "Add-ADGroupMember",
                           "Remove-ADGroupMember", "Set-ADDefaultDomainPasswordPolicy"):
            self.assertNotIn(prohibited, script)

    def test_guide_discloses_licensed_media_and_no_in_app_vm_provider(self):
        guide = (LAB / "README.md").read_text(encoding="utf-8")
        exercises = (LAB / "EXERCISES.md").read_text(encoding="utf-8")
        self.assertIn("does not distribute Windows installation media", guide)
        self.assertIn("Windows Home", guide)
        self.assertIn("no libvirt forwarding", guide)
        self.assertIn("read-only", exercises.lower())
        self.assertIn("production domain", exercises)

    @unittest.skipUnless(shutil.which("pwsh"), "PowerShell 7 is not installed on this host")
    def test_powerShell_scripts_parse_when_pwsh_is_available(self):
        parser = (
            "$errors = $null; $tokens = $null; "
            "[System.Management.Automation.Language.Parser]::ParseFile("
            "$args[0], [ref]$tokens, [ref]$errors) | Out-Null; "
            "if ($errors.Count -gt 0) { $errors | ForEach-Object { Write-Error $_ }; exit 1 }"
        )
        for path in sorted((LAB / "scripts").glob("*.ps1")):
            environment = os.environ.copy()
            environment["CQ_PS_FILE"] = str(path)
            result = subprocess.run(
                ["pwsh", "-NoLogo", "-NoProfile", "-NonInteractive", "-Command",
                 parser.replace("$args[0]", "$env:CQ_PS_FILE")],
                capture_output=True,
                text=True,
                timeout=15,
                check=False,
                env=environment,
            )
            self.assertEqual(result.returncode, 0, result.stderr or result.stdout)


if __name__ == "__main__":
    unittest.main()
