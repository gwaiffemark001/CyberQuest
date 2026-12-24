const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const root = path.resolve(__dirname, "..");
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
const worker = fs.readFileSync(path.join(root, "sw.js"), "utf8");
assert.match(html, /vendor\/xterm\/xterm\.css/);
assert.match(html, /vendor\/xterm\/xterm\.js/);
assert.match(html, /vendor\/xterm\/addon-fit\.js/);
const expectedOrder = ["course.js", "academy-curriculum.js", "python-curriculum.js", "career-paths.js", "content-packs.js", "range.js", "expert-track.js", "documentation.js", "command-challenges.js", "vendor/xterm/xterm.js", "vendor/xterm/addon-fit.js", "command-lab.js", "study-sequence.js", "app.js"];
let previous = -1;
for (const file of expectedOrder) {
  const position = html.indexOf(`src="${file}"`);
  assert.ok(position > previous, `${file} should load in dependency order`);
  previous = position;
}
const list = worker.match(/const APP_FILES = \[([\s\S]*?)\];/);
assert.ok(list, "Service worker asset list should exist");
const assets = [...list[1].matchAll(/"(\.\/[^"]+)"/g)].map((match) => match[1]);
assert.equal(new Set(assets).size, assets.length, "Cache.addAll paths must be unique");
const missing = assets.filter((asset) => !fs.existsSync(path.join(root, asset.replace(/^\.\//, ""))));
assert.deepEqual(missing, [], `Cached assets missing from package: ${missing.join(", ")}`);
assert.match(worker, /cyberquest-offline-academy-v21-r30/);
assert.match(worker, /new Request\(new URL\(file, self\.registration\.scope\), \{ cache: "reload" \}\)/, "Service-worker updates should bypass stale browser HTTP cache entries.");
assert.ok(assets.includes("./documentation.js"));
assert.ok(assets.includes("./expert-track.js"));
assert.ok(assets.includes("./career-resource-packs/README.md"));
assert.ok(assets.includes("./labs/web-security-lab/app.py"));
assert.ok(assets.includes("./labs/ranges/office-network/compose.yaml"));
assert.ok(assets.includes("./labs/ranges/blue-team-incident/compose.yaml"));
assert.ok(assets.includes("./labs/ranges/blue-team-incident/dashboard/server.py"));
assert.ok(assets.includes("./labs/ranges/blue-team-incident/events/events.json"));
assert.ok(assets.includes("./LEARNER_HANDBOOK.md"));
assert.ok(assets.includes("./study-sequence.js"));
assert.ok(assets.includes("./career-paths.js"));
assert.ok(assets.includes("./CAREER_PATHS_AND_RESOURCES.md"));
assert.ok(assets.includes("./V5_REVIEW_REPORT.md"));
assert.ok(assets.includes("./DOCUMENTATION_INDEX.md"));
assert.ok(!assets.includes("./START_HERE_FIRST.md"));
assert.ok(assets.includes("./COPILOT_SETUP_REQUIRED.md"));
assert.ok(assets.includes("./sidecar/README.md"));
assert.ok(assets.includes("./sidecar/cyberquest_sidecar.py"));
assert.ok(assets.includes("./vendor/xterm/xterm.js"));
assert.ok(assets.includes("./vendor/xterm/xterm.css"));
assert.ok(assets.includes("./vendor/xterm/addon-fit.js"));
assert.ok(assets.includes("./pyodide-worker.js"));
assert.ok(assets.includes("./vendor/pyodide/pyodide.js"));
assert.ok(assets.includes("./vendor/pyodide/pyodide.asm.js"));
assert.ok(assets.includes("./vendor/pyodide/pyodide.asm.wasm"));
assert.ok(assets.includes("./vendor/pyodide/python_stdlib.zip"));
assert.ok(assets.includes("./vendor/pyodide/pyodide-lock.json"));
assert.ok(assets.includes("./vendor/pyodide/LICENSE-MPL-2.0"));
assert.ok(assets.includes("./HOST_OS_GUIDE.md"));
assert.ok(assets.includes("./labs/PROFESSIONAL_REAL_WORLD_LABS.md"));
assert.ok(assets.includes("./labs/analyst-workstation/Dockerfile"));
assert.ok(!assets.includes("./labs/ranges/office-network/analyst/Dockerfile"));
assert.ok(!assets.includes("./labs/ranges/blue-team-incident/analyst/Dockerfile"));
assert.ok(assets.includes("./labs/analyst-workstation/README.md"));
assert.ok(assets.includes("./labs/professional-evidence/IR-2026-014/README.md"));
assert.ok(assets.includes("./labs/professional-evidence/IR-2026-014/logs/auth.log"));
assert.ok(assets.includes("./labs/professional-evidence/IR-2026-014/logs/nginx_access.log"));
assert.ok(assets.includes("./labs/professional-evidence/IR-2026-014/logs/application.jsonl"));
assert.ok(assets.includes("./labs/professional-evidence/IR-2026-014/network/IR-2026-014.pcap"));
assert.ok(assets.includes("./labs/professional-scripts/ssh-auth-summary.sh"));
assert.ok(assets.includes("./labs/professional-scripts/correlate-incident.py"));
assert.ok(assets.includes("./PROFESSIONAL_TOOLKIT.md"));
assert.ok(assets.includes("./PROFESSIONAL_PORTFOLIO_GUIDE.md"));
assert.ok(assets.includes("./labs/professional-workflows/README.md"));
assert.ok(assets.includes("./labs/professional-workflows/role-to-tool-matrix.md"));
assert.ok(assets.includes("./labs/professional-workflows/report-templates/security-finding.md"));
assert.ok(assets.includes("./labs/professional-workflows/report-templates/incident-report.md"));
assert.ok(assets.includes("./labs/professional-workflows/report-templates/chain-of-custody.csv"));
assert.ok(assets.includes("./labs/professional-workflows/report-templates/vulnerability-exception.md"));
assert.ok(assets.includes("./labs/professional-workflows/report-templates/cloud-iam-review.md"));
assert.ok(assets.includes("./labs/professional-workflows/portfolio-submission-checklist.md"));
assert.ok(assets.includes("./labs/professional-scripts/tool-inventory.py"));
assert.ok(assets.includes("./labs/professional-scripts/ioc-extract.py"));
assert.ok(assets.includes("./labs/professional-scripts/vulnerability-triage.py"));
assert.ok(assets.includes("./labs/professional-evidence/vulnerability-management/README.md"));
assert.ok(assets.includes("./labs/professional-evidence/vulnerability-management/findings.csv"));
assert.ok(assets.includes("./labs/professional-evidence/IR-2026-014/rules/README.md"));
assert.ok(assets.includes("./labs/professional-evidence/IR-2026-014/rules/training-marker.yar"));
assert.ok(assets.includes("./labs/professional-evidence/IR-2026-014/host/training-artifact.txt"));
for (const file of [
  "./labs/windows-ad/README.md",
  "./labs/windows-ad/EXERCISES.md",
  "./labs/windows-ad/network.xml",
  "./labs/windows-ad/scripts/cyberquest-ad-lab.sh",
  "./labs/windows-ad/scripts/Configure-DomainController.ps1",
  "./labs/windows-ad/scripts/Seed-DemoDirectory.ps1",
  "./labs/windows-ad/scripts/Join-WindowsClient.ps1",
  "./labs/windows-ad/scripts/Audit-Directory.ps1"
]) assert.ok(assets.includes(file), `Offline Windows/AD asset missing: ${file}`);
console.log(`Offline asset checks passed: dependency order and ${assets.length} cached paths verified.`);
