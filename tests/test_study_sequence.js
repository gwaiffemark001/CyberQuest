const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const root = path.resolve(__dirname, "..");
global.window = global;
for (const file of ["course.js", "academy-curriculum.js", "python-curriculum.js", "career-paths.js", "study-sequence.js"]) {
  vm.runInThisContext(fs.readFileSync(path.join(root, file), "utf8"), { filename: file });
}

const sequence = CyberQuestStudySequence;
const foundationIds = CYBERQUEST_FOUNDATIONS.map(({ id }) => id);
const foundationSequence = sequence.buildDependencySequence(foundationIds, COURSE_MODULES);
assert.equal(foundationSequence.length, foundationIds.length, "The shared route should contain exactly the declared foundations.");
assert.deepEqual(foundationSequence.slice(0, foundationIds.length), foundationIds, "Foundation ordering should be explicit and stable.");

const moduleById = new Map(COURSE_MODULES.map((module) => [module.id, module]));
const positions = new Map(foundationSequence.map((id, index) => [id, index]));
for (const id of foundationSequence) {
  for (const prerequisite of moduleById.get(id).prerequisites || []) {
    assert.ok(positions.has(prerequisite), `${id} must include prerequisite ${prerequisite} in the foundation route.`);
    assert.ok(positions.get(prerequisite) < positions.get(id), `${prerequisite} must come before ${id}.`);
  }
}

for (const career of CYBERQUEST_CAREERS) {
  const careerSequence = sequence.buildDependencySequence(
    [...foundationIds, ...career.moduleIds],
    COURSE_MODULES
  );
  const careerPositions = new Map(careerSequence.map((id, index) => [id, index]));
  for (const id of careerSequence) {
    for (const prerequisite of moduleById.get(id).prerequisites || []) {
      assert.ok(careerPositions.has(prerequisite), `${career.id} must include prerequisite ${prerequisite} for ${id}.`);
      assert.ok(careerPositions.get(prerequisite) < careerPositions.get(id), `${career.id} must place ${prerequisite} before ${id}.`);
    }
  }
}

const empty = [];
assert.equal(sequence.firstIncomplete(foundationSequence, empty), foundationSequence[0]);
assert.equal(sequence.canOpen(foundationSequence, foundationSequence[0], empty, COURSE_MODULES), true);
assert.equal(sequence.canOpen(foundationSequence, foundationSequence[1], empty, COURSE_MODULES), false);
assert.equal(sequence.canOpen(foundationSequence, "path-web-foundations", empty, COURSE_MODULES), false);
const firstTwo = foundationSequence.slice(0, 2);
assert.equal(sequence.canOpen(foundationSequence, foundationSequence[0], firstTwo, COURSE_MODULES), true, "Completed lessons remain available for review.");
assert.equal(sequence.canOpen(foundationSequence, foundationSequence[2], firstTwo, COURSE_MODULES), true, "Only the next incomplete lesson should unlock.");
assert.equal(sequence.canOpen(foundationSequence, foundationSequence[3], firstTwo, COURSE_MODULES), false, "Future lessons remain locked.");
assert.equal(sequence.canOpen(foundationSequence, "not-in-this-route", firstTwo, COURSE_MODULES), false);
assert.throws(
  () => sequence.buildDependencySequence(["missing-module"], COURSE_MODULES),
  /missing module/
);
assert.throws(
  () => sequence.buildDependencySequence(
    ["cycle-a"],
    [{ id: "cycle-a", prerequisites: ["cycle-b"] }, { id: "cycle-b", prerequisites: ["cycle-a"] }]
  ),
  /cycle detected/
);

const app = fs.readFileSync(path.join(root, "app.js"), "utf8");
assert.match(app, /canOpenCourseModule/, "UI selection and assessment handlers must use sequence access checks.");
assert.match(app, /canOpenExpertModule/, "Expert module selection and assessment must use sequence access checks.");
console.log(`Study-sequence checks passed: ${foundationSequence.length} foundations, ${CYBERQUEST_CAREERS.length} dependency-closed career routes, prerequisite order, locking, review and cycle rejection.`);
