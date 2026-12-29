"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const root=path.resolve(__dirname,".."),html=fs.readFileSync(path.join(root,"index.html"),"utf8"),app=fs.readFileSync(path.join(root,"professional-academy.js"),"utf8"),data=fs.readFileSync(path.join(root,"professional-academy-data.js"),"utf8");
assert.ok(html.indexOf('src="professional-academy-data.js"')<html.indexOf('src="professional-academy.js"'));
for(const old of ['data-nav="careerhub"','data-nav="expert"','data-nav="foundations"'])assert.ok(!html.includes(old));
for(const title of ["Core Operator Skills","Penetration Tester","SOC Analyst"])assert.ok(data.includes('"title":"'+title+'"'));
assert.ok(app.includes("command-gym"));assert.ok(app.includes("window.CYBERQUEST_COMMAND_GYM"));
for(const marker of ['function available(id)','completePath("core-operator-skills")','completePath("penetration-tester")&&completePath("soc-analyst")','function canOpen(m,index)','function quiz(','Save evidence note','Pass module and unlock next','Export progress JSON'])assert.ok(app.includes(marker));
console.log("Learning organization checks passed: shared foundations, two gated job paths, ordered lessons and module checkpoints.");
