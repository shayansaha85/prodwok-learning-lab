/* setup runs quietly before the lesson. ok(c) checks a step: c.s is the shell, c.line what was typed, c.out and c.err what was printed. */
const ME = ['git config --global user.name Learner', 'git config --global user.email learner@example.com'];
const CAFE = [...ME, 'mkdir cafe', 'cd cafe', 'git init', 'printf "Coffee 3\\nTea 2\\n" > menu.txt', 'echo "Open 9 to 5" > hours.txt', 'git add .', 'git commit -m "Add menu and hours"'];
const st = c => c.s.gitState(), R = c => st(c).r, hd = c => { const r = R(c); return r.c[r.head ? r.br[r.head] : r.at]; }, has = (c, re) => re.test(c.line), HOME = '/home/learner/', count = (c, b) => { const r = R(c); let n = 0; const seen = new Set(), q = [r.br[b]]; while (q.length) { const x = q.pop(); if (!x || seen.has(x)) continue; seen.add(x); n++; q.push(...r.c[x].p); } return n; };
const GIT_LINES = [
  { name: 'First commits', lessons: [
    { id: 'first-repo', title: 'Start a repository', about: 'Git records versions of a directory. A repository is just a directory that Git is watching. First tell Git who you are, because your name goes on every version you save.', refs: ['git-config', 'git-init', 'git-status'], setup: [], tasks: [
      { do: 'Tell Git your name.', hint: 'git config --global user.name "Asha"', ok: c => !!c.s.gitcfg['user.name'] },
      { do: 'Tell Git your email.', hint: 'git config --global user.email asha@example.com', ok: c => !!c.s.gitcfg['user.email'] },
      { do: 'Make a directory called cafe and go into it.', hint: 'mkdir cafe && cd cafe', ok: c => c.s.cwd.endsWith('/cafe') },
      { do: 'Turn it into a repository.', hint: 'git init', ok: c => c.s.cwd.endsWith('/cafe') && !!st(c) },
      { do: 'Ask Git what is going on.', hint: 'git status', ok: c => has(c, /git status/) && /No commits yet/.test(c.out) } ] },
    { id: 'first-commit', title: 'Save a version', about: 'Saving takes two steps. git add picks the changes you want, which is called staging. git commit saves everything staged as one version, with a message.', refs: ['git-add', 'git-commit', 'git-status'], setup: [...ME, 'mkdir cafe', 'cd cafe', 'git init'], tasks: [
      { do: 'Create menu.txt with a line that says Coffee.', hint: 'echo "Coffee 3" > menu.txt', ok: c => /coffee/i.test(st(c).w['menu.txt'] || '') },
      { do: 'Stage it. Watch it move from Changed to Staged below.', hint: 'git add menu.txt', ok: c => 'menu.txt' in R(c).ix },
      { do: 'Commit it with the message "Add menu".', hint: 'git commit -m "Add menu"', ok: c => /menu/i.test(hd(c)?.m || '') },
      { do: 'Add Tea to the end of menu.txt, then commit that too.', hint: 'echo "Tea 2" >> menu.txt; git commit -am "Add tea"', ok: c => /tea/i.test(hd(c)?.t['menu.txt'] || '') && hd(c).p.length === 1 } ] },
    { id: 'see-changes', title: 'See what changed', about: 'git diff shows edits line by line. A minus is the old line, a plus is the new one. Reading the diff before you commit catches most mistakes.', refs: ['git-diff', 'git-log', 'git-show'], setup: [...CAFE, 'echo "Cake 4" >> menu.txt'], tasks: [
      { do: 'Someone has edited a file. Show the change.', hint: 'git diff', ok: c => /\+Cake/.test(c.out) },
      { do: 'Stage it, then show what is staged.', hint: 'git add menu.txt; git diff --staged', ok: c => has(c, /--staged|--cached/) && /\+Cake/.test(c.out) },
      { do: 'Commit it.', hint: 'git commit -m "Add cake"', ok: c => /Cake/.test(hd(c).t['menu.txt']) },
      { do: 'List the history, one line for each commit.', hint: 'git log --oneline', ok: c => /oneline/.test(c.line) && c.out.trim().split('\n').length === 2 } ] },
    { id: 'ignore', title: 'Ignore files', about: 'Logs, passwords and build output don\'t belong in Git. List them in a file called .gitignore, and Git stops mentioning them.', refs: ['gitignore', 'git-rm', 'git-status'], setup: [...CAFE, 'echo secret > password.txt', 'echo x > a.log', 'echo x > b.log', 'git add password.txt', 'git commit -m "Add password by mistake"'], tasks: [
      { do: 'Make Git ignore every file that ends in .log.', hint: 'echo "*.log" > .gitignore', ok: c => !st(c).neu.some(k => k.endsWith('.log')) },
      { do: 'Stop tracking password.txt, but keep the file itself.', hint: 'git rm --cached password.txt', ok: c => !('password.txt' in R(c).ix) && 'password.txt' in st(c).w },
      { do: 'Ignore password.txt as well.', hint: 'echo password.txt >> .gitignore', ok: c => !st(c).neu.includes('password.txt') && /log/.test(st(c).w['.gitignore']) },
      { do: 'Commit both changes.', hint: 'git add . && git commit -m "Ignore logs and password"', ok: c => '.gitignore' in hd(c).t && !('password.txt' in hd(c).t) } ] } ] },
  { name: 'Undoing', lessons: [
    { id: 'restore', title: 'Throw away an edit', about: 'Until you commit, Git can put a file back to its last saved version. Unstaging is different: it only takes the file out of the next commit, and your edit stays.', refs: ['git-restore', 'git-status'], setup: [...CAFE, 'echo "Free coffee for all" > menu.txt', 'echo "Closed Monday" >> hours.txt', 'git add hours.txt'], tasks: [
      { do: 'Discard the bad edit to menu.txt.', hint: 'git restore menu.txt', ok: c => /Tea/.test(st(c).w['menu.txt']) },
      { do: 'Unstage hours.txt, but keep the edit.', hint: 'git restore --staged hours.txt', ok: c => !st(c).staged.length && /Monday/.test(st(c).w['hours.txt']) } ] },
    { id: 'undo-commit', title: 'Undo a commit', about: 'git reset moves the branch back, which suits commits only you have. git revert adds a new commit that cancels an old one, which is the safe choice once others have it.', refs: ['git-reset', 'git-revert', 'git-commit'], setup: [...CAFE, 'echo "Juice 3" >> menu.txt', 'git commit -am "Add juice"', 'echo "Open all night" > hours.txt', 'git commit -am "Chnage hours"'], tasks: [
      { do: 'The last message has a typo. Fix it without making a new commit.', hint: 'git commit --amend -m "Change hours"', ok: c => !/Chnage/.test(hd(c).m) && count(c, 'main') === 3 },
      { do: 'Undo the last commit, but keep its change staged.', hint: 'git reset --soft HEAD~1', ok: c => count(c, 'main') === 2 && st(c).staged.some(x => x[1] === 'hours.txt') },
      { do: 'You don\'t want that change after all. Drop everything uncommitted.', hint: 'git reset --hard', ok: c => !st(c).staged.length && !st(c).un.length },
      { do: 'Cancel the "Add juice" commit in the safe way, with a new commit.', hint: 'git revert HEAD', ok: c => /^Revert/.test(hd(c).m) && !/Juice/.test(hd(c).t['menu.txt']) } ] },
    { id: 'reflog', title: 'Recover a lost commit', about: 'Git rarely forgets. The reflog lists every place your branch has been, including commits you can no longer see in the log.', refs: ['git-reflog', 'git-reset'], setup: [...CAFE, 'echo "Secret sauce: honey" > sauce.txt', 'git add .', 'git commit -m "Add secret sauce"', 'git reset --hard HEAD~1'], tasks: [
      { do: 'A hard reset removed sauce.txt. Look through the reflog.', hint: 'git reflog', ok: c => /reflog/.test(c.line) && /secret sauce/.test(c.out) },
      { do: 'Go back to the commit that had it.', hint: 'git reset --hard HEAD@{1}', ok: c => 'sauce.txt' in st(c).w && 'sauce.txt' in hd(c).t } ] },
    { id: 'stash', title: 'Put work aside', about: 'You are halfway through something when an urgent fix arrives. git stash hides your unfinished changes and gives you a clean copy.', refs: ['git-stash', 'git-status'], setup: [...CAFE, 'echo "Soup ?" >> menu.txt'], tasks: [
      { do: 'Stash the unfinished change to menu.txt.', hint: 'git stash', ok: c => R(c).stash.length === 1 && !st(c).un.length },
      { do: 'Do the urgent fix: make hours.txt say "Open 8 to 5" and commit it.', hint: 'echo "Open 8 to 5" > hours.txt; git commit -am "Open earlier"', ok: c => /8/.test(hd(c).t['hours.txt']) },
      { do: 'Bring your unfinished change back.', hint: 'git stash pop', ok: c => /Soup/.test(st(c).w['menu.txt']) && !R(c).stash.length } ] } ] },
  { name: 'Branches', lessons: [
    { id: 'branch', title: 'Try an idea on a branch', about: 'A branch is a separate line of commits. You can experiment there while main stays as it was. Switching branches changes the files in your directory.', refs: ['git-switch', 'git-branch'], setup: CAFE, tasks: [
      { do: 'Create a branch called drinks and move to it.', hint: 'git switch -c drinks', ok: c => R(c).head === 'drinks' },
      { do: 'Add Smoothie to menu.txt and commit.', hint: 'echo "Smoothie 5" >> menu.txt; git commit -am "Add smoothie"', ok: c => R(c).head === 'drinks' && /Smoothie/.test(hd(c).t['menu.txt']) },
      { do: 'Go back to main and read menu.txt. The smoothie isn\'t there.', hint: 'git switch main; cat menu.txt', ok: c => R(c).head === 'main' && /cat/.test(c.line) && /Tea/.test(c.out) },
      { do: 'List your branches.', hint: 'git branch', ok: c => /git branch/.test(c.line) && /drinks/.test(c.out) } ] },
    { id: 'merge', title: 'Merge a branch', about: 'Merging brings the commits of another branch into the one you are on. If main has not moved, Git simply slides it forward. If both have moved, Git makes a merge commit with two parents.', refs: ['git-merge', 'git-branch', 'git-log'], setup: [...CAFE, 'git switch -c drinks', 'echo "Smoothie 5" >> menu.txt', 'git commit -am "Add smoothie"', 'git switch main', 'git switch -c weekend', 'echo "Weekend 10 to 4" >> hours.txt', 'git commit -am "Add weekend hours"', 'git switch main'], tasks: [
      { do: 'Merge drinks into main.', hint: 'git merge drinks', ok: c => R(c).head === 'main' && /Smoothie/.test(hd(c).t['menu.txt']) },
      { do: 'Merge weekend too. This time you get a merge commit.', hint: 'git merge weekend', ok: c => /Weekend/.test(hd(c).t['hours.txt']) && hd(c).p.length === 2 },
      { do: 'Delete both branches, since their work is now in main.', hint: 'git branch -d drinks weekend', ok: c => Object.keys(R(c).br).join() === 'main' },
      { do: 'Draw the history as a graph.', hint: 'git log --oneline --graph', ok: c => /--graph/.test(c.line) && /\*/.test(c.out) } ] },
    { id: 'conflict', title: 'Solve a conflict', about: 'When two branches change the same line, Git can\'t choose. It marks both versions in the file and waits. You edit the file to what it should say, then add and commit it.', refs: ['git-merge', 'git-status'], setup: [...CAFE, 'git switch -c sale', 'printf "Coffee 2\\nTea 2\\n" > menu.txt', 'git commit -am "Coffee on sale"', 'git switch main', 'printf "Coffee 4\\nTea 2\\n" > menu.txt', 'git commit -am "Raise coffee price"'], tasks: [
      { do: 'Merge sale into main. It will stop with a conflict.', hint: 'git merge sale', ok: c => !!R(c).merge },
      { do: 'Look at the marks Git left in menu.txt.', hint: 'cat menu.txt', ok: c => /<<<<<<</.test(c.out) },
      { do: 'Edit the file so it says Coffee 3 and Tea 2, with no marks left. nano works, too.', hint: 'printf "Coffee 3\\nTea 2\\n" > menu.txt', ok: c => /Coffee 3/.test(st(c).w['menu.txt']) && !/[<=>]{7}/.test(st(c).w['menu.txt']) },
      { do: 'Mark it as solved and finish the merge.', hint: 'git add menu.txt; git commit -m "Merge sale"', ok: c => !R(c).merge && hd(c).p.length === 2 && /Coffee 3/.test(hd(c).t['menu.txt']) } ] },
    { id: 'rebase', title: 'Rebase for a straight history', about: 'Rebase lifts your commits and replays them on top of another branch, so history reads as one line. The replayed commits get new IDs, so only rebase work you haven\'t shared.', refs: ['git-rebase', 'git-merge'], setup: [...CAFE, 'git switch -c drinks', 'echo "Lassi 3" > drinks.txt', 'git add .', 'git commit -m "Add drinks list"', 'git switch main', 'echo "Open 8 to 6" > hours.txt', 'git commit -am "New hours"', 'git switch drinks'], tasks: [
      { do: 'Put your drinks commit on top of main.', hint: 'git rebase main', ok: c => R(c).head === 'drinks' && hd(c).p[0] === R(c).br.main && 'drinks.txt' in hd(c).t },
      { do: 'Switch to main and merge drinks. It slides forward with no merge commit.', hint: 'git switch main; git merge drinks', ok: c => R(c).head === 'main' && R(c).br.main === R(c).br.drinks } ] } ] },
  { name: 'Working together', lessons: [
    { id: 'clone', title: 'Clone and explore', about: 'Most projects live on a server such as GitHub. Cloning copies the whole project, with every version, to your machine. The server is then called origin.', refs: ['git-clone', 'git-remote', 'git-blame'], setup: ME, tasks: [
      { do: 'Clone https://example.com/recipes.git and go into it.', hint: 'git clone https://example.com/recipes.git && cd recipes', ok: c => c.s.cwd.endsWith('/recipes') && !!st(c) },
      { do: 'Show the address of the server.', hint: 'git remote -v', ok: c => /origin\s+https/.test(c.out) },
      { do: 'List all branches, including those on the server.', hint: 'git branch -a', ok: c => /remotes\/origin\/garlic/.test(c.out) },
      { do: 'Find out who wrote each line of bread.txt.', hint: 'git blame bread.txt', ok: c => /blame/.test(c.line) && /Ben/.test(c.out) } ] },
    { id: 'push', title: 'Push your work', about: 'Commits stay on your machine until you push them. The first push of a new branch needs -u, which links it to a branch on the server.', refs: ['git-push', 'git-remote'], setup: CAFE, tasks: [
      { do: 'Connect this repository to https://example.com/me/cafe.git and call it origin.', hint: 'git remote add origin https://example.com/me/cafe.git', ok: c => /example\.com/.test(R(c).rem.origin || '') },
      { do: 'Push main and link it.', hint: 'git push -u origin main', ok: c => R(c).up.main === 'origin/main' && R(c).rb['origin/main'] === R(c).br.main },
      { do: 'Add Cake to the menu, commit, and push again.', hint: 'echo "Cake 4" >> menu.txt; git commit -am "Add cake"; git push', ok: c => { const r = R(c), i = r.rb['origin/main']; return i && /Cake/.test(r.c[i].t['menu.txt']); } } ] },
    { id: 'pull', title: 'Pull a teammate\'s work', about: 'Others push while you work. git fetch downloads their commits so you can look first. git pull fetches and merges in one step. If your push is rejected, pull and try again.', refs: ['git-pull', 'git-fetch', 'git-push'], setup: sh => { LinuxLab.say(sh, ...ME, 'git clone https://example.com/recipes.git', 'cd recipes', 'printf "Salad\\n1 cucumber\\n" > salad.txt', 'git add .', 'git commit -m "Add salad"'); LinuxLab.teammate(sh, 'https://example.com/recipes', { 'tea.txt': 'Masala chai\n1 cup milk\n' }, 'Add chai'); }, tasks: [
      { do: 'Try to push your salad. It is rejected.', hint: 'git push', ok: c => /rejected/.test(c.err) },
      { do: 'Download the new commits without merging them.', hint: 'git fetch', ok: c => { const r = R(c); return 'tea.txt' in r.c[r.rb['origin/main']].t; } },
      { do: 'Bring them into your branch.', hint: 'git pull', ok: c => 'tea.txt' in hd(c).t && 'salad.txt' in hd(c).t },
      { do: 'Now push.', hint: 'git push', ok: c => R(c).rb['origin/main'] === R(c).br.main && 'salad.txt' in hd(c).t } ] },
    { id: 'feature', title: 'Work like a team', about: 'No step-by-step help here. On most teams you never commit to main directly. You make a branch, push it, and someone reviews it before it is merged.', refs: ['git-switch', 'git-push', 'git-tag'], setup: [...ME, 'git clone https://example.com/recipes.git', 'cd recipes'], tasks: [
      { do: 'On a new branch called pancakes, add pancakes.txt and commit it.', hint: 'git switch -c pancakes; echo "Pancakes: 2 eggs" > pancakes.txt; git add .; git commit -m "Add pancakes"', ok: c => { const r = R(c); return r.br.pancakes && 'pancakes.txt' in r.c[r.br.pancakes].t && !('pancakes.txt' in r.c[r.br.main].t); } },
      { do: 'Publish the branch.', hint: 'git push -u origin pancakes', ok: c => !!R(c).rb['origin/pancakes'] },
      { do: 'It is approved. Merge it into main and push main.', hint: 'git switch main; git merge pancakes; git push', ok: c => { const r = R(c); return 'pancakes.txt' in r.c[r.rb['origin/main']].t; } },
      { do: 'Tag this version v1.0.', hint: 'git tag v1.0', ok: c => !!R(c).tags['v1.0'] } ] } ] },
];
if (typeof module !== 'undefined') module.exports = { GIT_LINES };
