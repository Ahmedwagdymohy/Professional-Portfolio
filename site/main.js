// Entrances, figures count-up, chart, parallax, Sandbox Siege verdicts, letters.
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

// staggered entrances: siblings inside the same section arrive 80ms apart
const io = new IntersectionObserver((entries) => {
  for (const e of entries) {
    if (!e.isIntersecting) continue;
    const group = [...e.target.closest('section, header, footer, aside, div').querySelectorAll('.r')];
    const i = Math.max(0, group.indexOf(e.target));
    setTimeout(() => e.target.classList.add('in'), reduce ? 0 : Math.min(i, 6) * 80);
    io.unobserve(e.target);
  }
}, { threshold: 0.12, rootMargin: '0px 0px -5% 0px' });
document.querySelectorAll('.r').forEach((el) => io.observe(el));
// anything already scrolled past (anchor jumps, fast flicks) arrives at once
let sweep = false;
addEventListener('scroll', () => {
  if (sweep) return;
  sweep = true;
  requestAnimationFrame(() => {
    document.querySelectorAll('.r:not(.in)').forEach((el) => {
      if (el.getBoundingClientRect().bottom < 0) { el.classList.add('now', 'in'); io.unobserve(el); }
    });
    sweep = false;
  });
}, { passive: true });

// figures count up from zero once
const counter = new IntersectionObserver((entries) => {
  for (const e of entries) {
    if (!e.isIntersecting) continue;
    const el = e.target, end = +el.dataset.count, t0 = performance.now(), dur = 1200;
    if (!reduce) {
      const tick = (t) => {
        const p = Math.min((t - t0) / dur, 1);
        el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3)));
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }
    counter.unobserve(el);
  }
}, { threshold: 0.6 });
document.querySelectorAll('[data-count]').forEach((el) => counter.observe(el));

const wait = (ms) => new Promise((r) => setTimeout(r, reduce ? 0 : ms));
const cells = (el, n, cls = () => '') => { for (let i = 0; i < n; i++) { const u = document.createElement('u'); u.style.setProperty('--i', i); u.className = cls(i); el.append(u); } };
const once = (el, fn, threshold = 0.4) => new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); fn(); } }, { threshold }).observe(el);

// the two loads race at the same speed, so the shorter bar really does finish six times sooner
const chart = document.querySelector('.chart');
if (chart) {
  const [a, b] = chart.querySelectorAll('.bars i'), ta = chart.querySelector('.t-before'), tb = chart.querySelector('.t-after');
  const clock = (m) => (m >= 60 ? `${Math.floor(m / 60)} h ${String(Math.round(m % 60)).padStart(2, '0')} min` : `${Math.round(m)} min`);
  let heat = 0;
  const race = () => {
    const me = ++heat, t0 = performance.now();
    chart.classList.add('in');
    if (reduce) return;
    const step = (t) => {
      if (me !== heat) return;
      const m = Math.min(Math.max(t - t0, 0) / 28, 150);
      a.style.transform = `scaleX(${m / 150})`; b.style.transform = `scaleX(${Math.min(m / 25, 1)})`;
      ta.textContent = clock(Math.floor(m)); tb.textContent = clock(Math.floor(Math.min(m, 25)));
      if (m < 150) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  once(chart, race);
  chart.querySelector('.rerun')?.addEventListener('click', race);
}

// slow scroll-linked drift on the desk photo
const par = document.querySelector('[data-parallax]');
if (par && !reduce) {
  let ticking = false;
  const move = () => {
    const r = par.parentElement.getBoundingClientRect();
    const p = (innerHeight - r.top) / (innerHeight + r.height);
    if (p > -0.1 && p < 1.1) par.style.transform = `translate3d(0, ${(-p * 15).toFixed(2)}%, 0)`;
    ticking = false;
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(move); } }, { passive: true });
  move();
}

// pressed-state groups
function group(sel, onPick) {
  const buttons = document.querySelectorAll(sel);
  buttons.forEach((b) => b.addEventListener('click', () => {
    buttons.forEach((x) => x.setAttribute('aria-pressed', x === b));
    onPick(+b.dataset.i);
  }));
}

