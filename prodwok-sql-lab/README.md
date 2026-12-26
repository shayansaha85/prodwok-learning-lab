# SQL learning lab

Learn SQL on a real SQLite database in the browser, with 16 checked lessons and a reference.

## Run it

Open index.html in a browser, or upload the folder to any web host. There is no build step and no server code.

## What to edit

| File | What it holds |
|---|---|
| js/lessons.js | The lessons and how each step is checked |
| js/reference.js | The reference pages, in a simple text format |
| js/app.js | Page text, ideas, and the playground |
| js/lab.js, css/lab.css | The shared prodwok frame. These two files are the same in all eight labs |
| css/sql.css | Styles and theme for this lab only |

## Good to know

- The logo links to `../index.html`, the prodwok learning labs page. Change that in js/lab.js if you host this lab alone.
- Page addresses use the part after #, such as #lessons, #reference, #lesson-ID and #ref-ID, so the lab works in any subfolder.
- Progress is kept in the visitor's browser under names that start with `prodwok-sql`, so labs on one site do not clash.
- No accounts, no tracking, and no data leaves the browser.

## Third-party parts

- Inter and JetBrains Mono fonts: SIL Open Font License 1.1. https://openfontlicense.org
- sql.js 1.17.0 (SQLite): MIT, SQLite is public domain. https://github.com/sql-js/sql.js
