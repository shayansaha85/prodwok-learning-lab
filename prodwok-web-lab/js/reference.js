const WEB_REF = String.raw`
# HTML: text
@h1=h1 to h6 | headings, from most to least important | <h1>text</h1>
$ <h1>Page title</h1>⏎<h2>Section</h2>⏎<h3>Smaller section</h3> :: Use one h1 on each page
! Pick the level for its meaning, and set the size with CSS.
@p | a paragraph | <p>text</p>
<br> :: a line break inside it
$ <p>First paragraph.</p>⏎<p>Second one,<br>on two lines.</p> :: Spaces and new lines in the code don't show
@strong=strong and em | important words, and stressed words | <strong>text</strong>
$ <p><strong>Warning:</strong> this is <em>really</em> hot.</p> :: Bold and italic by default
@ul=ul, ol and li | bulleted and numbered lists | <ul><li>entry</li></ul>
$ <ul>⏎  <li>Tea</li>⏎  <li>Coffee</li>⏎</ul> :: Bullets
$ <ol>⏎  <li>Boil water</li>⏎  <li>Add tea</li>⏎</ol> :: Numbers
@code=code and pre | computer code, and text with its spacing kept | <pre><code>...</code></pre>
$ <pre><code>if (ready) {⏎  go();⏎}</code></pre> :: Keeps the line breaks

# HTML: links and media
@a | a link | <a href="address">text</a>
href="#id" :: jump to a place on this page
target="_blank" :: open in a new tab
mailto: :: start an email
$ <a href="https://example.com">Visit example.com</a> :: The text should say where it goes
@img | a picture | <img src="file" alt="description">
alt :: describes it for people who can't see it
width, height :: reserve the space while it loads
$ <img src="cat.jpg" alt="A grey cat asleep on a keyboard" width="200" height="120"> :: No file here, so the alt text shows
! For a picture that is only decoration, use an empty alt="".
@table | rows and columns of data | <table><tr><td>...</td></tr></table>
th :: a heading cell
$ <table>⏎  <tr><th>Drink</th><th>Price</th></tr>⏎  <tr><td>Tea</td><td>2</td></tr>⏎</table> :: For data, not for page layout
@details | text that opens and closes | <details><summary>...</summary>...</details>
$ <details>⏎  <summary>Opening hours</summary>⏎  <p>9 to 5, closed Monday</p>⏎</details> :: No JavaScript needed

# HTML: structure
@document=A whole page | the parts every page needs | <!DOCTYPE html>
lang :: the language, for screen readers and translation
viewport :: makes the page fit a phone
$ <!DOCTYPE html>⏎<html lang="en">⏎<head>⏎  <meta charset="utf-8">⏎  <meta name="viewport" content="width=device-width, initial-scale=1">⏎  <title>My page</title>⏎</head>⏎<body>⏎  <h1>Hello</h1>⏎</body>⏎</html> :: Save it as index.html
@header=header, nav, main, footer | say what each part is for | <main>...</main>
section, article :: parts of the content
$ <header><h1>Cafe</h1></header>⏎<nav><a href="#menu">Menu</a></nav>⏎<main id="menu"><p>Tea, 2</p></main>⏎<footer>Open 9 to 5</footer> :: They look plain until you style them
@div=div and span | plain boxes for styling | <div class="name">...</div>
$ <div>A block</div>⏎<p>A <span style="color:green">green</span> word</p> :: div is a block, span sits inside a line
! Use them only when no element with a meaning fits.
@attributes=class and id | names for CSS and JavaScript to find | <p class="note" id="first">
class :: can be used many times
id :: only once on a page
$ <p class="note">One</p>⏎<p class="note">Two</p>⏎//css⏎.note {⏎  background: khaki;⏎} :: One rule, two elements

# HTML: forms
@form | groups inputs that are sent together | <form>...</form>
$ <form>⏎  <label for="n">Name</label>⏎  <input id="n" name="name" required>⏎  <button>Send</button>⏎</form> :: Try to send it empty
@input | a box for an answer | <input type="...">
text, email, number, date :: kinds of answers
checkbox, radio :: choices
required :: must be filled in
$ <label>When? <input type="date"></label>⏎<label><input type="checkbox"> I agree</label> :: Different types
@label | names an input | <label for="id">text</label>
$ <label for="city">City</label>⏎<input id="city"> :: Click the word to reach the box
! Placeholder text is not a label. It disappears when you type.
@select | a list to choose from | <select><option>...</option></select>
$ <label for="s">Size</label>⏎<select id="s">⏎  <option>Small</option>⏎  <option selected>Medium</option>⏎</select> :: Best for a handful of choices
@textarea | a box for longer text | <textarea rows="4"></textarea>
$ <label for="m">Message</label><br>⏎<textarea id="m" rows="4"></textarea> :: Can hold several lines
@button | something to press | <button type="button">text</button>
type="submit" :: sends the form. This is the default
type="button" :: does nothing by itself
$ <button type="button" onclick="this.textContent = 'Thanks'">Press me</button> :: Use a link to go somewhere and a button to do something

# CSS: choosing elements
@selector=Selectors | pick which elements a rule applies to | selector { property: value; }
p :: every p element
.note :: class note
#top :: id top
nav a :: links inside nav
h1, h2 :: both
$ <p>Plain</p>⏎<p class="note">Note</p>⏎//css⏎p { color: gray; }⏎.note { color: green; } :: The more specific rule wins
@hover=:hover, :focus | style an element's state | a:hover { ... }
:focus-visible :: reached with the keyboard
:first-child :: first in its parent
:nth-child(odd) :: every other one
$ <button>Point at me</button>⏎//css⏎button:hover { background: gold; } :: Changes under the mouse
! Never remove the focus outline without adding another. Keyboard users need it.
@variables=Custom properties | reuse a value | --name: value; var(--name)
$ <h1>Title</h1>⏎<a href="#x">Link</a>⏎//css⏎:root { --brand: seagreen; }⏎h1, a { color: var(--brand); } :: Change it in one place

# CSS: looks
@color=color and background | text and background colours | color: value;
green :: a name
#2e7d32 :: a hex code
rgb(46 125 50) :: red, green, blue
rgb(0 0 0 / 50%) :: half transparent
$ <p>Hello</p>⏎//css⏎p {⏎  color: white;⏎  background: #2e7d32;⏎} :: Keep strong contrast so that everyone can read it
@font=Fonts and text | size, weight and spacing of text | font-size: 18px;
font-family :: a list, first one available wins
font-weight :: 400 is normal, 700 is bold
line-height :: 1.5 is comfortable
text-align :: left, center, right
$ <p>Good text is easy to read, with some space between its lines and not too many words on each.</p>⏎//css⏎p {⏎  font: 18px/1.6 Georgia, serif;⏎  max-width: 40ch;⏎} :: ch is about one character wide
@border=border, border-radius, box-shadow | edges, corners and shadows | border: 1px solid gray;
$ <p>A soft card</p>⏎//css⏎p {⏎  padding: 16px;⏎  border: 1px solid #ccc;⏎  border-radius: 10px;⏎  box-shadow: 0 2px 8px rgb(0 0 0 / 15%);⏎} :: All three
@transition | change gradually | transition: property time;
$ <button>Point at me</button>⏎//css⏎button {⏎  padding: 10px 20px;⏎  transition: background 0.4s;⏎}⏎button:hover { background: gold; } :: A fade
! Turn off large movements for people who ask for less: @media (prefers-reduced-motion: reduce).

# CSS: space and layout
@padding=padding and margin | space inside and outside a box | padding: 10px 20px;
one value :: all sides
two values :: top and bottom, then left and right
four values :: top, right, bottom, left
$ <p>One</p>⏎<p>Two</p>⏎//css⏎p {⏎  background: #ddd;⏎  padding: 10px 20px;⏎  margin: 0 0 30px;⏎} :: Grey is the box. White between them is margin
@width=width and max-width | how wide a box is | max-width: 600px;
box-sizing: border-box :: count padding and border in the width
$ <p>Never wider than 300 pixels, but free to shrink on a small phone.</p>⏎//css⏎p {⏎  max-width: 300px;⏎  background: #ddd;⏎} :: Safer than a fixed width
@display | how a box behaves | display: value;
block :: full width, on its own line
inline :: flows inside text
none :: hidden
flex, grid :: lays out its children
$ <a href="#a">One</a> <a href="#b">Two</a>⏎//css⏎a { display: block; } :: Links on separate lines
@flex=Flexbox | lay out children in a row or column | display: flex;
flex-direction: column :: stack them
flex-wrap: wrap :: allow several lines
flex: 1 :: on a child, take the free space
$ <div class="row"><b>Left</b><b>Middle</b><b>Right</b></div>⏎//css⏎.row {⏎  display: flex;⏎  gap: 20px;⏎} :: A simple row
@justify-content=justify-content and align-items | place flex or grid children | justify-content: center;
flex-start, center, flex-end :: together at one place
space-between :: spread to the edges
$ <div class="box"><p>In the middle</p></div>⏎//css⏎.box {⏎  display: flex;⏎  justify-content: center;⏎  align-items: center;⏎  height: 160px;⏎  background: #ddd;⏎} :: Center in both directions
@gap | space between flex or grid children | gap: 16px;
$ <div class="g"><i>1</i><i>2</i><i>3</i></div>⏎//css⏎.g { display: flex; gap: 30px; } :: Only between them, not at the edges
@grid=Grid | rows and columns | display: grid;
1fr :: one share of the space
repeat(3, 1fr) :: three equal columns
repeat(auto-fit, minmax(160px, 1fr)) :: as many as fit
$ <div class="g"><i>1</i><i>2</i><i>3</i><i>4</i></div>⏎//css⏎.g {⏎  display: grid;⏎  grid-template-columns: 1fr 2fr;⏎  gap: 10px;⏎}⏎i { background: #ddd; padding: 10px; } :: The second column is twice as wide
@position | move a box, or pin it | position: value;
relative :: starting point for absolute children
absolute :: placed inside that parent
fixed :: stays on the screen
sticky :: scrolls, then sticks
$ <div class="p"><span>New</span>Tea</div>⏎//css⏎.p { position: relative; background: #ddd; padding: 30px; }⏎span { position: absolute; top: 0; right: 0; background: gold; } :: A corner label
@media=Media queries | different rules for different screens | @media (max-width: 600px) { ... }
prefers-color-scheme: dark :: the visitor uses dark mode
$ <p>Resize the window</p>⏎//css⏎p { color: green; }⏎@media (max-width: 700px) {⏎  p { color: crimson; }⏎} :: Red on narrow screens

# JavaScript: basics
@console-log=console.log | print to the console | console.log(value)
$ <p>See the console.</p>⏎//js⏎console.log('Hi', 1 + 2, [1, 2, 3]); :: Your best tool for finding mistakes
@const=const and let | name a value | const name = value;
const :: can't be replaced. Use it by default
let :: can be replaced
$ <p>See the console.</p>⏎//js⏎const tax = 0.18;⏎let total = 100;⏎total = total * (1 + tax);⏎console.log(total); :: total changes, tax doesn't
@template=Text | join and change text | ${"`Hello, ${name}`"}
.length :: how long
.toUpperCase() :: capitals
.includes('a') :: does it contain this?
.split(',') :: text to array
.trim() :: remove outer spaces
$ <p>See the console.</p>⏎//js⏎const name = 'Asha';⏎console.log(${"`Hello, ${name}`"}, name.length, name.toUpperCase()); :: Backticks let you put values inside
@comparison=Comparing | ask true or false questions | a === b
=== !== :: equal, not equal
&& || ! :: and, or, not
?? :: use the right side if the left is missing
$ <p>See the console.</p>⏎//js⏎console.log(5 > 3, 5 === '5', 5 > 3 && 2 > 1); :: A number is never === a text
! Avoid ==, which converts types in surprising ways.
@if=if and else | run code only when something is true | if (test) { ... } else { ... }
test ? a : b :: a short form that gives a value
$ <p>See the console.</p>⏎//js⏎const hour = 15;⏎if (hour < 12) {⏎  console.log('Good morning');⏎} else {⏎  console.log('Good afternoon');⏎} :: Change the hour
@function=Functions | name a piece of work | function name(input) { return output; }
(a, b) => a + b :: arrow function, a short form
name = 'you' :: a default value
$ <p>See the console.</p>⏎//js⏎const add = (a, b) => a + b;⏎function greet(name = 'you') {⏎  return 'Hello ' + name;⏎}⏎console.log(add(2, 3), greet()); :: Two ways to write them

# JavaScript: data
@array=Arrays | lists of values | [1, 2, 3]
list[0] :: the first one
.push(x) :: add to the end
.length :: how many
.includes(x) :: is it there?
.sort((a, b) => a - b) :: sort numbers
$ <p>See the console.</p>⏎//js⏎const list = ['tea', 'milk'];⏎list.push('sugar');⏎console.log(list[0], list.length, list); :: Counting starts at 0
@map=map, filter, reduce | make new values from an array | list.map(x => ...)
find :: the first match
some, every :: does any, do all match?
$ <p>See the console.</p>⏎//js⏎const n = [1, 2, 3, 4];⏎console.log(n.map(x => x * 10));⏎console.log(n.filter(x => x > 2));⏎console.log(n.reduce((a, x) => a + x, 0)); :: The original stays as it was
@for-of=Loops | repeat code | for (const x of list) { ... }
for (let i = 0; i < 5; i++) :: count
while (test) :: as long as it is true
$ <p>See the console.</p>⏎//js⏎for (const drink of ['tea', 'coffee']) {⏎  console.log(drink);⏎} :: Once for each entry
@object=Objects | values with names | { name: 'Asha', age: 30 }
o.name :: read or set one
const { name } = o :: pull it out
Object.keys(o) :: all the names
$ <p>See the console.</p>⏎//js⏎const user = { name: 'Asha', city: 'Pune' };⏎user.age = 30;⏎console.log(user.name, user); :: Good for one thing with several facts
@json=JSON | objects as text, for saving and sending | JSON.stringify(value), JSON.parse(text)
$ <p>See the console.</p>⏎//js⏎const text = JSON.stringify({ a: 1 });⏎console.log(text, JSON.parse(text).a); :: There and back

# JavaScript: the page
@queryselector=querySelector | find an element | document.querySelector('selector')
querySelectorAll :: every match, as a list
$ <p class="a">One</p>⏎<p class="a">Two</p>⏎//js⏎console.log(document.querySelector('.a').textContent);⏎console.log(document.querySelectorAll('.a').length); :: Uses CSS selectors
! It gives null when nothing matches, and then .textContent causes an error.
@textcontent=textContent | read or change the text inside an element | element.textContent = 'text'
.value :: the text in an input
.innerHTML :: as HTML. Never use it with text from visitors
$ <p id="x">Old</p>⏎//js⏎document.querySelector('#x').textContent = 'New'; :: Safe with any text
@classlist=classList and style | change how an element looks | element.classList.add('name')
add, remove, toggle :: change classes
style.color = 'red' :: one style directly
$ <p id="x">Hello</p>⏎//css⏎.big { font-size: 32px; }⏎//js⏎document.querySelector('#x').classList.add('big'); :: Keep the looks in CSS
@createelement=createElement | make a new element | document.createElement('li')
parent.append(x) :: put it in
x.remove() :: take it out
$ <ul id="l"></ul>⏎//js⏎for (const t of ['Tea', 'Milk']) {⏎  const li = document.createElement('li');⏎  li.textContent = t;⏎  document.querySelector('#l').append(li);⏎} :: Build a list from data
@addeventlistener=addEventListener | run code when something happens | element.addEventListener('click', fn)
click :: pressed
input :: typing
submit :: a form is sent
keydown :: a key goes down
$ <input id="t" placeholder="Type here">⏎<p id="o"></p>⏎//js⏎const t = document.querySelector('#t');⏎t.addEventListener('input', () => {⏎  document.querySelector('#o').textContent = t.value.toUpperCase();⏎}); :: Reacts to every letter
@settimeout=setTimeout and setInterval | run code later, or again and again | setTimeout(fn, milliseconds)
clearInterval(id) :: stop it
$ <p id="x">3 seconds to go</p>⏎//js⏎let n = 3;⏎const id = setInterval(() => {⏎  n--;⏎  document.querySelector('#x').textContent = n ? n + ' seconds to go' : 'Done';⏎  if (!n) clearInterval(id);⏎}, 1000); :: 1000 is one second
@fetch=fetch and await | get data from a server | await fetch(address)
$ <p>See the console.</p>⏎//js⏎async function load() {⏎  try {⏎    const r = await fetch('data:application/json,{"drink":"tea"}');⏎    const data = await r.json();⏎    console.log(data.drink);⏎  } catch (e) {⏎    console.log('It failed: ' + e.message);⏎  }⏎}⏎load(); :: This one carries its own data, so it works here
! Always handle failure. Networks break.
@localstorage=localStorage | remember something in this browser | localStorage.setItem('key', 'text')
getItem('key') :: read it
$ <p>See the console.</p>⏎//js⏎try {⏎  localStorage.setItem('name', 'Asha');⏎  console.log(localStorage.getItem('name'));⏎} catch (e) {⏎  console.log('Storage is switched off in this preview');⏎} :: It is blocked in this lab's preview, but works on a real page
! Don't keep passwords or private data in it.
`;
if (typeof module !== 'undefined') module.exports = { WEB_REF };