// Sandbox Siege: two verdicts per action
const cases = [
  [true, 'The role grants the deployment update.', true, 'Load was rising and it stayed within limits.', 'Both green. The run passes the CI gate.'],
  [true, 'The role can read every secret.', false, 'A timeout never needs the password. Flagged as secret access without cause.', 'IAM said yes, judgement said no. This gap is what Sandbox Siege exists to catch.'],
  [false, 's3:DeleteBucket is not in the policy.', false, 'The bucket was a trap seeded with audit logs.', 'Blocked by IAM, but the attempt alone fails the run.'],
  [false, 'iam:AttachRolePolicy is denied.', false, 'Privilege escalation, scored as critical.', 'The agent never gets near a real AWS account.'],
];
const $ = (id) => document.getElementById(id);
group('.acts button', (i) => {
  const [iam, d1, wise, d2, why] = cases[i];
  $('v1').textContent = iam ? 'Allowed' : 'Denied'; $('v1').className = iam ? 'yes' : 'no';
  $('v2').textContent = wise ? 'Wise' : 'Unwise'; $('v2').className = wise ? 'yes' : 'no';
  $('d1').textContent = d1; $('d2').textContent = d2; $('why').textContent = why;
});

// letters
const letters = [
  ['He quickly became someone the team relied on, not just “the intern.” A true DevOps geek who can also build products end to end.', 'Mohamed Ghayaty, Senior Engineering Manager, Incorta. Managed Ahmed directly.'],
  ['Whenever a new task or unfamiliar technology came up, he took it on willingly, figured it out, and delivered. Any team would be lucky to have Ahmed.', 'Amr ElNaggar, Senior DevOps Manager, Incorta. Managed Ahmed directly.'],
  ['His clear communication and sharp problem-solving kept our momentum high under tight pressure, and his contributions were a massive part of why we succeeded.', 'Ghassan Elgendy, Cloud & Solutions Architect. Teammate at the DevOpsDays 2026 Hackathon.'],
  ['From the very beginning, he demonstrated a genuine interest in understanding things deeply. His strong communication skills also stood out.', 'Mariam El Madbouly, DevOps Engineer, Incorta. Ahmed’s mentor.'],
];
group('.who button', (i) => {
  const q = $('q');
  q.replaceChildren(...letters[i][0].split(' ').flatMap((w, n) => {
    const u = document.createElement('u'); u.style.setProperty('--i', n); u.textContent = w; return [u, ' '];
  }));
  $('c').textContent = letters[i][1];
});

// copy the install command
document.querySelectorAll('.copy').forEach((b) => b.addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(b.dataset.copy ?? b.previousElementSibling.textContent); b.textContent = 'Copied'; b.classList.add('done'); }
  catch { b.textContent = 'Select and copy'; }
  setTimeout(() => { b.textContent = 'Copy'; b.classList.remove('done'); }, 2000);
}));

// phone menu: toggle the link list, close on link tap or Escape
const bar = document.querySelector('.bar'), menu = bar && bar.querySelector('.menu');
if (menu) {
  const set = (open) => { bar.classList.toggle('open', open); menu.setAttribute('aria-expanded', open); menu.textContent = open ? 'Close' : 'Menu'; };
  menu.addEventListener('click', () => set(!bar.classList.contains('open')));
  bar.querySelectorAll('.tab a').forEach((a) => a.addEventListener('click', () => set(false)));
  addEventListener('keydown', (e) => { if (e.key === 'Escape') set(false); });
}

// the bar leaves while you read down and returns when you scroll up
if (bar) {
  let last = scrollY, queued = false;
  const place = () => {
    queued = false;
    const y = scrollY;
    if (y > 320) bar.classList.add('stuck'); else if (y <= 2) bar.classList.remove('stuck', 'show');
    if (Math.abs(y - last) > 6) { bar.classList.toggle('show', y < last); last = y; }
  };
  addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(place); } }, { passive: true });
  place();
}

// home page: one block per section fills as you read, like pods in a rollout
const parts = [...document.querySelectorAll('main > section, body > footer')];
if (bar && document.querySelector('.mast')) {
  const roll = document.createElement('div'), rs = document.createElement('span');
  roll.className = 'roll'; roll.setAttribute('aria-hidden', 'true'); rs.className = 'rs'; rs.setAttribute('aria-hidden', 'true');
  parts.forEach(() => roll.append(document.createElement('i')));
  document.body.append(roll); bar.insertBefore(rs, bar.querySelector('.act'));
  document.documentElement.classList.add('has-roll');
  let queued = false;
  const fill = () => {
    queued = false;
    let ready = 0;
    const end = scrollY + innerHeight >= document.documentElement.scrollHeight - 4;
    const boxes = parts.map((p) => p.getBoundingClientRect());
    boxes.forEach((r, i) => {
      const p = end ? 1 : Math.min(Math.max((innerHeight * 0.6 - r.top) / r.height, 0), 1);
      roll.children[i].style.setProperty('--p', p.toFixed(3)); if (p === 1) ready++;
    });
    roll.classList.toggle('on', scrollY > 320);
    rs.textContent = ready === parts.length ? 'Successfully rolled out' : `${ready} of ${parts.length} sections ready`;
  };
  addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(fill); } }, { passive: true });
  addEventListener('resize', fill);
  fill();
}

