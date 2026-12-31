# Adding to the site (admin guide)

No build step. Everything under `site/` is served as-is by Cloudflare Pages; pushing to `main` deploys.

## Add a blog post (about 2 minutes)

```sh
tools/new-post.sh my-post-slug "My post title" build-logs "One-line summary for the index"
# categories: build-logs | runbooks | notes
```

This copies `templates/post.html` to `site/blog/my-post-slug/index.html` and adds an entry to `site/blog/posts.json`
(that file is the single source for the `/blog` index, newest first within each category).

1. Open the new `index.html`, write inside `<div class="prose">`. Allowed: `h2`, `p`, `ul/ol`, `<code>`, `blockquote`, images (`<img src="/img/..">`)
   and code blocks: `<div class="term" data-ui><pre><code>...</code></pre></div>`.
2. Preview: `cd site && python3 -m http.server 8000`, open http://localhost:8000/blog/ (must be http, not file://).
3. `git add -A && git commit && git push`.

Placeholder posts carry `<meta name="robots" content="noindex">`: delete that line when a post is final.
To hide a post from the index without deleting it, add `"draft": true` to its entry in `posts.json`.
After publishing a draft or adding any page, run `tools/sitemap.sh` to refresh `site/sitemap.xml` (it skips noindex pages).
To add a category, add an entry to `categories` in `posts.json`.

## Other pages

- `/projects`: hand-written pages in `site/projects/<slug>/`; add a card to `site/projects/index.html`.
- `/scripts`: copy a `<section class="cat r">` block in `site/scripts/index.html`; the Copy button copies the code block's text.

Note: pages load `styles.css?v=N` and `main.js?v=N` (browsers cache them up to 4 hours). After changing either file, bump N in every page and in `templates/post.html`.
