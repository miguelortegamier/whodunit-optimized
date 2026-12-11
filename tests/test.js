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
