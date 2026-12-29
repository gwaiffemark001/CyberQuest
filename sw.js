const CACHE_NAME = "cyberquest-offline-academy-v22-r38";
const APP_FILES = [
  "./",
  "./index.html",
  "./professional-academy.css",
  "./professional-academy-data.js",
  "./professional-academy.js",
  "./PROFESSIONAL_ACADEMY.md",
  "./LAB_EXECUTION_GUIDE.md",
  "./styles.css",
  "./course.js",
  "./academy-curriculum.js",
  "./python-curriculum.js",
  "./career-paths.js",
  "./study-sequence.js",
  "./content-packs.js",
  "./range.js",
  "./expert-track.js",
  "./documentation.js",
  "./command-challenges.js",
  "./command-lab.js",
  "./app.js",
  "./manifest.webmanifest",
  "./README.md",
  "./LEARNER_HANDBOOK.md",
  "./HOST_OS_GUIDE.md",
  "./EXPERT_TRACK.md",
  "./COPILOT_SETUP_REQUIRED.md",
  "./DOCUMENTATION_INDEX.md",
  "./V5_REVIEW_REPORT.md",
  "./IMPLEMENTATION_STATUS.md",
  "./ARCHITECTURE.md",
  "./CONTENT_AUTHORING.md",
  "./CAREER_PATHS_AND_RESOURCES.md",
  "./DOCKER_SETUP.md",
  "./VIRTUALIZATION_SETUP.md",
  "./COPILOT_EXPERT_RANGE_HANDOFF.md",
  "./career-resource-packs/README.md",
  "./career-resource-packs/soc-analyst.md",
  "./career-resource-packs/penetration-tester.md",
  "./career-resource-packs/dfir.md",
  "./career-resource-packs/application-security.md",
  "./career-resource-packs/cloud-security.md",
  "./career-resource-packs/grc.md",
  "./career-resource-packs/security-engineering.md",
  "./career-resource-packs/vulnerability-management.md",
  "./labs/web-security-lab/README.md",
  "./labs/web-security-lab/app.py",
  "./labs/web-security-lab/app_fixed.py",
  "./labs/PROFESSIONAL_REAL_WORLD_LABS.md",
  "./labs/analyst-workstation/README.md",
  "./labs/analyst-workstation/Dockerfile",
  "./labs/professional-evidence/IR-2026-014/README.md",
  "./labs/professional-evidence/IR-2026-014/logs/auth.log",
  "./labs/professional-evidence/IR-2026-014/logs/nginx_access.log",
  "./labs/professional-evidence/IR-2026-014/logs/application.jsonl",
  "./labs/professional-evidence/IR-2026-014/logs/dns_queries.log",
  "./labs/professional-evidence/IR-2026-014/host/asset_inventory.csv",
  "./labs/professional-evidence/IR-2026-014/network/IR-2026-014.pcap",
  "./labs/professional-scripts/ssh-auth-summary.sh",
  "./labs/professional-scripts/nginx-access-summary.sh",
  "./labs/professional-scripts/hash-evidence.sh",
  "./labs/professional-scripts/pcap-summary.sh",
  "./labs/professional-scripts/nmap-office-inventory.sh",
  "./labs/professional-scripts/correlate-incident.py",
  "./labs/ranges/office-network/README.md",
  "./labs/ranges/office-network/compose.yaml",
  "./labs/ranges/office-network/web/Dockerfile",
  "./labs/ranges/office-network/records/Dockerfile",
  "./labs/ranges/office-network/records/server.py",
  "./labs/ranges/office-network/analyst/network-check.py",
  "./labs/ranges/office-network/prepare-offline.sh",
  "./labs/ranges/blue-team-incident/README.md",
  "./labs/ranges/blue-team-incident/compose.yaml",
  "./labs/ranges/blue-team-incident/dashboard/Dockerfile",
  "./labs/ranges/blue-team-incident/dashboard/server.py",
  "./labs/ranges/blue-team-incident/dashboard/healthcheck.py",
  "./labs/ranges/blue-team-incident/dashboard/index.html",
  "./labs/ranges/blue-team-incident/dashboard/app.js",
  "./labs/ranges/blue-team-incident/dashboard/styles.css",
  "./labs/ranges/blue-team-incident/events/Dockerfile",
  "./labs/ranges/blue-team-incident/events/server.py",
  "./labs/ranges/blue-team-incident/events/events.json",
  "./labs/ranges/blue-team-incident/analyst/network-check.py",
  "./labs/ranges/blue-team-incident/analyst/triage.py",
  "./TERMINAL_ARCHITECTURE.md",
  "./LAB_SECURITY.md",
  "./COPILOT_FULL_SPECIFICATION.md",
  "./COPILOT_NEXT_STEPS.md",
  "./COPILOT_IMPLEMENTATION_LOG.md",
  "./CyberQuest_Copilot_Handoff.md",
  "./CyberQuest_Implementation_Status.md",
  "./PACKAGE_MANIFEST.md",
  "./RESEARCH-AND-ROADMAP.md",
  "./vendor/pyodide/NOTICE.md",
  "./docs/module-pack.schema.json",
  "./docs/sample-course-pack.json",
  "./sidecar/README.md",
  "./sidecar/cyberquest_sidecar.py",
  "./vendor/xterm/xterm.js",
  "./vendor/xterm/xterm.css",
  "./vendor/xterm/addon-fit.js",
  "./vendor/xterm/LICENSE-xterm",
  "./vendor/xterm/LICENSE-addon-fit",
  "./pyodide-worker.js",
  "./vendor/pyodide/pyodide.js",
  "./vendor/pyodide/pyodide.asm.js",
  "./vendor/pyodide/pyodide.asm.wasm",
  "./vendor/pyodide/python_stdlib.zip",
  "./vendor/pyodide/pyodide-lock.json",
  "./vendor/pyodide/LICENSE-MPL-2.0",
  "./labs/python/README.md",
  "./labs/python/EXPLANATIONS.md",
  "./labs/python/lab01_read_write.py",
  "./labs/python/sample_auth.log",
  "./labs/python/lab02_csv_summary.py",
  "./labs/python/training_events.csv",
  "./labs/python/lab03_json_inventory.py",
  "./labs/python/practice_assets.json",
  "./labs/python/solutions/lab02_csv_summary_solution.py",
  "./labs/python/solutions/lab03_json_inventory_solution.py",
  "./labs/python/lab04_auth_triage.py",
  "./labs/python/lab05_ioc_frequency.py",
  "./labs/python/lab06_evidence_hash.py",
  "./labs/python/sample_iocs.txt",
  "./labs/python/sample_evidence.txt",
  "./labs/python/solutions/lab04_auth_triage_solution.py",
  "./labs/python/solutions/lab05_ioc_frequency_solution.py",
  "./labs/python/solutions/lab06_evidence_hash_solution.py",
  "./labs/real-world/README.md",
  "./labs/real-world/workflows/auth-incident.md",
  "./labs/real-world/tests/acceptance.md",
  "./labs/real-world/evidence/auth-incident/CASE_NOTES.md",
  "./labs/real-world/evidence/auth-incident/SHA256SUMS",
  "./labs/real-world/evidence/auth-incident/auth.log",
  "./labs/real-world/evidence/auth-incident/nginx_access.log",
  "./labs/real-world/evidence/auth-incident/host_inventory.txt",
  "./labs/real-world/scripts/analyze_auth_incident.py",
  "./labs/real-world/tests/test_auth_incident.py",
  "./REAL_WORLD_LABS.md",
  "./PROFESSIONAL_TOOLKIT.md",
  "./PROFESSIONAL_PORTFOLIO_GUIDE.md",
  "./labs/professional-workflows/README.md",
  "./labs/professional-workflows/role-to-tool-matrix.md",
  "./labs/professional-workflows/report-templates/security-finding.md",
  "./labs/professional-workflows/report-templates/incident-report.md",
  "./labs/professional-workflows/report-templates/chain-of-custody.csv",
  "./labs/professional-workflows/report-templates/vulnerability-exception.md",
  "./labs/professional-workflows/report-templates/cloud-iam-review.md",
  "./labs/professional-workflows/portfolio-submission-checklist.md",
  "./labs/professional-scripts/tool-inventory.py",
  "./labs/professional-scripts/ioc-extract.py",
  "./labs/professional-scripts/vulnerability-triage.py",
  "./labs/professional-evidence/vulnerability-management/README.md",
  "./labs/professional-evidence/vulnerability-management/findings.csv",
  "./labs/professional-evidence/IR-2026-014/rules/README.md",
  "./labs/professional-evidence/IR-2026-014/rules/training-marker.yar",
  "./labs/professional-evidence/IR-2026-014/host/training-artifact.txt",
  "./labs/windows-ad/README.md",
  "./labs/windows-ad/EXERCISES.md",
  "./labs/windows-ad/network.xml",
  "./labs/windows-ad/scripts/cyberquest-ad-lab.sh",
  "./labs/windows-ad/scripts/Configure-DomainController.ps1",
  "./labs/windows-ad/scripts/Seed-DemoDirectory.ps1",
  "./labs/windows-ad/scripts/Join-WindowsClient.ps1",
  "./labs/windows-ad/scripts/Audit-Directory.ps1",
];

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    const requests = APP_FILES.map((file) => new Request(new URL(file, self.registration.scope), { cache: "reload" }));
    await cache.addAll(requests);
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(
      keys.filter((key) => (key.startsWith("fieldnotes-cyber-range-") || key.startsWith("cyberquest-offline-academy-")) && key !== CACHE_NAME)
        .map((key) => caches.delete(key))
    ))
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET" || new URL(event.request.url).origin !== self.location.origin) return;
  event.respondWith(
    caches.open(CACHE_NAME).then(async (cache) => {
      const cached = await cache.match(event.request);
      if (cached) return cached;
      try {
        const response = await fetch(event.request);
        if (response.ok) cache.put(event.request, response.clone());
        return response;
      } catch (error) {
        const fallback = await cache.match("./index.html");
        if (fallback && event.request.mode === "navigate") return fallback;
        throw error;
      }
    })
  );
});
