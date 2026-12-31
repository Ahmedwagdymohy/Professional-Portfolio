#!/usr/bin/env bash
# Refresh what is generated from other files: the list on /blog (from posts.json) and sitemap.xml.
# Drafts stay out of the list; pages marked noindex stay out of the sitemap.
#   tools/build.sh
set -euo pipefail
cd "$(dirname "$0")/.."
python3 -I - <<'PY'
import datetime, html, json, pathlib
root = pathlib.Path("site")
esc = html.escape
data = json.loads((root / "blog/posts.json").read_text(encoding="utf-8"))
out = []
for c in data["categories"]:
    posts = sorted((p for p in data["posts"] if p["category"] == c["id"] and not p.get("draft")), key=lambda p: p["date"], reverse=True)
    items = []
    for p in posts:
        d = datetime.date.fromisoformat(p["date"])
        items.append(f'<li><a href="/blog/{esc(p["slug"])}/"><b>{esc(p["title"], False)}</b><span>{d.day} {d:%b %Y}</span><p>{esc(p["summary"], False)}</p></a></li>')
    out.append(f'  <section class="cat r" aria-labelledby="c-{c["id"]}">\n    <div><h2 id="c-{c["id"]}">{esc(c["title"], False)}</h2><p class="cap">{esc(c["blurb"], False)}</p></div>\n    <ul>\n      '
               + "\n      ".join(items or ['<li class="empty">Nothing here yet.</li>']) + "\n    </ul>\n  </section>\n")
page = root / "blog/index.html"
s = page.read_text(encoding="utf-8")
start, end = "<!-- posts: written by tools/build.sh -->\n", "  <!-- /posts -->"
if s.count(start) != 1 or s.count(end) != 1: raise SystemExit("site/blog/index.html: posts markers missing")
page.write_text(s[:s.index(start) + len(start)] + "".join(out) + s[s.index(end):], encoding="utf-8")

urls = []
for f in sorted(root.rglob("index.html")):
    if 'content="noindex"' in f.read_text(encoding="utf-8"): continue
    path = f.parent.relative_to(root).as_posix()
    urls.append("https://wagdy.tech/" + ("" if path == "." else path + "/"))
body = "".join(f"  <url><loc>{u}</loc></url>\n" for u in sorted(urls))
(root / "sitemap.xml").write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + body + "</urlset>\n", encoding="utf-8")
print(f"blog list: {sum(not p.get('draft') for p in data['posts'])} posts, sitemap: {len(urls)} pages")
PY
