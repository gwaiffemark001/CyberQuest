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
  const lessonNumbers=[...doc.matchAll(/^## Lesson\s+(\d+)\s*[—:-]/gm)].map(match=>match[1]);
  assert.deepEqual(lessonNumbers,["1","2","3"],module.id+" must contain exactly the three lessons tracked by the learner app");
  const lessonTitles=[...doc.matchAll(/^## Lesson\s+\d+\s*[—:-]\s*(.+)$/gm)].map(match=>match[1].trim());
  assert.deepEqual(lessonTitles,module.sections.map(section=>section.title),module.id+" lesson titles must match the learner index and Markdown headings");
  let codeFence=null;
  for(const [lineIndex,line] of doc.split("\n").entries()){
    const fence=line.match(/^\s*(```+|~~~+)/);
    if(fence){const marker=fence[1].slice(0,3);if(!codeFence)codeFence=marker;else if(codeFence===marker)codeFence=null;continue;}
    if(!codeFence)assert.equal((line.match(/`/g)||[]).length%2,0,module.doc+":"+(lineIndex+1)+" has an unmatched inline-code marker");
  }
  assert.equal(codeFence,null,module.doc+" contains an unclosed fenced code block");
  assert.ok(!/^\s*undefined\s*$/m.test(doc),module.id+" contains a literal undefined placeholder");
  for(const required of ["Learning outcomes","Technical model","Lesson 1","Lesson 2","Lesson 3","Command walkthrough","Guided practical","Independent task","Defensive","Evidence","cleanup"]){
    assert.ok(doc.toLowerCase().includes(required.toLowerCase()),module.id+" missing "+required);
  }
  const q=module.checkpoint;
  assert.ok(q.choices.length>=4);
  assert.ok(q.answer>=0&&q.answer<q.choices.length);
  assert.ok(q.explanation.length>20);
}

// Beginner-accessibility contracts: each module must explain its own short forms.
const glossaryPath=path.join(root,"docs/BEGINNER_GLOSSARY.md");
const glossary=fs.readFileSync(glossaryPath,"utf8");
const curriculumGuide=fs.readFileSync(path.join(root,"curriculum/README.md"),"utf8");
const lessonSchema=JSON.parse(fs.readFileSync(path.join(root,"docs/lesson-schema.json"),"utf8"));
const beginnerMap=fs.readFileSync(path.join(root,"docs/BEGINNER_LEARNING_MAP.md"),"utf8");
assert.ok(readmeHasBeginnerMap(curriculumGuide));
function readmeHasBeginnerMap(text){ return text.includes("BEGINNER_LEARNING_MAP.md"); }
for(const module of data.modules){
  assert.ok(beginnerMap.includes(module.title),"beginner map missing module: "+module.id);
  const mapStart=beginnerMap.indexOf("### "+module.title);
  assert.ok(mapStart>=0,"beginner map missing module section: "+module.id);
  const nextMapModule=beginnerMap.indexOf("\n### ",mapStart+1);
  const moduleMap=beginnerMap.slice(mapStart,nextMapModule<0?beginnerMap.length:nextMapModule);
  const mapLessonTitles=[...moduleMap.matchAll(/^\*\*Lesson\s+\d+\s+—\s*(.+)\*\*$/gm)].map(match=>match[1].trim());
  assert.deepEqual(mapLessonTitles,module.sections.map(section=>section.title),module.id+" learning-map titles must match its three Markdown lessons");
  for(const section of module.sections){
    assert.ok(beginnerMap.includes(section.title),"beginner map missing lesson: "+section.title);
  }
}

assert.ok(curriculumGuide.includes("Plain-language teaching requirements"));
assert.ok(curriculumGuide.includes("What should I see?"));
assert.ok(glossary.includes("Transmission Control Protocol"));
assert.ok(glossary.includes("Security Operations Center"));
assert.ok(glossary.includes("Denial of Service"));
assert.ok(lessonSchema.properties.plainLanguageSummary);
assert.ok(lessonSchema.properties.acronyms);
for(const field of ["whereToType","whatToDo","whatToExpect","whatItMeans","ifDifferent"]){
  assert.ok(lessonSchema.properties.workflow.items.required.includes(field),"lesson schema missing beginner step field: "+field);
}
for(const module of data.modules){
  const doc=fs.readFileSync(path.join(root,module.doc),"utf8");
  assert.ok(doc.includes("## Short forms you may see in this module"),module.id+" missing its module-specific short-form guide");
  assert.ok(doc.includes("../../docs/BEGINNER_GLOSSARY.md"),module.id+" missing beginner dictionary link");
}
const sshBeginnerGuide=fs.readFileSync(path.join(root,"curriculum/shared/linux-admin-services-ssh.md"),"utf8");
for(const required of [
  "sudo adduser cqstudent",
  "getent passwd cqstudent",
  "ssh-keyscan -t ed25519 -p 22 TARGET_IP | ssh-keygen -lf -",
  "SHA256:",
  "python3 -m http.server 8080 --bind 127.0.0.1",
  "HTTP/1.0 200 OK",
  "received-report.txt",
  "cqstudent@TARGET_IP"
]){
  assert.ok(sshBeginnerGuide.includes(required),"SSH beginner walkthrough missing: "+required);
}
assert.ok(!sshBeginnerGuide.includes("labuser@TARGET_IP"),"SSH examples must use the account created by the lesson");

const networkBeginnerGuide=fs.readFileSync(path.join(root,"curriculum/shared/networking-protocols-and-packets.md"),"utf8");
for(const required of [
  "ipcalc 192.168.10.70/27",
  "ipcalc 192.168.10.70/28",
  "python3 -m http.server 8000 --bind 127.0.0.1",
  "nc -vz 127.0.0.1 8000",
  "loopback-8000.pcap",
  "tshark -r",
  "HTTP/1.0 200 OK",
  "sha256sum"
]){
  assert.ok(networkBeginnerGuide.includes(required),"Networking beginner walkthrough missing: "+required);
}

const pythonBeginnerGuide=fs.readFileSync(path.join(root,"curriculum/shared/python-programming-foundations.md"),"utf8");
for(const required of [
  "cat > types_demo.py <<'PY'",
  "python types_demo.py",
  "cat > collections_demo.py <<'PY'",
  "python conditions_demo.py",
  "cat > function_demo.py <<'PY'",
  "cat > events.json <<'JSON'",
  "cat > read_json.py <<'PY'",
  "cat > users.csv <<'CSV'",
  "cat > read_csv.py <<'PY'",
  "python cli_demo.py events.json --limit 2",
  "cat > subprocess_demo.py <<'PY'",
  "python -m unittest -v",
  "INFO Read input file"
]){
  assert.ok(pythonBeginnerGuide.includes(required),"Python beginner walkthrough missing: "+required);
}

const pythonSecurityGuide=fs.readFileSync(path.join(root,"curriculum/shared/python-security-libraries.md"),"utf8");
for(const required of [
  "docker compose -f labs/juice-shop/compose.yaml up -d",
  "cat > request_demo.py <<'PY'",
  "python request_demo.py",
  "cat > session_demo.py <<'PY'",
  "loopback-8000.pcap",
  "cat > scapy_read_demo.py <<'PY'",
  "cat > pyshark_read_demo.py <<'PY'",
  "New-Item -ItemType Directory -Force -Path C:" + String.fromCharCode(92) + "CQ-PYTHON-LAB",
  "wevtutil epl System",
  "owned-export.evtx",
  "display_filter=" + String.fromCharCode(34) + "tcp.port == 8000" + String.fromCharCode(34),
  "cat > evtx_preview.py <<'PY'",
  "mkdir -p evidence/CQ-PYTHON-001",
  "Processed 3 events; 0 malformed records."
]){
  assert.ok(pythonSecurityGuide.includes(required),"Python security-libraries beginner walkthrough missing: "+required);
}

const virtualizationBeginnerGuide=fs.readFileSync(path.join(root,"curriculum/shared/virtualization-and-lab-operations.md"),"utf8");
for(const required of [
  "python3 labs/linux-target/vmctl.py preflight",
  "python3 labs/linux-target/vmctl.py create --iso",
  "--memory-mib 3072",
  "ip route | grep -F '192.168.77.'",
  "sudo virsh --connect qemu:///system net-dhcp-leases cyberquest-isolated",
  "scp labs/linux-target/provision-lab.sh cqstudent@GUEST_IP",
  "sudo bash /home/cqstudent/provision-lab.sh --confirm-disposable-vm",
  "python3 labs/linux-target/vmctl.py snapshot --name clean-install",
  "python3 labs/linux-target/vmctl.py restore --name clean-install",
  "docker compose -f labs/juice-shop/compose.yaml port juice-shop 3000",
  "127.0.0.1:3000"
]){
  assert.ok(virtualizationBeginnerGuide.includes(required),"Virtualization beginner walkthrough missing: "+required);
}

const webHttpBeginnerGuide=fs.readFileSync(path.join(root,"curriculum/shared/web-http-api-foundations.md"),"utf8");
for(const required of [
  "docker compose -f labs/juice-shop/compose.yaml port juice-shop 3000",
  "http://127.0.0.1:3000/",
  "Press F12 on your keyboard",
  "mkdir -p evidence/http-foundation",
  "cat > json_demo.py <<'PY'",
  "openssl req -x509 -newkey rsa:2048 -keyout lab-key.pem",
  "openssl s_server -accept 127.0.0.1:8443",
  "Verify return code: 0 (ok)",
  "Origin: http://127.0.0.1:8080",
  "cat > index.html <<'HTML'",
  "python3 -m http.server 8080 --bind 127.0.0.1",
  "rm -f evidence/http-foundation/cookies.txt"
]){
  assert.ok(webHttpBeginnerGuide.includes(required),"Web/HTTP beginner walkthrough missing: "+required);
}

const windowsBeginnerGuide=fs.readFileSync(path.join(root,"curriculum/shared/windows-and-active-directory-foundations.md"),"utf8");
for(const required of [
  "Open the CQ-WIN01 console in Virtual Machine Manager",
  "Get-LocalUser |",
  'Get-LocalGroupMember -Group "Administrators"',
  "Remove-Item -LiteralPath C:\\CQ-Permissions -Recurse",
  "Start-Process notepad.exe",
  "wevtutil epl Security C:\\CQ-Windows-Evidence\\Security.evtx",
  "nltest /dsgetdc:cq-lab.test",
  "Resolve-DnsName -Type SRV _ldap._tcp.dc._msdcs.cq-lab.test",
  'Get-ADUser -Identity "leo.morgan"',
  'Get-ADComputer -Identity "CQ-WIN01"',
  "klist tgt",
  "gpresult /scope computer /r"
]){
  assert.ok(windowsBeginnerGuide.includes(required),"Windows/AD beginner walkthrough missing: "+required);
}

const windowsSocGuide=fs.readFileSync(path.join(root,"curriculum/soc/windows-event-logs-sysmon.md"),"utf8");
for(const required of [
  "before-cq-sysmon",
  'auditpol /set /subcategory:"Process Creation" /success:enable',
  "EnableScriptBlockLogging",
  "Install-CQSysmon.ps1 -SysmonPath C:\\CQ-SOC-Lab\\Sysmon64.exe -ConfirmCyberQuestLab -SnapshotVerified -AcceptSysmonEula",
  "CQ-SYSMON-TRAINING-MARKER",
  "Configure-CQWazuhChannels.ps1 -AgentConfigPath",
  "CQ-WAZUH-TRAINING-MARKER",
  "Get-Service WazuhSvc",
  "wevtutil epl Microsoft-Windows-Sysmon/Operational"
]){
  assert.ok(windowsSocGuide.includes(required),"Windows SOC beginner walkthrough missing: "+required);
}

const adPentestBeginnerGuide=fs.readFileSync(path.join(root,"curriculum/pentest/windows-active-directory.md"),"utf8");
for(const required of [
  "cq-ad-client",
  "hostname",
  "nltest /dsgetdc:cq-lab.test",
  "Test-NetConnection 192.168.77.30 -Port 389",
  'Get-ADUser -Identity "leo.morgan"',
  'Get-ADGroupMember -Identity "Domain Admins" -Recursive',
  "ServicePrincipalName",
  "DoesNotRequirePreAuth",
  "msDS-AllowedToDelegateTo",
  "klist tgt",
  "labs/windows-ad/README_S4U.md"
]){
  assert.ok(adPentestBeginnerGuide.includes(required),"Windows AD assessment beginner walkthrough missing: "+required);
}

const rewrittenBeginnerModules = [
  "curriculum/pentest/credential-security.md",
  "curriculum/pentest/engagement-reconnaissance.md",
  "curriculum/pentest/exploit-validation.md",
  "curriculum/pentest/internal-networks-pivoting.md",
  "curriculum/pentest/linux-privilege-assessment.md",
  "curriculum/pentest/nmap-enumeration.md",
  "curriculum/pentest/service-enumeration.md",
  "curriculum/pentest/vulnerability-validation.md",
  "curriculum/pentest/web-application-api-testing.md",
  "curriculum/pentest/wireless-assessment-evil-twin.md",
  "curriculum/soc/digital-forensics-and-evidence.md",
  "curriculum/soc/incident-response-nist-800-61r3.md",
  "curriculum/soc/linux-telemetry-auditd.md",
  "curriculum/soc/malware-static-triage.md",
  "curriculum/soc/network-traffic-analysis.md",
  "curriculum/soc/soc-operations-triage.md",
  "curriculum/soc/suricata-snort.md",
  "curriculum/soc/threat-intelligence-and-hunting.md",
  "curriculum/soc/vulnerability-management-and-capstone.md",
  "curriculum/soc/wazuh-siem-engineering.md",
  "curriculum/soc/sigma-yara-detection-engineering.md",
  "curriculum/shared/assessment-methods.md",
  "curriculum/pentest/reporting-and-retest.md"
];
for (const modulePath of rewrittenBeginnerModules) {
  const moduleText = fs.readFileSync(path.join(root,modulePath),"utf8");
  const checkpointCount = (moduleText.match(/^### Beginner checkpoint —/gm) || []).length;
  assert.strictEqual(checkpointCount,3,modulePath+" must contain one beginner checkpoint for each of its three lessons");
  let inCheckpoint=false;
  let checkpointFence=null;
  for(const [lineIndex,line] of moduleText.split("\n").entries()){
    if(/^### Beginner checkpoint —/.test(line)) inCheckpoint=true;
    else if(inCheckpoint && /^#{1,3}\s/.test(line)) inCheckpoint=false;
    if(inCheckpoint){
      const fence=line.match(/^(```|~~~)/);
      if(fence){ if(checkpointFence===fence[1]) checkpointFence=null; else if(!checkpointFence) checkpointFence=fence[1]; continue; }
      if(checkpointFence) continue;
      const inlineTicks=(line.match(/`/g)||[]).length;
      assert.equal(inlineTicks%2,0,modulePath+":"+(lineIndex+1)+" has an unclosed inline-code marker in its beginner checkpoint");
    }
  }
}
const sigmaBeginnerGuide=fs.readFileSync(path.join(root,"curriculum/soc/sigma-yara-detection-engineering.md"),"utf8");
assert.ok(sigmaBeginnerGuide.includes("Install-CQSysmon.ps1 -SysmonPath C:\\CQ-SOC-Lab\\Sysmon64.exe"),"Sigma lesson must use the guarded CyberQuest Sysmon installer");
assert.ok(!sigmaBeginnerGuide.includes(".\\Sysmon64.exe -accepteula -i"),"Sigma lesson must not bypass the guarded Sysmon configuration");
const webApiBeginnerGuide=fs.readFileSync(path.join(root,"curriculum/pentest/web-application-api-testing.md"),"utf8");
assert.ok(webApiBeginnerGuide.includes("Origin: http://127.0.0.1:8080"),"CORS lesson must use a distinct local origin");
assert.ok(!webApiBeginnerGuide.includes("Origin: http://127.0.0.1:3000"),"CORS preflight example must not use same-origin headers");

const firstFoundations=fs.readFileSync(path.join(root,"curriculum/shared/assessment-methods.md"),"utf8");
const firstFoundationsLower=firstFoundations.toLowerCase();
for(const required of [
  "First, what are you learning to do?",
  "Example of what you might see:",
  "## Lesson 2 — Keep evidence safe",
  "## Lesson 3 — Choose safe tests",
  "127.0.0.1",
  "stop condition",
  "denial-of-service (trying to make a service stop working"
]){
  assert.ok(firstFoundationsLower.includes(required.toLowerCase()),"beginner foundations lesson missing: "+required);
}
assert.ok(!JSON.stringify(data).toLowerCase().includes("core-operator-career"));
assert.ok(!JSON.stringify(data).toLowerCase().includes("purple-team-path"));
console.log("Curriculum checks passed: two paths, nine shared foundations, 33 modules and 99 lesson sections.");
