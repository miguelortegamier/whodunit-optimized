# Whodunit, Optimized: rules for changing this repository

## Two languages, always

The site is bilingual: **English** (source language) and **Spanish**. Every change that adds or edits text a visitor can see must ship in both languages, in the same commit.

- **Static HTML**: mark the element with `data-t` when it contains only text, or with `data-t="html"` when it contains inline tags (`<b>`, `<a>`, `<sub>`). An element marked `data-t` must not contain form controls: wrap the text in a `<span data-t>` next to the `<input>`.
- **Attributes** (`aria-label`, `title`, `placeholder`): list them in `data-ta="aria-label title"`.
- **JavaScript**: write the English text inside `t('…')`, with `{name}` placeholders for values, e.g. `t('Step {i} of {n}', { i, n })`. Never build a sentence by gluing translated fragments together: Spanish word order differs, so translate the whole sentence with placeholders.
- **Names that must not change** (brand, people's names, timers, LP model text): `translate="no"`.
- **Translations** go in `i18n.es.js`, keyed by the exact English text, in the section for the page they belong to. When you edit an English text, edit its key and its Spanish entry together, and delete entries nobody uses any more.
- **Numbers**: format them with `I18n.num(x, options)` (decimal comma in Spanish).
- **Re-rendering**: anything drawn by JavaScript must be redrawn on the `langchange` event, so the language switch works without reloading.
- Spanish style: Spain, neutral and plain, using «» for quotes. Keep the brand “Whodunit, Optimized” in English.

## Checks

`npm install && npm test` must pass before every commit. `tests/i18n.test.js` fails, and lists what is missing, when a visible text is not marked, has no Spanish entry, or English shows up on a page rendered in Spanish. Do not silence it by marking real text `translate="no"`.

## Other conventions

- No build step: plain HTML, CSS and JavaScript served by GitHub Pages. The pages load the local scripts as `name.js?v=YYYYMMDD…`: when you change any `.js` file, bump that version in `index.html` and `lab.html` so browsers do not keep the old copy. HiGHS loads from `cdn.jsdelivr.net/npm/highs@1.16.0` and KaTeX from `cdn.jsdelivr.net/npm/katex@0.16.47`.
- A new catalog object needs an icon, its English name with a Spanish entry in `i18n.es.js`, and synonyms in both languages that are not room names.
- `core.js` (puzzle model), `parser.js` (rule-based clue interpreter, English and Spanish), `latex.js` (symbolic LaTeX model), `catalog.js` (furniture catalog), `analysis.js` (clue analysis), `roster.js` (staff roster model) stay free of page code, so the Node tests can use them. A new clue type must be added to all of them: core (LP, check, both descriptions), parser, latex, the lab help and AI prompt, the README, and the tests.
- Commit as the repository owner, with a clear message, and push to `main` (GitHub Pages publishes it).
- Keep the disclaimer in the footer of both pages: Murdoku™ is a trademark of Digivoid Studios Inc.; this site is independent, non-commercial and educational, and links to murdoku.com.
