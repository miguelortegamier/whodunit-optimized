# Whodunit, optimized

**A murder mystery solved by optimization**: a playful introduction to Operations Research for a first class, or for professionals who have never heard of it.

**Live:** https://miguelortegamier.github.io/murdoku-solver/

## The story (index.html)

Four acts, designed both to be projected in class (button **Present**: full screen, larger text, ← → between sections) and to be played on a phone after receiving the link:

1. **The case.** Six suspects, five clues, a floor plan. Visitors place the suspects themselves, with live checks of every clue and a timer.
2. **How a computer cracks the case.** Clue by clue, each one becomes a rule that switches off squares; bars show how the possibilities shrink. “Show the maths” reveals the constraints.
3. **Why not by hand?** A slider shows how the number of arrangements explodes, about 2.4 × 10⁵⁰ for a 25 × 25 house, against a solver that needs under a second.
4. **Now swap the suspects for your staff.** The same idea builds a one-week staff roster with HiGHS: coverage, rest after nights, a cap on nights, and day-off requests that visitors can tap. It also shows the solver proving that a set of rules is impossible.

## Under the hood (lab.html)

The full tool: draw any case (4 × 4 to 25 × 25), write the clues in any language and let an AI model translate them into constraints (Groq, free, or Anthropic, with your own key), then solve the binary integer program with HiGHS or with a constraint search, check uniqueness with a no-good cut, and inspect the LP model.

### The integer program

Variables `x[p,i,j] ∈ {0,1}` = 1 if person *p* stands on square (*i*, *j*), created only for walkable squares.

| Rule | Constraint |
|---|---|
| Each person on one square | Σ<sub>c</sub> x<sub>p,c</sub> = 1 ∀p |
| One person per row / column | Σ<sub>p</sub> Σ<sub>j</sub> x<sub>p,i,j</sub> = 1 ∀i ; Σ<sub>p</sub> Σ<sub>i</sub> x<sub>p,i,j</sub> = 1 ∀j |
| The victim’s room holds exactly one other person (the murderer) | big-M pair per room, with y<sub>p,r</sub> = Σ<sub>c∈r</sub> x<sub>p,c</sub> |
| Single-person clues (room, row, column, on / beside an object) | Σ<sub>c∈S</sub> x<sub>p,c</sub> = 1 (or = 0 when negated) |
| Same room | y<sub>p,r</sub> = y<sub>q,r</sub> ∀r |
| Row / column distances | Σ i·x<sub>p,c</sub> − Σ i·x<sub>q,c</sub> = d (or ≤ −1 for “north of”) |
| Next to another person | x<sub>p,c</sub> ≤ Σ<sub>c′∈N(c)</sub> x<sub>q,c′</sub> ∀c |
| Alone / alone with | Σ<sub>others</sub> y<sub>s,r</sub> ≤ N(1 − y<sub>p,r</sub>) |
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

Clue types (`t`): `room`, `row`, `col`, `on`, `beside` (person `p`), `sameRoom`, `adjacent`, `rowLess`, `colLess` (`p`, `q`; accept `"neg": true`), `rowDiff`, `colDiff` (`p`, `q`, `d` = row(p) − row(q)), `alone` (`p`), `aloneWith` (`p`, `q`), `roomCount` (`room`, `count`).

## Files

- `index.html`: the story.
- `lab.html`: the full tool.
- `core.js`: puzzle model: validation, LP generator, constraint search, clue checks and descriptions.
- `roster.js`: staff roster model.
- `og.png`: preview image for links shared in messaging apps.
- `tests/`: Node tests (`npm install && npm test`).

HiGHS is loaded from `cdn.jsdelivr.net/npm/highs@1.16.0`.

## Local development

```bash
npm install
npm test
python3 -m http.server 8000   # then open http://localhost:8000
```

## About the puzzle

Inspired by [Murdoku](https://murdoku.com/), the “sudoku meets murder mystery” puzzles created by Manuel Garand. Murdoku™ is a trademark of Digivoid Studios Inc. This project is an independent, non-commercial educational demonstration of optimization techniques and is not affiliated with, sponsored or endorsed by Manuel Garand or Digivoid Studios Inc. The cases, characters and floor plans here are original. Play the real puzzles and get the books at [murdoku.com](https://murdoku.com/).
