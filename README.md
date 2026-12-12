# Whodunit, Optimized

**Every clue is a constraint.** Solve murder mysteries with Operations Research: a playful introduction to Operations Research for a first class, or for professionals who have never heard of it.

**Live:** https://miguelortegamier.github.io/murdoku-solver/

## Languages

English and Spanish, with a switch in the header (**ES / EN**). The site picks `?lang=es` or `?lang=en` from the address first, then the visitor's last choice, then the browser's language, so you can send a link that opens in the right language. Texts live in English in the pages and in Spanish in `i18n.es.js`; `npm test` fails if any visible text lacks a translation. See `CLAUDE.md` for the rules when changing the site.

## The story (index.html)

Four acts, designed both to be projected in class (button **Present**: full screen, larger text, ← → between sections) and to be played on a phone after receiving the link:

1. **The case.** Six suspects, five clues, a floor plan. Visitors place the suspects themselves, with live checks of every clue and a timer.
2. **How a computer cracks the case.** Clue by clue, each one becomes a rule that switches off squares; bars show how the possibilities shrink. “Show the maths” reveals the constraints.
3. **Why not by hand?** A slider shows how the number of arrangements explodes, about 2.4 × 10⁵⁰ for a 25 × 25 house, against a solver that needs under a second.
4. **Now swap the suspects for your staff.** The same idea builds a one-week staff roster with HiGHS: coverage, rest after nights, a cap on nights, and day-off requests that visitors can tap. It also shows the solver proving that a set of rules is impossible.

## Under the hood (lab.html)

The full tool: draw any case (4 × 4 to 25 × 25), write the clues, solve the binary integer program with HiGHS or with a constraint search, check uniqueness with a no-good cut, and inspect the LP model.

### My cases

On the **Board** tab, give the case a name and press **Save**. Saved cases are listed with **Open**, **Download** (a `.json` file) and **Delete** (with undo); the heading shows whether the board has unsaved changes. Cases live in the browser's `localStorage`, so they stay on that computer and browser: **Download all (backup)** writes them to one file, and uploading that file (or a single case) brings them back anywhere.

### Turning clues into constraints

Choose an **interpreter**:

| Interpreter | Key | Notes |
|---|---|---|
| **Rules** (default) | none | Built-in patterns in English and Spanish: on / beside an object, room, row, column, north / south / east / west of someone (with or without a distance), next to, same or different room, alone, alone with, with another suspect, the only one on / in…, one room or another, nobody in a room. Instant, offline, deterministic. |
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

Clue types (`t`): `room`, `row`, `col`, `on`, `beside` (person `p`), `sameRoom`, `adjacent`, `rowLess`, `colLess` (`p`, `q`; accept `"neg": true`), `rowDiff`, `colDiff` (`p`, `q`, `d` = row(p) − row(q)), `alone` (`p`), `aloneWith` (`p`, `q`), `roomCount` (`room`, `count`), `company` (`p`, `count`, `suspects`: p's room holds exactly `count` other people; with `suspects: true` none of them is the victim). `room` and `obj` accept a list for “X or Y” (with `neg`: neither); `room`, `row`, `col`, `on` and `beside` accept `"only": true` (nobody else there).

## Files

- `index.html`: the story.
- `lab.html`: the full tool.
- `core.js`: puzzle model: validation, LP generator, constraint search, clue checks and descriptions.
- `parser.js`: rule-based clue interpreter (English and Spanish).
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
