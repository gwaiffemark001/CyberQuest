const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const window = {};
const context = vm.createContext({ window });
for (const file of ["course.js", "academy-curriculum.js", "career-paths.js", "study-sequence.js"]) {
  vm.runInContext(fs.readFileSync(path.join(root, file), "utf8"), context, { filename: file });
}
const foundations = window.CYBERQUEST_FOUNDATIONS;
const modules = window.COURSE_MODULES;
assert.equal(foundations.length, 12, "The shared foundation route must contain 12 ordered checkpoints.");
const ordered = window.CyberQuestStudySequence.buildDependencySequence(foundations.map((item) => item.id), modules);
assert.deepEqual(Array.from(ordered), foundations.map((item) => item.id),
  "The displayed shared foundation syllabus must match prerequisite order.");
for (const [index, item] of foundations.entries()) {
  const module = modules.find((entry) => entry.id === item.id);
  assert.ok(module, `Foundation ${index + 1} must resolve to a course module.`);
  assert.ok(module.title && module.lessons.length > 0 && module.time,
    `Foundation ${index + 1} must have a title, lessons and time estimate.`);
  assert.ok(item.phase && item.why, `Foundation ${index + 1} must explain where it fits and why it matters.`);
}
assert.equal(window.CyberQuestStudySequence.canOpen(ordered, foundations[0].id, [], modules), true);
assert.equal(window.CyberQuestStudySequence.canOpen(ordered, foundations[1].id, [], modules), false,
  "Later modules remain locked until the first checkpoint is completed.");
assert.equal(window.CyberQuestStudySequence.canOpen(ordered, foundations[1].id, [foundations[0].id], modules), true);

const indexHtml = fs.readFileSync(path.join(root, "index.html"), "utf8");
const app = fs.readFileSync(path.join(root, "app.js"), "utf8");
const styles = fs.readFileSync(path.join(root, "styles.css"), "utf8");
const navigation = indexHtml.slice(indexHtml.indexOf('<nav class="main-nav"'), indexHtml.indexOf("</nav>"));
assert.ok(navigation.indexOf('data-nav="sequence"') < navigation.indexOf('data-nav="home"'),
  "The Study plan must be the first navigation destination.");
for (const group of ["START HERE", "CHOOSE YOUR PATH", "PRACTICE WHAT YOU LEARN", "REFERENCE LIBRARY", "YOUR PROGRESS", "ADVANCED"]) {
  assert.ok(navigation.includes(group), `Navigation must visibly group ${group}.`);
}
assert.ok(navigation.includes('data-nav="commandlab"') && navigation.includes("Linux Command Gym"));
assert.match(app, /sequence-foundation-outline/);
assert.match(app, /data-sequence-module/);
assert.match(app, /first foundation module marked NEXT/);
assert.match(app, /window\.CYBERQUEST_COMMAND_REFERENCE\?\.explain\(commandText\)/);
assert.match(app, /inline-command-flag-help/);
assert.match(app, /optionSource \? \(window\.CYBERQUEST_COMMAND_REFERENCE\?\.renderNotes/);
assert.match(styles, /\.sequence-module-row/);
assert.match(styles, /grid-template-columns: minmax\(0,1fr\) auto minmax\(0,1fr\) auto minmax\(0,1fr\) auto minmax\(0,1fr\) auto minmax\(0,1fr\) auto minmax\(0,1fr\)/);

assert.match(app, /function canOpenCourseLesson/);
assert.match(app, /lesson-ready-check/);
assert.match(app, /I understand this lesson — mark it complete/);
assert.match(app, /Complete this lesson to unlock Next/);
assert.match(app, /data-course-practice/);
assert.match(app, /Complete the topic practice first/);
assert.match(app, /MODULE_LAB_GUIDANCE/);
assert.match(app, /renderModuleLabGuidance/);
assert.match(app, /LAB/);
assert.match(app, /lab-practice-route/);
assert.match(app, /completedPractice/);
assert.match(app, /LAB PREREQUISITE MET/);
assert.match(styles, /\.lesson-ready-check/);
assert.match(styles, /\.course-practice-flow/);
assert.match(styles, /\.module-lab-readiness/);

console.log("Learning organization checks passed: 12 visible ordered modules, gated progression, grouped navigation and command-option callouts.");
