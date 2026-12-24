const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const path = require("node:path");
const root = path.resolve(__dirname, "..");
const window = {};
vm.runInNewContext(fs.readFileSync(path.join(root, "command-challenges.js"), "utf8"), { window });
const challenges = window.CYBERQUEST_EXTENDED_COMMANDS;
assert.equal(challenges.length, 117, "Expected the 117 additional authored challenges");
const ids = new Set();
for (const challenge of challenges) {
  assert.ok(!ids.has(challenge.id), `Duplicate id ${challenge.id}`);
  ids.add(challenge.id);
  for (const key of ["title", "objective", "command", "concept", "practice", "solution", "expected"]) assert.ok(challenge[key], `${challenge.id} missing ${key}`);
  assert.ok(challenge.hints.length >= 3, `${challenge.id} needs graduated hints`);
  assert.ok(challenge.accept.test(challenge.command), `${challenge.id} validator does not accept its suggested command`);
}
assert.equal(new Set(challenges.map((item) => item.id)).size, challenges.length);
console.log(`Command-content checks passed: ${challenges.length} additional challenges; 122 shown after dropping repeats after the 16 original and 3 system-information challenges.`);
