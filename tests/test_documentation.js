const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const documentation = require("../documentation.js");

const root = path.resolve(__dirname, "..");
const index = fs.readFileSync(path.join(root, "DOCUMENTATION_INDEX.md"), "utf8");
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
const app = fs.readFileSync(path.join(root, "app.js"), "utf8");
const entries = documentation.parseIndex(index);
const paths = new Set(entries.map((entry) => entry.path.replace(/^\.\//, "")));
const serviceWorker = fs.readFileSync(path.join(root, "sw.js"), "utf8");
const learnerHandbook = path.join(root, "LEARNER_HANDBOOK.md");

function findMarkdown(directory, relative = "") {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    if (entry.name === "node_modules" || entry.name === ".git" ||
        entry.name === "dist-desktop" || entry.name === "target" ||
        entry.name === "test-results" || entry.name === "playwright-report") return [];
    const absolute = path.join(directory, entry.name);
    const childPath = path.join(relative, entry.name).split(path.sep).join("/");
    if (entry.isDirectory()) return findMarkdown(absolute, childPath);
    return entry.isFile() && entry.name.endsWith(".md") ? [`./${childPath}`] : [];
  });
}

assert.ok(entries.length >= 25, "The library should expose the project's learner and developer guides.");
assert.ok(paths.has("LEARNER_HANDBOOK.md"));
assert.ok(!paths.has("START_HERE_FIRST.md"));
assert.ok(!paths.has("SETUP_GUIDE.md"));
assert.match(html, /data-nav="documents"/, "The document library should be reachable in the main navigation.");
assert.match(html, /data-nav="sequence"/, "The ordered study route should be reachable.");
assert.match(html, /data-nav="setup"/, "The setup-readiness page should be reachable.");
assert.match(html, /src="documentation\.js"/, "The safe Markdown renderer must load before the app.");
assert.match(app, /renderDocumentation/, "The app should provide an in-app document reader.");
assert.match(app, /renderStudySequence/, "The app should provide the chronological study route.");
assert.match(app, /renderSetupReadiness/, "The app should provide a setup-readiness page.");
assert.match(app, /api\/v1\/diagnostics/, "The readiness page should request authenticated local diagnostics.");
assert.match(app, /diagnostics-token/, "The sidecar token should be entered into a password field.");
assert.match(app, /currentTokenField\.value = ""/, "The sidecar token field should be cleared after use.");
assert.match(app, /data-document-path/, "Each indexed guide should be selectable.");
assert.ok(entries.every((entry) => fs.existsSync(path.join(root, entry.path.replace(/^\.\//, "")))));
assert.deepEqual(
  [...paths].sort(),
  findMarkdown(root).map((file) => file.replace(/^\.\//, "")).sort(),
  "Every distributed Markdown file should appear in the searchable document index."
);
const markdownLinkPattern = /(?<!!)\[[^\]]*\]\(([^)]+)\)/g;
for (const source of findMarkdown(root)) {
  const absoluteSource = path.join(root, source.replace(/^\.\//, ""));
  const markdown = fs.readFileSync(absoluteSource, "utf8");
  for (const match of markdown.matchAll(markdownLinkPattern)) {
    const destination = match[1].trim().split(/\s+/, 1)[0].replace(/^<|>$/g, "");
    if (/^[a-z][a-z0-9+.-]*:/i.test(destination) || destination.startsWith("//")) continue;
    const localPath = decodeURIComponent(destination.split(/[?#]/, 1)[0]);
    if (!localPath) continue;
    const target = path.resolve(path.dirname(absoluteSource), localPath);
    assert.ok(
      target === root || target.startsWith(`${root}${path.sep}`),
      `${source} must not link outside the application package: ${destination}`
    );
    assert.ok(fs.existsSync(target), `${source} links to missing local file ${destination}`);
  }
}
for (const entry of entries) {
  assert.ok(serviceWorker.includes(`"./${entry.path.replace(/^\.\//, "")}"`), `${entry.path} must be cached for offline reading`);
}
assert.ok(fs.existsSync(learnerHandbook), "The consolidated learner handbook must exist.");
assert.ok(documentation.searchIndex(entries, "bash").some((entry) => entry.path.includes("LEARNER_HANDBOOK")));
assert.ok(documentation.searchIndex(entries, "not-a-real-document").length === 0);

const rendered = documentation.renderMarkdown([
  "# Safe preview",
  "",
  "Use **careful** steps, `python3`, and [the local guide](./LEARNER_HANDBOOK.md).",
  "",
  "- First step",
  "- Second step",
  "",
  "```html",
  "<script>alert(1)</script>",
  "```",
  "",
  "| Mode | Meaning |",
  "| --- | --- |",
  "| Simulator | Fictional environment |",
  "",
  "[unsafe](javascript:alert(1)) <img src=x onerror=alert(1)>"
].join("\n"), "http://127.0.0.1:8000/");

assert.match(rendered, /<h1>Safe preview<\/h1>/);
assert.match(rendered, /<strong>careful<\/strong>/);
assert.match(rendered, /<code>python3<\/code>/);
assert.match(rendered, /href="http:\/\/127\.0\.0\.1:8000\/LEARNER_HANDBOOK\.md"/);
assert.match(rendered, /<ul><li>First step<\/li><li>Second step<\/li><\/ul>/);
assert.match(rendered, /<table>/);
assert.match(rendered, /<pre tabindex="0"><code class="language-html">/, "Scrollable code examples must be keyboard-focusable.");
assert.match(rendered, /&lt;script&gt;alert\(1\)&lt;\/script&gt;/);
assert.doesNotMatch(rendered, /<script>|<img|javascript:/i);
const formattedLink = documentation.renderMarkdown(
  "[`LEARNER_HANDBOOK.md`](./LEARNER_HANDBOOK.md)",
  "http://127.0.0.1:8000/"
);
assert.match(formattedLink, /<a href="http:\/\/127\.0\.0\.1:8000\/LEARNER_HANDBOOK\.md"[^>]*><code>LEARNER_HANDBOOK\.md<\/code><\/a>/);
const nestedLink = documentation.renderMarkdown(
  "[exercise explanation](./EXPLANATIONS.md) [outside](../../../outside.md)",
  "http://127.0.0.1:8000/CyberQuest/labs/python/README.md",
  "http://127.0.0.1:8000/CyberQuest/"
);
assert.match(nestedLink, /href="http:\/\/127\.0\.0\.1:8000\/CyberQuest\/labs\/python\/EXPLANATIONS\.md"/);
assert.match(nestedLink, /data-document-path="\.\/labs\/python\/EXPLANATIONS\.md"/);
assert.doesNotMatch(nestedLink, /outside\.md/);
const packagedGuide = documentation.renderMarkdown(
  "[guide](./LEARNER_HANDBOOK.md) [script](./labs/windows-ad/scripts/cyberquest-ad-lab.sh)",
  "tauri://localhost/index.html",
  "tauri://localhost/"
);
assert.match(packagedGuide, /href="tauri:\/\/localhost\/LEARNER_HANDBOOK\.md" data-document-path="\.\/LEARNER_HANDBOOK\.md"/);
assert.match(packagedGuide, /href="tauri:\/\/localhost\/labs\/windows-ad\/scripts\/cyberquest-ad-lab\.sh"/);
assert.doesNotMatch(packagedGuide, /target="_blank"/, "Same-app links should not depend on opening a new window.");
const externalLink = documentation.renderMarkdown(
  "[official guide](https://example.com/guide)",
  "tauri://localhost/index.html",
  "tauri://localhost/"
);
assert.match(externalLink, /href="https:\/\/example\.com\/guide" target="_blank" rel="noopener noreferrer"/);
console.log(`Documentation checks passed: ${entries.length} indexed guides, offline coverage, search, safe Markdown rendering.`);
