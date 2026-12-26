/* Shared frame for the prodwok learning labs: navigation, lessons, reference pages and progress.
   Each lab calls startLab({...}) with its lessons, reference text and playground. */
const $ = i => document.getElementById(i);
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt()};`);
const store = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} } };

/* Reference text format:
   # Category
   @name | what it does | syntax        (optional id first: @my-id=name | ...)
   part :: meaning
   $ example :: explanation             (a new line inside an example is written as ⏎)
   ! note                                                                              */
function parseRef(text) {
  const items = {}, cats = []; let cat = '', L;
  for (const raw of text.split('\n')) {
    const s = raw.trim(); if (!s) continue; const i = s.lastIndexOf(' :: ');
    if (s.startsWith('# ')) cats.push(cat = s.slice(2));
    else if (s[0] === '@') { const m = /^@(?:([a-z0-9-]+)=)?(.*)$/.exec(s), [name, about, ...syn] = m[2].split(' | '), id = m[1] || name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); L = items[id] = { id, name, about, syntax: syn.join(' | ').replace(/⏎/g, '\n'), cat, opts: [], ex: [], note: '' }; }
    else if (s.startsWith('$ ')) L.ex.push([s.slice(2, i).replace(/⏎/g, '\n'), s.slice(i + 4)]);
    else if (s.startsWith('! ')) L.note = s.slice(2);
    else L.opts.push([s.slice(0, i), s.slice(i + 4)]);
  }
  return { items, cats };
}

/* A code box: Tab indents, Enter keeps the indent, Ctrl+Enter runs. Press Esc then Tab to move on. */
function codeBox(t, size, run) {
  let free = false;
  t.addEventListener('keydown', e => {
    if (e.key === 'Escape') { free = true; return; }
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); run(); return; }
    if (e.key === 'Tab' && !free && !e.ctrlKey) {
      e.preventDefault(); const a = t.selectionStart, b = t.selectionEnd, v = t.value, ls = v.lastIndexOf('\n', a - 1) + 1, pad = ' '.repeat(size);
      if (a === b && !e.shiftKey) t.setRangeText(pad, a, b, 'end');
      else { const blk = v.slice(ls, b), out = blk.split('\n').map(l => e.shiftKey ? l.replace(new RegExp(`^ {1,${size}}`), '') : pad + l).join('\n'); t.setRangeText(out, ls, b, a === b ? 'end' : 'select'); }
      t.dispatchEvent(new Event('input'));
    } else if (e.key === 'Enter' && !e.isComposing) { const a = t.selectionStart, l = t.value.slice(t.value.lastIndexOf('\n', a - 1) + 1, a); const ind = /^\s*/.exec(l)[0] + (/[:{(\[]\s*$/.test(l) && size ? ' '.repeat(size) : ''); if (ind) { e.preventDefault(); t.setRangeText('\n' + ind, a, t.selectionEnd, 'end'); t.dispatchEvent(new Event('input')); } }
    free = false;
  });
}

function startLab(o) {
  /* o: key, name, heading, intro, refWord, refTitle, search, lines, ref {items, cats}, pg, ideas, extra, limits, canRun(item), hintWord */
  const ref = o.ref.items, ids = Object.keys(ref), ALL = o.lines.flatMap(l => l.lessons.map(x => ({ ...x, line: l.name }))), pg = o.pg, canRun = o.canRun || (() => true);
  document.body.innerHTML = `
