/* node tests/terminal-labs.cjs git|docker [lesson-id] : runs every hint, every reference example */
const fs = require('fs'), vm = require('vm'), k = process.argv[2], only = process.argv.slice(3).find(x => x !== '-v'), J = `${__dirname}/../prodwok-${k}-lab/js/`;
const src = ['shell.js', 'linux-commands.js', 'lab.js', 'term.js', k + '.js', 'reference.js', 'lessons.js'].map(f => fs.readFileSync(J + f, 'utf8')).join('\n;\n');
const N = k === 'git' ? 'GIT' : 'DOCKER', mod = { exports: {} };
const warn = []; const ctx = { console: { ...console, warn: (...a) => warn.push(a.join(' ').slice(0, 300)) }, module: undefined, Date, Math, setTimeout, clearTimeout, TextEncoder, TextDecoder, crypto, performance };
vm.createContext(ctx); vm.runInContext(src + `\n;globalThis.X={LinuxLab,LIB,parseRef,setupLesson,LINES:${N}_LINES,REF:parseRef(${N}_REF)};LinuxLab.${k === 'git' ? 'gitRef' : 'dockRef'}=X.REF.items;`, ctx);
const { LinuxLab, LIB, setupLesson, LINES, REF } = ctx.X; let bad = 0, steps = 0; const fail = (...a) => { bad++; console.log('FAIL', ...a); };
const mk = () => { const s = new LinuxLab.Shell(null, LIB); s.fresh(); return s; }, ex = (s, l) => { const r = s.exec(l); s.cols = 80; return { s, line: l, out: r.out, err: r.err, code: r.code, more: r.more }; };
const okay = (t, c) => { try { return !!t.ok(c); } catch (e) { return false; } }; const seen = new Set();
for (const g of LINES) for (const L of g.lessons) {
  if (seen.has(L.id)) fail('dup id', L.id); seen.add(L.id); for (const r of L.refs) if (!REF.items[r]) fail(L.id, 'missing ref', r);
  if (only && L.id !== only) continue; let s = mk(); const w0 = warn.length;
  if (Array.isArray(L.setup)) for (const c of L.setup) { const r = s.exec(c, true); if (r.code && !/#ok$/.test(c)) fail(L.id, 'setup', c, r.err); s.hist = []; s.code = 0; } else setupLesson(s, L); if (warn.length > w0) fail(L.id, warn.slice(w0));
  if (only) console.log('##', L.title); let c0 = { s, line: '', out: '', err: '', code: 0 };
  L.tasks.forEach((t, i) => { steps++; if (okay(t, c0)) fail(L.id, i + 1, 'passes before the hint:', t.do);
    s = new LinuxLab.Shell(JSON.parse(JSON.stringify(s.save())), LIB); /* a page reload between steps must not matter */
    const c = ex(s, t.hint); if (only) console.log('$', t.hint, '\n' + c.out + (c.err ? '[err] ' + c.err : '')); if (c.more) fail(L.id, i + 1, 'incomplete input'); if (!okay(t, c)) fail(L.id, i + 1, t.do, '\n   hint:', t.hint, '\n   out:', (c.out + c.err).slice(0, 500)); c0 = c; });
}
if (!only) { const START = k === 'git' ? ['git config --global user.name Learner', 'git config --global user.email learner@example.com', 'git clone https://example.com/recipes.git', 'cd recipes'] : [];
  const cmds = k === 'git' ? LinuxLab.gitCommands : LinuxLab.dockCommands; let n = 0;
  for (const e of Object.values(REF.items)) { const can = k === 'git' ? cmds.includes(e.name.split(' ')[1]) || /^(gitignore|gitattributes|git-hooks|git-credentials|revisions|workflows)$/.test(e.id) : !e.name.startsWith('docker ') || cmds.includes(e.name.split(' ')[1]); if (!can) continue; const s = mk(); setupLesson(s, { setup: START }); for (const [c] of e.ex) { n++; const r = ex(s, c); if (r.code && process.argv.includes('-v') || /recognised|unknown flag|not a git command|not a docker command|can't run/.test(r.err)) console.log('ref', e.id, '|', c.slice(0, 120), '| code', r.code, '|', r.err.slice(0, 160)); } } console.log('reference examples run:', n, 'entries:', Object.keys(REF.items).length); }
console.log(k, 'lessons', seen.size, 'steps', steps, 'failures', bad);
process.exitCode = +!!bad;
