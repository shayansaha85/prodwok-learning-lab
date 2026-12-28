/* Python lab: real Python (Pyodide) running in a background worker, so a runaway program can be stopped */
const PY_HARNESS = `
import sys, traceback, linecache, builtins, time, types
class _Out:
    encoding = 'utf-8'
    def __init__(self, emit, kind): self.emit, self.kind, self.buf, self.n, self.all, self.t = emit, kind, '', 0, '', 0
    def write(self, s):
        s = str(s); self.n += len(s); self.buf += s
        if self.kind == 'out': self.all += s
        if self.n > 200000: self.n = 0; raise RuntimeError('Stopped: too much output')
        if time.time() - self.t > 0.05: self.flush()
        return len(s)
    def flush(self):
        if self.buf: self.emit(self.kind, self.buf); self.buf = ''; self.t = time.time()
    def isatty(self): return False
# asyncio.run needs a loop that can wait inside this worker, so give it one without sockets
def _arun(main, *, debug=None, loop_factory=None):
    import asyncio
    from asyncio import base_events, events
    class Wait:
        def select(self, t):
            if t: time.sleep(t)
            return []
    class Loop(base_events.BaseEventLoop):
        _selector = Wait()
        def _process_events(self, e): pass
        def _write_to_self(self): pass
    old, loop = events._get_running_loop(), Loop(); events._set_running_loop(None)
    try: return loop.run_until_complete(main)
    finally: loop.close(); events._set_running_loop(old)
import asyncio; asyncio.run = _arun
def _lab_run(src, lines, test, emit):
    out, err = _Out(emit, 'out'), _Out(emit, 'err'); keep = sys.stdout, sys.stderr; sys.stdout, sys.stderr = out, err
    lines = list(lines); ok = False; failed = False
    def ask(prompt=''):
        out.write(str(prompt))
        if not lines: raise EOFError('input() found nothing to read. Type the answers in the Input box, one on each line.')
        s = lines.pop(0); out.write(s + '\\n'); return s
    real = builtins.input; builtins.input = ask
    mod = types.ModuleType('__main__'); mod.__builtins__ = builtins; ns = mod.__dict__; was = sys.modules['__main__']; sys.modules['__main__'] = mod; linecache.cache['main.py'] = (len(src), None, src.splitlines(True), 'main.py')
    try: exec(compile(src, 'main.py', 'exec'), ns)
    except SystemExit: pass
    except BaseException as e:
        failed = True; tb = e.__traceback__
        while tb and tb.tb_frame.f_code.co_filename != 'main.py': tb = tb.tb_next
        out.flush(); err.write(''.join(traceback.format_exception(type(e), e, tb)))
    out.flush(); err.flush()
    if test and not failed:
        sys.stdout = sys.stderr = _Out(lambda *a: None, 'x'); env = dict(ns); env['_out'] = out.all; env['_src'] = src
        try: ok = bool(eval(test, env))
        except BaseException: ok = False
    sys.modules['__main__'] = was; builtins.input = real; sys.stdout, sys.stderr = keep
    return ok
`;
if (typeof document !== 'undefined' && document.body) {
  const REF = parseRef(PY_REF), el = document.createElement('div'); el.className = 'play'; const START = { code: "name = 'world'\nfor i in range(3):\n    print('Hello,', name, i)\n", inp: '' };
  const data = { free: { ...START }, lesson: null, ...store.get('prodwok-python-code') }; let mode = 'free', lab, worker, ready = false, busy = 0, timer, wait = null, dead = false;
  el.innerHTML = `<div class="box"><div class="bar"><span id="tt"></span><button id="reset">Reset</button><button id="stop" hidden>Stop</button><button class="go" id="run">Run</button></div><textarea id="code" spellcheck="false" autocapitalize="off" aria-label="Python code"></textarea><details id="ib"><summary>Input for input()</summary><textarea id="inp" spellcheck="false" aria-label="Input, one answer on each line" placeholder="One answer on each line"></textarea></details><div class="out" id="out" role="log" aria-label="Output"></div></div>`;
  const g = i => el.querySelector('#' + i), D = () => data[mode], keep = () => store.set('prodwok-python-code', data), put = (s, c = '') => { const x = document.createElement('span'); x.className = c; x.textContent = s; g('out').append(x); g('out').scrollTop = 1e9; }, say = s => { g('out').innerHTML = ''; put(s, 'dim'); };
  /* opened as a file, the page can't read its own Python files, so it gets the same version from a public CDN */
  const base = location.protocol === 'file:' ? 'https://cdn.jsdelivr.net/npm/pyodide@314.0.8/' : new URL('js/pyodide/', document.baseURI).href;
  function boot() { ready = dead = false; const src = `import { loadPyodide } from ${JSON.stringify(base + 'pyodide.mjs')};\nlet run; try { const py = await loadPyodide({ indexURL: ${JSON.stringify(base)} }); py.runPython(${JSON.stringify(PY_HARNESS)}); run = py.globals.get('_lab_run'); postMessage({ k: 'ready' }); self.onmessage = e => { let ok = false; try { ok = run(e.data.code, e.data.lines, e.data.test, (k, s) => postMessage({ k, s })); } catch (x) { postMessage({ k: 'err', s: String(x) }); } postMessage({ k: 'done', ok }); }; } catch (e) { postMessage({ k: 'fail', s: String(e) }); }`;
    worker = new Worker(location.protocol === 'file:' ? 'data:text/javascript,' + encodeURIComponent(src) : URL.createObjectURL(new Blob([src], { type: 'text/javascript' })), { type: 'module' }); worker.onerror = () => fail(''); worker.onmessage = e => { const { k, s, ok } = e.data; if (k === 'ready') { ready = true; if (wait) { const w = wait; wait = null; w(); } else if (!busy) say('Python is ready. Press Run.'); } else if (k === 'fail') fail(s); else if (k === 'out') put(s); else if (k === 'err') put(s, 'err'); else if (k === 'done') end(ok); }; }
  const fail = s => { say(''); put(`Python could not load.\n${location.protocol === 'file:' ? 'When this page is opened as a file, it needs the internet the first time. You can also run it from a web server.' : 'Check that the js/pyodide folder was uploaded with the site, then reload.'}${s ? '\n' + s : ''}`, 'err'); busy = 0; wait = null; dead = true; ui(); }, ui = () => { g('stop').hidden = !busy; g('run').hidden = !!busy; };
  function end(ok) { clearTimeout(timer); busy = 0; ui(); if (!g('out').textContent) say('Finished, with nothing printed.'); if (ok && lab.task()) { const T = lab.task(), was = T.ok; T.ok = () => true; lab.check({}); T.ok = was; } }
  function halt(m) { clearTimeout(timer); worker.terminate(); busy = 0; wait = null; ui(); put(m, 'err'); boot(); }
  function run() { if (busy) return; if (dead) boot(); const d = D(); d.code = g('code').value; d.inp = g('inp').value; keep(); busy = 1; ui(); const go = () => { g('out').innerHTML = ''; const t = lab.task(); worker.postMessage({ code: d.code, lines: d.inp === '' ? [] : d.inp.replace(/\n$/, '').split('\n'), test: t ? t.test : '' }); timer = setTimeout(() => halt('\nStopped after 15 seconds. Look for a loop that never ends.\n'), 15000); }; if (ready) go(); else { say('Loading Python. The first time takes a few seconds.'); wait = go; } }
  codeBox(g('code'), 4, run); g('run').onclick = run; g('stop').onclick = () => halt('\nStopped.\n'); g('reset').onclick = () => lab.reset(); for (const i of ['code', 'inp']) g(i).addEventListener('input', () => { D().code = g('code').value; D().inp = g('inp').value; });
  const clear = L => { data.lesson = { code: L.code || '', inp: L.input || '' }; };
  const pg = { el, saved: !!data.lesson, focus: () => g('code').focus({ preventScroll: true }), mount(a) { lab = a; say('Loading Python. The first time takes a few seconds.'); boot(); }, begin: clear, fresh() { data.free = { ...START }; }, open(m, L) { mode = m; if (m === 'lesson' && !data.lesson) clear(L); g('tt').textContent = m === 'lesson' ? 'Lesson' : 'Free practice'; g('code').value = D().code; g('inp').value = D().inp; g('ib').open = !!D().inp; if (ready && !busy) say('Python is ready. Press Run.'); }, run(s) { const [c, i] = s.split('\n#input\n'); g('code').value = c; g('inp').value = i || ''; if (i) g('ib').open = true; run(); } };
  startLab({ key: 'prodwok-python', canRun: L => !/^(pip|debugging|urllib|threading|subprocess|running|uv)$/.test(L.id), name: 'Python lab', heading: 'Learn Python in your browser', intro: 'Free, nothing to install. This is real Python, running on your own device.', refWord: 'Reference', refTitle: 'Python reference', search: 'Search, such as list or file', lines: PY_LINES, ref: REF, pg, oneAtATime: true, fmtHint: s => s.replace('\n#input\n', '\n\nIn the Input box:\n'), fmtEx: s => s.replace('\n#input\n', '\n\nInput box: '), freeText: 'Write any program you like. Most of the standard library is here. A few ideas:',
    ideas: [['Times table', 'n = 7\nfor i in range(1, 11):\n    print(f"{n} x {i} = {n * i}")'], ['Most common words', 'from collections import Counter\ntext = "the cat and the dog and the bird"\nprint(Counter(text.split()).most_common(2))'], ['Make a strong password', 'import secrets, string\nletters = string.ascii_letters + string.digits\nprint("".join(secrets.choice(letters) for _ in range(14)))']],
    extra: [['Official Python documentation', 'The lessons follow the <a href="https://docs.python.org/3.14/tutorial/index.html" target="_blank" rel="noopener">Python 3.14 tutorial</a>. To read more, see the <a href="https://docs.python.org/3.14/library/index.html" target="_blank" rel="noopener">standard library</a>, the <a href="https://docs.python.org/3.14/howto/index.html" target="_blank" rel="noopener">how-to guides</a> and <a href="https://docs.python.org/3.14/whatsnew/3.14.html" target="_blank" rel="noopener">what is new in 3.14</a>.'], ['Install Python on your own computer', 'Get it from python.org. On Windows, tick "Add python.exe to PATH" during setup. Then save your code as hello.py and run <code>python hello.py</code> (or <code>python3 hello.py</code> on Mac and Linux).'], ['Keyboard shortcuts', '<kbd>Ctrl+Enter</kbd> runs the program and <kbd>Tab</kbd> indents. Press <kbd>Esc</kbd> then <kbd>Tab</kbd> to leave the editor.']],
    limits: 'Programs can\'t reach the internet or your files, and stop after 15 seconds.' });
}
if (typeof module !== 'undefined') module.exports = { PY_HARNESS };
