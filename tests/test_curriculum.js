const assert = require("node:assert/strict");
const { execFileSync, spawnSync } = require("node:child_process");
const fs = require("node:fs");
const vm = require("node:vm");
const path = require("node:path");
const os = require("node:os");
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
const pythonExamples = modules.flatMap((module) => module.lessons
  .map((lesson) => ({ module, lesson, example: lesson.example }))
  .filter(({ example }) => example?.script?.language === "python"));
assert.ok(pythonExamples.length >= 14, "Code-focused Python lessons should provide complete runnable examples.");
const bashExamples = modules.flatMap((module) => module.lessons
  .map((lesson) => ({ module, lesson, example: lesson.example }))
  .filter(({ example }) => example?.script?.language === "bash"));
assert.ok(bashExamples.length >= 2, "Code-focused Linux lessons should provide complete runnable shell examples.");
const powershellExamples = modules.flatMap((module) => module.lessons
  .map((lesson) => ({ module, lesson, example: lesson.example }))
  .filter(({ example }) => example?.script?.language === "powershell"));
const exampleRoot = fs.mkdtempSync(path.join(os.tmpdir(), "cyberquest-worked-examples-"));
try {
  for (const { module, lesson, example } of [...pythonExamples, ...bashExamples]) {
    const directory = path.join(exampleRoot, `${module.id}-${lesson.title.replace(/[^a-z0-9]+/gi, "-")}`);
    fs.mkdirSync(directory, { recursive: true });
    for (const file of example.files || []) {
      const destination = path.join(directory, file.path);
      fs.mkdirSync(path.dirname(destination), { recursive: true });
      fs.writeFileSync(destination, file.content, "utf8");
    }
    const scriptPath = path.join(directory, example.script.path);
    fs.mkdirSync(path.dirname(scriptPath), { recursive: true });
    fs.writeFileSync(scriptPath, example.script.content, "utf8");
    const interpreter = example.script.language === "python" ? "python3" : "bash";
    const output = execFileSync(interpreter, [scriptPath], { cwd: directory, encoding: "utf8", timeout: 5000 });
    assert.equal(output.trimEnd(), example.output.trimEnd(), `${module.id}/${lesson.title} output should match its example.`);
    for (const artifact of example.artifacts || []) {
      const artifactPath = path.join(directory, artifact.path);
      assert.equal(fs.readFileSync(artifactPath, "utf8"), artifact.content, `${module.id}/${lesson.title} should create ${artifact.path}.`);
    }
  }
  let powershellUnavailable = false;
  for (const { module, lesson, example } of powershellExamples) {
    const directory = path.join(exampleRoot, `${module.id}-${lesson.title.replace(/[^a-z0-9]+/gi, "-")}`);
    fs.mkdirSync(directory, { recursive: true });
    for (const file of example.files || []) {
      const destination = path.join(directory, file.path);
      fs.mkdirSync(path.dirname(destination), { recursive: true });
      fs.writeFileSync(destination, file.content, "utf8");
    }
    const scriptPath = path.join(directory, example.script.path);
    fs.writeFileSync(scriptPath, example.script.content, "utf8");
    const executable = process.platform === "win32" ? "powershell.exe" : "pwsh";
    const result = spawnSync(executable, ["-NoProfile", "-ExecutionPolicy", "RemoteSigned", "-File", scriptPath], {
      cwd: directory, encoding: "utf8", timeout: 5000
    });
    if (result.error?.code === "ENOENT") {
      powershellUnavailable = true;
      continue;
    }
    assert.ifError(result.error);
    assert.equal(result.status, 0, `${module.id}/${lesson.title} PowerShell example should exit successfully.`);
    assert.equal(result.stdout.trimEnd(), example.output.trimEnd(), `${module.id}/${lesson.title} PowerShell output should match.`);
  }
  if (powershellExamples.length && powershellUnavailable) {
    console.log("PowerShell examples not executed: PowerShell is unavailable in this environment.");
  }
} finally {
  fs.rmSync(exampleRoot, { recursive: true, force: true });
}
console.log(`Curriculum checks passed: ${modules.length} paths, ${lessonCount} lessons, ${window.ACADEMY_GLOSSARY.length} glossary terms.`);
