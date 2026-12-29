"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const root=path.resolve(__dirname,".."),window={};
vm.runInNewContext(fs.readFileSync(path.join(root,"professional-academy-data.js"),"utf8"),{window});
const d=window.CYBERQUEST_PRO_ACADEMY;
assert.ok(d);assert.equal(d.version,1);assert.equal(d.paths.length,4);
assert.deepEqual(Array.from(d.paths,p=>p.id),["core-operator-skills","penetration-tester","soc-analyst","purple-team-integration"]);
const byId=new Map(d.modules.map(m=>[m.id,m]));
assert.equal(byId.size,35);assert.equal(d.modules.reduce((n,m)=>n+m.sections.length,0),70);
assert.deepEqual(Array.from(d.paths,p=>p.modules.length),[8,15,11,1]);
assert.equal(d.paths[1].title,"Penetration Tester");assert.equal(d.paths[2].title,"SOC Analyst");
assert.equal(d.paths[3].modules[0],"purple-team-capstone");
for(const p of d.paths){const seen=new Set();for(const id of p.modules){assert.ok(byId.has(id));assert.ok(!seen.has(id));seen.add(id);}}
for(const m of d.modules){assert.ok(m.title&&m.summary&&m.duration&&m.tools.length);assert.equal(m.sections.length,2);for(const s of m.sections){assert.ok(s.theory.length>50&&s.deepDive.length>50);assert.ok(s.workflow.length>=3);assert.ok(s.commands.length>=1);for(const c of s.commands)assert.ok(c.command&&c.environment&&c.purpose&&c.expected&&c.boundary&&Array.isArray(c.options));assert.equal(s.quiz.choices.length,4);assert.ok(s.quiz.correct>=0&&s.quiz.correct<s.quiz.choices.length);assert.ok(s.practice&&s.defender);}assert.equal(m.assessment.choices.length,4);assert.ok(m.assessment.correct>=0&&m.assessment.correct<m.assessment.choices.length);assert.ok(m.deliverable.length>20);}
assert.deepEqual(Array.from(d.paths[1].modules),["pentest-methodology","assessment-setup","nmap-enumeration","service-enumeration","web-proxy","web-recon-ffuf","traffic-assessment","web-auth-access","injection-sqlmap","web-vulnerability-classes","password-auditing","linux-privilege","active-directory-testing","wireless-assessment","pentest-reporting"]);
assert.deepEqual(Array.from(d.paths[2].modules),["soc-operations","soc-linux-telemetry","soc-windows-telemetry","siem-investigations","network-analysis-zeek","ids-suricata","threat-hunting","detection-engineering","malware-forensics","vulnerability-management","incident-response-capstone"]);
assert.ok(d.pairings.length>=10);
for(const x of d.pairings)assert.ok(byId.has(x.offensive)&&byId.has(x.defensive));
const html=fs.readFileSync(path.join(root,"index.html"),"utf8");
for(const v of ["professional-academy-data.js","professional-academy.js","professional-academy.css"])assert.ok(html.includes(v));
for(const legacy of ["career-paths.js","academy-curriculum.js","study-sequence.js",'src="app.js"'])assert.ok(!html.includes(legacy),"Old app script must not be loaded: "+legacy);
const app=fs.readFileSync(path.join(root,"professional-academy.js"),"utf8");
for(const marker of ["isolatedTerminalUI","/api/v1/capabilities","data-sidecar-connect","data-terminal-start","terminal-host","core-operator-skills","penetration-tester","soc-analyst","purple-team-integration","Complete Core Operator Skills before starting a career path","Complete the previous lesson first","data-section-complete","data-module-pass","localStorage","127.0.0.1:8088","labs/windows-ad/README.md","command-gym","CYBERQUEST_COMMAND_GYM","122 progressive command-line challenges"])assert.ok(app.includes(marker),"Missing application behaviour: "+marker);
const css=fs.readFileSync(path.join(root,"professional-academy.css"),"utf8");
assert.match(css,/@media/);assert.doesNotMatch(css,/@import\s+url\(/);
console.log("Professional Academy checks passed: 35 modules, 70 lessons, two specialist paths, gates, command practice and local/offline entry point.");
