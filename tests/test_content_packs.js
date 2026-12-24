const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const path = require("node:path");
const root = path.resolve(__dirname, "..");
const store = new Map();
const window = { COURSE_MODULES: [] };
const sandbox = {
  window, console,
  localStorage: { getItem: (key) => store.get(key) || null, setItem: (key, value) => store.set(key, value) },
  Blob, URL, document: { createElement: () => ({ click() {}, set href(v) {}, set download(v) {} }) },
};
vm.runInNewContext(fs.readFileSync(path.join(root, "content-packs.js"), "utf8"), sandbox);
const api = window.CyberQuestContentPacks;
const validModule = {
  id: "test-intro", title: "Test module", level: "BEGINNER", time: "20 min", overview: "A test module for validation.",
  prerequisites: [], coverage: ["testing"],
  lessons: [{ title: "A first lesson", body: "A sufficiently long beginner explanation for test coverage.", layers: { simple: "A simple explanation that is long enough.", technical: "A technical explanation that is long enough.", professional: "A professional explanation that is long enough.", advanced: "An advanced explanation that is long enough." } }],
  practice: "Complete a small safe test.", question: "Which option is correct?", options: ["Correct", "Incorrect"], answer: 0, explanation: "The first option is correct for this test."
};

(async () => {
  assert.equal(api.validateModule(validModule), null);
  assert.equal(api.validatePack({ schemaVersion: 1, modules: [validModule] }, []).ok, true);
  assert.equal(api.validatePack({ schemaVersion: 2, modules: [validModule] }, []).ok, false);
  const missingPrerequisite = { ...validModule, prerequisites: ["not-installed"] };
  assert.equal(api.validatePack({ schemaVersion: 1, modules: [missingPrerequisite] }, []).ok, false, "Missing prerequisites are rejected");
  const first = { ...validModule, id: "cycle-one", prerequisites: ["cycle-two"] };
  const second = { ...validModule, id: "cycle-two", prerequisites: ["cycle-one"] };
  assert.equal(api.validatePack({ schemaVersion: 1, modules: [first, second] }, []).ok, false, "Circular prerequisites are rejected");
  const identical = api.validatePack({ schemaVersion: 1, modules: [validModule] }, [validModule]);
  assert.equal(identical.ok, true);
  assert.equal(identical.modules.length, 0, "Identical exported modules should be skipped during restore");
  assert.equal(identical.skipped, 1);
  const conflict = { ...validModule, overview: "A different version with the same ID." };
  assert.equal(api.validatePack({ schemaVersion: 1, modules: [conflict] }, [validModule]).ok, false, "Changed content with a duplicate ID is rejected");
  assert.ok(api.validateModule({ ...validModule, script: "alert(1)" }), "Executable fields are rejected");

  let result;
  await api.importFile({ size: 10, text: async () => JSON.stringify({ schemaVersion: 1, modules: [validModule] }) }, window.COURSE_MODULES, (value) => { result = value; });
  assert.equal(result.ok, true);
  assert.equal(result.count, 1);
  assert.equal(window.COURSE_MODULES[0].id, "test-intro");
  const stored = JSON.parse(store.get("cyberquest.content-packs.v1"));
  assert.equal(stored.length, 1, "Imported modules should persist locally");

  let rejected;
  await api.importFile({ size: 3 * 1024 * 1024, text: async () => "{}" }, window.COURSE_MODULES, (value) => { rejected = value; });
  assert.equal(rejected.ok, false, "Oversized packs must be rejected");
  console.log("Content-pack checks passed: schema validation, local import/persistence, safe restore, conflict checks, size limits and executable-field rejection verified.");
})().catch((error) => { console.error(error); process.exitCode = 1; });
