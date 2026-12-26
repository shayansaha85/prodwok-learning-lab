/* The command library. To add a command, copy the pattern:
   # Category
   @name | what it does | syntax
   -flag :: meaning
   $ example :: explanation
   ! note or warning                                                        */
var LIB_TEXT = String.raw`
# Finding your way
@pwd | print the full path of the directory you are in | pwd
$ pwd :: Shows something like /home/learner
@ls | list the contents of a directory | ls [options] [path...]
-l :: long format: permissions, owner, size, date
-a :: include hidden names that start with a dot
-h :: with -l, show sizes as K, M, G
-t :: newest first
-S :: largest first
-r :: reverse the order
-R :: list subdirectories too
-d :: show the directory itself, not its contents
$ ls :: List the current directory
$ ls -la :: Everything, including hidden files, in detail
$ ls -lhS Downloads :: Downloads, largest first, readable sizes
$ ls *.txt :: Only names ending in .txt
@cd | change to another directory | cd [directory]
.. :: the parent directory
~ :: your home directory
- :: the directory you were in before
$ cd Documents :: Go into Documents
$ cd .. :: Go up one level
$ cd :: Go home from anywhere
$ cd - :: Jump back to the previous directory
! cd is built into the shell, so sudo cd does not work.
@tree | draw a directory and its contents as a tree | tree [options] [directory]
-L N :: go only N levels deep
-d :: directories only
-a :: include hidden files
$ tree projects :: Draw the projects directory
$ tree -L 1 :: One level only
@find | search for files by name, type, size, age or permissions | find [path] [tests] [action]
-name PATTERN :: match the name, for example '*.log'
-iname PATTERN :: same, ignoring upper and lower case
-type f|d :: files or directories
-size +10M :: larger than 10 MB (use - for smaller)
-mtime -7 :: changed in the last 7 days
-maxdepth N :: limit how deep to look
-empty :: empty files or directories
-exec CMD {} \; :: run a command on each result
-delete :: delete each result
$ find . -name '*.txt' :: Every .txt file below here
$ find ~ -type f -size +100M :: Files over 100 MB in your home
$ find . -name '*.sh' -exec ls -l {} \; :: Run ls -l on each script found
$ find . -mtime +30 :: Not changed for more than 30 days
! Quote the pattern, or the shell expands it before find sees it. Run once without -delete to check the list first.
@locate | find files by name using a prebuilt index | locate [options] name
-i :: ignore case
$ locate passwd :: Every path that contains passwd
! On a real system the index refreshes about once a day. Update it now with sudo updatedb.
@which | show which program file a command runs | which command...
$ which grep :: Prints /usr/bin/grep
@whereis | locate a command's program and manual files | whereis command...
$ whereis ls :: Program and manual page locations
@type | tell whether a name is an alias, built-in or program | type name...
$ type cd :: cd is a shell builtin
$ type ll :: Shows what the alias stands for
@file | work out what kind of data a file holds | file name...
-b :: leave out the file name
$ file welcome.txt :: Looks at the content, not the extension
$ file Downloads/* :: Check every file in Downloads
@stat | show a file's size, permissions, owner and times | stat [options] file...
-c FORMAT :: print chosen fields, for example '%a %n'
$ stat welcome.txt :: Full details
$ stat -c '%a %n' welcome.txt :: Permissions as numbers, then the name
@basename | strip the directory part from a path | basename path [suffix]
$ basename /home/learner/data/sales.csv .csv :: Prints sales
@dirname | keep only the directory part of a path | dirname path
$ dirname /home/learner/data/sales.csv :: Prints /home/learner/data
@realpath | print the full path with links resolved | realpath path...
$ realpath welcome.txt :: Absolute path of the file
@readlink | show where a symbolic link points | readlink [options] link
-f :: follow every link to the final path
$ readlink /bin :: Prints usr/bin

# Files and directories
@mkdir | create directories | mkdir [options] directory...
-p :: create missing parents, and don't complain if it exists
-v :: say what was created
-m MODE :: set permissions while creating
$ mkdir photos :: Make one directory
$ mkdir -p work/2026/reports :: Make the whole path at once
$ mkdir {jan,feb,mar} :: Make three directories
@rmdir | remove empty directories | rmdir directory...
-p :: also remove parents that become empty
$ mkdir old; rmdir old :: Works only because old is empty
! For a directory with files in it, use rm -r.
@touch | create an empty file, or update a file's time | touch [options] file...
-c :: don't create the file if it's missing
-d DATE :: use this date instead of now
$ touch draft.txt :: Create draft.txt, or refresh its time
$ touch file{1..5}.txt :: Create five files
@cp | copy files and directories | cp [options] source... destination
-r :: copy directories and everything inside
-i :: ask before overwriting
-n :: never overwrite
-p :: keep permissions, owner and times
-a :: archive: -r and -p together
-v :: show each file as it is copied
$ cp welcome.txt backup.txt :: Copy to a new name
$ cp welcome.txt Documents/ :: Copy into a directory
$ cp -r projects projects-copy :: Copy a whole directory
! cp overwrites silently. Use -i while you are learning.
@mv | move or rename files and directories | mv [options] source... destination
-i :: ask before overwriting
-n :: never overwrite
-v :: show each move
$ touch a.txt; mv a.txt b.txt :: Rename a.txt to b.txt
$ mv -v *.txt Documents/ :: Move all .txt files into Documents
@rm | delete files and directories | rm [options] name...
-r :: delete directories and everything inside
-f :: don't ask, and ignore missing files
-i :: ask before each delete
-v :: show each delete
$ rm welcome.txt :: Delete one file
$ rm -r projects :: Delete a directory and its contents
! There is no recycle bin. Check the path with ls before using rm -r, and be extra careful with *.
@ln | create links between files | ln [options] target link-name
-s :: symbolic link (a pointer to a path)
-f :: replace an existing link
$ ln -s Documents/notes.txt notes :: A shortcut called notes
$ ln welcome.txt second-name.txt :: Hard link: two names for the same data
! If the target is deleted, a symbolic link breaks but a hard link still holds the data.
@du | show how much space files and directories use | du [options] [path...]
-h :: sizes as K, M, G
-s :: only the total for each argument
-a :: include files, not just directories
-d N :: show only N levels
$ du -sh Downloads :: Total size of Downloads
$ du -h -d 1 ~ | sort -h :: Biggest directories last
@df | show free space on each file system | df [options]
-h :: sizes as K, M, G
-T :: show the file system type
$ df -h :: Is the disk full?
@split | cut a file into smaller pieces | split [options] file [prefix]
-l N :: N lines in each piece
-b SIZE :: SIZE bytes in each piece, for example 10M
$ split -l 3 data/fruits.txt part_ :: Makes part_aa, part_ab and so on
@dd | copy raw data block by block | dd if=input of=output [bs=size] [count=n]
if= :: read from this file or device
of= :: write to this file or device
bs= :: block size, for example 4M
status=progress :: show progress
$ dd if=/dev/zero of=test.img bs=1M count=100 :: Make a 100 MB file of zeros
$ sudo dd if=linux.iso of=/dev/sdX bs=4M status=progress :: Write an installer to a USB stick
! A wrong of= wipes that disk without asking. Check the device name with lsblk every time.
@rsync | copy and sync files, locally or over SSH, sending only changes | rsync [options] source destination
-a :: archive: keep permissions, times and links
-v :: show files
-z :: compress while sending
--delete :: remove files at the destination that are gone from the source
-n :: dry run: show what would happen
$ rsync -av photos/ backup/photos/ :: Mirror a directory
$ rsync -avz site/ user@example.com:/var/www/ :: Upload over SSH
! A slash after the source means "the contents of". Try -n first when using --delete.
@truncate | shrink or grow a file to an exact size | truncate -s size file...
-s SIZE :: the new size, for example 0 or 10M
$ truncate -s 0 app.log :: Empty a log without deleting it
@shred | overwrite a file so it is hard to recover | shred [options] file...
-u :: delete the file afterwards
-n N :: number of passes
$ shred -u secret.txt :: Overwrite, then delete
! Not reliable on SSDs or on file systems that keep snapshots.

# Reading files
@cat | print files, or join several together | cat [options] [file...]
-n :: number the lines
-A :: mark line ends with $
$ cat welcome.txt :: Print a file
$ cat -n Documents/notes.txt :: Print with line numbers
$ cat Documents/notes.txt Documents/todo.txt > all.txt :: Join two files into one
@less | read a file one screen at a time | less [options] file
-N :: show line numbers
Space, b :: next page, previous page
/word :: search forward (n for the next match)
q :: quit
$ less /var/log/syslog :: Scroll through a log
! In this playground the whole file prints at once, since there is a scroll bar.
@more | read a file page by page (older and simpler than less) | more file
$ more Documents/notes.txt :: Space for the next page, q to quit
@head | show the first lines of a file | head [options] [file...]
-n N :: show N lines (10 if not given)
-c N :: show N bytes
$ head -n 3 data/employees.csv :: The first three lines
@tail | show the last lines of a file | tail [options] [file...]
-n N :: show N lines
-n +N :: start at line N
-f :: keep showing new lines as they arrive
$ tail -n 5 /var/log/syslog :: The five latest log lines
$ tail -n +2 data/employees.csv :: Everything except the header
$ tail -f /var/log/syslog :: Watch a log live
@tac | print a file with the last line first | tac file...
$ tac Documents/notes.txt :: Reverse the line order
@rev | reverse the characters in each line | rev [file...]
$ echo linux | rev :: Prints xunil
@nl | number the lines that aren't blank | nl [options] file
-b a :: number blank lines too
$ nl Documents/notes.txt :: Print with line numbers
@wc | count lines, words and bytes | wc [options] [file...]
-l :: lines only
-w :: words only
-c :: bytes only
-m :: characters only
$ wc -l data/fruits.txt :: How many lines
$ ls | wc -l :: How many items in this directory
@strings | print the readable text inside a binary file | strings file
$ strings Downloads/movie.mp4 :: Look for text in a video file
@xxd | show a file's bytes in hexadecimal | xxd file
$ echo hi | xxd :: 68 69 0a: h, i and a newline
@diff | show the differences between two files | diff [options] file1 file2
-u :: unified format, as used by git
-r :: compare directories, including subdirectories
-q :: only say whether they differ
-i :: ignore case
$ sort data/fruits.txt > sorted.txt; diff data/fruits.txt sorted.txt :: < is the first file, > is the second
$ diff -u data/fruits.txt sorted.txt :: The same with context lines
@cmp | compare two files byte by byte | cmp file1 file2
-s :: print nothing, just set the exit code
$ cmp welcome.txt Documents/notes.txt :: Reports the first difference
@comm | compare two sorted files line by line | comm [options] file1 file2
-12 :: only lines found in both
-23 :: only lines found just in the first
$ sort -u data/fruits.txt > a.txt; sort /usr/share/dict/words > b.txt; comm -12 a.txt b.txt :: Lines found in both files

# Text processing
@grep | search for lines that match a pattern | grep [options] pattern [file...]
-i :: ignore case
-n :: show line numbers
-v :: show lines that do not match
-c :: count matching lines
-r :: search a directory and everything below it
-l :: show only file names
-w :: match whole words
-o :: show only the part that matched
-E :: extended patterns: | + ? ( )
-A N, -B N, -C N :: also show N lines after, before, or around
$ grep ERROR /var/log/syslog :: Lines that contain ERROR
$ grep -rn TODO projects :: Find TODO in every project file
$ grep -v '^#' /etc/ssh/sshd_config :: Skip comment lines
$ grep -E 'ERROR|WARNING' /var/log/syslog :: Either word
@sort | sort lines of text | sort [options] [file...]
-n :: by number, not alphabetically
-r :: reverse
-u :: drop duplicates
-k N :: sort by column N
-t C :: columns are separated by C
-h :: understand sizes such as 2K and 1G
$ sort data/fruits.txt :: Alphabetical order
$ sort -t, -k4 -nr data/employees.csv :: By salary, highest first
@uniq | drop or count repeated neighbouring lines | uniq [options] [file]
-c :: put a count before each line
-d :: only lines that repeat
-u :: only lines that don't repeat
$ sort data/fruits.txt | uniq -c :: Count each fruit
! uniq only compares neighbouring lines, so sort first.
@cut | pick columns or characters from each line | cut [options] [file...]
-d C :: the separator (Tab if not given)
-f LIST :: fields to keep, for example 1,3 or 2-
-c LIST :: character positions to keep
$ cut -d, -f1,3 data/employees.csv :: Name and city
$ cut -d: -f1 /etc/passwd :: Every user name
@paste | join files side by side | paste [options] file...
-d C :: separator to use
-s :: turn a file's lines into one row
$ paste -sd, data/numbers.txt :: All numbers on one line
@join | join two sorted files on a shared column | join [options] file1 file2
-t C :: separator
-1 N, -2 N :: column to match in each file
$ echo "1 Ana" > a; echo "1 Pune" > b; join a b :: Prints 1 Ana Pune
@tr | replace or delete characters | tr [options] set1 [set2]
-d :: delete the characters in set1
-s :: squeeze repeats into one
-c :: use everything not in set1
$ echo hello | tr a-z A-Z :: Prints HELLO
$ echo "a  b   c" | tr -s ' ' :: Squeeze repeated spaces
$ echo "tel 555-0142" | tr -cd 0-9 :: Keep only the digits
! tr reads only from a pipe or <. It doesn't take file names.
@sed | edit text as it passes through, most often find and replace | sed [options] 'script' [file...]
s/old/new/ :: replace the first match on each line
s/old/new/g :: replace every match
Nd :: delete line N
/word/d :: delete lines that contain word
-n '2,4p' :: print only lines 2 to 4
-i :: change the file itself
-E :: extended patterns
$ sed 's/apple/orange/g' data/fruits.txt :: Show the text with apples replaced
$ sed -n '2,4p' data/employees.csv :: Lines 2 to 4
$ sed '/^#/d' /etc/fstab :: Drop comment lines
$ sed -i.bak 's/flat/steady/' Documents/report.txt :: Edit the file, keep a .bak copy
@awk | process text by columns, with maths and conditions | awk [-F sep] 'pattern { action }' [file...]
$1, $2, $0 :: first field, second field, whole line
NR, NF :: line number, number of fields
-F C :: field separator
BEGIN, END :: run before the first line, after the last
$ awk '{print $1}' /var/log/nginx/access.log | head -5 :: The first column
$ awk -F, 'NR>1 && $4>60000 {print $1, $4}' data/employees.csv :: Who earns over 60000
$ awk -F, 'NR>1 {t+=$3} END {print t}' data/sales.csv :: Add up a column
$ awk -F, 'NR>1 {s[$2]+=$3} END {for (r in s) print r, s[r]}' data/sales.csv :: Total for each region
@tee | save output to a file and still pass it on | tee [options] file...
-a :: append instead of replacing
$ ls | tee list.txt :: See the list and save it
$ echo "127.0.0.1 mysite.test" | sudo tee -a /etc/hosts :: Append to a file only root can write
@xargs | turn input into arguments for another command | xargs [options] command
-n N :: use N items per run
-I {} :: put each item where {} appears
-t :: print each command before running it
$ find . -name '*.txt' | xargs wc -l :: Count lines in every file found
$ echo a b c | xargs -n 1 echo item :: Runs echo three times
! For names with spaces use find -print0 with xargs -0.
@column | line text up in neat columns | column [options] [file]
-t :: make a table
-s C :: input separator
$ column -t -s, data/employees.csv :: Read a CSV comfortably
@fold | wrap long lines | fold [options] [file]
-w N :: wrap at N characters
-s :: break at spaces
$ fold -s -w 30 welcome.txt :: Wrap to 30 characters
@shuf | shuffle lines at random | shuf [options] [file]
-n N :: output only N lines
-i LO-HI :: use a range of numbers
$ shuf -n 1 data/fruits.txt :: Pick a random fruit
$ shuf -i 1-6 -n 1 :: Roll a die
@jq | read and transform JSON | jq filter [file]
. :: pretty-print
.name :: one field
-r :: plain text without quotes
$ jq '.users[0].name' data.json :: First user's name
! Usually needs installing: sudo apt install jq.

# Shell basics
@echo | print text | echo [options] text...
-n :: no newline at the end
-e :: understand \n and \t
$ echo "Hello, $USER" :: Variables work inside double quotes
$ echo "first line" > note.txt :: Write text to a file
$ echo "next line" >> note.txt :: Add to the end of a file
@printf | print text with exact formatting | printf format [arguments...]
%s :: text
%d :: whole number
%.2f :: number with 2 decimals
$ printf '%-10s %5.2f\n' tea 2.5 coffee 3.75 :: Aligned columns
@man | open the manual page for a command | man command
-k WORD :: search all manual pages
$ man ls :: Read about ls
$ man -k copy :: Which commands deal with copying?
! On a real system man opens in a pager. Press q to leave.
@help | list what the shell can do | help [command]
$ help :: List the commands you can run here
$ help cd :: Short help for one of them
@whatis | describe a command in one line | whatis command...
$ whatis grep tar :: One line for each
@apropos | search command descriptions | apropos word
$ apropos permission :: Find commands by topic
@history | show commands you typed before | history [n]
-c :: clear the history
!! :: run the last command again
!grep :: run the last command that started with grep
$ history 5 :: The last five commands
! Press the Up arrow to step back. On a real shell, Ctrl+R searches.
@clear | clear the screen | clear
$ clear :: Ctrl+L does the same
@alias | make a short name for a longer command | alias [name='command']
$ alias :: List the aliases you have
$ alias count='ls | wc -l' :: Create one
! Put it in ~/.bashrc to keep it for every new shell.
@unalias | remove an alias | unalias name
$ unalias ll :: Remove ll
@export | make a variable available to programs you start | export NAME=value
$ export EDITOR=vim :: Set a default editor
$ export PATH="$PATH:$HOME/bin" :: Add a directory to the command search path
@env | show environment variables, or run a command with extra ones | env [NAME=value] [command]
$ env :: List them all
$ env LANG=C date :: Run date with a different setting
@printenv | print environment variables | printenv [name]
$ printenv HOME :: One variable
@unset | delete a variable | unset name
$ COLOR=blue; unset COLOR; echo "[$COLOR]" :: Prints []
@set | list shell variables, or change shell options | set [options]
-e :: stop a script at the first error
-x :: print each command before running it
-u :: treat unset variables as errors
$ set -- a b c; echo $2 :: Set the positional arguments
! Many scripts start with set -euo pipefail. This playground accepts set -e but doesn't enforce it.
@source | run a file's commands in the current shell | source file
$ source ~/.bashrc :: Apply changes to your settings
! Unlike bash file, variables set by the file stay in your shell.
@bash | run a script, or start a new shell | bash [options] [script] [arguments]
-c 'CMD' :: run this text
-n :: check a script without running it
-x :: show each step
$ bash projects/scripts/hello.sh Ana :: Run a script with an argument
$ bash -c 'echo $((6*7))' :: Run one line
@read | read a line of input into variables | read [options] name...
-p TEXT :: show a prompt
-r :: keep backslashes as they are
-s :: hide typing, for passwords
$ echo "Ana Pune" | (read name city; echo "$name lives in $city") :: Split a line into two variables
$ while read -r f; do echo "* $f"; done < data/fruits.txt :: Go through a file line by line
@test | check files, text or numbers; also written [ ] | test expression
-f, -d, -e :: is a file, is a directory, exists
-z, -n :: text is empty, not empty
-eq -ne -lt -gt :: compare numbers
= != :: compare text
$ [ -f welcome.txt ] && echo yes :: Does the file exist?
$ [ 5 -gt 3 ] && echo bigger :: Compare numbers
! The spaces inside [ ] are required.
@true | do nothing, successfully | true
$ true; echo $? :: Prints 0
@false | do nothing, and report failure | false
$ false || echo "it failed" :: Runs the second part
@exit | leave the shell or a script | exit [code]
$ bash -c 'exit 3'; echo $? :: 0 means success, anything else is an error
@seq | print a sequence of numbers | seq [first [step]] last
-w :: same width, with leading zeros
-s TEXT :: separator
$ seq 5 :: 1 to 5
$ seq 0 10 50 :: 0 to 50 in steps of 10
@yes | print the same word forever | yes [text]
$ yes | head -3 :: Often used to answer prompts automatically
@expr | work out a simple expression | expr value operator value
$ expr 7 + 5 :: The spaces matter
! In bash, $((7 + 5)) is easier.
@bc | calculator that handles decimals | bc [-l]
scale=N :: number of decimals
-l :: load the maths library
$ echo "scale=2; 10/3" | bc :: Prints 3.33
@let | do integer arithmetic on variables | let expression
$ x=5; let x+=3; echo $x :: Prints 8
@time | measure how long a command takes | time command
$ time ls -R / > /dev/null :: "real" is the time you waited
@sleep | wait for some time | sleep time
$ sleep 1; echo done :: Also 5m, 2h, 1d
@watch | run a command again and again | watch [-n seconds] command
-n N :: every N seconds
-d :: highlight what changed
$ watch -n 1 date :: Refresh every second until Ctrl+C
@date | show or format the date and time | date [options] [+format]
-d TEXT :: another date, for example 'yesterday'
+%F :: 2026-01-31
+%T :: 14:05:09
$ date +%F :: Handy in file names
$ date -d '3 days ago' +%A :: Which weekday was that?
$ touch backup-$(date +%F).txt :: Put today's date in a name
@cal | show a calendar | cal [month] [year]
$ cal :: This month
$ cal 2 2028 :: February 2028
@tty | print the name of your terminal | tty
$ tty :: For example /dev/pts/0
@umask | show or set default permissions for new files | umask [mode]
$ umask :: 0022 means others can't write
@nano | simple text editor for the terminal | nano file
Ctrl+O :: save
Ctrl+X :: exit
Ctrl+W :: search
$ nano notes.txt :: Create or edit a file
@vim | powerful keyboard-driven text editor | vim file
i :: start typing (insert mode)
Esc :: back to command mode
:w, :q, :wq, :q! :: save, quit, both, quit without saving
dd, yy, p :: delete line, copy line, paste
/word :: search
$ vim notes.txt :: Open a file
! Stuck? Press Esc, type :q! and press Enter. This playground opens a simple editor instead of real vim keys.
@tmux | keep terminal sessions running, and split the screen | tmux [command]
new -s NAME :: start a named session
attach -t NAME :: return to it
Ctrl+B then D :: leave it running
Ctrl+B then % :: split the window
$ tmux new -s work :: Survives a dropped SSH connection
@screen | older tool for keeping terminal sessions running | screen [options]
-S NAME :: start a named session
-r NAME :: return to it
$ screen -S work :: Ctrl+A then D leaves it running

# Permissions and users
@chmod | change who can read, write or run a file | chmod [options] mode file...
u g o a :: owner, group, others, all
+ - = :: add, remove, set exactly
r=4 w=2 x=1 :: add them up, one digit each for owner, group, others
-R :: include everything inside
$ chmod +x projects/scripts/hello.sh :: Make a script runnable
$ chmod 640 welcome.txt :: Owner rw, group r, others nothing
$ chmod go-r welcome.txt :: Take reading away from group and others
! Avoid chmod 777. It lets every user change the file.
@chown | change a file's owner and group | chown [options] user[:group] file...
-R :: include everything inside
$ sudo chown maya welcome.txt :: New owner
$ sudo chown -R www-data:www-data /var/www :: Owner and group for a whole site
@chgrp | change a file's group | chgrp [options] group file...
-R :: include everything inside
$ sudo chgrp developers welcome.txt :: New group
@sudo | run one command as root or another user | sudo [options] command
-u USER :: run as this user
-i :: open a root shell
-l :: list what you may run
!! :: sudo !! repeats the last command with sudo
$ sudo cat /etc/shadow :: Read a protected file
$ sudo -l :: What am I allowed to do?
! Root can break anything. Use sudo for single commands, not for everything.
@su | switch to another user | su [-] [user]
- :: start a full login, with that user's settings
$ sudo su - maya :: Become maya. Type exit to come back
@whoami | print your user name | whoami
$ whoami :: Compare with sudo whoami
@id | show your user ID and groups | id [user]
-u :: user ID only
-Gn :: group names only
$ id :: Your own
$ id maya :: Someone else's
@groups | list the groups a user belongs to | groups [user]
$ groups :: Your groups
@who | show who is logged in | who
$ who :: User, terminal and login time
@w | show who is logged in and what they are running | w
$ w :: Includes system load
@users | print the names of logged-in users | users
$ users :: Names only
@last | show recent logins | last [user]
$ last :: Logins and reboots
@useradd | create a user account | useradd [options] name
-m :: create a home directory
-s SHELL :: login shell
-G GROUPS :: extra groups
$ sudo useradd -m -s /bin/bash ravi :: A normal user with a home
@adduser | friendlier way to create a user on Debian and Ubuntu | adduser name
$ sudo adduser ravi :: Asks for the details step by step
@usermod | change a user account | usermod [options] name
-aG GROUP :: add to a group
-s SHELL :: change login shell
-L, -U :: lock, unlock
$ sudo usermod -aG developers learner :: Join a group
! Always write -aG together. -G alone removes the user from every other group.
@userdel | delete a user account | userdel [options] name
-r :: delete the home directory too
$ sudo userdel -r maya :: Remove the account and its files
@groupadd | create a group | groupadd name
$ sudo groupadd designers :: New, empty group
@groupdel | delete a group | groupdel name
$ sudo groupdel developers :: Files keep the old group number
@passwd | change a password | passwd [user]
-l, -u :: lock, unlock an account
$ passwd :: Change your own
$ sudo passwd maya :: Set someone else's
@visudo | edit the sudo rules safely | visudo
$ sudo visudo :: Checks for mistakes before saving
! Never edit /etc/sudoers directly. A typo can lock everyone out of sudo.
@getfacl | show detailed access rules on a file | getfacl file
$ getfacl report.txt :: Rules beyond owner, group and others
@setfacl | give access to specific users or groups | setfacl [options] file
-m u:USER:rw :: allow one user
-x u:USER :: remove a rule
$ setfacl -m u:maya:r report.txt :: Let maya read it

# Processes and services
@ps | list running processes | ps [options]
aux :: every process, with CPU and memory
-ef :: every process, with its parent
-u USER :: one user's processes
$ ps :: Processes in this terminal
$ ps aux | grep sshd :: Look for a program
$ ps aux --sort=-%cpu | head -5 :: The busiest processes
@top | watch processes live | top
q :: quit
M, P :: sort by memory, by CPU
k :: kill a process
$ top :: Snapshot in this playground, live on a real machine
@htop | friendlier, colourful version of top | htop
F6 :: choose the sort column
F9 :: kill
$ sudo apt install htop; htop :: Install it, then run it
@pgrep | find process IDs by name | pgrep [options] name
-a :: show the full command
-u USER :: one user's processes
$ pgrep -a sshd :: ID and command
@pidof | print the process ID of a program | pidof name
$ pidof sshd :: Just the number
@kill | send a signal to a process, usually to stop it | kill [-signal] pid...
-15 (TERM) :: ask it to finish (the default)
-9 (KILL) :: force it to stop
-l :: list the signals
$ sleep 500 & kill $! :: Start something, then stop it
$ kill %1 :: Stop background job 1
! Try plain kill first. -9 gives the program no chance to save its work.
@killall | stop every process with an exact name | killall name
$ sleep 500 & killall sleep :: Stop all sleeps
@pkill | stop processes that match a pattern | pkill [options] pattern
-f :: match the whole command line
$ sleep 500 & pkill sleep :: Stop them by name
@jobs | list background jobs in this shell | jobs
$ sleep 500 & jobs :: & starts a job in the background
@bg | continue a paused job in the background | bg [%job]
$ sleep 500 & bg %1 :: On a real machine, pause with Ctrl+Z first
@fg | bring a background job to the front | fg [%job]
$ sleep 500 & fg :: The most recent job
@wait | wait until background jobs finish | wait [pid]
$ sleep 5 & wait; echo finished :: Useful in scripts
@nohup | keep a command running after you log out | nohup command &
$ nohup echo saved; cat nohup.out :: Output goes to nohup.out
@nice | start a command with lower priority | nice [-n level] command
-n N :: -20 (highest priority) to 19 (lowest)
$ nice -n 10 ls :: Be polite to other programs
@renice | change the priority of a running process | renice -n level -p pid
$ sleep 500 & renice -n 5 -p $! :: Only root can raise priority
@timeout | stop a command if it takes too long | timeout time command
$ timeout 2 sleep 10; echo $? :: 124 means it ran out of time
@systemctl | control services on systemd systems | systemctl command [service]
status :: is it running?
start, stop, restart :: change it now
enable, disable :: start at boot, or not
list-units :: list what is active
$ systemctl status ssh :: Check a service
$ sudo systemctl start nginx :: Start the web server
$ sudo systemctl enable --now nginx :: Start now and at every boot
@service | older way to control services | service name command
$ sudo service nginx start :: Same as systemctl start nginx
@journalctl | read the system log | journalctl [options]
-u NAME :: one service
-n N :: last N lines
-f :: follow live
-b :: since the last boot
$ journalctl -u backup -n 5 :: Latest lines from backup
@crontab | schedule commands to run regularly | crontab [options]
-l :: list your schedule
-e :: edit it
-r :: delete all of it
$ echo "0 9 * * 1 echo Monday" | crontab - ; crontab -l :: Every Monday at 09:00
$ crontab -e :: Fields: minute hour day month weekday command
! -r sits next to -e on the keyboard and deletes everything without asking.
@at | run a command once, later | at time
$ echo "backup.sh" | at 22:00 :: Tonight at ten
$ atq :: List waiting jobs
@strace | show the system calls a program makes | strace [options] command
-p PID :: attach to a running process
-e trace=file :: only file activity
$ strace -e trace=file ls :: Which files does ls open?
@lsof | list open files and ports, and who uses them | lsof [options]
-i :80 :: who uses port 80
-p PID :: files a process has open
$ sudo lsof -i :22 :: What is listening for SSH?
! This playground always shows the listening ports.

# System information
@uname | show the kernel and system type | uname [options]
-a :: everything
-r :: kernel version
$ uname -a :: One-line summary
@hostname | show the computer's name | hostname
-I :: its IP addresses
$ hostname :: Prints linuxlab
@hostnamectl | show or set the computer's name and details | hostnamectl [set-hostname name]
$ hostnamectl :: Name, system and kernel
@uptime | show how long the system has been running | uptime
-p :: just the duration
$ uptime :: Load averages are for 1, 5 and 15 minutes
@free | show memory use | free [options]
-h :: sizes as M and G
$ free -h :: "available" is the number that matters
@lscpu | show details about the processor | lscpu
$ lscpu :: Model, cores and architecture
@nproc | print the number of processors | nproc
$ nproc :: Handy for make -j$(nproc)
@arch | print the processor type | arch
$ arch :: x86_64 or aarch64
@lsblk | list disks and partitions | lsblk
-f :: show file systems and labels
$ lsblk :: Find the name of a USB stick
@lsusb | list USB devices | lsusb
$ lsusb :: One line per device
@lspci | list hardware inside the computer | lspci [options]
-k :: show the driver in use
$ lspci | grep -i vga :: Which graphics card?
@dmesg | show messages from the kernel | dmesg [options]
-T :: readable times
$ dmesg | tail -3 :: Just plugged something in? Look here
@timedatectl | show or set the time and time zone | timedatectl [command]
set-timezone ZONE :: change the time zone
$ timedatectl :: Current settings
@mount | attach a file system to a directory | mount [options] device directory
-a :: mount everything in /etc/fstab
-t TYPE :: file system type
$ mount :: What is mounted now?
$ sudo mount /dev/sdb1 /mnt/data :: Attach a disk
@umount | detach a file system | umount directory
$ sudo mount /dev/sdb1 /mnt/data; sudo umount /mnt/data :: Always unmount before unplugging
! The command is umount, with no n after the u.
@fdisk | create and change disk partitions | fdisk [options] device
-l :: list partitions
$ sudo fdisk -l :: Safe: only lists
! Changing partitions can erase data. Back up first.
@mkfs | format a partition with a new file system | mkfs.type device
$ sudo mkfs.ext4 /dev/sdX1 :: Format as ext4
! Formatting erases everything on that partition.
@fsck | check and repair a file system | fsck [options] device
$ sudo fsck /dev/sdX1 :: Only on an unmounted file system
@shutdown | turn off or restart the computer | shutdown [options] time
-h now :: power off now
-r now :: restart now
-c :: cancel
$ sudo shutdown -r +10 :: Restart in ten minutes
@reboot | restart the computer | reboot
$ sudo reboot :: Restart now
@sysctl | read or change kernel settings | sysctl [options] name
-w NAME=VALUE :: change until the next boot
$ sysctl net.ipv4.ip_forward :: Read one setting
@neofetch | show system details in a friendly summary | neofetch
$ sudo apt install neofetch; neofetch :: Install it, then run it

# Networking
@ping | check whether another computer answers | ping [options] host
-c N :: stop after N tries
$ ping -c 3 example.com :: Three tries
@curl | fetch or send data with a URL | curl [options] url
-o FILE :: save to a file
-O :: save with the name from the URL
-I :: headers only
-L :: follow redirects
-X METHOD, -d DATA :: send a request with data
$ curl https://api.example.com/status :: Call a web service
$ curl -I https://example.com :: Just the headers
@wget | download files | wget [options] url
-O FILE :: save as this name
-c :: continue a partial download
-q :: quiet
$ wget https://files.example.com/scores.csv :: Download a file
@ip | show and change network settings | ip object [command]
addr :: IP addresses
route :: routes and gateway
link :: network cards
$ ip addr :: What is my address?
$ ip route :: Which gateway am I using?
@ifconfig | older way to show network settings | ifconfig
$ ifconfig :: ip addr is the modern choice
@ss | list network connections and open ports | ss [options]
-t, -u :: TCP, UDP
-l :: listening only
-n :: numbers, not names
-p :: show the program
$ ss -tlnp :: What is listening?
@netstat | older way to list connections | netstat [options]
-tulpn :: listening ports with programs
$ netstat -tulpn :: ss is the modern choice
@dig | look up DNS records | dig [options] name [type]
+short :: just the answer
MX, TXT, NS :: other record types
$ dig +short example.com :: The IP address
@nslookup | simple DNS lookup | nslookup name
$ nslookup example.com :: Name to address
@host | shortest DNS lookup | host name
$ host example.com :: One line
@traceroute | show the path to another computer | traceroute host
$ traceroute example.com :: Each router along the way
@ssh | log in to another computer securely | ssh [options] user@host
-i KEY :: use this private key
-p PORT :: a different port
-L 8080:localhost:80 :: forward a local port
$ ssh ana@server.example.com :: Open a remote shell
$ ssh ana@server.example.com 'df -h' :: Run one command there
@ssh-keygen | create SSH keys | ssh-keygen [options]
-t ed25519 :: modern key type
-C TEXT :: a comment
$ ssh-keygen -t ed25519 :: Share only the .pub file
! Never send anyone the private key, the file without .pub.
@ssh-copy-id | install your public key on a server | ssh-copy-id user@host
$ ssh-copy-id ana@server.example.com :: Then log in without a password
@scp | copy files over SSH | scp [options] source destination
-r :: directories
-P PORT :: a different port
$ scp report.pdf ana@server.example.com:/tmp/ :: Upload
$ scp ana@server.example.com:/tmp/log.txt . :: Download
@sftp | browse and transfer files over SSH | sftp user@host
get, put :: download, upload
$ sftp ana@server.example.com :: Interactive session
@nc | open raw network connections | nc [options] host port
-z :: only test whether the port is open
-l :: listen
$ nc -zv example.com 443 :: Is this port open?
@nmcli | control NetworkManager from the terminal | nmcli object command
$ nmcli device wifi list :: Nearby Wi-Fi networks
@ufw | simple firewall for Ubuntu | ufw command
allow PORT :: open a port
status :: show the rules
enable :: turn it on
$ sudo ufw allow 22 :: Allow SSH before enabling, or you may lock yourself out
@iptables | low-level firewall rules | iptables [options]
-L :: list rules
-A CHAIN :: append a rule
$ sudo iptables -L -n :: Current rules
! Rules vanish at reboot unless saved. ufw is easier to start with.

# Archives and checksums
@tar | pack many files into one archive, or unpack it | tar [options] archive [files...]
-c :: create
-x :: extract
-t :: list the contents
-f FILE :: the archive's name (put it last)
-z :: compress with gzip
-v :: show each file
-C DIR :: work in this directory
$ tar -czf backup.tar.gz Documents :: Pack and compress
$ tar -tf backup.tar.gz :: Look inside
$ mkdir out; tar -xzf backup.tar.gz -C out :: Unpack into out
@gzip | compress a file | gzip [options] file...
-k :: keep the original
-d :: decompress
$ gzip -k data/sales.csv :: Makes sales.csv.gz
@gunzip | decompress a .gz file | gunzip file.gz
$ gzip data/sales.csv; gunzip data/sales.csv.gz :: Compress it, then restore it
@zcat | print a .gz file without unpacking it | zcat file.gz
$ gzip data/sales.csv; zcat data/sales.csv.gz :: Handy for old logs
@bzip2 | compress smaller than gzip, but slower | bzip2 [options] file
-k :: keep the original
-d :: decompress
$ bzip2 -k welcome.txt :: Makes welcome.txt.bz2
@xz | compress very small, but slowly | xz [options] file
-k :: keep the original
-d :: decompress
$ xz -k welcome.txt :: Makes welcome.txt.xz
@zip | make a .zip that Windows and macOS can open | zip [options] archive.zip files...
-r :: include directories
$ zip -r docs.zip Documents :: Zip a directory
@unzip | unpack a .zip | unzip [options] archive.zip
-l :: list the contents
-d DIR :: unpack into DIR
$ zip -r docs.zip Documents; unzip docs.zip -d copy :: Unpack somewhere else
@sha256sum | make or check a SHA-256 fingerprint | sha256sum [options] file...
-c :: check files against a saved list
$ sha256sum welcome.txt :: Compare with the one on a download page
$ sha256sum welcome.txt > sums; sha256sum -c sums :: Has the file changed?
@md5sum | make or check an MD5 fingerprint | md5sum [options] file...
-c :: check files against a saved list
$ md5sum welcome.txt :: Fine for spotting damage, not for security
@base64 | encode data as plain text, or decode it | base64 [options] [file]
-d :: decode
$ echo secret | base64 :: Prints c2VjcmV0Cg==
! This is encoding, not encryption. Anyone can decode it.
@gpg | encrypt and sign files | gpg [options] file
-c :: encrypt with a password
-d :: decrypt
$ gpg -c secrets.txt :: Makes secrets.txt.gpg

# Software and development
@apt | install and update software on Debian and Ubuntu | apt command [package]
update :: refresh the package list
upgrade :: install updates
install, remove :: add or remove software
search :: look for a package
list --installed :: what you have
$ sudo apt update :: Always do this first
$ sudo apt install cowsay :: Install something, then run: cowsay hi
$ apt search web :: Find a package
@dpkg | inspect or install .deb packages directly | dpkg [options]
-l :: list installed packages
-i FILE :: install a .deb file
-s NAME :: details of one package
$ dpkg -l :: Everything installed
@dnf | install and update software on Fedora and Red Hat | dnf command [package]
install, remove, upgrade, search :: the same ideas as apt
$ sudo dnf install git :: Install git
@yum | older package tool on Red Hat systems | yum command [package]
$ sudo yum install git :: Replaced by dnf
@pacman | install and update software on Arch Linux | pacman [options] [package]
-S :: install
-Syu :: update everything
-R :: remove
$ sudo pacman -S git :: Install git
@zypper | install and update software on openSUSE | zypper command [package]
$ sudo zypper install git :: Install git
@snap | install apps in sandboxed packages | snap command [name]
$ sudo snap install code --classic :: From the Snap Store
@flatpak | install desktop apps on any distribution | flatpak command [name]
$ flatpak install flathub org.gimp.GIMP :: From Flathub
@cowsay | make a cow say something | cowsay text
$ sudo apt install cowsay; cowsay "I can use apt" :: Practise installing software
@git | track changes in files and work with others | git command
clone URL :: copy a project
status :: what changed?
add, commit :: stage, then save changes
push, pull :: send, receive
$ git clone https://example.com/project.git :: Download a project
$ git commit -am "Fix typo" :: Save changes to tracked files
@make | build a project from its Makefile | make [target]
-j N :: run N jobs at once
$ make install :: Run the install step
@gcc | compile C programs | gcc [options] file.c
-o NAME :: output name
-Wall :: show warnings
$ gcc -Wall -o hello hello.c :: Build a program
@python3 | run Python programs | python3 [script]
-m http.server :: share this directory over HTTP
-c 'CODE' :: run one line
$ python3 script.py :: Run a script
@docker | run software in containers | docker command
ps :: running containers
run IMAGE :: start one
logs NAME :: read its output
$ docker run -it ubuntu bash :: A throwaway Linux shell on your own computer
`;
var LIB = {}, CATS = [];
{ let cat = '', L = null;
  for (const raw of LIB_TEXT.split('\n')) {
    const s = raw.trim(); if (!s) continue;
    if (s.startsWith('# ')) { cat = s.slice(2); CATS.push(cat); }
    else if (s[0] === '@') { const [name, about, ...syn] = s.slice(1).split(' | '); L = LIB[name] = { name, about, syntax: syn.join(' | '), cat, opts: [], ex: [], note: '' }; }
    else if (s.startsWith('$ ')) { const i = s.lastIndexOf(' :: '); L.ex.push([s.slice(2, i), s.slice(i + 4)]); }
    else if (s.startsWith('! ')) L.note = s.slice(2);
    else { const i = s.indexOf(' :: '); L.opts.push([s.slice(0, i), s.slice(i + 4)]); }
  } }
if (typeof module !== 'undefined') module.exports = { LIB, CATS };
