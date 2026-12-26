/* Lessons. Each task: do (what to try), hint (a command that works), ok(s, r) which checks the result.
   s is the shell, r is the last run: r.line (typed text), r.out, r.code.
   setup runs quietly as root before the lesson starts, in a freshly reset lab. */
var LINES = [
  { id: 'basics', name: 'First steps', lessons: [
    { id: 'look-around', title: 'Look around', about: 'The terminal is a conversation: you type a command, press Enter, and read the answer. Start by finding out where you are and what is there.', cmds: ['pwd', 'ls', 'whoami'], tasks: [
      { do: 'Print the directory you are in.', hint: 'pwd', ok: (s, r) => r.out.trim() === s.cwd },
      { do: 'List what is in it.', hint: 'ls', ok: (s, r) => /^\s*ls\b/.test(r.line) && r.out.includes('welcome.txt') },
      { do: 'List it again in long format, including hidden files.', hint: 'ls -la', ok: (s, r) => r.out.includes('.secret') && r.out.includes('rw-') },
      { do: 'Read the file welcome.txt.', hint: 'cat welcome.txt', ok: (s, r) => r.out.includes('simulated machine') } ] },
    { id: 'move-around', title: 'Move around', about: 'Linux keeps everything in one tree that starts at /. A path like /var/log starts from the top. A path like Documents starts from where you are. Two dots mean one level up, and ~ means your home.', cmds: ['cd', 'pwd', 'tree'], tasks: [
      { do: 'Go into the Documents directory.', hint: 'cd Documents', ok: s => s.cwd.endsWith('/Documents') },
      { do: 'Go up one level.', hint: 'cd ..', ok: s => s.cwd === '/home/learner' },
      { do: 'Jump straight to /var/log.', hint: 'cd /var/log', ok: s => s.cwd === '/var/log' },
      { do: 'Return home without typing the full path.', hint: 'cd ~', ok: s => s.cwd === '/home/learner' },
      { do: 'Draw the projects directory as a tree.', hint: 'tree projects', ok: (s, r) => r.out.includes('└──') && r.out.includes('hello.sh') } ] },
    { id: 'get-help', title: 'Get help', about: 'Nobody remembers every option. Knowing how to look things up matters more than memory, and the manual is always one command away.', cmds: ['man', 'whatis', 'apropos', 'history'], tasks: [
      { do: 'Open the manual page for ls.', hint: 'man ls', ok: (s, r) => r.out.includes('LS(1)') },
      { do: 'Get a one-line description of grep.', hint: 'whatis grep', ok: (s, r) => /whatis/.test(r.line) && r.out.includes('grep') },
      { do: 'Search for commands to do with "compress".', hint: 'apropos compress', ok: (s, r) => /apropos|man -k/.test(r.line) && r.out.includes('gzip') },
      { do: 'Show the commands you have typed so far.', hint: 'history', ok: (s, r) => /^\s*history/.test(r.line) && r.code === 0 } ] } ] },
  { id: 'files', name: 'Files', lessons: [
    { id: 'make-files', title: 'Create files and directories', about: 'mkdir makes directories, touch makes empty files, and > sends a command\'s output into a file.', cmds: ['mkdir', 'touch', 'echo'], tasks: [
      { do: 'Make a directory called trip.', hint: 'mkdir trip', ok: s => s.get('/home/learner/trip')?.t === 'd' },
      { do: 'Make an empty file called plan.txt inside trip.', hint: 'touch trip/plan.txt', ok: s => s.get('/home/learner/trip/plan.txt')?.t === 'f' },
      { do: 'Write the word passport into trip/packing.txt.', hint: 'echo passport > trip/packing.txt', ok: s => /passport/.test(s.get('/home/learner/trip/packing.txt')?.c || '') },
      { do: 'Make trip/2026/photos in one go, even though 2026 does not exist yet.', hint: 'mkdir -p trip/2026/photos', ok: s => s.get('/home/learner/trip/2026/photos')?.t === 'd' } ] },
    { id: 'copy-move', title: 'Copy, move and delete', about: 'cp copies, mv moves or renames, rm deletes. None of them ask first, and rm has no recycle bin, so look before you press Enter.', cmds: ['cp', 'mv', 'rm'], tasks: [
      { do: 'Copy welcome.txt to hello.txt.', hint: 'cp welcome.txt hello.txt', ok: s => !!s.get('/home/learner/hello.txt') && !!s.get('/home/learner/welcome.txt') },
      { do: 'Rename hello.txt to greeting.txt.', hint: 'mv hello.txt greeting.txt', ok: s => !!s.get('/home/learner/greeting.txt') && !s.get('/home/learner/hello.txt') },
      { do: 'Copy the whole projects directory to projects-backup.', hint: 'cp -r projects projects-backup', ok: s => !!s.get('/home/learner/projects-backup/scripts/hello.sh') },
      { do: 'Delete greeting.txt.', hint: 'rm greeting.txt', ok: s => !s.get('/home/learner/greeting.txt') },
      { do: 'Delete projects-backup and everything in it.', hint: 'rm -r projects-backup', ok: s => !s.get('/home/learner/projects-backup') && !!s.get('/home/learner/projects') } ] },
    { id: 'wildcards', title: 'Match many files at once', about: 'The shell replaces * with every matching name before the command runs. Braces like {1..3} write out a list for you.', cmds: ['ls', 'touch', 'mv'], tasks: [
      { do: 'Create log1.txt to log5.txt with one command.', hint: 'touch log{1..5}.txt', ok: s => [1, 2, 3, 4, 5].every(i => s.get(`/home/learner/log${i}.txt`)) },
      { do: 'List only the names that start with log.', hint: 'ls log*', ok: (s, r) => /^\s*ls\b/.test(r.line) && r.out.includes('log1.txt') && !r.out.includes('welcome') },
      { do: 'Make a directory called logs and move those five files into it.', hint: 'mkdir logs && mv log*.txt logs/', ok: s => !!s.get('/home/learner/logs/log5.txt') && !s.get('/home/learner/log1.txt') } ] },
    { id: 'find-files', title: 'Find anything', about: 'find walks through a directory and everything below it, testing each file. Put quotes around patterns so the shell leaves them alone.', cmds: ['find', 'du'], tasks: [
      { do: 'Find every .sh file under your home.', hint: "find ~ -name '*.sh'", ok: (s, r) => /find/.test(r.line) && r.out.includes('hello.sh') && r.out.includes('count.sh') && !r.out.includes('.txt') },
      { do: 'Find files larger than 100 MB.', hint: 'find ~ -type f -size +100M', ok: (s, r) => /find/.test(r.line) && r.out.includes('movie.mp4') && !r.out.includes('photo.jpg') },
      { do: 'Show the total size of Downloads in a readable form.', hint: 'du -sh Downloads', ok: (s, r) => /du/.test(r.line) && /\dM\s+.*Downloads/.test(r.out) } ] } ] },
  { id: 'text', name: 'Text and pipes', lessons: [
    { id: 'search-text', title: 'Search inside files', about: 'grep prints the lines that match a pattern. It is the fastest way to find an error in a log.', cmds: ['grep', 'head', 'tail'], tasks: [
      { do: 'Show the last 3 lines of /var/log/syslog.', hint: 'tail -n 3 /var/log/syslog', ok: (s, r) => r.out.trim().split('\n').length === 3 && r.out.includes('backup completed') },
      { do: 'Show only the lines in that log that contain ERROR.', hint: 'grep ERROR /var/log/syslog', ok: (s, r) => r.out.trim().split('\n').length === 2 && r.out.includes('ERROR') },
      { do: 'Find TODO in any file under projects, with line numbers.', hint: 'grep -rn TODO projects', ok: (s, r) => /index\.html:\d+:/.test(r.out) && r.out.includes('style.css') } ] },
    { id: 'pipes', title: 'Connect commands', about: 'A pipe, written |, feeds one command\'s output into the next. Small tools joined this way can answer big questions.', cmds: ['sort', 'uniq', 'wc'], tasks: [
      { do: 'Count the lines in data/fruits.txt.', hint: 'wc -l data/fruits.txt', ok: (s, r) => /wc/.test(r.line) && /^\s*8\b/.test(r.out) },
      { do: 'Sort data/fruits.txt so repeated fruits sit together.', hint: 'sort data/fruits.txt', ok: (s, r) => r.out.startsWith('apple\napple\napple\nbanana') },
      { do: 'Count how many of each fruit there are.', hint: 'sort data/fruits.txt | uniq -c', ok: (s, r) => /3 apple/.test(r.out) && /2 banana/.test(r.out) },
      { do: 'Put the most common fruit first, and save the result in top.txt.', hint: 'sort data/fruits.txt | uniq -c | sort -nr > top.txt', ok: s => /^\s*3 apple/.test(s.get('/home/learner/top.txt')?.c || '') } ] },
    { id: 'columns', title: 'Work with columns', about: 'Much data comes in columns. cut picks them out, awk can also calculate with them.', cmds: ['cut', 'awk', 'sort'], tasks: [
      { do: 'Print only the names (column 1) from data/employees.csv.', hint: 'cut -d, -f1 data/employees.csv', ok: (s, r) => /Asha\nBen/.test(r.out) && !r.out.includes('Sales') },
      { do: 'Show only the people in Engineering.', hint: 'grep Engineering data/employees.csv', ok: (s, r) => r.out.trim().split('\n').length === 3 && r.out.includes('Farah') },
      { do: 'Add up the amount column (3) of data/sales.csv.', hint: "awk -F, '{t+=$3} END {print t}' data/sales.csv", ok: (s, r) => r.out.trim() === '6695' } ] },
    { id: 'edit-text', title: 'Edit text with sed', about: 'sed changes text as it passes through. Without -i the file stays as it was, so you can preview safely.', cmds: ['sed', 'nano', 'diff'], tasks: [
      { do: 'Print data/fruits.txt with every apple changed to orange.', hint: "sed 's/apple/orange/' data/fruits.txt", ok: (s, r) => r.out.includes('orange') && !r.out.includes('apple') && s.get('/home/learner/data/fruits.txt').c.includes('apple') },
      { do: 'Print only lines 2 to 4 of data/employees.csv.', hint: "sed -n '2,4p' data/employees.csv", ok: (s, r) => r.out.startsWith('Asha') && r.out.trim().split('\n').length === 3 },
      { do: 'In Documents/todo.txt itself, change "Learn pipes" to "Master pipes".', hint: "sed -i 's/Learn pipes/Master pipes/' Documents/todo.txt", ok: s => s.get('/home/learner/Documents/todo.txt').c.includes('Master pipes') } ] } ] },
  { id: 'access', name: 'Permissions', lessons: [
    { id: 'permissions', title: 'Read and change permissions', about: 'In ls -l, rwxr-x--- is three groups of three: owner, group, others. Each can read (r), write (w) and execute (x). As numbers, r is 4, w is 2 and x is 1.', cmds: ['ls', 'chmod', 'stat'], tasks: [
      { do: 'See the permissions of projects/scripts/hello.sh.', hint: 'ls -l projects/scripts/hello.sh', ok: (s, r) => /-rw-r--r--.*hello\.sh/.test(r.out) },
      { do: 'Make it executable.', hint: 'chmod +x projects/scripts/hello.sh', ok: s => !!(s.get('/home/learner/projects/scripts/hello.sh').m & 0o100) },
      { do: 'Run it, passing your name.', hint: './projects/scripts/hello.sh Ana', ok: (s, r) => /^Hello, .+!/.test(r.out) && !/world/.test(r.out) },
      { do: 'Make welcome.txt readable and writable by you, and closed to everyone else.', hint: 'chmod 600 welcome.txt', ok: s => (s.get('/home/learner/welcome.txt').m & 0o777) === 0o600 } ] },
    { id: 'root', title: 'Use sudo', about: 'The root user can do anything. sudo runs a single command as root, so you hold that power only for a moment.', cmds: ['sudo', 'whoami', 'chown'], tasks: [
      { do: 'Try to read /etc/shadow, where password hashes live. It should fail.', hint: 'cat /etc/shadow', ok: (s, r) => /shadow/.test(r.line) && /Permission denied/.test(r.err) },
      { do: 'Read it with sudo.', hint: 'sudo cat /etc/shadow', ok: (s, r) => r.out.includes('root:!') },
      { do: 'Give welcome.txt to the user maya.', hint: 'sudo chown maya welcome.txt', ok: s => s.get('/home/learner/welcome.txt').u === 'maya' } ] },
    { id: 'users', title: 'Manage users and groups', about: 'Every person and many services have their own account. Groups let several accounts share access.', cmds: ['useradd', 'usermod', 'id'], tasks: [
      { do: 'Create a user called ravi with a home directory.', hint: 'sudo useradd -m ravi', ok: s => s.homeOf('ravi') && !!s.root.c.home.c.ravi },
      { do: 'Create a group called writers.', hint: 'sudo groupadd writers', ok: s => s.gr().some(g => g[0] === 'writers') },
      { do: 'Add ravi to writers.', hint: 'sudo usermod -aG writers ravi', ok: s => s.groups('ravi').includes('writers') },
      { do: 'Check ravi\'s groups.', hint: 'id ravi', ok: (s, r) => /^\s*(id|groups)\b/.test(r.line) && r.out.includes('writers') } ] } ] },
  { id: 'system', name: 'Running a system', lessons: [
    { id: 'processes', title: 'Control processes', about: 'Every running program is a process with a number, its PID. Add & to start one in the background.', cmds: ['ps', 'jobs', 'kill'], tasks: [
      { do: 'List every running process.', hint: 'ps aux', ok: (s, r) => /^\s*ps\b/.test(r.line) && r.out.includes('/sbin/init') },
      { do: 'Start sleep 500 in the background.', hint: 'sleep 500 &', ok: s => s.procs.some(p => /^sleep/.test(p.cmd)) },
      { do: 'Stop it.', hint: 'kill %1', ok: s => !s.procs.some(p => /^sleep/.test(p.cmd)) } ] },
    { id: 'services', title: 'Start a web server', about: 'Services run in the background and are managed by systemd. nginx, a web server, is installed here but switched off.', cmds: ['systemctl', 'curl', 'ss'], tasks: [
      { do: 'Check the status of nginx.', hint: 'systemctl status nginx', ok: (s, r) => /nginx/.test(r.line) && /Active:/.test(r.out) },
      { do: 'Start it.', hint: 'sudo systemctl start nginx', ok: s => s.svc.nginx.on },
      { do: 'Fetch the page it serves at http://localhost.', hint: 'curl http://localhost', ok: (s, r) => r.out.includes('Welcome to nginx') },
      { do: 'Make it start at every boot.', hint: 'sudo systemctl enable nginx', ok: s => s.svc.nginx.en } ] },
    { id: 'packages', title: 'Install software', about: 'Package managers download, install and update programs for you. Debian and Ubuntu use apt. Fedora uses dnf, with much the same commands.', cmds: ['apt', 'dpkg', 'which'], tasks: [
      { do: 'Refresh the list of packages.', hint: 'sudo apt update', ok: s => s.updated },
      { do: 'Install cowsay.', hint: 'sudo apt install cowsay', ok: s => s.installed.has('cowsay') },
      { do: 'Make the cow speak.', hint: 'cowsay "Hello Linux"', ok: (s, r) => r.out.includes('(oo)') } ] },
    { id: 'archives', title: 'Pack and unpack', about: 'tar bundles many files into one, and gzip makes it smaller. Files ending in .tar.gz use both.', cmds: ['tar', 'gzip', 'sha256sum'], tasks: [
      { do: 'Pack Documents into docs.tar.gz.', hint: 'tar -czf docs.tar.gz Documents', ok: s => !!s.get('/home/learner/docs.tar.gz') },
      { do: 'List what is inside without unpacking it.', hint: 'tar -tf docs.tar.gz', ok: (s, r) => /tar/.test(r.line) && r.out.includes('Documents/notes.txt') },
      { do: 'Make a directory called restore and unpack into it.', hint: 'mkdir restore && tar -xzf docs.tar.gz -C restore', ok: s => !!s.get('/home/learner/restore/Documents/notes.txt') } ] } ] },
  { id: 'scripts', name: 'Scripting', lessons: [
    { id: 'variables', title: 'Variables and quotes', about: 'A variable holds text for later. No spaces around =. Double quotes let $name work, single quotes keep it exactly as written, and $( ) captures a command\'s output.', cmds: ['echo', 'export', 'date'], tasks: [
      { do: 'Set a variable called city to Pune.', hint: 'city=Pune', ok: s => s.vars.city === 'Pune' },
      { do: 'Print "I live in Pune" using the variable.', hint: 'echo "I live in $city"', ok: (s, r) => /\$\{?city/.test(r.line) && r.out.trim() === 'I live in Pune' },
      { do: 'Store the number of items in this directory in a variable called n.', hint: 'n=$(ls | wc -l)', ok: s => /^\s*\d+\s*$/.test(s.vars.n || '') } ] },
    { id: 'loops', title: 'Loops and decisions', about: 'for repeats commands over a list. if runs them only when a test succeeds. On one line, separate the parts with semicolons.', cmds: ['test', 'seq', 'read'], tasks: [
      { do: 'Print "Number 1" to "Number 3" with a for loop.', hint: 'for i in 1 2 3; do echo "Number $i"; done', ok: (s, r) => /\bfor\b/.test(r.line) && r.out.trim() === 'Number 1\nNumber 2\nNumber 3' },
      { do: 'Print "found" only if welcome.txt exists.', hint: 'if [ -f welcome.txt ]; then echo found; fi', ok: (s, r) => /-[fe]\b/.test(r.line) && r.out.trim() === 'found' },
      { do: 'With a loop, make a .bak copy of every .txt file in Documents.', hint: 'for f in Documents/*.txt; do cp "$f" "$f.bak"; done', ok: s => ['notes', 'todo', 'report'].every(n => s.get(`/home/learner/Documents/${n}.txt.bak`)) } ] },
    { id: 'first-script', title: 'Write a script', about: 'A script is a text file of commands. The first line, #!/bin/bash, says which program runs it. Inside, $1 is the first argument.', cmds: ['nano', 'bash', 'chmod'], tasks: [
      { do: 'Create greet.sh that prints Hi and its first argument. Use nano, save, then exit.', hint: "printf '#!/bin/bash\\necho \"Hi $1\"\\n' > greet.sh", ok: s => /echo.*\$\{?1/.test(s.get('/home/learner/greet.sh')?.c || '') },
      { do: 'Make it executable.', hint: 'chmod +x greet.sh', ok: s => !!((s.get('/home/learner/greet.sh')?.m || 0) & 0o100) },
      { do: 'Run it with the name Sam.', hint: './greet.sh Sam', ok: (s, r) => /greet\.sh/.test(r.line) && /Hi,? Sam/.test(r.out) } ] } ] },
  { id: 'missions', name: 'Missions', lessons: [
    { id: 'detective', title: 'Who is attacking?', about: 'No step-by-step help here, just a goal. Someone has been trying to break in over SSH. The evidence is in /var/log/auth.log, which you need root to read.', cmds: ['grep', 'sudo', 'cut'], tasks: [
      { do: 'Show only the failed password attempts.', hint: "sudo grep 'Failed password' /var/log/auth.log", ok: (s, r) => r.out.trim().split('\n').length === 4 && !r.out.includes('Accepted') },
      { do: 'Print how many there were, as a number.', hint: "sudo grep -c 'Failed password' /var/log/auth.log", ok: (s, r) => r.out.trim() === '4' },
      { do: 'Save the attacker\'s IP address, the one with the most attempts, in attacker.txt.', hint: 'echo 203.0.113.66 > attacker.txt', ok: s => { const c = s.get('/home/learner/attacker.txt')?.c || ''; return c.includes('203.0.113.66') && !c.includes('198.51.100.5'); } } ] },
    { id: 'traffic', title: 'Read the web traffic', about: 'You run a website and want to know who visits. The log is /var/log/nginx/access.log: the first column is the visitor\'s IP, and the ninth is the status code.', cmds: ['awk', 'sort', 'uniq'], tasks: [
      { do: 'Count the requests that ended with status 500.', hint: "awk '$9==500' /var/log/nginx/access.log | wc -l", ok: (s, r) => +r.out.trim() === (s.get('/var/log/nginx/access.log').c.match(/" 500 /g) || []).length },
      { do: 'Count requests for each IP, busiest first.', hint: "awk '{print $1}' /var/log/nginx/access.log | sort | uniq -c | sort -nr", ok: (s, r) => { const L = r.out.trim().split('\n').map(x => /^\s*(\d+)\s+\d+\.\d+\.\d+\.\d+$/.exec(x)); return L.length >= 3 && L.every(Boolean) && L.every((m, i) => !i || +L[i - 1][1] >= +m[1]); } } ] },
    { id: 'rescue', title: 'Rescue the server', about: 'The website is down, a program is eating the processor, and the disk is filling up. Bring the server back to health.', cmds: ['top', 'kill', 'systemctl', 'find'], setup: "yes > /dev/null &", tasks: [
      { do: 'Find the process using the most CPU and stop it.', hint: 'sudo pkill yes', ok: s => !s.procs.some(p => p.cpu > 50) },
      { do: 'Free some space: delete the one file over 100 MB in your home.', hint: 'find ~ -size +100M -delete', ok: s => !s.get('/home/learner/Downloads/movie.mp4') },
      { do: 'Bring the website back and confirm it answers.', hint: 'sudo systemctl start nginx && curl localhost', ok: (s, r) => s.svc.nginx.on && r.out.includes('Welcome to nginx') } ] } ] },
];
if (typeof module !== 'undefined') module.exports = { LINES };
