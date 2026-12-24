const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const root = path.resolve(__dirname, "..");
const window = {};
vm.runInNewContext(fs.readFileSync(path.join(root, "expert-track.js"), "utf8"), { window });
const data = window.CYBERQUEST_EXPERT_TRACK;
assert.ok(data, "Expert Track data must be loaded");
assert.equal(data.levels.length, 5, "Expert Track must have five progression levels");
assert.ok(data.modules.length >= 20, "Expert Track must contain substantial expert content");
const ids = new Set(data.modules.map((item) => item.id));
assert.equal(ids.size, data.modules.length, "Expert module IDs must be unique");
for (const item of data.modules) {
  for (const field of ["id", "level", "title", "summary", "prereq", "teaching", "workflow", "lab", "evidence", "pass", "assessment"]) {
    assert.ok(item[field] !== undefined, `${item.id} must include ${field}`);
  }
  for (const layer of ["simple", "technical", "professional", "advanced"]) {
    assert.ok(item.teaching[layer] && item.teaching[layer].length > 80, `${item.id} needs substantive ${layer} teaching`);
  }
  assert.ok(item.workflow.length >= 3, `${item.id} needs a practical workflow`);
  assert.ok(item.evidence.length >= 2, `${item.id} needs evidence requirements`);
  assert.ok(item.pass.length >= 2, `${item.id} needs pass criteria`);
  assert.ok(item.assessment.options.length >= 3, `${item.id} needs an assessment`);
  assert.ok(item.assessment.answer >= 0 && item.assessment.answer < item.assessment.options.length, `${item.id} answer index must be valid`);
}
const careerSource = fs.readFileSync(path.join(root, "career-paths.js"), "utf8");
const careerWindow = {};
vm.runInNewContext(careerSource, { window: careerWindow });
const careerIds = new Set((careerWindow.CYBERQUEST_CAREERS || []).map((career) => career.id));
assert.deepEqual(new Set(Object.keys(data.careerRoutes)), careerIds, "Expert route mapping must cover every installed career");
for (const [careerId, route] of Object.entries(data.careerRoutes)) {
  assert.ok(route.length >= 6, `${careerId} should have a meaningful expert sequence`);
  for (const id of route) assert.ok(ids.has(id), `${careerId} references missing expert module ${id}`);
  const pack = data.offlineResourceFiles[careerId];
  assert.ok(pack && fs.existsSync(path.join(root, pack.replace(/^\.\//, ""))), `${careerId} offline handbook must exist`);
}
console.log(`Expert Track checks passed: ${data.levels.length} levels, ${data.modules.length} modules, ${careerIds.size} mapped and resourced career routes.`);
