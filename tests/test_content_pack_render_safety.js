const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const path = require("node:path");
const root = path.resolve(__dirname, "..");
const source = fs.readFileSync(path.join(root, "app.js"), "utf8");
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
const safeTextMatch = source.match(/function safeText\(value\) \{[\s\S]*?\n\}/);
const linkTermsMatch = source.match(/function linkGlossaryTerms\(escapedText\) \{[\s\S]*?\n\}/);
const courseMarkupMatch = source.match(/function courseMarkup\(text\) \{[\s\S]*?\n\}/);
assert.ok(safeTextMatch, "Shared safeText renderer must exist");
assert.ok(linkTermsMatch, "Inline glossary linker must exist");
assert.ok(courseMarkupMatch, "Course markup renderer must exist");
const context = {
  GLOSSARY: [["IP address", "A logical address used to identify a device interface on an IP network."]],
  window: { ACADEMY_GLOSSARY: [["SQL injection", "A weakness where untrusted input changes the meaning of a database query."]] }
};
vm.createContext(context);
vm.runInContext(`${safeTextMatch[0]}\n${linkTermsMatch[0]}\n${courseMarkupMatch[0]}\nthis.safeText = safeText; this.courseMarkup = courseMarkup;`, context);
const attack = `<img src=x onerror=alert(1)> <script>alert('x')</script>`;
assert.equal(context.safeText(attack), "&lt;img src=x onerror=alert(1)&gt; &lt;script&gt;alert(&#39;x&#39;)&lt;/script&gt;");
assert.equal(context.courseMarkup(attack), context.safeText(attack), "Imported HTML-like strings must render as inert text");
const formatted = context.courseMarkup("Use <code>grep</code> with an IP address. SQL injection is another topic. IP address appears again.");
assert.match(formatted, /<code>grep<\/code>/, "Explicit inline code formatting should remain available");
assert.match(formatted, /data-glossary-term="IP address"/, "Technical terms should open their glossary definition");
assert.match(formatted, /data-glossary-term="SQL injection"/, "Terms from the expanded glossary should also be linked");
assert.equal((formatted.match(/data-glossary-term="IP address"/g) || []).length, 1, "Only the first occurrence of each term should be linked in a lesson block");
assert.doesNotMatch(formatted, /<code><button/, "Code samples must remain code rather than becoming nested glossary controls");
assert.match(html, /id="term-dialog"/, "The page must provide the accessible definition dialog");
assert.match(source, /getElementById\("term-dialog"\)\.showModal\(\)/, "Clicking a term must open the definition dialog");
console.log("Content rendering checks passed: untrusted HTML is escaped, code stays inert, inline glossary links work for both glossaries, and definition dialog is wired.");