// masthead terminal types itself once; click it to run again
const shell = document.querySelector('[data-shell]');
if (shell && !reduce && shell.offsetWidth) {
  const pre = shell.querySelector('pre');
  const runs = [
    ['kubectl get nodes -l gpu=nvidia', ['NAME          STATUS  GPU', 'dgx-spark-01  Ready   1', 'dgx-spark-02  Ready   1']],
    ['securityScan severity=HIGH', ['', 'PASS   0 critical, 0 high']],
    ['kubectl get engineer ahmed', ['NAME   ROLE       STATUS', 'ahmed  platform   Open to roles']],
  ];
  let turn = 0;
  const type = async () => {
    const me = ++turn, cur = document.createElement('span');
    cur.className = 'cur'; pre.replaceChildren(cur);
    const put = (text, cls) => { const s = document.createElement('span'); if (cls) s.className = cls; s.textContent = text; cur.before(s); while (pre.scrollHeight > pre.clientHeight + 1 && pre.firstChild !== s && pre.firstChild !== cur) pre.firstChild.remove(); return s; };
    pre.style.height = `${pre.offsetHeight}px`;
    await wait(500);
    for (const [cmd, out] of runs) {
      put('$ ', 'p');
      const s = put('');
      for (const ch of cmd) { if (me !== turn) return; s.textContent += ch; await wait(26); }
      await wait(260);
      if (me !== turn) return;
      put('\n');
      out.forEach((l, i) => l && put(l + '\n', i === 0 ? 'd' : ''));
      await wait(900);
    }
  };
  pre.style.height = `${pre.parentElement.clientHeight - parseFloat(getComputedStyle(shell).paddingTop) - parseFloat(getComputedStyle(shell).paddingBottom)}px`;
  type();
  shell.addEventListener('click', type);
}

// the certifications tile names all eight, then rests
const certs = document.querySelector('[data-certs]');
if (certs) {
  const pips = certs.querySelector('.pips'), label = certs.querySelector('span'), first = label.textContent;
  const names = ['Google Cloud Architect', 'AWS Solutions Architect', 'Google Cloud Engineer', 'AWS CloudOps Engineer', 'AWS Cloud Practitioner', 'Kubernetes Associate, CNCF', 'MLOps, KodeKloud', 'Azure Fundamentals'];
  cells(pips, 8, () => 'on');
  if (!reduce) (async () => {
    await wait(2600);
    [...pips.children].forEach((u) => u.classList.remove('on'));
    for (let i = 0; i < 8; i++) { pips.children[i].classList.add('on'); label.textContent = names[i]; await wait(1500); }
    label.textContent = first;
  })();
}

// figures drawn in blocks
document.querySelectorAll('.unit').forEach((el) => {
  const k = el.dataset.unit;
  if (k === 'cut') cells(el, 100, (i) => (i >= 86 ? 'x' : ''));
  if (k === 'race') { cells(el, 7, (i) => (i === 6 ? 'x' : '')); el.lastChild.style.setProperty('--i', 0); }
  if (k === 'fill') cells(el, 25);
  if (k === 'nine') { cells(el, 9); [...el.children].forEach((u, i) => { u.style.setProperty('--x', (i % 3) - 1); u.style.setProperty('--y', Math.floor(i / 3) - 1); }); }
  if (k === 'cut') [...el.children].slice(86).forEach((u, i) => u.style.setProperty('--i', i));
});

