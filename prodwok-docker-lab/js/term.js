/* Terminal playground used by the Git, Docker and networking labs. */
function terminal(o) {      // o: key, hello, lib, panel(sh) -> html, above, onPanel(event, sh, run)
  const el = document.createElement('div'); el.className = 'play'; const vm = {}; let lab, mode = 'free', buf = '', hi = -1, draft = '', ed = null, armed = 0;
  const panel = `<div class="pane" id="panel" style="${o.above ? 'margin:0 0 12px' : ''}"></div>`;
  el.innerHTML = `${o.above ? panel : ''}<div class="term" id="term"><div class="bar"><span id="tt">Terminal</span><button id="bClear">Clear</button><button id="bReset">Reset lab</button></div><div class="scr" id="scr"><div id="log" role="log" aria-label="Terminal output"></div><div class="row"><label for="in" id="ps"></label><input id="in" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="Type a command"></div></div><div class="keys" id="keys" aria-label="Extra keys"></div><div class="ed" id="ed" hidden><div class="bar"><span id="edN"></span><span class="msg" id="edM" role="status"></span></div><textarea id="edT" spellcheck="false" autocapitalize="off" aria-label="File contents"></textarea><div class="bar"><button id="edS">Save (Ctrl+O)</button><button id="edX">Save and exit</button><button id="edQ">Exit without saving</button></div></div></div>${o.above ? '' : panel}`;
  const g = i => el.querySelector('#' + i), sh = () => vm[mode], saved = k => o.key + '-' + k;
  const keep = () => store.set(saved(mode), sh().save()), paint = () => { g('panel').innerHTML = o.panel(sh()); };
  const ps1 = () => { const p = sh().prompt(); return buf ? '&gt; ' : `<span class="u">${esc(p.who)}</span>:<span class="d">${esc(p.dir)}</span>${p.end} `; };
  const setPs = () => { g('ps').innerHTML = ps1(); };
  function put(html, cls = 'o') { const d = document.createElement('div'); d.className = cls; d.innerHTML = html; g('log').append(d); while (g('log').childNodes.length > 400) g('log').firstChild.remove(); g('scr').scrollTop = 1e9; }
  function ansi(s) { let open = '', r = ''; for (const x of s.split(/(\x1b\[[\d;]*m)/)) { const m = /^\x1b\[([\d;]*)m$/.exec(x); if (m) { if (open) r += '</span>'; open = m[1] && m[1] !== '0' ? m[1].split(';').map(c => 'c' + c).join(' ') : ''; if (open) r += `<span class="${open}">`; } else r += esc(x); } return r + (open ? '</span>' : ''); }
  function run(line) {
    put(ps1() + esc(line).replace(/\n/g, '\n&gt; ')); const s = sh(), src = buf ? buf + '\n' + line : line; hi = -1; const c = document.createElement('span'); c.textContent = 'mmmmmmmmmm'; c.style.cssText = 'position:absolute;visibility:hidden'; g('scr').append(c); s.cols = Math.max(24, Math.floor((g('scr').clientWidth - 34) / (c.offsetWidth / 10))); c.remove();
    const r = s.exec(src); if (r.more) { buf = src; setPs(); return; } buf = ''; if (r.clear) g('log').textContent = ''; r.chunks.forEach(k => put(ansi(k.s.replace(/\n$/, '')), k.e && r.code ? 'o e' : 'o'));
    if (r.edit) edit(r.edit); setPs(); paint(); lab.check({ s, line: src, out: r.out, err: r.err, code: r.code }); keep(); g('scr').scrollTop = 1e9;
  }
  const inp = g('in'), end = () => inp.setSelectionRange(1e4, 1e4);
  const step = d => { const H = sh().hist; if (hi < 0) draft = inp.value; hi = Math.max(-1, Math.min(H.length - 1, hi + d)); inp.value = hi < 0 ? draft : H[H.length - 1 - hi].replace(/\n/g, ' '); end(); };
  const tab = () => { const a = inp.selectionStart, r = sh().complete(inp.value.slice(0, a)); inp.value = r.line + inp.value.slice(a); inp.setSelectionRange(r.line.length, r.line.length); if (r.options.length) { put(ps1() + esc(r.line)); put(esc(r.options.join('  '))); } };
  const stop = () => { put(ps1() + esc(inp.value) + '^C'); inp.value = ''; buf = ''; setPs(); };
  inp.addEventListener('keydown', e => {
    const k = e.key, ctl = e.ctrlKey && !e.altKey && !e.metaKey;
    if (k === 'Enter' && !e.isComposing) { e.preventDefault(); const v = inp.value; inp.value = ''; run(v); } else if (k === 'Tab' && !e.shiftKey && inp.value.trim()) { e.preventDefault(); tab(); }
    else if (k === 'ArrowUp' || k === 'ArrowDown') { e.preventDefault(); step(k === 'ArrowUp' ? 1 : -1); } else if (ctl && k === 'l') { e.preventDefault(); g('log').textContent = ''; } else if (ctl && k === 'c' && inp.selectionStart === inp.selectionEnd) { e.preventDefault(); stop(); }
    else if (ctl && k === 'u') { e.preventDefault(); inp.value = inp.value.slice(inp.selectionStart); inp.setSelectionRange(0, 0); } else if (ctl && k === 'a') { e.preventDefault(); inp.setSelectionRange(0, 0); } else if (ctl && k === 'e') { e.preventDefault(); end(); }
  });
  inp.addEventListener('paste', e => { const t = e.clipboardData.getData('text').replace(/\r/g, ''); if (!t.includes('\n')) return; e.preventDefault(); const L = (inp.value.slice(0, inp.selectionStart) + t + inp.value.slice(inp.selectionEnd)).split('\n'); inp.value = L.pop(); L.forEach(l => run(l)); });
  g('scr').addEventListener('click', () => { if (!String(getSelection())) inp.focus({ preventScroll: true }); }); g('bClear').onclick = () => { g('log').textContent = ''; };
  g('bReset').onclick = () => { const b = g('bReset'); if (!armed) { b.textContent = 'Erase and reset?'; armed = setTimeout(() => { armed = 0; b.textContent = 'Reset lab'; }, 4000); return; } clearTimeout(armed); armed = 0; b.textContent = 'Reset lab'; lab.reset(); };
  const KEYS = { Tab: tab, '↑': () => step(1), '↓': () => step(-1), '^C': stop }; for (const c of ['/', '-', '.', '"', '|', '>', ':', '~']) KEYS[c] = () => inp.setRangeText(c, inp.selectionStart, inp.selectionEnd, 'end');
  g('keys').innerHTML = Object.keys(KEYS).map(k => `<button type="button">${esc(k)}</button>`).join(''); g('keys').addEventListener('pointerdown', e => e.preventDefault()); g('keys').onclick = e => { const b = e.target.closest('button'); if (b) { KEYS[b.textContent](); inp.focus({ preventScroll: true }); } };
  function edit(e) { ed = { ...e, sh: sh() }; g('ed').hidden = false; g('edN').textContent = e.path; g('edM').textContent = ''; g('edT').value = e.text; g('edT').focus({ preventScroll: true }); }
  function save() { const m = ed.sh.saveEdit(ed, g('edT').value); g('edM').textContent = m ? 'Not saved. ' + m : 'Saved'; if (!m) { paint(); lab.check({ s: sh(), line: 'nano', out: '', err: '', code: 0 }); keep(); } return !m; }
  function shut() { g('ed').hidden = true; ed = null; }
  g('edS').onclick = save; g('edX').onclick = () => save() && (shut(), pg.focus()); g('edQ').onclick = () => { shut(); pg.focus(); };
  g('edT').addEventListener('keydown', e => { if (!e.ctrlKey) return; if (e.key === 'o' || e.key === 's') { e.preventDefault(); save(); } if (e.key === 'x' && g('edT').selectionStart === g('edT').selectionEnd) { e.preventDefault(); save() && (shut(), pg.focus()); } });
  g('panel').addEventListener('click', e => o.onPanel && o.onPanel(e, sh(), run));
  const pg = {
    el, run, focus: () => inp.focus({ preventScroll: true }), saved: !!store.get(saved('lesson')),
    mount(a) { lab = a; for (const k of ['free', 'lesson']) vm[k] = new LinuxLab.Shell(store.get(saved(k)), o.lib || {}); if (!store.get(saved('free'))) this.fresh(); },
    begin(L) { vm.lesson.fresh(); setupLesson(vm.lesson, L); store.set(saved('lesson'), vm.lesson.save()); },
    fresh() { vm.free.fresh(); setupLesson(vm.free, { setup: o.start || [] }); store.set(saved('free'), vm.free.save()); },
    open(m, L) { mode = m; if (ed) shut(); buf = ''; hi = -1; g('log').textContent = ''; g('tt').textContent = m === 'lesson' ? 'Lesson' : 'Free practice'; put(esc(m === 'lesson' ? `Lesson: ${L.title}. Type a command and press Enter.` : o.hello)); setPs(); paint(); }
  };
  return pg;
}
/* setup is a list of commands run quietly before a lesson, or a function that gets the shell */
function setupLesson(sh, L) { const S = L.setup; if (typeof S === 'function') S(sh); else for (const c of [].concat(S || [])) sh.exec(c, true); sh.hist = []; sh.code = 0; }
if (typeof module !== 'undefined') module.exports = { parseRef: typeof parseRef === 'function' ? parseRef : null, setupLesson };
