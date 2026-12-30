"use strict";
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");

const root=path.resolve(__dirname,"..");
const html=fs.readFileSync(path.join(root,"index.html"),"utf8");
const app=fs.readFileSync(path.join(root,"professional-academy.js"),"utf8");
const dataSource=fs.readFileSync(path.join(root,"professional-academy-data.js"),"utf8");
const worker=fs.readFileSync(path.join(root,"sw.js"),"utf8");
const index=fs.readFileSync(path.join(root,"DOCUMENTATION_INDEX.md"),"utf8");
const currentDocs=[
  "README.md",
  "LEARNER_HANDBOOK.md",
  "PROFESSIONAL_ACADEMY.md",
  "LAB_EXECUTION_GUIDE.md",
  "DOCUMENTATION_INDEX.md",
  "curriculum/README.md",
  "docs/PRIMARY_REFERENCES.md",
  "labs/web-security-lab/README.md",
  "labs/ranges/office-network/README.md",
  "labs/ranges/blue-team-incident/README.md",
  "labs/windows-ad/README.md",
  "labs/wireless/README.md"
];
const assetsMatch=worker.match(/const APP_FILES = \[([\s\S]*?)\n\];/);
assert.ok(assetsMatch,"The service worker must define an offline allow-list.");
const cached=new Set([...assetsMatch[1].matchAll(/"([^"]+)"/g)].map(m=>m[1]));
const linkPattern=/(?<!!)\[[^\]]*\]\(([^)]+)\)/g;

for(const relative of currentDocs){
  const absolute=path.join(root,relative);
  assert.ok(fs.existsSync(absolute),"Missing current documentation: "+relative);
  assert.ok(cached.has("./"+relative),"Current guide is not cached for offline use: "+relative);
  const contents=fs.readFileSync(absolute,"utf8");
  for(const match of contents.matchAll(linkPattern)){
    const destination=match[1].trim().split(/\s+/,1)[0].replace(/^<|>$/g,"");
    if(/^[a-z][a-z0-9+.-]*:/i.test(destination)||destination.startsWith("//"))continue;
    const local=decodeURIComponent(destination.split(/[?#]/,1)[0]);
    if(!local)continue;
    const target=path.resolve(path.dirname(absolute),local);
    assert.ok(target===root||target.startsWith(root+path.sep),relative+" links outside the package: "+destination);
    assert.ok(fs.existsSync(target),relative+" links to missing file: "+destination);
  }
}
for(const required of [
  "README.md","LEARNER_HANDBOOK.md","PROFESSIONAL_ACADEMY.md","LAB_EXECUTION_GUIDE.md",
  "curriculum/README.md","docs/PRIMARY_REFERENCES.md","labs/wireless/README.md"
])assert.ok(index.includes("./"+required),"Documentation index is missing "+required);

assert.ok(html.includes('src="professional-academy-data.js"'));
assert.ok(html.includes('src="professional-academy.js"'));
assert.ok(!html.includes('src="documentation.js"'));
assert.ok(app.includes("function references()"));
assert.ok(app.includes("function labs()"));
assert.ok(app.includes("labs/wireless/README.md"));
assert.ok(dataSource.includes('"title": "Wireless security assessment and Wi-Fi hardening"'));
assert.match(worker,/cyberquest-offline-academy-v22-r39/);
assert.doesNotMatch(index,/eight careers|old eight-career chooser/i);
console.log("Current documentation checks passed: learner guides, local links, wireless range and offline coverage.");
