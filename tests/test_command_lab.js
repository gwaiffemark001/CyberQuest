const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const path = require("node:path");
const root = path.resolve(__dirname, "..");
const listeners = {};
const storage = new Map([["cq-command-lab", JSON.stringify({ solved: [] })]]);
const document = {
  addEventListener: (event, handler) => { listeners[event] = handler; },
  getElementById: () => null,
  querySelector: () => null,
  createElement: () => ({ className: "", textContent: "", appendChild() {}, set scrollTop(value) {} }),
};
const window = {};
const context = vm.createContext({
  window, document, console,
  localStorage: { getItem: (key) => storage.get(key) || null, setItem: (key, value) => storage.set(key, value) },
});
for (const file of ["command-challenges.js", "command-lab.js"]) {
  vm.runInContext(fs.readFileSync(path.join(root, file), "utf8"), context, { filename: file });
}
assert.equal(window.CYBERQUEST_COMMAND_COUNT, 122);
const html = window.renderCommandLab();
assert.equal((html.match(/data-cl-select=/g) || []).length, 122);
assert.match(html, /REAL BASH AND VIRTUAL PRACTICE/);
assert.match(html, /Real Bash workflows: examples and what to verify/);
assert.match(html, /Understand the concept behind this task/);
assert.match(html, /Show the full solution and reasoning/);
assert.match(html, /Beginner Linux command challenges · 122 progressive tasks/);
assert.match(html, /<details class="cl-concept cl-simulator-panel" open>/);
assert.ok(html.indexOf("cl-simulator-panel") < html.indexOf("isolated-terminal"), "Beginner drills must appear before the optional analyst terminal.");
const flags = (id) => Array.from(window.CYBERQUEST_GRADING.flagNotes(id)).map(([flag, , value]) => `${flag}${value ? ` ${value}` : ""}`);
assert.deepEqual(flags("cl-05"), ["-n 3"], "Line-count options should be explained for tail.");
assert.deepEqual(flags("cl-12"), ["-d ,", "-f 1"], "Delimiter and field options should be explained for cut.");
assert.deepEqual(flags("cl-68"), ["-d ' '", "-f 1"], "Quoted space delimiters should remain understandable.");
assert.deepEqual(flags("cl-33"), ["-i"], "Case-insensitive search should explain grep -i.");
assert.deepEqual(flags("cl-11"), ["-c"], "uniq -c should explain its count option.");
assert.match(html, /Office Network analyst workstation/);
assert.match(html, /Blue-team Incident analyst workstation/);
assert.match(html, /terminal-provider/);
assert.match(html, /data-shell-action="connect"/);
assert.match(html, /terminal-provider/);
assert.match(html, /Office Network analyst workstation/);
assert.match(html, /Blue-team Incident analyst workstation/);
assert.match(html, /<details class="cl-concept cl-simulator-panel" open>/);
assert.match(html, /docker compose -f labs\/ranges\/office-network\/compose\.yaml exec analyst bash/);
assert.match(html, /bash \/lab-tools\/ssh-auth-summary\.sh/);
assert.match(html, /tshark --version/);
assert.match(html, /IR-2026-014/);
assert.match(html, /Validation: your command passes if it produces the right output or file changes, however you write it\. It does not execute Bash/);
assert.match(html, /Mode 2 · Real isolated Linux Bash/);
assert.match(html, /isolated-terminal-host/);
assert.match(html, /Real Bash workflows: examples and what to verify/);
assert.match(html, /grep -nE/);
assert.match(html, /sha256sum/);
assert.ok(listeners.click && listeners.keydown, "Expected the command UI to register interaction handlers");

const optionDescriptions = (command) => window.CYBERQUEST_COMMAND_REFERENCE.explain(command)
  .map((item) => item.command + " " + item.flag + (item.value ? " " + item.value : ""));
assert.deepEqual(optionDescriptions("find . -maxdepth 2 -type f -print"), ["find -maxdepth 2", "find -type f", "find -print"]);
assert.deepEqual(optionDescriptions("awk -F'[ =]' '/failed/{print $4, $6}' logs/auth.log"), ["awk -F '[ =]'"]);
assert.deepEqual(optionDescriptions("ps -eo pid,ppid,user,stat --sort=pid"), ["ps -e", "ps -o pid,ppid,user,stat", "ps --sort pid"]);
assert.deepEqual(optionDescriptions("ss -tulpn"), ["ss -t", "ss -u", "ss -l", "ss -p", "ss -n"]);
assert.deepEqual(optionDescriptions("docker compose -f labs/ranges/office-network/compose.yaml exec analyst bash"), ["compose -f labs/ranges/office-network/compose.yaml"]);
assert.deepEqual(optionDescriptions("python3 correlate-incident.py --evidence sample --year 2026 --window-minutes 10 --output-dir reports"), ["correlate-incident.py --evidence sample", "correlate-incident.py --year 2026", "correlate-incident.py --window-minutes 10", "correlate-incident.py --output-dir reports"]);
assert.deepEqual(optionDescriptions("grep -nF 'WARN.*' logs/auth.log"), ["grep -n", "grep -F"], "Combined grep options should each be explained.");
assert.deepEqual(optionDescriptions("nmap -sT -Pn -p 22,80 192.0.2.10"), ["nmap -sT", "nmap -Pn", "nmap -p 22,80"], "Nmap host discovery and DNS options must not be confused.");
assert.deepEqual(optionDescriptions("nmap -n -Pn -p 443 192.0.2.10"), ["nmap -n", "nmap -Pn", "nmap -p 443"]);
assert.deepEqual(optionDescriptions("grep -A 2 'failed' auth.log"), ["grep -A 2"], "grep context options must explain their following line count.");
assert.deepEqual(optionDescriptions("journalctl --no-pager -n 30 -u ssh.service"), ["journalctl --no-pager", "journalctl -n 30", "journalctl -u ssh.service"], "Journal filters and pager controls must be explained.");
assert.deepEqual(optionDescriptions("tcpdump -r sample.pcap -c 20"), ["tcpdump -r sample.pcap", "tcpdump -c 20"], "Packet capture read/count options must be explained.");
assert.deepEqual(optionDescriptions("tar -czf reports.tar.gz reports/"), ["tar -c", "tar -z", "tar -f reports.tar.gz"], "Combined archive options must each be explained.");

for (const challenge of window.CYBERQUEST_GRADING.list) {
  const solution = window.CYBERQUEST_GRADING.answer(challenge.id);
  if (/\s-[A-Za-z]/.test(solution)) {
    assert.ok(window.CYBERQUEST_GRADING.flagNotes(challenge.id).length > 0,
      `Every option in the beginner challenge should have a learner-facing explanation: ${challenge.id} · ${solution}`);
  }
}

console.log("Command laboratory render checks passed: 122 tasks, beginner-first layout and per-option explanations are present.");
