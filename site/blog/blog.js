// Renders the grouped post list from /blog/posts.json. Add a post = add an entry there.
const root = document.getElementById('posts');
const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
const fmt = (d) => new Date(d + 'T00:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });

fetch(root.dataset.src).then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); }).then(({ categories, posts }) => {
  for (const c of categories) {
    const mine = posts.filter((p) => p.category === c.id && !p.draft).sort((a, b) => b.date.localeCompare(a.date));
    const sec = el('section', 'cat r'); sec.setAttribute('aria-labelledby', 'c-' + c.id);
    const lead = el('div');
    const h = el('h2', null, c.title); h.id = 'c-' + c.id;
    lead.append(h, el('p', 'cap', c.blurb));
    const ul = el('ul');
    if (!mine.length) ul.append(el('li', 'empty', 'Nothing here yet.'));
    for (const p of mine) {
      const li = el('li'), a = el('a'); a.href = '/blog/' + p.slug + '/';
      a.append(el('b', null, p.title), el('span', null, fmt(p.date)), el('p', null, p.summary));
      li.append(a); ul.append(li);
    }
    sec.append(lead, ul); root.append(sec);
  }
  // entrance animation hook used by main.js
  root.querySelectorAll('.r').forEach((n) => { n.classList.add('in'); });
}).catch(() => { root.append(el('p', 'empty', 'Could not load the post list. Try refreshing.')); });