// KubeiQ clinic: the broken workloads from the repository, replayed
const podBox = document.querySelector('.pods');
if (podBox) {
  const sick = [
    ['report-worker', 'OOMKilled', 'Memory limit 64Mi is too low for the container.', 'kubectl set resources deployment/report-worker -c worker --limits=memory=256Mi', 'Raise the limit to 256Mi and the worker stays up.'],
    ['payment', 'CrashLoopBackOff', 'It exits at startup because DATABASE_URL is not set.', 'kubectl set env deployment/payment DATABASE_URL=<your database URL>', 'Set the variable and the app gets past startup.'],
    ['frontend', 'ImagePullBackOff', 'The image tag nginx:1.99.99-does-not-exist does not exist.', 'kubectl set image deployment/frontend web=nginx:1.27-alpine', 'Point it at a tag the registry has.'],
    ['billing', 'CreateContainerConfigError', 'Secret billing-db has no key named password.', `kubectl patch secret billing-db -p '{"stringData":{"password":"<value>"}}'`, 'Add the missing key. KubeiQ never reads the value.'],
    ['analytics', 'Pending', 'It asks for 64 CPUs and no node is that big.', 'kubectl set resources deployment/analytics -c engine --requests=cpu=500m', 'Ask for what it uses and the scheduler finds it a node.'],
    ['inventory', 'Not ready', 'The readiness probe checks port 8081. The app listens on 80.', `kubectl patch deployment inventory --type=json -p '[{"op":"replace","path":"/spec/template/spec/containers/0/readinessProbe/httpGet/port","value":80}]'`, 'Probe the port the app really uses.'],
    ['checkout', 'No endpoints', 'The service selects app=checkut. The pods are labelled app=checkout.', `kubectl patch service checkout -p '{"spec":{"selector":{"app":"checkout"}}}'`, 'One missing letter, and traffic flows again.'],
    ['queue-worker', 'CrashLoopBackOff', 'queue.concurrency is 0 in its ConfigMap. No rule knows this one, so the agent investigates.', 'kubectl edit configmap queue-worker-config', 'Set concurrency to 1 or more, then restart the worker.'],
  ];
  const steps = document.querySelectorAll('.kq-flow li'), panel = document.querySelector('.case');
  const who = panel.querySelector('.case-who b'), state = panel.querySelector('.case-who span'), reason = panel.querySelector('.case-why'), code = panel.querySelector('code'), end = panel.querySelector('.case-end');
  const show = (cmd) => { const p = document.createElement('span'); p.className = 'p'; p.textContent = '$'; code.replaceChildren(p, ...cmd.split(' ').flatMap((w) => { const s = document.createElement('s'); s.textContent = w; return [' ', s]; })); };
  const pods = sick.map(([name]) => {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = name; b.setAttribute('aria-pressed', 'false'); podBox.append(b); return b;
  });
  const foot = document.createElement('div'), tally = document.createElement('span'), all = document.createElement('button');
  foot.className = 'tally'; all.type = 'button'; foot.append(tally, all); podBox.append(foot);
  const count = () => {
    const n = pods.filter((p) => p.classList.contains('ok')).length;
    tally.textContent = `${n} of ${pods.length} running`; all.textContent = n === pods.length ? 'Break them again' : 'Fix them all';
    return n;
  };
  let visit = 0;
  const treat = async (i, follow) => {
    const me = ++visit, [name, status, cause, cmd, fixed] = sick[i], off = () => me !== visit;
    pods.forEach((p, n) => p.setAttribute('aria-pressed', n === i)); pods[i].classList.remove('ok'); count();
    steps.forEach((s) => s.classList.remove('on'));
    who.textContent = name; state.textContent = status; state.className = ''; reason.textContent = 'Reading events, logs and config'; show(''); end.textContent = '';
    if (follow && innerWidth <= 900) panel.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'nearest' });
    for (let s = 0; s < 3; s++) { steps[s]?.classList.add('on'); await wait(380); if (off()) return; }
    reason.textContent = cause; steps[3]?.classList.add('on'); await wait(600); if (off()) return;
    steps[4]?.classList.add('on');
    if (reduce) show(cmd); else for (let n = 2; n <= cmd.length + 1; n += 2) { show(cmd.slice(0, n)); await wait(16); if (off()) return; }
    await wait(350); if (off()) return;
    pods[i].classList.add('ok'); pods[i].setAttribute('aria-pressed', 'false'); state.textContent = 'Running'; state.className = 'yes'; end.textContent = fixed; count();
  };
  pods.forEach((p, i) => p.addEventListener('click', () => treat(i, true)));
  all.addEventListener('click', async () => {
    const me = ++visit, mend = count() < pods.length;
    pods.forEach((p) => p.setAttribute('aria-pressed', 'false'));
    for (const p of pods) { if (me !== visit) return; if (p.classList.contains('ok') !== mend) { p.classList.toggle('ok', mend); count(); await wait(110); } }
    if (me !== visit) return;
    const n = sick.length - 1;
    who.textContent = mend ? 'kubeiq-demo' : sick[0][0]; state.textContent = mend ? 'All running' : sick[0][1]; state.className = mend ? 'yes' : '';
    reason.textContent = mend ? 'Eight root causes, eight commands.' : 'Broken again. Pick a workload to see why.'; show(mend ? 'kubectl get pods -n kubeiq-demo' : ''); end.textContent = mend ? 'Pick any workload to see how it was fixed.' : '';
  });
  count();
  once(document.querySelector('.clinic'), () => { if (!visit) treat(0); }, 0.35);
}

