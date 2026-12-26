/* text is what the lesson searches. want lists the exact matches; ok(c) is for anything else (c.list, c.out, c.p). hint is /pattern/flags, or with => text => replacement */
const LOG = '09:14 INFO  user asha logged in\n09:15 ERROR disk full on /dev/sda1\n09:21 WARN  slow reply 2300ms\n09:30 ERROR timeout after 30s\n10:02 INFO  user ben logged out';
const CONTACTS = 'asha@example.com, 555-0142\nben.smith@mail.example.org, 555-0199\nnot-an-email@, 5550\nchen@example.co.uk, 555-0123';
const T = (list, extra) => c => { const m = c.list.map(x => x[0]); return !c.err && m.length === list.length && m.every((x, i) => x === list[i]) && (!extra || extra(c)); };
const REGEX_LINES = [
  { name: 'First patterns', lessons: [
    { id: 'literal', title: 'Find plain text', about: 'A regular expression, or regex, describes text to look for. The simplest pattern is the text itself. The g flag finds every match, and i ignores capitals.', refs: ['literal', 'flags', 'escape'], text: 'The cat sat. A Cat naps.\nCats like to concatenate? No.\nIt cost 3.50, not 3x50.', tasks: [
      { do: 'Match every lowercase "cat", even inside other words.', hint: '/cat/g', ok: T(['cat', 'cat']) },
      { do: 'Turn on the i flag to match "Cat" as well.', hint: '/cat/gi', ok: T(['cat', 'Cat', 'Cat', 'cat']) },
      { do: 'Match only "3.50". A dot normally means any character, so put a backslash before it.', hint: '/3\\.50/g', ok: T(['3.50']) } ] },
    { id: 'classes', title: 'Match kinds of characters', about: '\\d matches any digit, \\w any letter, digit or underscore, and \\s any space. Square brackets let you list your own choices.', refs: ['digit', 'word-char', 'set'], text: 'Room 7, floor 2, seat B4 or C9.\nCodes: x1 y2 z3', tasks: [
      { do: 'Match every single digit.', hint: '/\\d/g', ok: T(['7', '2', '4', '9', '1', '2', '3']) },
      { do: 'Match a capital letter followed by a digit.', hint: '/[A-Z]\\d/g', ok: T(['B4', 'C9']) },
      { do: 'Match x1 and z3, but not y2.', hint: '/[xz]\\d/g', ok: T(['x1', 'z3']) } ] },
    { id: 'repeat', title: 'Repeat', about: 'A plus means one or more of what comes before it. A star means any number, even none. A question mark means optional. Curly brackets give an exact count.', refs: ['plus', 'star', 'optional', 'count'], text: 'color colour colouur\nPIN 1234, year 2026, id 98765, tel 42', tasks: [
      { do: 'Match every whole number.', hint: '/\\d+/g', ok: T(['1234', '2026', '98765', '42']) },
      { do: 'Match "color" and "colour", but not the misspelled one.', hint: '/colou?r/g', ok: T(['color', 'colour']) },
      { do: 'Match only numbers with exactly 4 digits. Use \\b on both sides to mark the edge of a word.', hint: '/\\b\\d{4}\\b/g', ok: T(['1234', '2026']) } ] },
    { id: 'anchors', title: 'Start and end', about: '^ matches the start and $ the end. With the m flag they work on every line, which makes them ideal for logs and lists.', refs: ['start', 'end', 'boundary', 'flags'], text: LOG, tasks: [
      { do: 'With the m flag on, match the time at the start of each line, such as 09:14.', hint: '/^\\d\\d:\\d\\d/gm', ok: T(['09:14', '09:15', '09:21', '09:30', '10:02']) },
      { do: 'Match the last word of each line.', hint: '/\\S+$/gm', ok: T(['in', '/dev/sda1', '2300ms', '30s', 'out']) },
      { do: 'Match every whole line that contains ERROR.', hint: '/^.*ERROR.*$/gm', ok: T(['09:15 ERROR disk full on /dev/sda1', '09:30 ERROR timeout after 30s']) } ] } ] },
  { name: 'Groups', lessons: [
    { id: 'or', title: 'This or that', about: 'A bar means or. Put round brackets around the choices, so the rest of the pattern applies to all of them.', refs: ['or', 'group', 'non-capture'], text: 'photo.jpg notes.txt logo.png song.mp3 scan.jpeg map.gif', tasks: [
      { do: 'Match "jpg" and "png".', hint: '/jpg|png/g', ok: T(['jpg', 'png']) },
      { do: 'Match the full names of all image files: jpg, jpeg, png and gif.', hint: '/\\w+\\.(jpe?g|png|gif)/g', ok: T(['photo.jpg', 'logo.png', 'scan.jpeg', 'map.gif']) } ] },
    { id: 'capture', title: 'Pull out the parts', about: 'Round brackets also save what they match, as group 1, group 2 and so on. You can name a group, too. Look at the list of matches under the text.', refs: ['group', 'named-group'], text: 'Paid 2026-03-15, due 2026-04-01.\nAsha: 42 points\nBen: 37 points', tasks: [
      { do: 'Match both dates, with year, month and day in three groups.', hint: '/(\\d{4})-(\\d{2})-(\\d{2})/g', ok: T(['2026-03-15', '2026-04-01'], c => c.list[0].length === 4 && c.list[0][3] === '15') },
      { do: 'For each person, save the name in one group and the points in another.', hint: '/(\\w+): (\\d+)/g', ok: c => c.list.length === 2 && c.list[0].slice(1).join() === 'Asha,42' && c.list[1].slice(1).join() === 'Ben,37' },
      { do: 'Do the same with named groups called name and points.', hint: '/(?<name>\\w+): (?<points>\\d+)/g', ok: c => c.list.length === 2 && c.list[1].groups?.name === 'Ben' && c.list[1].groups?.points === '37' } ] },
    { id: 'replace', title: 'Find and replace', about: 'Fill in the Replace box to change every match. $1 and $2 put saved groups back, in any order you like.', refs: ['replacement', 'group'], text: 'Rao, Asha\nSmith, Ben\nLee, Chen', tasks: [
      { do: 'Replace every comma with a semicolon.', hint: '/,/g => Rao, Asha\nSmith, Ben\nLee, Chen => ;', ok: c => c.out === 'Rao; Asha\nSmith; Ben\nLee; Chen' },
      { do: 'Turn "Rao, Asha" into "Asha Rao" on every line.', hint: '/(\\w+), (\\w+)/g => Rao, Asha\nSmith, Ben\nLee, Chen => $2 $1', ok: c => c.out === 'Asha Rao\nBen Smith\nChen Lee' } ] },
    { id: 'backref', title: 'Match the same thing twice', about: '\\1 inside a pattern means "whatever group 1 just matched". It finds doubled words and matching pairs.', refs: ['backreference', 'boundary'], text: 'We went to the the shop and and bought tea.\nHe said "hello" and \'bye\' but not "oops\'.', tasks: [
      { do: 'Match the doubled words, such as "the the".', hint: '/\\b(\\w+) \\1\\b/g', ok: T(['the the', 'and and']) },
      { do: 'Match quoted words whose opening and closing quotes are the same kind.', hint: '/(["\'])\\w+\\1/g', ok: T(['"hello"', "'bye'"]) } ] } ] },
  { name: 'Precision', lessons: [
    { id: 'lazy', title: 'Greedy and lazy', about: 'Repeats grab as much as they can. A question mark after a repeat makes it lazy, so it takes as little as possible.', refs: ['lazy', 'negated-set'], text: '<b>bold</b> and <i>italic</i>\n"one" and "two"', tasks: [
      { do: 'Match each tag separately, such as <b> and </b>.', hint: '/<.+?>/g', ok: T(['<b>', '</b>', '<i>', '</i>']) },
      { do: 'Match "one" and "two" separately, with their quotes, using [^"].', hint: '/"[^"]+"/g', ok: T(['"one"', '"two"'], c => /\[\^/.test(c.p)) } ] },
    { id: 'lookahead', title: 'Look around', about: 'A lookahead checks what comes next without including it in the match. A lookbehind checks what comes before.', refs: ['lookahead', 'negative-lookahead', 'lookbehind'], text: 'Price $45, was $60. Weight 45kg, height 60cm.\nread.me read.txt write.me', tasks: [
      { do: 'Match the numbers that follow a dollar sign, without the sign.', hint: '/(?<=\\$)\\d+/g', ok: T(['45', '60'], c => c.list[0].index < 12) },
      { do: 'Match the number that comes before "kg", without the unit.', hint: '/\\d+(?=kg)/g', ok: T(['45'], c => c.list[0].index > 20) },
      { do: 'Match "read." only when "me" does not follow.', hint: '/read\\.(?!me)/g', ok: T(['read.']) } ] },
    { id: 'validate', title: 'Check a whole value', about: 'To test input such as a postcode, cover the whole text from ^ to $. Otherwise a pattern passes when only part of the text is right.', refs: ['start', 'end', 'count'], text: '411001\n4110\n41100A\n560034\n0560034\n110092', tasks: [
      { do: 'Each line is a possible Indian PIN code. Match only lines with exactly 6 digits, where the first is not 0.', hint: '/^[1-9]\\d{5}$/gm', ok: T(['411001', '560034', '110092']) } ] } ] },
  { name: 'Real jobs', lessons: [
    { id: 'contacts', title: 'Clean a contact list', about: 'No step-by-step help here. Perfect email matching is famously hard, so aim for a pattern that is good enough for this list.', refs: ['set', 'plus', 'count'], text: CONTACTS, tasks: [
      { do: 'Match the three phone numbers.', hint: '/\\d{3}-\\d{4}/g', ok: T(['555-0142', '555-0199', '555-0123']) },
      { do: 'Match the three real email addresses.', hint: '/[\\w.]+@\\w+(\\.\\w+)+/g', ok: T(['asha@example.com', 'ben.smith@mail.example.org', 'chen@example.co.uk']) },
      { do: 'Hide the numbers: replace the first three digits of each phone with ***.', hint: '/\\d{3}(-\\d{4})/g => ' + CONTACTS + ' => ***$1', ok: c => c.out === CONTACTS.replace(/555-/g, '***-') } ] },
    { id: 'logs', title: 'Dig through a log', about: 'Logs follow a shape, and regex is good at shapes. Pull out just what you need.', refs: ['group', 'or', 'start'], text: LOG, tasks: [
      { do: 'Match the words ERROR and WARN, wherever they are.', hint: '/ERROR|WARN/g', ok: T(['ERROR', 'WARN', 'ERROR']) },
      { do: 'Match "user" and the name after it, with the name in a group.', hint: '/user (\\w+)/g', ok: T(['user asha', 'user ben'], c => c.list[0][1] === 'asha') },
      { do: 'Match every duration: a number followed by ms or s.', hint: '/\\d+m?s\\b/g', ok: T(['2300ms', '30s']) },
      { do: 'Remove the time from the start of every line. Press Remove matches to replace with nothing.', hint: '/^\\d\\d:\\d\\d /gm => ' + LOG + ' => ', ok: c => c.out === c.text.replace(/^\d\d:\d\d /gm, '') } ] } ] },
];
if (typeof module !== 'undefined') module.exports = { REGEX_LINES };
