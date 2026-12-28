const GIT_REF = String.raw`
# Starting out
@git config | set your name, email and preferences | git config [--global] name [value]
--global :: apply to every repository you use
--list :: show all settings
--unset NAME :: remove a setting
alias.NAME :: your own short command
$ git config --global user.name "Asha Rao" :: The name on your commits
$ git config --global user.email asha@example.com :: The email on your commits
$ git config --list :: Check what is set
$ git config --global alias.st "status -s"; git st :: Your own command, git st
$ git config --global core.editor "code --wait" :: Write messages in VS Code
@git init | turn a directory into a Git repository | git init [directory]
-b NAME :: name of the first branch
$ mkdir demo; cd demo; git init :: Creates a hidden .git directory
! Deleting the .git directory deletes all the history.
@git clone | copy a repository, with its full history, from a server | git clone url [directory]
-b NAME :: start on this branch
--depth 1 :: only the latest version, for speed
$ git clone https://example.com/recipes.git :: Creates a recipes directory
@git help | read about any Git command | git help command
$ git help commit :: Options for git commit

# Saving work
@git status | show what has changed and what is staged | git status [options]
-s :: short, one line for each file
$ git status :: Run it often. It also suggests what to do next
@git add | choose changes to go into the next commit | git add file...
. :: everything in this directory
-A :: everything in the repository
-u :: only files Git already tracks
$ echo hi > note.txt; git add note.txt :: Stage one file
$ git add . :: Stage everything here
! Staging takes a copy. If you edit the file again, add it again.
@git commit | save the staged changes as a new version | git commit [options]
-m TEXT :: the message
-a :: stage every tracked file first
--amend :: replace the last commit
--fixup COMMIT :: a repair, to be folded in later with rebase --autosquash
--no-verify :: skip the hooks
--no-edit :: with --amend, keep the old message
$ echo "Open 9 to 5" > hours.txt; git add .; git commit -m "Add opening hours" :: Say what the change does
$ git commit --amend -m "Add opening times" :: Fix the last message
! Don't amend a commit you have already pushed, because others may have it.
@git rm | delete a file and stage the deletion | git rm file...
--cached :: stop tracking, but keep the file on disk
-r :: directories too
$ touch secrets.txt; git add .; git rm --cached secrets.txt :: For a file that should never have been added
@git mv | rename or move a file and stage the change | git mv old new
$ git mv README.md readme.md :: Same as mv, then git add
@gitignore=.gitignore | list files Git should ignore | one pattern on each line
*.log :: every file ending in .log
build/ :: a whole directory
/todo.txt :: only at the top of the repository
$ echo "*.log" > .gitignore; touch debug.log; git status -s :: debug.log doesn't appear
! It has no effect on files that are already tracked. Use git rm --cached first.
@git clean | delete files Git doesn't track | git clean -n | -f [-d]
-n :: only show what would go
-f :: really delete
-d :: directories too
$ git clean -n :: Always look first
! Deleted untracked files can't be recovered.

# Looking back
@git log | show the history of commits | git log [options] [branch] [-- file]
--oneline :: one line for each commit
--graph --all :: draw every branch
-n N :: only the last N
-p :: include the changes
--author=NAME :: one person's commits
--grep=TEXT :: only messages with this text
-S TEXT :: commits that added or removed this text
--stat :: how many lines changed in each file
--no-merges :: leave out merge commits
--pretty=format:"%h %an %s" :: your own layout
$ git log --oneline :: Quick history
$ git log --oneline --graph --all :: See how branches join
$ git log -- soup.txt :: History of one file
@git show | show one commit and what it changed | git show [commit]
commit:file :: print a file as it was then
$ git show HEAD :: The latest commit
$ git show HEAD~1:soup.txt :: An older version of a file
@git diff | show changes line by line | git diff [options] [commits] [-- file]
--staged :: staged changes, ready to commit
--stat :: totals only
A..B :: between two commits or branches
$ git diff :: Changes not staged yet
$ git diff --staged :: What the next commit will contain
$ git diff main..origin/garlic :: Compare two branches
@git blame | show who last changed each line | git blame file
$ git blame soup.txt :: Commit, author and date for each line
@git grep | search the tracked files | git grep [-n] text
$ git grep -n Salt :: With line numbers
@git shortlog | summarise commits by author | git shortlog [-s]
-s :: counts only
$ git shortlog -s :: Commits for each person
@git difftool | see changes in a graphical program | git difftool [commit]
$ git difftool HEAD~1 :: Set the program with git config diff.tool
@git reflog | list everywhere HEAD has been | git reflog
$ git reflog :: Find commits you thought were lost
! After a mistaken reset, find the old commit here, then run git reset --hard with its ID.
@git bisect | find the commit that introduced a bug | git bisect start | good | bad
run CMD :: let a test decide. It must fail on bad commits
reset :: finish, and go back to your branch
$ git bisect start HEAD HEAD~1 :: First the bad commit, then the good one
$ git bisect reset :: Back to normal

# Branches
@git branch | list, create, rename or delete branches | git branch [options] [name]
-a :: include branches on the server
-v :: show the last commit of each
-d NAME :: delete a merged branch
-D NAME :: delete even if not merged
-m NEW :: rename the current branch
$ git branch :: The star marks where you are
$ git branch idea :: Create, but stay where you are
@git switch | move to another branch | git switch [options] branch
-c NAME :: create it first
- :: back to the previous branch
--detach COMMIT :: look at an old commit
$ git switch -c feature :: Create and move
$ git switch - :: Go back
@git checkout | older command that switches branches and restores files | git checkout branch | git checkout -- file
-b NAME :: create a branch and move to it
$ git checkout -b trial :: Same as git switch -c trial
! git switch and git restore split this into two clearer commands.
@git merge | bring another branch's commits into this one | git merge [options] branch
--no-ff :: always make a merge commit
--abort :: give up and go back
$ git merge origin/garlic :: Run it from the branch that should receive the work
! In a conflict, edit the file, remove the <<<<<<<, ======= and >>>>>>> lines, then git add and git commit.
@git mergetool | solve conflicts in a graphical program | git mergetool
$ git mergetool :: Set the program with git config merge.tool
@git rebase | replay your commits on top of another branch | git rebase [options] branch
--continue :: go on after fixing a conflict
--abort :: put everything back
-i COMMIT :: reorder, squash or edit commits
$ git switch -c tidy; git rebase origin/garlic :: Gives a straight line of history
! Never rebase commits that others already have. It gives them new IDs.
@git cherry-pick | copy one commit onto this branch | git cherry-pick commit
$ git cherry-pick origin/garlic :: Take only the latest commit from there
@git describe | name a commit after the nearest tag | git describe [options] [commit]
--tags :: also use plain tags
--always :: fall back to the short ID
$ git tag -a v1.0 -m "First release" HEAD~1; git describe :: v1.0-1-g... means 1 commit after v1.0
@git notes | pin a note to a commit without changing it | git notes add -m text [commit]
show, remove :: read or delete it
$ git notes add -m "Tested by Ben"; git log -1 :: The log shows it
@git tag | give a commit a permanent name, such as a version | git tag [options] [name] [commit]
-a NAME -m TEXT :: tag with a message
-d NAME :: delete
$ git tag -a v1.0 -m "First release" :: Mark this commit
$ git tag :: List tags

# Undoing
@git restore | throw away changes to a file, or unstage it | git restore [options] file...
--staged :: unstage, but keep the edit
--source COMMIT :: take the file from an older commit
$ echo oops >> soup.txt; git restore soup.txt :: Back to the last version
$ git restore --source HEAD~1 bread.txt :: Bring back an older version
! Restoring the working copy deletes your unsaved edits for good.
@git reset | move the branch back to an earlier commit | git reset [--soft | --mixed | --hard] [commit]
--soft :: keep the changes, staged
--mixed :: keep the changes, not staged (the default)
--hard :: throw the changes away
$ git reset --soft HEAD~1 :: Undo the last commit, keep the work
$ git reset --hard HEAD :: Drop all uncommitted changes
! --hard can destroy work. For commits you have pushed, use git revert.
@git revert | undo a commit by adding an opposite one | git revert commit
$ git revert HEAD :: Safe on shared branches, because history isn't rewritten
@git stash | put unfinished changes aside, and bring them back | git stash [push | list | pop | apply | drop]
push -m TEXT :: save with a note
-u :: include new files
pop :: bring back and remove from the list
list :: show what is stored
$ echo draft >> soup.txt; git stash :: Your files are clean again
$ git stash pop :: Bring the changes back

# Working with others
@git remote | manage the servers this repository knows | git remote [command]
-v :: show addresses
add NAME URL :: connect a server
remove NAME :: forget it
$ git remote -v :: Where do push and pull go?
$ git remote add backup https://example.com/me/backup.git :: Add a second server
@git fetch | download new commits without changing your files | git fetch [remote]
--prune :: forget branches deleted on the server
$ git fetch; git log --oneline HEAD..origin/main :: See what is new before merging
@git pull | download new commits and merge them | git pull [options] [remote branch]
--rebase :: put your commits on top, instead of merging
--ff-only :: refuse if a merge would be needed
$ git pull :: Fetch, then merge
@git push | send your commits to the server | git push [options] [remote] [branch]
-u origin NAME :: first push of a branch, remembers where it goes
--tags :: send tags
--delete origin NAME :: delete a branch on the server
--force-with-lease :: overwrite, but only if nobody else has pushed
$ git push -u origin main :: Afterwards plain git push is enough
! If a push is rejected, pull first. Avoid --force on shared branches.
@git ls-remote | list the branches and tags on a server, without downloading | git ls-remote [remote]
$ git ls-remote origin :: What the server has right now
@git submodule | keep another repository inside yours, fixed at one commit | git submodule add | status | update
add URL [DIR] :: add a repository as a directory
status :: which commit each one is at. A minus means it is not downloaded yet
update --init :: download the ones your project needs
update --remote :: move to the newest commit
foreach CMD :: run a command in each
$ git submodule add https://example.com/units.git units :: Adds the directory and a .gitmodules file
$ git submodule status :: The exact commit in use
! After git clone, the directory is empty until you run git submodule update --init.
@git worktree | check out two branches at once in separate directories | git worktree add path [branch]
add -b NAME PATH :: new branch in a new directory
list :: all your worktrees
remove PATH :: delete one. Its branch stays
$ git worktree add -b hotfix ../hotfix; git worktree list :: Handy for a quick fix while mid-task
! One branch can only be open in one worktree.
@git request-pull | write a summary that asks someone to pull your branch | git request-pull start url [end]
$ git request-pull v1.0 https://example.com/me/cafe.git main :: Text to paste into an email

# Patches and email
@git format-patch | save commits as patch files | git format-patch range
-N :: the last N commits
-o DIR :: put the files in a directory
--stdout :: print them instead
$ git format-patch -1 :: One file for the latest commit
@git apply | apply a patch to your files, without a commit | git apply [options] file
--check :: only test whether it fits
-R :: undo the patch
--stat :: list what it changes
$ echo "Pepper" >> soup.txt; git diff > p.patch; git restore soup.txt; git apply p.patch :: Save an edit, undo it, and put it back
@git am | turn patch files into commits | git am file...
$ git format-patch -1 --stdout origin/garlic > g.patch; git am g.patch :: Keeps the author and the message
@git send-email | send patches by email | git send-email file...
$ git send-email --to=list@example.com 0001-Fix.patch :: Needs your mail server in git config
@git imap-send | put patches in the drafts folder of a mailbox | git imap-send
$ git format-patch --stdout origin | git imap-send :: Then send them from your mail program
@git range-diff | compare two versions of a branch, such as before and after a rebase | git range-diff base old new
$ git range-diff main old-topic topic :: Shows what changed in each commit

# Hooks and settings files
@git-hooks=hooks | scripts that Git runs at certain moments | .git/hooks/NAME
pre-commit :: before a commit. A failure cancels it
commit-msg :: checks the message. Gets its file name
pre-push :: before a push
post-merge :: after a merge or a pull
$ printf '#!/bin/sh⏎! grep -n TODO *.txt⏎' > .git/hooks/pre-commit; chmod +x .git/hooks/pre-commit :: Refuse commits that contain TODO
! The file must be executable. Hooks are not copied when someone clones the project.
@gitattributes=.gitattributes | set how Git treats certain files | pattern setting
text=auto :: fix line endings between Windows and Linux
binary :: don't show or merge as text
diff=python :: show function names in the diff
$ echo "*.png binary" > .gitattributes :: Pictures are not text
$ echo "* text=auto" >> .gitattributes :: One rule for line endings, for the whole team
@gitmodules=.gitmodules | the list of submodules in a project | [submodule "name"] path = ... url = ...
$ cat .gitmodules :: Written by git submodule add. Commit it
@git-credentials=credentials | how Git remembers your sign-in | git config credential.helper NAME
cache :: in memory, for 15 minutes
store :: in a plain file. Anyone who can read it has your password
manager :: the safe store of your system, as in Git for Windows
$ git config --global credential.helper cache :: Ask less often
! GitHub and most others want an access token or an SSH key in place of your password.
@git sparse-checkout | have only some directories of a huge project on disk | git sparse-checkout set dir...
$ git sparse-checkout set docs :: Only docs, plus the files at the top
@git rerere | remember how you solved a conflict, and do it again by itself | git config rerere.enabled true
$ git config --global rerere.enabled true :: Useful with long-lived branches

# Upkeep
@git count-objects | count stored objects | git count-objects [-v]
$ git count-objects -v :: Loose and packed
@git gc | pack the repository and delete what is no longer needed | git gc
$ git gc :: Git also does this by itself
@git fsck | check that nothing is damaged, and find lost commits | git fsck [options]
--lost-found :: list commits that no branch leads to
$ git fsck :: No news is good news
@git maintenance | do the upkeep in the background, on a schedule | git maintenance start
$ git maintenance start :: Worth it for very big repositories
@git archive | make a zip or tar of one version, without the history | git archive -o file commit
$ git archive -o cafe-1.0.zip v1.0 :: Give people the files only
@git bundle | put a whole repository in one file | git bundle create file branch
$ git bundle create cafe.bundle --all :: Carry it on a USB stick, then git clone cafe.bundle
@git filter-repo | rewrite the whole history, such as to remove a password | git filter-repo --path file --invert-paths
$ git filter-repo --path secret.txt --invert-paths :: Everyone must clone again afterwards
! A separate download. It replaces git filter-branch, which Git itself advises against. Change the password as well, because copies may exist.
@git fast-import | load history from another system | git fast-import < file
$ git fast-export --all | git -C ../copy fast-import :: Its partner is git fast-export
@git svn | use Git with a Subversion server | git svn clone url
$ git svn clone https://svn.example.com/repo :: For moving old projects to Git
@git daemon | share repositories on a local network, read only | git daemon --base-path=dir
$ git daemon --base-path=/srv/git --export-all :: Anyone who can reach it can read it
@git instaweb | browse a repository in a web page on your machine | git instaweb
$ git instaweb --httpd=python :: git instaweb --stop ends it
@git bugreport | collect the facts for a report about Git itself | git bugreport
$ git bugreport :: Makes a text file to fill in

# Inside Git
@revisions=revisions | ways to name a commit | HEAD~2, main..drinks, HEAD:file
HEAD :: the commit you are on
HEAD~2 :: two commits back
HEAD^2 :: the second parent of a merge
HEAD@{1} :: where HEAD was one move ago
@{u} :: the server branch that yours is linked to
A..B :: commits in B that are not in A
A...B :: with git diff, B since it split from A
COMMIT:FILE :: a file as it was in that commit
$ git show HEAD~1 :: The one before the latest
$ git log --oneline main..origin/garlic :: What the garlic branch would add
$ git show HEAD:soup.txt :: The committed file, whatever you have changed since
@git cat-file | print an object | git cat-file -t | -s | -p object
-t :: its type
-s :: its size
-p :: its contents
$ git cat-file -p HEAD :: The tree, the parent and the author
$ git cat-file -p HEAD:soup.txt :: A file, which Git calls a blob
@git ls-tree | list the files of a commit | git ls-tree [-r] commit
-r :: also inside directories
--name-only :: only the names
$ git ls-tree HEAD :: Type, ID and name
@git hash-object | work out the ID a file would have | git hash-object [-w] file
-w :: also store it
$ git hash-object soup.txt :: The same contents always give the same ID
! This lab makes its IDs in another way, so they differ from the ones on a real machine.
@git ls-files | list the files Git tracks | git ls-files [options]
-s :: with their IDs, straight from the index
-o --exclude-standard :: files that are not tracked or ignored
-m :: files you have changed
$ git ls-files -s :: What is in the staging area
@git check-ignore | find out why a file is ignored | git check-ignore -v file
-v :: show the rule
$ echo "*.log" > .gitignore; git check-ignore -v a.log :: The rule, and its line
@git write-tree | store the staging area as a tree | git write-tree
$ git write-tree :: Prints the ID of the tree
@git commit-tree | make a commit from a tree | git commit-tree tree -p parent -m text
$ git commit-tree $(git write-tree) -p HEAD -m "By hand" :: Prints the ID. No branch points to it yet
@git update-ref | point a branch at a commit | git update-ref refs/heads/name commit
-d :: delete the name
$ git update-ref refs/heads/spare HEAD~1 :: The same as git branch spare HEAD~1
@git rev-parse | turn a name into a commit ID | git rev-parse name
--short :: a short ID
--show-toplevel :: the top directory of the repository
--abbrev-ref HEAD :: the branch you are on
$ git rev-parse HEAD :: The full ID
$ git rev-parse --show-toplevel :: Useful in scripts
@git rev-list | list or count commits, for scripts | git rev-list [--count] range
$ git rev-list --count HEAD :: How many commits so far
@git merge-base | find where two branches split | git merge-base a b
--is-ancestor :: only succeed if a is part of b
$ git merge-base main origin/garlic :: The last commit they share
@git show-ref | list branches and tags with their commits | git show-ref
$ git show-ref :: Full names, such as refs/heads/main
@git for-each-ref | list branches and tags in your own format | git for-each-ref [--format=...] [refs/heads]
$ git for-each-ref --format="%(refname:short) %(subject)" refs/remotes :: The latest commit of each branch
@git symbolic-ref | see or set which branch HEAD stands for | git symbolic-ref HEAD
$ git symbolic-ref --short HEAD :: The current branch
@git read-tree | load a tree into the staging area | git read-tree tree
$ git read-tree HEAD~1 :: Your files stay as they are
@git update-index | change single entries of the staging area | git update-index [options] file
--chmod=+x :: record that a script is executable, also on Windows
$ git update-index --chmod=+x deploy.sh :: Then commit
@git verify-pack | look inside a pack file | git verify-pack -v file
$ git verify-pack -v .git/objects/pack/*.idx :: Finds the largest files in a repository
@workflows=workflows | how teams agree to use branches | main + short branches
Trunk based :: tiny branches, merged into main every day
Feature branches :: one branch for each change, reviewed before the merge
Git Flow :: separate develop and release branches. Suits software with versions
Forks :: each person has their own copy. Usual in open source
$ git switch -c fix-typo; echo "Enjoy" >> README.md; git commit -am "Fix typo"; git push -u origin fix-typo :: One small change, ready for review
`;
if (typeof module !== 'undefined') module.exports = { GIT_REF };
