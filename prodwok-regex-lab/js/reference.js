const REGEX_REF = String.raw`
# Characters
@literal=Plain text | matches itself | cat
$ /cat/g => cat, concat, Cat :: Two matches. Capitals count unless you add i
@any=. | any one character except a new line | c.t
$ /c.t/g => cat cot c4t ct :: ct has nothing in the middle
@digit=\d | any digit | \d
\D :: anything that isn't a digit
$ /\d/g => Room 42 :: 4 and 2, separately
@word-char=\w | a letter, digit or underscore | \w
\W :: anything else
$ /\w+/g => snake_case, 2nd try! :: Whole words
! Letters with accents don't count. Use \p{L} with the u flag for all alphabets.
@space=\s | a space, tab or new line | \s
\S :: anything else
$ /\S+/g => split on   any spaces :: Everything between spaces
@set=[abc] | one character from a list | [abc]
[a-z] :: a range
[A-Za-z0-9] :: several ranges
$ /[aeiou]/g => regular expression :: The vowels
$ /gr[ae]y/g => grey gray gruy :: Either spelling
! Inside brackets most symbols lose their special meaning, so [.] is a plain dot.
@negated-set=[^abc] | any character not in the list | [^abc]
$ /[^,]+/g => red,green,blue :: Split at commas
@escape=Backslash | makes a special character plain | \.
\. \* \+ \? \( \) \[ \] \{ \} \^ \$ \| \\ :: the ones that need it
$ /\$\d+\.\d+/g => Total $12.50 :: A real dollar sign and dot
@unicode=\p{...} | characters by kind, in any language. Needs the u flag | \p{L}
\p{L} :: any letter
\p{Lu} :: any capital letter
\p{N} :: any number
$ /\p{L}+/gu => café नमस्ते 42 :: Letters from any alphabet
! Marks in scripts such as Devanagari are separate. Use [\p{L}\p{M}]+ for whole words.
@control=\n and \t | a new line and a tab | \n
$ /\n/g => one⏎two :: The break between the lines

# Repeating
@plus=+ | one or more times | \d+
$ /\d+/g => 7 42 2026 :: Whole numbers
@star=* | any number of times, even none | ab*
$ /ab*/g => a ab abbb b :: The b is optional and can repeat
@optional=? | once or not at all | s?
$ /https?/g => http https :: The s is optional
@count={n} | an exact number of times | \d{4}
{2,4} :: 2 to 4 times
{2,} :: 2 or more
$ /\b\d{2,3}\b/g => 1 22 333 4444 :: Two or three digits
@lazy=+? and *? | repeat as little as possible | .+?
$ /".+?"/g => "one" and "two" :: Two matches. Without ? it would be one long match
$ /".+"/g => "one" and "two" :: Greedy, for comparison

# Position
@start=^ | the start of the text, or of each line with m | ^text
$ /^\w+/gm => first line⏎second line :: The first word of each line
@end=$ | the end of the text, or of each line with m | text$
$ /\w+$/gm => first line⏎last word :: The last word of each line
@boundary=\b | the edge of a word | \bcat\b
\B :: not at an edge
$ /\bcat\b/g => cat concat cats :: Only the separate word
@lookahead=(?=...) | must be followed by, without including it | \d+(?=kg)
$ /\d+(?=kg)/g => 45kg 60cm :: The number before kg
@negative-lookahead=(?!...) | must not be followed by | read(?!me)
$ /\bfile(?!s)\w*/g => file files filename :: Skips files
@lookbehind=(?<=...) | must come after, without including it | (?<=\$)\d+
(?<!...) :: must not come after
$ /(?<=#)\w+/g => #linux and #git tags :: Tags without the #

# Groups
@group=(...) | group parts together, and save what they match | (ab)+
$ /(\w+)@(\w+)/g => asha@example :: Group 1 is the name, group 2 the site
$ /(ha)+/g => ha haha hahaha :: Repeat a whole group
@non-capture=(?:...) | group without saving | (?:ab)+
$ /(?:Mr|Ms) (\w+)/g => Mr Rao and Ms Lee :: Only the name is saved
@named-group=(?<name>...) | save a group under a name | (?<year>\d{4})
$ /(?<h>\d+):(?<m>\d+)/g => 09:30 :: Easier to read than numbers
! Python writes (?P<name>...) with an extra P.
@or=| | either side | cat|dog
$ /cat|dog/g => cats and dogs :: Either word
$ /(red|blue) car/g => red car, blue car, green car :: Brackets limit the choice
@backreference=\1 | the same text that group 1 matched | (\w)\1
\k<name> :: the same as a named group
$ /(\w)\1/g => letter book :: Double letters

# Replacing
@replacement=$1 | put a saved group into the replacement | $1
$1, $2 :: groups by number
$<name> :: a named group
$& :: the whole match
$ /(\w+) (\w+)/g => hello world => $2 $1 :: Swap two words
$ /\d+/g => 5 apples => [$&] :: Wrap each number
! Python and sed write \1 instead of $1.
@delete=Empty replacement | remove whatever matches | replace with nothing
$ /[aeiou]/g => remove the vowels =>  :: Press Remove matches, or leave the replacement empty in your editor

# Flags
@flags=g i m s u | settings that apply to the whole pattern | /pattern/flags
g :: find every match, not just the first
i :: ignore capitals
m :: ^ and $ work on every line
s :: a dot also matches new lines
u :: full Unicode
$ /linux/gi => Linux LINUX linux :: Three matches
$ /a.b/gs => a⏎b :: The dot crosses the line

# Ready to use
@email=Email, roughly | good enough for most lists | [\w.+-]+@[\w-]+(\.[\w-]+)+
$ /[\w.+-]+@[\w-]+(\.[\w-]+)+/g => asha@example.com, ben@mail.example.org :: Finds both
! To be sure an address is real, send it a message.
@url=Web address, roughly | finds links in text | https?:\/\/[^\s]+
$ /https?:\/\/[^\s,]+/g => See https://example.com/docs, or http://example.org :: Stops at a space or comma
@date=Date | year, month and day | \d{4}-\d{2}-\d{2}
$ /\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])/g => 2026-03-15 2026-13-01 :: Rejects month 13
@ipv4=IP address, roughly | four numbers with dots | (\d{1,3}\.){3}\d{1,3}
$ /\b(?:\d{1,3}\.){3}\d{1,3}\b/g => from 192.0.2.10 to 198.51.100.7 :: Doesn't check that numbers are below 256
@trim=Outer spaces | spaces at the start or end | ^\s+|\s+$
$ /^_+|_+$/gm => __tidy me__ =>  :: Shown with underscores, so you can see them go
`;
if (typeof module !== 'undefined') module.exports = { REGEX_REF };
