/* Networking lab: page setup and the network map shown above the terminal */
{
const REF = parseRef(NET_REF), { netOf, str } = LinuxLab;
const AT = { laptop: [70, 150], printer: [190, 150], server: [310, 150], router: [190, 52], internet: [330, 52] };
function panel(sh) {
  const N = sh.net.n, bad = m => { const i = m.ifs.eth0; return !i.up || !i.ip; };
  const box = (k, t, a, on, off) => `<g ${N[k] ? `data-m="${k}" role="button" tabindex="0" aria-label="Use the ${k}"` : ''}><rect x="${AT[k][0] - 52}" y="${AT[k][1] - 22}" width="104" height="44" rx="6" fill="${on ? 'var(--ink)' : 'var(--bg)'}" stroke="var(--ink)" stroke-width="1.3" ${off ? 'stroke-dasharray="4 3"' : ''}/><text x="${AT[k][0]}" y="${AT[k][1] - 3}" text-anchor="middle" font-weight="600" fill="${on ? 'var(--bg)' : 'var(--ink)'}">${t}</text><text x="${AT[k][0]}" y="${AT[k][1] + 13}" text-anchor="middle" font-size="10.5" fill="${on ? 'var(--bg)' : 'var(--soft)'}">${esc(a)}</text></g>`;
  const wire = (d, off) => `<path d="${d}" fill="none" stroke="var(--ink)" stroke-width="1.3" ${off ? 'stroke-dasharray="4 3" opacity=".5"' : ''}/>`, a = m => m.ifs.eth0.up ? m.ifs.eth0.ip ? `${m.ifs.eth0.ip}/${m.ifs.eth0.bits}` : 'no address' : 'card is off';
  const m = sh.me(), i = m.ifs.eth0, dns = sh.dnsSrv();
  return `<svg class="netmap" viewBox="0 0 400 182" role="group" aria-label="Network map">${wire('M190 74 V102 M70 102 H310')}${['laptop', 'printer', 'server'].map(k => wire(`M${AT[k][0]} 102 V128`, bad(N[k]))).join('')}${wire('M242 52 H278', !N.router.ifs.eth1.up)}${['laptop', 'printer', 'server', 'router'].map(k => box(k, k, a(N[k]), sh.at === k, bad(N[k]))).join('')}${box('internet', 'internet', 'example.com')}</svg>
<dl class="facts"><div><dt>You are on</dt><dd>${esc(sh.at)}</dd></div><div><dt>Network</dt><dd>${i.ip ? `${str(netOf(i.ip, i.bits))}/${i.bits}` : 'none'}</dd></div><div><dt>Gateway</dt><dd>${esc(m.gw || 'none')}</dd></div><div><dt>DNS</dt><dd>${esc(dns.join(', ') || 'none')}</dd></div></dl>`;
}
const pick = (e, sh, run) => { const g = e.target.closest('[data-m]'); if (!g || g.dataset.m === sh.at) return; run('console ' + g.dataset.m); };
const pg = terminal({ key: 'prodwok-networking', lib: LIB, panel, above: true, onPanel: pick, hello: 'Free practice. You are on the laptop. Tap a machine on the map to move to it.\nTry: ping -c 2 example.com' });
pg.el.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.closest('[data-m]')) { e.preventDefault(); e.target.closest('[data-m]').dispatchEvent(new MouseEvent('click', { bubbles: true })); } });
const NO = new Set(['nmap', 'tcpdump', 'whois', 'iptables', 'nmcli', 'scp', 'openssl']);
startLab({ key: 'prodwok-networking', name: 'Networking lab', heading: 'Learn networking on a small network', intro: 'Free, runs in your browser, and safe to break. Four machines and the internet are yours to explore.', refWord: 'Reference', refTitle: 'Networking reference', search: 'Search, such as DNS or port', lines: NET_LINES, ref: REF, pg, hintWord: 'Show the command',
  canRun: L => !NO.has(L.id), freeText: 'A small office network with a laptop, a printer, a server and a router. A few ideas:',
  ideas: [['Follow a packet to the internet', 'traceroute example.com'], ['Which machines answer?', 'for h in router printer server; do ping -c 1 $h | tail -1; done'], ['What does the server offer?', 'nc -zv server 20-100'], ['Work out a subnet', 'ipcalc 10.20.30.40/20']],
  extra: [['Try this on your own network', 'On Linux most of these commands work as shown. On a Mac, use <code>ifconfig</code> in place of <code>ip addr</code>. On Windows, use <code>ipconfig</code>, <code>tracert</code> and <code>nslookup</code>. Only scan machines you own or have permission to test.'], ['About the addresses', 'The internet addresses here come from blocks reserved for teaching, so they don\'t belong to anyone.']],
  limits: 'This is a simulation, so rare options may only work on a real machine.' });
}
