/* Docker lab: page setup and the list of containers shown under the terminal */
{
const REF = parseRef(DOCKER_REF); LinuxLab.dockRef = REF.items;
function panel(sh) {
  const d = sh.dk, me = sh.ct && d.ct.find(c => c.id === sh.ct);
  return `${me ? `<p style="margin-bottom:10px">You are inside <b>${esc(me.name)}</b>. Type exit to leave.</p>` : ''}<h3>Containers</h3>${d.ct.length ? `<ul class="cts">${d.ct.slice(0, 10).map(c => `<li class="${c.st === 'running' ? 'on' : ''}"><b>${esc(c.name)}</b> <span>${esc(c.im)}</span><br><span>${esc(LinuxLab.dockStat(c))}${c.st === 'running' && LinuxLab.dockPorts(c) ? ', ' + esc(LinuxLab.dockPorts(c)) : ''}</span></li>`).join('')}</ul>` : '<span class="none">None yet.</span>'}
<div class="areas" style="margin-top:14px"><div><h3>Images</h3>${d.im.length ? d.im.slice(0, 8).map(i => `<code>${esc(i.r)}:${esc(i.t)}</code> <span class="none">${LinuxLab.dockSize(i.size)}</span>`).join('<br>') : '<span class="none">None</span>'}</div><div><h3>Volumes</h3>${Object.keys(d.vo).map(v => `<code>${esc(v)}</code>`).join('<br>') || '<span class="none">None</span>'}</div><div><h3>Networks</h3>${Object.keys(d.nw).map(v => `<code>${esc(v)}</code>`).join('<br>')}</div></div>`;
}
const pg = terminal({ key: 'prodwok-docker', lib: LIB, panel, hello: 'Free practice. Your containers and files here are kept between visits.\nTry: docker run -d --name web -p 8080:80 nginx' });
const WORDS = new Set(LinuxLab.dockCommands);
startLab({ key: 'prodwok-docker', name: 'Docker lab', heading: 'Learn Docker without installing it', intro: 'Free, runs in your browser, and you can see every container you start.', refWord: 'Commands', refTitle: 'Docker commands', search: 'Search, such as logs or volume', lines: DOCKER_LINES, ref: REF, pg, hintWord: 'Show the command',
  canRun: L => L.name.startsWith('docker ') ? WORDS.has(L.name.split(' ')[1]) : true, freeText: 'A pretend Docker machine with images to pull and two small apps to package. A few ideas:',
  ideas: [['Start a web server and visit it', 'docker run -d --name web -p 8080:80 nginx && curl localhost:8080'], ['Look around inside Alpine Linux', 'docker run -it --rm alpine'], ['See which images you can pull', 'docker search ""'], ['Tidy up everything that has stopped', 'docker system prune']],
  extra: [['Install Docker on your own computer', 'On Windows and Mac, install Docker Desktop from docker.com. Check its licence terms if you work at a larger company. On Linux, follow the Docker Engine steps for your distribution at docs.docker.com.'], ['Keyboard shortcuts', '<kbd>Tab</kbd> finishes a file name, <kbd>Up</kbd> brings back earlier commands, and <kbd>Ctrl+L</kbd> clears the screen.']],
  limits: 'This is a simulation with a small set of images, so rare options may only work on a real machine.' });
}
