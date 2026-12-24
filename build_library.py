"""Rebuild offline-library/ from openly licensed sources. Needs git, internet and `pip install markdown`."""
import html, json, re, shutil, subprocess, tempfile
from pathlib import Path
import markdown
OUT = Path(__file__).parent / "offline-library"
TLDR = "cat cd ls pwd grep head tail find wc sort uniq cut cp mv rm mkdir touch echo chmod chown ps ss ip ssh curl tar sha256sum journalctl whoami id uname date history".split()
SOURCES = [  # title, repo, folder, licence
    ("OWASP Cheat Sheets", "OWASP/CheatSheetSeries", "cheatsheets", "CC BY-SA 4.0"),
    ("OWASP Top 10", "OWASP/Top10", "2025/docs/en", "CC BY-SA 4.0"),
    ("OWASP Web Security Testing Guide", "OWASP/wstg", "document", "CC BY-SA 4.0"),
    ("OWASP ASVS", "OWASP/ASVS", "5.0/en", "CC BY-SA 4.0"),
    ("Command help (tldr-pages)", "tldr-pages/tldr", "pages", "CC BY 4.0"),
]
CSS = "<meta charset=utf-8><meta name=viewport content='width=device-width'><meta name=color-scheme content='light dark'><meta http-equiv=Content-Security-Policy content=\"script-src 'none'\"><style>body{font:16px/1.6 system-ui;max-width:52rem;margin:auto;padding:1rem}pre{overflow:auto}table{border-collapse:collapse}td,th{border:1px solid #888;padding:4px}</style>"
shutil.rmtree(OUT, ignore_errors=True); OUT.mkdir()
index = []
with tempfile.TemporaryDirectory() as tmp:
    for n, (title, repo, sub, lic) in enumerate(SOURCES):
        clone = Path(tmp) / str(n)
        subprocess.run(["git", "clone", "-q", "--depth", "1", f"https://github.com/{repo}", str(clone)], check=True)
        root = clone / sub
        if repo.startswith("tldr"):
            files = [p for c in TLDR for d in ("common", "linux") if (p := root / d / f"{c}.md").exists()]
        else:
            files = sorted(root.rglob("*.md"))
        dest = OUT / str(n); links = []
        for f in files:
            rel = f.relative_to(root).with_suffix(".html")
            text = f.read_text(encoding="utf-8", errors="replace")
            body = markdown.markdown(text, extensions=["tables", "fenced_code", "toc"])
            body = re.sub(r"(?is)<script.*?</script>|<img[^>]*>", "", body)
            body = re.sub(r'(href="(?!https?:)[^"#]*)\.md(?=["#])', r"\1.html", body)
            (dest / rel).parent.mkdir(parents=True, exist_ok=True)
            credit = f"<hr><small>From github.com/{repo}, {lic}. Converted to HTML; images removed.</small>"
            (dest / rel).write_text(CSS + body + credit, encoding="utf-8")
            head = re.search(r"^#\s+(.+)$", text, re.M)
            links.append(f"<li><a href='{n}/{rel.as_posix()}'>{html.escape(head[1] if head else f.stem)}</a></li>")
        for lf in clone.glob("LICENSE*"):
            if lf.is_file(): shutil.copy(lf, dest / "LICENSE.txt")
        index.append(f"<details><summary><b>{title}</b> ({len(links)} pages, {lic})</summary><ul>{''.join(links)}</ul></details>")
        print(title, len(links))
(OUT / "index.html").write_text(CSS + "<h1>Offline library</h1><p>Open a section, then use Ctrl+F to find a topic.</p>" + "".join(index), encoding="utf-8")
