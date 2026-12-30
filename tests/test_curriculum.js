"use strict";
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const root=path.resolve(__dirname,"..");
const data=JSON.parse(fs.readFileSync(path.join(root,"data/curriculum.json"),"utf8"));

assert.deepEqual(data.paths.map(p=>p.id),["pentest","soc"]);
assert.equal(data.modules.length,33);
assert.equal(data.shared_foundation_ids.length,9);
assert.deepEqual(data.paths.map(p=>p.modules.length),[21,21]);

const ids=new Set(data.modules.map(m=>m.id));
assert.equal(ids.size,data.modules.length);
const foundations=new Set(data.shared_foundation_ids);
for(const pathInfo of data.paths){
  assert.ok(foundations.size>0);
  assert.ok([...foundations].every(id=>pathInfo.modules.includes(id)));
  assert.ok(pathInfo.modules.every(id=>ids.has(id)));
}
for(const module of data.modules){
  assert.ok(module.summary && module.summary.length>20,module.id+" missing summary");
  assert.equal(module.sections.length,3,module.id+" must have three lessons");
  assert.ok((ROOT => fs.existsSync(path.join(root,ROOT)))(module.doc),module.doc);
  const doc=fs.readFileSync(path.join(root,module.doc),"utf8");
  assert.ok(doc.length>2500,module.id+" lesson content too short");
  for(const required of ["Learning outcomes","Technical model","Lesson 1","Lesson 2","Lesson 3","Command walkthrough","Guided practical","Independent task","Defensive","Evidence","cleanup"]){
    assert.ok(doc.toLowerCase().includes(required.toLowerCase()),module.id+" missing "+required);
  }
  const q=module.checkpoint;
  assert.ok(q.choices.length>=4);
  assert.ok(q.answer>=0&&q.answer<q.choices.length);
  assert.ok(q.explanation.length>20);
}
assert.ok(!JSON.stringify(data).toLowerCase().includes("core-operator-career"));
assert.ok(!JSON.stringify(data).toLowerCase().includes("purple-team-path"));
console.log("Curriculum checks passed: two paths, nine shared foundations, 33 modules and 99 lesson sections.");
