"use strict";

const assert = require("node:assert/strict");
const { spawnSync } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");

const projectRoot = path.resolve(__dirname, "..");
const outputRoot = path.join(projectRoot, "dist-desktop");
const build = spawnSync(
  process.execPath,
  ["scripts/build-desktop-frontend.js"],
  { cwd: projectRoot, encoding: "utf8" }
);

assert.equal(build.status, 0, build.stderr || build.stdout);

const serviceWorker = fs.readFileSync(path.join(projectRoot, "sw.js"), "utf8");
const tauriConfig = JSON.parse(fs.readFileSync(path.join(projectRoot, "src-tauri/tauri.conf.json"), "utf8"));
const expectedResources = {
  "../sidecar/": "sidecar/",
  "../labs/ranges/": "labs/ranges/",
  "../labs/web-security-lab/": "labs/web-security-lab/",
  "../labs/analyst-workstation/": "labs/analyst-workstation/",
  "../labs/professional-evidence/": "labs/professional-evidence/",
  "../labs/professional-scripts/": "labs/professional-scripts/",
  "../labs/real-world/evidence/auth-incident/": "labs/real-world/evidence/auth-incident/",
  "../labs/real-world/scripts/": "labs/real-world/scripts/",
  "../labs/windows-ad/": "labs/windows-ad/",
  "../labs/wireless/": "labs/wireless/"
};
assert.deepEqual(tauriConfig.bundle.resources, expectedResources);
for (const resourcePath of Object.values(tauriConfig.bundle.resources)) {
  assert.ok(fs.statSync(path.join(projectRoot, resourcePath)).isDirectory(), `Missing Tauri resource directory: ${resourcePath}`);
}
assert.equal(tauriConfig.app.withGlobalTauri, true);
assert.deepEqual(tauriConfig.bundle.linux.deb.depends, ["python3", "bubblewrap"]);
const appFilesMatch = serviceWorker.match(/const APP_FILES = \[([\s\S]*?)\n\];/);
assert.ok(appFilesMatch, "The offline asset allow-list must exist.");

const assets = [...appFilesMatch[1].matchAll(/"([^"]+)"/g)]
  .map((match) => match[1])
  .filter((asset) => asset !== "./");

for (const asset of assets) {
  const relativeAsset = asset.replace(/^\.\//, "");
  const source = fs.readFileSync(path.join(projectRoot, relativeAsset));
  const packaged = fs.readFileSync(path.join(outputRoot, relativeAsset));
  if (asset === "./index.html") {
    const marker = '<meta name="cyberquest-runtime" content="desktop">';
    assert.match(packaged.toString("utf8"), new RegExp(marker.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
    const expectedDesktopIndex = source.toString("utf8").replace(
      "  </head>",
      `  ${marker}\n  </head>`
    );
    assert.equal(packaged.toString("utf8"), expectedDesktopIndex);
  } else {
    assert.deepEqual(packaged, source, `${asset} must be copied without modification.`);
  }
}

assert.ok(assets.includes("./index.html"));
assert.ok(assets.includes("./professional-academy.js"));
assert.ok(assets.includes("./professional-academy-data.js"));
assert.ok(assets.includes("./labs/wireless/README.md"));
assert.ok(!fs.existsSync(path.join(outputRoot, "node_modules")));
assert.ok(!fs.existsSync(path.join(outputRoot, ".git")));
console.log(`Desktop asset test passed (${assets.length} allow-listed files).`);
