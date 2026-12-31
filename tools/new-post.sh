#!/usr/bin/env bash
# Create a new blog post from templates/post.html and register it in site/blog/posts.json.
#   tools/new-post.sh <slug> "<Title>" <category> ["<one-line summary>"] [body.html]
# category: build-logs | runbooks | notes
set -euo pipefail
[ $# -ge 3 ] || { sed -n '2,4p' "$0"; exit 1; }
cd "$(dirname "$0")/.."
python3 -I - "$@" <<'PY'
import sys, json, re, os, datetime
slug, title, cat = sys.argv[1:4]
summary = sys.argv[4] if len(sys.argv) > 4 else "TODO: one-line summary"
body = open(sys.argv[5]).read() if len(sys.argv) > 5 else (
  '<p class="todo">TODO: write the post. Use h2 for sections, p, ul, and <code>code</code>.</p>\n'
  '<h2>First section</h2>\n<p>Start here.</p>\n'
  '<div class="term" data-ui><pre><code>$ example command</code></pre></div>')
if not re.fullmatch(r"[a-z0-9]+(-[a-z0-9]+)*", slug): sys.exit("slug must be lowercase-with-dashes")
idx_path = "site/blog/posts.json"; idx = json.load(open(idx_path))
cats = {c["id"]: c["title"] for c in idx["categories"]}
if cat not in cats: sys.exit("category must be one of: " + ", ".join(cats))
if any(p["slug"] == slug for p in idx["posts"]): sys.exit("slug already exists")
out = f"site/blog/{slug}/index.html"
if os.path.exists(out): sys.exit(out + " already exists")
date = datetime.date.today().isoformat()
html = open("templates/post.html").read()
url = f"https://wagdy.tech/blog/{slug}/"
ld = json.dumps({"@context": "https://schema.org", "@type": "BlogPosting", "headline": title, "description": summary, "datePublished": date,
  "url": url, "mainEntityOfPage": url, "image": "https://wagdy.tech/img/share.jpg",
  "author": {"@type": "Person", "name": "Ahmed Wagdy", "url": "https://wagdy.tech/"}}, ensure_ascii=False).replace("<", "\\u003c")
for k, v in {"{{BODY}}": body, "{{JSONLD}}": ld, "{{TITLE}}": title, "{{SUMMARY}}": summary, "{{DATE}}": date, "{{SLUG}}": slug, "{{CATEGORY_TITLE}}": cats[cat]}.items():
    html = html.replace(k, v.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;") if k in ("{{TITLE}}", "{{SUMMARY}}") else v)
os.makedirs(os.path.dirname(out)); open(out, "w").write(html)
idx["posts"].append({"slug": slug, "title": title, "summary": summary, "date": date, "category": cat})
json.dump(idx, open(idx_path, "w"), indent=2, ensure_ascii=False); open(idx_path, "a").write("\n")
print(f"Created {out}\nListed in {idx_path}\nPreview: cd site && python3 -m http.server 8000  ->  http://localhost:8000/blog/{slug}/")
PY
tools/build.sh
