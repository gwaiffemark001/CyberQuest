const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const path = require("node:path");
const root = path.resolve(__dirname, "..");
const window = {};
const context = vm.createContext({ window, console });
for (const file of ["course.js", "academy-curriculum.js", "python-curriculum.js"]) {
  vm.runInContext(fs.readFileSync(path.join(root, file), "utf8"), context, { filename: file });
}
const modules = window.COURSE_MODULES;
assert.equal(modules.length, 26, "Expected 10 original modules plus 15 academy paths plus Python path");
assert.equal(window.ACADEMY_PATHS.length, 15);
assert.ok(window.ACADEMY_GLOSSARY.length >= 70, "Glossary should have broad baseline coverage");
const ids = new Set();
const positions = new Map(modules.map((module, index) => [module.id, index]));
let lessonCount = 0;
for (const module of modules) {
  assert.ok(!ids.has(module.id), `Duplicate module id ${module.id}`);
  ids.add(module.id);
  assert.ok(module.title && module.overview && module.practice && module.question && module.options?.length >= 2);
  assert.ok(Number.isInteger(module.answer) && module.answer >= 0 && module.answer < module.options.length);
  assert.ok(Array.isArray(module.lessons) && module.lessons.length > 0);
  for (const prerequisite of module.prerequisites || []) {
    assert.ok(positions.has(prerequisite), `${module.id} has missing prerequisite ${prerequisite}`);
    assert.ok(positions.get(prerequisite) < positions.get(module.id), `${module.id} appears before prerequisite ${prerequisite}`);
  }
  for (const lesson of module.lessons) {
    lessonCount += 1;
    assert.ok(lesson.title && (lesson.body || lesson.layers?.simple));
    if (lesson.layers) for (const level of ["simple", "technical", "professional", "advanced"]) {
      assert.ok(typeof lesson.layers?.[level] === "string" && lesson.layers[level].length > 20, `${module.id}/${lesson.title} missing ${level} layer`);
    }
  }
}
const python = modules.find((item) => item.id === "path-python-security");
assert.ok(python.coverage.length >= 40);
assert.ok(python.projects.length >= 8);
console.log(`Curriculum checks passed: ${modules.length} paths, ${lessonCount} lessons, ${window.ACADEMY_GLOSSARY.length} glossary terms.`);
