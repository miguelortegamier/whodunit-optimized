# Whodunit, Optimized

**Every clue is a constraint.** Solve murder mysteries with Operations Research: a playful introduction to Operations Research for a first class, or for professionals who have never heard of it.

**Live:** https://miguelortegamier.github.io/whodunit-optimized/

## Languages

English and Spanish, with a switch in the header (**ES / EN**). The site picks `?lang=es` or `?lang=en` from the address first, then the visitor's last choice, then the browser's language, so you can send a link that opens in the right language. Texts live in English in the pages and in Spanish in `i18n.es.js`; `npm test` fails if any visible text lacks a translation. See `CLAUDE.md` for the rules when changing the site.

## The story (index.html)

Four acts, designed both to be projected in class (button **Present**: full screen, larger text, ← → between sections) and to be played on a phone after receiving the link:

1. **The case.** Six suspects, five clues, a floor plan. Visitors place the suspects themselves, with live checks of every clue and a timer.
2. **How a computer cracks the case.** Clue by clue, each one becomes a rule that switches off squares; bars show how the possibilities shrink. “Show the maths” reveals the constraints.
3. **Why not by hand?** A slider shows how the number of arrangements explodes, about 2.4 × 10⁵⁰ for a 25 × 25 house, against a solver that needs under a second.
4. **Now swap the suspects for your staff.** The same idea builds a one-week staff roster with HiGHS: coverage, rest after nights, a cap on nights, and day-off requests that visitors can tap. It also shows the solver proving that a set of rules is impossible.

## Under the hood (lab.html)

The full tool: draw any case (4 × 4 to 25 × 25), write the clues, solve the binary integer program with HiGHS or with a constraint search, check uniqueness with a no-good cut (always: the murderer is only named when the solution is unique), and inspect the LP model.

### My cases

On the **Board** tab, give the case a name and press **Save**. Saved cases are listed with **Open**, **Download** (a `.json` file) and **Delete** (with undo); the heading shows whether the board has unsaved changes. Cases live in the browser's `localStorage`, so they stay on that computer and browser: **Download all (backup)** writes them to one file, and uploading that file (or a single case) brings them back anywhere.

### Furniture catalog

**Objects → + From the catalog** offers 33 ready-made objects with their icons: chairs, sofas, beds, bathtubs and other things a person can be on, plus tables, wardrobes, plants, sinks, a piano, a fireplace and other things that block a square. Each one knows its usual names in English and Spanish (`catalog.js`), so the clue interpreter understands “sat on the couch” or “junto a la nevera” without any setup. Whether an object can be occupied can still be changed per board.

### Clue analysis

After solving, the **Solve** tab can analyse the clues:

- **Which clues are needed?** (when the solution is unique). Each clue is removed in turn, the found solution is forbidden with a no-good cut, and the model is solved again. If another solution appears, the clue was needed; otherwise it is redundant. Each clue is tested on its own, so removing two redundant clues together may still break uniqueness.
- **Which clues clash?** (when there is no solution). A deletion filter: starting from all the clues, each one is dropped for good if the model stays infeasible without it. What is left is a minimal set of clashing clues, an IIS restricted to the clues: remove or fix any one of them and the case has a solution. If even the house rules alone have no solution, the board itself is reported as the problem.

Both use HiGHS, or the constraint search if HiGHS cannot be loaded (`analysis.js`).

### Turning clues into constraints

Choose an **interpreter**:

| Interpreter | Key | Notes |
|---|---|---|
| **Rules** (default) | none | Built-in patterns in English and Spanish: on / beside an object, room, row, column, north / south / east / west of someone (with or without a distance), next to, same or different room, alone, alone with, with another suspect, the only one on / in…, one room or another, in the same row or column as an object, in a corner, against a wall, nobody in a room. Instant, offline, deterministic. |
| Claude | none | Only when the page is opened inside claude.ai. |
| Pollinations | optional | Free; works without a key at a low, per-network rate. A key from enter.pollinations.ai raises it. |
| Groq | free | `openai/gpt-oss-120b` in JSON mode; key at console.groq.com/keys. |
| Anthropic | paid | `claude-sonnet-5-5`. |

With an AI interpreter, **“Rules first, AI only for what they miss”** (on by default) sends the AI only the sentences the rules could not read. Keys are kept only in the browser's `localStorage` and sent straight to the provider. Whatever the interpreter, the constraints can be reviewed, deleted or edited as JSON before solving.

### The integer program

