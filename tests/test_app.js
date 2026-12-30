"use strict";
const fs = require("node:fs");
const app = fs.readFileSync("app.js","utf8");
const html = fs.readFileSync("index.html","utf8");
for (const marker of ["function renderMarkdown","function moduleView","function renderCheckpoint","navigator.clipboard","serviceWorker.register"]) {
  if (!app.includes(marker)) throw new Error("Missing academy behaviour: "+marker);
}
if (!html.includes('src="./app.js"')) throw new Error("New academy app script not loaded.");
if (/command-lab|xterm|pyodide|sidecarRequest|CYBERQUEST_COMMAND_GYM/i.test(app+html)) throw new Error("Legacy shell/simulator runtime found in the application.");
console.log("Application contract checks passed.");
