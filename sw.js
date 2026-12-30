const CACHE_NAME = "cyberquest-academy-2026-12-v12";
const APP_FILES = [
  "./app.js",
  "./curriculum/pentest/credential-security.md",
  "./curriculum/pentest/engagement-reconnaissance.md",
  "./curriculum/pentest/exploit-validation.md",
  "./curriculum/pentest/internal-networks-pivoting.md",
  "./curriculum/pentest/linux-privilege-assessment.md",
  "./curriculum/pentest/nmap-enumeration.md",
  "./curriculum/pentest/reporting-and-retest.md",
  "./curriculum/pentest/service-enumeration.md",
  "./curriculum/pentest/vulnerability-validation.md",
  "./curriculum/pentest/web-application-api-testing.md",
  "./curriculum/pentest/windows-active-directory.md",
  "./curriculum/pentest/wireless-assessment-evil-twin.md",
  "./curriculum/README.md",
  "./curriculum/shared/assessment-methods.md",
  "./curriculum/shared/linux-admin-services-ssh.md",
  "./curriculum/shared/linux-shell-and-filesystem.md",
  "./curriculum/shared/networking-protocols-and-packets.md",
  "./curriculum/shared/python-programming-foundations.md",
  "./curriculum/shared/python-security-libraries.md",
  "./curriculum/shared/virtualization-and-lab-operations.md",
  "./curriculum/shared/web-http-api-foundations.md",
  "./curriculum/shared/windows-and-active-directory-foundations.md",
  "./curriculum/soc/digital-forensics-and-evidence.md",
  "./curriculum/soc/incident-response-nist-800-61r3.md",
  "./curriculum/soc/linux-telemetry-auditd.md",
  "./curriculum/soc/malware-static-triage.md",
  "./curriculum/soc/network-traffic-analysis.md",
  "./curriculum/soc/sigma-yara-detection-engineering.md",
  "./curriculum/soc/soc-operations-triage.md",
  "./curriculum/soc/suricata-snort.md",
  "./curriculum/soc/threat-intelligence-and-hunting.md",
  "./curriculum/soc/vulnerability-management-and-capstone.md",
  "./curriculum/soc/wazuh-siem-engineering.md",
  "./curriculum/soc/windows-event-logs-sysmon.md",
  "./data/curriculum.json",
  "./docs/BEGINNER_GLOSSARY.md",
  "./docs/BEGINNER_LEARNING_MAP.md",
  "./docs/CAREER_ROLES.md",
  "./docs/KALI_SETUP.md",
  "./docs/LAB_SECURITY.md",
  "./docs/lesson-schema.json",
  "./docs/PRIMARY_REFERENCES.md",
  "./docs/RESEARCH_REFERENCES.md",
  "./docs/TEACHING_STANDARD.md",
  "./index.html",
  "./labs/juice-shop/compose.yaml",
  "./labs/juice-shop/README.md",
  "./labs/juice-shop/WORKSHEETS.md",
  "./labs/linux-target/cyberquest-isolated.xml",
  "./labs/linux-target/provision-lab.sh",
  "./labs/linux-target/README.md",
  "./labs/linux-target/vmctl.py",
  "./labs/pentest/REPORT_TEMPLATE.md",
  "./labs/pentest/ADVANCED_WEB_API_WORKBOOK.md",
  "./labs/soc/sensor/README.md",
  "./labs/soc/sensor/setup-sensor.sh",
  "./labs/soc/sensor/bin/start-zeek.sh",
  "./labs/soc/sensor/bin/start-suricata.sh",
  "./labs/soc/sensor/systemd/cyberquest-zeek.service",
  "./labs/soc/sensor/systemd/cyberquest-suricata.service",
  "./labs/soc/sensor/zeek/cyberquest.zeek",
  "./labs/soc/sensor/suricata/cyberquest-local.rules",
  "./labs/soc/sensor/wazuh-agent-localfile.xml",
  "./labs/soc/sensor/logrotate/cyberquest-sensors",
  "./labs/soc/sensor/sensor_acceptance.py",
  "./labs/soc/DETECTION_ENGINEERING_CAPSTONE.md",
  "./labs/soc/IR_PLAYBOOK_WORKBOOK.md",
  "./labs/soc/ir_casebook.py",
  "./labs/soc/detection-scenarios/regression-events.jsonl",
  "./labs/soc/rules/cyberquest-group-membership-change.yml",
  "./labs/soc/rules/cyberquest-service-install.yml",
  "./labs/soc/rules/cyberquest-powershell-encoded-command.yml",
  "./labs/pentest/CAPSTONE_PROGRAM.md",
  "./labs/soc/windows/README.md",
  "./labs/soc/windows/cyberquest-sysmon.xml",
  "./labs/soc/windows/Install-CQSysmon.ps1",
  "./labs/soc/windows/Configure-CQWazuhChannels.ps1",
  "./labs/pentest/AD_EXPOSURE_AUDIT.md",
  "./labs/pentest/Get-CQDomainExposure.ps1",
  "./labs/windows-ad/README_S4U.md",
  "./labs/windows-ad/scripts/Join-S4UServiceHost.ps1",
  "./labs/windows-ad/scripts/Register-S4UDns.ps1",
  "./labs/windows-ad/scripts/Configure-S4UBackend.ps1",
  "./labs/windows-ad/scripts/Configure-S4UFrontend.ps1",
  "./labs/windows-ad/scripts/Remove-S4UWebSites.ps1",
  "./labs/pentest/engagement_scope.py",
  "./labs/pentest/authorized_web_assessment.py",
  "./labs/pentest/scoped_nmap_scan.py",
  "./labs/pentest/examples/README.md",
  "./labs/pentest/examples/engagement-scope.example.json",
  "./labs/pentest/examples/juice-shop-login-body.synthetic.json",
  "./labs/pentest/examples/juice-shop-request-plan.example.json",
  "./labs/soc/case_triage.py",
  "./labs/soc/engagement_correlation.py",
  "./labs/wireless/deauth_lab_test.py",
  "./labs/pentest/README.md",
  "./labs/pentest/web_assessment.py",
  "./labs/pentest/nmap_lab_scan.py",
  "./labs/pivoting/attach-pivot-interface.sh",
  "./labs/pivoting/cyberquest-pivot-backend.xml",
  "./labs/pivoting/host-guard.sh",
  "./labs/pivoting/prepare-network.sh",
  "./labs/pivoting/README.md",
  "./labs/python/event_normalizer.py",
  "./labs/python/README.md",
  "./labs/python/synthetic-events.jsonl",
  "./labs/README.md",
  "./labs/soc/DFIR_WORKBOOK.md",
  "./labs/soc/telemetry_acceptance.py",
  "./labs/soc/pentest_correlation.py",
  "./labs/soc/detection_validation.py",
  "./labs/soc/forensics/case_manifest.py",
  "./labs/soc/incident-scenario/synthetic-events.jsonl",
  "./labs/soc/IR_TABLETOP.md",
  "./labs/soc/malware/triage-marker.c",
  "./labs/soc/QUERY_WORKBOOK.md",
  "./labs/soc/README.md",
  "./labs/soc/rules/cyberquest-http-marker.rules",
  "./labs/soc/rules/cyberquest-marker-strict.yar",
  "./labs/soc/rules/cyberquest-marker.yar",
  "./labs/soc/rules/cyberquest-process-marker.yml",
  "./labs/soc/samples/benign-marker-negative.txt",
  "./labs/soc/samples/benign-marker.txt",
  "./labs/soc/threat_intel/ioc_hunt.py",
  "./labs/soc/threat_intel/README.md",
  "./labs/soc/threat_intel/synthetic-events.jsonl",
  "./labs/soc/threat_intel/synthetic-indicators.json",
  "./labs/soc/VULNERABILITY_MANAGEMENT_WORKBOOK.md",
  "./labs/soc/WAZUH_DOCKER_LAB.md",
  "./labs/windows-ad/AD_ATTACK_PATH_WORKSHEET.md",
  "./labs/windows-ad/create-vms.sh",
  "./labs/windows-ad/README.md",
  "./labs/windows-ad/scripts/Audit-Directory.ps1",
  "./labs/windows-ad/scripts/Configure-DomainController.ps1",
  "./labs/windows-ad/scripts/Join-WindowsClient.ps1",
  "./labs/windows-ad/scripts/Reset-ADSecurityScenarios.ps1",
  "./labs/windows-ad/scripts/Seed-ADSecurityScenarios.ps1",
  "./labs/windows-ad/scripts/Seed-DemoDirectory.ps1",
  "./labs/windows-ad/vmctl.py",
  "./labs/wireless/configs/dnsmasq-rogue.conf",
  "./labs/wireless/configs/hostapd-rogue.conf",
  "./labs/wireless/portal.py",
  "./labs/wireless/README.md",
  "./labs/wireless/WPA_SECURITY_WORKSHEET.md",
  "./launcher.py",
  "./manifest.webmanifest",
  "./package.json",
  "./README.md",
  "./styles.css",
  "./sw.js"
];

self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await cache.addAll(APP_FILES.map(path => new Request(new URL(path, self.registration.scope), {cache:"reload"})));
    await self.skipWaiting();
  })());
});
self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith("cyberquest-academy-") && key !== CACHE_NAME).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});
self.addEventListener("fetch", event => {
  if (event.request.method !== "GET" || new URL(event.request.url).origin !== self.location.origin) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    const cached = await cache.match(event.request);
    if (cached) return cached;
    try {
      const response = await fetch(event.request);
      if (response.ok) await cache.put(event.request, response.clone());
      return response;
    } catch (error) {
      if (event.request.mode === "navigate") {
        const fallback = await cache.match("./index.html");
        if (fallback) return fallback;
      }
      throw error;
    }
  })());
});