Variables `x[p,i,j] ∈ {0,1}` = 1 if person *p* stands on square (*i*, *j*), created only for walkable squares.

| Rule | Constraint |
|---|---|
| Each person on one square | Σ<sub>c</sub> x<sub>p,c</sub> = 1 ∀p |
| One person per row / column | Σ<sub>p</sub> Σ<sub>j</sub> x<sub>p,i,j</sub> = 1 ∀i ; Σ<sub>p</sub> Σ<sub>i</sub> x<sub>p,i,j</sub> = 1 ∀j |
| The victim’s room holds exactly one other person (the murderer) | big-M pair per room, with y<sub>p,r</sub> = Σ<sub>c∈r</sub> x<sub>p,c</sub> |
| Single-person clues (room, row, column, on / beside an object; S may join several rooms or objects for “X or Y”) | Σ<sub>c∈S</sub> x<sub>p,c</sub> = 1 (or = 0 when negated) |
| “The only one” on / in S | also Σ<sub>q≠p</sub> Σ<sub>c∈S</sub> x<sub>q,c</sub> = 0 |
| Same room | y<sub>p,r</sub> = y<sub>q,r</sub> ∀r |
| Row / column distances | Σ i·x<sub>p,c</sub> − Σ i·x<sub>q,c</sub> = d (or ≤ −1 for “north of”) |
| Next to another person | x<sub>p,c</sub> ≤ Σ<sub>c′∈N(c)</sub> x<sub>q,c′</sub> ∀c |
| Alone / alone with | Σ<sub>others</sub> y<sub>s,r</sub> ≤ N(1 − y<sub>p,r</sub>) |
| With *k* other suspects | k·y<sub>p,r</sub> ≤ Σ<sub>q≠p,v</sub> y<sub>q,r</sub> ≤ k + N(1 − y<sub>p,r</sub>) and y<sub>p,r</sub> + y<sub>v,r</sub> ≤ 1 |
| Uniqueness (no-good cut) | Σ<sub>p</sub> x<sub>p,c*(p)</sub> ≤ N − 1, then solve again |

“Beside” means an orthogonally adjacent square **in the same room**. Rows are numbered from the top (north), columns from the left (west).

### Case format (JSON)

```json
{
  "n": 6,
  "rooms": [{"name": "Living room", "color": "#f4c95d"}],
  "objectTypes": [{"name": "Chair", "occ": true, "icon": "chair"}],
  "cellRoom": [[0,0,0,1,1,1], "..."],
  "cellObj":  [[null,1,1,3,null,null], "..."],
  "people": [{"name": "Anna"}, "..."],
  "victim": 5,
  "clues": [{"t": "on", "p": "Anna", "obj": "Rug"}]
}
```

