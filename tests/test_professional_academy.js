"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const root=path.resolve(__dirname,".."),window={};
vm.runInNewContext(fs.readFileSync(path.join(root,"professional-academy-data.js"),"utf8"),{window});
const d=window.CYBERQUEST_PRO_ACADEMY;
assert.ok(d);assert.equal(d.version,2);
assert.equal(d.paths.length,2,"Only two career paths may exist.");
assert.deepEqual(Array.from(d.paths,p=>p.id),["penetration-tester","soc-analyst"]);
assert.equal(d.paths[0].title,"Penetration Testing");assert.equal(d.paths[1].title,"SOC Analyst");
assert.equal(d.paths[0].modules.length,47,"Penetration Testing module positions must match the published route.");
assert.equal(d.paths[1].modules.length,19,"SOC Analyst module positions must match the published route.");
assert.equal(d.modules.length,58,"Shared foundations are counted once in the unique module total.");
assert.equal(d.modules.reduce((n,m)=>n+m.sections.length,0),116,"Every published module must have two lesson sections.");
assert.equal(d.pathCoverage.penetrationTester.length,28);
assert.equal(d.pathCoverage.socAnalyst.length,15);
assert.equal(d.pathCoverage.wifiSpecialisation.length,10);
const byId=new Map(d.modules.map(m=>[m.id,m]));assert.equal(byId.size,d.modules.length);
const shared=["security-foundations","linux-fundamentals","linux-admin-ssh","windows-ad-foundations","networking-foundations","web-requests-apis","python-security","bash-automation"];
for(const p of d.paths){for(const id of p.modules)assert.ok(byId.has(id),"Unknown module "+id);for(const id of shared)assert.ok(p.modules.includes(id),"Shared foundation missing from "+p.id+": "+id);}
for(const m of d.modules){
 assert.ok(m.title&&m.summary&&m.duration&&m.tools.length);assert.equal(m.sections.length,2);
 for(const s of m.sections){assert.ok(s.theory.length>50&&s.deepDive.length>50);assert.ok((typeof s.workflow==="string"&&s.workflow.trim().length>=3)||(Array.isArray(s.workflow)&&s.workflow.length>=1&&s.workflow.every(x=>typeof x==="string"&&x.trim().length>=3)),"Workflow must be a non-empty instruction string or an array of instruction strings: "+s.id);assert.ok(s.commands.length>=1);for(const c of s.commands)assert.ok(c.command&&c.environment&&c.purpose&&c.expected&&c.boundary&&Array.isArray(c.options));assert.equal(s.quiz.choices.length,4);assert.ok(s.quiz.correct>=0&&s.quiz.correct<s.quiz.choices.length);assert.ok(s.practice&&s.defender);}
 assert.equal(m.assessment.choices.length,4);assert.ok(m.assessment.correct>=0&&m.assessment.correct<m.assessment.choices.length);assert.ok(m.deliverable.length>20);
}
assert.equal(byId.get("common-applications").sections.length,2,"Common applications must have both lesson sections.");
assert.ok(byId.get("common-applications").sections.some(s=>s.id==="middleware-config-review"));
assert.ok(!byId.has("purple-team-capstone"));assert.ok(!d.paths.some(p=>/core|purple/i.test(p.id)));
const html=fs.readFileSync(path.join(root,"index.html"),"utf8");
for(const v of ["professional-academy-data.js","professional-academy.js","professional-academy.css"])assert.ok(html.includes(v));
for(const legacy of ["command-challenges.js","command-lab.js","xterm.js","addon-fit.js"])assert.ok(!html.includes(legacy),"Legacy shell/simulator asset remains loaded: "+legacy);
const app=fs.readFileSync(path.join(root,"professional-academy.js"),"utf8");
for(const marker of ["penetration-tester","soc-analyst","RUN THIS YOURSELF","data-section-complete","data-module-pass","localStorage","127.0.0.1:8088","labs/wireless/README.md","workflowSteps=Array.isArray(s.workflow)","workflowSteps.map"])assert.ok(app.includes(marker),"Missing application behaviour: "+marker);
for(const legacy of ["core-operator-skills","purple-team-integration","command-gym","isolatedTerminalUI","terminalRuntime","/api/v1/capabilities","sidecarRequest","CYBERQUEST_COMMAND_GYM"])assert.ok(!app.includes(legacy),"Legacy learner experience remains: "+legacy);
const css=fs.readFileSync(path.join(root,"professional-academy.css"),"utf8");assert.match(css,/@media/);assert.doesNotMatch(css,/@import\s+url\(/);
console.log("Professional Academy checks passed: two careers, shared foundations, HTB coverage maps, structured lessons and learner-run terminal commands.");
