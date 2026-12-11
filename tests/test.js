// Pruebas del núcleo: node tests/test.js  (requiere `npm install`)
const Core = require('../core.js');
const highs = require('highs');
const P = require('./sample.json');
const assert = (c, m) => { if (!c) { console.error('FALLA:', m); process.exitCode = 1; } else console.log('ok -', m); };

(async () => {
  const h = await highs();
  const W = Core.prepare(P);
  assert(W.errors.length === 0, 'el ejemplo no tiene errores');
  const r = h.solve(Core.buildLP(W));
  assert(r.Status === 'Optimal', 'PLE encuentra solución');
  const s = Core.parseSol(W, r);
  assert(Core.verify(W, s), 'la solución PLE cumple todas las pistas');
  const v = s[P.victim], m = s.findIndex((c, p) => p !== P.victim && c.r === v.r);
  assert(P.people[m].name === 'Diego', 'el asesino es Diego');
  assert(h.solve(Core.buildLP(W, [s])).Status === 'Infeasible', 'PLE: la solución es única');
  const cp = Core.solveCP(W, 2);
  assert(cp.sols.length === 1 && cp.complete, 'CP: una única solución');

  const T = (clue, expect) => {
    const Q = { ...P, clues: [...P.clues, clue] }, X = Core.prepare(Q);
    const st = h.solve(Core.buildLP(X)).Status, c = Core.solveCP(X, 1).sols.length;
    assert(st === expect && (c > 0) === (expect === 'Optimal'), `${Core.describe(clue)} → ${expect}`);
  };
  T({ t: 'rowDiff', p: 'Bruno', q: 'Carla', d: -1 }, 'Optimal');
  T({ t: 'aloneWith', p: 'Diego', q: 'Víctor' }, 'Optimal');
  T({ t: 'alone', p: 'Diego' }, 'Infeasible');
  T({ t: 'adjacent', p: 'Diego', q: 'Víctor' }, 'Infeasible');
  T({ t: 'roomCount', room: 'Jardín', count: 1 }, 'Optimal');
  T({ t: 'col', p: 'Ana', k: 2 }, 'Infeasible');
  T({ t: 'rowLess', p: 'Ana', q: 'Elena', neg: true }, 'Infeasible');
})();
