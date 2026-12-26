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
`;
if (typeof module !== 'undefined') module.exports = { PY_REF };
