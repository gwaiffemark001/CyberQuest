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
assert.deepEqual(tauriConfig.bundle.resources, {
  "../sidecar/": "sidecar/",
  "../labs/ranges/": "labs/ranges/"
});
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
assert.ok(assets.includes("./app.js"));
assert.ok(!fs.existsSync(path.join(outputRoot, "node_modules")));
assert.ok(!fs.existsSync(path.join(outputRoot, ".git")));
console.log(`Desktop asset test passed (${assets.length} allow-listed files).`);