<header class="top"><nav class="wrap" aria-label="Main"><div class="brand"><a href="../index.html" aria-label="prodwok learning labs"><img src="assets/logo-mark.webp" alt="" class="mark"><img src="assets/wordmark-learning.webp" alt="" class="word"></a><a href="#practice">${esc(o.name)}</a></div><a href="#practice" data-v="practice">Practice</a><a href="#lessons" data-v="lessons">Lessons</a><a href="#reference" data-v="reference">${esc(o.refWord)}</a></nav></header>
<main id="home"><section class="stage" id="practice"><div class="wrap"><div class="head"><h1>${esc(o.heading)}</h1><p>${esc(o.intro)}</p></div><div class="duo"><div><div class="modes" role="group" aria-label="Mode"><button id="mL">Guided lesson</button><button id="mF">Free practice</button></div><div id="lesson"></div></div><div id="slotHome"></div></div></div></section>
<section class="band" id="lessons"><div class="wrap"><div class="intro"><h2>Lessons</h2><p id="prog"></p></div><div id="map"></div></div></section></main>
<main id="lib" hidden><section class="find"><div class="wrap"><h1>${esc(o.refTitle)}</h1><p id="cnt"></p><input id="q" type="search" placeholder="${esc(o.search)}" aria-label="Search"><div class="chips" id="chips" role="group" aria-label="Topics"></div></div></section><div class="wrap" id="list" style="padding-bottom:64px"></div></main>
<main id="one" hidden><section class="stage"><div class="wrap"><div class="duo"><div id="doc"></div><div id="slotRef"></div></div></div></section><section class="wrap" id="more" style="padding-block:12px 56px"></section></main>
<footer><div class="wrap">${o.extra.map(([t, h]) => `<details><summary>${t}</summary><p>${h}</p></details>`).join('')}<p style="margin-top:12px">Part of the <a href="https://www.prodwok.com/">prodwok</a> lesson portal. ${esc(o.limits)} Progress stays in this browser.</p></div></footer>`;

  let st = { mode: 'lesson', id: ALL[0].id, step: 0, done: {}, q: '', cat: '', ...store.get(o.key) }, page = 'home', hintOn = false, shown = null;
  if (!ALL.some(l => l.id === st.id)) { st.id = ALL[0].id; st.step = 0; }
  const keep = () => store.set(o.key, st), which = () => page === 'one' ? 'free' : st.mode, cur = () => ALL.find(l => l.id === st.id), fine = matchMedia('(pointer:fine)').matches;
  const show = () => { shown = which(); pg.open(shown, cur()); };
  const api = {
    mode: which, lesson: cur, step: () => st.step, task: () => which() === 'lesson' ? cur().tasks[st.step] : null,
    check(c) { if (which() !== 'lesson') return; const L = cur(); let moved = false; while (st.step < L.tasks.length) { let ok = false; try { ok = L.tasks[st.step].ok(c); } catch {} if (!ok) break; st.step++; moved = true; if (o.oneAtATime) break; } if (moved) { hintOn = false; if (st.step >= L.tasks.length) st.done[L.id] = 1; draw(); keep(); } return moved; },
    reset() { if (which() === 'lesson') begin(st.id); else { pg.fresh(); show(); } }
  };
  function begin(id) { st.id = id; st.step = 0; st.mode = 'lesson'; hintOn = false; pg.begin(cur()); show(); draw(); keep(); }
  function draw() {
    $('mL').setAttribute('aria-pressed', st.mode === 'lesson'); $('mF').setAttribute('aria-pressed', st.mode === 'free');
    const L = cur(), i = ALL.indexOf(L), nx = ALL[i + 1], fin = st.step >= L.tasks.length;
    if (st.mode === 'free') $('lesson').innerHTML = `<h2>Try anything</h2><p>${esc(o.freeText)}</p><div class="ideas">${o.ideas.map(([t, c], k) => `<button data-idea="${k}">${esc(t)}<code style="white-space:pre-wrap">${esc(o.fmtEx ? o.fmtEx(c) : c)}</code></button>`).join('')}</div>`;
    else $('lesson').innerHTML = `<div class="where">${esc(L.line)}, lesson ${i + 1} of ${ALL.length}</div><h2>${esc(L.title)}</h2><p>${esc(L.about)}</p><ol class="tasks">${L.tasks.map((t, k) => `<li class="${k < st.step ? 'done' : k === st.step ? 'now' : ''}">${esc(t.do)}${k === st.step ? (hintOn ? `<code class="answer">${esc(o.fmtHint ? o.fmtHint(t.hint) : t.hint)}</code>` : '') + `<div class="help">${hintOn ? '' : `<button class="btn" id="hint">${o.hintWord || 'Show the answer'}</button>`}<button class="btn line" id="skip">Skip step</button></div>` : ''}</li>`).join('')}</ol><div role="status">${fin ? `<h3>Lesson complete</h3>${nx ? `<a class="btn" href="#lesson-${nx.id}">Next: ${esc(nx.title)}</a>` : `<a class="btn" href="#reference">Explore the reference</a>`}` : ''}</div><div class="links" style="margin-top:12px"><span style="align-self:center">Read about</span>${L.refs.map(c => `<a href="#ref-${c}">${esc(ref[c].name)}</a>`).join('')}</div>`;
    const n = ALL.filter(l => st.done[l.id]).length; $('prog').textContent = n ? `${n} of ${ALL.length} lessons finished.` : `${ALL.length} short lessons, checked as you go.`;
    $('map').innerHTML = o.lines.map(l => `<div class="route"><h3>${esc(l.name)}<small>${l.lessons.filter(x => st.done[x.id]).length}/${l.lessons.length}</small></h3><ol>${l.lessons.map(x => `<li class="${st.done[x.id] ? 'ok' : ''} ${x.id === st.id ? 'cur' : ''}"><a href="#lesson-${x.id}">${esc(x.title)}</a></li>`).join('')}</ol></div>`).join('');
  }
  $('lesson').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.idea) { pg.run(o.ideas[b.dataset.idea][1]); return; } if (b.id === 'hint') hintOn = true; if (b.id === 'skip') { st.step++; hintOn = false; } draw(); keep(); if (fine) pg.focus(); });
  const mode = m => { if (st.mode === m) return; st.mode = m; show(); draw(); keep(); }; $('mL').onclick = () => mode('lesson'); $('mF').onclick = () => mode('free');

  const can = ids.filter(n => canRun(ref[n])).length; $('cnt').textContent = `${ids.length} entries. ${can === ids.length ? 'You can try all of them here.' : can + ' run right here.'}`;
  function list() {
    const q = st.q.trim().toLowerCase(), w = q.split(/\s+/).filter(Boolean), hit = ids.filter(n => { const L = ref[n], t = `${L.name} ${L.about} ${L.note} ${L.syntax} ${L.ex.map(x => x.join(' ')).join(' ')} ${L.opts.map(x => x.join(' ')).join(' ')}`.toLowerCase(); return (!st.cat || L.cat === st.cat) && w.every(x => t.includes(x)); });
    const score = n => { const s = ref[n].name.toLowerCase(); return s === q ? 0 : s.includes(q) ? 1 : ref[n].about.toLowerCase().includes(q) ? 2 : 3; }, item = n => `<li><a href="#ref-${n}"><b>${esc(ref[n].name)}</b><span>${esc(ref[n].about)}${canRun(ref[n]) ? '' : ' <i>(reading only)</i>'}</span></a></li>`;
    $('chips').innerHTML = ['', ...o.ref.cats].map(c => `<button data-c="${esc(c)}" aria-pressed="${st.cat === c}">${esc(c || 'All topics')}</button>`).join('');
    $('list').innerHTML = !hit.length ? `<section class="cat"><h2>Nothing matches that</h2><p>Try a simpler word${st.cat ? ', or choose All topics' : ''}.</p></section>` : q ? `<section class="cat"><h2>${hit.length} match${hit.length > 1 ? 'es' : ''}</h2><ul>${hit.sort((a, b) => score(a) - score(b)).map(item).join('')}</ul></section>` : o.ref.cats.map(c => { const h = hit.filter(n => ref[n].cat === c); return h.length ? `<section class="cat"><h2>${esc(c)}</h2><ul>${h.map(item).join('')}</ul></section>` : ''; }).join('');
  }
  $('q').value = st.q; $('q').addEventListener('input', () => { st.q = $('q').value; list(); keep(); });
  $('chips').onclick = e => { const b = e.target.closest('button'); if (b) { st.cat = b.dataset.c; list(); keep(); $('chips').querySelector('[aria-pressed=true]').focus(); } };
  function doc(n) {
    const L = ref[n], ok = canRun(L), i = ids.indexOf(n), a = ref[ids[i - 1]], b = ref[ids[i + 1]];
    $('doc').innerHTML = `<a href="#reference">${esc(o.refTitle)}</a><h1>${esc(L.name)}</h1><p>${esc(L.about[0].toUpperCase() + L.about.slice(1))}.</p>${L.syntax ? `<code class="syn">${esc(L.syntax)}</code>` : '<div style="height:16px"></div>'}${ok ? '' : '<p style="margin-bottom:12px">This one is for reading. Copy the examples to use on a real machine.</p>'}<ul class="exs">${L.ex.map(([c, d], k) => `<li><div><code>${esc(o.fmtEx ? o.fmtEx(c) : c)}</code><p>${esc(d)}</p></div><button class="btn" data-k="${k}">${ok ? 'Run' : 'Copy'}</button></li>`).join('')}</ul>`;
    $('doc').onclick = async e => { const t = e.target.closest('button'); if (!t) return; const c = L.ex[t.dataset.k][0]; if (ok) { pg.run(c); if (innerWidth <= 860) pg.el.scrollIntoView({ block: 'center' }); } else { try { await navigator.clipboard.writeText(c); t.textContent = 'Copied'; } catch { t.textContent = 'Select it to copy'; } } };
    $('more').innerHTML = `<div class="low">${L.opts.length ? `<div><h2>Options and parts</h2><table class="opts">${L.opts.map(([x, d]) => `<tr><td>${esc(x)}</td><td>${esc(d)}</td></tr>`).join('')}</table></div>` : ''}<div>${L.note ? `<h2>Good to know</h2><p class="note">${esc(L.note)}</p>` : ''}<h2>Related</h2><div class="links">${ids.filter(x => ref[x].cat === L.cat && x !== n).sort((x, y) => Math.abs(ids.indexOf(x) - i) - Math.abs(ids.indexOf(y) - i)).slice(0, 6).map(x => `<a href="#ref-${x}">${esc(ref[x].name)}</a>`).join('')}</div></div></div><nav class="pn" aria-label="Next and previous">${a ? `<a href="#ref-${a.id}">Previous: ${esc(a.name)}</a>` : '<span></span>'}${b ? `<a href="#ref-${b.id}">Next: ${esc(b.name)}</a>` : ''}</nav>`;
  }
  function go(first) {
    const h = location.hash.slice(1), c = h.startsWith('ref-') && ref[h.slice(4)], l = h.startsWith('lesson-') && ALL.find(x => x.id === h.slice(7));
    page = c ? 'one' : h === 'reference' ? 'lib' : 'home'; for (const p of ['home', 'lib', 'one']) $(p).hidden = p !== page;
    const slot = $(page === 'one' ? 'slotRef' : 'slotHome'); if (pg.el.parentNode !== slot) slot.append(pg.el);
    if (c) doc(c.id); if (page === 'lib') list();
    if (l && !(l.id === st.id && st.mode === 'lesson' && st.step < l.tasks.length)) begin(l.id); else if (first || shown !== which()) { if (first && !pg.saved) pg.begin(cur()); show(); }
    document.querySelectorAll('.top [data-v]').forEach(a => { const on = page === 'home' ? a.dataset.v === (h === 'lessons' ? 'lessons' : 'practice') : a.dataset.v === 'reference'; if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    if (h === 'lessons') $('lessons').scrollIntoView(); else if (!first || c) scrollTo(0, 0);
    if (!first && page !== 'lib' && h !== 'lessons' && fine) pg.focus();
  }
  pg.mount(api); draw(); go(true); addEventListener('hashchange', () => go(false)); return api;
}
