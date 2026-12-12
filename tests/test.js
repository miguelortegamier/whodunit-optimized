// Core tests: node tests/test.js  (needs `npm install`)
const Core = require('../core.js');
const highs = require('highs');
const P = require('./sample.json');
const assert = (c, m) => { if (!c) { console.error('FAIL:', m); process.exitCode = 1; } else console.log('ok -', m); };

(async () => {
  const h = await highs();
  const W = Core.prepare(P);
  assert(W.errors.length === 0, 'the example case has no errors');
  const r = h.solve(Core.buildLP(W));
  assert(r.Status === 'Optimal', 'integer program finds a solution');
  const s = Core.parseSol(W, r);
  assert(Core.verify(W, s), 'the solution satisfies every clue');
  const v = s[P.victim], m = s.findIndex((c, p) => p !== P.victim && c.r === v.r);
  assert(P.people[m].name === 'Diego', 'the murderer is Diego');
  assert(h.solve(Core.buildLP(W, [s])).Status === 'Infeasible', 'integer program: the solution is unique');
  const cp = Core.solveCP(W, 2);
  assert(cp.sols.length === 1 && cp.complete, 'constraint search: exactly one solution');

  const T = (clue, expect) => {
    const Q = { ...P, clues: [...P.clues, clue] }, X = Core.prepare(Q);
    const st = h.solve(Core.buildLP(X)).Status, c = Core.solveCP(X, 1).sols.length;
    assert(st === expect && (c > 0) === (expect === 'Optimal'), `${Core.describe(clue)} → ${expect}`);
  };
  T({ t: 'rowDiff', p: 'Bruno', q: 'Clara', d: -1 }, 'Optimal');
  T({ t: 'aloneWith', p: 'Diego', q: 'Victor' }, 'Optimal');
  T({ t: 'alone', p: 'Diego' }, 'Infeasible');
  T({ t: 'adjacent', p: 'Diego', q: 'Victor' }, 'Infeasible');
  T({ t: 'roomCount', room: 'Garden', count: 1 }, 'Optimal');
  T({ t: 'col', p: 'Anna', k: 2 }, 'Infeasible');
  T({ t: 'rowLess', p: 'Anna', q: 'Elena', neg: true }, 'Infeasible');
  T({ t: 'company', p: 'Diego', count: 1, suspects: false }, 'Optimal');   // Diego shares the bedroom with Victor only
  T({ t: 'company', p: 'Diego', count: 1, suspects: true }, 'Infeasible'); // …but Victor is not a suspect
  T({ t: 'company', p: 'Elena', count: 0, suspects: true }, 'Optimal');
  T({ t: 'company', p: 'Elena', count: 1, suspects: true }, 'Infeasible');
  T({ t: 'room', p: 'Clara', room: ['Kitchen', 'Bathroom'] }, 'Optimal');        // either room
  T({ t: 'room', p: 'Clara', room: ['Kitchen', 'Garden'] }, 'Infeasible');
  T({ t: 'room', p: 'Clara', room: ['Kitchen', 'Garden'], neg: true }, 'Optimal'); // neither
  T({ t: 'on', p: 'Anna', obj: 'Rug', only: true }, 'Optimal');                  // nobody else on a rug
  T({ t: 'on', p: 'Diego', obj: 'Bed', only: true }, 'Optimal');
  T({ t: 'room', p: 'Diego', room: 'Bedroom', only: true }, 'Infeasible');        // Victor is there too
})();

// Staff roster model
(async () => {
  const Roster = require('../roster.js'), h = await highs();
  const base = { staff: ['Alex', 'Bea', 'Carlos', 'Dana', 'Eli', 'Fatima'], days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], demand: { M: 2, A: 2, N: 1 },
    requests: [[0, 5], [1, 0], [2, 6], [3, 2], [4, 4], [5, 6]], rules: { noNightMorning: true, maxNights: 2, maxDays: 0 } };
  const r = h.solve(Roster.buildLP(base));
  assert(r.Status === 'Optimal' && Math.round(r.ObjectiveValue) === 1, 'roster: 5 of 6 requests granted (two people ask for Sunday)');
  const g = Roster.parse(base, r);
  assert(base.days.every((_, d) => ['M', 'A', 'N'].every(s => g.filter(x => x[d] === s).length === base.demand[s])), 'roster: every shift covered');
  assert(g.every(x => x.every((s, d) => !(s === 'N' && x[d + 1] === 'M'))), 'roster: no morning after a night');
  assert(h.solve(Roster.buildLP({ ...base, rules: { ...base.rules, maxDays: 5 } })).Status === 'Infeasible', 'roster: 5-day cap is infeasible (30 < 35 shifts)');
})();