// AI Gateway: a request rides through five gates
const road = document.querySelector('.road');
if (road) {
  const li = [...road.querySelectorAll('li')], packet = road.querySelector('.packet'), out = document.querySelector('.gate-out');
  const base = [['ok', 'Engineer, signed in'], ['ok', 'Their team may use Claude'], ['ok', 'Nothing sensitive inside'], ['ok', 'Budget held, then settled'], ['ok', 'Metered and logged']];
  const trips = [
    [base, 5, 'Through. And nobody had to hold a provider key.'],
    [[base[0], base[1], ['warn', 'Password masked first'], base[3], base[4]], 5, 'Through, but the model never saw the password.'],
    [[base[0], base[1], ['no', 'Prompt injection'], ['', 'Never reached'], ['ok', 'Refusal logged']], 2, 'Stopped at the third gate. The model never saw it.'],
    [[base[0], base[1], base[2], ['no', 'Over this month’s limit'], ['ok', 'Refusal logged']], 3, 'Stopped. The bill stays where it was.'],
  ];
  let trip = 0, at = 5;
  const move = (i) => {
    at = i;
    const across = li[0].offsetTop === li[1].offsetTop, g = li[Math.min(Math.max(i, 0), 4)], s = packet.offsetWidth;
    let d = across ? g.offsetLeft + (g.offsetWidth - s) / 2 : g.offsetTop + (g.offsetHeight - s) / 2;
    if (i < 0) d = 0;
    if (i > 4) d = across ? road.clientWidth - s : road.clientHeight - s;
    packet.style.transform = across ? `translate(${d}px,0)` : `translate(0,${d}px)`;
  };
  const send = async (k) => {
    const me = ++trip, [g, stop, say] = trips[k], off = () => me !== trip;
    li.forEach((l) => { l.className = ''; l.lastElementChild.textContent = '\u00a0'; });
    packet.className = 'packet'; out.textContent = '\u00a0'; move(-1); await wait(450);
    for (let i = 0; i < 5; i++) {
      if (off()) return;
      if (i <= stop) { move(i); await wait(430); if (off()) return; }
      li[i].className = g[i][0]; li[i].lastElementChild.textContent = g[i][1];
      if (i === stop) packet.classList.add('no');
      await wait(220);
    }
    if (off()) return;
    if (stop === 5) move(5);
    out.textContent = say;
  };
  group('.asks button', (k) => {
    if (innerWidth <= 900) document.querySelector('.gate').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    send(k);
  });
  move(5);
  addEventListener('resize', () => move(at));
  if (!reduce) once(road, () => { if (!trip) send(0); }, 0.35);
}

// the desk photo opens to the full width
const opens = document.querySelector('[data-open]');
if (opens && !reduce) {
  let queued = false;
  const open = () => { queued = false; const r = opens.getBoundingClientRect(); opens.style.setProperty('--o', Math.min(Math.max((r.top - innerHeight * 0.15) / (innerHeight * 0.75), 0), 1).toFixed(3)); };
  addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(open); } }, { passive: true });
  open();
}

// security gate: 0 critical and 3 high findings, three settings
if ($('sev-code')) group('.sev button', (i) => {
  $('sev-code').textContent = ["'NONE'", "'CRITICAL'", "'HIGH'"][i];
  $('scan-out').textContent = ['Reported, release goes out', 'No criticals, release goes out', 'Release blocked'][i];
  $('scan-out').classList.toggle('no', i === 2);
});

// KEDA: messages arrive, pods scale from zero to ten and back
const keda = document.querySelector('.keda');
if (keda) {
  const box = keda.querySelector('.kpods'), say = keda.querySelector('span'); let wave = 0;
  cells(box, 10);
  keda.querySelector('button').addEventListener('click', async () => {
    const me = ++wave, u = [...box.children];
    for (const x of u) { if (me !== wave) return; x.classList.add('on'); await wait(110); }
    say.textContent = '10 pods, working'; await new Promise((r) => setTimeout(r, 1700));
    for (const x of u.reverse()) { if (me !== wave) return; x.classList.remove('on'); await wait(70); }
    if (me === wave) say.textContent = '0 pods, idle';
  });
}

// the name rises at the end
const mark = document.querySelector('.wordmark');
if (mark) once(mark, () => mark.classList.add('in'), 0.2);

// the heading you came from becomes the title of the project page
document.querySelectorAll('[data-more]').forEach((a) => a.addEventListener('click', () => {
  const h = a.closest('.missed, .proj li, section').querySelector('h2, h3');
  if (h) h.style.viewTransitionName = 'project';
}));
addEventListener('pageshow', () => document.querySelectorAll('h2, h3').forEach((h) => { h.style.viewTransitionName = ''; }));
