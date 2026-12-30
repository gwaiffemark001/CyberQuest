const CACHE_NAME = "cyberquest-academy-2026-12-v2";
const APP_FILES = [
  "./",
  "./index.html",
  "./styles.css",
  "./app.js",
  "./launcher.py",
  "./manifest.webmanifest",
  "./data/curriculum.json",
  "./README.md",
  "./docs/CAREER_ROLES.md",
  "./docs/TEACHING_STANDARD.md",
  "./docs/KALI_SETUP.md",
  "./docs/LAB_SECURITY.md",
  "./docs/RESEARCH_REFERENCES.md",
  "./labs/README.md",
  "./labs/juice-shop/README.md",
  "./labs/juice-shop/compose.yaml",
  "./labs/linux-target/README.md",
  "./labs/linux-target/cyberquest-isolated.xml",
  "./labs/linux-target/provision-lab.sh",
  "./labs/windows-ad/README.md",
  "./labs/windows-ad/create-vms.sh",
  "./labs/windows-ad/scripts/Configure-DomainController.ps1",
  "./labs/windows-ad/scripts/Seed-DemoDirectory.ps1",
  "./labs/windows-ad/scripts/Join-WindowsClient.ps1",
  "./labs/windows-ad/scripts/Audit-Directory.ps1",
  "./labs/wireless/README.md",
  "./labs/wireless/configs/hostapd-rogue.conf",
  "./labs/wireless/configs/dnsmasq-rogue.conf",
  "./labs/wireless/portal.py",
  "./labs/soc/README.md",
  "./labs/soc/rules/cyberquest-marker.yar",
  "./labs/soc/samples/benign-marker.txt",
  "./curriculum/shared/assessment-methods.md",
  "./curriculum/shared/linux-shell-and-filesystem.md",
  "./curriculum/shared/linux-admin-services-ssh.md",
  "./curriculum/shared/networking-protocols-and-packets.md",
  "./curriculum/shared/python-programming-foundations.md",
  "./curriculum/shared/python-security-libraries.md",
  "./curriculum/shared/web-http-api-foundations.md",
  "./curriculum/shared/windows-and-active-directory-foundations.md",
  "./curriculum/shared/virtualization-and-lab-operations.md",
  "./curriculum/pentest/engagement-reconnaissance.md",
  "./curriculum/pentest/nmap-enumeration.md",
  "./curriculum/pentest/service-enumeration.md",
  "./curriculum/pentest/web-application-api-testing.md",
  "./curriculum/pentest/vulnerability-validation.md",
  "./curriculum/pentest/credential-security.md",
  "./curriculum/pentest/exploit-validation.md",
  "./curriculum/pentest/linux-privilege-assessment.md",
  "./curriculum/pentest/windows-active-directory.md",
  "./curriculum/pentest/internal-networks-pivoting.md",
  "./curriculum/pentest/wireless-assessment-evil-twin.md",
  "./curriculum/pentest/reporting-and-retest.md",
  "./curriculum/soc/soc-operations-triage.md",
  "./curriculum/soc/linux-telemetry-auditd.md",
  "./curriculum/soc/windows-event-logs-sysmon.md",
  "./curriculum/soc/network-traffic-analysis.md",
  "./curriculum/soc/wazuh-siem-engineering.md",
  "./curriculum/soc/suricata-snort.md",
  "./curriculum/soc/threat-intelligence-and-hunting.md",
  "./curriculum/soc/sigma-yara-detection-engineering.md",
  "./curriculum/soc/digital-forensics-and-evidence.md",
  "./curriculum/soc/malware-static-triage.md",
  "./curriculum/soc/incident-response-nist-800-61r3.md",
  "./curriculum/soc/vulnerability-management-and-capstone.md"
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