// Rule-based clue interpreter (English and Spanish)
{
  const CP = require('../parser.js');
  const T = [
    ['Anna was standing on a rug.', { t: 'on', p: 'Anna', obj: 'Rug' }],
    ['Bruno estaba junto a una mesa.', { t: 'beside', p: 'Bruno', obj: 'Table' }],
    ['Clara was in the bathroom.', { t: 'room', p: 'Clara', room: 'Bathroom' }],
    ['Elena was two rows south of Anna.', { t: 'rowDiff', p: 'Elena', q: 'Anna', d: 2 }],
    ['Elena was to the right of Diego.', { t: 'colLess', p: 'Diego', q: 'Elena' }],
    ['Anna no estaba en la misma habitación que Bruno.', { t: 'sameRoom', p: 'Anna', q: 'Bruno', neg: true }],
    ['Diego was alone with Victor.', { t: 'aloneWith', p: 'Diego', q: 'Victor' }],
    ['Nobody was in the kitchen.', { t: 'roomCount', room: 'Kitchen', count: 0 }],
    ['Elena estaba en la última columna.', { t: 'col', p: 'Elena', k: 6 }],
    ['Anna was right next to Bruno.', { t: 'adjacent', p: 'Anna', q: 'Bruno' }]
  ];
  const strip = ({ src, ...c }) => c;
  for (const [s, e] of T) { const r = CP.parse(s, P); assert(r.clues.length === 1 && JSON.stringify(strip(r.clues[0])) === JSON.stringify(e), `rules: “${s}”`); }
  assert(CP.parse('The gardener saw Anna and Bruno whispering by the window.', P).clues.length === 0, 'rules: leave unclear sentences for the AI');
  const k1 = CP.parse('Victor, the victim. He was alone with the murderer.', P);
  assert(k1.clues.length === 0 && k1.unparsed.length === 0 && k1.known.length === 2, 'rules: sentences that restate the murder rule are recognised, not errors');
  assert(JSON.stringify(CP.parse('La víctima estaba en el bedroom.', P).clues.map(strip)) === JSON.stringify([{ t: 'room', p: 'Victor', room: 'Bedroom' }]), 'rules: “the victim” names the victim');
  assert(CP.parse('Anna estaba solo con el asesino.', P).unparsed.length === 1, 'rules: other sentences about the murderer are left unparsed, never guessed');
  assert(JSON.stringify(CP.parse('Anna was in the kitchen. She was on a chair.', P).clues.map(strip)) === JSON.stringify([{ t: 'room', p: 'Anna', room: 'Kitchen' }, { t: 'on', p: 'Anna', obj: 'Chair' }]), 'rules: a sentence with no one named continues the previous one on the line');
  const all = CP.parse(P.clues.map(c => c.src).join('\n'), P);
  assert(all.unparsed.length === 0 && Core.solveCP(Core.prepare({ ...P, clues: all.clues }), 2).sols.length === 1, 'rules: the example case parses into a unique solution');
}

// Symbolic LaTeX model: every clue type produces its formula, with balanced braces
{
  const Latex = require('../latex.js');
  const all = [...P.clues, { t: 'adjacent', p: 'Bruno', q: 'Clara', neg: true }, { t: 'sameRoom', p: 'Anna', q: 'Bruno', neg: true }, { t: 'alone', p: 'Elena' },
    { t: 'aloneWith', p: 'Diego', q: 'Victor' }, { t: 'roomCount', room: 'Kitchen', count: 1 }, { t: 'rowLess', p: 'Anna', q: 'Elena' }, { t: 'colDiff', p: 'Clara', q: 'Anna', d: 1 },
    { t: 'company', p: 'Diego', count: 1, suspects: false }, { t: 'on', p: 'Anna', obj: ['Rug', 'Chair'] }, { t: 'row', p: 'Anna', k: 1, only: true }, { t: 'room', p: 'Clara', room: ['Kitchen', 'Bathroom'], neg: true }];
  const m = Latex.build(Core.prepare({ ...P, clues: all }), { describe: Core.describe });
  const clues = m.sections.find(s => s.title === 'Clues').items;
  assert(clues.length === all.length && clues.every(it => it.math), 'latex: every clue type gets a formula');
  const strip = m.tex.replace(/\\[{}]/g, '');
  assert((strip.match(/{/g) || []).length === (strip.match(/}/g) || []).length && /\\begin{document}[\s\S]*\\end{document}/.test(m.tex), 'latex: the .tex document is well formed');
}
