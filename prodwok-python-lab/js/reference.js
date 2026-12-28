const PY_REF = String.raw`
# Basics
@print | show something on the screen | print(value, value, ...)
sep=', ' :: put this between the values
end='' :: don't start a new line
$ print('Hello', 42) :: Text and a number
$ print(1, 2, 3, sep=' - ') :: Your own separator
@variables=Variables | names for values | name = value
x += 1 :: add to it
a, b = 1, 2 :: two at once
$ price = 5⏎price += 2⏎print(price) :: Now it is 7
! Names can use letters, digits and _, and can't start with a digit.
@numbers=Numbers | calculate | + - * / // % **
/ :: divide, always gives a decimal
// :: divide and drop the rest
% :: the remainder
** :: to the power of
$ print(7 / 2, 7 // 2, 7 % 2, 2 ** 10) :: Four ways
! 0.1 + 0.2 is not exactly 0.3. Use the decimal module for money.
@types=Types | what kind of value something is | type(value)
int, float :: whole and decimal numbers
str :: text
bool :: True or False
None :: nothing
$ print(type(3), type(3.0), type('3'), type(None)) :: Four types
@convert=int, float, str | change one type to another | int('42')
$ print(int('42') + 1, float('2.5'), str(7) + '7') :: Text to number and back
! int('abc') causes a ValueError.
@fstring=f-strings | put values inside text | f'{name} is {age}'
{x:.2f} :: 2 decimals
{x:,} :: thousands separators
{x:>8} :: line up on the right in 8 spaces
{x=} :: name and value, for finding mistakes
$ name, n = 'Asha', 1234.5⏎print(f'{name}: {n:,.2f}') :: Name and a neat number
$ x = 5⏎print(f'{x=}') :: Quick check
@input | read what the user types | input('Question? ')
$ name = input('Name? ')⏎print('Hello', name)⏎#input⏎Asha :: The answer comes from the Input box
! It always gives text. Use int() for numbers.
@comment=Comments | notes that Python ignores | # text
$ # work out the tax⏎print(100 * 0.18)  # 18 percent :: Say why, not what
@floating-point=floating point | why 0.1 + 0.2 isn't exactly 0.3 | round(x, 2) or math.isclose(a, b)
$ print(0.1 + 0.2)⏎print(0.1 + 0.2 == 0.3) :: Decimals are stored in binary, so most are very slightly off
$ import math⏎print(math.isclose(0.1 + 0.2, 0.3)) :: Compare like this
! For money, use Decimal or count in cents.
@operators | signs for calculating and assigning | + - * / // % ** += :=
+= -= *= :: change a variable by an amount
is :: the very same object. Use it for None
in :: is it part of a list, text, set or dictionary?
:= :: assign inside an expression
& | ^ ~ << >> :: work on single bits
$ n = 5⏎n += 2⏎print(n, n is None, 'a' in 'cat') :: Three common ones
$ if (n := len('Python')) > 5:⏎    print(n, 'letters') :: Name a value and test it in one go
@builtins=built-in functions | the functions that are always there | len, print, sorted, ...
Numbers :: abs, round, sum, min, max, pow, divmod
Convert :: int, float, str, bool, list, dict, set, tuple, chr, ord, bin, hex
Loops :: range, enumerate, zip, reversed, sorted, map, filter, any, all
Look around :: type, isinstance, dir, help, id, vars, repr
$ print(any([0, 3]), all([0, 3]), divmod(17, 5)) :: any and all test a whole list
$ print(ord('A'), chr(66), bin(10), hex(255)) :: Characters and number systems
@help-dir=help and dir | find out what something can do | help(thing), dir(thing)
$ print([m for m in dir(str) if m.startswith('is')]) :: All the text methods that start with is
$ help(len) :: The manual, right here
@style | how Python code usually looks | PEP 8
4 spaces :: for each level, never tabs
lower_case :: variables and functions
CapWords :: classes
UPPER_CASE :: values that never change
79 to 99 characters :: the longest line
$ import this :: The Zen of Python
! Tools such as Ruff or Black do the layout for you.

# Decisions and loops
@if=if, elif, else | run code when something is true | if test:
a if test else b :: a short form that gives a value
$ n = 7⏎if n > 10:⏎    print('big')⏎elif n > 5:⏎    print('medium')⏎else:⏎    print('small') :: The first true test wins
@compare=Comparisons | ask true or false questions | a == b
== != :: equal, not equal
< <= > >= :: smaller, larger
in :: is it inside?
is None :: is it nothing?
$ print(3 == 3.0, 'a' in 'cat', 1 < 2 < 3) :: You can chain them
! One = stores a value, two == compare.
@and-or=and, or, not | combine tests | a and b
$ age = 30⏎print(age > 18 and age < 65, not age > 18) :: Both must be true
! Empty things, 0 and None count as false, so "if names:" asks whether the list has anything in it.
@for | repeat for each entry | for x in things:
enumerate(things) :: number and entry
zip(a, b) :: two lists side by side
break, continue :: stop the loop, skip to the next
$ for i, x in enumerate(['a', 'b'], 1):⏎    print(i, x) :: Numbered from 1
$ for n, p in zip(['tea', 'milk'], [2, 1]):⏎    print(n, p) :: Two lists together
@range | count | range(start, stop, step)
$ print(list(range(5)), list(range(10, 0, -3))) :: The stop number is left out
@while | repeat as long as something is true | while test:
$ n = 20⏎while n > 1:⏎    n = n // 2⏎    print(n) :: Halve until 1
! Make sure the test can become false. Here a program stops after 15 seconds.
@match | compare one value with several patterns | match value:
$ cmd = 'stop'⏎match cmd:⏎    case 'go':⏎        print('Going')⏎    case 'stop' | 'halt':⏎        print('Stopping')⏎    case _:⏎        print('What?') :: Python 3.10 or newer
@ternary=one-line if | choose between two values | a if test else b
$ age = 17⏎print('adult' if age >= 18 else 'child') :: Reads like a sentence
@break=break, continue, else, pass | steer a loop | break
break :: leave the loop
continue :: go to the next round
else :: after a loop, runs when there was no break
pass :: do nothing, where Python needs a line
$ for n in range(2, 10):⏎    if n % 7 == 0:⏎        print('Found', n)⏎        break⏎else:⏎    print('Nothing') :: else belongs to the for
@enumerate-zip=enumerate and zip | loop with positions, or over two lists | enumerate(list, start), zip(a, b)
$ for i, x in enumerate(['a', 'b'], 1):⏎    print(i, x) :: Numbered from 1
$ print(dict(zip(['a', 'b'], [1, 2]))) :: Two lists become a dictionary
$ print(list(zip([1, 2], [3, 4], strict=True))) :: strict gives an error when the lengths differ
@map-filter=map, filter, any, all | work on every entry | map(f, list)
$ print(list(map(int, ['1', '2']))) :: Turn each text into a number
$ print(any(x > 5 for x in [1, 9])) :: Is there at least one?

# Collections
@list=Lists | values in order | [1, 2, 3]
x[0], x[-1] :: first, last
.append(v) :: add to the end
.insert(i, v) :: add at a place
.remove(v), .pop() :: take out a value, or the last one
len(x) :: how many
$ x = ['a', 'b']⏎x.append('c')⏎x.remove('a')⏎print(x, len(x), 'b' in x) :: Change and ask
! b = a gives the same list a second name. Use a.copy() for a separate one.
@slice=Slices | take part of a list or text | x[start:stop:step]
x[:3] :: the first three
x[-2:] :: the last two
x[::-1] :: backwards
$ x = [1, 2, 3, 4, 5]⏎print(x[1:3], x[:2], x[-2:], x[::-1]) :: The stop position is left out
@sort=sort and sorted | put things in order | sorted(things)
reverse=True :: largest first
key=len :: sort by something
$ w = ['pear', 'fig', 'banana']⏎print(sorted(w), sorted(w, key=len)) :: By letter, by length
! x.sort() changes the list and returns None. sorted(x) gives a new one.
@dict=Dictionaries | look up values by key | {'tea': 2}
d['k'] = v :: add or change
d.get('k', 0) :: a default when the key is missing
.items() :: keys and values
'k' in d :: is the key there?
$ d = {'tea': 2}⏎d['milk'] = 1⏎for k, v in d.items():⏎    print(k, v)⏎print(d.get('sugar', 0)) :: No error for a missing key
@set=Sets | unique values, in no order | {1, 2, 3}
| & - :: either, both, only in the first
$ a, b = {1, 2, 3}, {3, 4}⏎print(a & b, a | b, a - b)⏎print(set('hello')) :: Good for removing repeats
@tuple=Tuples | a fixed group of values | (1, 2)
$ point = (3, 4)⏎x, y = point⏎print(x, y) :: Unpack into names
@comprehension=Comprehensions | build a list or dictionary in one line | [f(x) for x in things if test]
$ print([n * n for n in range(6) if n % 2 == 0]) :: Squares of even numbers
$ print({w: len(w) for w in ['tea', 'milk']}) :: A dictionary
@sum-max=sum, min, max, any, all | boil a list down to one value | sum(numbers)
$ n = [4, 9, 2]⏎print(sum(n), min(n), max(n), sum(n) / len(n)) :: With the average
$ print(any(x > 8 for x in [4, 9]), all(x > 8 for x in [4, 9])) :: Does one? Do all?
@del | delete a name, an entry or a slice | del list[i]
$ a = [1, 2, 3, 4]⏎del a[0]⏎del a[1:]⏎print(a) :: One entry, then a slice
@deque | a list that is fast at both ends | from collections import deque
append, appendleft :: add at the end or the front
pop, popleft :: take from the end or the front
maxlen=N :: keep only the last N
$ from collections import deque⏎last = deque(maxlen=3)⏎for i in range(10):⏎    last.append(i)⏎print(last) :: The last 3 values
@copy | make a real copy of nested data | copy.deepcopy(x)
$ import copy⏎a = [[1], [2]]⏎b = copy.deepcopy(a)⏎b[0].append(9)⏎print(a, b) :: a stays as it was
! b = a doesn't copy anything. Both names mean the same list.

# Text
@string-methods=String methods | change or test text | text.upper()
.lower(), .upper(), .title() :: change capitals
.strip() :: remove outer spaces
.replace(a, b) :: swap
.startswith(x) :: test the beginning
.isdigit() :: only digits?
$ s = '  Hello World '⏎print(s.strip().lower().replace('o', '0')) :: One after another
! Text never changes in place. Store the result.
@split-join=split and join | text to list, and back | text.split(','), ','.join(list)
$ w = 'a,b,c'.split(',')⏎print(w, '-'.join(w)) :: There and back
@re | search text with patterns | import re
re.findall(p, s) :: all matches
re.sub(p, new, s) :: replace
$ import re⏎print(re.findall(r'\d+', 'Room 12, floor 3')) :: Numbers in a text
@escapes | special characters inside text | \n \t \\ \' r'...'
\n :: new line
\t :: tab
\\ :: a backslash
\u00e9 :: a character by its number
r'...' :: raw text. Backslashes stay as they are
"""...""" :: text over several lines
$ print('one\ttwo\nthree')⏎print(r'C:\new') :: With and without special meaning
@format-spec=format codes | how a value looks inside an f-string | f'{value:>10,.2f}'
.2f :: two decimals
, or _ :: groups of thousands
.1% :: as a percentage
<10 >10 ^10 :: left, right or centred in 10 places
05d :: fill with zeros
x b e :: hexadecimal, binary, scientific
!r :: show it as Python would, with quotes
= :: show the name as well
$ x = 1234.5⏎print(f'{x:>12,.2f}|{x:.1e}|{7:03d}|{255:x}|{x=}') :: Several at once
@template=string.Template | fill in a text that someone else may edit | Template('Hi $name')
$ from string import Template⏎print(Template('Hi $name').substitute(name='Ben')) :: Simple and safe for texts from users
@tstring=t-strings | like f-strings, but you get the parts. New in Python 3.14 | t'Hello {name}'
.strings :: the fixed parts
.interpolations :: the values, with their expression and format
$ name = '<b>'⏎t = t'Hello {name}'⏎from html import escape⏎print(''.join(x if isinstance(x, str) else escape(str(x.value)) for x in t)) :: Make each value safe before joining
@pprint-textwrap=pprint and textwrap | print nested data and long text neatly | pprint(data), textwrap.fill(text, 60)
$ from pprint import pprint⏎pprint({'team': [{'name': 'Asha', 'skills': ['python', 'sql']}, {'name': 'Ben', 'skills': ['git', 'docker']}]}, width=50) :: Easy to read
$ import textwrap⏎print(textwrap.shorten('A very long sentence indeed', 15)) :: Cut at a word
@bytes | raw data, as in files and networks | 'text'.encode(), data.decode()
$ data = 'é'.encode()⏎print(data, len(data), data.decode()) :: One letter, two bytes
$ import base64⏎print(base64.b64encode(b'hello')) :: Bytes as plain letters
! Use mode 'rb' or 'wb' with open for files that aren't text.

# Functions
@def | define a function | def name(input):
$ def add(a, b):⏎    return a + b⏎⏎print(add(2, 3)) :: Two inputs, one result
@return | hand back a result | return value
$ def low_high(n):⏎    return min(n), max(n)⏎⏎lo, hi = low_high([4, 9, 2])⏎print(lo, hi) :: Two results
! Without return, a function gives None.
@default=Default and named inputs | inputs with a usual value | def f(a, b=2):
$ def power(n, to=2):⏎    return n ** to⏎⏎print(power(5), power(2, to=10)) :: Name an input to be clear
! Don't use a list as a default. Every call would share the same one.
@args=*args and **kwargs | take any number of inputs | def f(*args, **kwargs):
$ def total(*n):⏎    return sum(n)⏎⏎print(total(1, 2, 3)) :: As many as you like
@lambda | a tiny function without a name | lambda x: x + 1
$ people = [('Asha', 30), ('Ben', 25)]⏎print(sorted(people, key=lambda p: p[1])) :: Sort by the second part
@yield | give results one at a time | yield value
$ def countdown(n):⏎    while n:⏎        yield n⏎        n -= 1⏎⏎print(list(countdown(3))) :: Saves memory with long lists
@scope=scope, global, nonlocal | where a name is known | global name
$ total = 0⏎def add(n):⏎    global total⏎    total += n⏎add(5)⏎print(total) :: Without global, this is an error
$ def counter():⏎    n = 0⏎    def step():⏎        nonlocal n⏎        n += 1⏎        return n⏎    return step⏎c = counter()⏎print(c(), c()) :: A function that remembers
@docstring | text that explains a function or class | """What it does."""
$ def half(n):⏎    """Return half of n."""⏎    return n / 2⏎print(half.__doc__) :: help(half) shows it too
@type-hints=type hints | say which kinds of values you expect | def f(x: int) -> str
list[int] :: a list of whole numbers
int | None :: a number or nothing
Callable[[int], str] :: a function
def first[T](x: list[T]) -> T :: any type, but the same one in both places
type Name = ... :: a name for a type
$ def first[T](items: list[T]) -> T | None:⏎    return items[0] if items else None⏎print(first([3, 4]), first([])) :: Python runs it as normal
! Python doesn't check them. Tools such as mypy, Pyright and your editor do.
@recursion | a function that calls itself | def f(n): ... f(n - 1)
$ def fact(n):⏎    return 1 if n == 0 else n * fact(n - 1)⏎print(fact(10)) :: It needs a case where it stops
! Python stops after about 1000 levels.
@decorators | wrap a function with extra behaviour | @name above def
$ from functools import wraps⏎def log(f):⏎    @wraps(f)⏎    def inner(*a, **k):⏎        print('calling', f.__name__)⏎        return f(*a, **k)⏎    return inner⏎@log⏎def add(a, b):⏎    return a + b⏎print(add(2, 3)) :: Say when it is called
@functools | tools for functions | from functools import cache, partial, reduce
cache :: remember answers
partial :: fix some of the arguments
reduce :: fold a list into one value
wraps :: keep the name in a decorator
$ from functools import partial, reduce⏎double = partial(pow, exp=2)⏎print(double(7), reduce(lambda a, b: a * b, [1, 2, 3, 4])) :: 49 and 24
@async=async and await | wait for many things at the same time | async def, await, asyncio.run(main())
asyncio.sleep :: wait without blocking others
asyncio.gather :: run several and collect the results
asyncio.TaskGroup :: the same, and stops all if one fails
asyncio.timeout :: give up after a while
$ import asyncio⏎async def job(n):⏎    await asyncio.sleep(0.1)⏎    return n * 2⏎async def main():⏎    print(await asyncio.gather(job(1), job(2), job(3)))⏎asyncio.run(main()) :: Three waits in the time of one

# Errors
@try=try and except | carry on after an error | try: ... except SomeError:
finally :: always runs
as e :: keep the error, to look at
$ try:⏎    print(1 / 0)⏎except ZeroDivisionError as e:⏎    print('Problem:', e) :: The program continues
! Name the error you expect. A bare except hides real mistakes.
@raise | report a problem | raise ValueError('message')
$ def age(n):⏎    if n < 0:⏎        raise ValueError('Age cannot be negative')⏎    return n⏎⏎try:⏎    age(-1)⏎except ValueError as e:⏎    print(e) :: Your own message
@error-types=Common errors | what they mean | read the last line first
NameError :: a name that doesn't exist, often a typo
TypeError :: the wrong kind of value, such as 'a' + 1
ValueError :: the right kind, but impossible, such as int('x')
IndexError :: past the end of a list
KeyError :: not in the dictionary
IndentationError :: the spaces at the start of a line are wrong
$ for code in ['x', "'a' + 1", "int('x')", '[1][5]', "{}['k']"]:⏎    try:⏎        eval(code)⏎    except Exception as e:⏎        print(type(e).__name__, '-', e) :: See them safely
@assert | check that something is true | assert test, 'message'
$ def half(n):⏎    return n / 2⏎⏎assert half(10) == 5⏎print('All good') :: Silent when it passes
@contextmanager=your own with | set something up and clean it up again | @contextmanager
$ from contextlib import contextmanager⏎import time⏎@contextmanager⏎def timer(name):⏎    t = time.perf_counter()⏎    try:⏎        yield⏎    finally:⏎        print(name, round(time.perf_counter() - t, 2), 's')⏎with timer('sum'):⏎    sum(range(1_000_000)) :: Time any block
$ from contextlib import suppress⏎with suppress(ValueError):⏎    int('x')⏎print('Still running') :: Ignore one kind of error
@exception-groups=exception groups and notes | several errors at once, or an error with a hint | ExceptionGroup, except*, add_note
raise X from e :: keep the original cause
e.add_note(text) :: add a line to the message
except* Kind :: handle one kind from a group
$ try:⏎    raise ExceptionGroup('Two', [ValueError('a'), TypeError('b')])⏎except* ValueError as g:⏎    print('Value', g.exceptions)⏎except* TypeError as g:⏎    print('Type', g.exceptions) :: Both parts run
@debugging | find out why a program does what it does | breakpoint()
print(f'{x=}') :: the quickest way
breakpoint() :: stop here and look around. n is next line, c is continue, p x prints x
python -m pdb file.py :: start in the debugger
$ breakpoint() :: In a terminal. This lab can't stop halfway

# Files and data
@open | read or write a file | with open('name.txt') as f:
'r' :: read (the default)
'w' :: write, replacing what was there
'a' :: add to the end
$ with open('t.txt', 'w') as f:⏎    f.write('one\ntwo\n')⏎with open('t.txt') as f:⏎    print(f.read()) :: Write, then read
! Add encoding='utf-8' for text in any language.
@read-lines=Lines of a file | go through a file line by line | for line in f:
$ with open('t2.txt', 'w') as f:⏎    f.write('b\na\n')⏎with open('t2.txt') as f:⏎    print(sorted(line.strip() for line in f)) :: strip removes the line break
@csv | read and write tables | import csv
$ import csv⏎with open('p.csv', 'w', newline='') as f:⏎    csv.writer(f).writerows([['name', 'age'], ['Asha', 30]])⏎with open('p.csv') as f:⏎    for row in csv.DictReader(f):⏎        print(row['name'], row['age']) :: Columns by name
@json | save and load structured data | import json
json.dumps(x) :: to text
json.loads(s) :: from text
$ import json⏎s = json.dumps({'a': [1, 2]})⏎print(s, json.loads(s)['a']) :: There and back
@pathlib | work with file paths | from pathlib import Path
$ from pathlib import Path⏎p = Path('hello.txt')⏎p.write_text('hi')⏎print(p.read_text(), p.exists(), p.suffix) :: Short and clear
@os-shutil=os and shutil | work with the file system | os.listdir, shutil.copy
os.environ :: environment variables
os.getcwd() :: the current directory
os.remove, shutil.rmtree :: delete a file, or a whole directory
shutil.copy, shutil.move :: copy and move
$ import os, shutil⏎open('a1.txt', 'w').close()⏎shutil.copy('a1.txt', 'a2.txt')⏎print(sorted(f for f in os.listdir() if f.startswith('a'))) :: Make, copy, list
@glob | find files by pattern | Path().glob('*.txt')
** :: also in directories below
$ from pathlib import Path⏎Path('x.txt').write_text('hi')⏎print(list(Path().glob('*.txt'))) :: All text files here
@struct-zlib=struct, zlib, zipfile | binary records and compressed data | struct.pack, zlib.compress
$ import struct⏎print(struct.pack('>IH', 1, 2)) :: Numbers as bytes, for file formats and networks
$ import zipfile⏎with zipfile.ZipFile('x.zip', 'w') as z:⏎    z.writestr('note.txt', 'hello')⏎print(zipfile.ZipFile('x.zip').namelist()) :: Write and read a zip
@tomllib=tomllib | read settings in TOML, as in pyproject.toml | tomllib.loads(text)
$ import tomllib⏎print(tomllib.loads('name = "shop"\nport = 80')) :: Reading only. There is no writer
@urllib=urllib.request | load a web page or call a web service | urlopen(url)
$ from urllib.request import urlopen⏎import json⏎with urlopen('https://api.github.com/repos/python/cpython') as r:⏎    print(json.load(r)['stargazers_count']) :: Needs the internet, which this lab doesn't have
! For more than a few calls, the requests package is easier.

# Standard library
@import | use a module | import module
from m import x :: just one name
import m as n :: a shorter name
$ import math⏎from math import pi⏎print(math.ceil(4.2), round(pi, 3)) :: Two ways
! Install others on your computer with: pip install name
@random | random choices | import random
randint(1, 6) :: a whole number
choice(list) :: one entry
shuffle(list) :: mix a list
$ import random⏎print(random.randint(1, 6), random.choice(['red', 'blue'])) :: Different each time
! For passwords and tokens use the secrets module.
@datetime | dates and times | from datetime import date, datetime, timedelta
$ from datetime import date, timedelta⏎d = date(2026, 3, 1)⏎print(d + timedelta(days=30), d.strftime('%A')) :: Add days, name the weekday
@round=round and math | round and calculate | round(number, decimals)
$ import math⏎print(round(3.14159, 2), math.floor(3.9), math.sqrt(16)) :: Three common ones
! Python rounds halves to the nearest even number: round(2.5) is 2.
@collections | extra containers | from collections import Counter, defaultdict
$ from collections import Counter⏎print(Counter('banana').most_common(2)) :: Count anything
@itertools | tools for loops | import itertools
$ from itertools import combinations⏎print(list(combinations(['a', 'b', 'c'], 2))) :: Every pair
@math | square roots, rounding and more | math.sqrt(x)
$ import math⏎print(math.sqrt(16), math.floor(2.7), math.ceil(2.1), math.gcd(12, 18), math.pi) :: Common ones
@statistics | averages and spread | statistics.mean(data)
$ import statistics as s⏎d = [2, 4, 4, 5, 10]⏎print(s.mean(d), s.median(d), s.mode(d), round(s.stdev(d), 2)) :: One line summary
@decimal=decimal and fractions | exact numbers | Decimal('0.1'), Fraction(1, 3)
$ from decimal import Decimal⏎print(Decimal('19.99') * 3) :: Right to the cent
$ from fractions import Fraction⏎print(Fraction(1, 3) + Fraction(1, 6)) :: One half
! Give Decimal a text. Decimal(0.1) copies the error of the float.
@heapq | always get the smallest first | heappush(h, x), heappop(h)
$ import heapq⏎h = [5, 1, 4]⏎heapq.heapify(h)⏎print(heapq.heappop(h), heapq.nlargest(2, [5, 1, 9])) :: A queue with priorities
@bisect | find a place in a sorted list, fast | bisect(list, x)
$ from bisect import insort⏎a = [10, 20, 30]⏎insort(a, 25)⏎print(a) :: Insert and keep it sorted
@sys | the running Python itself | import sys
sys.argv :: the words after python file.py
sys.exit(1) :: stop with an error code
sys.stderr :: where error messages go
sys.path :: where import looks
$ import sys⏎print(sys.version_info[:2], sys.platform) :: Which Python, and where it runs
@argparse | options for programs in a terminal | ArgumentParser()
$ import argparse⏎p = argparse.ArgumentParser()⏎p.add_argument('file')⏎p.add_argument('-n', type=int, default=10)⏎print(p.parse_args(['log.txt', '-n', '5'])) :: Without a list, it reads the real command line
@logging | messages with levels | logging.info(text)
debug, info, warning, error, critical :: the levels
logging.exception :: inside except. Adds the whole error
$ import logging⏎logging.basicConfig(level=logging.INFO, force=True)⏎logging.info('Started') :: Goes to the error output
@timeit | measure how long code takes | timeit(code, number=N)
$ from timeit import timeit⏎print(timeit('sorted(range(100))', number=1000)) :: In seconds
@secrets-hashlib=secrets and hashlib | safe random values and fingerprints | secrets.token_hex(16)
$ import secrets, hashlib⏎print(secrets.token_hex(8))⏎print(hashlib.sha256(b'hello').hexdigest()[:16]) :: For keys and for checking files
! random is fine for games, never for passwords.
@zoneinfo=time zones | times in other places | ZoneInfo('Asia/Kolkata')
$ from datetime import datetime, timezone, timedelta⏎india = timezone(timedelta(hours=5, minutes=30))⏎print(datetime(2026, 1, 1, 12, tzinfo=timezone.utc).astimezone(india)) :: Noon in London is 17:30 in India
! On your own computer, from zoneinfo import ZoneInfo knows every zone by name, with summer time. On Windows, run pip install tzdata first.
@unittest | a set of tests | class TestX(unittest.TestCase)
assertEqual, assertTrue, assertRaises :: the checks
$ import unittest⏎class TestText(unittest.TestCase):⏎    def test_upper(self):⏎        self.assertEqual('a'.upper(), 'A')⏎unittest.main() :: In a terminal: python -m unittest
@doctest | run the examples in your docstrings | doctest.testmod()
$ import doctest⏎def add(a, b):⏎    """⏎    >>> add(2, 3)⏎    5⏎    """⏎    return a + b⏎print(doctest.testmod()) :: failed=0 is good
@threading=threads and processes | do several things at once | ThreadPoolExecutor
Threads :: good for waiting, such as downloads
Processes :: good for heavy calculations. They use several processor cores
Free-threaded Python :: a build of 3.14 in which threads can also calculate side by side
$ from concurrent.futures import ThreadPoolExecutor⏎with ThreadPoolExecutor() as pool:⏎    print(list(pool.map(len, ['a', 'bb', 'ccc']))) :: Not in this lab. A browser gives Python only one thread
@subprocess | run another program | subprocess.run([...])
$ import subprocess⏎r = subprocess.run(['git', 'status'], capture_output=True, text=True)⏎print(r.stdout) :: On your own computer. A browser has no other programs

# Classes
@class | make your own type | class Name:
__init__ :: runs when you create one
self :: the object itself
$ class Dog:⏎    def __init__(self, name):⏎        self.name = name⏎    def speak(self):⏎        return f'{self.name} says woof'⏎⏎print(Dog('Rex').speak()) :: Create one and use it
@inherit=Inheritance | build one class on another | class Child(Parent):
$ class Animal:⏎    def __init__(self, name):⏎        self.name = name⏎class Cat(Animal):⏎    def speak(self):⏎        return f'{self.name}: meow'⏎⏎print(Cat('Milo').speak()) :: Cat gets __init__ from Animal
@dataclass | a class that mostly holds data | @dataclass
$ from dataclasses import dataclass⏎@dataclass⏎class Point:⏎    x: int⏎    y: int = 0⏎⏎print(Point(3), Point(1, 2) == Point(1, 2)) :: No __init__ to write
@main=if __name__ == '__main__' | run code only when the file is started directly | if __name__ == '__main__':
$ def main():⏎    print('Started')⏎⏎if __name__ == '__main__':⏎    main() :: Not when another file imports it
@pip=pip and venv | install packages, separately for each project | python -m venv .venv
$ python -m venv .venv⏎source .venv/bin/activate⏎pip install requests :: In a terminal on Mac or Linux
! On Windows, activate with .venv\Scripts\activate
@special-methods=special methods | connect a class to print, ==, + and more | __str__, __eq__, __add__
__repr__ :: for programmers. __str__ is for people
__eq__, __lt__ :: == and <
__add__, __mul__ :: + and *
__len__, __getitem__, __contains__ :: len(x), x[i], and in
__enter__, __exit__ :: with
__call__ :: use an object like a function
$ class Team:⏎    def __init__(self, *names):⏎        self.names = names⏎    def __len__(self):⏎        return len(self.names)⏎    def __contains__(self, n):⏎        return n in self.names⏎t = Team('Asha', 'Ben')⏎print(len(t), 'Ben' in t) :: Behaves like a list
@property | a value that runs code | @property
$ class Temp:⏎    def __init__(self, c):⏎        self.c = c⏎    @property⏎    def f(self):⏎        return self.c * 9 / 5 + 32⏎print(Temp(100).f) :: No brackets needed
@classmethod=classmethod and staticmethod | methods that don't need an object | @classmethod
$ class Pizza:⏎    def __init__(self, *tops):⏎        self.tops = tops⏎    @classmethod⏎    def margherita(cls):⏎        return cls('tomato', 'cheese')⏎print(Pizza.margherita().tops) :: Another way to make one
@enum | a fixed set of choices | class Colour(Enum)
$ from enum import Enum⏎class Size(Enum):⏎    S = 1⏎    M = 2⏎print(Size.S, Size['M'].value, list(Size)) :: A typing mistake gives an error at once
@iterators | what for uses behind the scenes | __iter__ and __next__
$ it = iter([1, 2])⏎print(next(it), next(it), next(it, 'finished')) :: The last value is a default
@abstract=abstract classes and protocols | say which methods a class must have | from abc import ABC, abstractmethod
$ from abc import ABC, abstractmethod⏎class Shape(ABC):⏎    @abstractmethod⏎    def area(self): ...⏎class Square(Shape):⏎    def __init__(self, s):⏎        self.s = s⏎    def area(self):⏎        return self.s ** 2⏎print(Square(3).area()) :: Shape() itself is an error
@mro=multiple inheritance | inherit from several classes | class C(A, B)
$ class A:⏎    def hi(self):⏎        return 'A'⏎class B:⏎    def hi(self):⏎        return 'B'⏎class C(A, B):⏎    pass⏎print(C().hi(), [k.__name__ for k in C.__mro__]) :: Python looks from left to right
# Projects
@packages | a directory of modules | package/__init__.py
import shop.orders :: a module in a package
from . import orders :: from inside the same package
__init__.py :: runs when the package is imported
$ from pathlib import Path⏎Path('shop').mkdir(exist_ok=True)⏎Path('shop/__init__.py').write_text('')⏎Path('shop/orders.py').write_text('def total(x):\n    return sum(x)\n')⏎from shop.orders import total⏎print(total([1, 2])) :: A tiny package
@running=running Python | ways to start it | python file.py
python :: a prompt where you can try things. Leave it with exit()
python file.py a b :: run a file. a and b are in sys.argv
python -m module :: run a module, such as python -m http.server
python -c "code" :: one line
python -i file.py :: run it, then stay at the prompt
$ python -m http.server 8000 :: Serve this directory as a web site
@uv=pyproject.toml and uv | describe a project and what it needs | pyproject.toml
$ pip freeze > requirements.txt⏎pip install -r requirements.txt :: The classic way to share a list of packages
$ uv init shop⏎uv add requests⏎uv run main.py :: A newer, faster tool that looks after environments for you
@whats-new=what is new in Python 3.14 | the main changes | docs.python.org/3.14/whatsnew
t-strings :: t'...' gives you the parts
Type hints :: are only worked out when something asks for them
except A, B: :: works without brackets
Free threading :: an official build without the global lock
compression.zstd :: a fast new compression
Better error messages :: with suggestions for typing mistakes
$ try:⏎    int('x')⏎except ValueError, TypeError:⏎    print('No brackets needed') :: An error in 3.13

`;
if (typeof module !== 'undefined') module.exports = { PY_REF };
