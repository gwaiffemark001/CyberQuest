"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const root=path.resolve(__dirname,".."),window={};
vm.runInNewContext(fs.readFileSync(path.join(root,"professional-academy-data.js"),"utf8"),{window});
const d=window.CYBERQUEST_PRO_ACADEMY;
const html=fs.readFileSync(path.join(root,"index.html"),"utf8");
const app=fs.readFileSync(path.join(root,"professional-academy.js"),"utf8");
assert.ok(d);
assert.deepEqual(Array.from(d.paths,p=>p.id),["penetration-tester","soc-analyst"]);
assert.equal(d.paths[0].modules.length,47);
assert.equal(d.paths[1].modules.length,19);
const shared=["security-foundations","linux-fundamentals","linux-admin-ssh","windows-ad-foundations","networking-foundations","web-requests-apis","python-security","bash-automation"];
const ids=new Set(d.modules.map(m=>m.id));
for(const pathInfo of d.paths){
  for(const id of pathInfo.modules)assert.ok(ids.has(id),"Unknown module "+id);
  for(const id of shared)assert.ok(pathInfo.modules.includes(id),"Shared foundation missing in "+pathInfo.id+": "+id);
}
assert.equal(d.modules.length,58);
assert.equal(d.modules.reduce((n,m)=>n+m.sections.length,0),116);
assert.ok(!d.paths.some(p=>/core|purple/i.test(p.id)));
assert.ok(!d.modules.some(m=>/core operator|purple.?team/i.test(m.title)));
assert.ok(html.indexOf('src="professional-academy-data.js"')<html.indexOf('src="professional-academy.js"'));
for(const old of ["data-nav=\"careerhub\"","data-nav=\"expert\"","data-nav=\"foundations\""])assert.ok(!html.includes(old));
for(const marker of ["function available(id)","function pathView(id)","function canOpen(m,index)","function quiz(","data-section-complete","data-module-pass","Export progress JSON"])assert.ok(app.includes(marker),"Missing current learner-flow behaviour: "+marker);
for(const legacy of ["command-gym","window.CYBERQUEST_COMMAND_GYM","completePath(\"core-operator-skills\")","isolatedTerminalUI","terminalRuntime"])assert.ok(!app.includes(legacy),"Legacy UI behaviour remains: "+legacy);
console.log("Learning organization checks passed: two careers, eight shared foundations, ordered modules and checkpoint progression.");
