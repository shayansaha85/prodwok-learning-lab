# Python learning lab

Learn Python in the browser with real Python, 16 checked lessons and a reference.

## Run it

Upload the folder to any web host. There is no build step and no server code.

To try it on your own computer, run `python3 -m http.server` in this folder and open http://localhost:8000. If you open index.html directly instead, it downloads Python from the jsDelivr CDN, because browsers do not let a local file load the copy in js/pyodide.

## What to edit

| File | What it holds |
|---|---|
| js/lessons.js | The lessons and how each step is checked |
| js/reference.js | The reference pages, in a simple text format |
| js/app.js | Page text, ideas, and the playground |
| js/lab.js, css/lab.css | The shared prodwok frame. These two files are the same in all eight labs |
| css/python.css | Styles and theme for this lab only |

## Good to know

- The logo links to `../index.html`, the prodwok learning labs page. Change that in js/lab.js if you host this lab alone.
- Page addresses use the part after #, such as #lessons, #reference, #lesson-ID and #ref-ID, so the lab works in any subfolder.
- Progress is kept in the visitor's browser under names that start with `prodwok-python`, so labs on one site do not clash.
- No accounts, no tracking, and no data leaves the browser.

## Third-party parts

- Inter and JetBrains Mono fonts: SIL Open Font License 1.1. https://openfontlicense.org
- Pyodide 314.0.8 (Python 3.14): Mozilla Public License 2.0, Python under the PSF License. https://github.com/pyodide/pyodide
