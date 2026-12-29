"use strict";

/*
 * CyberQuest Command Lab
 * A deliberately constrained POSIX-inspired virtual filesystem.
 * It never invokes the host operating system or opens network connections.
 */
(() => {
  const BASE_FILES = {
    "/home/analyst/README.txt": "CYBERQUEST TRAINING WORKSPACE\nAll files in this environment are fictional training data.\nWork only inside /home/analyst.\n",
    "/home/analyst/.lab_profile": "role=analyst\n",
    "/home/analyst/notes.txt": "Remember to preserve evidence before analysis.\nUse least privilege.\nDocument every important decision.\n",
    "/home/analyst/logs/auth.log": [
      "2026-11-18T08:00:01Z INFO user=maya source=192.0.2.10 action=login result=success",
      "2026-11-18T08:02:14Z WARN user=admin source=198.51.100.23 action=login result=failed",
      "2026-11-18T08:02:19Z WARN user=admin source=198.51.100.23 action=login result=failed",
      "2026-11-18T08:02:25Z WARN user=admin source=198.51.100.23 action=login result=failed",
      "2026-11-18T08:04:02Z INFO user=leo source=192.0.2.11 action=login result=success",
      "2026-11-18T08:06:41Z WARN user=maya source=203.0.113.77 action=login result=failed",
      "2026-11-18T08:07:10Z INFO user=maya source=192.0.2.10 action=logout result=success",
      "2026-11-18T08:09:55Z WARN user=service source=198.51.100.23 action=login result=failed"
    ].join("\n") + "\n",
    "/home/analyst/logs/web_access.log": [
      '192.0.2.10 - - [18/Nov/2026:08:00:01 +0000] "GET / HTTP/1.1" 200 1024',
      '192.0.2.11 - - [18/Nov/2026:08:00:03 +0000] "GET /about HTTP/1.1" 200 850',
      '198.51.100.23 - - [18/Nov/2026:08:02:14 +0000] "GET /admin HTTP/1.1" 403 210',
      '198.51.100.23 - - [18/Nov/2026:08:02:19 +0000] "POST /login HTTP/1.1" 401 330',
      '203.0.113.77 - - [18/Nov/2026:08:06:41 +0000] "GET /robots.txt HTTP/1.1" 404 120',
      '192.0.2.10 - - [18/Nov/2026:08:10:00 +0000] "GET /dashboard HTTP/1.1" 200 2048'
    ].join("\n") + "\n",
    "/home/analyst/data/users.csv": "username,department,status\nmaya,security,active\nleo,engineering,active\nadmin,operations,locked\nservice,platform,active\n",
    "/home/analyst/data/ports.txt": "22 ssh\n53 dns\n80 http\n443 https\n5432 postgresql\n8080 http-alt\n",
    "/home/analyst/data/indicators.txt": "198.51.100.23\n203.0.113.77\n198.51.100.23\n192.0.2.10\n203.0.113.77\n198.51.100.23\n",
    "/home/analyst/reports/.keep": ""
  };
  const DIRS = new Set(["/", "/home", "/home/analyst", "/home/analyst/logs", "/home/analyst/data", "/home/analyst/reports"]);
  let files, dirs, cwd, history, solved, activeId;
  let hintProgress = 0;

  const CHALLENGES = [
    {id:"cl-01", title:"Where am I?", level:"STARTER", topic:"Navigation", xp:40, objective:"Print the absolute path of your current working directory.", hint:"The command name is short: print working directory.", accept:/^\s*pwd\s*$/i, concept:"A working directory is the directory used as the starting point for relative paths. pwd means print working directory. Absolute paths begin at /; relative paths are interpreted from the current directory."},
    {id:"cl-02", title:"Identify your account", level:"STARTER", topic:"Identity", xp:40, objective:"Display the username of the current practice account.", hint:"Which command answers 'who am I?'", accept:/^\s*whoami\s*$/i, concept:"whoami prints the effective username for the current process. Identity is not the same as permission: knowing which account is active helps you reason about access."},
    {id:"cl-03", title:"List the workspace", level:"STARTER", topic:"Navigation", xp:50, objective:"List the files and directories in your current directory.", hint:"Use the command that lists directory entries.", accept:/^\s*ls(?:\s+-[al]+)?\s*$/i, concept:"ls lists directory entries. Options change the information displayed; -l requests a long listing and -a includes hidden names. A dot-prefixed name is hidden by convention, not encrypted."},
    {id:"cl-04", title:"Read the field notes", level:"STARTER", topic:"File inspection", xp:50, objective:"Display the contents of notes.txt.", hint:"Use cat with the file name. You are already in /home/analyst.", accept:/^\s*cat\s+notes\.txt\s*$/i, concept:"cat reads and writes file contents to standard output. It is useful for small text files. For large files, head, tail, less (not implemented here), or a targeted search is often easier to manage."},
    {id:"cl-05", title:"Inspect the latest events", level:"EASY", topic:"File inspection", xp:60, objective:"Show only the final three lines of logs/auth.log.", hint:"Use tail with -n 3 and the path logs/auth.log.", accept:/^\s*tail\s+(?:-n\s+3|-[3])\s+logs\/auth\.log\s*$/i, concept:"tail displays the end of a file. Logs are often appended over time, so the last lines can show recent activity. A small sample is not enough to establish a complete incident timeline."},
    {id:"cl-06", title:"Find failed logins", level:"EASY", topic:"Search", xp:70, objective:"Search auth.log for every line containing the word failed.", hint:'Use grep with a quoted pattern and the log path: grep "failed" logs/auth.log', accept:/^\s*grep\s+(?:-i\s+)?["']?failed["']?\s+logs\/auth\.log\s*$/i, concept:"grep searches text for lines matching a pattern. Matching is literal here, not full regular-expression support. Case sensitivity matters unless -i is used. A matching line is a lead to investigate, not proof of malicious activity."},
    {id:"cl-07", title:"Count the failed events", level:"EASY", topic:"Pipelines", xp:80, objective:"Count the number of failed authentication lines using a pipeline.", hint:'Combine grep and wc: grep "failed" logs/auth.log | wc -l', accept:/^\s*grep\s+(?:-i\s+)?["']?failed["']?\s+logs\/auth\.log\s*\|\s*wc\s+-l\s*$/i, concept:"A pipeline sends one command's standard output into the next command's standard input. grep filters matching lines; wc -l counts lines. Pipelines let small tools solve larger tasks by composition."},
    {id:"cl-08", title:"Locate the evidence file", level:"EASY", topic:"Finding files", xp:80, objective:"Find the file named web_access.log beneath the current directory.", hint:'Use find . -name "web_access.log".', accept:/^\s*find\s+\.\s+-name\s+["']?web_access\.log["']?\s*$/i, concept:"find walks a directory tree and selects entries that match predicates. Here -name filters by filename. In real investigations, record the search scope and preserve evidence before changing files."},
    {id:"cl-09", title:"Inspect the CSV header", level:"EASY", topic:"Structured data", xp:70, objective:"Display only the first line of data/users.csv.", hint:"Use head -n 1 data/users.csv.", accept:/^\s*head\s+(?:-n\s+1|-[1])\s+data\/users\.csv\s*$/i, concept:"CSV is a text format with records and fields separated by delimiters. The first line commonly contains column names, but CSV quoting rules mean naive splitting can fail on complex files."},
    {id:"cl-10", title:"Sort the indicators", level:"INTERMEDIATE", topic:"Text processing", xp:90, objective:"Sort the lines in data/indicators.txt.", hint:"Use sort data/indicators.txt.", accept:/^\s*sort\s+data\/indicators\.txt\s*$/i, concept:"sort orders lines so repeated values become adjacent. This is often a preparation step before uniq. Locale and numeric options can affect real-world sorting."},
    {id:"cl-11", title:"Count repeated indicators", level:"INTERMEDIATE", topic:"Text processing", xp:100, objective:"Show each indicator and how many times it occurs.", hint:"Combine sort and uniq -c in a pipeline.", accept:/^\s*sort\s+data\/indicators\.txt\s*\|\s*uniq\s+-c\s*$/i, concept:"uniq compares adjacent lines, so sorting first groups identical values. uniq -c prefixes each unique line with its count. Counts can prioritize investigation, but frequency alone does not establish intent."},
    {id:"cl-12", title:"Extract usernames", level:"INTERMEDIATE", topic:"Structured data", xp:100, objective:"Extract the first CSV column from data/users.csv, including its header.", hint:"Use cut with comma as delimiter and field 1.", accept:/^\s*cut\s+-d\s+["']?,["']?\s+-f\s*1\s+data\/users\.csv\s*$/i, concept:"cut selects character positions or delimiter-separated fields. -d sets the delimiter and -f selects field numbers. This simple exercise uses uncomplicated CSV; production CSV should be parsed with a CSV-aware tool or library."},
    {id:"cl-13", title:"Build a short incident extract", level:"INTERMEDIATE", topic:"Pipelines", xp:110, objective:"Find failed authentication events and show only the final two matching lines.", hint:'Use grep "failed" logs/auth.log | tail -n 2', accept:/^\s*grep\s+(?:-i\s+)?["']?failed["']?\s+logs\/auth\.log\s*\|\s*tail\s+(?:-n\s+2|-[2])\s*$/i, concept:"The first command narrows the dataset; the second selects the last two matching records. Filtering changes what downstream tools receive. Keep the original evidence unchanged and document the exact query used."},
    {id:"cl-14", title:"Measure a log file", level:"INTERMEDIATE", topic:"File inspection", xp:90, objective:"Count the lines in logs/web_access.log.", hint:"Use wc -l logs/web_access.log.", accept:/^\s*wc\s+-l\s+logs\/web_access\.log\s*$/i, concept:"wc reports counts such as lines, words, and bytes. Counts help estimate dataset size and validate whether an extraction produced the expected volume."},
    {id:"cl-15", title:"Create an investigation note", level:"CHALLENGE", topic:"File operations", xp:120, objective:"Create an empty file named reports/triage.txt.", hint:"Use touch reports/triage.txt.", accept:/^\s*touch\s+reports\/triage\.txt\s*$/i, concept:"touch creates an empty file if it does not exist; on conventional systems it can also update timestamps. Timestamps are metadata and should not be casually altered on evidence."},
    {id:"cl-16", title:"Write a concise summary", level:"CHALLENGE", topic:"Pipelines", xp:130, objective:"Count failed authentication events and save the number to reports/failed-count.txt.", hint:'Use a pipeline and redirection: grep "failed" logs/auth.log | wc -l > reports/failed-count.txt', accept:/^\s*grep\s+(?:-i\s+)?["']?failed["']?\s+logs\/auth\.log\s*\|\s*wc\s+-l\s*>\s*reports\/failed-count\.txt\s*$/i, concept:"Output redirection writes command output to a file. This simulator supports > for a single final output file. Redirection can overwrite an existing file, so check the destination before using it in a real shell."}
  ];


  CHALLENGES.push(...(window.CYBERQUEST_EXTENDED_COMMANDS || []));
  CHALLENGES.push(
    { id: "cl-134", title: "Inspect user and group identifiers", level: "INTERMEDIATE", topic: "Identity", xp: 110, objective: "Display the simulated numeric user ID, primary group and supplementary groups.", hint: "Use id.", hints: ["Use the identity inspection command.", "The command is id.", "Run: id"], accept: /^\s*id\s*$/i, concept: "Linux processes run with user and group identifiers. Names help people read identity information; numeric IDs are what the operating system uses internally.", steps: ["Read the identity objective.", "Run id.", "Identify the UID, primary GID and supplementary groups."], expected: "A fictional analyst UID and group list are displayed.", solution: "Run id. In a real Linux system, compare these IDs with file ownership and access controls.", practice: "Use id -u and id -g on a real isolated Linux machine to inspect the numeric identifiers." },
    { id: "cl-135", title: "Read the simulated system date", level: "INTERMEDIATE", topic: "System context", xp: 110, objective: "Display the fixed training clock used by this fictional environment.", hint: "Use date.", hints: ["Look for the command that prints the system clock.", "The command is date.", "Run: date"], accept: /^\s*date\s*$/i, concept: "Timestamps are essential in investigations. Real systems may have clock drift, time-zone differences and incorrect time sources, so record the time zone and validate synchronization.", steps: ["Run date.", "Read the timestamp and its simulated label.", "Explain why timestamps need validation."], expected: "A fixed timestamp marked as simulated is displayed.", solution: "Run date. This lab clock is fixed and fictional; it is not your computer's clock.", practice: "Investigate UTC offsets and time synchronization in a controlled operating-system lab." },
    { id: "cl-122", title: "Identify the simulated Linux system", level: "INTERMEDIATE", topic: "System context", xp: 110, objective: "Display the fictional operating-system and kernel description.", hint: "Use uname.", hints: ["Use the command that prints system information.", "The command is uname.", "Run: uname"], accept: /^\s*uname\s*$/i, concept: "uname reports selected kernel and system information. Kernel version and architecture can affect compatibility and security maintenance decisions.", steps: ["Run uname.", "Read the simulator's fixed host description.", "Remember that this output does not describe your actual computer."], expected: "A fixed simulated Linux system description is displayed.", solution: "Run uname. The response is synthetic and is not queried from the host computer.", practice: "On a disposable Linux VM, compare uname with /etc/os-release." }
  );

  const seen=new Set(["pwd","whoami","ls","cat notes.txt","tail -n 3 logs/auth.log","grep failed logs/auth.log","grep failed logs/auth.log | wc -l","sort data/indicators.txt","sort data/indicators.txt | uniq -c","cut -d , -f 1 data/users.csv","wc -l logs/web_access.log"]);
  // Drop repeated tasks; ids stay stable so saved progress survives.
  const unique=CHALLENGES.filter(c=>{if(!c.command)return true;if(seen.has(c.command))return false;seen.add(c.command);return true;});
  CHALLENGES.length=0; CHALLENGES.push(...unique);
  window.CYBERQUEST_GRADING={list:CHALLENGES,check(id,line){const c=CHALLENGES.find(x=>x.id===id);resetFS();setup(c);return grade(c,line,execute(line));},answer:id=>answer(CHALLENGES.find(x=>x.id===id)),flagNotes:id=>flagNotes(CHALLENGES.find(x=>x.id===id))};

  function resetFS() { files = {...BASE_FILES}; dirs = new Set(DIRS); cwd = "/home/analyst"; history = []; }
  function norm(path) {
    if (!path || path === "~") path = "/home/analyst";
    let full = path.startsWith("/") ? path : `${cwd}/${path}`;
    const stack = [];
    full.split("/").forEach(part => { if (!part || part === ".") return; if (part === "..") stack.pop(); else stack.push(part); });
    return "/" + stack.join("/");
  }
  function parent(path) { return path.slice(0, path.lastIndexOf("/")) || "/"; }
  function base(path) { return path.slice(path.lastIndexOf("/") + 1); }
  function exists(path) { return Object.prototype.hasOwnProperty.call(files,path) || dirs.has(path); }
  function children(path) {
    const prefix = path === "/" ? "/" : path + "/";
    const found = new Set();
    [...dirs, ...Object.keys(files)].forEach(item => {
      if (item.startsWith(prefix) && item !== path) {
        const rest = item.slice(prefix.length);
        if (rest) found.add(rest.split("/")[0] + (rest.includes("/") ? "/" : ""));
      }
    });
    return [...found].sort();
  }
  function tokenize(line) {
    const out=[]; let cur="", quote=null, escaped=false;
    for (const ch of line) {
      if (escaped) { cur += ch; escaped=false; continue; }
      if (ch === "\\" && quote !== "'") { escaped=true; continue; }
      if (quote) { if (ch===quote) quote=null; else cur+=ch; continue; }
      if (ch==="'" || ch==='"') { quote=ch; continue; }
      if (/\s/.test(ch)) { if(cur){out.push(cur);cur="";} continue; }
      cur+=ch;
    }
    if (quote) throw new Error("Unclosed quote. Close the quoted text and try again.");
    if (escaped) cur+="\\";
    if(cur) out.push(cur);
    return out;
  }
  function splitPipeline(line) {
    const parts=[]; let cur="", quote=null;
    for (const ch of line) { if ((ch==="'"||ch==='"') && !quote) quote=ch; else if(ch===quote) quote=null; if(ch==="|"&&!quote){parts.push(cur.trim());cur="";} else cur+=ch; }
    parts.push(cur.trim());
    if(parts.some(x=>!x)) throw new Error("A pipeline needs a command on both sides of |.");
    return parts;
  }
  function readFile(path) { const p=norm(path); if (!Object.prototype.hasOwnProperty.call(files, p)) throw new Error(`cat: ${path}: no such file`); return files[p].replace(/\n$/,"").split("\n").filter((x,i,a)=>!(a.length===1&&x==="")); }
  function runOne(raw, inputLines) {
    const args=tokenize(raw); const cmd=args.shift();
    if(!cmd) return [];
    const arg=(i)=>args[i];
    if(cmd==="help") return ["Commands: pwd, whoami, id, hostname, date, uname, ls, cd, cat, head, tail, grep, find, wc, sort, uniq, cut, echo, touch, mkdir, cp, mv, rm, clear, history","Pipelines with | and output redirection with > are supported for practice.","This is a safe virtual filesystem. No host shell, network, or real files are accessed."];
    if(cmd==="pwd") return [cwd];
    if(cmd==="whoami") return ["analyst"];
    if(cmd==="id") return ["uid=1000(analyst) gid=1000(analyst) groups=1000(analyst),1001(security)"];
    if(cmd==="date") return ["2026-11-18T08:00:00Z (simulated training clock)"];
    if(cmd==="uname") return ["Linux cq-practice 6.x x86_64 (simulated training system)"];
    if(cmd==="hostname") return ["cq-practice"];
    if(cmd==="clear") { document.getElementById("cl-terminal-output").innerHTML=""; return []; }
    if(cmd==="history") return history.map((h,i)=>`${i+1}  ${h}`);
    if(cmd==="ls") { const p=norm(args.find(a=>!a.startsWith("-"))||"."); if(!dirs.has(p)) throw new Error(`ls: ${arg(0)}: not a directory`); const all=args.some(a=>/^-\w*a/.test(a)); return children(p).filter(n=>all||!n.startsWith(".")); }
    if(cmd==="cd") { const p=norm(arg(0)||"~"); if(!dirs.has(p)) throw new Error(`cd: ${arg(0)||""}: no such directory`); cwd=p; return []; }
    if(cmd==="cat") { if(inputLines) return inputLines; if(!arg(0)) throw new Error("cat: missing file operand"); return args.flatMap(readFile); }
    if(cmd==="head"||cmd==="tail") {
      let n=10; const ni=args.indexOf("-n"); if(ni>=0){n=Number(args[ni+1]);args.splice(ni,2);} else if(args[0]&&/^-\d+$/.test(args[0])) n=Number(args.shift().slice(1));
      if(!Number.isInteger(n)||n<1||n>1000) throw new Error(`${cmd}: line count must be between 1 and 1000`);
      const lines=inputLines||readFile(args[0]); return cmd==="head"?lines.slice(0,n):lines.slice(-n);
    }
    if(cmd==="grep") {
      let insensitive=false; if(args[0]==="-i"){insensitive=true;args.shift();}
      const pattern=args.shift(); if(!pattern) throw new Error("grep: missing search pattern");
      const source=inputLines||readFile(args[0]); const needle=insensitive?pattern.toLowerCase():pattern;
      return source.filter(line=>(insensitive?line.toLowerCase():line).includes(needle));
    }
    if(cmd==="find") {
      const start=norm(args[0]||"."); const ni=args.indexOf("-name"); if(ni<0||!args[ni+1]) throw new Error('find: this lab supports find PATH -name "pattern"');
      const pattern=args[ni+1]; const matches=[...dirs,...Object.keys(files)].filter(p=>p===start||p.startsWith(start==="/"?"/":start+"/")).filter(p=>base(p).includes(pattern));
      return matches.sort();
    }
    if(cmd==="wc") {
      const flags=args.filter(a=>a.startsWith("-")).join(""); const p=args.find(a=>!a.startsWith("-"));
      const lines=inputLines || (p?readFile(p):[]);
      const text=lines.join("\n"); const values=[];
      if(!flags||flags.includes("l")) values.push(String(lines.length));
      if(!flags||flags.includes("w")) values.push(String(text.trim()?text.trim().split(/\s+/).length:0));
      if(!flags||flags.includes("c")) values.push(String(text.length));
      return [values.join(" ") + (p?` ${p}`:"")];
    }
    if(cmd==="sort") { const lines=inputLines||readFile(args[0]); return [...lines].sort((a,b)=>a.localeCompare(b)); }
    if(cmd==="uniq") {
      const count=args.includes("-c"); const lines=inputLines||readFile(args.find(a=>!a.startsWith("-")));
      const out=[]; for(let i=0;i<lines.length;){let j=i+1;while(j<lines.length&&lines[j]===lines[i])j++;out.push((count?String(j-i).padStart(7)+" ":"")+lines[i]);i=j;} return out;
    }
    if(cmd==="cut") {
      const di=args.indexOf("-d"), fi=args.indexOf("-f"); if(di<0||fi<0) throw new Error("cut: use -d DELIMITER -f FIELD FILE");
      const delim=args[di+1], field=Number(args[fi+1]); const p=args.find((a,i)=>i!==di+1&&i!==fi+1&&!a.startsWith("-"));
      if(!delim||!Number.isInteger(field)||field<1) throw new Error("cut: invalid delimiter or field");
      return (inputLines||readFile(p)).map(line=>line.split(delim)[field-1]||"");
    }
    if(cmd==="echo") return [args.join(" ")];
    if(cmd==="touch"||cmd==="mkdir") {
      if(!arg(0)) throw new Error(`${cmd}: missing operand`);
      const p=norm(arg(0)); if(!dirs.has(parent(p))) throw new Error(`${cmd}: parent directory does not exist`);
      if(cmd==="mkdir"){if(exists(p))throw new Error(`mkdir: ${arg(0)} already exists`);dirs.add(p);}
      else {if(dirs.has(p))throw new Error(`touch: ${arg(0)} is a directory`);if(!Object.prototype.hasOwnProperty.call(files,p))files[p]="";}
      return [];
    }
    if(cmd==="cp"||cmd==="mv") {
      if(args.length!==2) throw new Error(`${cmd}: use ${cmd} SOURCE DESTINATION`);
      const src=norm(args[0]), dst=norm(args[1]); if(!Object.prototype.hasOwnProperty.call(files,src))throw new Error(`${cmd}: source file not found`);
      if(!dirs.has(parent(dst)))throw new Error(`${cmd}: destination directory not found`);
      files[dst]=files[src]; if(cmd==="mv")delete files[src]; return [];
    }
    if(cmd==="rm") {
      if(!arg(0))throw new Error("rm: missing operand"); const p=norm(arg(0));
      if(!Object.prototype.hasOwnProperty.call(files,p))throw new Error("rm: this lab only removes files, not directories");
      delete files[p]; return [];
    }
    throw new Error(`${cmd}: command not available in this safe lab. Type help.`);
  }
  function execute(line) {
    const trimmed=line.trim(); if(!trimmed)return {output:[],error:null};
    history.push(trimmed);
    try {
      let command=trimmed, redirect=null;
      const redir=command.match(/^(.*)\s+>\s+([^\s]+)\s*$/);
      if(redir){command=redir[1].trim();redirect=norm(redir[2]);if(!dirs.has(parent(redirect)))throw new Error("redirection: destination directory does not exist");}
      let data=null;
      for(const part of splitPipeline(command)) data=runOne(part,data);
      data=data||[];
      if(redirect){files[redirect]=data.join("\n")+(data.length?"\n":"");return {output:[`Wrote ${data.length} line(s) to ${redirect}`],error:null};}
      return {output:data,error:null};
    } catch(e) { return {output:[],error:e.message}; }
  }
  const REF={"cl-01":"pwd","cl-02":"whoami","cl-03":"ls","cl-04":"cat notes.txt","cl-05":"tail -n 3 logs/auth.log","cl-06":"grep failed logs/auth.log","cl-07":"grep failed logs/auth.log | wc -l","cl-08":"find . -name web_access.log","cl-09":"head -n 1 data/users.csv","cl-10":"sort data/indicators.txt","cl-11":"sort data/indicators.txt | uniq -c","cl-12":"cut -d , -f 1 data/users.csv","cl-13":"grep failed logs/auth.log | tail -n 2","cl-14":"wc -l logs/web_access.log","cl-15":"touch reports/triage.txt","cl-16":"grep failed logs/auth.log | wc -l > reports/failed-count.txt","cl-134":"id","cl-135":"date","cl-122":"uname"};
  const answer=c=>REF[c.id]||c.command;
  function setup(c){ const a=answer(c); const t=a.match(/^touch (\S+)/); if(t){let d=norm(t[1]); const need=[]; while(!dirs.has(d=parent(d))) need.push(d); need.forEach(x=>dirs.add(x));} if(/^cd (\.\.|\/home\/analyst$)/.test(a)) cwd="/home/analyst/logs"; const m=a.match(/^(?:rm|mv|cat) (reports\/\S+)/); if(m) files[norm(m[1])]=files[norm(m[1])]??""; }
  const snap=()=>JSON.stringify([cwd,[...dirs].sort(),Object.entries(files).sort()]);
  const clean=o=>o.map(l=>l.trim().replace(/^(\d+) \S+\.\w+$/,"$1")).join("\n");
  // Grade by result, so any command that does the job passes.
  function grade(c,line,result){
    if(result.error) return false;
    const ref=answer(c), mine={files,dirs,cwd,history}, after=snap();
    resetFS(); setup(c); const before=snap(), want=execute(ref), wantState=snap();
    ({files,dirs,cwd,history}=mine);
    if(want.error||(!clean(want.output)&&wantState===before)) return c.accept.test(line);
    if(/^echo\b/.test(line)&&!/^echo\b/.test(ref)) return false;
    return clean(result.output)===clean(want.output)&&after===wantState;
  }
  function directHints(c){ const a=answer(c);
    const names=a.split("|").map(p=>p.trim().split(/\s+/)[0]);
    const shape=a.replace(/[\w.=-]*\/[\w./-]+|\b\w+\.\w+\b/g,"<file>");
    return [`Use: ${names.join(" then ")}`,...(shape!==a?[`Shape: ${shape}`]:[]),`Answer: ${a}`]; }
  function getState() {
    try { const raw=JSON.parse(localStorage.getItem("cq-command-lab")||"{}"); solved=Array.isArray(raw.solved)?raw.solved:[]; }
    catch { solved=[]; }
    return solved;
  }
  function saveState() { localStorage.setItem("cq-command-lab",JSON.stringify({solved})); }
  function esc(s) { return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }
  function flagNotes(challenge) {
    const solution = answer(challenge);
    return explainOptions(solution).map((item) => [item.flag, item.description, item.value]);
  }
  const EXTENDED_FLAG_HELP = {
    ls: { "-a": "Include hidden dot-prefixed entries.", "-l": "Show a long listing with permissions, owner, size and timestamp.", "-1": "Print one entry per line." },
    head: { "-n": "Show the number of lines given next; -n 3 means the first three lines." },
    tail: { "-n": "Show the number of lines given next; -n 3 means the last three lines." },
    grep: { "-i": "Ignore letter case when matching.", "-n": "Show each matching line's line number.", "-E": "Use extended regular-expression syntax.", "-F": "Match fixed text literally instead of treating the pattern as a regular expression.", "-v": "Invert the match and show lines that do not match.", "-r": "Search files in subdirectories recursively.", "-A": "Show this many lines after each match; the number is the next argument.", "-B": "Show this many lines before each match; the number is the next argument.", "-C": "Show this many lines of context before and after each match.", "-o": "Show only the matching part of each line.", "-c": "Count matching lines instead of printing each matching line." },
    find: { "-name": "Match a filename or pattern.", "-maxdepth": "Limit how many directory levels find descends; the starting directory is depth 0.", "-type": "Filter by item type; f means regular file and d means directory.", "-print": "Print every matching path.", "-printf": "Print matching paths using a custom format; %P is a relative path and %s is file size in bytes." },
    wc: { "-l": "Count lines.", "-w": "Count words.", "-c": "Count bytes." },
    uniq: { "-c": "Prefix each group of adjacent identical lines with its count." },
    cut: { "-d": "Set the field delimiter; the next argument is the delimiter.", "-f": "Select one-based field numbers; -f 2 selects the second field." },
    sort: { "-r": "Reverse the selected sort order.", "-n": "Compare values numerically rather than alphabetically." },
    awk: { "-F": "Set the input field separator; -F ',' splits each line at commas." },
    ps: { "-e": "Select every process visible to the current user.", "-o": "Choose the columns shown; the following text is the column list.", "-a": "Show processes associated with terminals, excluding session leaders.", "-u": "Use a user-oriented display format.", "-x": "Include processes without a controlling terminal.", "--sort": "Sort by the named column, for example --sort=pid." },
    ss: { "-t": "Show TCP sockets.", "-u": "Show UDP sockets.", "-l": "Show listening sockets.", "-p": "Show the process using a socket when permitted.", "-n": "Show numeric addresses and ports.", "-a": "Show listening and non-listening sockets." },
    mkdir: { "-p": "Create missing parent folders and do not fail when the directory already exists." },
    sha256sum: { "-c": "Verify file contents against the digests in the checksum file." },
    stat: { "-c": "Choose the output format; placeholders can show permissions, numeric mode and filename." },
    compose: { "-f": "Use the named Compose YAML file instead of the default file." },
    nmap: { "-sT": "Use a TCP connect scan. CyberQuest examples are restricted to the named authorised training range.", "-sS": "Use a TCP SYN scan. Only run it inside a lab or a scope that explicitly authorizes this method.", "-Pn": "Skip Nmap host discovery and treat the specified hosts as online. This is different from -n, which skips DNS resolution.", "-p": "Select the port or port range to examine.", "-oN": "Write results in normal text format to the named file.", "-n": "Skip DNS resolution and use numeric addresses." },
    tshark: { "-r": "Read packets from the named capture file instead of capturing live traffic.", "-Y": "Filter displayed packets using the given expression.", "-T": "Choose the output format, such as fields or text." },
    curl: { "-I": "Request response headers only.", "-s": "Suppress the progress meter.", "-S": "Still display errors when silent mode is enabled.", "-o": "Write the response body to the named file.", "-L": "Follow HTTP redirects. Check the final destination before trusting downloaded content.", "-H": "Add a request header; the following argument contains the header name and value.", "-d": "Send the supplied request data as the body. Use only against an authorized training service." },
    journalctl: { "--no-pager": "Print output directly instead of opening the interactive pager.", "-n": "Show the most recent number of journal entries; for example, -n 30 shows the last 30.", "-u": "Limit entries to the named systemd unit or service.", "-p": "Filter by priority, such as warning, err or info.", "--since": "Show entries at or after the supplied time.", "--until": "Stop at the supplied end time." },
    tcpdump: { "-r": "Read packets from an existing capture file instead of capturing live traffic.", "-i": "Select the network interface to capture from. Capture only on an approved interface and scope.", "-c": "Stop after the given number of packets.", "-w": "Write captured packets to the named file." },
    tar: { "-c": "Create a new archive.", "-x": "Extract files from an archive.", "-z": "Use gzip compression or decompression.", "-v": "List files as they are added or extracted.", "-f": "Use the archive file named by the next argument." },
    sed: { "-n": "Suppress automatic printing; use with a print expression to select output.", "-E": "Enable extended regular-expression syntax.", "-i": "Edit the file in place. This changes the file, so use a copy and understand the effect first." },
    xargs: { "-0": "Read NUL-separated input; use with find -print0 for filenames that may contain spaces or newlines.", "-r": "Do not run the command when the input is empty." },
    "correlate-incident.py": { "--evidence": "Select the supplied evidence folder. This is an argument for CyberQuest's script, not a Python flag.", "--year": "Set the calendar year used to interpret synthetic incident timestamps.", "--window-minutes": "Set the time window used to group related events.", "--output-dir": "Choose the folder where derived correlation reports are written." }
  };
  const EXTENDED_VALUE_FLAGS = {
    head: ["-n"], tail: ["-n"], cut: ["-d", "-f"], find: ["-name", "-maxdepth", "-type", "-printf"], grep: ["-A", "-B", "-C"],
    awk: ["-F"], ps: ["-o"], stat: ["-c"], compose: ["-f"], nmap: ["-p", "-oN"],
    tshark: ["-r", "-Y", "-T"], curl: ["-o", "-H", "-d"], journalctl: ["-n", "-u", "-p", "--since", "--until"],
    tcpdump: ["-r", "-i", "-c", "-w"], tar: ["-f"], "correlate-incident.py": ["--evidence", "--year", "--window-minutes", "--output-dir"]
  };
  function explainOptions(sourceText) {
    const notes = [];
    const add = (command, flag, value) => {
      const description = EXTENDED_FLAG_HELP[command] && EXTENDED_FLAG_HELP[command][flag];
      const quoted = typeof value === "string" && value.length >= 2 && (value[0] === String.fromCharCode(39) || value[0] === String.fromCharCode(34)) && value[value.length - 1] === value[0];
      const cleanValue = quoted ? value.slice(1, -1) : value;
      if (description) notes.push({ command, flag, value: cleanValue || "", description });
    };
    const tokenize = (line) => line.match(/[^\s"']+|"[^"]*"|'[^']*'/g) || [];
    for (const rawLine of String(sourceText || "").split(/\r?\n/)) {
      const line = rawLine.trim();
      if (!line || line.startsWith("#") || /^[A-Za-z_][A-Za-z0-9_]*=/.test(line)) continue;
      for (const part of line.split(/\s+\|\s+/)) {
        const tokens = tokenize(part);
        if (!tokens.length) continue;
        let index = 1;
        let command = tokens[0].split("/").pop();
        if ((command === "docker" || command === "podman") && tokens[1] === "compose") {
          command = "compose"; index = 2;
        } else if ((command === "python" || command === "python3") && (tokens[1] || "").includes("correlate-incident.py")) {
          command = "correlate-incident.py"; index = 2;
        }
        const args = tokens.slice(index);
        const values = new Set(EXTENDED_VALUE_FLAGS[command] || []);
        if (command === "ps" && args[0] === "aux") {
          add(command, "-a"); add(command, "-u"); add(command, "-x"); continue;
        }
        for (let i = 0; i < args.length; i += 1) {
          const token = args[i];
          if (!token.startsWith("-") || token === "-") continue;
          if (token.startsWith("--")) {
            const equal = token.indexOf("=");
            const flag = equal > 0 ? token.slice(0, equal) : token;
            let value = equal > 0 ? token.slice(equal + 1) : "";
            if (values.has(flag) && !value) value = args[++i] || "";
            add(command, flag, value); continue;
          }
          if (EXTENDED_FLAG_HELP[command] && EXTENDED_FLAG_HELP[command][token]) {
            add(command, token, values.has(token) ? (args[++i] || "") : ""); continue;
          }
          const attachedValueFlag = [...values].find((flag) => token.startsWith(flag) && token.length > flag.length);
          if (attachedValueFlag) {
            const value = token.slice(attachedValueFlag.length);
            add(command, attachedValueFlag, value); continue;
          }
          if (command === "nmap" && token === "-sT") { add(command, "-sT"); continue; }
          if (!/^-[A-Za-z]{2,}$/.test(token)) continue;
          const chars = token.slice(1);
          for (let j = 0; j < chars.length; j += 1) {
            const flag = "-" + chars[j];
            if (!EXTENDED_FLAG_HELP[command] || !EXTENDED_FLAG_HELP[command][flag]) continue;
            if (values.has(flag)) {
              const value = chars.slice(j + 1) || (args[++i] || "");
              add(command, flag, value); break;
            }
            add(command, flag);
          }
        }
      }
    }
    return [...new Map(notes.map((item) => [item.command + ":" + item.flag + ":" + item.value, item])).values()];
  }
  function renderOptionNotes(sourceText) {
    const notes = explainOptions(sourceText);
    if (!notes.length) return "";
    const rows = notes.map((item) => '<div><dt><code>' + esc(item.command + " " + item.flag + (item.value ? " " + item.value : "")) + '</code></dt><dd>' + esc(item.description) + '</dd></div>').join("");
    return '<section class="cl-flag-notes" aria-label="Command option explanations"><strong>What the options mean</strong><dl>' + rows + '</dl></section>';
  }
  window.CYBERQUEST_COMMAND_REFERENCE = { explain: explainOptions, renderNotes: renderOptionNotes };
  function render() {
    getState(); resetFS();
    const desktopRuntime = window.CYBERQUEST_DESKTOP_RUNTIME || {};
    if(!activeId || !CHALLENGES.some(c=>c.id===activeId)) activeId=CHALLENGES.find(c=>!solved.includes(c.id))?.id||CHALLENGES[0].id;
    const c=CHALLENGES.find(x=>x.id===activeId);
    setup(c);
    const hints = directHints(c);
    return `<div class="eyebrow">COMMAND-LINE TRAINING · REAL BASH AND VIRTUAL PRACTICE</div>
      <h1>Linux Command Gym</h1>
      <p class="subhead">Start with the short beginner drills below. Learn one command at a time, try it, read the explanation, and repeat until the syntax feels familiar. The 122 tasks work in your browser without Linux installed. The genuine isolated Bash and analyst workstations are optional next steps after the basics.</p>
      <div class="cl-safety"><strong>Beginner mode · simulated command practice</strong><span>The drills use a safe in-memory filesystem and a limited command set. They teach command recall and syntax; they do not execute Bash or replace practice in a real Linux environment.</span></div>
      <details class="cl-concept cl-simulator-panel" open>
        <summary>Beginner Linux command challenges · 122 progressive tasks</summary>
        <p><strong>Start with the virtual challenges below.</strong> They teach one small task at a time, with hints, flag explanations and solutions. This is a constrained teaching simulator, not Bash or a real Linux machine. When ready, use the optional genuine isolated Bash mode below.</p>
        <div class="cl-layout">
        <aside class="cl-challenge-list"><div class="cl-list-head"><span>CHALLENGE TRACK</span><b>${solved.length}/${CHALLENGES.length}</b></div>
          <div class="cl-track-progress"><span>${Math.round((solved.length / CHALLENGES.length) * 100)}% complete</span><i><b style="width:${(solved.length / CHALLENGES.length) * 100}%"></b></i></div>
          ${CHALLENGES.map((x,i)=>`${i === 0 || x.level !== CHALLENGES[i - 1].level ? `<div class="cl-level-heading">${esc(x.level)} · ${i + 1} of ${CHALLENGES.length}</div>` : ""}<button class="cl-challenge ${x.id===activeId?"active":""} ${solved.includes(x.id)?"solved":""}" data-cl-select="${x.id}"><span class="cl-num">${solved.includes(x.id)?"✓":String(i+1).padStart(2,"0")}</span><span><b>${esc(x.title)}</b><small>${esc(x.topic)} · ${x.level}</small></span></button>`).join("")}
        </aside>
        <section class="cl-workspace">
          <div class="cl-task-head"><div><div class="eyebrow">${esc(c.topic)} · ${c.level}</div><h2>${esc(c.title)}</h2></div><span class="tag">${c.xp} XP</span></div>
          <div class="cl-objective"><strong>YOUR OBJECTIVE</strong><p>${esc(c.objective)}</p></div>
          ${flagNotes(c).length ? `<section class="cl-flag-notes" aria-label="Command option explanations"><strong>What the options mean</strong><dl>${flagNotes(c).map(([flag, description, value]) => `<div><dt><code>${esc(flag)}${value ? ` ${esc(value)}` : ""}</code></dt><dd>${esc(description)}</dd></div>`).join("")}</dl></section>` : ""}
          <div class="cl-terminal">
            <div class="cl-terminal-top"><span><i></i><i></i><i></i></span><b>analyst@cq-practice: ${esc(cwd)}</b><button data-cl-clear>Clear</button></div>
            <div class="cl-terminal-output" id="cl-terminal-output"><div class="cl-welcome">CyberQuest virtual shell · type <b>help</b> to see supported commands.<br>Current directory: ${esc(cwd)}</div></div>
            <div class="cl-input-line"><span>analyst@cq-practice:${esc(cwd)}$</span><input id="cl-command" autocomplete="off" spellcheck="false" aria-label="Command input" placeholder="Enter a command..."><button data-cl-run>Run</button></div>
          </div>
          <div class="cl-tools"><button class="button button-secondary button-small" data-cl-hint>Show hint (${hintProgress + 1}/${hints.length})</button><button class="button button-secondary button-small" data-cl-reset>Reset filesystem</button><span id="cl-status">${solved.includes(c.id)?"Previously completed · replay freely":"Not completed"}</span></div>
          <div class="cl-validation-note">Validation: your command passes if it produces the right output or file changes, however you write it. It does not execute Bash or inspect a real machine.</div>
          <div id="cl-feedback" class="cl-feedback"></div>
          <details class="cl-concept"><summary>Understand the concept behind this task</summary><p>${esc(c.concept)}</p>${c.expected ? `<p><strong>Expected result:</strong> ${esc(c.expected)}</p>` : ""}</details><details class="cl-concept"><summary>Show the full solution and reasoning</summary><p>${esc(answer(c))}</p>${c.practice ? `<p><strong>Additional practice:</strong> ${esc(c.practice)}</p>` : ""}</details>
          <div class="cl-reference"><b>Command reference</b><span>Try <code>help</code>, then experiment with <code>pwd</code>, <code>ls</code>, <code>cat</code>, <code>grep</code>, <code>find</code>, <code>wc</code> and pipelines.</span></div>
        </section>
      </div>
      </details>
      <section class="isolated-terminal" aria-labelledby="isolated-terminal-title">
        <div class="section-title-row"><h2 id="isolated-terminal-title">Mode 2 · Real isolated Linux Bash</h2><span class="tag">OPTIONAL · LINUX ONLY</span></div>
        <p>${desktopRuntime.enabled
          ? "This Linux desktop app starts a private Bubblewrap sidecar automatically. Connect below to start a genuine Bash session. It is optional and not needed to complete the beginner lessons."
          : "This mode starts a genuine Bash program in a private Bubblewrap sandbox. It needs a Linux computer, Python 3, Bash, Bubblewrap and the CyberQuest sidecar service. It is not needed to complete the beginner lessons. The browser does not create the sandbox by itself; you must follow the separate setup guide first."}</p>
        <div class="terminal-beginner-explainer"><strong>What these words mean</strong><dl><dt>Terminal</dt><dd>The text window or input area where you type and read commands.</dd><dt>Bash / shell</dt><dd>The program that understands commands such as <code>pwd</code>, <code>ls</code> and <code>mkdir</code> and asks Linux to perform them.</dd><dt>PTY</dt><dd>A software connection that lets the real Bash process communicate with this page as though it were attached to a terminal.</dd><dt>Bubblewrap</dt><dd>A Linux sandbox tool that gives the training process a restricted view of the computer: no network, no personal host folders and a temporary writable practice directory.</dd><dt>Sidecar</dt><dd>A small local Python service that starts the restricted shell and passes its text output to CyberQuest. It listens only on your own computer.</dd></dl></div>
        <section class="real-world-command-workflows" aria-labelledby="real-world-workflows-title">
          <h3 id="real-world-workflows-title">Real Bash workflows: examples and what to verify</h3>
          <div class="cl-real-workflow">
            <strong>1. Inventory the current directory</strong>
            <pre tabindex="0"><code>pwd
ls -la
find . -maxdepth 2 -type f -print
file README.txt logs/auth.log data/users.csv</code></pre>
            ${renderOptionNotes("ls -la\nfind . -maxdepth 2 -type f -print")}
            <p><strong>Why:</strong> <code>pwd</code> identifies the current directory, <code>ls -la</code> shows names and permissions, <code>find</code> maps the evidence surface, and <code>file</code> identifies format. At a real job, record the host, working directory, command and timestamp in your work log.</p>
          </div>
          <div class="cl-real-workflow">
            <strong>2. Triage authentication failures</strong>
            <pre tabindex="0"><code>grep -nE 'WARN|failed' logs/auth.log
awk -F'[ =]' '/failed/{print $4, $6}' logs/auth.log
sort logs/auth.log | uniq -c</code></pre>
            ${renderOptionNotes("grep -nE 'WARN|failed' logs/auth.log\nawk -F'[ =]' '/failed/{print $4, $6}' logs/auth.log\nsort logs/auth.log | uniq -c")}
            <p><strong>Why:</strong> <code>grep -nE</code> searches the real text and includes line numbers. <code>awk</code> extracts fields for analysis. <code>sort | uniq -c</code> counts repeated complete lines. Frequency is evidence for investigation, not proof of an attack.</p>
          </div>
          <div class="cl-real-workflow">
            <strong>3. Identify web authentication failures</strong>
            <pre tabindex="0"><code>grep -nE ' (401|403) ' logs/web_access.log
awk '{ t=index($0, "] \""); if (!t) next; req=substr($0,t+3); q=index(req,"\" "); if (!q) next; split(substr(req,1,q-1),f," "); split(substr(req,q+2),v," "); if (v[1]=="401" || v[1]=="403") print $1,f[1],f[2],v[1] }' logs/web_access.log
cut -d' ' -f1 logs/web_access.log | sort | uniq -c | sort -nr</code></pre>
            ${renderOptionNotes("grep -nE ' (401|403) ' logs/web_access.log\ncut -d' ' -f1 logs/web_access.log | sort | uniq -c | sort -nr")}
            <p><strong>Why:</strong> Preserve the original log, examine status codes and request context, then summarize client frequency. In production, use the platform's exact log format and a CSV/JSON-aware parser when fields are quoted or escaped.</p>
          </div>
          <div class="cl-real-workflow">
            <strong>4. Inspect files before changing them</strong>
            <pre tabindex="0"><code>stat README.txt logs/auth.log
sha256sum logs/auth.log logs/web_access.log data/users.csv
mkdir -p reports
grep -nE 'failed|WARN' logs/auth.log &gt; reports/auth-failures.txt
wc -l reports/auth-failures.txt
sha256sum reports/auth-failures.txt</code></pre>
            ${renderOptionNotes("mkdir -p reports\ngrep -nE 'failed|WARN' logs/auth.log\nwc -l reports/auth-failures.txt")}
            <p><strong>Why:</strong> Real analysts establish baseline metadata, preserve source hashes, create a separate derived report directory, verify output size and hash the result. Never modify original evidence; never delete evidence merely to make a report look clean.</p>
          </div>
          <div class="cl-real-workflow">
            <strong>5. Inspect process and network context</strong>
            <pre tabindex="0"><code>ps -eo pid,ppid,user,stat,lstart,cmd --sort=pid
ps aux
ss -tulpn
id
umask
getcap /usr/bin/bash 2&gt;/dev/null || true</code></pre>
            ${renderOptionNotes("ps -eo pid,ppid,user,stat,lstart,cmd --sort=pid\nps aux\nss -tulpn")}
            <p><strong>Why:</strong> These commands are standard Linux incident-triage tools. <code>ps</code> shows processes, <code>ss</code> shows listening/established sockets, <code>id</code> identifies the account and groups, and <code>umask</code> affects new-file permissions. The sandbox intentionally hides personal files and network targets, but the command syntax is real.</p>
          </div>
          <div class="cl-real-workflow">
            <strong>6. Build a reproducible evidence package</strong>
            <pre tabindex="0"><code>mkdir -p reports/session-001
grep -nE 'failed|WARN' logs/auth.log &gt; reports/session-001/auth-failures.txt
grep -nE ' (401|403) ' logs/web_access.log &gt; reports/session-001/web-denials.txt
sha256sum reports/session-001/* &gt; reports/session-001/SHA256SUMS
cat reports/session-001/SHA256SUMS
sha256sum -c reports/session-001/SHA256SUMS</code></pre>
            ${renderOptionNotes("mkdir -p reports/session-001\ngrep -nE 'failed|WARN' logs/auth.log\nsha256sum -c reports/session-001/SHA256SUMS")}
            <p><strong>Why:</strong> Reproducible work separates observations, derived files and integrity checks. In a real incident, add collection time, source system, analyst name, tool version, scope, chain-of-custody and retention requirements according to organizational policy.</p>
          </div>
        </section>
        <section class="real-world-command-workflows" aria-labelledby="analyst-workstation-title">
          <h3 id="analyst-workstation-title">Professional analyst workstation — real Linux tools</h3>
          <p>The in-app Bash terminal below can connect either to a minimal no-network Bubblewrap sandbox or directly to the analyst service in a fixed CyberQuest Compose range. Start the desired range in <strong>Labs &amp; practice</strong>, then choose it in the terminal selector. The normal analyst workflow no longer requires a separate host terminal.</p>
          <pre tabindex="0"><code>docker compose -f labs/ranges/office-network/compose.yaml exec analyst bash</code></pre>
          ${renderOptionNotes("find \"$CASE\" -type f -printf '%P\\t%s bytes\\n'\npython3 /lab-tools/correlate-incident.py --evidence \"$CASE\" --year 2026 --window-minutes 10 --output-dir \"$OUT/correlation\"")}
          ${renderOptionNotes("docker compose -f labs/ranges/office-network/compose.yaml exec analyst bash")}
          <p>With rootless Podman, use:</p>
          <pre tabindex="0"><code>podman compose -f labs/ranges/office-network/compose.yaml exec analyst bash</code></pre>
          <p>Inside that analyst shell, you are using a real Debian environment with GNU tools, Nmap, TShark, tcpdump, jq, Python and read-only synthetic evidence:</p>
          <pre tabindex="0"><code>id
bash --version
nmap --version
tshark --version
CASE=/lab/evidence/IR-2026-014
OUT=/tmp/reports/IR-2026-014
mkdir -p "$OUT"
find "$CASE" -type f -printf '%P\t%s bytes\n' | sort
bash /lab-tools/hash-evidence.sh create "$CASE" "$OUT/SHA256SUMS"
bash /lab-tools/ssh-auth-summary.sh "$CASE/logs/auth.log" "$OUT"
bash /lab-tools/nginx-access-summary.sh "$CASE/logs/nginx_access.log" "$OUT"
python3 /lab-tools/correlate-incident.py --evidence "$CASE" --year 2026 --window-minutes 10 --output-dir "$OUT/correlation"
bash /lab-tools/pcap-summary.sh "$CASE/network/IR-2026-014.pcap" "$OUT"
bash /lab-tools/nmap-office-inventory.sh "$OUT/port-scan"</code></pre>
          <p><strong>What this proves:</strong> these commands invoke actual GNU/Linux binaries against files in a real container filesystem. The scripts preserve source evidence and write derived reports to <code>/tmp/reports</code>. The Nmap script is fixed to the Office Network's internal service names; do not substitute public targets. The container has no raw-packet capabilities, host mounts, engine socket or external network.</p>
          <p><strong>For Podman:</strong> start the range with CyberQuest's local range manager so its PID limits are applied and checked. The analyst container is non-root and disposable.</p>
          <button class="text-link" type="button" data-document-path="./labs/PROFESSIONAL_REAL_WORLD_LABS.md">Open the complete real-world workflow and explanations →</button>
          <a class="text-link" href="./labs/analyst-workstation/README.md" target="_blank" rel="noopener">Read analyst workstation setup →</a>
        </section>
        <div class="terminal-setup-links"><button class="button button-primary button-small" type="button" data-document-path="./LEARNER_HANDBOOK.md">Read the beginner setup section first →</button><a class="text-link" href="https://ubuntu.com/desktop/docs/en/latest/tutorial/the-linux-command-line-for-beginners/" target="_blank" rel="noopener noreferrer">Ubuntu: learn the command line from zero ↗</a><a class="text-link" href="https://www.gnu.org/software/bash/manual/" target="_blank" rel="noopener noreferrer">GNU Bash reference manual ↗</a></div>
        <div class="isolated-terminal-connect">
          <label for="terminal-provider">Terminal environment
            <select id="terminal-provider" aria-label="Choose an isolated terminal environment">
              <option value="bubblewrap">Minimal Bubblewrap Bash sandbox</option>
              <option value="office-network">Office Network analyst workstation</option>
              <option value="blue-team-incident">Blue-team Incident analyst workstation</option>
            </select>
          </label>
          ${desktopRuntime.enabled
            ? `<p class="section-intro">${esc(desktopRuntime.error || (desktopRuntime.ready ? "The managed local Linux sidecar is running." : "Starting the managed local Linux sidecar…"))}</p>`
            : `<label>Local sidecar address<input id="terminal-sidecar-url" type="url" value="http://127.0.0.1:8765" autocomplete="url" aria-label="Local terminal sidecar address"></label>
              <label>Private launch token<input id="terminal-sidecar-token" type="password" autocomplete="off" spellcheck="false" aria-label="Private terminal token"></label>`}
          <button class="button button-secondary button-small" data-shell-action="connect" ${desktopRuntime.enabled && !desktopRuntime.ready ? "disabled" : ""}>Connect &amp; create session</button>
        </div>
        <p class="section-intro">For either analyst workstation, start the matching range first in Labs &amp; practice. The in-app shell connects only to that fixed, non-root analyst service. It can reach internal lab services and evidence, not the public internet or your host folders. Reset the whole range to remove temporary container files.</p>
        <div class="isolated-terminal-controls">
          <button class="button button-secondary button-small" data-shell-action="interrupt" disabled>Send Ctrl+C</button>
          <button class="button button-secondary button-small" data-shell-action="stop" disabled>Stop shell</button>
          <button class="button button-secondary button-small" data-shell-action="reset" disabled>Reset workspace</button>
          <button class="button button-secondary button-small" data-shell-action="destroy" disabled>Destroy session</button>
        </div>
        <div id="isolated-terminal-status" class="saved-label" role="status" aria-live="polite">Not connected. The virtual simulator remains available below.</div>
        <div id="isolated-terminal-host" class="isolated-terminal-host" role="application" aria-label="xterm.js terminal connected to the selected isolated CyberQuest Bash environment"></div>
        <small>Bubblewrap has no network. Analyst containers are non-root, have no host mounts or engine socket, and can reach only internal lab services. Sessions expire after 30 minutes. Use Stop or Destroy to close the shell; reset the entire range to clear its temporary filesystem.</small>
      </section>
`;
  }
  function append(lines, isCommand, error) {
    const out=document.getElementById("cl-terminal-output"); if(!out)return;
    if(isCommand){const row=document.createElement("div");row.className="cl-command-echo";row.textContent=`analyst@cq-practice:${cwd}$ ${lines}`;out.appendChild(row);}
    else (lines||[]).forEach(line=>{const row=document.createElement("div");row.className=error?"cl-error":"cl-result";row.textContent=line;out.appendChild(row);});
    out.scrollTop=out.scrollHeight;
  }
  function run() {
    const input=document.getElementById("cl-command"); if(!input)return;
    const line=input.value; if(!line.trim())return;
    append(line,true); input.value="";
    const result=execute(line);
    if(result.error)append([result.error],false,true); else append(result.output,false,false);
    const c=CHALLENGES.find(x=>x.id===activeId);
    if(grade(c,line.trim(),result)){
      if(!solved.includes(c.id)){solved.push(c.id);saveState();}
      document.getElementById("cl-status").textContent="Challenge completed · progress saved on this device";
      document.getElementById("cl-feedback").innerHTML=`<strong>Challenge complete.</strong> ${c.xp} XP earned. ${esc(c.concept)}`;
    }
    input.focus();
  }
  function select(id) { activeId=id; hintProgress=0; document.getElementById("view-root").innerHTML=render(); }
  document.addEventListener("click",e=>{
    const selectBtn=e.target.closest("[data-cl-select]"); if(selectBtn){select(selectBtn.dataset.clSelect);return;}
    if(e.target.closest("[data-cl-run]")){run();return;}
    if(e.target.closest("[data-cl-clear]")){const out=document.getElementById("cl-terminal-output");if(out)out.innerHTML="";return;}
    if(e.target.closest("[data-cl-reset]")){resetFS();setup(CHALLENGES.find(x=>x.id===activeId));const out=document.getElementById("cl-terminal-output");if(out)out.innerHTML='<div class="cl-welcome">Filesystem reset. Your current directory is /home/analyst.</div>';const title=document.querySelector(".cl-terminal-top b");if(title)title.textContent="analyst@cq-practice: /home/analyst";const prompt=document.querySelector(".cl-input-line span");if(prompt)prompt.textContent="analyst@cq-practice:/home/analyst$";return;}
    if(e.target.closest("[data-cl-hint]")){const c=CHALLENGES.find(x=>x.id===activeId);const hints=directHints(c);const fb=document.getElementById("cl-feedback");const hint=hints[Math.min(hintProgress,hints.length-1)];if(fb)fb.innerHTML=`<strong>Hint ${Math.min(hintProgress+1,hints.length)} of ${hints.length}:</strong> ${esc(hint)}`;hintProgress=Math.min(hintProgress+1,hints.length-1);const button=document.querySelector("[data-cl-hint]");if(button)button.textContent=hintProgress>=hints.length-1?"Repeat final hint":"Show next hint";return;}
  });
  document.addEventListener("keydown",e=>{if(e.key==="Enter"&&e.target.id==="cl-command"){e.preventDefault();run();}});
  window.CYBERQUEST_COMMAND_COUNT = CHALLENGES.length;
  window.CYBERQUEST_COMMAND_GYM = {
    getChallenges() {
      return CHALLENGES.map((c,index)=>({
        id:c.id,number:index+1,title:c.title,level:c.level,topic:c.topic,xp:c.xp,
        objective:c.objective,environment:c.startingEnvironment||"Fictional in-memory Linux workspace. It is not the host filesystem.",
        hint:c.hint||"",hints:directHints(c),concept:c.concept||"",
        steps:c.steps||["Read the objective.","Run a command in the training workspace.","Inspect the result and explain what it means."],
        expected:c.expected||"The command should complete without an error and produce the requested simulated result.",
        practice:c.practice||"Repeat the command and explain its output.",
        command:answer(c),
        options:flagNotes(c).map(item=>({flag:item[0],description:item[1],value:item[2]||""}))
      }));
    },
    getProgress() {
      if(!Array.isArray(solved))getState();
      return {solved:solved.slice(),count:CHALLENGES.length,completed:solved.length,percent:Math.round(solved.length/CHALLENGES.length*100)};
    },
    select(id) {
      getState();
      const c=CHALLENGES.find(item=>item.id===id);
      if(!c)return null;
      activeId=id;hintProgress=0;resetFS();setup(c);
      return this.getCurrent();
    },
    getCurrent() {
      const c=CHALLENGES.find(item=>item.id===activeId);
      return c?this.getChallenges().find(item=>item.id===c.id):null;
    },
    run(line) {
      getState();
      const c=CHALLENGES.find(item=>item.id===activeId);
      if(!c)return {output:[],error:"Select a challenge first.",correct:false};
      const result=execute(String(line||""));
      const correct=grade(c,String(line||"").trim(),result);
      if(correct&&!solved.includes(c.id)){solved.push(c.id);saveState();}
      return {output:result.output||[],error:result.error||null,correct,solved:solved.includes(c.id),progress:this.getProgress()};
    },
    hint() {
      const c=CHALLENGES.find(item=>item.id===activeId);
      if(!c)return {text:"Select a challenge first.",index:0,total:0};
      const hints=directHints(c),index=Math.min(hintProgress,hints.length-1);
      hintProgress=Math.min(hintProgress+1,hints.length-1);
      return {text:hints[index],index:index+1,total:hints.length};
    },
    reset() {
      const c=CHALLENGES.find(item=>item.id===activeId);
      resetFS();if(c)setup(c);
      return {cwd,challenge:c?c.id:""};
    }
  };
  window.renderCommandLab=render;
})();