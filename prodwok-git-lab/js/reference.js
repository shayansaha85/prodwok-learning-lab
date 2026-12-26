const GIT_REF = String.raw`
# Starting out
@git config | set your name, email and preferences | git config [--global] name [value]
--global :: apply to every repository you use
--list :: show all settings
$ git config --global user.name "Asha Rao" :: The name on your commits
$ git config --global user.email asha@example.com :: The email on your commits
$ git config --list :: Check what is set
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
@git reflog | list everywhere HEAD has been | git reflog
$ git reflog :: Find commits you thought were lost
! After a mistaken reset, find the old commit here, then run git reset --hard with its ID.
@git bisect | find the commit that introduced a bug | git bisect start | good | bad
$ git bisect start; git bisect bad; git bisect good v1.0 :: Git halves the range each time you answer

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
@git rebase | replay your commits on top of another branch | git rebase [options] branch
--continue :: go on after fixing a conflict
--abort :: put everything back
-i COMMIT :: reorder, squash or edit commits
$ git switch -c tidy; git rebase origin/garlic :: Gives a straight line of history
! Never rebase commits that others already have. It gives them new IDs.
@git cherry-pick | copy one commit onto this branch | git cherry-pick commit
$ git cherry-pick origin/garlic :: Take only the latest commit from there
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
@git submodule | keep another repository inside this one | git submodule add url [path]
$ git submodule update --init :: Run after cloning a project that has them
@git worktree | check out two branches at once in separate directories | git worktree add path branch
$ git worktree add ../hotfix main :: Handy for a quick fix while mid-task
`;
if (typeof module !== 'undefined') module.exports = { GIT_REF };
