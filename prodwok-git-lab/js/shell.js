/* A small simulated Linux machine: virtual file system, bash-like parser, and commands.
   Nothing here touches a real computer. Used by index.html, and testable in Node. */
var LinuxLab = (() => {
class E extends Error { constructor(m, code = 1) { super(m); this.code = code; } }
class More extends Error {}                       // input is incomplete, prompt for another line
class Sig { constructor(k, n) { this.k = k; this.n = n; } }   // break, continue, return, exit
const NOENT = 'No such file or directory', DENY = 'Permission denied';
const pad2 = n => String(n).padStart(2, '0');
const MON = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');
const MONTHS = 'January February March April May June July August September October November December'.split(' ');
const DAY = 'Sun Mon Tue Wed Thu Fri Sat'.split(' ');
const DAYS = 'Sunday Monday Tuesday Wednesday Thursday Friday Saturday'.split(' ');
const col = (c, s) => `\x1b[${c}m${s}\x1b[0m`;
const lines = s => { if (s === '') return []; const a = s.split('\n'); if (a[a.length - 1] === '') a.pop(); return a; };
const unl = a => a.length ? a.join('\n') + '\n' : '';
const escRe = s => s.replace(/[.*+?^${}()|[\]\\\/]/g, '\\$&');
const human = n => { if (n < 1024) return String(n); const u = 'KMGT'; let i = -1; do { n /= 1024; i++; } while (n >= 1024 && i < 3); return (n < 10 ? (Math.ceil(n * 10) / 10).toFixed(1) : Math.ceil(n)) + u[i]; };

/* ---------- lexer ---------- */
function lex(src) {
  const toks = [], here = []; let dbl = false, i = 0, n = src.length, parts = null;
  const push = (q, s) => { parts = parts || []; const l = parts[parts.length - 1]; if (l && l.q === q && q === '') l.s += s; else parts.push({ q, s }); };
  const end = () => { if (parts) { const w = parts.length === 1 && parts[0].q === '' && parts[0].s; if (w === ']]') dbl = false; toks.push(dbl ? { t: 'w', p: parts, one: true } : { t: 'w', p: parts }); if (w === '[[') dbl = true; parts = null; } };
  const op = v => { end(); toks.push({ t: 'o', v }); };
  while (i < n) {
    const c = src[i], d = src[i + 1];
    if (c === '\\') { if (d === undefined) throw new More(); if (d !== '\n') push("'", d); i += 2; continue; }
    if (c === "'") { const j = src.indexOf("'", i + 1); if (j < 0) throw new More(); push("'", src.slice(i + 1, j)); i = j + 1; continue; }
    if (c === '"') {
      let j = i + 1;
      while (j < n && src[j] !== '"') { if (src[j] === '\\') j += 2; else if (src[j] === '$' && src[j + 1] === '(') j = closeParen(src, j + 1) + 1; else j++; }
      if (j >= n) throw new More(); push('"', src.slice(i + 1, j)); i = j + 1; continue;
    }
    if (c === '$' && d === '(') { const j = closeParen(src, i + 1); push('', src.slice(i, j + 1)); i = j + 1; continue; }
    if (c === '$' && d === '{') { const j = src.indexOf('}', i); if (j < 0) throw new More(); push('', src.slice(i, j + 1)); i = j + 1; continue; }
    if (c === '`') { const j = src.indexOf('`', i + 1); if (j < 0) throw new More(); push('', src.slice(i, j + 1)); i = j + 1; continue; }
    if (c === ' ' || c === '\t') { end(); i++; continue; }
    if (c === '#' && !parts) { while (i < n && src[i] !== '\n') i++; continue; }
    if (c === '\n') {
      op('\n'); i++;
      while (here.length) {
        const h = here.shift(), body = []; let ok = false;
        while (i <= n) { let j = src.indexOf('\n', i); if (j < 0) j = n; const ln = src.slice(i, j); i = j + 1; if ((h.strip ? ln.replace(/^\t+/, '') : ln) === h.d) { ok = true; break; } body.push(h.strip ? ln.replace(/^\t+/, '') : ln); if (j >= n) break; }
        if (!ok) throw new More(); h.tok.body = unl(body);
      }
      continue;
    }
    if (c === '(' && d === '(' && !parts) { const j = src.indexOf('))', i); if (j < 0) throw new More(); toks.push({ t: 'a', s: src.slice(i + 2, j) }); i = j + 2; continue; }
    if (c === '<' && d === '<' && src[i + 2] === '<') { op('<<<'); i += 3; continue; }
    if (c === '<' && d === '<') {
      end(); i += 2; let strip = false; if (src[i] === '-') { strip = true; i++; } while (src[i] === ' ') i++;
      const m = /^(['"]?)([^\s'";|&<>]+)\1/.exec(src.slice(i)); if (!m) throw new More(); i += m[0].length;
      const tok = { t: 'o', v: '<<', raw: !!m[1], body: '' }; toks.push(tok); here.push({ d: m[2], strip, tok }); continue;
    }
    if (dbl && /[&|<>()]/.test(c)) { const m = /^(&&|\|\||[<>])/.exec(src.slice(i)); if (m && !parts) { push("'", m[0]); end(); i += m[0].length; } else { push('', c); i++; } continue; }
    const m = /^(?:&>>|&>|[012]?>&[12]|[012]>>|[012]>|>>|&&|\|\||;;|[|&;()<>])/.exec(src.slice(i));
    if (m && !(parts && /^\d/.test(m[0]))) { op(m[0]); i += m[0].length; continue; }
    push('', c); i++;
  }
  end(); if (here.length) throw new More(); return toks;
}
function closeParen(s, i) {        // s[i] is '('; returns the index of its match
  let d = 0;
  for (; i < s.length; i++) {
    if (s[i] === '\\') { i++; continue; }
    if (s[i] === "'" ) { const j = s.indexOf("'", i + 1); if (j < 0) throw new More(); i = j; continue; }
    if (s[i] === '(') d++; else if (s[i] === ')' && --d === 0) return i;
  }
  throw new More();
}

/* ---------- parser ---------- */
function parse(src) {
  const T = lex(src); let i = 0;
  const kw = () => { const t = T[i]; return t && t.t === 'w' && t.p.length === 1 && t.p[0].q === '' ? t.p[0].s : null; };
  const isOp = (...v) => T[i] && T[i].t === 'o' && v.includes(T[i].v);
  const nl = () => { while (isOp('\n')) i++; };
  const bad = () => { if (i >= T.length) throw new More(); const t = T[i]; throw new E(`syntax error near unexpected token \`${t.t === 'w' ? t.p.map(p => p.s).join('') : t.t === 'a' ? '((' : t.v === '\n' ? 'newline' : t.v}'`, 2); };
  const need = w => { if (kw() !== w) bad(); i++; };
  const STOP = ['then', 'do', 'done', 'fi', 'else', 'elif', '}', 'esac'];
  function seq(stop) {
    const items = [];
    for (;;) {
      while (isOp('\n', ';') && !(isOp(';') && !items.length)) i++;
      if (i >= T.length || isOp(')', ';;') || STOP.includes(kw())) break;
      const n = andor(); let bg = false;
      if (isOp('&')) { bg = true; i++; } else if (isOp(';', '\n')) i++; else if (i < T.length && !isOp(')', ';;')) bad();
      items.push({ n, bg });
    }
    if (stop && !items.length) bad();
    return { k: 'seq', items };
  }
  function andor() { let l = pipe(); while (isOp('&&', '||')) { const op = T[i++].v; nl(); if (i >= T.length) throw new More(); l = { k: 'and', l, op, r: pipe() }; } return l; }
  function pipe() {
    let neg = false; if (kw() === '!') { neg = true; i++; }
    const cmds = [cmd()]; while (isOp('|')) { i++; nl(); if (i >= T.length) throw new More(); cmds.push(cmd()); }
    return cmds.length === 1 && !neg ? cmds[0] : { k: 'pipe', cmds, neg };
  }
  function redirs(r) {
    while (T[i] && T[i].t === 'o' && /[<>]/.test(T[i].v)) {
      const o = T[i++]; if (o.v === '<<') { r.push({ v: '<<', body: o.body, raw: o.raw }); continue; }
      if (/>&/.test(o.v)) { r.push({ v: o.v }); continue; }
      if (!T[i] || T[i].t !== 'w') bad(); r.push({ v: o.v, w: T[i++] });
    }
    return r;
  }
  function cmd() {
    if (i >= T.length) throw new More();
    let n; const w = kw();
    if (T[i].t === 'a') n = { k: 'arith', s: T[i++].s };
    else if (w === 'if') {
      i++; const cs = []; let c = seq(1); need('then'); cs.push([c, seq(1)]); let els = null;
      while (kw() === 'elif') { i++; c = seq(1); need('then'); cs.push([c, seq(1)]); }
      if (kw() === 'else') { i++; els = seq(1); } need('fi'); n = { k: 'if', cs, els };
    } else if (w === 'while' || w === 'until') { i++; const c = seq(1); need('do'); const b = seq(1); need('done'); n = { k: 'while', c, b, until: w === 'until' }; }
    else if (w === 'for') {
      i++; if (T[i] && T[i].t === 'a') { const s = T[i++].s.split(';'); if (isOp(';')) i++; nl(); need('do'); const b = seq(1); need('done'); n = { k: 'cfor', s, b }; }
      else { const v = kw(); if (!v) bad(); i++; nl(); let ws = null; if (kw() === 'in') { i++; ws = []; while (T[i] && T[i].t === 'w') ws.push(T[i++]); } if (isOp(';')) i++; nl(); need('do'); const b = seq(1); need('done'); n = { k: 'for', v, ws, b }; }
    } else if (w === 'case') {
      i++; const word = T[i++]; if (!word) throw new More(); nl(); need('in'); nl(); const cs = [];
      while (kw() !== 'esac') { if (i >= T.length) throw new More(); if (isOp('(')) i++; const ps = []; while (T[i] && T[i].t === 'w') { ps.push(T[i++]); if (isOp('|')) i++; } if (!isOp(')')) bad(); i++; cs.push([ps, seq()]); if (isOp(';;')) i++; nl(); }
      i++; n = { k: 'case', word, cs };
    } else if (w === '{') { i++; const b = seq(1); need('}'); n = { k: 'group', b }; }
    else if (isOp('(')) { i++; const b = seq(1); if (!isOp(')')) bad(); i++; n = { k: 'group', b, sub: true }; }
    else if (w === 'function' || (w && T[i + 1] && T[i + 1].v === '(' && T[i + 2] && T[i + 2].v === ')')) {
      let name = w; if (w === 'function') { i++; name = kw(); } i++; if (isOp('(')) i += 2; nl(); return { k: 'fn', name, b: cmd() };
    } else {
      n = { k: 'cmd', as: [], ws: [], r: [] };
      for (;;) {
        redirs(n.r); const t = T[i]; if (!t || t.t !== 'w') break;
        const m = !n.ws.length && t.p[0].q === '' && /^([A-Za-z_]\w*)=/.exec(t.p[0].s);
        if (m) n.as.push([m[1], { t: 'w', p: [{ q: '', s: t.p[0].s.slice(m[0].length) }, ...t.p.slice(1)] }]); else n.ws.push(t);
        i++;
      }
      if (!n.ws.length && !n.as.length && !n.r.length) bad(); return n;
    }
    n.r = redirs([]); return n;
  }
  const t = seq(); if (i < T.length) bad(); return t;
}

/* ---------- patterns ---------- */
function globRe(p) {       // shell pattern to a regular expression source
  let r = '';
  for (let i = 0; i < p.length; i++) {
    const c = p[i];
    if (c === '\\' && i + 1 < p.length) r += escRe(p[++i]);
    else if (c === '*') r += '.*'; else if (c === '?') r += '.';
    else if (c === '[' && p.indexOf(']', i + 2) > 0) { const j = p.indexOf(']', i + 2); let b = p.slice(i + 1, j); if (b[0] === '!') b = '^' + b.slice(1); r += '[' + b.replace(/\\/g, '\\\\') + ']'; i = j; }
    else r += escRe(c);
  }
  return r;
}
const glob = (p, s, i) => new RegExp('^' + globRe(p) + '$', i ? 'is' : 's').test(s);
function mkRe(p, ext, flags = '') {     // POSIX basic or extended regex to JavaScript
  const cls = { digit: '0-9', alpha: 'a-zA-Z', alnum: 'a-zA-Z0-9', upper: 'A-Z', lower: 'a-z', space: '\\s', punct: '!-\\/:-@\\[-`{-~', blank: ' \\t', xdigit: '0-9A-Fa-f' };
  let r = '';
  for (let i = 0; i < p.length; i++) {
    const c = p[i];
    if (c === '[') {
      let j = i + 1; if (p[j] === '^') j++; if (p[j] === ']') j++;
      while (j < p.length && p[j] !== ']') { if (p[j] === '[' && p[j + 1] === ':') j = p.indexOf(':]', j) + 1; j++; }
      if (j >= p.length) throw new E('Unmatched [, [^, [:, [., or [=', 2);
      let b = p.slice(i + 1, j).replace(/\[:(\w+):\]/g, (m, k) => '\x00' + k + '\x00').replace(/\\/g, '\\\\').replace(/\[/g, '\\[').replace(/^(\^?)\]/, '$1\\]').replace(/\x00(\w+)\x00/g, (m, k) => cls[k] || ''); r += '[' + b + ']'; i = j;
    } else if (c === '\\' && i + 1 < p.length) {
      const d = p[++i];
      if (d === '<') r += '\\b(?=\\w)'; else if (d === '>') r += '\\b(?<=\\w)';
      else if (!ext && '+?|(){}'.includes(d)) r += d; else if (/[a-zA-Z0-9]/.test(d)) r += '\\' + d; else r += escRe(d);
    } else if (!ext && '+?|(){}'.includes(c)) r += '\\' + c;
    else if (c === '*' && (r === '' || r === '^')) r += '\\*';
    else r += c === '/' ? '\\/' : c;
  }
  try { return new RegExp(r, flags); } catch { throw new E('Invalid regular expression', 2); }
}

/* ---------- arithmetic ---------- */
function calc(s, look, int, scale) {
  const T = s.match(/\d+\.?\d*|\.\d+|[A-Za-z_]\w*|\*\*|<=|>=|==|!=|&&|\|\||[-+*\/%^()<>!?:]|\S/g) || []; let i = 0;
  const L = [['||'], ['&&'], ['==', '!='], ['<', '<=', '>', '>='], ['+', '-'], ['*', '/', '%']];
  const cut = x => { const m = 10 ** (scale || 0); return Math.trunc(+(x * m).toPrecision(15)) / m; };
  function bin(l) {
    if (l === L.length) return un(); let a = bin(l + 1);
    while (L[l].includes(T[i])) {
      const o = T[i++], b = bin(l + 1);
      if ((o === '/' || o === '%') && b === 0) throw new E(int ? 'division by 0 (error token is "0")' : 'Divide by zero');
      a = o === '+' ? a + b : o === '-' ? a - b : o === '*' ? a * b : o === '/' ? (int ? Math.trunc(a / b) : cut(a / b)) : o === '%' ? a % b
        : o === '&&' ? +(!!a && !!b) : o === '||' ? +(!!a || !!b) : +(o === '==' ? a === b : o === '!=' ? a !== b : o === '<' ? a < b : o === '<=' ? a <= b : o === '>' ? a > b : a >= b);
    }
    return a;
  }
  function un() { if (T[i] === '-') { i++; return -un(); } if (T[i] === '+') { i++; return un(); } if (T[i] === '!') { i++; return +!un(); } let a = atom(); if (T[i] === '**' || T[i] === '^') { i++; a = a ** un(); } return a; }
  function atom() {
    const t = T[i++]; if (t === undefined) throw new E('syntax error: operand expected');
    if (t === '(') { const v = tern(); if (T[i++] !== ')') throw new E("syntax error: missing `)'"); return v; }
    if (/^[\d.]/.test(t)) return +t;
    if (t === 'sqrt' && T[i] === '(') { i++; const v = tern(); i++; return cut(Math.sqrt(v)); }
    if (/^[A-Za-z_]/.test(t)) return look(t); throw new E(`syntax error: operand expected (error token is "${t}")`);
  }
  function tern() { const c = bin(0); if (T[i] === '?') { i++; const a = tern(); i++; const b = tern(); return c ? a : b; } return c; }
  if (!T.length) return 0; const v = tern(); if (i < T.length) throw new E(`syntax error in expression (error token is "${T[i]}")`); return v;
}

/* ---------- printf ---------- */
const unesc = s => s.replace(/\\(n|t|r|a|b|e|\\|0[0-7]{1,3}|x[0-9a-fA-F]{1,2}|"|')/g, (m, c) => ({ n: '\n', t: '\t', r: '\r', a: '', b: '\b', e: '\x1b', '\\': '\\', '"': '"', "'": "'" })[c] ?? String.fromCharCode(c[0] === 'x' ? parseInt(c.slice(1), 16) : parseInt(c, 8)));
function fmt(f, args) {
  let used = 0;
  const out = f.replace(/%([-+ 0#]*)(\*|\d+)?(?:\.(\d+))?([sdifgxXocbeu%])/g, (m, fl, w, p, k) => {
    if (k === '%') return '%'; if (w === '*') w = args[used++];
    const a = args[used++]; let s;
    if (k === 's' || k === 'b') { s = a === undefined ? '' : String(a); if (k === 'b') s = unesc(s); if (p !== undefined) s = s.slice(0, +p); }
    else if (k === 'c') s = String(a ?? '').slice(0, 1);
    else { const x = parseFloat(a) || 0; s = k === 'f' ? x.toFixed(p === undefined ? 6 : +p) : k === 'e' ? x.toExponential(p ? +p : 6) : k === 'g' ? String(+x.toPrecision(p ? +p : 6)) : k === 'x' ? Math.trunc(x).toString(16) : k === 'X' ? Math.trunc(x).toString(16).toUpperCase() : k === 'o' ? Math.trunc(x).toString(8) : String(Math.trunc(x)); if (fl.includes('+') && x >= 0) s = '+' + s; }
    if (w) s = fl.includes('-') ? s.padEnd(+w) : fl.includes('0') && k !== 's' ? (s[0] === '-' ? '-' + s.slice(1).padStart(+w - 1, '0') : s.padStart(+w, '0')) : s.padStart(+w); return s;
  });
  return { out, used };
}

/* ---------- awk ---------- */
function awk(prog, text, FS, vars, files, tick) {
  const T = []; { let i = 0, prev = null;
    while (i < prog.length) {
      const s = prog.slice(i); let m;
      if (m = /^(?:[ \t]+|#.*|\\\n)/.exec(s)) { i += m[0].length; continue; }
      if (m = /^\n/.exec(s)) { T.push({ t: ';', v: ';' }); prev = ';'; i++; continue; }
      if (m = /^"((?:\\.|[^"\\])*)"/.exec(s)) { T.push({ t: 's', v: unesc(m[1]) }); prev = 's'; i += m[0].length; continue; }
      if (s[0] === '/' && !['n', 's', 'i', ')', ']', '$'].includes(prev) && (m = /^\/((?:\\.|\[[^\]]*\]|[^\/\\])+)\//.exec(s))) { T.push({ t: 'r', v: m[1] }); prev = 'r'; i += m[0].length; continue; }
      if (m = /^\d*\.?\d+/.exec(s)) { T.push({ t: 'n', v: +m[0] }); prev = 'n'; i += m[0].length; continue; }
      if (m = /^[A-Za-z_]\w*/.exec(s)) { T.push({ t: 'i', v: m[0] }); prev = 'i'; i += m[0].length; continue; }
      m = /^(?:\+\+|--|[-+*\/%]=|==|!=|<=|>=|!~|&&|\|\||[-+*\/%^!<>~?:,;(){}\[\]$=])/.exec(s); if (!m) throw new E(`syntax error near ${s.slice(0, 10)}`, 2);
      T.push({ t: m[0], v: m[0] }); prev = m[0]; i += m[0].length;
    } }
  let p = 0; const at = v => T[p] && T[p].t === v, id = v => T[p] && T[p].t === 'i' && T[p].v === v;
  const eat = v => { if (!at(v)) throw new E(`syntax error near ${T[p] ? T[p].v : 'end of program'}`, 2); p++; };
  const V = { NR: 0, NF: 0, FS: FS, OFS: ' ', ORS: '\n', FILENAME: '', ...vars }, A = {}; let F = [''], out = '';
  const num = x => typeof x === 'number' ? x : parseFloat(x) || 0;
  const str = x => typeof x === 'number' ? (Number.isInteger(x) ? String(x) : String(+x.toPrecision(6))) : x ?? '';
  const isN = x => typeof x === 'number' || x === undefined || (typeof x === 'string' && x.trim() !== '' && !isNaN(x));
  const truth = x => typeof x === 'number' ? x !== 0 : x === undefined ? false : x !== '' && !(isN(x) && +x === 0);
  const splitF = l => { const fs = V.FS; return fs === ' ' ? l.trim().split(/\s+/).filter(x => x !== '') : l === '' ? [] : l.split(fs.length === 1 ? (fs === '\\' ? '\\' : fs) : mkRe(fs, true)); };
  const setRec = l => { F = [l, ...splitF(l)]; V.NF = F.length - 1; };
  const setF = (n, v) => { if (n === 0) return setRec(str(v)); while (F.length <= n) F.push(''); F[n] = str(v); V.NF = F.length - 1; F[0] = F.slice(1).join(V.OFS); };
  const re = x => x.re ? mkRe(x.re, true) : null;
  const assign = (l, f) => { if (l.k === 'var') return () => V[l.n] = f(V[l.n]); if (l.k === 'fld') return () => { const n = num(l.i()); const v = f(F[n]); setF(n, v); return v; }; if (l.k === 'arr') return () => { const a = A[l.n] = A[l.n] || {}, k = l.i(); return a[k] = f(a[k]); }; throw new E('syntax error: bad assignment', 2); };
  let noGt = false, noIn = false;
  function expr() {
    const l = or();
    if (at('?')) { p++; const a = expr(); eat(':'); const b = expr(); return () => truth(l()) ? a() : b(); }
    if (at('=')) { p++; const r = expr(); return assign(l, () => r()); }
    for (const o of ['+=', '-=', '*=', '/=', '%=']) if (at(o)) { p++; const r = expr(); return assign(l, v => { const a = num(v), b = num(r()); return o === '+=' ? a + b : o === '-=' ? a - b : o === '*=' ? a * b : o === '/=' ? a / b : a % b; }); }
    return l;
  }
  function or() { let a = and(); while (at('||')) { p++; const l = a, b = and(); a = () => +(truth(l()) || truth(b())); } return a; }
  function and() { let a = match(); while (at('&&')) { p++; const l = a, b = match(); a = () => +(truth(l()) && truth(b())); } return a; }
  function match() {
    let a = cmp(); while (at('~') || at('!~')) { const neg = T[p++].t === '!~', b = cmp(), l = a; a = () => +(mkRe(b.re ?? str(b()), true).test(str(l())) !== neg); }
    if (!noIn && id('in')) { p++; const n = T[p++].v, l = a; a = () => +(str(l()) in (A[n] || {})); } return a;
  }
  function cmp() {
    const a = cat(); const o = T[p] && T[p].t;
    if (['<', '<=', '==', '!=', '>=', '>'].includes(o) && !(noGt && o === '>')) { p++; const b = cat(); return () => { let x = a(), y = b(); if (isN(x) && isN(y)) { x = num(x); y = num(y); } else { x = str(x); y = str(y); } return +(o === '<' ? x < y : o === '<=' ? x <= y : o === '==' ? x === y : o === '!=' ? x !== y : o === '>' ? x > y : x >= y); }; }
    return a;
  }
  function cat() { let a = add(); while (T[p] && ['s', 'n', 'i', '$', '(', '!'].includes(T[p].t) && !id('in')) { const l = a, b = add(); a = () => str(l()) + str(b()); } return a; }
  function add() { let a = mul(); while (at('+') || at('-')) { const o = T[p++].t, l = a, b = mul(); a = () => o === '+' ? num(l()) + num(b()) : num(l()) - num(b()); } return a; }
  function mul() { let a = un(); while (at('*') || at('/') || at('%')) { const o = T[p++].t, l = a, b = un(); a = () => { const x = num(l()), y = num(b()); if (o !== '*' && y === 0) throw new E('division by zero', 2); return o === '*' ? x * y : o === '/' ? x / y : x % y; }; } return a; }
  function un() {
    if (at('!')) { p++; const a = un(); return () => +!truth(a()); } if (at('-')) { p++; const a = un(); return () => -num(a()); } if (at('+')) { p++; const a = un(); return () => num(a()); }
    if (at('++') || at('--')) { const d = T[p++].t === '++' ? 1 : -1; return assign(prim(), v => num(v) + d); }
    const a = prim(); if (at('++') || at('--')) { const d = T[p++].t === '++' ? 1 : -1; const f = assign(a, v => num(v) + d); return () => f() - d; }
    if (at('^')) { p++; const b = un(); return () => num(a()) ** num(b()); } return a;
  }
  function args() { const a = []; eat('('); while (!at(')')) { a.push(expr()); if (at(',')) p++; } p++; return a; }
  function prim() {
    const t = T[p++]; if (!t) throw new E('syntax error: unexpected end of program', 2);
    if (t.t === 'n' || t.t === 's') return () => t.v;
    if (t.t === 'r') { const f = () => +mkRe(t.v, true).test(F[0]); f.re = t.v; return f; }
    if (t.t === '(') { const g = noGt; noGt = false; const e = expr(); noGt = g; eat(')'); return () => e(); }
    if (t.t === '$') { const e = at('++') ? un() : prim(); const f = () => F[num(e())] ?? ''; f.k = 'fld'; f.i = e; return f; }
    if (t.t === 'i') {
      if (at('(') || t.v === 'length') {
        const a = at('(') ? args() : [];
        const fn = { length: () => { const n = a[0] && a[0].k === 'var' && A[a[0].n]; return n ? Object.keys(n).length : str(a[0] ? a[0]() : F[0]).length; }, toupper: () => str(a[0]()).toUpperCase(), tolower: () => str(a[0]()).toLowerCase(), substr: () => { const s = str(a[0]()), b = num(a[1]()); return a[2] ? s.slice(Math.max(0, b - 1), Math.max(0, b - 1 + num(a[2]()))) : s.slice(Math.max(0, b - 1)); }, index: () => str(a[0]()).indexOf(str(a[1]())) + 1, int: () => Math.trunc(num(a[0]())), sqrt: () => Math.sqrt(num(a[0]())), rand: () => Math.random(), sprintf: () => fmt(str(a[0]()), a.slice(1).map(x => x())).out,
          split: () => { const s = str(a[0]()), r = a[2] ? s.split(a[2].re ? re(a[2]) : str(a[2]())) : s.trim().split(/\s+/); A[a[1].n] = {}; r.forEach((x, i) => A[a[1].n][i + 1] = x); return r.length; },
          gsub: () => sub('g'), sub: () => sub('') }[t.v];
        const sub = g => { const tgt = a[2] || Object.assign(() => F[0], { k: 'fld', i: () => 0 }); let c = 0; const r = str(a[1]()); const v = str(tgt()).replace(mkRe(a[0].re ?? str(a[0]()), true, g), m => { c++; return r.replace(/&/g, m); }); if (c) assign(tgt, () => v)(); return c; };
        if (!fn) throw new E(`function ${t.v} not defined`, 2); return fn;
      }
      if (at('[')) { p++; const i = expr(); eat(']'); const f = () => (A[t.v] || {})[str(i())]; f.k = 'arr'; f.n = t.v; f.i = () => str(i()); return f; }
      const f = () => V[t.v]; f.k = 'var'; f.n = t.v; return f;
    }
    throw new E(`syntax error near ${t.v}`, 2);
  }
  function block() { eat('{'); const b = []; while (!at('}')) { if (at(';')) { p++; continue; } b.push(stmt()); } p++; return () => { for (const s of b) s(); }; }
  function stmt() {
    while (at(';')) p++;
    if (at('{')) return block();
    if (id('print') || id('printf')) {
      const pf = T[p++].v === 'printf', a = []; noGt = true;
      const par = at('(') ? p : -1; if (par >= 0) { let d = 0, j = p; for (; j < T.length; j++) { if (T[j].t === '(') d++; if (T[j].t === ')' && --d === 0) break; } const nx = T[j + 1]; if (!nx || [';', '}', '>'].includes(nx.t)) { p++; while (!at(')')) { a.push(expr()); if (at(',')) p++; } p++; } }
      if (!a.length) while (T[p] && !at(';') && !at('}') && !at('>')) { a.push(expr()); if (at(',')) p++; else break; }
      noGt = false;
      if (at('>')) { p++; const f = expr(); return () => { const n = str(f()); files[n] = (files[n] || '') + (pf ? fmt(str(a[0]()), a.slice(1).map(x => str(x()))).out : (a.length ? a.map(x => str(x())).join(V.OFS) : F[0]) + V.ORS); }; }
      return pf ? () => { out += fmt(str(a[0]()), a.slice(1).map(x => str(x()))).out; } : () => { out += (a.length ? a.map(x => str(x())).join(str(V.OFS)) : F[0]) + V.ORS; };
    }
    if (id('if')) { p++; eat('('); const c = expr(); eat(')'); const a = stmt(); let b = null; const q = p; while (at(';')) p++; if (id('else')) { p++; b = stmt(); } else p = q; return () => { if (truth(c())) a(); else if (b) b(); }; }
    if (id('while')) { p++; eat('('); const c = expr(); eat(')'); const b = stmt(); return () => { while (truth(c())) { tick(); b(); } }; }
    if (id('for')) {
      p++; eat('('); if (T[p + 1] && T[p + 1].v === 'in' && T[p + 1].t === 'i') { const v = T[p].v, a = T[p + 2].v; p += 3; eat(')'); const b = stmt(); return () => { for (const k of Object.keys(A[a] || {})) { V[v] = k; b(); } }; }
      const i = at(';') ? () => 0 : expr(); eat(';'); const c = at(';') ? () => 1 : expr(); eat(';'); const s = at(')') ? () => 0 : expr(); eat(')'); const b = stmt(); return () => { for (i(); truth(c()); s()) { tick(); b(); } };
    }
    if (id('next')) { p++; return () => { throw new Sig('next'); }; } if (id('exit')) { p++; if (!at(';') && !at('}')) expr(); return () => { throw new Sig('awkexit'); }; }
    if (id('delete')) { p++; const n = T[p++].v; if (at('[')) { p++; const i = expr(); eat(']'); return () => { delete (A[n] || {})[str(i())]; }; } return () => { A[n] = {}; }; }
    return expr();
  }
  const rules = [];
  while (p < T.length) {
    if (at(';')) { p++; continue; }
    if (id('BEGIN') || id('END')) { const k = T[p++].v; rules.push({ k, b: block() }); continue; }
    let c = null, e = null; if (!at('{')) { c = expr(); if (at(',')) { p++; e = expr(); } }
    rules.push({ c, e, b: at('{') ? block() : () => { out += F[0] + V.ORS; } });
  }
  const run = k => rules.filter(r => r.k === k).forEach(r => r.b());
  try {
    run('BEGIN');
    if (rules.some(r => r.k !== 'BEGIN')) for (const l of lines(text())) { tick(); V.NR++; V.FNR = V.NR; setRec(l); try { for (const r of rules) { if (r.k) continue; if (r.e) { if (!r.on && truth(r.c())) r.on = true; else if (!r.on) continue; r.b(); if (truth(r.e())) r.on = false; } else if (!r.c || truth(r.c())) r.b(); } } catch (x) { if (!(x instanceof Sig && x.k === 'next')) throw x; } }
  } catch (x) { if (!(x instanceof Sig && x.k === 'awkexit')) throw x; }
  try { run('END'); } catch (x) { if (!(x instanceof Sig)) throw x; }
  return out;
}

/* ---------- hashes ---------- */
const bytes = s => new TextEncoder().encode(s);
const rol = (x, n) => (x << n) | (x >>> (32 - n)), hex8 = x => (x >>> 0).toString(16).padStart(8, '0');
function sha256(s) {
  const pr = []; for (let n = 2; pr.length < 64; n++) if (pr.every(q => n % q)) pr.push(n);
  const fr = x => ((x - Math.floor(x)) * 2 ** 32) | 0, K = pr.map(q => fr(Math.cbrt(q))), H = pr.slice(0, 8).map(q => fr(Math.sqrt(q)));
  const b = bytes(s), L = ((b.length + 8 >> 6) + 1) * 64, d = new DataView(new ArrayBuffer(L)); b.forEach((x, i) => d.setUint8(i, x)); d.setUint8(b.length, 128); d.setUint32(L - 4, b.length * 8);
  const r = (x, n) => rol(x, 32 - n), w = new Int32Array(64);
  for (let o = 0; o < L; o += 64) {
    for (let i = 0; i < 64; i++) w[i] = i < 16 ? d.getInt32(o + i * 4) : (w[i - 16] + w[i - 7] + (r(w[i - 15], 7) ^ r(w[i - 15], 18) ^ w[i - 15] >>> 3) + (r(w[i - 2], 17) ^ r(w[i - 2], 19) ^ w[i - 2] >>> 10)) | 0;
    let [a, B, c, D, e, f, g, h] = H;
    for (let i = 0; i < 64; i++) { const t = (h + (r(e, 6) ^ r(e, 11) ^ r(e, 25)) + (e & f ^ ~e & g) + K[i] + w[i]) | 0, u = ((r(a, 2) ^ r(a, 13) ^ r(a, 22)) + (a & B ^ a & c ^ B & c)) | 0; h = g; g = f; f = e; e = (D + t) | 0; D = c; c = B; B = a; a = (t + u) | 0; }
    [a, B, c, D, e, f, g, h].forEach((x, i) => H[i] = (H[i] + x) | 0);
  }
  return H.map(hex8).join('');
}
function md5(s) {
  const b = bytes(s), L = ((b.length + 8 >> 6) + 1) * 64, d = new DataView(new ArrayBuffer(L)); b.forEach((x, i) => d.setUint8(i, x)); d.setUint8(b.length, 128); d.setUint32(L - 8, b.length * 8, true);
  const S = [[7, 12, 17, 22], [5, 9, 14, 20], [4, 11, 16, 23], [6, 10, 15, 21]], H = [0x67452301, 0xefcdab89, 0x98badcfe, 0x10325476].map(x => x | 0);
  for (let o = 0; o < L; o += 64) { let [a, B, c, D] = H; for (let i = 0; i < 64; i++) { const q = i >> 4, f = q === 0 ? B & c | ~B & D : q === 1 ? D & B | ~D & c : q === 2 ? B ^ c ^ D : c ^ (B | ~D), g = [i, 5 * i + 1, 3 * i + 5, 7 * i][q] % 16, t = (a + f + (Math.abs(Math.sin(i + 1)) * 2 ** 32 | 0) + d.getInt32(o + g * 4, true)) | 0; a = D; D = c; c = B; B = (B + rol(t, S[q][i % 4])) | 0; } [a, B, c, D].forEach((x, i) => H[i] = (H[i] + x) | 0); }
  return H.map(x => hex8(rol(x, 8) & 0xff00ff | rol(x, 24) & 0xff00ff00)).join('');
}

/* ---------- starting file system ---------- */
const now = () => Date.now();
const D = (c = {}, o = {}) => ({ t: 'd', m: 0o755, u: 'root', g: 'root', mt: now(), c, ...o });
const Fi = (c = '', o = {}) => ({ t: 'f', m: 0o644, u: 'root', g: 'root', mt: now(), c, ...o });
function accessLog() {
  const ip = ['203.0.113.7', '198.51.100.23', '203.0.113.7', '192.0.2.44', '198.51.100.99', '203.0.113.7'], pg = ['/', '/about', '/login', '/products', '/images/logo.png', '/api/orders', '/admin'], st = [200, 200, 200, 404, 200, 301, 200, 500, 200, 200, 403]; let s = '';
  for (let i = 0; i < 60; i++) s += `${ip[i % 6 === 5 ? i % 4 : i % 6]} - - [26/Dec/2026:0${8 + (i >> 5)}:${pad2(i * 7 % 60)}:${pad2(i * 13 % 60)} +0000] "${i % 9 === 4 ? 'POST' : 'GET'} ${pg[i * 5 % 7]} HTTP/1.1" ${st[i % 11]} ${(i * 397) % 4000 + 180}\n`;
  return s;
}
function buildFs() {
  const L = { u: 'learner', g: 'learner' }, f = (c, o) => Fi(c, { ...L, ...o }), d = (c, o) => D(c, { ...L, ...o }), old = days => now() - days * 864e5;
  const users = 'root:x:0:0:root:/root:/bin/bash\ndaemon:x:1:1:daemon:/usr/sbin:/usr/sbin/nologin\nwww-data:x:33:33:www-data:/var/www:/usr/sbin/nologin\nsshd:x:109:65534::/run/sshd:/usr/sbin/nologin\nlearner:x:1000:1000:Linux Learner:/home/learner:/bin/bash\nmaya:x:1001:1001:Maya:/home/maya:/bin/bash\n';
  return D({
    bin: { t: 'l', m: 0o777, u: 'root', g: 'root', mt: now(), c: 'usr/bin' },
    boot: D({ 'vmlinuz-6.8.0': Fi('\x7fkernel', { sz: 14952840, m: 0o600 }) }),
    dev: D({ null: Fi('', { t: 'c', m: 0o666 }), zero: Fi('', { t: 'c', m: 0o666 }), sda: Fi('', { t: 'c', m: 0o660 }) }),
    etc: D({
      passwd: Fi(users), group: Fi('root:x:0:\nsudo:x:27:learner\nwww-data:x:33:\ndevelopers:x:1100:maya\nlearner:x:1000:\nmaya:x:1001:\n'),
      shadow: Fi('root:!:20000:0:99999:7:::\nlearner:$y$j9T$notARealHash:20000:0:99999:7:::\nmaya:$y$j9T$notARealHashEither:20000:0:99999:7:::\n', { m: 0o640, g: 'shadow' }),
      hostname: Fi('linuxlab\n'), hosts: Fi('127.0.0.1 localhost\n127.0.1.1 linuxlab\n'), 'resolv.conf': Fi('nameserver 192.0.2.53\n'),
      'os-release': Fi('PRETTY_NAME="Linux Lab 24.04 (simulated)"\nNAME="Linux Lab"\nVERSION_ID="24.04"\nID=linuxlab\nID_LIKE=debian\n'),
      fstab: Fi('# <file system> <mount point> <type> <options> <dump> <pass>\n/dev/sda1 / ext4 defaults 0 1\n/dev/sdb1 /mnt/data ext4 defaults 0 2\n'),
      crontab: Fi('# m h dom mon dow user command\n17 *  * * *  root  run-parts /etc/cron.hourly\n25 6  * * *  root  run-parts /etc/cron.daily\n'),
      ssh: D({ sshd_config: Fi('# SSH server settings\nPort 22\nPermitRootLogin no\nPasswordAuthentication yes\n#MaxAuthTries 6\n') }),
      nginx: D({ 'nginx.conf': Fi('user www-data;\nworker_processes auto;\nhttp {\n  server {\n    listen 80;\n    root /var/www/html;\n  }\n}\n') }),
    }),
    home: D({
      learner: d({
        '.bashrc': f("# Runs each time a new shell starts\nalias ll='ls -alF'\nexport EDITOR=nano\n"), '.secret': f('You found a hidden file. Names that start with a dot are hidden from plain ls.\n'),
        'welcome.txt': f('Welcome to the Linux playground.\nThis is a simulated machine, so nothing you do here can break anything real.\nTry: ls, cd Documents, cat notes.txt\nReset lab puts everything back.\n'),
        Documents: d({ 'notes.txt': f('Linux notes\nEverything is a file.\nUse Tab to complete names.\nPipes connect small tools.\nPractice every day.\n'), 'todo.txt': f('[x] Install Linux\n[ ] Learn the file system\n[ ] Learn pipes\n[ ] Write a shell script\n'), 'report.txt': f('Quarterly report\nRevenue grew in the north and south regions.\nCosts stayed flat.\nThe east region needs attention.\n', { mt: old(40) }) }),
        Downloads: d({ 'photo.jpg': f('\x89JFIF', { sz: 2483019 }), 'movie.mp4': f('\x00\x00ftypmp42', { sz: 734003200, mt: old(90) }), 'setup.log': f('step 1 ok\nstep 2 ok\nstep 3 failed\n', { mt: old(12) }) }),
        data: d({
          'fruits.txt': f('banana\napple\ncherry\napple\nmango\nbanana\napple\ngrape\n'), 'numbers.txt': f('42\n7\n100\n15\n3\n88\n'),
          'employees.csv': f('name,department,city,salary\nAsha,Engineering,Pune,85000\nBen,Sales,London,52000\nChen,Engineering,Singapore,91000\nDiego,Support,Madrid,41000\nElla,Sales,Berlin,56000\nFarah,Engineering,Dubai,78000\nGita,Support,Mumbai,39000\nHugo,Finance,Paris,67000\n'),
          'sales.csv': f('date,region,amount\n2026-01-05,north,1200\n2026-01-09,south,850\n2026-01-15,north,430\n2026-02-02,east,990\n2026-02-11,south,1310\n2026-02-20,east,275\n2026-03-03,north,1640\n') }),
        projects: d({ website: d({ 'index.html': f('<!DOCTYPE html>\n<html>\n<head><title>My site</title></head>\n<body>\n<h1>Hello</h1>\n<!-- TODO: add a menu -->\n</body>\n</html>\n'), 'style.css': f('body { color: black; }\nh1 { color: green; }\n/* TODO: dark mode */\n') }), scripts: d({ 'hello.sh': f('#!/bin/bash\n# Greets whoever is named on the command line\nname=${1:-world}\necho "Hello, $name!"\n'), 'count.sh': f('#!/bin/bash\nfor i in 1 2 3; do\n  echo "Count $i"\ndone\n', { m: 0o755 }) }) }),
      }, { m: 0o750 }),
      maya: D({ 'private.txt': Fi('Maya\'s notes\n', { u: 'maya', g: 'maya', m: 0o600 }) }, { u: 'maya', g: 'maya' }),
    }),
    mnt: D({ data: D() }), opt: D(), proc: D({ cpuinfo: Fi('processor\t: 0\nmodel name\t: Simulated CPU @ 2.40GHz\ncpu cores\t: 2\n\nprocessor\t: 1\nmodel name\t: Simulated CPU @ 2.40GHz\ncpu cores\t: 2\n', { m: 0o444 }), meminfo: Fi('MemTotal:        4028416 kB\nMemFree:         1536200 kB\nMemAvailable:    2752512 kB\n', { m: 0o444 }), version: Fi('Linux version 6.8.0-lab (simulated)\n', { m: 0o444 }) }),
    root: D({ 'admin-notes.txt': Fi('Only root can read this directory.\n') }, { m: 0o700 }), srv: D(), tmp: D({}, { m: 0o1777 }),
    usr: D({ bin: D(), local: D({ bin: D() }), share: D({ dict: D({ words: Fi('apple\nbinary\ncommand\ndirectory\nexecute\nfile\ngroup\nhost\ninode\njob\nkernel\nlink\nmount\nnetwork\noctal\nprocess\nquota\nroot\nshell\nterminal\nuser\nvariable\nwildcard\nxargs\nyank\nzip\n') }) }) }),
    var: D({ log: D({
      syslog: Fi('Dec 26 08:00:01 linuxlab systemd[1]: Started Daily apt download activities.\nDec 26 08:02:14 linuxlab kernel: usb 1-1: new high-speed USB device\nDec 26 08:05:33 linuxlab cron[612]: (root) CMD (run-parts /etc/cron.hourly)\nDec 26 08:11:09 linuxlab backup[2210]: ERROR: disk /dev/sdb1 not mounted\nDec 26 08:15:40 linuxlab systemd[1]: Starting nginx...\nDec 26 08:15:41 linuxlab nginx[901]: WARNING: conflicting server name\nDec 26 08:20:02 linuxlab backup[2215]: ERROR: backup failed, retry in 10 minutes\nDec 26 08:30:02 linuxlab backup[2219]: backup completed\n'),
      'auth.log': Fi('Dec 26 07:58:11 linuxlab sshd[880]: Accepted password for learner from 192.0.2.10 port 50122\nDec 26 08:01:45 linuxlab sshd[912]: Failed password for root from 203.0.113.66 port 40211\nDec 26 08:01:49 linuxlab sshd[912]: Failed password for root from 203.0.113.66 port 40211\nDec 26 08:01:55 linuxlab sshd[915]: Failed password for admin from 203.0.113.66 port 40215\nDec 26 08:09:30 linuxlab sudo: learner : COMMAND=/usr/bin/apt update\nDec 26 08:14:02 linuxlab sshd[950]: Failed password for maya from 198.51.100.5 port 51000\n', { m: 0o640, g: 'adm' }),
      nginx: D({ 'access.log': Fi(accessLog()) }),
    }), www: D({ html: D({ 'index.html': Fi('<h1>Welcome to nginx on linuxlab</h1>\n') }) }), backups: D() }),
  });
}

const PKG = { cowsay: ['3.03', 'configurable talking cow'], fortune: ['1.99', 'print a random saying'], neofetch: ['7.1.0', 'show system information with a logo'], sl: ['5.02', 'corrects you when you mistype ls'], htop: ['3.3.0', 'interactive process viewer'], tree: ['2.1.1', 'show directories as a tree'], nginx: ['1.24.0', 'small, powerful web server'], curl: ['8.5.0', 'transfer data with URLs'], git: ['2.43.0', 'fast distributed version control'], vim: ['9.1', 'Vi IMproved text editor'], openssh: ['9.6', 'secure shell client and server'] };
const SITES = { 'example.com': '<!doctype html>\n<title>Example Domain</title>\n<h1>Example Domain</h1>\n<p>A simulated page for practice.</p>\n', 'example.org': '<h1>Example Org</h1>\n', 'api.example.com': '{"status":"ok","version":"1.4.2","items":3}\n', 'files.example.com': 'name,score\nana,91\nraj,88\n' };
const IPS = { 'example.com': '192.0.2.80', 'example.org': '192.0.2.81', 'api.example.com': '192.0.2.82', 'files.example.com': '192.0.2.83', localhost: '127.0.0.1', linuxlab: '127.0.1.1' };
const BUILTIN = 'cd echo export unset alias unalias history exit logout source . type read true false test [ help jobs fg bg pwd printf umask set shift let break continue return wait eval exec local ulimit : command'.split(' ');

/* ---------- the shell ---------- */
class Shell {
  constructor(saved, lib = {}) {
    this.lib = lib; this.cols = 80; this.depth = 0; this.loops = 0; this.funcs = {}; this.args = ['bash']; this.lastBg = '';
    if (saved && saved.root) { Object.assign(this, saved); if (LinuxLab.onLoad) LinuxLab.onLoad(this); } else this.fresh();
    this.exported = new Set(this.exported); this.installed = new Set(this.installed); this.boot = this.boot || now();
  }
  fresh() {
    this.root = buildFs(); const bin = this.root.c.usr.c.bin.c;
    for (const n of Object.keys(CMD)) if (!BUILTIN.includes(n) || ['echo', 'test', '[', 'true', 'false', 'printf', 'pwd'].includes(n)) if (!PKG[n] || ['curl', 'git', 'vim', 'tree'].includes(n)) bin[n] = Fi('\x7fELF', { m: n === 'sudo' || n === 'su' || n === 'passwd' ? 0o4755 : 0o755, sz: 20000 + n.length * 7411 });
    this.user = 'learner'; this.cwd = '/home/learner'; this.stack = []; this.code = 0; this.hist = []; this.mask = 0o022; this.funcs = {};
    this.vars = { HOME: '/home/learner', USER: 'learner', SHELL: '/bin/bash', PATH: '/usr/local/bin:/usr/bin:/bin', LANG: 'en_US.UTF-8', TERM: 'xterm-256color', EDITOR: 'nano', PWD: '/home/learner', OLDPWD: '/home/learner' };
    this.exported = new Set(Object.keys(this.vars)); this.aliases = { ll: 'ls -alF', la: 'ls -A' }; this.installed = new Set(['nginx', 'tree', 'curl', 'git', 'vim', 'openssh']); this.updated = false;
    this.svc = { nginx: { on: false, en: false, d: 'A high performance web server' }, ssh: { on: true, en: true, d: 'OpenBSD Secure Shell server' }, cron: { on: true, en: true, d: 'Regular background program processing daemon' } };
    this.cron = {}; this.mounts = [['/dev/sda1', '/', 'ext4']]; this.jobs = []; this.nextPid = 2301; this.boot = now();
    this.procs = [[1, 'root', 0.0, 0.3, '/sbin/init'], [412, 'root', 0.0, 0.2, '/usr/lib/systemd/systemd-journald'], [612, 'root', 0.0, 0.1, '/usr/sbin/cron -f'], [880, 'root', 0.0, 0.2, 'sshd: /usr/sbin/sshd -D'], [1502, 'learner', 0.1, 0.4, '-bash'], [1788, 'maya', 12.4, 6.1, 'python3 train.py']].map(([pid, u, cpu, mem, cmd]) => ({ pid, u, cpu, mem, cmd, ni: 0 })); this.host = ''; if (LinuxLab.onFresh) LinuxLab.onFresh(this);
  }
  save() { const o = {}; for (const k of ['root', 'user', 'cwd', 'stack', 'hist', 'mask', 'vars', 'aliases', 'updated', 'svc', 'cron', 'mounts', 'jobs', 'nextPid', 'procs', 'boot', 'host', ...LinuxLab.extra]) o[k] = this[k]; o.hist = this.hist.slice(-200); o.exported = [...this.exported]; o.installed = [...this.installed]; return o; }
  get home() { return this.homeOf(this.user) || '/'; }
  homeOf(u) { const l = this.pw().find(x => x[0] === u); return l && l[5]; }
  pw() { return this.db('passwd'); } gr() { return this.db('group'); }
  db(n) { const e = this.root.c.etc, f = e && e.c[n]; return f ? lines(f.c).map(l => l.split(':')) : []; }
  groups(u) { const g = this.gr(), p = this.pw().find(x => x[0] === u); const own = p && g.find(x => x[2] === p[3]); return [...new Set([own ? own[0] : u, ...g.filter(x => (x[3] || '').split(',').includes(u)).map(x => x[0])])]; }
  uid(u) { const p = this.pw().find(x => x[0] === u); return p ? p[2] : u; }
  gid(g) { const p = this.gr().find(x => x[0] === g); return p ? p[2] : g; }
  prompt() { const c = this.cwd, h = this.home; return { who: `${this.user}@${this.host || 'linuxlab'}`, dir: c === h ? '~' : c.startsWith(h + '/') && h !== '/' ? '~' + c.slice(h.length) : c, end: this.user === 'root' ? '#' : '$' }; }

  /* files */
  abs(p) { if (p[0] !== '/') p = this.cwd + '/' + p; const o = []; for (const s of p.split('/')) { if (!s || s === '.') continue; if (s === '..') o.pop(); else o.push(s); } return '/' + o.join('/'); }
  can(n, w) { if (this.user === 'root') return w !== 'x' || n.t === 'd' || !!(n.m & 0o111); const b = { r: 4, w: 2, x: 1 }[w]; const s = n.u === this.user ? 6 : this.groups(this.user).includes(n.g) ? 3 : 0; return !!(n.m >> s & b); }
  get(p, follow = true, hops = 0) {        // node at path, or null
    if (hops > 8) throw new E('Too many levels of symbolic links'); const seg = this.abs(p).split('/').filter(Boolean); let n = this.root, at = '';
    for (let i = 0; i < seg.length; i++) {
      if (n.t !== 'd') return null; if (!this.can(n, 'x')) throw new E(DENY);
      const c = Object.hasOwn(n.c, seg[i]) ? n.c[seg[i]] : null; if (!c) return null;
      if (c.t === 'l' && (follow || i < seg.length - 1)) return this.get((c.c[0] === '/' ? c.c : (at || '/') + '/' + c.c) + '/' + seg.slice(i + 1).join('/'), follow, hops + 1);
      n = c; at += '/' + seg[i];
    }
    return n;
  }
  must(p, follow) { let n; try { n = this.get(p, follow); } catch (e) { throw new E(`${p}: ${e.message}`); } if (!n) throw new E(`${p}: ${NOENT}`); return n; }
  up(p) { const a = this.abs(p), i = a.lastIndexOf('/'); return { dir: a.slice(0, i) || '/', name: a.slice(i + 1) }; }
  read(p) { const n = this.must(p); if (n.t === 'd') throw new E(`${p}: Is a directory`); if (!this.can(n, 'r')) throw new E(`${p}: ${DENY}`); return n.c; }
  put(p, node) { const { dir, name } = this.up(p); const d = this.get(dir); if (!d) throw new E(`${p}: ${NOENT}`); if (d.t !== 'd') throw new E(`${p}: Not a directory`); if (!this.can(d, 'w')) throw new E(`${p}: ${DENY}`); d.c[name] = node; d.mt = now(); return node; }
  write(p, s, app) {
    let n; try { n = this.get(p); } catch (e) { throw new E(`${p}: ${e.message}`); }
    if (!n) { if (p.endsWith('/')) throw new E(`${p}: Is a directory`); return this.put(p, Fi(s, { u: this.user, g: this.groups(this.user)[0], m: 0o666 & ~this.mask })); }
    if (n.t === 'd') throw new E(`${p}: Is a directory`); if (!this.can(n, 'w')) throw new E(`${p}: ${DENY}`); if (n.t === 'c') return n;
    n.c = app ? n.c + s : s; if (n.c.length > 2e6) throw new E(`${p}: No space left on device (playground limit)`); delete n.sz; n.mt = now(); return n;
  }
  drop(p) { const { dir, name } = this.up(p), d = this.get(dir), n = d && d.c[name]; if (!n) throw new E(NOENT); if (!this.can(d, 'w') || (d.m & 0o1000 && this.user !== 'root' && n.u !== this.user && d.u !== this.user)) throw new E(DENY); delete d.c[name]; d.mt = now(); return n; }
  size(n) { return n.sz ?? (n.t === 'd' ? 4096 : /[^\x00-\x7f]/.test(n.c) ? bytes(n.c).length : n.c.length); }
  mode(n) { const t = { d: 'd', l: 'l', c: 'c', f: '-' }[n.t]; let s = ''; for (let i = 8; i >= 0; i--) s += n.m >> i & 1 ? 'xwr'[i % 3] : '-'; s = s.split(''); if (n.m & 0o4000) s[2] = s[2] === 'x' ? 's' : 'S'; if (n.m & 0o2000) s[5] = s[5] === 'x' ? 's' : 'S'; if (n.m & 0o1000) s[8] = s[8] === 'x' ? 't' : 'T'; return t + s.join(''); }
  walk(p, f, n = this.must(p, false), dep = 0) { this.tick(); f(p, n, dep); if (n.t === 'd') { if (!this.can(n, 'r')) return f(p, null, dep); for (const k of Object.keys(n.c).sort()) this.walk((p === '/' ? '' : p.replace(/\/$/, '')) + '/' + k, f, n.c[k], dep + 1); } }
  copy(n) { return n.t === 'd' ? { ...n, ...(n.repo ? { repo: JSON.parse(JSON.stringify(n.repo)) } : {}), c: Object.fromEntries(Object.entries(n.c).map(([k, v]) => [k, this.copy(v)])) } : { ...n }; }
  tick() { if (++this.loops > 40000) throw new Sig('limit'); }

  /* expansion */
  svar(n) { const a = this.args; if (n === '?') return String(this.code); if (n === '#') return String(a.length - 1); if (n === '@' || n === '*') return a.slice(1).join(' '); if (n === '$') return '1502'; if (n === '!') return String(this.lastBg); if (/^\d+$/.test(n)) return a[+n]; if (n === 'RANDOM') return String(Math.random() * 32768 | 0); if (n === 'PWD') return this.cwd; return this.vars[n]; }
  arith(s) {
    s = s.replace(/\$\{?(\w+)\}?/g, (m, n) => this.svar(n) || '0'); const num = n => parseInt(this.svar(n)) || 0;
    const m = /^\s*(?:(\+\+|--)(\w+)|([A-Za-z_]\w*)\s*(\+\+|--|[-+*\/%]?=(?!=))(.*))\s*$/s.exec(s);
    if (m) { if (m[1]) { const v = num(m[2]) + (m[1] === '++' ? 1 : -1); this.vars[m[2]] = String(v); return v; } const o = num(m[3]); if (m[4] === '++' || m[4] === '--') { this.vars[m[3]] = String(o + (m[4] === '++' ? 1 : -1)); return o; } const r = this.arith(m[5]), v = m[4] === '=' ? r : calc(`${o} ${m[4][0]} (${r})`, num, true); this.vars[m[3]] = String(v); return v; }
    return calc(s, num, true);
  }
  sub(src) { let o = ''; const keep = [this.vars, this.cwd, this.args]; this.vars = { ...this.vars }; try { this.run(parse(src), { in: { d: '' }, out: s => o += s, err: this.err0 || (() => {}) }); } catch (e) { if (!(e instanceof Sig && e.k === 'exit')) throw e; this.code = e.n || 0; } finally { [this.vars, this.cwd, this.args] = keep; } return o.replace(/\n+$/, ''); }
  dollar(s, dq) {                 // returns [{s, x}] where x marks expanded text
    const o = []; let lit = ''; const flush = () => { if (lit) { o.push({ s: lit }); lit = ''; } }, ex = v => { flush(); o.push({ s: v ?? '', x: 1 }); };
    for (let i = 0; i < s.length; i++) {
      const c = s[i];
      if (c === '\\' && dq && '$"\\`\n'.includes(s[i + 1])) { if (s[++i] !== '\n') lit += s[i]; continue; }
      if (c === '`') { const j = s.indexOf('`', i + 1); if (j > 0) { ex(this.sub(s.slice(i + 1, j))); i = j; continue; } }
      if (c !== '$') { lit += c; continue; }
      if (s[i + 1] === '(') { const j = closeParen(s, i + 1); const b = s.slice(i + 2, j); if (b[0] === '(' && b.endsWith(')')) ex(String(this.arith(b.slice(1, -1)))); else ex(this.sub(b)); i = j; continue; }
      if (s[i + 1] === '{') { const j = s.indexOf('}', i); if (j < 0) throw new E('bad substitution'); ex(this.param(s.slice(i + 2, j))); i = j; continue; }
      const m = /^(?:[A-Za-z_]\w*|[0-9?#@*$!])/.exec(s.slice(i + 1)); if (!m) { lit += c; continue; } ex(this.svar(m[0])); i += m[0].length;
    }
    flush(); return o;
  }
  text(s) { return this.dollar(s, true).map(x => x.s).join(''); }
  param(b) {
    let m; if (m = /^#(\w+)$/.exec(b)) return String((this.svar(m[1]) || '').length);
    m = /^(\w+|[@*#?])(.*)$/s.exec(b); if (!m) throw new E(`\${${b}}: bad substitution`); const v = this.svar(m[1]), r = m[2]; if (!r) return v;
    if (m = /^:?([-=+?])(.*)$/s.exec(r)) { const has = r[0] === ':' ? !!v : v !== undefined; if (m[1] === '+') return has ? this.text(m[2]) : ''; if (has) return v; if (m[1] === '?') throw new E(`${b.match(/^\w+/)[0]}: ${m[2] || 'parameter null or not set'}`); const d = this.text(m[2]); if (m[1] === '=') this.vars[b.match(/^\w+/)[0]] = d; return d; }
    const s = v || ''; if (m = /^:(-?\d+|\s-\d+)(?::(\d+))?$/.exec(r)) { const a = +m[1] < 0 ? s.length + +m[1] : +m[1]; return s.slice(a, m[2] ? a + +m[2] : undefined); }
    if (m = /^(##?|%%?)(.*)$/s.exec(r)) { const p = this.text(m[2]), g = globRe(p), lazy = g.replace(/\.\*/g, '.*?'); if (m[1] === '#') return s.replace(new RegExp('^(?:' + lazy + ')', 's'), ''); if (m[1] === '##') return s.replace(new RegExp('^(?:' + g + ')', 's'), ''); const re = new RegExp('^(?:' + g + ')$', 's'); if (m[1] === '%') { for (let i = s.length; i >= 0; i--) if (re.test(s.slice(i))) return s.slice(0, i); } else for (let i = 0; i <= s.length; i++) if (re.test(s.slice(i))) return s.slice(0, i); return s; }
    if (m = /^(\/\/?)([^\/]*)\/?(.*)$/s.exec(r)) return s.replace(new RegExp(globRe(m[2]), m[1] === '//' ? 'g' : ''), () => m[3]);
    if (r === '^^') return s.toUpperCase(); if (r === ',,') return s.toLowerCase(); if (r === '^') return s.slice(0, 1).toUpperCase() + s.slice(1); throw new E(`\${${b}}: bad substitution`);
  }
  braces(w) {
    for (let k = 0; k < w.p.length; k++) {
      const pt = w.p[k]; if (pt.q !== '') continue; const m = /(^|[^$])\{([^{}\s]*,[^{}\s]*|-?\d+\.\.-?\d+(?:\.\.\d+)?|[a-zA-Z]\.\.[a-zA-Z])\}/.exec(pt.s); if (!m) continue;
      let L; const r = /^(.+?)\.\.(.+?)(?:\.\.(\d+))?$/.exec(m[2]);
      if (m[2].includes(',')) L = m[2].split(','); else { L = []; const ch = isNaN(r[1]); let a = ch ? r[1].charCodeAt() : +r[1], b = ch ? r[2].charCodeAt() : +r[2]; const st = (+r[3] || 1) * (a <= b ? 1 : -1), w0 = /^0\d/.test(r[1]) ? r[1].length : 0; for (; st > 0 ? a <= b : a >= b; a += st) { this.tick(); L.push(ch ? String.fromCharCode(a) : String(a).padStart(w0, '0')); } }
      const i = m.index + m[1].length, e = m.index + m[0].length;
      return L.flatMap(x => this.braces({ t: 'w', p: [...w.p.slice(0, k), { q: '', s: pt.s.slice(0, i) + x + pt.s.slice(e) }, ...w.p.slice(k + 1)] }));
    }
    return [w];
  }
  expand(word, split = true) {
    if (word.one && split) return this.expand(word, false);
    return (split ? this.braces(word) : [word]).flatMap(w => {
      const fs = []; let cur = null; const add = (s, q) => { cur = cur || { s: '', p: '', g: false }; cur.s += s; cur.p += q ? s.replace(/[*?\[\]\\]/g, '\\$&') : s; if (!q && /[*?]|\[.+\]/.test(s)) cur.g = true; }, end = () => { if (cur) { fs.push(cur); cur = null; } };
      w.p.forEach((pt, i) => {
        if (pt.q === "'") return add(pt.s, 1);
        if (pt.q === '"') { if (pt.s === '$@' && split) { this.args.slice(1).forEach((a, k) => { if (k) end(); add(a, 1); }); return; } return add(this.text(pt.s), 1); }
        let s = pt.s; if (i === 0 && s[0] === '~') { const m = /^~([\w-]*)(?=\/|$)/.exec(s); if (m) { const h = m[1] ? this.homeOf(m[1]) : this.vars.HOME; if (h) { add(h, 1); s = s.slice(m[0].length); } } }
        for (const x of this.dollar(s, false)) { if (!x.x || !split) { add(x.s, 0); continue; } const b = x.s.split(/[ \t\n]+/); b.forEach((y, k) => { if (k) end(); if (y !== '') add(y, 0); }); }
      });
      end(); if (!split) return [fs.map(f => f.s).join('')];
      return fs.flatMap(f => { if (!f.g) return [f.s]; const r = this.glob(f.p); return r.length ? r : [f.s]; });
    });
  }
  word(w) { return this.expand(w, false)[0]; }
  glob(p) {
    const abs = p[0] === '/', seg = p.split('/').filter(Boolean); let L = [abs ? '/' : ''];
    seg.forEach((s, i) => {
      const magic = /(^|[^\\])[*?\[]/.test(s), plain = s.replace(/\\(.)/g, '$1');
      L = L.flatMap(b => { this.tick(); let d; try { d = this.get(b || '.'); } catch { return []; } if (!d || d.t !== 'd') return []; if (!magic) { const q = b + plain; return plain === '.' || plain === '..' || d.c[plain] ? [i < seg.length - 1 ? q + '/' : q] : []; } if (!this.can(d, 'r')) return []; return Object.keys(d.c).filter(k => (k[0] !== '.' || s[0] === '.') && glob(s, k)).sort().map(k => b + k + (i < seg.length - 1 ? '/' : '')); });
    });
    return p.endsWith('/') ? L.filter(x => this.get(x)?.t === 'd').map(x => x + '/') : L;
  }

  /* running */
  redirect(rs, io) {
    const o = { ...io }, fl = [];
    for (const r of rs || []) {
      if (r.v === '<<') { o.in = { d: r.raw ? r.body : this.text(r.body) }; continue; } if (r.v === '<<<') { o.in = { d: this.word(r.w) + '\n' }; continue; }
      if (r.v === '2>&1') { o.err = o.out; continue; } if (/^1?>&2$/.test(r.v)) { o.out = o.err; o.tty = false; continue; } if (/>&/.test(r.v)) continue;
      const f = this.word(r.w); if (r.v === '<') { o.in = { d: this.read(f) }; continue; }
      const app = r.v.endsWith('>>'), node = this.write(f, '', app), b = { s: '' }; fl.push([f, node, b]); const w = s => { b.s += s; if (node.t !== 'c') { node.c += s; delete node.sz; if (node.c.length > 2e6) throw new Sig('limit'); } };
      if (r.v[0] === '&') { o.out = o.err = w; o.tty = false; } else if (r.v[0] === '2') o.err = w; else { o.out = w; o.tty = false; }
    }
    return o;
  }
  run(n, io) {
    this.tick();
    switch (n.k) {
      case 'seq': for (const it of n.items) { if (it.bg) this.bg(it.n, io); else this.run(it.n, io); } return this.code;
      case 'and': this.cond = (this.cond || 0) + 1; this.run(n.l, io); this.cond--; if ((n.op === '&&') === (this.code === 0)) this.run(n.r, io); return this.code;
      case 'pipe': { let inp = io.in; n.cmds.forEach((c, i) => { const last = i === n.cmds.length - 1; let b = ''; const keep = [this.vars, this.cwd]; if (!last) this.vars = { ...this.vars }; try { this.run(c, { ...io, in: inp, out: last ? io.out : s => { b += s; if (b.length > 2e6) throw new Sig('limit'); }, tty: last && io.tty }); } finally { if (!last) [this.vars, this.cwd] = keep; } inp = { d: b }; }); if (n.neg) this.code = +!this.code; return this.code; }
    }
    if (n.k === 'fn') { this.funcs[n.name] = n.b; return this.code = 0; }
    let o; try { o = this.redirect(n.r, io); } catch (e) { if (!(e instanceof E)) throw e; io.err('bash: ' + e.message + '\n'); return this.code = 1; }
    const loop = f => { try { f(); } catch (e) { if (e instanceof Sig && e.k === 'break') return true; if (!(e instanceof Sig && e.k === 'continue')) throw e; } return false; };
    switch (n.k) {
      case 'cmd': return this.simple(n, o);
      case 'arith': return this.code = +!this.arith(n.s);
      case 'if': for (const [c, b] of n.cs) { this.run(c, o); if (this.code === 0) { this.code = 0; return this.run(b, o); } } this.code = 0; if (n.els) this.run(n.els, o); return this.code;
      case 'while': { let c = 0; for (;;) { this.run(n.c, o); if ((this.code === 0) === n.until) break; if (loop(() => this.run(n.b, o))) break; c = this.code; } return this.code = c; }
      case 'for': for (const v of n.ws ? n.ws.flatMap(w => this.expand(w)) : this.args.slice(1)) { this.vars[n.v] = v; if (loop(() => this.run(n.b, o))) break; } return this.code;
      case 'cfor': for (this.arith(n.s[0]); !n.s[1].trim() || this.arith(n.s[1]); this.arith(n.s[2])) if (loop(() => this.run(n.b, o))) break; return this.code;
      case 'case': { const v = this.word(n.word); for (const [ps, b] of n.cs) if (ps.some(p => glob(this.word(p), v))) { this.code = 0; return this.run(b, o); } return this.code = 0; }
      case 'group': { if (!n.sub) return this.run(n.b, o); const k = [this.vars, this.cwd]; this.vars = { ...this.vars }; try { this.run(n.b, o); } catch (e) { if (!(e instanceof Sig && e.k === 'exit')) throw e; this.code = e.n; } finally { [this.vars, this.cwd] = k; } return this.code; }
    }
  }
  simple(n, io) {
    if (!n.ws.length) { this.code = 0; for (const [k, w] of n.as) this.vars[k] = this.word(w); return this.code; }
    let ws = n.ws, a0 = ws[0].p.length === 1 && ws[0].p[0].q === '' && ws[0].p[0].s;
    if (a0 && Object.hasOwn(this.aliases, a0) && this.aliasing !== a0) { const t = lex(this.aliases[a0]); if (t.every(x => x.t === 'w')) ws = [...t, ...ws.slice(1)]; else { this.aliasing = a0; const args = ws.slice(1); const tree = parse(this.aliases[a0]); const last = tree.items[tree.items.length - 1].n; const c = last.k === 'pipe' ? last.cmds[last.cmds.length - 1] : last; if (c.ws) c.ws.push(...args); try { return this.run(tree, io); } finally { this.aliasing = null; } } }
    const argv = ws.flatMap(w => this.expand(w)); if (!argv.length) return this.code = 0;
    if (!n.as.length) return this.call(argv, io); const keep = { ...this.vars }; for (const [k, w] of n.as) { this.vars[k] = this.word(w); } try { return this.call(argv, io); } finally { this.vars = keep; }
  }
  call(argv, io) {
    this.tick(); if (++this.depth > 60) { this.depth = 0; throw new Sig('limit'); }
    const [name, ...args] = argv, keepErr = this.err0; this.err0 = io.err;
    try {
      if (Object.hasOwn(this.funcs, name)) { const k = this.args; this.args = [k[0], ...args]; try { this.run(this.funcs[name], io); } catch (e) { if (!(e instanceof Sig && e.k === 'return')) throw e; this.code = e.n; } finally { this.args = k; } return this.code; }
      if (name.includes('/')) { const b = name.split('/').pop(); if (/^(\/usr)?\/bin\//.test(name) && CMD[b] && this.get(name)) return this.call([b, ...args], io); let f; try { f = this.must(name); } catch (e) { io.err(`bash: ${e.message}\n`); return this.code = 127; } if (f.t === 'd') { io.err(`bash: ${name}: Is a directory\n`); return this.code = 126; } if (!this.can(f, 'x')) { io.err(`bash: ${name}: ${DENY}\n`); return this.code = 126; } return this.script(name, args, io); }
      const fn = Object.hasOwn(CMD, name) && CMD[name], L = this.lib[name];
      if (fn && PKG[name] && !this.installed.has(name)) { io.err(`Command '${name}' not found, but can be installed with:\nsudo apt install ${name}\n`); return this.code = 127; }
      if (!fn) {
        for (const d of (this.vars.PATH || '').split(':')) { const p = d + '/' + name, f = !/^(\/usr)?\/bin$/.test(d) && this.get(p); if (f && f.t === 'f' && this.can(f, 'x')) return this.script(p, args, io); }
        if (L) { io.err(`${name}: this is a real command, but the playground can't run it. Read about it with: man ${name}\n`); return this.code = 127; }
        const near = Object.keys(CMD).map(c => [lev(c, name), c]).sort((a, b) => a[0] - b[0])[0]; const same = Object.keys(CMD).find(c => c !== name && [...c].sort().join('') === [...name].sort().join('')); if (same) { near[0] = 0; near[1] = same; } io.err(`${name}: command not found\n` + (near[0] <= (name.length > 4 ? 2 : 1) ? `Did you mean: ${near[1]}?\n` : '')); return this.code = 127;
      }
      if (args.length === 1 && args[0] === '--help' && L && name !== 'echo') { io.out(helpText(L)); return this.code = 0; }
      try { this.code = fn.call(this, args, io, name) ?? 0; } catch (e) { if (!(e instanceof E)) throw e; io.err(`${name}: ${e.message}\n`); this.code = e.code; }
      return this.code;
    } finally { this.depth = Math.max(0, this.depth - 1); this.err0 = keepErr; }
  }
  script(p, args, io) {
    const s = this.read(p); if (s.startsWith('\x7f') || /[\x00-\x08]/.test(s)) { io.err(`bash: ${p}: cannot execute binary file: Exec format error\n`); return this.code = 126; }
    const sb = /^#!\s*(\S+)(?:\s+(\S+))?/.exec(s); if (sb && !/(ba|da|z)?sh$/.test(sb[1].endsWith('env') ? sb[2] || '' : sb[1])) { io.err(`${p}: the playground only runs shell scripts, not ${sb[1]}\n`); return this.code = 126; }
    const k = [this.vars, this.cwd, this.args, this.funcs]; this.vars = Object.fromEntries(Object.entries(this.vars).filter(([v]) => this.exported.has(v))); this.args = [p, ...args]; this.funcs = {};
    try { this.code = 0; this.run(parse(s), { ...io }); } catch (e) { if (e instanceof Sig && e.k === 'exit') this.code = e.n; else if (e instanceof More) { io.err(`${p}: syntax error: unexpected end of file\n`); this.code = 2; } else if (e instanceof E) { io.err(`${p}: ${e.message}\n`); this.code = e.code; } else throw e; } finally { [this.vars, this.cwd, this.args, this.funcs] = k; } return this.code;
  }
  bg(n, io) {
    const label = n.k === 'cmd' ? n.ws.map(w => this.word(w)).join(' ') : 'job', pid = this.nextPid++, id = this.jobs.length ? Math.max(...this.jobs.map(j => j.id)) + 1 : 1; this.lastBg = pid; if (io.tty) io.out(`[${id}] ${pid}\n`);
    const cmd = label.replace(/^nohup /, ''); if (/^(sleep|yes|top|ping|watch|tail -f)\b/.test(cmd)) { this.jobs.push({ id, pid, cmd: label, st: 'Running' }); this.procs.push({ pid, u: this.user, cpu: cmd.startsWith('yes') ? 98.7 : 0, mem: 0.1, cmd, ni: 0 }); } else { this.run(n, io); if (io.tty) io.out(`[${id}]+  Done                    ${label}\n`); } this.code = 0;
  }
  /* run what the person typed; returns {chunks, out, code, more, clear, edit} */
  exec(src, quiet) {
    const r = { chunks: [], out: '', err: '', code: 0 }; this.ev = r; this.loops = 0; this.depth = 0;
    const w = e => s => { s = String(s); if (r.out.length + r.err.length > 3e5) throw new Sig('limit'); r[e ? 'err' : 'out'] += s; const l = r.chunks[r.chunks.length - 1]; if (l && l.e === e) l.s += s; else r.chunks.push({ s, e }); };
    const io = { in: { d: '', tty: true }, out: w(false), err: w(true), tty: !quiet };
    try {
      if (!quiet) { const m = /^!(!|-?\d+|\w+)$/.exec(src.trim()); if (m || src.includes('!!')) { const last = this.hist[this.hist.length - 1]; const h = !m || m[1] === '!' ? last && src.replace('!!', () => last) : /^-?\d+$/.test(m[1]) ? this.hist[+m[1] > 0 ? +m[1] - 1 : this.hist.length + +m[1]] : [...this.hist].reverse().find(x => x.startsWith(m[1])); if (!h) { io.err(`bash: ${src.trim()}: event not found\n`); r.code = 1; return r; } src = h; io.out(h + '\n'); } }
      const t = parse(src); if (!quiet && src.trim()) { this.hist.push(/<</.test(src) ? src.trim() : src.trim().replace(/\b(do|then|else)\n|([{|&(])\s*\n/g, '$1$2 ').replace(/\n+/g, '; ')); } r.line = src; this.run(t, io);
    } catch (e) {
      if (e instanceof More) { r.more = true; return r; }
      if (e instanceof E) { io.err('bash: ' + e.message + '\n'); this.code = e.code; if (!quiet) this.hist.push(src.trim()); }
      else if (e instanceof Sig) { if (e.k === 'limit') { r.chunks.push({ s: '\nStopped: this ran too long or printed too much for the playground. On a real machine, press Ctrl+C.\n', e: true }); this.code = 130; } else if (e.k === 'exit') { if (this.stack.length) { const s = this.stack.pop(); if (LinuxLab.onExit) LinuxLab.onExit(this, s); this.user = s.user; this.cwd = s.cwd; this.vars.HOME = this.home; this.vars.USER = this.user; r.chunks.push({ s: 'logout\n', e: false }); } else r.chunks.push({ s: 'This is your only shell, so the playground keeps it open.\n', e: false }); this.code = e.n || 0; } }
      else { r.chunks.push({ s: `The playground hit an internal problem: ${e.message}\n`, e: true }); this.code = 1; }
    }
    if (!this.root.c.home || !this.root.c.usr || !this.root.c.etc) { r.chunks.push({ s: 'You have deleted part of the system itself. A real machine would now be broken. Use Reset lab to rebuild this one.\n', e: true }); }
    r.out = r.out.replace(/\x1b\[[\d;]*m/g, ''); r.code = this.code; return r;
  }
  complete(line) {           // Tab completion: {line, options}
    const m = /(?:^|[\s|;&<>=])((?:\\.|[^\s|;&<>=])*)$/.exec(line), w = m ? m[1] : line, head = line.slice(0, line.length - w.length), first = /(^|[|;&]|\bsudo|\bman)\s*$/.test(head); let L;
    if (first && !w.includes('/')) L = [...new Set([...Object.keys(CMD), ...Object.keys(this.aliases), ...(/man\s*$/.test(head) ? Object.keys(this.lib) : [])])].filter(c => c.startsWith(w) && /^\w/.test(c)).sort().map(c => [c, c + ' ']);
    else { const raw = w.replace(/\\(.)/g, '$1'), k = raw.lastIndexOf('/') + 1, dir = raw.slice(0, k), b = raw.slice(k); let d; try { d = this.get(dir.replace(/^~(?=\/)/, this.home) || '.'); } catch {} if (!d || d.t !== 'd' || !this.can(d, 'r')) return { line, options: [] }; const e = s => s.replace(/[ '"$&()]/g, '\\$&'); L = Object.keys(d.c).filter(n => n.startsWith(b) && (n[0] !== '.' || b[0] === '.')).sort().map(n => { const x = d.c[n].t === 'd' || (d.c[n].t === 'l' && (() => { try { return this.get(dir + n)?.t === 'd'; } catch { return false; } })()); return [n + (x ? '/' : ''), e(dir + n) + (x ? '/' : ' ')]; }); }
    if (!L.length) return { line, options: [] }; if (L.length === 1) return { line: head + L[0][1], options: [] };
    let p = L[0][1].trimEnd(); for (const [, s] of L) while (!s.startsWith(p)) p = p.slice(0, -1); return { line: head + (p.length > w.length ? p : w), options: p.length > w.length ? [] : L.map(x => x[0]) };
  }
}
function lev(a, b) { const d = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { let p = d[0]; d[0] = i; for (let j = 1; j <= b.length; j++) { const t = d[j]; d[j] = Math.min(d[j] + 1, d[j - 1] + 1, p + (a[i - 1] !== b[j - 1])); p = t; } } return d[b.length]; }
const helpText = L => `Usage: ${L.syntax}\n${L.about}.\n` + (L.opts.length ? '\n' + L.opts.map(([o, d]) => `  ${o.padEnd(16)} ${d}\n`).join('') : '');
function manText(L) { const h = s => col(1, s) + '\n', U = L.name.toUpperCase() + '(1)'; return `${U}        User Commands        ${U}\n\n${h('NAME')}       ${L.name} - ${L.about}\n\n${h('SYNOPSIS')}       ${L.syntax}\n\n` + (L.opts.length ? h('OPTIONS') + L.opts.map(([o, d]) => `       ${o.padEnd(16)} ${d}\n`).join('') + '\n' : '') + h('EXAMPLES') + L.ex.map(([c, d]) => `       ${col(32, c)}\n           ${d}\n`).join('') + (L.note ? `\n${h('NOTES')}       ${L.note}\n` : ''); }

/* option parser: spec like "lahn:" plus long names {all:'a'} */
function opt(args, spec, long = {}) {
  const o = {}, _ = []; let i = 0; const flag = {}; for (let k = 0; k < spec.length; k++) if (spec[k] !== ':') flag[spec[k]] = spec[k + 1] === ':';
  const bad = x => { throw new E(`option ${x} isn't recognised by this playground`, 2); };
  for (; i < args.length; i++) {
    const a = args[i]; if (a === '--') { _.push(...args.slice(i + 1)); break; } if (a[0] !== '-' || a === '-') { _.push(a); continue; }
    if (a.startsWith('--')) { const [n, ...v] = a.slice(2).split('='), f = long[n]; if (f === undefined) bad('--' + n); if (flag[f]) o[f] = v.length ? v.join('=') : args[++i]; else o[f] = v.length ? v.join('=') : true; continue; }
    for (let j = 1; j < a.length; j++) { const c = a[j]; if (!(c in flag)) bad('-' + c); if (flag[c]) { o[c] = a.slice(j + 1) || args[++i]; if (o[c] === undefined) throw new E(`option requires an argument -- '${c}'`, 2); break; } o[c] = true; }
  }
  o._ = _; return o;
}
const operand = (a, n = 1) => { if (a.length < n) throw new E(a.length ? `missing destination file operand after '${a[0]}'` : 'missing operand'); };
const stdin = io => { if (io.in.tty) throw new E('this would wait for you to type. In the playground, give it a file name or pipe text into it'); const d = io.in.d; io.in.d = ''; return d; };
/* read each named file (or stdin); reports missing files and carries on */
function each(sh, files, io, name, f) { let c = 0; if (!files.length) files = ['-']; for (const p of files) { let s; try { s = p === '-' ? stdin(io) : sh.read(p); } catch (e) { if (!(e instanceof E)) throw e; io.err(`${name}: ${e.message}\n`); c = 1; continue; } f(s, p, files.length > 1); } return c; }
const slurp = (sh, files, io) => files.length ? files.map(f => f === '-' ? stdin(io) : sh.read(f)).join('') : stdin(io);
const needRoot = (sh, m) => { if (sh.user !== 'root') throw new E(m || `${DENY} (are you root?)`); };
const shortDate = t => { const d = new Date(t); return `${MON[d.getMonth()]} ${String(d.getDate()).padStart(2)} ` + (now() - t > 180 * 864e5 ? ' ' + d.getFullYear() : `${pad2(d.getHours())}:${pad2(d.getMinutes())}`); };
const paint = (n, k) => n.t === 'd' ? col('1;34', k) : n.t === 'l' ? col('1;36', k) : n.t === 'c' ? col('33', k) : n.m & 0o111 ? col('1;32', k) : /\.(tar|gz|tgz|zip|bz2|xz)$/.test(k) ? col('1;31', k) : k;
const table = (rows, right = []) => { const w = []; rows.forEach(r => r.forEach((c, i) => w[i] = Math.max(w[i] || 0, String(c).length))); return rows.map(r => r.map((c, i) => i === r.length - 1 && !right.includes(i) ? c : right.includes(i) ? String(c).padStart(w[i]) : String(c).padEnd(w[i])).join(' ') + '\n').join(''); };
const ARC = '\x1f\x8bTAR', GZ = '\x1f\x8bGZ', ZIP = 'PK\x03\x04';
const CMD = {};

/* files and directories */
CMD.ls = function (a, io) {
  const o = opt(a, 'alAhrRtS1dFi', { all: 'a', 'almost-all': 'A', 'human-readable': 'h', reverse: 'r', recursive: 'R', directory: 'd', color: 'F', inode: 'i' }), ps = o._.length ? o._ : ['.'], files = [], dirs = []; let code = 0;
  for (const p of ps) { try { const n = this.must(p, !(o.l || o.d)); const t = n.t === 'l' && !o.d ? this.get(p) : n; if (t && t.t === 'd' && !o.d) { if (!this.can(t, 'r')) { io.err(`ls: cannot open directory '${p}': ${DENY}\n`); code = 2; continue; } dirs.push([p, t]); } else files.push([p, n]); } catch (e) { if (!(e instanceof E)) throw e; io.err(`ls: cannot access '${e.message.replace(/: ([^:]*)$/, "': $1")}\n`); code = 2; } }
  const srt = L => { L.sort(o.t ? (x, y) => y[1].mt - x[1].mt || (x[0] < y[0] ? -1 : 1) : o.S ? (x, y) => this.size(y[1]) - this.size(x[1]) : (x, y) => x[0].replace(/^\./, '').localeCompare(y[0].replace(/^\./, ''))); return o.r ? L.reverse() : L; };
  const show = L => {
    const mk = o.F ? n => n.t === 'd' ? '/' : n.t === 'l' ? '@' : n.m & 0o111 ? '*' : '' : () => '', ino = k => o.i ? (parseInt(md5(k).slice(0, 5), 16) + 100000) + ' ' : '';
    if (o.l) { const s = L.map(([k, n]) => [this.mode(n), n.t === 'd' ? 2 + Object.values(n.c).filter(x => x.t === 'd').length : 1, n.u, n.g, o.h ? human(this.size(n)) : this.size(n), shortDate(n.mt), ino(k) + (io.tty ? paint(n, k) : k) + (n.t === 'l' ? ' -> ' + n.c : mk(n))]); io.out(table(s, [1, 4])); return; }
    if (!io.tty || o['1']) { io.out(L.map(([k, n]) => ino(k) + (io.tty ? paint(n, k) : k) + mk(n) + '\n').join('')); return; }
    const w = L.map(([k, n]) => (ino(k) + k + mk(n)).length + 2); if (!L.length) return; let rows = 1, cw; for (; ; rows++) { cw = []; for (let i = 0; i < L.length; i++) { const c = i / rows | 0; cw[c] = Math.max(cw[c] || 0, w[i]); } if (cw.reduce((x, y) => x + y, 0) <= this.cols || rows >= L.length) break; }
    for (let r = 0; r < rows; r++) { let s = ''; for (let c = 0; c * rows + r < L.length; c++) { const i = c * rows + r, [k, n] = L[i]; s += ino(k) + paint(n, k) + mk(n) + (i + rows < L.length ? ' '.repeat(cw[c] - w[i] + 2) : ''); } io.out(s + '\n'); }
  };
  if (files.length) show(srt(files)); let first = !files.length;
  const list = (p, d) => { if (p === '//') p = '/'; if (dirs.length > 1 || o.R || files.length) { io.out((first ? '' : '\n') + p + ':\n'); } first = false; const L = Object.entries(d.c).filter(([k]) => o.a || o.A || k[0] !== '.'); srt(L); if (o.a) L.unshift(['.', d], ['..', this.get(this.abs(p + '/..')) || d]); if (o.l) io.out(`total ${L.reduce((s, [, n]) => s + Math.ceil(this.size(n) / 4096) * 4, 0)}\n`); show(L); if (o.R) for (const [k, n] of L) if (n.t === 'd' && k !== '.' && k !== '..') { if (this.can(n, 'r')) list(p.replace(/\/$/, '') + '/' + k, n); else { io.err(`ls: cannot open directory '${p.replace(/\/$/, '')}/${k}': ${DENY}\n`); code = 1; } } };
  srt(dirs).forEach(([p, d]) => list(p, d)); return code;
};
CMD.cd = function (a, io) { if (a.length > 1) throw new E('too many arguments'); let p = a[0] ?? this.vars.HOME; if (p === '-') { p = this.vars.OLDPWD; io.out(p + '\n'); } const n = this.must(p); if (n.t !== 'd') throw new E(`${p}: Not a directory`); if (!this.can(n, 'x')) throw new E(`${p}: ${DENY}`); this.vars.OLDPWD = this.cwd; this.cwd = this.abs(p); };
CMD.pwd = function (a, io) { io.out(this.cwd + '\n'); };
CMD.mkdir = function (a, io) { const o = opt(a, 'pvm:', { parents: 'p', verbose: 'v', mode: 'm' }); operand(o._); let c = 0; for (const p of o._) { try { const mk = q => { const { dir } = this.up(q); if (o.p && !this.get(dir)) mk(dir); const x = this.get(q); if (x) { if (o.p && x.t === 'd') return; throw new E('File exists'); } try { this.put(q, D({}, { u: this.user, g: this.groups(this.user)[0], m: o.m ? parseInt(o.m, 8) : 0o777 & ~this.mask })); } catch (e) { throw new E(e.message.split(': ').pop()); } if (o.v) io.out(`mkdir: created directory '${q}'\n`); }; mk(p); } catch (e) { if (!(e instanceof E)) throw e; io.err(`mkdir: cannot create directory '${p}': ${e.message}\n`); c = 1; } } return c; };
CMD.rmdir = function (a, io) { const o = opt(a, 'pv', { parents: 'p' }); operand(o._); let c = 0; for (const p of o._) { const n = this.get(p); const m = !n ? NOENT : n.t !== 'd' ? 'Not a directory' : Object.keys(n.c).length ? 'Directory not empty' : ''; if (m) { io.err(`rmdir: failed to remove '${p}': ${m}\n`); c = 1; } else this.drop(p); } return c; };
CMD.touch = function (a) { const o = opt(a, 'acmd:t:', { date: 'd', 'no-create': 'c' }); operand(o._); const t = o.d ? parseDate(o.d) : now(); for (const p of o._) { const n = this.get(p); if (n) { if (!this.can(n, 'w')) throw new E(`cannot touch '${p}': ${DENY}`); n.mt = t; } else if (!o.c) { try { this.write(p, '').mt = t; } catch (e) { throw new E(`cannot touch '${p}': ${e.message.split(': ').pop()}`); } } } };
function parseDate(s) { const m = /^(\d+) (day|week|hour|minute)s? ago$/.exec(s); if (m) return now() - m[1] * { day: 864e5, week: 6048e5, hour: 36e5, minute: 6e4 }[m[2]]; if (s === 'now' || s === 'today') return now(); if (s === 'yesterday') return now() - 864e5; if (s === 'tomorrow') return now() + 864e5; const n = /^\+?(\d+) (day|week)s?$/.exec(s); if (n) return now() + n[1] * { day: 864e5, week: 6048e5 }[n[2]]; if (/^@\d+$/.test(s)) return +s.slice(1) * 1000; const t = Date.parse(/^\d{4}-\d\d-\d\d$/.test(s) ? s + 'T00:00' : s); if (isNaN(t)) throw new E(`invalid date '${s}'`); return t; }
function cpmv(mv) {
  return function (a, io, name) {
    const o = opt(a, 'rRafinuvpt:', { recursive: 'r', force: 'f', verbose: 'v', archive: 'a', interactive: 'i', 'no-clobber': 'n', update: 'u' }), fs = o._; const verb = mv ? 'move' : 'copy';
    if (!fs.length) throw new E('missing file operand'); let to = o.t; if (!to) { operand(fs, 2); to = fs.pop(); } let d = this.get(to), c = 0; const isD = d && d.t === 'd'; if (fs.length > 1 && !isD) throw new E(`target '${to}': ${d ? 'Not a directory' : NOENT}`);
    for (const f of fs) {
      try {
        const n = this.must(f, !mv && !o.a && !o.r); if (n.t === 'd' && !mv && !(o.r || o.R || o.a)) { io.err(`cp: -r not specified; omitting directory '${f}'\n`); c = 1; continue; }
        const dst = isD ? to.replace(/\/$/, '') + '/' + this.up(f).name : to, sa = this.abs(f), da = this.abs(dst); if (sa === da) throw new E(`'${f}' and '${dst}' are the same file`); if (n.t === 'd' && (da + '/').startsWith(sa + '/')) throw new E(`cannot ${verb} '${f}' to a subdirectory of itself, '${dst}'`);
        const ex = this.get(dst); if (ex && o.n) continue; if (ex && o.u && ex.mt >= n.mt) continue; if (ex && ex.t === 'd' && n.t !== 'd') throw new E(`cannot overwrite directory '${dst}' with non-directory`);
        if (!mv && !this.can(n, 'r')) throw new E(`cannot open '${f}' for reading: ${DENY}`);
        if (mv) { const { dir } = this.up(f); if (!this.can(this.get(dir), 'w')) throw new E(`cannot move '${f}' to '${dst}': ${DENY}`); this.put(dst, n); this.drop(f); }
        else { const k = this.copy(n); if (!(o.a || o.p)) { const own = x => { x.u = this.user; x.g = this.groups(this.user)[0]; x.mt = now(); if (x.t === 'd') Object.values(x.c).forEach(own); }; own(k); } if (ex && ex.t === 'd' && k.t === 'd') Object.assign(ex.c, k.c); else if (ex) { if (!this.can(ex, 'w')) throw new E(`cannot create regular file '${dst}': ${DENY}`); ex.c = k.c; ex.sz = k.sz; ex.mt = now(); } else this.put(dst, k); }
        if (o.v) io.out(mv ? `renamed '${f}' -> '${dst}'\n` : `'${f}' -> '${dst}'\n`);
      } catch (e) { if (!(e instanceof E)) throw e; io.err(`${name}: ${/cannot|same file/.test(e.message) ? e.message : `cannot stat '${e.message.replace(/: ([^:]*)$/, "': $1")}`}\n`); c = 1; }
    }
    return c;
  };
}
CMD.cp = cpmv(false); CMD.mv = cpmv(true);
CMD.rm = function (a, io) {
  const o = opt(a, 'rRfivd', { recursive: 'r', force: 'f', verbose: 'v', 'no-preserve-root': 'd' }); if (!o._.length && !o.f) throw new E('missing operand'); let c = 0;
  for (const p of o._) { try { if (this.abs(p) === '/') { io.err("rm: it is dangerous to operate recursively on '/'\nrm: use --no-preserve-root to override this failsafe\n"); c = 1; continue; } if (/(^|\/)\.\.?\/?$/.test(p)) { io.err(`rm: refusing to remove '.' or '..' directory: skipping '${p}'\n`); c = 1; continue; } const n = this.get(p, false); if (!n) { if (!o.f) throw new E(NOENT); continue; } if (n.t === 'd' && !(o.r || o.R)) throw new E('Is a directory'); this.drop(p); if (o.v) io.out(`removed '${p}'\n`); } catch (e) { if (!(e instanceof E)) throw e; io.err(`rm: cannot remove '${p}': ${e.message}\n`); c = 1; } }
  if (!this.get(this.cwd)) { this.cwd = this.homeOf(this.user) && this.get(this.home) ? this.home : '/'; } return c;
};
CMD.ln = function (a) { const o = opt(a, 'sfv', { symbolic: 's', force: 'f' }); operand(o._, 2); let [t, l] = o._; const d = this.get(l); if (d && d.t === 'd') l += '/' + this.up(t).name; if (this.get(l, false)) { if (!o.f) throw new E(`failed to create ${o.s ? 'symbolic' : 'hard'} link '${l}': File exists`); this.drop(l); } if (o.s) this.put(l, { t: 'l', m: 0o777, u: this.user, g: this.groups(this.user)[0], mt: now(), c: t }); else { const n = this.must(t); if (n.t === 'd') throw new E(`${t}: hard link not allowed for directory`); this.put(l, n); } };
CMD.stat = function (a, io) { const o = opt(a, 'c:', { format: 'c' }); operand(o._); for (const p of o._) { const n = this.must(p, false), s = this.size(n), m = (n.m & 0o7777).toString(8).padStart(4, '0'), d = new Date(n.mt), t = `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())} ${pad2(d.getHours())}:${pad2(d.getMinutes())}:${pad2(d.getSeconds())}`, ty = { f: s ? 'regular file' : 'regular empty file', d: 'directory', l: 'symbolic link', c: 'character special file' }[n.t]; if (o.c) { io.out(o.c.replace(/%([aAUGsnyF])/g, (x, k) => ({ a: m.replace(/^0/, ''), A: this.mode(n), U: n.u, G: n.g, s, n: p, y: t, F: ty })[k]) + '\n'); continue; } io.out(`  File: ${p}${n.t === 'l' ? ' -> ' + n.c : ''}\n  Size: ${String(s).padEnd(12)} Blocks: ${String(Math.ceil(s / 4096) * 8).padEnd(8)} ${ty}\nAccess: (${m}/${this.mode(n)})  Uid: (${this.uid(n.u)}/${n.u})   Gid: (${this.gid(n.g)}/${n.g})\nModify: ${t}\n`); } };
CMD.file = function (a, io) { const o = opt(a, 'bi'); operand(o._); for (const p of o._) { const n = this.get(p, false); let t; if (!n) t = `cannot open \`${p}' (${NOENT})`; else if (n.t === 'd') t = 'directory'; else if (n.t === 'l') t = 'symbolic link to ' + n.c; else if (n.t === 'c') t = 'character special'; else { const s = n.c; t = !s ? 'empty' : s.startsWith('\x7fELF') ? 'ELF 64-bit LSB executable, x86-64' : s.startsWith('\x89JFIF') ? 'JPEG image data' : s.includes('ftypmp42') ? 'ISO Media, MP4 v2' : s.startsWith(ARC) || s.startsWith(GZ) ? 'gzip compressed data' : s.startsWith('TAR\0') ? 'POSIX tar archive' : s.startsWith(ZIP) ? 'Zip archive data' : /^#!.*sh/.test(s) ? 'Bourne-Again shell script, ASCII text executable' : /^<!doctype html/i.test(s) ? 'HTML document, ASCII text' : p.endsWith('.csv') ? 'CSV text' : /[^\x00-\x7f]/.test(s) ? 'UTF-8 Unicode text' : 'ASCII text'; } io.out(o.b ? t + '\n' : `${p}: ${t}\n`); } };
CMD.tree = function (a, io) { const o = opt(a, 'aL:df'), p = o._[0] || '.', max = +o.L || 99; const r = this.must(p); if (r.t !== 'd') throw new E(`${p} [error opening dir]`); let nd = 0, nf = 0; io.out((io.tty ? paint(r, p) : p) + '\n'); const go = (n, pre, dep) => { if (dep > max || !this.can(n, 'r')) return; const L = Object.keys(n.c).filter(k => (o.a || k[0] !== '.') && (!o.d || n.c[k].t === 'd')).sort(); L.forEach((k, i) => { this.tick(); const x = n.c[k], last = i === L.length - 1; io.out(pre + (last ? '└── ' : '├── ') + (io.tty ? paint(x, k) : k) + (x.t === 'l' ? ' -> ' + x.c : '') + '\n'); if (x.t === 'd') { nd++; go(x, pre + (last ? '    ' : '│   '), dep + 1); } else nf++; }); }; go(r, '', 1); io.out(`\n${nd} director${nd === 1 ? 'y' : 'ies'}${o.d ? '' : `, ${nf} file${nf === 1 ? '' : 's'}`}\n`); };
CMD.basename = (a, io) => { operand(a); let b = a[0].replace(/\/+$/, '').split('/').pop(); if (a[1] && b.endsWith(a[1])) b = b.slice(0, -a[1].length); io.out(b + '\n'); };
CMD.dirname = (a, io) => { operand(a); const p = a[0].replace(/\/+$/, ''), i = p.lastIndexOf('/'); io.out((i < 0 ? '.' : p.slice(0, i) || '/') + '\n'); };
CMD.realpath = function (a, io) { operand(a); for (const p of a) { let q = this.abs(p), n; for (let i = 0; i < 8 && (n = this.must(q, false)).t === 'l'; i++) q = this.abs(n.c[0] === '/' ? n.c : this.up(q).dir + '/' + n.c); io.out(q + '\n'); } };
CMD.readlink = function (a, io) { const o = opt(a, 'f'); operand(o._); if (o.f) return CMD.realpath.call(this, o._, io); const n = this.must(o._[0], false); if (n.t !== 'l') return 1; io.out(n.c + '\n'); };
CMD.find = function (a, io) {
  const ps = []; let i = 0; while (i < a.length && a[i][0] !== '-' && a[i] !== '!' && a[i] !== '(') ps.push(a[i++]); if (!ps.length) ps.push('.');
  let max = 99, min = 0, act = null, code = 0; const ors = [[]]; let neg = false; const T = f => { const g = neg; neg = false; ors[ors.length - 1].push(g ? (...x) => !f(...x) : f); };
  const arg = k => { if (a[i + 1] === undefined) throw new E(`missing argument to \`${k}'`); return a[++i]; }, cmpN = (s, v) => s[0] === '+' ? v > +s.slice(1) : s[0] === '-' ? v < +s.slice(1) : v === +s;
  for (; i < a.length; i++) {
    const k = a[i];
    if (k === '-name' || k === '-iname') { const p = arg(k); T((q, n) => glob(p, q === '/' ? '/' : q.replace(/\/$/, '').split('/').pop(), k === '-iname')); } else if (k === '-path') { const p = arg(k); T(q => glob(p, q)); }
    else if (k === '-type') { const t = arg(k); T((q, n) => n.t === t); } else if (k === '-size') { const s = arg(k), m = /^([-+]?)(\d+)([ckMGb]?)$/.exec(s); if (!m) throw new E(`Invalid argument \`${s}' to -size`); const u = { c: 1, k: 1024, M: 1048576, G: 1073741824, b: 512, '': 512 }[m[3]]; T((q, n) => cmpN(m[1] + m[2], Math.ceil(this.size(n) / u))); }
    else if (k === '-mtime') { const s = arg(k); T((q, n) => cmpN(s, Math.floor((now() - n.mt) / 864e5))); } else if (k === '-mmin') { const s = arg(k); T((q, n) => cmpN(s, Math.floor((now() - n.mt) / 6e4))); }
    else if (k === '-user') { const u = arg(k); T((q, n) => n.u === u); } else if (k === '-group') { const u = arg(k); T((q, n) => n.g === u); } else if (k === '-perm') { const s = arg(k), v = parseInt(s.replace(/^[-\/]/, ''), 8); T((q, n) => s[0] === '-' ? (n.m & v) === v : s[0] === '/' ? !!(n.m & v) : n.m === v); }
    else if (k === '-newer') { const t = this.must(arg(k)).mt; T((q, n) => n.mt > t); } else if (k === '-empty') T((q, n) => n.t === 'd' ? !Object.keys(n.c).length : !this.size(n));
    else if (k === '-maxdepth') max = +arg(k); else if (k === '-mindepth') min = +arg(k); else if (k === '-not' || k === '!') neg = !neg; else if (k === '-o' || k === '-or') ors.push([]); else if (k === '-a' || k === '-and' || k === '(' || k === ')') ; else if (k === '-print') act = act || { k: 'print' }; else if (k === '-delete') act = { k: 'delete' }; else if (k === '-ls') act = { k: 'ls' };
    else if (k === '-exec' || k === '-ok') { const c = []; while (++i < a.length && a[i] !== ';' && a[i] !== '+') c.push(a[i]); if (i >= a.length) throw new E("missing argument to `-exec' (end it with \\;)"); act = { k: 'exec', c, all: a[i] === '+' }; } else throw new E(`unknown predicate \`${k}'`);
  }
  const hit = []; for (const p of ps) { try { this.walk(p, (q, n, d) => { if (!n) { if (d < max) { io.err(`find: '${q}': ${DENY}\n`); code = 1; } return; } if (d <= max && d >= min && ors.some(g => g.every(f => f(q, n)))) hit.push([q, n]); }); } catch (e) { if (!(e instanceof E)) throw e; io.err(`find: '${e.message.replace(/: ([^:]*)$/, "': $1")}\n`); code = 1; } }
  const nm = hit.map(h => h[0]); if (!act || act.k === 'print') io.out(unl(nm)); else if (act.k === 'delete') nm.reverse().forEach(p => { try { const n = this.get(p, false); if (n.t === 'd' && Object.keys(n.c).length) throw new E('Directory not empty'); this.drop(p); } catch (e) { io.err(`find: cannot delete '${p}': ${e.message}\n`); code = 1; } }); else if (act.k === 'ls') CMD.ls.call(this, ['-ld', ...nm], io); else if (act.all) { if (nm.length) this.call(act.c.flatMap(x => x === '{}' ? nm : [x]), { ...io, tty: false }); } else nm.forEach(p => this.call(act.c.map(x => x.split('{}').join(p)), { ...io, tty: false })); return code;
};
CMD.locate = function (a, io) { const o = opt(a, 'i'); operand(o._); const h = []; const u = this.user; this.user = 'root'; try { this.walk('/', (p, n) => { if (n && p.toLowerCase().includes(o._[0].toLowerCase()) && (o.i || p.includes(o._[0]))) h.push(p); }); } finally { this.user = u; } io.out(unl(h)); return +!h.length; };
CMD.du = function (a, io) { const o = opt(a, 'shacd:', { 'max-depth': 'd', summarize: 's', 'human-readable': 'h' }), ps = o._.length ? o._ : ['.']; const sz = n => n.t === 'd' ? Object.values(n.c).reduce((s, x) => s + sz(x), 4096) : Math.ceil(this.size(n) / 4096) * 4096, f = b => o.h ? human(b) : String(b / 1024); let tot = 0; for (const p of ps) { const n = this.must(p, false); tot += sz(n); if (o.s || n.t !== 'd') { io.out(`${f(sz(n))}\t${p}\n`); continue; } const go = (q, x, d) => { for (const k of Object.keys(x.c).sort()) if (x.c[k].t === 'd') go(q + '/' + k, x.c[k], d + 1); else if (o.a && d < (+o.d || 99)) io.out(`${f(sz(x.c[k]))}\t${q}/${k}\n`); if (d <= (o.d === undefined ? 99 : +o.d)) io.out(`${f(sz(x))}\t${q}\n`); }; go(p.replace(/(.)\/$/, '$1'), n, 0); } if (o.c) io.out(`${f(tot)}\ttotal\n`); };
CMD.df = function (a, io) { const o = opt(a, 'hT', { 'human-readable': 'h' }); const r = [['/dev/sda1', 'ext4', 41943040, 13421772], ['tmpfs', 'tmpfs', 2014208, 1024]]; if (this.mounts.some(m => m[1] === '/mnt/data')) r.push(['/dev/sdb1', 'ext4', 104857600, 65011712]); const mp = ['/', '/dev/shm', '/mnt/data'], h = k => o.h ? human(k * 1024) : k; io.out(table([['Filesystem', ...(o.T ? ['Type'] : []), o.h ? 'Size' : '1K-blocks', 'Used', o.h ? 'Avail' : 'Available', 'Use%', 'Mounted on'], ...r.map(([d, t, s, u], i) => [d, ...(o.T ? [t] : []), h(s), h(u), h(s - u), Math.ceil(u / s * 100) + '%', mp[i]])], o.T ? [2, 3, 4, 5] : [1, 2, 3, 4])); };

/* reading and changing text */
CMD.cat = function (a, io) { const o = opt(a, 'nbEsAT', { number: 'n' }); let k = 1; return each(this, o._, io, 'cat', s => { if (/^[\x00-\x08\x1f\x7f\x89]/.test(s)) s = s.replace(/[\x00-\x08\x0e-\x1f\x7f-\x9f]/g, '\ufffd').slice(0, 200) + '\n'; if (o.s) s = s.replace(/\n{3,}/g, '\n\n'); if (o.n || o.b || o.E || o.A) s = lines(s).map(l => (o.n || (o.b && l) ? String(k++).padStart(6) + '\t' : '') + l + (o.E || o.A ? '$' : '') + '\n').join(''); io.out(s); }); };
CMD.less = CMD.more = function (a, io) { const o = opt(a, 'NSRF'); return CMD.cat.call(this, o.N ? ['-n', ...o._] : o._, io); };
CMD.head = function (a, io) { a = a.map(x => /^-\d+$/.test(x) ? '-n' + x.slice(1) : x); const o = opt(a, 'n:c:qv', { lines: 'n', bytes: 'c' }); let f = 1; return each(this, o._, io, 'head', (s, p, m) => { if (m) { io.out((f ? '' : '\n') + `==> ${p} <==\n`); f = 0; } if (o.c) return io.out(s.slice(0, +o.c)); const L = lines(s), n = +(o.n ?? 10); if (isNaN(n)) throw new E(`invalid number of lines: '${o.n}'`); io.out(unl(n < 0 ? L.slice(0, n) : L.slice(0, n))); }); };
CMD.tail = function (a, io) { a = a.map(x => /^-\d+$/.test(x) ? '-n' + x.slice(1) : x); const o = opt(a, 'n:c:fFqv', { lines: 'n', bytes: 'c', follow: 'f' }); let f = 1; const c = each(this, o._, io, 'tail', (s, p, m) => { if (m) { io.out((f ? '' : '\n') + `==> ${p} <==\n`); f = 0; } if (o.c) return io.out(s.slice(-o.c)); const n = o.n ?? '10', L = lines(s); io.out(unl(n[0] === '+' ? L.slice(+n - 1) : +n === 0 ? [] : L.slice(-Math.abs(+n)))); }); if (o.f || o.F) io.err('(On a real machine this keeps following new lines until you press Ctrl+C.)\n'); return c; };
CMD.tac = function (a, io) { return each(this, a, io, 'tac', s => io.out(unl(lines(s).reverse()))); };
CMD.rev = function (a, io) { return each(this, a, io, 'rev', s => io.out(unl(lines(s).map(l => [...l].reverse().join(''))))); };
CMD.nl = function (a, io) { const o = opt(a, 'b:'); let k = 1; return each(this, o._, io, 'nl', s => io.out(lines(s).map(l => (l || o.b === 'a' ? String(k++).padStart(6) + '\t' + l : '') + '\n').join(''))); };
CMD.wc = function (a, io) { const o = opt(a, 'lwcmL', { lines: 'l', words: 'w', bytes: 'c', chars: 'm' }), all = !(o.l || o.w || o.c || o.m || o.L), T = [0, 0, 0, 0, 0], R = []; const row = (v, p) => [...(o.l || all ? [v[0]] : []), ...(o.w || all ? [v[1]] : []), ...(o.m ? [v[2]] : []), ...(o.c || all ? [v[3]] : []), ...(o.L ? [v[4]] : []), p]; const c = each(this, o._, io, 'wc', (s, p) => { const v = [s.split('\n').length - 1, (s.match(/\S+/g) || []).length, [...s].length, bytes(s).length, Math.max(0, ...lines(s).map(l => l.length))]; v.forEach((x, i) => T[i] += x); R.push(row(v, p === '-' ? '' : p)); }); if (R.length > 1) R.push(row(T, 'total')); const w = R.length && R[0].length > 2 ? Math.max(...R.flatMap(r => r.slice(0, -1)).map(x => String(x).length)) : 0; io.out(R.map(r => (r.slice(0, -1).map(x => String(x).padStart(w)).join(' ') + ' ' + r[r.length - 1]).trimEnd() + '\n').join('')); return c; };
CMD.grep = function (a, io, name) {
  a = a.map(x => /^-\d+$/.test(x) ? '-C' + x.slice(1) : x); const o = opt(a, 'ivnclLrRwxoEFGPqhHsA:B:C:e:m:', { 'ignore-case': 'i', 'invert-match': 'v', 'line-number': 'n', count: 'c', 'files-with-matches': 'l', recursive: 'r', 'word-regexp': 'w', 'only-matching': 'o', 'extended-regexp': 'E', 'fixed-strings': 'F', quiet: 'q', color: 's', include: 'I' }); let fs = o._; const pat = o.e ?? fs.shift(); if (pat === undefined) throw new E('usage: grep [OPTION]... PATTERN [FILE]...', 2);
  let re = pat.split('\n').map(p => o.F ? escRe(p) : mkRe(p, o.E || o.P || name === 'egrep').source).join('|'); if (o.w) re = `\\b(?:${re})\\b`; if (o.x) re = `^(?:${re})$`; const R = new RegExp(re, 'g' + (o.i ? 'i' : ''));
  const rec = o.r || o.R; if (rec) { const L = []; for (const f of fs.length ? fs : ['.']) this.walk(f, (p, n) => { if (n && n.t === 'f' && !/[\x00-\x08]/.test(n.c)) L.push(p); }); fs = L; } let any = false, first = true; const many = o.H || ((rec || fs.length > 1) && !o.h), after = +(o.A ?? o.C ?? 0), before = +(o.B ?? o.C ?? 0), c = (k, s) => io.tty ? col(k, s) : s;
  let code = 0; if (!rec || fs.length) for (const p of fs.length ? fs : ['-']) {
    let s; try { s = p === '-' ? stdin(io) : this.read(p); } catch (e) { if (!(e instanceof E)) throw e; if (!o.s) io.err(`grep: ${e.message}\n`); code = 2; continue; }
    const L = lines(s), hits = []; for (let i = 0; i < L.length; i++) { this.tick(); R.lastIndex = 0; if (R.test(L[i]) !== !!o.v) { hits.push(i); if (o.m && hits.length >= +o.m) break; } } if (hits.length) any = true; if (o.q) continue; const pre = (i, sep) => (many ? c(35, p) + c(36, sep) : '') + (o.n ? c(32, i + 1) + c(36, sep) : '');
    if (o.l) { if (hits.length) io.out(p + '\n'); continue; } if (o.L) { if (!hits.length) io.out(p + '\n'); continue; } if (o.c) { io.out((many ? p + ':' : '') + hits.length + '\n'); continue; }
    if (o.o && !o.v) { for (const i of hits) for (const m of L[i].match(R) || []) if (m) io.out(pre(i, ':') + c('1;31', m) + '\n'); continue; }
    const set = new Set(hits), show = new Set(); hits.forEach(i => { for (let j = Math.max(0, i - before); j <= Math.min(L.length - 1, i + after); j++) show.add(j); }); let prev = -2; let buf = ''; for (const i of [...show].sort((x, y) => x - y)) { if ((after || before) && i > prev + 1 && !first) buf += c(36, '--') + '\n'; first = false; buf += pre(i, set.has(i) ? ':' : '-') + (io.tty && !o.v && set.has(i) ? L[i].replace(R, m => m ? col('1;31', m) : '') : L[i]) + '\n'; prev = i; } io.out(buf);
  }
  return any ? 0 : code || 1;
};
CMD.egrep = CMD.grep; CMD.fgrep = function (a, io) { return CMD.grep.call(this, ['-F', ...a], io, 'grep'); };
CMD.sort = function (a, io) { const o = opt(a, 'nrufhbck:t:o:RMV', { 'numeric-sort': 'n', reverse: 'r', unique: 'u', key: 'k', 'field-separator': 't', 'ignore-case': 'f', output: 'o', 'human-numeric-sort': 'h' }); let L = lines(slurp(this, o._, io)); const km = o.k ? /^(\d+)(?:\.\d+)?([a-z]*)(?:,(\d+))?([a-z]*)$/.exec(o.k) : null; if (o.k && !km) throw new E(`invalid field specification '${o.k}'`, 2); const fl = km ? km[2] + km[4] : '', N = o.n || fl.includes('n'), H = o.h || fl.includes('h'), rv = !!o.r !== (fl.includes('r') && !o.r) ? -1 : 1; const key = l => { let s = l; if (km) { const f = o.t ? l.split(o.t) : l.trim().split(/\s+/); s = f.slice(+km[1] - 1, km[3] ? +km[3] : undefined).join(o.t || ' '); } return o.f ? s.toUpperCase() : s; }, hv = s => { const m = /^\s*(-?[\d.]+)([KMGT]?)/i.exec(s); return m ? +m[1] * 1024 ** (' KMGT'.indexOf(m[2].toUpperCase() || ' ')) : 0; }; const val = N ? s => parseFloat(s) || 0 : H ? hv : s => s; const cmp = (x, y) => { const p = val(key(x)), q = val(key(y)); return p < q ? -rv : p > q ? rv : 0; }; if (o.c) { for (let i = 1; i < L.length; i++) if (cmp(L[i - 1], L[i]) > 0) { io.err(`sort: ${o._[0] || '-'}:${i + 1}: disorder: ${L[i]}\n`); return 1; } return 0; } if (o.R) L = L.map(l => [Math.random(), l]).sort((x, y) => x[0] - y[0]).map(x => x[1]); else L.sort((x, y) => cmp(x, y) || (o.u ? 0 : x < y ? -rv : x > y ? rv : 0)); if (o.u) L = L.filter((l, i) => !i || cmp(L[i - 1], l) !== 0); if (o.o) this.write(o.o, unl(L)); else io.out(unl(L)); };
CMD.uniq = function (a, io) { const o = opt(a, 'cdui', { count: 'c', repeated: 'd', unique: 'u' }), G = []; for (const l of lines(slurp(this, o._.slice(0, 1), io))) { const g = G[G.length - 1]; if (g && (o.i ? g[1].toLowerCase() === l.toLowerCase() : g[1] === l)) g[0]++; else G.push([1, l]); } io.out(G.filter(g => (!o.d || g[0] > 1) && (!o.u || g[0] === 1)).map(g => (o.c ? String(g[0]).padStart(7) + ' ' : '') + g[1] + '\n').join('')); };
CMD.cut = function (a, io) { const o = opt(a, 'd:f:c:b:s', { delimiter: 'd', fields: 'f', characters: 'c', 'output-delimiter': 'O' }), sp = o.f || o.c || o.b; if (!sp) throw new E('you must specify a list of bytes, characters, or fields'); const R = sp.split(',').map(r => { const m = /^(\d*)(-?)(\d*)$/.exec(r); if (!m) throw new E(`invalid field range '${r}'`); return m[2] ? [+m[1] || 1, +m[3] || 1e9] : [+m[1], +m[1]]; }), pick = L => L.filter((x, i) => R.some(([p, q]) => i + 1 >= p && i + 1 <= q)), d = o.d ?? '\t'; return each(this, o._, io, 'cut', s => io.out(lines(s).map(l => { if (!o.f) return pick([...l]).join('') + '\n'; if (!l.includes(d)) return o.s ? '' : l + '\n'; return pick(l.split(d)).join(d) + '\n'; }).join(''))); };
CMD.paste = function (a, io) { const o = opt(a, 'd:s', { delimiters: 'd', serial: 's' }), d = unesc(o.d ?? '\t'), F = (o._.length ? o._ : ['-']).map(f => lines(f === '-' ? stdin(io) : this.read(f))); if (o.s) return void io.out(unl(F.map(l => l.join(d)))); const n = Math.max(...F.map(f => f.length)); for (let i = 0; i < n; i++) io.out(F.map(f => f[i] ?? '').join(d) + '\n'); };
CMD.tr = function (a, io) { const o = opt(a, 'dscC', { delete: 'd', 'squeeze-repeats': 's' }), set = s => { s = unesc(s).replace(/\[:(\w+):\]/g, (m, k) => ({ upper: 'A-Z', lower: 'a-z', digit: '0-9', alpha: 'A-Za-z', alnum: 'A-Za-z0-9', space: ' \t\n\r', punct: '!-/:-@[-`{-~' })[k] || ''); let r = ''; for (let i = 0; i < s.length; i++) { if (s[i + 1] === '-' && s[i + 2]) { for (let c = s.charCodeAt(i); c <= s.charCodeAt(i + 2); c++) r += String.fromCharCode(c); i += 2; } else r += s[i]; } return r; }; operand(o._); const A = set(o._[0]), B = o._[1] ? set(o._[1]) : '', neg = o.c || o.C, has = c => A.includes(c) !== !!neg, s = stdin(io); if (!o.d && !o.s && !B) throw new E(`missing operand after '${o._[0]}'`); let r = '', last = ''; const sq = o.s ? (B || null) : null; for (const c of s) { let x = c; const h = has(c); if (h) { if (o.d) continue; if (B) x = neg ? B[B.length - 1] : B[Math.min(A.indexOf(c), B.length - 1)]; } if (o.s && x === last && (sq ? sq.includes(x) : h)) continue; r += x; last = x; } io.out(r); };
CMD.sed = function (a, io) {
  const o = { e: [], _: [] }; for (let i = 0; i < a.length; i++) { const x = a[i]; if (x === '-n') o.n = 1; else if (x === '-i' || x === '--in-place') o.i = 1; else if (/^-i/.test(x)) o.i = x.slice(2); else if (x === '-E' || x === '-r') o.E = 1; else if (x === '-e') o.e.push(a[++i]); else if (/^-[nEir]+$/.test(x)) { for (const c of x.slice(1)) o[c === 'r' ? 'E' : c] = 1; } else if (x[0] === '-' && x.length > 1) throw new E(`option ${x} isn't recognised by this playground`); else o._.push(x); } if (!o.e.length) { if (!o._.length) throw new E("usage: sed [OPTION]... 'script' [file]..."); o.e.push(o._.shift()); }
  const cmds = []; for (let s of o.e) {
    while ((s = s.replace(/^[\s;]+/, ''))) {
      const c = { }, addr = () => { let m; if (m = /^(\d+|\$)/.exec(s)) { s = s.slice(m[0].length); return m[0] === '$' ? '$' : +m[0]; } if (m = /^\/((?:\\.|[^\/\\])*)\/(I?)/.exec(s)) { s = s.slice(m[0].length); return mkRe(m[1].replace(/\\\//g, '/'), o.E, m[2] ? 'i' : ''); } }; c.a = addr(); if (c.a !== undefined && s[0] === ',') { s = s.slice(1); c.b = addr(); } s = s.trimStart(); if (s[0] === '!') { c.neg = 1; s = s.slice(1); } const k = c.k = s[0]; s = s.slice(1);
      if (k === 's' || k === 'y') { const d = s[0], part = []; let i = 1, cur = ''; for (; i < s.length && part.length < 2; i++) { if (s[i] === '\\' && s[i + 1] === d) { cur += d === '/' ? '/' : d; i++; } else if (s[i] === '\\') { cur += s[i] + (s[++i] ?? ''); } else if (s[i] === d) { part.push(cur); cur = ''; } else cur += s[i]; } if (part.length < 2) throw new E(`-e expression #1: unterminated \`${k}' command`); const f = /^[gIip0-9]*/.exec(s.slice(i))[0]; s = s.slice(i + f.length); c.f = f; if (k === 's') { c.re = mkRe(part[0], o.E, 'g' + (/i/i.test(f) ? 'i' : '')); c.to = part[1]; } else c.m = part; }
      else if (k === 'a' || k === 'i' || k === 'c') { c.t = s.replace(/^\\?\s*/, ''); s = ''; } else if (!'pdq='.includes(k) || !k) throw new E(`-e expression #1: unknown command: \`${k || ''}'`); cmds.push(c); s = s.trimStart(); if (s && s[0] !== ';' && s[0] !== '}') throw new E('-e expression #1: extra characters after command');
    }
  }
  const go = t => { const L = lines(t); let r = ''; cmds.forEach(c => c.on = false); outer: for (let i = 0; i < L.length; i++) { this.tick(); let l = L[i], del = false, ap = '', quit = false; const at = x => x === '$' ? i === L.length - 1 : typeof x === 'number' ? i + 1 === x : x.test(l);
    for (const c of cmds) { let m; if (c.a === undefined) m = true; else if (c.b === undefined) m = at(c.a); else if (c.on) { m = true; if (typeof c.b === 'number' ? i + 1 >= c.b : at(c.b)) c.on = false; } else if (at(c.a)) { m = true; c.on = !(typeof c.b === 'number' && c.b <= i + 1); } else m = false; if (m === !!c.neg) continue; switch (c.k) { case 'd': del = true; break; case 'p': r += l + '\n'; break; case 'q': quit = true; break; case '=': r += i + 1 + '\n'; break; case 'a': ap += c.t + '\n'; break; case 'i': r += c.t + '\n'; break; case 'c': r += c.t + '\n'; del = true; break; case 'y': l = [...l].map(x => { const j = c.m[0].indexOf(x); return j < 0 ? x : c.m[1][j]; }).join(''); break; case 's': { let k = 0, hit = false; const nth = parseInt(c.f) || 1; l = l.replace(c.re, (...g) => { k++; if (/g/.test(c.f) ? k < nth : k !== nth) return g[0]; hit = true; return c.to.replace(/\\(\d|n|t|&|.)|&/g, (x, y) => x === '&' ? g[0] : /\d/.test(y) ? (+y ? g[+y] ?? '' : g[0]) : y === 'n' ? '\n' : y === 't' ? '\t' : y); }); if (hit && /p/.test(c.f)) r += l + '\n'; } } if (del || quit) break; }
    if (!del && !o.n) r += l + '\n'; r += ap; if (quit) break outer; } return r; };
  return each(this, o._, io, 'sed', (s, p) => { const r = go(s); if (o.i && p !== '-') { if (typeof o.i === 'string') this.write(p + o.i, s); this.write(p, r); } else io.out(r); });
};
CMD.awk = function (a, io) { const o = opt(a[0] && a[0][0] === '-' ? a : ['--', ...a], 'F:v:f:'); const v = {}; const pre = a; for (let i = 0; i < pre.length; i++) if (pre[i] === '-v' && /=/.test(pre[i + 1] || '')) { const [k, ...x] = pre[i + 1].split('='); v[k] = x.join('='); } const prog = o.f ? this.read(o.f) : o._.shift(); if (prog === undefined) throw new E("usage: awk [-F fs] 'program' [file ...]", 2); const files = {}; io.out(awk(prog, () => slurp(this, o._, io), unesc(o.F ?? ' '), v, files, () => this.tick())); for (const f in files) this.write(f, files[f]); };
CMD.gawk = CMD.awk;
CMD.tee = function (a, io) { const o = opt(a, 'a', { append: 'a' }), s = stdin(io); io.out(s); for (const f of o._) this.write(f, s, o.a); };
CMD.xargs = function (a, io) { const o = {}; let i = 0; for (; i < a.length && a[i][0] === '-'; i++) { if (a[i] === '-I') o.I = a[++i]; else if (a[i] === '-n') o.n = +a[++i]; else if (/^-n\d+$/.test(a[i])) o.n = +a[i].slice(2); else if (a[i] === '-t') o.t = 1; else if (a[i] === '-r' || a[i] === '-0') ; else throw new E(`option ${a[i]} isn't recognised by this playground`); } const c = a.slice(i).length ? a.slice(i) : ['echo'], s = stdin(io), run = v => { if (o.t) io.err(v.join(' ') + '\n'); this.call(v, { ...io, in: { d: '' }, tty: false }); if (this.code) r = 123; }; let r = 0; if (o.I) lines(s).filter(Boolean).forEach(l => run(c.map(x => x.split(o.I).join(l)))); else { const w = (s.match(/"[^"]*"|'[^']*'|\S+/g) || []).map(x => x.replace(/^(["'])(.*)\1$/, '$2')); if (!w.length) return 0; for (let k = 0; k < w.length; k += o.n || w.length) run([...c, ...w.slice(k, k + (o.n || w.length))]); } return r; };
function lcs(A, B) { const n = A.length, m = B.length, t = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1)); for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) t[i][j] = A[i] === B[j] ? t[i + 1][j + 1] + 1 : Math.max(t[i + 1][j], t[i][j + 1]); const r = []; let i = 0, j = 0; while (i < n || j < m) if (i < n && j < m && A[i] === B[j]) r.push([' ', A[i++], i, ++j]); else if (i < n && (j >= m || t[i + 1][j] >= t[i][j + 1])) r.push(['-', A[i++], i, j]); else r.push(['+', B[j++], i, j]); return r; }
CMD.diff = function (a, io) {
  const o = opt(a, 'uqriwyB', { unified: 'u', brief: 'q', recursive: 'r' }); operand(o._, 2); const [p, q] = o._; const c = (k, s) => io.tty ? col(k, s) : s, n1 = this.must(p), n2 = this.must(q); if (n1.t === 'd' && n2.t === 'd') { let r = 0; for (const k of [...new Set([...Object.keys(n1.c), ...Object.keys(n2.c)])].sort()) { if (!n1.c[k] || !n2.c[k]) { io.out(`Only in ${n1.c[k] ? p : q}: ${k}\n`); r = 1; } else if (n1.c[k].t === 'd' ? o.r : n1.c[k].c !== n2.c[k].c) r = CMD.diff.call(this, [...(o.u ? ['-u'] : []), ...(o.q ? ['-q'] : []), '-r', `${p}/${k}`, `${q}/${k}`], io) || r; } return r; }
  const A = lines(this.read(p)), B = lines(this.read(q)); if (A.length * B.length > 4e6) throw new E('files too large for the playground', 2); const f = o.w ? s => s.replace(/\s+/g, '') : o.i ? s => s.toLowerCase() : s => s, d = lcs(A.map(f), B.map(f)).map(x => { x[1] = x[0] === '+' ? B[x[3] - 1] : A[x[2] - 1]; return x; }); if (d.every(x => x[0] === ' ')) return 0; if (o.q) { io.out(`Files ${p} and ${q} differ\n`); return 1; }
  if (o.u) { io.out(c(1, `--- ${p}`) + '\n' + c(1, `+++ ${q}`) + '\n'); const keep = d.map((x, i) => d.slice(Math.max(0, i - 3), i + 4).some(y => y[0] !== ' ')); for (let i = 0; i < d.length; i++) { if (!keep[i]) continue; let j = i; while (j < d.length && keep[j]) j++; const h = d.slice(i, j), al = h.filter(x => x[0] !== '+').length, bl = h.filter(x => x[0] !== '-').length, as = d.slice(0, i).filter(x => x[0] !== '+').length + 1, bs = d.slice(0, i).filter(x => x[0] !== '-').length + 1; io.out(c(36, `@@ -${as},${al} +${bs},${bl} @@`) + '\n' + h.map(x => (x[0] === ' ' ? ' ' + x[1] : c(x[0] === '-' ? 31 : 32, x[0] + x[1])) + '\n').join('')); i = j; } return 1; }
  for (let i = 0; i < d.length;) { if (d[i][0] === ' ') { i++; continue; } let j = i; while (j < d.length && d[j][0] !== ' ') j++; const h = d.slice(i, j), m = h.filter(x => x[0] === '-'), l = h.filter(x => x[0] === '+'), g = (s, e) => s === e ? s : `${s},${e}`; const a1 = m.length ? m[0][2] : h[0][2], b1 = l.length ? l[0][3] : h[0][3]; io.out(`${g(a1, m.length ? m[m.length - 1][2] : a1)}${m.length && l.length ? 'c' : m.length ? 'd' : 'a'}${g(b1, l.length ? l[l.length - 1][3] : b1)}\n` + m.map(x => c(31, '< ' + x[1]) + '\n').join('') + (m.length && l.length ? '---\n' : '') + l.map(x => c(32, '> ' + x[1]) + '\n').join('')); i = j; } return 1;
};
CMD.cmp = function (a, io) { const o = opt(a, 's'); operand(o._, 2); const x = this.read(o._[0]), y = this.read(o._[1]); if (x === y) return 0; let i = 0; while (x[i] === y[i] && i < x.length) i++; if (!o.s) io.out(`${o._[0]} ${o._[1]} differ: byte ${i + 1}, line ${x.slice(0, i).split('\n').length}\n`); return 1; };
CMD.comm = function (a, io) { const o = opt(a, '123'); operand(o._, 2); const A = lines(this.read(o._[0])), B = lines(this.read(o._[1])); let i = 0, j = 0; const p = (n, s) => { if (!o[n]) io.out('\t'.repeat([1, 2, 3].filter(k => k < n && !o[k]).length) + s + '\n'); }; while (i < A.length || j < B.length) if (j >= B.length || (i < A.length && A[i] < B[j])) p(1, A[i++]); else if (i >= A.length || A[i] > B[j]) p(2, B[j++]); else { p(3, A[i++]); j++; } };
CMD.join = function (a, io) { const o = opt(a, 't:1:2:'); operand(o._, 2); const t = o.t || ' ', sp = f => lines(this.read(f)).map(l => o.t ? l.split(t) : l.trim().split(/\s+/)), k1 = (+o['1'] || 1) - 1, k2 = (+o['2'] || 1) - 1, B = sp(o._[1]); for (const r of sp(o._[0])) for (const s of B) if (r[k1] === s[k2]) io.out([r[k1], ...r.filter((x, i) => i !== k1), ...s.filter((x, i) => i !== k2)].join(t) + '\n'); };
CMD.fold = function (a, io) { const o = opt(a, 'w:s', { width: 'w' }), w = +o.w || 80; return each(this, o._, io, 'fold', s => io.out(lines(s).map(l => { let r = ''; while (l.length > w) { let k = w; if (o.s) { const j = l.lastIndexOf(' ', w - 1); if (j > 0) k = j + 1; } r += l.slice(0, k) + '\n'; l = l.slice(k); } return r + l + '\n'; }).join(''))); };
CMD.column = function (a, io) { const o = opt(a, 'ts:', { table: 't', separator: 's' }); const L = lines(slurp(this, o._, io)); if (!o.t) return void io.out(unl(L)); const R = L.map(l => o.s ? l.split(o.s) : l.trim().split(/\s+/)), w = []; R.forEach(r => r.forEach((c, i) => w[i] = Math.max(w[i] || 0, c.length))); io.out(R.map(r => r.map((c, i) => i === r.length - 1 ? c : c.padEnd(w[i] + 2)).join('') + '\n').join('')); };
CMD.split = function (a) { const o = opt(a, 'l:b:d', { lines: 'l' }); const s = this.read(o._[0] || '-'), pre = o._[1] || 'x', out = []; if (o.b) { const m = /^(\d+)([KM]?)$/.exec(o.b), n = m[1] * { '': 1, K: 1024, M: 1048576 }[m[2]]; for (let i = 0; i < s.length; i += n) out.push(s.slice(i, i + n)); } else { const L = lines(s), n = +o.l || 1000; for (let i = 0; i < L.length; i += n) out.push(unl(L.slice(i, i + n))); } if (out.length > 676) throw new E('output file suffixes exhausted'); out.forEach((x, i) => this.write(pre + (o.d ? pad2(i) : String.fromCharCode(97 + (i / 26 | 0), 97 + i % 26)), x)); };
CMD.shuf = function (a, io) { const o = opt(a, 'n:i:e'); let L = o.i ? (() => { const [x, y] = o.i.split('-').map(Number); return Array.from({ length: Math.min(1e4, y - x + 1) }, (_, i) => String(x + i)); })() : o.e ? o._ : lines(slurp(this, o._, io)); L = L.map(l => [Math.random(), l]).sort((x, y) => x[0] - y[0]).map(x => x[1]); io.out(unl(o.n ? L.slice(0, +o.n) : L)); };
CMD.strings = function (a, io) { return each(this, a, io, 'strings', s => io.out(unl(s.match(/[\x20-\x7e]{4,}/g) || []))); };
CMD.xxd = function (a, io) { return each(this, a, io, 'xxd', s => { const b = bytes(s).slice(0, 512); for (let i = 0; i < b.length; i += 16) { const r = [...b.slice(i, i + 16)]; io.out(i.toString(16).padStart(8, '0') + ': ' + r.map((x, j) => x.toString(16).padStart(2, '0') + (j % 2 ? ' ' : '')).join('').padEnd(41) + r.map(x => x > 31 && x < 127 ? String.fromCharCode(x) : '.').join('') + '\n'); } }); };
CMD.base64 = function (a, io) { const o = opt(a, 'dw:', { decode: 'd' }); const s = slurp(this, o._, io); if (o.d) { try { io.out(new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\s/g, '')), c => c.charCodeAt()))); } catch { throw new E('invalid input'); } } else { const b = btoa(String.fromCharCode(...bytes(s).slice(0, 60000))); io.out((o.w === '0' ? b : b.replace(/(.{76})(?=.)/g, '$1\n') + '\n')); } };
const hasher = f => function (a, io, name) { const o = opt(a, 'c', { check: 'c' }); if (o.c) { let bad = 0; for (const l of lines(this.read(o._[0]))) { const m = /^(\w+) [ *](.+)$/.exec(l); if (!m) continue; let ok = false; try { ok = f(this.read(m[2])) === m[1]; } catch {} io.out(`${m[2]}: ${ok ? 'OK' : 'FAILED'}\n`); if (!ok) bad++; } if (bad) io.err(`${name}: WARNING: ${bad} computed checksum did NOT match\n`); return +!!bad; } return each(this, o._, io, name, (s, p) => io.out(`${f(s)}  ${p}\n`)); };
CMD.md5sum = hasher(md5); CMD.sha256sum = hasher(sha256);

/* shell built-ins */
CMD.echo = function (a, io) { let n = false, e = false; while (a.length && /^-[neE]+$/.test(a[0])) { const f = a.shift(); if (f.includes('n')) n = true; if (f.includes('e')) e = true; } let s = a.join(' '); if (e) s = unesc(s); io.out(s + (n ? '' : '\n')); };
CMD.printf = function (a, io) { if (!a.length) throw new E('usage: printf format [arguments]', 2); const f = unesc(a[0]); let r = a.slice(1); do { const { out, used } = fmt(f, r); io.out(out); if (!used) break; r = r.slice(used); } while (r.length); };
CMD.true = CMD[':'] = () => 0; CMD.false = () => 1;
CMD.test = function (a, io, name) {
  a = [...a]; if (name === '[') { if (a.pop() !== ']') throw new E("missing `]'", 2); }
  const one = v => { if (!v.length) return false; if (v[0] === '!') return !one(v.slice(1)); if (v.length === 1) return v[0] !== ''; if (v.length === 2) { const [k, p] = v; if (k === '-z') return p === ''; if (k === '-n') return p !== ''; let n = null; try { n = this.get(p, k !== '-L' && k !== '-h'); } catch {} if (!/^-[edfrwxsLh]$/.test(k)) throw new E(`${k}: unary operator expected`, 2); return !!n && ({ e: 1, d: n.t === 'd', f: n.t === 'f', L: n.t === 'l', h: n.t === 'l', s: this.size(n) > 0, r: this.can(n, 'r'), w: this.can(n, 'w'), x: this.can(n, 'x') })[k[1]]; } if (v.length === 3) { const [x, k, y] = v; if (k === '=' || k === '==') return name === '[[' ? glob(y, x) : x === y; if (k === '!=') return x !== y; if (k === '<') return x < y; if (k === '>') return x > y; if (k === '=~') return mkRe(y, true).test(x); if (k === '-nt') return this.get(x)?.mt > this.get(y)?.mt; const m = { '-eq': (p, q) => p === q, '-ne': (p, q) => p !== q, '-lt': (p, q) => p < q, '-le': (p, q) => p <= q, '-gt': (p, q) => p > q, '-ge': (p, q) => p >= q }[k]; if (m) { for (const z of [x, y]) if (!/^\s*-?\d+\s*$/.test(z)) throw new E(`${z}: integer expression expected`, 2); return m(+x, +y); } throw new E(`${k}: binary operator expected`, 2); } throw new E('too many arguments', 2); };
  const sp = (v, t) => { const r = [[]]; v.forEach(x => x === t ? r.push([]) : r[r.length - 1].push(x)); return r; }; return +!sp(a, '-o').some(g => sp(g, '-a').every(one));
};
CMD['['] = CMD.test; CMD['[['] = function (a, io) { if (a[a.length - 1] !== ']]') throw new E("missing `]]'", 2); return CMD.test.call(this, a.slice(0, -1).map(x => x === '&&' ? '-a' : x === '||' ? '-o' : x), io, '[['); };
CMD.export = function (a, io) { if (!a.length || a[0] === '-p') return void io.out([...this.exported].sort().map(k => `declare -x ${k}="${this.svar(k) ?? ''}"\n`).join('')); for (const x of a) { const m = /^([A-Za-z_]\w*)(?:=(.*))?$/s.exec(x); if (!m) throw new E(`\`${x}': not a valid identifier`); if (m[2] !== undefined) this.vars[m[1]] = m[2]; this.exported.add(m[1]); } };
CMD.local = function (a) { for (const x of a) { const [k, ...v] = x.split('='); this.vars[k] = v.join('='); } };
CMD.unset = function (a) { for (const k of a) if (k !== '-v' && k !== '-f') { delete this.vars[k]; delete this.funcs[k]; this.exported.delete(k); } };
CMD.set = function (a, io) { if (!a.length) io.out(Object.keys(this.vars).sort().map(k => `${k}=${this.vars[k]}\n`).join('')); else if (a[0] === '--') this.args = [this.args[0], ...a.slice(1)]; };
CMD.shift = function (a) { this.args.splice(1, +a[0] || 1); };
CMD.let = function (a) { let v = 0; for (const x of a) v = this.arith(x); return +!v; };
CMD.env = CMD.printenv = function (a, io, name) { if (name === 'printenv' && a.length) { const v = this.exported.has(a[0]) ? this.svar(a[0]) : undefined; if (v === undefined) return 1; return void io.out(v + '\n'); } const set = a.filter(x => /^\w+=/.test(x)), rest = a.slice(set.length), k = this.vars; this.vars = { ...k }; try { for (const x of set) { const i = x.indexOf('='); this.vars[x.slice(0, i)] = x.slice(i + 1); } if (rest.length) return this.call(rest, io); io.out([...new Set([...this.exported, ...set.map(x => x.split('=')[0])])].map(v => `${v}=${this.svar(v) ?? ''}\n`).join('')); } finally { this.vars = k; } };
CMD.alias = function (a, io) { if (!a.length) return void io.out(Object.keys(this.aliases).sort().map(k => `alias ${k}='${this.aliases[k]}'\n`).join('')); for (const x of a) { const i = x.indexOf('='); if (i > 0) this.aliases[x.slice(0, i)] = x.slice(i + 1); else if (this.aliases[x]) io.out(`alias ${x}='${this.aliases[x]}'\n`); else throw new E(`${x}: not found`); } };
CMD.unalias = function (a) { if (a[0] === '-a') this.aliases = {}; else for (const x of a) { if (!this.aliases[x]) throw new E(`${x}: not found`); delete this.aliases[x]; } };
CMD.history = function (a, io) { if (a[0] === '-c') { this.hist = []; return; } const n = +a[0] || this.hist.length; this.hist.forEach((h, i) => { if (i >= this.hist.length - n) io.out(String(i + 1).padStart(5) + '  ' + h + '\n'); }); };
CMD.exit = CMD.logout = function (a) { throw new Sig('exit', a.length ? +a[0] & 255 : this.code); };
CMD.return = function (a) { throw new Sig('return', a.length ? +a[0] : this.code); }; CMD.break = () => { throw new Sig('break'); }; CMD.continue = () => { throw new Sig('continue'); };
CMD.source = CMD['.'] = function (a, io) { operand(a); const s = this.read(a[0]); const k = this.args; if (a.length > 1) this.args = [k[0], ...a.slice(1)]; try { this.code = 0; this.run(parse(s), io); } catch (e) { if (e instanceof More) throw new E(`${a[0]}: syntax error: unexpected end of file`); throw e; } finally { this.args = k; } return this.code; };
CMD.bash = CMD.sh = function (a, io) { if (a[0] === '--version') return void io.out('GNU bash, version 5.2 (simulated)\n'); const x = a[0] === '-x' || a[0] === '-n' ? a.shift() : ''; if (a[0] === '-c') { const k = [this.vars, this.cwd, this.args]; this.vars = { ...this.vars }; this.args = [a[2] || 'bash', ...a.slice(3)]; try { this.code = 0; this.run(parse(a[1] || ''), io); } catch (e) { if (e instanceof Sig && e.k === 'exit') return e.n; throw e; } finally { [this.vars, this.cwd, this.args] = k; } return this.code; } if (!a.length) { io.out('You are already in a bash shell.\n'); return 0; } if (x === '-n') { try { parse(this.read(a[0])); } catch (e) { if (e instanceof More) throw new E(`${a[0]}: syntax error: unexpected end of file`, 2); throw e; } return 0; } return this.script(a[0], a.slice(1), io); };
CMD.eval = function (a, io) { this.run(parse(a.join(' ')), io); return this.code; }; CMD.exec = CMD.command = function (a, io) { if (a[0] === '-v') return CMD.which.call(this, a.slice(1), io); return a.length ? this.call(a, io) : 0; };
CMD.read = function (a, io) { const o = opt(a, 'rp:sn:'); if (o.p) io.err(o.p); if (io.in.tty) { io.err('\n'); throw new E('the playground cannot wait for typed input. Pipe text in instead, for example: echo Ana | (read name; echo "Hi $name")'); } if (io.in.d === '') return 1; const i = io.in.d.indexOf('\n'), l = i < 0 ? io.in.d : io.in.d.slice(0, i); io.in.d = i < 0 ? '' : io.in.d.slice(i + 1); const n = o._.length ? o._ : ['REPLY'], ifs = this.vars.IFS; if (ifs === '' || n.length === 1) { this.setv(n[0], ifs === '' ? l : l.trim()); return 0; } const w = ifs && ifs.trim() ? l.split(ifs[0]) : l.trim().split(/\s+/); n.forEach((k, j) => this.setv(k, j === n.length - 1 ? w.slice(j).join(ifs && ifs.trim() ? ifs[0] : ' ') : w[j] ?? '')); };
Shell.prototype.setv = function (k, v) { this.vars[k] = v; };
{ const s0 = Shell.prototype.simple; Shell.prototype.simple = function (n, io) { const w = n.ws[0]; if (n.as.length && w && w.p[0].s === 'read') { const ifs = this.vars.IFS; for (const [k, x] of n.as) this.vars[k] = this.word(x); try { return s0.call(this, { ...n, as: [] }, io); } finally { if (ifs === undefined) delete this.vars.IFS; else this.vars.IFS = ifs; } } return s0.call(this, n, io); }; }
CMD.type = function (a, io) { let c = 0; for (const x of a) { if (this.aliases[x]) io.out(`${x} is aliased to \`${this.aliases[x]}'\n`); else if (this.funcs[x]) io.out(`${x} is a function\n`); else if (BUILTIN.includes(x)) io.out(`${x} is a shell builtin\n`); else if (CMD[x] && (!PKG[x] || this.installed.has(x))) io.out(`${x} is /usr/bin/${x}\n`); else { io.err(`bash: type: ${x}: not found\n`); c = 1; } } return c; };
CMD.which = function (a, io) { let c = 0; for (const x of a) if (CMD[x] && (!PKG[x] || this.installed.has(x)) && !(BUILTIN.includes(x) && !this.root.c.usr?.c.bin.c[x])) io.out(`/usr/bin/${x}\n`); else c = 1; return c; };
CMD.whereis = function (a, io) { for (const x of a) io.out(`${x}:${CMD[x] ? ` /usr/bin/${x} /usr/share/man/man1/${x}.1.gz` : ''}\n`); };
CMD.umask = function (a, io) { if (!a.length) io.out(this.mask.toString(8).padStart(4, '0') + '\n'); else { if (!/^[0-7]{1,4}$/.test(a[0])) throw new E(`${a[0]}: octal number out of range`); this.mask = parseInt(a[0], 8); } };
CMD.clear = CMD.reset = function () { this.ev.clear = true; };
CMD.help = function (a, io) { if (a[0]) { const L = this.lib[a[0]]; if (!L) throw new E(`no help topics match \`${a[0]}'`); return void io.out(helpText(L)); } io.out(`This playground runs these commands. Read about any of them with: man NAME\n\n`); const L = Object.keys(CMD).filter(c => /^[a-z]\w*$/.test(c) && (!PKG[c] || this.installed.has(c))).sort(), w = 13, n = Math.max(1, this.cols / w | 0); for (let i = 0; i < L.length; i += n) io.out(L.slice(i, i + n).map(x => x.padEnd(w)).join('').trimEnd() + '\n'); };
CMD.man = function (a, io) { if (a[0] === '-k') return CMD.apropos.call(this, a.slice(1), io); const n = a.filter(x => !/^\d$/.test(x))[0]; if (!n) { io.err('What manual page do you want?\nFor example, try: man ls\n'); return 1; } const L = this.lib[n]; if (!L) { io.err(`No manual entry for ${n}\n`); return 16; } const s = manText(L); io.out(io.tty ? s : s.replace(/\x1b\[[\d;]*m/g, '')); };
CMD.whatis = function (a, io) { let c = 0; for (const x of a) if (this.lib[x]) io.out(`${x} (1) - ${this.lib[x].about}\n`); else { io.err(`${x}: nothing appropriate.\n`); c = 16; } return c; };
CMD.apropos = function (a, io) { operand(a); const q = a[0].toLowerCase(), h = Object.values(this.lib).filter(L => (L.name + ' ' + L.about).toLowerCase().includes(q)); if (!h.length) { io.err(`${a[0]}: nothing appropriate.\n`); return 16; } io.out(h.map(L => `${(L.name + ' (1)').padEnd(18)} - ${L.about}\n`).join('')); };
CMD.seq = function (a, io) { const o = opt(a.map(x => /^-\d/.test(x) ? '\0' + x : x), 's:w'), v = o._.map(x => +x.replace('\0', '')); if (!v.length || v.some(isNaN)) throw new E(v.length ? `invalid floating point argument: '${a.find(x => isNaN(x))}'` : 'missing operand'); const [f, s, t] = v.length === 1 ? [1, 1, v[0]] : v.length === 2 ? [v[0], 1, v[1]] : v; if (!s) throw new E("invalid Zero increment value: '0'"); const L = []; for (let i = 0, x = f; s > 0 ? x <= t + 1e-9 : x >= t - 1e-9; x = f + ++i * s) { this.tick(); L.push(String(+x.toFixed(8))); } const w = o.w ? Math.max(...L.map(x => x.length)) : 0; if (L.length) io.out(L.map(x => x.padStart(w, '0')).join(o.s ?? '\n') + '\n'); };
CMD.yes = function (a, io) { const s = (a.join(' ') || 'y') + '\n'; io.out(s.repeat(io.tty ? 30 : 1000)); if (io.tty) io.err('(yes prints forever on a real machine. Ctrl+C stops it.)\n'); };
CMD.expr = function (a, io) { if (a.length === 2 && a[0] === 'length') { io.out(a[1].length + '\n'); return; } const v = a.length === 1 ? a[0] : calc(a.map(x => x === '=' ? '==' : x).join(' '), n => { throw new E('non-integer argument', 2); }, true); io.out(v + '\n'); return +(String(v) === '0' || v === ''); };
CMD.bc = function (a, io) { const o = opt(a, 'lq'); let sc = o.l ? 20 : 0; const V = {}; for (const l of slurp(this, o._, io).split(/[\n;]/)) { const s = l.trim(); if (!s || s === 'quit') continue; let m; if (m = /^scale\s*=\s*(\d+)$/.exec(s)) { sc = +m[1]; continue; } if (m = /^([a-z]\w*)\s*=(?!=)(.*)$/.exec(s)) { V[m[1]] = calc(m[2], n => V[n] || 0, false, Math.min(sc, 12)); continue; } const v = calc(s, n => V[n] || 0, false, Math.min(sc, 12)); let t = sc && /[\/]|sqrt/.test(s) ? v.toFixed(Math.min(sc, 12)) : String(+v.toFixed(12)); io.out(t.replace(/^(-?)0\./, '$1.') + '\n'); } };
CMD.time = function (a, io) { const t = performance.now(); if (a.length) this.call(a, io); const d = ((performance.now() - t) / 1000).toFixed(3); io.err(`\nreal\t0m${d}s\nuser\t0m${d}s\nsys\t0m0.000s\n`); return this.code; };
CMD.sleep = function (a, io) { operand(a); if (!/^[\d.]+[smhd]?$/.test(a[0])) throw new E(`invalid time interval '${a[0]}'`); if (io.tty && parseFloat(a[0]) >= 5) io.err('(The playground skips the wait. Add & to run it in the background.)\n'); };
CMD.date = function (a, io) { let t = now(), f, utc = false; for (let i = 0; i < a.length; i++) { if (a[i] === '-d' || a[i] === '--date') t = parseDate(a[++i] || ''); else if (a[i].startsWith('--date=')) t = parseDate(a[i].slice(7)); else if (a[i] === '-u') utc = true; else if (a[i] === '-I') f = '%Y-%m-%d'; else if (a[i][0] === '+') f = a[i].slice(1); else throw new E(`invalid date '${a[i]}'`); } let d = new Date(t); if (utc) d = new Date(t + d.getTimezoneOffset() * 6e4); const off = utc ? 0 : -new Date(t).getTimezoneOffset(), Z = (off < 0 ? '-' : '+') + pad2(Math.abs(off) / 60 | 0) + pad2(Math.abs(off) % 60), h12 = d.getHours() % 12 || 12; const F = { Y: d.getFullYear(), y: pad2(d.getFullYear() % 100), m: pad2(d.getMonth() + 1), d: pad2(d.getDate()), e: String(d.getDate()).padStart(2), H: pad2(d.getHours()), I: pad2(h12), M: pad2(d.getMinutes()), S: pad2(d.getSeconds()), p: d.getHours() < 12 ? 'AM' : 'PM', a: DAY[d.getDay()], A: DAYS[d.getDay()], b: MON[d.getMonth()], B: MONTHS[d.getMonth()], s: Math.floor(t / 1000), u: d.getDay() || 7, w: d.getDay(), j: String(Math.round((new Date(d.getFullYear(), d.getMonth(), d.getDate()) - new Date(d.getFullYear(), 0, 1)) / 864e5) + 1).padStart(3, '0'), z: Z, Z: utc ? 'UTC' : Z, n: '\n', '%': '%' }; F.F = `${F.Y}-${F.m}-${F.d}`; F.T = `${F.H}:${F.M}:${F.S}`; F.R = `${F.H}:${F.M}`; F.D = `${F.m}/${F.d}/${F.y}`; io.out((f ?? '%a %b %e %H:%M:%S %Z %Y').replace(/%([a-zA-Z%])/g, (m, k) => F[k] ?? m) + '\n'); };
CMD.cal = function (a, io) { const d = new Date(), one = (y, m, hl) => { const n = new Date(y, m + 1, 0).getDate(), s = new Date(y, m, 1).getDay(), t = `${MONTHS[m]} ${y}`; let r = [' '.repeat((20 - t.length) >> 1) + t, 'Su Mo Tu We Th Fr Sa'], l = '   '.repeat(s); for (let i = 1; i <= n; i++) { const c = String(i).padStart(2); l += (hl === i && io.tty ? col(7, c) : c) + ' '; if ((s + i) % 7 === 0 || i === n) { r.push(l.trimEnd()); l = ''; } } return r.join('\n') + '\n'; }; const v = a.map(Number); if (v.some(isNaN)) throw new E(`not a valid number: ${a.find(x => isNaN(x))}`); if (v.length === 1) { for (let m = 0; m < 12; m++) io.out(one(v[0], m) + '\n'); } else if (v.length === 2) { if (v[0] < 1 || v[0] > 12) throw new E(`${v[0]} is not a month number (1..12)`); io.out(one(v[1], v[0] - 1)); } else io.out(one(d.getFullYear(), d.getMonth(), d.getDate())); };

/* users and permissions */
CMD.whoami = function (a, io) { io.out(this.user + '\n'); };
CMD.id = function (a, io) { const o = opt(a, 'ugnG'), u = o._[0] || this.user, p = this.pw().find(x => x[0] === u); if (!p) throw new E(`'${u}': no such user`); const G = this.groups(u); if (o.u) io.out((o.n ? u : p[2]) + '\n'); else if (o.g) io.out((o.n ? G[0] : p[3]) + '\n'); else if (o.G) io.out(G.map(g => o.n ? g : this.gid(g)).join(' ') + '\n'); else io.out(`uid=${p[2]}(${u}) gid=${p[3]}(${G[0]}) groups=${G.map(g => `${this.gid(g)}(${g})`).join(',')}\n`); };
CMD.groups = function (a, io) { const u = a[0] || this.user; if (!this.pw().some(x => x[0] === u)) throw new E(`'${u}': no such user`); io.out((a[0] ? u + ' : ' : '') + this.groups(u).join(' ') + '\n'); };
CMD.who = function (a, io) { io.out(`learner  pts/0        ${shortDate(this.boot)} (192.0.2.10)\nmaya     pts/1        ${shortDate(this.boot - 36e5)} (192.0.2.11)\n`); }; CMD.users = (a, io) => io.out('learner maya\n');
CMD.w = function (a, io) { CMD.uptime.call(this, [], io); io.out('USER     TTY      FROM           IDLE   WHAT\nlearner  pts/0    192.0.2.10     0.00s  w\nmaya     pts/1    192.0.2.11     12:04  python3 train.py\n'); };
CMD.last = function (a, io) { io.out(`learner  pts/0   192.0.2.10   ${shortDate(this.boot)}   still logged in\nmaya     pts/1   192.0.2.11   ${shortDate(this.boot - 36e5)}   still logged in\nreboot   system boot  6.8.0   ${shortDate(this.boot - 72e5)}   still running\n`); };
CMD.chmod = function (a, io) { const o = { _: [] }; for (const x of a) if (x === '-R' || x === '--recursive') o.R = 1; else if (x === '-v') o.v = 1; else o._.push(x); operand(o._); const [m, ...fs] = o._; if (!fs.length) throw new E(`missing operand after '${m}'`); const calcm = n => { if (/^[0-7]{1,4}$/.test(m)) return parseInt(m, 8); let v = n.m; for (const c of m.split(',')) { const p = /^([ugoa]*)([-+=])([rwxXst]*)$/.exec(c); if (!p) throw new E(`invalid mode: '${m}'`); const who = p[1] === '' || p[1].includes('a') ? 'ugo' : p[1]; let b = 0; for (const k of p[3]) b |= { r: 4, w: 2, x: 1, X: n.t === 'd' || n.m & 0o111 ? 1 : 0 }[k] || 0; for (const w of who) { const s = { u: 6, g: 3, o: 0 }[w]; if (p[2] === '+') v |= b << s; else if (p[2] === '-') v &= ~(b << s); else v = v & ~(7 << s) | b << s; } if (p[3].includes('t')) v = p[2] === '-' ? v & ~0o1000 : v | 0o1000; if (p[3].includes('s')) for (const w of who) if (w !== 'o') { const k = w === 'u' ? 0o4000 : 0o2000; v = p[2] === '-' ? v & ~k : v | k; } } return v; }; for (const f of fs) { const go = (p, n) => { if (!n) return; if (this.user !== 'root' && n.u !== this.user) throw new E(`changing permissions of '${p}': Operation not permitted`); n.m = calcm(n); if (o.v) io.out(`mode of '${p}' changed to ${n.m.toString(8).padStart(4, '0')} (${this.mode(n).slice(1)})\n`); }; let n; try { n = this.must(f); } catch (e) { throw new E(`cannot access '${e.message.replace(/: ([^:]*)$/, "': $1")}`); } if (o.R && n.t === 'd') this.walk(f, go); else go(f, n); } };
CMD.chown = CMD.chgrp = function (a, io, name) { const o = opt(a, 'Rv', { recursive: 'R' }); operand(o._, 2); const [s, ...fs] = o._; let [u, g] = name === 'chgrp' ? ['', s] : s.split(/[:.]/); if (u && !this.pw().some(x => x[0] === u)) throw new E(`invalid user: '${s}'`); if (g === '' && s.endsWith(':')) g = this.groups(u)[0]; if (g && !this.gr().some(x => x[0] === g)) throw new E(`invalid group: '${g}'`); for (const f of fs) { const go = (p, n) => { if (!n) return; if (this.user !== 'root' && !(name === 'chgrp' && n.u === this.user && this.groups(this.user).includes(g))) throw new E(`changing ${name === 'chgrp' ? 'group' : 'ownership'} of '${p}': Operation not permitted`); if (u) n.u = u; if (g) n.g = g; }; const n = this.must(f); if (o.R && n.t === 'd') this.walk(f, go); else go(f, n); } };
Shell.prototype.as = function (u, f) { const k = this.user; this.user = u; try { return f(); } finally { this.user = k; } };
CMD.sudo = function (a, io) { if (!a.length) throw new E('usage: sudo [-u user] command'); if (this.user !== 'root' && !this.groups(this.user).includes('sudo')) throw new E(`${this.user} is not in the sudoers file.`); let u = 'root'; if (a[0] === '-u') { u = a[1]; a = a.slice(2); if (!this.pw().some(x => x[0] === u)) throw new E(`unknown user ${u}`); } if (a[0] === '-l') return void io.out(`User ${this.user} may run the following commands on linuxlab:\n    (ALL : ALL) ALL\n`); if (a[0] === '-i' || a[0] === '-s') return CMD.su.call(this, ['-', u], { ...io, root: 1 }); if (a[0] === 'su') return CMD.su.call(this, a.slice(1), { ...io, root: 1 }); if (a[0] === 'cd') { io.err('sudo: cd: command not found\n(cd is built into the shell, so sudo cannot run it. Try sudo -i first.)\n'); return 1; } return this.as(u, () => this.call(a, io)); };
CMD.su = function (a, io) { const login = a[0] === '-' || a[0] === '-l', u = (login ? a[1] : a[0]) || 'root'; if (!this.pw().some(x => x[0] === u)) throw new E(`user ${u} does not exist`); if (this.user !== 'root' && !io.root) throw new E(`Authentication failure\n(Only root can switch without the password. Try: sudo su - ${u})`); this.stack.push({ user: this.user, cwd: this.cwd }); this.user = u; this.vars.USER = u; this.vars.HOME = this.home; if (login) this.cwd = this.get(this.home)?.t === 'd' ? this.home : '/'; };
CMD.useradd = CMD.adduser = function (a, io, name) { needRoot(this, `${DENY}.\nuseradd: cannot lock /etc/passwd; try again later.`); const o = opt(a, 'mrs:G:g:d:c:u:M', { 'create-home': 'm', shell: 's', groups: 'G' }); operand(o._); const u = o._[0]; if (!/^[a-z_][\w-]*$/.test(u)) throw new E(`invalid user name '${u}'`); if (this.pw().some(x => x[0] === u)) throw new E(`user '${u}' already exists`, 9); const id = o.u || Math.max(1000, ...this.pw().map(x => +x[2]).filter(x => x < 60000)) + 1, e = this.root.c.etc.c, h = o.d || '/home/' + u; for (const g of (o.G || '').split(',').filter(Boolean)) if (!this.gr().some(x => x[0] === g)) throw new E(`group '${g}' does not exist`, 6); e.passwd.c += `${u}:x:${id}:${id}:${o.c || ''}:${h}:${o.s || (name === 'adduser' ? '/bin/bash' : '/bin/sh')}\n`; e.group.c += `${u}:x:${id}:\n`; e.shadow.c += `${u}:!:20000:0:99999:7:::\n`; if (o.G) for (const g of o.G.split(',')) addTo(this, u, g); if (o.m || name === 'adduser') this.put(h, D({ '.bashrc': Fi('# .bashrc\n', { u, g: u }) }, { u, g: u, m: 0o750 })); if (name === 'adduser') io.out(`Adding user \`${u}' ...\nCreating home directory \`${h}' ...\n`); };
function addTo(sh, u, g) { const f = sh.root.c.etc.c.group; f.c = unl(lines(f.c).map(l => { const p = l.split(':'); if (p[0] === g) { const m = (p[3] || '').split(',').filter(Boolean); if (!m.includes(u)) m.push(u); p[3] = m.join(','); } return p.join(':'); })); }
CMD.usermod = function (a) { needRoot(this, `${DENY}.`); const o = opt(a, 'aG:s:d:l:LU', { append: 'a', groups: 'G', shell: 's' }); operand(o._); const u = o._[0], e = this.root.c.etc.c; if (!this.pw().some(x => x[0] === u)) throw new E(`user '${u}' does not exist`, 6); if (o.G) { const L = o.G.split(','); for (const g of L) if (!this.gr().some(x => x[0] === g)) throw new E(`group '${g}' does not exist`, 6); if (!o.a) e.group.c = unl(lines(e.group.c).map(l => { const p = l.split(':'); p[3] = (p[3] || '').split(',').filter(x => x && x !== u).join(','); return p.join(':'); })); L.forEach(g => addTo(this, u, g)); } if (o.s) e.passwd.c = unl(lines(e.passwd.c).map(l => { const p = l.split(':'); if (p[0] === u) p[6] = o.s; return p.join(':'); })); };
CMD.userdel = CMD.deluser = function (a) { needRoot(this, `${DENY}.`); const o = opt(a, 'rf', { remove: 'r' }); operand(o._); const u = o._[0], h = this.homeOf(u), e = this.root.c.etc.c; if (!h) throw new E(`user '${u}' does not exist`, 6); if (u === 'root' || u === 'learner') throw new E(`user ${u} is currently used by process 1`, 8); for (const k of ['passwd', 'shadow', 'group']) e[k].c = unl(lines(e[k].c).filter(l => l.split(':')[0] !== u).map(l => { if (k !== 'group') return l; const p = l.split(':'); p[3] = (p[3] || '').split(',').filter(x => x && x !== u).join(','); return p.join(':'); })); if (o.r && this.get(h)) this.drop(h); };
CMD.groupadd = function (a) { needRoot(this, `${DENY}.`); operand(a); const g = a[a.length - 1]; if (this.gr().some(x => x[0] === g)) throw new E(`group '${g}' already exists`, 9); this.root.c.etc.c.group.c += `${g}:x:${Math.max(1100, ...this.gr().map(x => +x[2]).filter(x => x < 60000)) + 1}:\n`; };
CMD.groupdel = function (a) { needRoot(this, `${DENY}.`); operand(a); if (!this.gr().some(x => x[0] === a[0])) throw new E(`group '${a[0]}' does not exist`, 6); const f = this.root.c.etc.c.group; f.c = unl(lines(f.c).filter(l => l.split(':')[0] !== a[0])); };
CMD.passwd = function (a, io) { const u = a.filter(x => x[0] !== '-')[0] || this.user; if (u !== this.user && this.user !== 'root') throw new E(`You may not view or modify password information for ${u}.`); if (!this.homeOf(u)) throw new E(`user '${u}' does not exist`); io.out(`Changing password for ${u}.\n(The playground never asks for passwords. A real system prompts you to type the new one twice.)\npasswd: password updated successfully\n`); };

/* processes and services */
Shell.prototype.plist = function () { const L = [...this.procs]; if (this.svc.nginx.on) L.push({ pid: 901, u: 'root', cpu: 0, mem: 0.2, cmd: 'nginx: master process /usr/sbin/nginx', ni: 0 }); return L.sort((x, y) => x.pid - y.pid); };
CMD.ps = function (a, io) { const s = a.join('').replace(/-/g, ''), L = [...this.plist(), { pid: this.nextPid + 7, u: this.user, cpu: 0, mem: 0.1, cmd: 'ps ' + a.join(' '), ni: 0 }], ui = a.indexOf('-u'), m = ui >= 0 ? L.filter(p => p.u === a[ui + 1]) : L; const t = a.find(x => x.startsWith('--sort')); if (t) { const k = /mem/.test(t) ? 'mem' : 'cpu', d = /=-/.test(t) ? -1 : 1; m.sort((x, y) => d * (x[k] - y[k])); } if (/^aux/.test(s)) io.out(table([['USER', 'PID', '%CPU', '%MEM', 'STAT', 'COMMAND'], ...m.map(p => [p.u, p.pid, p.cpu.toFixed(1), p.mem.toFixed(1), p.cpu > 1 ? 'R' : 'S', p.cmd])], [1, 2, 3])); else if (/^ef|^e/.test(s)) io.out(table([['UID', 'PID', 'PPID', 'STIME', 'CMD'], ...m.map(p => [p.u, p.pid, p.pid === 1 ? 0 : 1, shortDate(this.boot).slice(-5), p.cmd])], [1, 2])); else io.out(table([['PID', 'TTY', 'TIME', 'CMD'], ...m.filter(p => ui >= 0 || (p.u === this.user && (p.cmd === '-bash' || p.pid >= 2301))).map(p => [p.pid, 'pts/0', '00:00:00', p.cmd.replace(/^-/, '').split(' ')[0]])], [0])); };
CMD.top = CMD.htop = function (a, io) { const L = this.plist().sort((x, y) => y.cpu - x.cpu); io.out(`top - ${new Date().toTimeString().slice(0, 8)} up 2:14,  2 users,  load average: 0.24, 0.18, 0.11\nTasks: ${L.length} total,   1 running, ${L.length - 1} sleeping\n%Cpu(s): ${Math.min(99, L.reduce((s, p) => s + p.cpu, 0)).toFixed(1)} us,  0.8 sy, 86.0 id\nMiB Mem :  3934.0 total,  1500.2 free,  1246.0 used,  1187.8 buff/cache\n\n` + table([['PID', 'USER', '%CPU', '%MEM', 'COMMAND'], ...L.map(p => [p.pid, p.u, p.cpu.toFixed(1), p.mem.toFixed(1), p.cmd])], [0, 2, 3])); if (io.tty) io.err('(One snapshot. The real top keeps refreshing until you press q.)\n'); };
const SIGS = { 1: 'HUP', 2: 'INT', 3: 'QUIT', 9: 'KILL', 15: 'TERM', 18: 'CONT', 19: 'STOP' };
Shell.prototype.sig = function (p, s) { if (this.user !== 'root' && p.u !== this.user) throw new E(`(${p.pid}) - Operation not permitted`); if (p.pid === 1) throw new E('(1) - Operation not permitted'); if (p.pid === 1502) { if (s === 'KILL') throw new E('that is your own shell, so the playground protects it'); return; } const j = this.jobs.find(x => x.pid === p.pid); if (s === 'STOP') { if (j) j.st = 'Stopped'; return; } if (s === 'CONT') { if (j) j.st = 'Running'; return; } this.procs = this.procs.filter(x => x !== p && x.pid !== p.pid); this.jobs = this.jobs.filter(x => x.pid !== p.pid); if (p.pid === 901) this.svc.nginx.on = false; };
const sigArg = a => { let s = 'TERM'; a = a.filter((x, i) => { const m = /^-(?:SIG)?([A-Z]+|\d+)$/.exec(x); if (m) { s = SIGS[m[1]] || m[1]; return false; } return true; }); if (a[0] === '-s') { s = a[1].replace('SIG', ''); a = a.slice(2); } return [s, a]; };
CMD.kill = function (a, io) { if (a[0] === '-l') return void io.out(Object.entries(SIGS).map(([k, v]) => `${k.padStart(2)}) SIG${v}\n`).join('')); const [s, r] = sigArg(a); if (!r.length) throw new E('usage: kill [-s sigspec | -signum] pid | jobspec ...', 2); for (const x of r) { let p; if (x[0] === '%') { const j = this.jobs.find(j => j.id === +x.slice(1)); if (!j) throw new E(`${x}: no such job`); p = this.procs.find(q => q.pid === j.pid); } else { if (!/^\d+$/.test(x)) throw new E(`${x}: arguments must be process or job IDs`); p = this.plist().find(q => q.pid === +x); } if (!p) throw new E(`(${x}) - No such process`); this.sig(p, s); } };
CMD.pkill = CMD.killall = function (a, io, name) { const [s, r] = sigArg(a.filter(x => x !== '-f')); operand(r); const L = this.plist().filter(p => name === 'killall' ? p.cmd.split(' ')[0].split('/').pop() === r[0] : p.cmd.includes(r[0])); if (!L.length) { if (name === 'killall') io.err(`${r[0]}: no process found\n`); return 1; } L.forEach(p => this.sig(p, s)); };
CMD.pgrep = function (a, io) { const o = opt(a, 'lafu:'); const L = this.plist().filter(p => (!o._[0] || p.cmd.includes(o._[0])) && (!o.u || p.u === o.u)); io.out(L.map(p => p.pid + (o.a ? ' ' + p.cmd : o.l ? ' ' + p.cmd.split(' ')[0] : '') + '\n').join('')); return +!L.length; };
CMD.pidof = function (a, io) { const L = this.plist().filter(p => p.cmd.split(' ')[0].split('/').pop().replace(/[-:]/g, '') === a[0]); if (!L.length) return 1; io.out(L.map(p => p.pid).join(' ') + '\n'); };
CMD.jobs = function (a, io) { this.jobs.forEach((j, i) => io.out(`[${j.id}]${i === this.jobs.length - 1 ? '+' : '-'}  ${j.st.padEnd(23)} ${j.cmd}${j.st === 'Running' ? ' &' : ''}\n`)); };
Shell.prototype.job = function (a) { const j = a[0] ? this.jobs.find(x => x.id === +a[0].replace('%', '')) : this.jobs[this.jobs.length - 1]; if (!j) throw new E(`${a[0] || 'current'}: no such job`); return j; };
CMD.fg = function (a, io) { const j = this.job(a); io.out(j.cmd + '\n'); this.procs = this.procs.filter(p => p.pid !== j.pid); this.jobs = this.jobs.filter(x => x !== j); io.err('(Brought to the foreground and finished. On a real machine you would wait, or press Ctrl+Z to pause it.)\n'); };
CMD.bg = function (a, io) { const j = this.job(a); j.st = 'Running'; io.out(`[${j.id}]+ ${j.cmd} &\n`); }; CMD.wait = function () { this.jobs = []; this.procs = this.procs.filter(p => !/^sleep/.test(p.cmd)); };
CMD.nohup = function (a, io) { operand(a); io.err("nohup: ignoring input and appending output to 'nohup.out'\n"); let s = ''; this.call(a, { ...io, out: x => s += x, tty: false }); this.write('nohup.out', s, true); return this.code; };
CMD.nice = function (a, io) { if (!a.length) return void io.out('0\n'); if (a[0] === '-n') a = a.slice(2); else if (/^-\d+$/.test(a[0])) a = a.slice(1); return this.call(a, io); };
CMD.renice = function (a, io) { const v = a[0] === '-n' ? a.slice(1) : a, n = +v[0], pid = +v[v.length - 1], p = this.procs.find(x => x.pid === pid); if (!p) throw new E(`failed to get priority for ${pid} (process ID): No such process`); if (this.user !== 'root' && (p.u !== this.user || n < p.ni)) throw new E(`failed to set priority for ${pid} (process ID): ${DENY}`); io.out(`${pid} (process ID) old priority ${p.ni}, new priority ${n}\n`); p.ni = n; };
CMD.timeout = function (a, io) { operand(a, 2); if (a[1] === 'sleep' && parseFloat(a[2]) > parseFloat(a[0])) return 124; return this.call(a.slice(1), io); };
CMD.watch = function (a, io) { const o = a[0] === '-n' ? a.slice(2) : a; operand(o); io.out(`Every ${a[0] === '-n' ? a[1] : 2}.0s: ${o.join(' ')}\n\n`); this.run(parse(o.join(' ')), io); if (io.tty) io.err('(Shown once. The real watch repeats until you press Ctrl+C.)\n'); return this.code; };
CMD.systemctl = function (a, io) { const [c, u0] = a.filter(x => x[0] !== '-'), u = (u0 || '').replace(/\.service$/, ''), s = Object.hasOwn(this.svc, u) && this.svc[u], now_ = a.includes('--now'); if (!c || c === 'list-units') return void io.out(table([['UNIT', 'LOAD', 'ACTIVE', 'SUB', 'DESCRIPTION'], ...Object.entries(this.svc).filter(([, v]) => v.on || a.includes('--all')).map(([k, v]) => [k + '.service', 'loaded', v.on ? 'active' : 'inactive', v.on ? 'running' : 'dead', v.d])])); if (c === 'list-unit-files') return void io.out(table([['UNIT FILE', 'STATE'], ...Object.entries(this.svc).map(([k, v]) => [k + '.service', v.en ? 'enabled' : 'disabled'])])); if (c === 'daemon-reload') return needRoot(this, 'Access denied'); if (!u) throw new E('Too few arguments.'); if (!s) { io.err(c === 'status' ? `Unit ${u}.service could not be found.\n` : `Failed to ${c} ${u}.service: Unit ${u}.service not found.\n`); return c === 'status' ? 4 : 5; }
  if (c === 'status') { const g = io.tty ? x => col(s.on ? '1;32' : '1', x) : x => x; io.out(`${g(s.on ? '●' : '○')} ${u}.service - ${s.d}\n     Loaded: loaded (/lib/systemd/system/${u}.service; ${s.en ? 'enabled' : 'disabled'})\n     Active: ${g(s.on ? 'active (running)' : 'inactive (dead)')}\n`); return s.on ? 0 : 3; } if (c === 'is-active') { io.out((s.on ? 'active' : 'inactive') + '\n'); return s.on ? 0 : 3; } if (c === 'is-enabled') { io.out((s.en ? 'enabled' : 'disabled') + '\n'); return +!s.en; }
  if (!['start', 'stop', 'restart', 'reload', 'enable', 'disable'].includes(c)) throw new E(`Unknown command verb ${c}.`); needRoot(this, `Failed to ${c} ${u}.service: Access denied\n(Service changes need root. Try sudo.)`); if (c === 'start' || c === 'restart') s.on = true; if (c === 'stop') s.on = false; if (c === 'enable') { if (!s.en) io.err(`Created symlink /etc/systemd/system/multi-user.target.wants/${u}.service → /lib/systemd/system/${u}.service.\n`); s.en = true; if (now_) s.on = true; } if (c === 'disable') { s.en = false; if (now_) s.on = false; } };
CMD.service = function (a, io) { operand(a, 2); return CMD.systemctl.call(this, [a[1], a[0]], io); };
CMD.journalctl = function (a, io) { const o = opt(a, 'u:n:fxebkp:', { unit: 'u', lines: 'n', since: 'S', 'no-pager': 'x' }); let L = lines(this.root.c.var?.c.log?.c.syslog?.c || ''); if (o.u) L = L.filter(l => l.includes(o.u.replace('.service', ''))); if (o.k) L = L.filter(l => l.includes('kernel')); if (o.n) L = L.slice(-o.n); io.out(L.length ? unl(L) : '-- No entries --\n'); };
CMD.dmesg = (a, io) => io.out('[    0.000000] Linux version 6.8.0-lab (simulated)\n[    0.412031] Memory: 4028416K available\n[    1.203311] EXT4-fs (sda1): mounted filesystem\n[    2.880102] eth0: link up, 1000Mbps, full duplex\n[  134.002195] usb 1-1: new high-speed USB device\n');
CMD.crontab = function (a, io) { const u = this.user; if (a[0] === '-l') { if (!this.cron[u]) { io.err(`no crontab for ${u}\n`); return 1; } io.out(this.cron[u]); } else if (a[0] === '-r') delete this.cron[u]; else if (a[0] === '-e') this.ev.edit = { cron: true, path: `crontab for ${u}`, text: this.cron[u] || '# minute hour day month weekday command\n' }; else if (a[0]) this.cron[u] = a[0] === '-' ? stdin(io) : this.read(a[0]); else throw new E('usage: crontab [-l | -e | -r | file]'); };

/* system information */
CMD.uname = (a, io) => { const o = opt(a, 'asrnmpo', { all: 'a' }); io.out(o.a ? 'Linux linuxlab 6.8.0-lab #1 SMP x86_64 GNU/Linux\n' : ([['s', 'Linux'], ['n', 'linuxlab'], ['r', '6.8.0-lab'], ['m', 'x86_64'], ['p', 'x86_64'], ['o', 'GNU/Linux']].filter(x => o[x[0]]).map(x => x[1]).join(' ') || 'Linux') + '\n'); };
CMD.arch = (a, io) => io.out('x86_64\n'); CMD.nproc = (a, io) => io.out('2\n'); CMD.tty = (a, io) => io.out('/dev/pts/0\n');
CMD.hostname = (a, io) => io.out(a[0] === '-I' ? '192.0.2.15\n' : 'linuxlab\n');
CMD.hostnamectl = (a, io) => io.out(' Static hostname: linuxlab\nOperating System: Linux Lab 24.04 (simulated)\n          Kernel: Linux 6.8.0-lab\n    Architecture: x86-64\n');
CMD.timedatectl = function (a, io) { io.out(`      Local time: ${new Date().toString().slice(0, 24)}\n       Time zone: ${Intl.DateTimeFormat().resolvedOptions().timeZone}\nNTP service: active\n`); };
CMD.uptime = function (a, io) { const m = 134 + ((now() - this.boot) / 6e4 | 0); io.out(a[0] === '-p' ? `up ${m / 60 | 0} hours, ${m % 60} minutes\n` : ` ${new Date().toTimeString().slice(0, 8)} up ${m / 60 | 0}:${pad2(m % 60)},  2 users,  load average: 0.24, 0.18, 0.11\n`); };
CMD.free = function (a, io) { const o = opt(a, 'hmgbk'), f = k => o.h ? human(k * 1024) + 'i' : o.m ? k >> 10 : o.g ? k >> 20 : k; io.out(table([['', 'total', 'used', 'free', 'shared', 'buff/cache', 'available'], ['Mem:', ...[4028416, 1275904, 1536200, 20480, 1216312, 2752512].map(f)], ['Swap:', ...[2097152, 0, 2097152].map(f)]], [1, 2, 3, 4, 5, 6])); };
CMD.lscpu = (a, io) => io.out('Architecture:        x86_64\nCPU(s):              2\nModel name:          Simulated CPU @ 2.40GHz\nThread(s) per core:  1\nCore(s) per socket:  2\n');
CMD.lsblk = function (a, io) { const m = this.mounts.some(x => x[1] === '/mnt/data') ? '/mnt/data' : ''; io.out(`NAME   MAJ:MIN RM  SIZE RO TYPE MOUNTPOINTS\nsda      8:0    0   42G  0 disk \n├─sda1   8:1    0   40G  0 part /\n└─sda2   8:2    0    2G  0 part [SWAP]\nsdb      8:16   0  100G  0 disk \n└─sdb1   8:17   0  100G  0 part ${m}\n`); };
CMD.mount = function (a, io) { const o = opt(a, 'at:o:'); if (!o._.length && !o.a) return void io.out(this.mounts.map(([d, p, t]) => `${d} on ${p} type ${t} (rw,relatime)\n`).join('')); needRoot(this, 'must be superuser to use mount.'); const [d, p] = o.a ? ['/dev/sdb1', '/mnt/data'] : o._; if (d !== '/dev/sdb1') throw new E(`${p || d}: special device ${d} does not exist.`); if (p && this.must(p).t !== 'd') throw new E(`${p}: mount point is not a directory.`); if (this.mounts.some(m => m[0] === d)) { if (o.a) return; throw new E(`${d} already mounted.`); } this.mounts.push([d, this.abs(p || '/mnt/data'), 'ext4']); };
CMD.umount = function (a) { operand(a); needRoot(this, `${a[0]}: must be superuser to unmount.`); const p = this.abs(a[0]), i = this.mounts.findIndex(m => m[0] === p || m[1] === p); if (i < 0) throw new E(`${a[0]}: not mounted.`); if (this.mounts[i][1] === '/') throw new E('/: target is busy.'); this.mounts.splice(i, 1); };
CMD.lsof = function (a, io) { io.out('COMMAND  PID USER   FD  TYPE NODE NAME\nsshd     880 root   3u  IPv4  TCP *:22 (LISTEN)\n' + (this.svc.nginx.on ? 'nginx    901 root   6u  IPv4  TCP *:80 (LISTEN)\n' : '')); };

/* archives */
const pack = (sh, ps) => ps.map(p => [p.replace(/^\/+/, '').replace(/\/$/, ''), sh.copy(sh.must(p))]);
const names = (L, f) => { const go = (p, n) => { f(p + (n.t === 'd' ? '/' : ''), n); if (n.t === 'd') Object.keys(n.c).sort().forEach(k => go(p + '/' + k, n.c[k])); }; L.forEach(([p, n]) => go(p, n)); };
CMD.tar = function (a, io) {
  a = [...a]; if (a[0] && a[0][0] !== '-') a[0] = '-' + a[0]; const o = opt(a, 'cxtvzjJf:C:', { create: 'c', extract: 'x', list: 't', verbose: 'v', gzip: 'z', file: 'f', directory: 'C' }); if (!(o.c || o.x || o.t)) throw new E("You must specify one of the '-ctx' options", 2); if (!o.f) throw new E('Refusing to read or write archive contents to terminal (use -f FILE)', 2); const base = this.cwd;
  if (o.c) { if (!o._.length) throw new E('Cowardly refusing to create an empty archive', 2); if (o._.some(p => p[0] === '/')) io.err("tar: Removing leading `/' from member names\n"); const out = this.abs(o.f); let L; try { if (o.C) this.cwd = this.abs(o.C); L = pack(this, o._); } finally { this.cwd = base; } let sz = 0; names(L, (p, n) => { sz += 512 + (n.t === 'd' ? 0 : this.size(n)); if (o.v) io.out(p + '\n'); }); const n = this.write(out, (o.z || o.j || o.J ? ARC : 'TAR\0') + JSON.stringify(L)); n.sz = Math.ceil(o.z || o.j || o.J ? sz * 0.35 : sz + 1024); return; }
  const s = this.read(o.f); let L; if (s.startsWith(ARC)) L = s.slice(ARC.length); else if (s.startsWith('TAR\0')) L = s.slice(4); else throw new E('This does not look like a tar archive\ntar: Exiting with failure status due to previous errors', 2); L = JSON.parse(L); if (o.t) return names(L, (p, n) => io.out((o.v ? `${this.mode(n)} ${n.u}/${n.g} ${String(this.size(n)).padStart(8)} ` : '') + p + '\n'));
  try { if (o.C) { this.must(o.C); this.cwd = this.abs(o.C); } this.extract(L); if (o.v) names(L, p => io.out(p + '\n')); } finally { this.cwd = base; }
};
Shell.prototype.extract = function (L) { for (const [p, n] of L) { const { dir } = this.up(p); if (!this.get(dir)) CMD.mkdir.call(this, ['-p', dir], { out() {}, err() {} }); const own = x => { x.u = this.user; x.g = this.groups(this.user)[0]; if (x.t === 'd') Object.values(x.c).forEach(own); return x; }; const e = this.get(p); if (e && e.t === 'd' && n.t === 'd') Object.assign(e.c, own(n).c); else this.put(p, own(n)); } };
CMD.gzip = CMD.gunzip = CMD.zcat = CMD.bzip2 = CMD.xz = function (a, io, name) { const o = opt(a, 'dkv123456789cl', { keep: 'k', decompress: 'd' }); operand(o._); const x = { bzip2: '.bz2', xz: '.xz' }[name] || '.gz', un = o.d || name === 'gunzip' || name === 'zcat'; for (const f of o._) { const n = this.must(f), s = this.read(f); if (un) { if (!s.startsWith(GZ) && !s.startsWith(ARC)) throw new E(`${f}: not in ${name === 'xz' ? 'xz' : 'gzip'} format`); const t = s.startsWith(ARC) ? 'TAR\0' + s.slice(ARC.length) : JSON.parse(s.slice(GZ.length)); if (name === 'zcat' || o.c) { io.out(t); continue; } this.write(f.replace(/\.(gz|bz2|xz)$/, ''), t); if (!o.k) this.drop(f); } else { if (f.endsWith(x)) throw new E(`${f} already has ${x} suffix -- unchanged`); const z = this.write(f + x, s.startsWith('TAR\0') ? ARC + s.slice(4) : GZ + JSON.stringify(s)); z.sz = Math.ceil(this.size(n) * 0.38) + 28; if (!o.k) this.drop(f); if (o.v) io.err(`${f}:\t 62.0% -- replaced with ${f}${x}\n`); } } };
CMD.zip = function (a, io) { const o = opt(a, 'rq'); operand(o._, 2); const [z0, ...fs] = o._, z = z0.endsWith('.zip') ? z0 : z0 + '.zip', L = pack(this, fs); if (!o.r) L.forEach(x => { if (x[1].t === 'd') x[1].c = {}; }); let sz = 0; names(L, (p, n) => { sz += n.t === 'd' ? 30 : this.size(n); if (!o.q) io.out(`  adding: ${p} (${n.t === 'd' ? 'stored 0%' : 'deflated 62%'})\n`); }); this.write(z, ZIP + JSON.stringify(L)).sz = Math.ceil(sz * 0.4) + 100; };
CMD.unzip = function (a, io) { const o = opt(a, 'lqod:'); operand(o._); const s = this.read(o._[0]); if (!s.startsWith(ZIP)) throw new E('End-of-central-directory signature not found. This is not a zip file.', 9); const L = JSON.parse(s.slice(4)); io.out(`Archive:  ${o._[0]}\n`); if (o.l) return names(L, (p, n) => io.out(`${String(n.t === 'd' ? 0 : this.size(n)).padStart(9)}  ${p}\n`)); const k = this.cwd; try { if (o.d) { CMD.mkdir.call(this, ['-p', o.d], io); this.cwd = this.abs(o.d); } this.extract(L); if (!o.q) names(L, (p, n) => io.out(`  ${n.t === 'd' ? 'creating' : 'inflating'}: ${p}\n`)); } finally { this.cwd = k; } };

/* network (simulated: only example.com, example.org, api.example.com, files.example.com and localhost) */
const hostOf = u => u.replace(/^\w+:\/\//, '').split(/[\/:?]/)[0].replace(/^www\./, '');
Shell.prototype.fetch = function (u) { const h = hostOf(u); if (h === 'localhost' || h === '127.0.0.1' || h === 'linuxlab') { if (!this.svc.nginx.on) throw new E(`(7) Failed to connect to ${h} port 80: Connection refused\n(Nothing is listening. Start a web server with: sudo systemctl start nginx)`, 7); const p = '/var/www/html' + (u.replace(/^\w+:\/\//, '').replace(/^[^\/]*/, '') || '/').replace(/\/$/, '/index.html'); const n = this.as('root', () => this.get(p)); return n && n.t === 'f' ? { s: 200, b: n.c } : { s: 404, b: '<h1>404 Not Found</h1>\n' }; } if (!SITES[h]) throw new E(`(6) Could not resolve host: ${h}\n(The playground has no real internet. Try example.com or api.example.com.)`, 6); return { s: 200, b: SITES[h] }; };
CMD.curl = function (a, io) { const o = opt(a, 'sSLIiOo:fX:d:H:vkA:u:', { silent: 's', location: 'L', head: 'I', output: 'o', request: 'X', data: 'd', header: 'H' }); if (!o._.length) throw new E('(2) no URL specified', 2); const u = o._[0], r = this.fetch(u), h = `HTTP/1.1 ${r.s} ${r.s === 200 ? 'OK' : 'Not Found'}\nServer: nginx\nContent-Type: ${r.b[0] === '{' ? 'application/json' : 'text/html'}\nContent-Length: ${r.b.length}\n\n`; if (o.I) return void io.out(h); const f = o.o || (o.O && u.split('/').pop()); if (f) { this.write(f, r.b); if (!o.s) io.err(`100  ${r.b.length}  100  ${r.b.length}    0     0  saved to ${f}\n`); } else io.out((o.i ? h : '') + r.b); };
CMD.wget = function (a, io) { const o = opt(a, 'qO:cP:'); if (!o._.length) throw new E('missing URL'); const u = o._[0]; let r; try { r = this.fetch(u); } catch (e) { throw new E(e.message.replace(/^\(\d\) (Could not resolve host: )?/, (m, x) => x ? 'unable to resolve host address ' : ''), 4); } if (o.O === '-') return void io.out(r.b); const f = o.O || (o.P ? o.P + '/' : '') + (u.replace(/^\w+:\/\//, '').split('/').slice(1).pop() || 'index.html'); this.write(f, r.b); if (!o.q) io.err(`Resolving ${hostOf(u)}... ${IPS[hostOf(u)]}\nHTTP request sent, awaiting response... 200 OK\nLength: ${r.b.length}\nSaving to: '${f}'\n\n'${f}' saved [${r.b.length}/${r.b.length}]\n`); };
CMD.ping = function (a, io) { const o = opt(a, 'c:i:'); operand(o._); const h = o._[0], ip = IPS[h] || (/^\d+(\.\d+){3}$/.test(h) && h); if (!ip) throw new E(`${h}: Name or service not known`, 2); const n = Math.min(+o.c || 4, 20); io.out(`PING ${h} (${ip}) 56(84) bytes of data.\n`); for (let i = 1; i <= n; i++) io.out(`64 bytes from ${ip}: icmp_seq=${i} ttl=57 time=${(11 + i * 7 % 5 + 0.3).toFixed(1)} ms\n`); io.out(`\n--- ${h} ping statistics ---\n${n} packets transmitted, ${n} received, 0% packet loss\n`); };
CMD.ip = function (a, io) { const s = a.filter(x => x[0] !== '-')[0] || ''; if (/^a/.test(s)) io.out('1: lo: <LOOPBACK,UP,LOWER_UP> mtu 65536\n    inet 127.0.0.1/8 scope host lo\n2: eth0: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500\n    link/ether 02:42:c0:00:02:0f\n    inet 192.0.2.15/24 brd 192.0.2.255 scope global eth0\n'); else if (/^r/.test(s)) io.out('default via 192.0.2.1 dev eth0\n192.0.2.0/24 dev eth0 proto kernel scope link src 192.0.2.15\n'); else if (/^l/.test(s)) io.out('1: lo: <LOOPBACK,UP> state UNKNOWN\n2: eth0: <BROADCAST,MULTICAST,UP> state UP\n'); else throw new E('usage: ip { address | route | link }'); };
CMD.ifconfig = (a, io) => io.out('eth0: flags=4163<UP,BROADCAST,RUNNING,MULTICAST>  mtu 1500\n        inet 192.0.2.15  netmask 255.255.255.0  broadcast 192.0.2.255\n\nlo: flags=73<UP,LOOPBACK,RUNNING>  mtu 65536\n        inet 127.0.0.1  netmask 255.0.0.0\n');
CMD.ss = CMD.netstat = function (a, io) { const R = [['tcp', 'LISTEN', '0.0.0.0:22', 'sshd'], ...(this.svc.nginx.on ? [['tcp', 'LISTEN', '0.0.0.0:80', 'nginx']] : []), ['tcp', 'ESTAB', '192.0.2.15:22', 'sshd']].filter(r => !/l/.test(a.join('')) || r[1] === 'LISTEN'); io.out(table([['Netid', 'State', 'Local Address:Port', 'Process'], ...R])); };
CMD.dig = function (a, io) { const h = a.filter(x => !/^[+@]/.test(x))[0], ip = IPS[h]; if (a.includes('+short')) return void (ip && io.out(ip + '\n')); io.out(`;; QUESTION SECTION:\n;${h}.\t\tIN\tA\n\n` + (ip ? `;; ANSWER SECTION:\n${h}.\t300\tIN\tA\t${ip}\n` : ';; status: NXDOMAIN\n')); };
CMD.nslookup = CMD.host = function (a, io, name) { operand(a); const ip = IPS[a[0]]; if (!ip) { io.out(`** server can't find ${a[0]}: NXDOMAIN\n`); return 1; } io.out(name === 'host' ? `${a[0]} has address ${ip}\n` : `Server:\t\t192.0.2.53\n\nNon-authoritative answer:\nName:\t${a[0]}\nAddress: ${ip}\n`); };
CMD.traceroute = function (a, io) { operand(a); const ip = IPS[a[0]]; if (!ip) throw new E(`${a[0]}: Name or service not known`); io.out(`traceroute to ${a[0]} (${ip}), 30 hops max\n 1  gateway (192.0.2.1)  0.8 ms\n 2  198.51.100.1  6.2 ms\n 3  ${a[0]} (${ip})  11.9 ms\n`); };

/* packages and editors */
CMD.apt = CMD['apt-get'] = function (a, io) { const [c, ...p] = a.filter(x => x[0] !== '-'), root = () => needRoot(this, `Could not open lock file /var/lib/dpkg/lock-frontend - open (13: ${DENY})\nE: Unable to acquire the dpkg frontend lock, are you root?`); if (c === 'update') { root(); this.updated = true; io.out('Hit:1 http://archive.example.org stable InRelease\nReading package lists... Done\nAll packages are up to date.\n'); } else if (c === 'upgrade') { root(); io.out('Reading package lists... Done\n0 upgraded, 0 newly installed, 0 to remove and 0 not upgraded.\n'); } else if (c === 'install') { root(); if (!p.length) throw new E('no package named'); for (const x of p) { if (!PKG[x]) { io.err(`E: Unable to locate package ${x}\n(Packages here: ${Object.keys(PKG).join(', ')})\n`); return 100; } if (this.installed.has(x)) { io.out(`${x} is already the newest version (${PKG[x][0]}).\n`); continue; } io.out(`Reading package lists... Done\nThe following NEW packages will be installed:\n  ${x}\nUnpacking ${x} (${PKG[x][0]}) ...\nSetting up ${x} (${PKG[x][0]}) ...\n`); this.installed.add(x); if (this.root.c.usr) this.root.c.usr.c.bin.c[x] = Fi('\x7fELF', { m: 0o755, sz: 31000 }); } } else if (c === 'remove' || c === 'purge') { root(); for (const x of p) { if (!this.installed.has(x)) { io.out(`Package '${x}' is not installed, so not removed\n`); continue; } this.installed.delete(x); if (this.root.c.usr) delete this.root.c.usr.c.bin.c[x]; io.out(`Removing ${x} (${PKG[x][0]}) ...\n`); } } else if (c === 'search') { for (const [k, v] of Object.entries(PKG)) if ((k + v[1]).includes(p[0] || '')) io.out(`${k}/stable ${v[0]} amd64\n  ${v[1]}\n\n`); } else if (c === 'show') { const v = PKG[p[0]]; if (!v) throw new E(`No packages found`); io.out(`Package: ${p[0]}\nVersion: ${v[0]}\nDescription: ${v[1]}\n`); } else if (c === 'list') { for (const k of Object.keys(PKG).sort()) if (!a.includes('--installed') || this.installed.has(k)) io.out(`${k}/stable ${PKG[k][0]} amd64${this.installed.has(k) ? ' [installed]' : ''}\n`); } else throw new E('usage: apt { update | upgrade | install | remove | search | show | list }'); };
CMD.dpkg = function (a, io) { if (a[0] === '-l') io.out(table([['Status', 'Name', 'Version', 'Description'], ...[...this.installed].sort().map(k => ['ii', k, ...PKG[k]])])); else if (a[0] === '-s') { if (!this.installed.has(a[1])) throw new E(`package '${a[1]}' is not installed`); io.out(`Package: ${a[1]}\nStatus: install ok installed\nVersion: ${PKG[a[1]][0]}\n`); } else throw new E('the playground supports dpkg -l and dpkg -s NAME'); };
CMD.nano = CMD.vim = CMD.vi = function (a, io, name) { const f = a.filter(x => x[0] !== '-' && x[0] !== '+')[0]; if (!f) throw new E('give a file name, for example: nano notes.txt'); const n = this.get(f); if (n && n.t === 'd') throw new E(`${f} is a directory`); if (n && !this.can(n, 'r')) throw new E(`${f}: ${DENY}`); this.ev.edit = { path: this.abs(f), name, user: this.user, text: n ? n.c : '' }; };
Shell.prototype.saveEdit = function (e, text) { if (text && !text.endsWith('\n')) text += '\n'; if (e.cron) { this.cron[this.user] = text; return ''; } try { this.as(e.user, () => this.write(e.path, text)); return ''; } catch (x) { return x.message; } };
CMD.cowsay = (a, io) => { const s = a.join(' ') || (io.in.tty ? 'Moo' : lines(io.in.d).join(' ')); io.out(` ${'_'.repeat(s.length + 2)}\n< ${s} >\n ${'-'.repeat(s.length + 2)}\n        \\   ^__^\n         \\  (oo)\\_______\n            (__)\\       )\\/\\\n                ||----w |\n                ||     ||\n`); };
CMD.fortune = (a, io) => io.out(['A backup you have not tested is only a hope.', 'Read the error message. Then read it again.', 'Small tools, joined well, do large jobs.', 'The quickest fix is the typo you find first.'][Math.random() * 4 | 0] + '\n');
CMD.sl = (a, io) => io.out('      ====        ________\n  _D _|  |_______/        \\__I_I_____===__|\n   |(_)---  |   H\\________/ |   |        =|\n   /     |  |   H  |  |     |   |         |\n  |______|__|___H__|__|_____/[][]~\\_______|\n   \\_O=====O=====O=====O/      \\_/\n\nYou typed sl. Did you mean ls?\n');
CMD.neofetch = function (a, io) { io.out(`${this.user}@linuxlab\n----------------\nOS: Linux Lab 24.04 (simulated)\nKernel: 6.8.0-lab\nPackages: ${this.installed.size}\nShell: bash 5.2\nMemory: 1246MiB / 3934MiB\n`); };

return { Shell, get commands() { return Object.keys(CMD); }, lex, parse, CMD, E, Sig, opt, table, lines, unl, col, human, lcs, sha256, D, Fi, operand, stdin, needRoot, PKG, SITES, IPS, hostOf, extra: [], tools: true };
})();
if (typeof module !== 'undefined') module.exports = LinuxLab;