Clue types (`t`): `room`, `row`, `col`, `on`, `beside` (person `p`), `sameRoom`, `adjacent`, `rowLess`, `colLess` (`p`, `q`; accept `"neg": true`), `rowDiff`, `colDiff` (`p`, `q`, `d` = row(p) − row(q)), `alone` (`p`), `aloneWith` (`p`, `q`), `roomCount` (`room`, `count`), `company` (`p`, `count`, `suspects`: p's room holds exactly `count` other people; with `suspects: true` none of them is the victim). `room` and `obj` accept a list for “X or Y” (with `neg`: neither); `room`, `row`, `col`, `on` and `beside` accept `"only": true` (nobody else there; with `"suspects": true`, “the only suspect”, the victim may be there too). `rowWith` / `colWith` (`p`, `obj`): in the same row / column as that object. `corner` / `edge` (`p`): a corner of, or a square against a wall of, the person's room; with `"of": "house"`, of the whole board. Clues about nobody in particular: `objCount` (`obj`, `count`, optional `"rel": "beside"`): exactly `count` people on (or next to) that object; `noEmpty`: no room was empty; `roomCount` with `"neg": true` and `count: 0`: that room was not empty. Hidden roles (“exactly one outlaw is hiding among the suspects; the outlaw may or may not be the murderer”): `{"t": "hidden", "role": "outlaw"}` adds binary variables z<sub>outlaw,p</sub> for every suspect, with Σ z = 1; `roleIs` (p is / is not the outlaw: z<sub>p</sub> = 1 or 0), `roleWith` (p shared a room with the outlaw: z<sub>p</sub> = 0 and z<sub>q</sub> + y<sub>q,r</sub> − y<sub>p,r</sub> ≤ 1), and any set clue with `"role"` instead of `"p"` (z<sub>p</sub> ≤ Σ<sub>c∈S</sub> x<sub>p,c</sub> for every suspect p). The solution shows who can be the outlaw. Someone unnamed (“B was 8 columns west of someone beside a shelf”): `{"t": "someone", "p": "B", "rels": [{"t": "colDiff", "d": -8}], "who": {"t": "beside", "obj": "Shelf"}}`. `who` is a one-person clue without `p`; `rels` (seen from p) are `sameRoom`, `otherRoom`, `north`, `south`, `west`, `east`, `adjacent`, `rowDiff`/`colDiff` with `d`. With Q the squares that satisfy `who` and T(c) ⊆ Q those in the stated relation to square c, the constraint is x<sub>p,c</sub> ≤ Σ<sub>q≠p</sub> Σ<sub>c′∈T(c)</sub> x<sub>q,c′</sub> for every c: no new variables. A group of rooms named alike (AulaA, AulaB) is matched by their common word (“en un aula”).

## How a clue becomes a constraint

Every clue goes through three steps. Example: *“H was the only person sitting on a chair.”*

| Step | Result |
|---|---|
| 1. Sentence | *H was the only person sitting on a chair.* |
| 2. Structured clue (JSON) | `{"t": "on", "p": "H", "obj": "Chair", "only": true}` |
| 3. Set of squares | S = walkable squares with a chair |
| 4. Linear constraints | Σ<sub>c∈S</sub> x<sub>H,c</sub> = 1 and Σ<sub>q≠H</sub> Σ<sub>c∈S</sub> x<sub>q,c</sub> = 0 |

**1 → 2: the interpreter** (`parser.js`, or an AI that returns the same JSON).

- **Split.** The text is split into lines and sentences. A sentence that names no one continues the previous one on the same line.
- **Normalise.** Lower case, no accents or punctuation. One- or two-letter names and names that are also common words (A, E, “La”) are matched with their exact capitals.
- **Recognise.** It looks for the case's people (“the victim” counts as the victim), rooms, and objects (by name and by synonyms of their icon). The first person named is the subject, unless the sentence opens with the relation (“East of B was D”: D is the subject). A sentence that names nobody continues the previous one's subject (the only person named there, or the one it started with).
- **Classify**, from the most specific pattern to the most general:
  - “… someone / alguien (que) …” with a property: the property is read as a sentence about a stand-in person, the relation (“8 columnas al oeste de”, “con”, “en la sala de I hay”, a final “al este”) as a two-person sentence, and the two become `someone`;
  - a hidden role declared in the text (“Hay exactamente un forajido escondido entre los sospechosos”): `hidden`; then “the outlaw was …” is read like a sentence about a person and given `role` instead of `p`, “P (no) es el forajido” becomes `roleIs`, “P estaba con el forajido” becomes `roleWith`;
  - a mention of the murderer (also “culprit”, “killer”, «culpable»): the house rule; “P was (not) the murderer” becomes `sameRoom` of P and the victim (negated), since the murderer is the only other person in the victim’s room; anything else is left unparsed;
  - nobody named, plus a room: `roomCount`; plus an object and a number (“exactly two people sat on a chair”): `objCount`; “no room was empty”: `noEmpty`;
  - two people: `aloneWith`, `sameRoom`, `adjacent`, `rowDiff` / `colDiff` (with a distance), `rowLess` / `colLess` (without one);
  - one person: `company` (“with another suspect”), `alone`, `row` / `col`, `beside` / `on` an object, `room`.
- **Modifiers.** A negation adds `neg`. “X or Y” (or “neither X nor Y”) turns the room or object into a list. “The only one” adds `only`.

Anything that does not fit with certainty is listed as **not understood**; nothing is guessed.

**2 → 3: sets of squares** (`core.js`, `prepare`). A one-person clue becomes a set S:

| Clue | S |
|---|---|
| `room` | the squares of the room, or of several rooms joined |
| `row`, `col` | the squares of that row or column |
| `on` | the squares holding the object |
| `beside` | the squares next to one holding the object, in the same room |
| `rowWith`, `colWith` | the squares in a row / column that holds the object |
| `corner`, `edge` | the squares of a room with walls on two perpendicular sides / on at least one side (with `of: house`, the corners / border of the board) |

Only walkable squares have variables.

**3 → 4: linear constraints** (`core.js`, `buildLP`). The model uses:

- binary variables x<sub>p,c</sub>;
- linear expressions y<sub>p,r</sub> = Σ<sub>c∈r</sub> x<sub>p,c</sub> (p is in room r) and row(p) = Σ<sub>c</sub> i<sub>c</sub> x<sub>p,c</sub>;
- big-M constraints (M = N) for rules that depend on where someone is: the victim's room, `company`, `alone`.

The table in *The integer program* above lists every type. The constraint search engine checks the same structured clues directly instead of writing equations. The tests make sure both engines always agree, and that thousands of randomly generated true clues are parsed into constraints that hold.

**Seeing it in the lab.**

- **Clues:** each constraint is shown in plain words next to its sentence.
- **Solve → “Show the integer program (LP format)”:** the expanded model, every row labelled (`pista_8`, `pista_8_only`, `victima_max_3`…).
- **Solve → “Show the model in LaTeX (symbolic)”:** the same model written with sets and sums, rendered on the page. It can be copied, or downloaded as a `.tex` file that compiles as is, including the floor plan and the squares of each set as data.

## Architecture

Everything runs in the visitor's browser: GitHub Pages only serves static files, and there is no server of ours or database.

```mermaid
flowchart LR
  GH["GitHub Pages<br/>static files"] --> B
  CDN["jsDelivr CDN<br/>HiGHS (WebAssembly), KaTeX"] --> B
  AI["AI provider (optional)<br/>Groq · Pollinations · Anthropic · Claude"] <-. "clue text, names" .-> I
  subgraph B["Browser"]
    E["Board editor"] --> T["Clue text"] --> I["Interpreter<br/>rules (parser.js) or AI"] --> J["Structured clues<br/>JSON"]
    J --> M["Model builder<br/>core.js: sets → constraints"]
    M --> H["HiGHS<br/>integer program (WASM)"]
    M --> C["Constraint search<br/>core.js"]
    M --> L["Symbolic LaTeX<br/>latex.js"]
    H --> S["Solution + uniqueness cut"]
    C --> S
    S --> R["Board, LP and LaTeX views"]
    E -.-> ST[("localStorage<br/>cases, language, keys")]
  end
```

1. **Loading.** GitHub Pages serves plain HTML, CSS and JavaScript.
2. **Clues → constraints.** The rule-based interpreter runs locally. With an AI interpreter, the clue sentences and the names of people, rooms and furniture are sent to that provider, which returns the structured clues.
3. **Model.** `core.js` builds the integer program (LP format); `latex.js` writes it in symbolic LaTeX.
4. **Solving.** HiGHS ([highs.dev](https://highs.dev/)), compiled to WebAssembly by [highs-js](https://github.com/lovasoa/highs-js), is downloaded from jsDelivr and runs in the browser, so the model never leaves the computer. The alternative engine is the backtracking constraint search in `core.js`. Uniqueness: add a no-good cut and solve again.
5. **Saving.** Cases, language and API keys live in `localStorage`; cases can be downloaded and uploaded as JSON.

## Files

- `index.html`: the story.
- `lab.html`: the full tool.
- `core.js`: puzzle model: validation, LP generator, constraint search, clue checks and descriptions.
- `parser.js`: rule-based clue interpreter (English and Spanish).
- `latex.js`: the integer program as a symbolic LaTeX document.
- `catalog.js`: furniture catalog (icons, names, whether they can be occupied, synonyms for the interpreter).
- `analysis.js`: clue analysis (needed / redundant clues, minimal set of clashing clues).
- `roster.js`: staff roster model.
- `i18n.js`, `i18n.es.js`: language switch and Spanish translations.
- `og.png`: preview image for links shared in messaging apps.
- `tests/`: Node tests (`npm install && npm test`), including the translation check.
- `CLAUDE.md`: rules for changing the repository (both languages, tests).

HiGHS is loaded from `cdn.jsdelivr.net/npm/highs@1.16.0`.

## Local development

```bash
npm install
npm test
python3 -m http.server 8000   # then open http://localhost:8000
```

## About the puzzle

Inspired by [Murdoku](https://murdoku.com/), the “sudoku meets murder mystery” puzzles created by Manuel Garand. Murdoku™ is a trademark of Digivoid Studios Inc. This project is an independent, non-commercial educational demonstration of optimization techniques and is not affiliated with, sponsored or endorsed by Manuel Garand or Digivoid Studios Inc. The cases, characters and floor plans here are original. Play the real puzzles and get the books at [murdoku.com](https://murdoku.com/).
