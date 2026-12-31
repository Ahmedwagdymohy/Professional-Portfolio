#!/usr/bin/env bash
# Rebuild site/sitemap.xml from the pages in site/. Pages marked noindex are left out.
#   tools/sitemap.sh
set -euo pipefail
cd "$(dirname "$0")/.."
python3 -I - <<'PY'
import pathlib
root = pathlib.Path("site")
urls = []
for page in sorted(root.rglob("index.html")):
    if 'content="noindex"' in page.read_text(encoding="utf-8"): continue
    path = page.parent.relative_to(root).as_posix()
    urls.append("https://wagdy.tech/" + ("" if path == "." else path + "/"))
body = "".join(f"  <url><loc>{u}</loc></url>\n" for u in sorted(urls))
(root / "sitemap.xml").write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + body + "</urlset>\n", encoding="utf-8")
print(f"site/sitemap.xml: {len(urls)} pages")
PY
