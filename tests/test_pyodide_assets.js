const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const packageJson = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"));
const lock = JSON.parse(fs.readFileSync(path.join(root, "package-lock.json"), "utf8"));
const worker = fs.readFileSync(path.join(root, "pyodide-worker.js"), "utf8");
const app = fs.readFileSync(path.join(root, "app.js"), "utf8");
const license = fs.readFileSync(path.join(root, "vendor/pyodide/LICENSE-MPL-2.0"), "utf8");

assert.equal(packageJson.dependencies.pyodide, "0.29.3");
assert.equal(lock.packages["node_modules/pyodide"].version, "0.29.3");
for (const asset of [
  "pyodide-worker.js",
  "vendor/pyodide/pyodide.js",
  "vendor/pyodide/pyodide.asm.js",
  "vendor/pyodide/pyodide.asm.wasm",
  "vendor/pyodide/python_stdlib.zip",
  "vendor/pyodide/pyodide-lock.json",
  "vendor/pyodide/LICENSE-MPL-2.0",
  "vendor/pyodide/NOTICE.md"
]) {
  assert.ok(fs.existsSync(path.join(root, asset)), `Missing offline Pyodide asset: ${asset}`);
}
assert.ok(fs.statSync(path.join(root, "vendor/pyodide/pyodide.asm.wasm")).size > 8_000_000);
assert.match(worker, /new URL\("\.\/vendor\/pyodide\/"/);
assert.match(worker, /jsglobals:\s*Object\.create\(null\)/);
assert.match(worker, /runPythonAsync/);
assert.match(worker, /pyodide\.FS\.writeFile/);
assert.doesNotMatch(worker, /cdn\.jsdelivr\.net|https?:\/\/cdn\./i);
assert.match(app, /Offline browser Python \(WebAssembly\)/);
assert.match(app, /worker\?\.terminate\(\)/);
assert.match(app, /pyodideRunner\.timeoutId/);
assert.match(license, /Mozilla Public License Version 2\.0/);

console.log("Pyodide asset checks passed: pinned runtime, offline worker files, license, bounded UI and worker termination are present.");
