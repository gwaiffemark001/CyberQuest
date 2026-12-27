(function (root) {
  "use strict";

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, (character) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    })[character]);
  }

  function parseIndex(markdown) {
    const entries = [];
    const seen = new Set();
    let section = "General";

    for (const line of String(markdown).split(/\r?\n/)) {
      const heading = line.match(/^##\s+(.+?)\s*$/);
      if (heading) {
        section = heading[1];
        continue;
      }

      const link = line.match(/^\s*-\s+\[`([^`]+)`\]\(([^)]+\.md)\)\s+—\s+(.+?)\s*$/u);
      if (!link) continue;

      const [ , title, href, summary ] = link;
      if (!href.startsWith("./") || href.includes("?") || href.includes("#")) continue;
      const segments = href.slice(2).split("/");
      if (segments.some((segment) => !segment || segment === "." || segment === ".." || !/^[A-Za-z0-9._-]+$/.test(segment))) continue;

      const path = `./${segments.join("/")}`;
      if (seen.has(path)) continue;
      seen.add(path);
      entries.push({ title, path, summary, section });
    }

    return entries;
  }

  function searchIndex(entries, query) {
    const term = String(query || "").trim().toLocaleLowerCase();
    if (!term) return entries.slice();
    return entries.filter((entry) => (
      `${entry.title} ${entry.path} ${entry.summary} ${entry.section}`.toLocaleLowerCase().includes(term)
    ));
  }

  function safeLink(destination, baseUrl, appRootUrl) {
    let base;
    let appRoot;
    let target;
    try {
      base = new URL(baseUrl);
      appRoot = new URL(appRootUrl || "./", base);
      target = new URL(destination, base);
    } catch {
      return null;
    }
    if (target.username || target.password) return null;
    if (target.protocol === "https:" && target.origin !== base.origin) {
      return { href: target.href, external: true, documentPath: "" };
    }
    if (!["http:", "https:", "tauri:"].includes(target.protocol) ||
      target.origin !== base.origin || !target.pathname.startsWith(appRoot.pathname)) return null;
    const relativePath = target.pathname.slice(appRoot.pathname.length);
    const documentPath = target.pathname.toLowerCase().endsWith(".md") &&
      relativePath && !target.search && !target.hash
      ? `./${decodeURIComponent(relativePath)}`
      : "";
    return { href: target.href, external: false, documentPath };
  }

  function renderInline(source, baseUrl, appRootUrl) {
    const pattern = /`([^`]+)`|\[([^\]]+)\]\(([^)\s]+)\)|\*\*(.+?)\*\*|\*([^*]+)\*/g;
    let html = "";
    let cursor = 0;
    let match;

    while ((match = pattern.exec(source))) {
      html += escapeHtml(source.slice(cursor, match.index));
      if (match[1] !== undefined) {
        html += `<code>${escapeHtml(match[1])}</code>`;
      } else if (match[2] !== undefined) {
        const link = safeLink(match[3], baseUrl, appRootUrl);
        const label = renderInline(match[2], baseUrl, appRootUrl);
        html += link
          ? `<a href="${escapeHtml(link.href)}"${link.documentPath ? ` data-document-path="${escapeHtml(link.documentPath)}"` : ""}${link.external ? ' target="_blank" rel="noopener noreferrer"' : ""}>${label}</a>`
          : label;
      } else if (match[4] !== undefined) {
        html += `<strong>${escapeHtml(match[4])}</strong>`;
      } else {
        html += `<em>${escapeHtml(match[5])}</em>`;
      }
      cursor = pattern.lastIndex;
    }
    return html + escapeHtml(source.slice(cursor));
  }

  function splitTableRow(line) {
    return line.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((cell) => cell.trim());
  }

  function isTableDelimiter(line) {
    const cells = splitTableRow(line);
    return cells.length > 1 && cells.every((cell) => /^:?-{3,}:?$/.test(cell));
  }

  function renderMarkdown(markdown, baseUrl = "https://cyberquest.invalid/", appRootUrl) {
    const lines = String(markdown).replace(/\r\n?/g, "\n").split("\n");
    const blocks = [];
    let index = 0;

    while (index < lines.length) {
      const line = lines[index];
      if (!line.trim()) {
        index += 1;
        continue;
      }

      const fence = line.match(/^\s*```([A-Za-z0-9_-]*)\s*$/);
      if (fence) {
        index += 1;
        const code = [];
        while (index < lines.length && !/^\s*```\s*$/.test(lines[index])) {
          code.push(lines[index]);
          index += 1;
        }
        if (index < lines.length) index += 1;
        const language = fence[1] ? ` class="language-${escapeHtml(fence[1])}"` : "";
        blocks.push(`<pre tabindex="0"><code${language}>${escapeHtml(code.join("\n"))}</code></pre>`);
        continue;
      }

      const heading = line.match(/^(#{1,6})\s+(.+?)\s*#*\s*$/);
      if (heading) {
        const level = heading[1].length;
        blocks.push(`<h${level}>${renderInline(heading[2], baseUrl, appRootUrl)}</h${level}>`);
        index += 1;
        continue;
      }

      if (/^\s*(---+|\*\*\*+)\s*$/.test(line)) {
        blocks.push("<hr>");
        index += 1;
        continue;
      }

      if (index + 1 < lines.length && line.includes("|") && isTableDelimiter(lines[index + 1])) {
        const headers = splitTableRow(line);
        index += 2;
        const rows = [];
        while (index < lines.length && lines[index].includes("|") && lines[index].trim()) {
          rows.push(splitTableRow(lines[index]));
          index += 1;
        }
        const headerHtml = headers.map((cell) => `<th>${renderInline(cell, baseUrl, appRootUrl)}</th>`).join("");
        const bodyHtml = rows.map((row) => `<tr>${headers.map((_, column) => `<td>${renderInline(row[column] || "", baseUrl, appRootUrl)}</td>`).join("")}</tr>`).join("");
        blocks.push(`<div class="document-table-wrap"><table><thead><tr>${headerHtml}</tr></thead><tbody>${bodyHtml}</tbody></table></div>`);
        continue;
      }

      const unordered = line.match(/^\s*[-*+]\s+(.+)$/);
      const ordered = line.match(/^\s*\d+[.)]\s+(.+)$/);
      if (unordered || ordered) {
        const listType = unordered ? "ul" : "ol";
        const items = [];
        while (index < lines.length) {
          const item = lines[index].match(unordered ? /^\s*[-*+]\s+(.+)$/ : /^\s*\d+[.)]\s+(.+)$/);
          if (!item) break;
          items.push(`<li>${renderInline(item[1], baseUrl, appRootUrl)}</li>`);
          index += 1;
        }
        blocks.push(`<${listType}>${items.join("")}</${listType}>`);
        continue;
      }

      if (/^\s*>\s?/.test(line)) {
        const quote = [];
        while (index < lines.length && /^\s*>\s?/.test(lines[index])) {
          quote.push(lines[index].replace(/^\s*>\s?/, ""));
          index += 1;
        }
        blocks.push(`<blockquote><p>${renderInline(quote.join(" "), baseUrl, appRootUrl)}</p></blockquote>`);
        continue;
      }

      const paragraph = [line.trim()];
      index += 1;
      while (index < lines.length && lines[index].trim() && !/^\s*(#{1,6}\s|```|[-*+]\s|\d+[.)]\s|>\s?)/.test(lines[index])) {
        paragraph.push(lines[index].trim());
        index += 1;
      }
      blocks.push(`<p>${renderInline(paragraph.join(" "), baseUrl, appRootUrl)}</p>`);
    }

    return blocks.join("\n");
  }

  const api = { parseIndex, searchIndex, renderMarkdown };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  if (root) root.CyberQuestDocumentation = api;
})(typeof window === "undefined" ? globalThis : window);
