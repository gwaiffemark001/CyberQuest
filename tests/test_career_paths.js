const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const root = path.resolve(__dirname, "..");
global.window = global;
for (const file of ["course.js", "academy-curriculum.js", "python-curriculum.js", "career-paths.js"]) {
  vm.runInThisContext(fs.readFileSync(path.join(root, file), "utf8"), { filename: file });
}

assert.equal(CYBERQUEST_FOUNDATIONS.length, 12, "twelve shared foundation checkpoints should be declared");
assert.equal(new Set(CYBERQUEST_FOUNDATIONS.map((item) => item.id)).size, 12, "foundation IDs must be unique");
for (const foundation of CYBERQUEST_FOUNDATIONS) {
  assert.ok(COURSE_MODULES.some((module) => module.id === foundation.id), `missing foundation module ${foundation.id}`);
  assert.ok(foundation.why.length > 30, `${foundation.id} should explain why it belongs in the common core`);
}

assert.equal(CYBERQUEST_CAREERS.length, 8, "eight specialist careers should be available");
assert.equal(new Set(CYBERQUEST_CAREERS.map((career) => career.id)).size, 8, "career IDs must be unique");
for (const career of CYBERQUEST_CAREERS) {
  assert.ok(career.name && career.summary && career.suits && career.challenges, `${career.id} needs a role explanation`);
  assert.ok(career.dayToDay.length >= 3, `${career.id} needs typical responsibility examples`);
  assert.ok(career.skills.length >= 5, `${career.id} needs a skills map`);
  assert.ok(career.tools.length >= 4, `${career.id} needs practical tool exposure`);
  assert.ok(career.practice.length >= 5, `${career.id} needs at least five sequenced practical stages`);
  assert.ok(career.practice.every((stage) => stage.task && stage.evidence && stage.app), `${career.id} practice must define task, evidence and CyberQuest starting point`);
  assert.ok(career.projects.length >= 5, `${career.id} needs at least five portfolio project ideas`);
  assert.ok(career.resources.length >= 6, `${career.id} needs at least six curated learning resources`);
  for (const moduleId of career.moduleIds) {
    assert.ok(COURSE_MODULES.some((module) => module.id === moduleId), `${career.id} references unknown module ${moduleId}`);
  }
  for (const resource of career.resources) {
    assert.ok(resource.url.startsWith("https://"), `${career.id} resource must use HTTPS: ${resource.title}`);
    assert.ok(resource.title && resource.provider && resource.access && resource.level && resource.purpose && resource.howToUse, `${career.id} resource ${resource.title} needs guidance fields`);
  }
  for (const tool of career.tools) {
    const guide = CYBERQUEST_TOOL_GUIDES[tool];
    assert.ok(guide, `${career.id} tool needs a beginner guide: ${tool}`);
    assert.ok(guide.what && guide.start && guide.safe, `${career.id} tool guide incomplete: ${tool}`);
  }
}

const app = fs.readFileSync(path.join(root, "app.js"), "utf8");
assert.match(app, /renderLearningPath\("foundations"\)/, "foundation view should be separate");
assert.match(app, /renderLearningPath\("career"\)/, "career workspace should be separate");
assert.match(app, /renderCareerPractice\(/, "career workspace should render practice guidance");
assert.match(app, /renderResourcesHub/, "dedicated resource view should exist");
assert.match(app, /renderLabsHub/, "dedicated labs hub should exist");
console.log(`Career-path checks passed: ${CYBERQUEST_FOUNDATIONS.length} foundations, ${CYBERQUEST_CAREERS.length} careers, ${CYBERQUEST_CAREERS.reduce((n, c) => n + c.resources.length, 0)} resources, ${CYBERQUEST_CAREERS.reduce((n, c) => n + c.practice.length, 0)} practice stages, and ${Object.keys(CYBERQUEST_TOOL_GUIDES).length} tool guides.`);
