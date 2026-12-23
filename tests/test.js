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
  T({ t: 'rowWith', p: 'Elena', obj: 'Plant' }, 'Optimal');                      // the plant is in row 5
  T({ t: 'rowWith', p: 'Anna', obj: 'Plant' }, 'Infeasible');
  T({ t: 'colWith', p: 'Clara', obj: 'Table' }, 'Optimal');                      // tables in column 4
  T({ t: 'colWith', p: 'Bruno', obj: 'Table' }, 'Infeasible');
  T({ t: 'corner', p: 'Clara' }, 'Optimal');                                     // a corner of the bathroom
  T({ t: 'corner', p: 'Clara', of: 'house' }, 'Infeasible');
  T({ t: 'edge', p: 'Elena', of: 'house' }, 'Optimal');
  T({ t: 'edge', p: 'Bruno', of: 'house' }, 'Infeasible');
  T({ t: 'edge', p: 'Bruno' }, 'Infeasible');                                    // Bruno has kitchen squares on all four sides
  T({ t: 'edge', p: 'Bruno', neg: true }, 'Optimal');
  // counts about nobody in particular: the case has a unique solution, so only the true count is feasible
  const sol = Core.solveCP(W, 1).sols[0];
  for (const [o, ot] of P.objectTypes.entries()) for (const rel of ['on', 'beside']) {
    const probe = Core.prepare({ ...P, clues: [{ t: 'objCount', obj: ot.name, count: 0, ...(rel === 'beside' ? { rel } : {}) }] }).clues[0];
    const k = sol.filter(c => probe.T.some(d => d.i === c.i && d.j === c.j)).length;
    T({ t: 'objCount', obj: ot.name, count: k, ...(rel === 'beside' ? { rel } : {}) }, 'Optimal');
    T({ t: 'objCount', obj: ot.name, count: k + 1, ...(rel === 'beside' ? { rel } : {}) }, 'Infeasible');
  }
  // “the only suspect beside X”: the victim does not count
  for (const ot of P.objectTypes) for (const t of ['on', 'beside']) {
    const S = Core.prepare({ ...P, clues: [{ t, p: 'Anna', obj: ot.name }] }).clues[0].S, inS = sol.map(c => S.some(d => d.i === c.i && d.j === c.j));
    const who = inS.map((x, p) => x ? p : -1).filter(p => p >= 0 && p !== P.victim);
    if (who.length !== 1 || !inS[P.victim]) continue;
    const name = P.people[who[0]].name;
    T({ t, p: name, obj: ot.name, only: true }, 'Infeasible');
    T({ t, p: name, obj: ot.name, only: true, suspects: true }, 'Optimal');
  }
  // hidden roles: “exactly one outlaw among the suspects”
  {
    const H = { t: 'hidden', role: 'Outlaw' }, sus = P.people.map((x, k) => k).filter(k => k !== P.victim);
    const roomOf = k => sol[k].r, mates = k => sus.filter(q => q !== k && roomOf(q) === roomOf(k));
    const TR = (cs, want, label) => {
      const W2 = Core.prepare({ ...P, clues: [...P.clues, H, ...cs] });
      const lp = h.solve(Core.buildLP(W2)).Status, cp = Core.solveCP(W2, 1).sols.length ? 'Optimal' : 'Infeasible';
      assert(lp === want && cp === want, `roles: ${label} → ${want} (LP ${lp}, CP ${cp})`);
    };
    TR([{ t: 'roleIs', p: 'Anna', role: 'Outlaw' }], 'Optimal', 'Anna is the outlaw');
    TR([{ t: 'roleIs', p: 'Victor', role: 'Outlaw' }], 'Infeasible', 'the victim is never the outlaw');
    TR(sus.map(k => ({ t: 'roleIs', p: P.people[k].name, role: 'Outlaw', neg: true })), 'Infeasible', 'nobody is the outlaw');
    for (const k of sus) TR([{ t: 'roleWith', p: P.people[k].name, role: 'Outlaw' }], mates(k).length ? 'Optimal' : 'Infeasible', `${P.people[k].name} was with the outlaw`);
    for (const ot of P.objectTypes) {
      const S = Core.prepare({ ...P, clues: [{ t: 'beside', p: 'Anna', obj: ot.name }] }).clues[0].S;
      const any = sus.some(k => S.some(d => d.i === sol[k].i && d.j === sol[k].j));
      TR([{ t: 'beside', role: 'Outlaw', obj: ot.name }], any ? 'Optimal' : 'Infeasible', `the outlaw was beside a ${ot.name}`);
    }
    const W3 = Core.prepare({ ...P, clues: [...P.clues, H, { t: 'roleIs', p: 'Clara', role: 'Outlaw' }] });
    assert(JSON.stringify(Core.roleCandidates(W3, Core.solveCP(W3, 1).sols[0], 0)) === JSON.stringify([2]), 'roles: the solution names the outlaw');
    assert(Core.prepare({ ...P, clues: [{ t: 'roleIs', p: 'Anna', role: 'Outlaw' }] }).errors.length === 1, 'roles: an undeclared role is reported');
  }
  // two object types with the same name: a clue about that name means either of them
  {
    const dup = JSON.parse(JSON.stringify(P)); dup.objectTypes.unshift({ ...dup.objectTypes.find(o => o.name === 'Plant'), icon: 'box' });
    dup.cellObj = dup.cellObj.map(r => r.map(o => o == null ? o : o + 1));
    const Wd = Core.prepare({ ...dup, clues: [{ t: 'beside', p: 'Anna', obj: 'Plant' }] });
    assert(Wd.clues[0].Os.length === 2 && Wd.clues[0].S.length > 0, 'core: a duplicated object name covers every object with that name');
  }
  // someone unnamed: only true relations are feasible (the case has a unique solution)
  {
    const SO = (c, want) => { const W2 = Core.prepare({ ...P, clues: [...P.clues, c] }); const lp = h.solve(Core.buildLP(W2)).Status, cp = Core.solveCP(W2, 1).sols.length ? 'Optimal' : 'Infeasible'; assert(lp === want && cp === want, `someone: ${Core.describe(c)} → ${want} (LP ${lp}, CP ${cp})`); };
    const A = sol[0], others = sol.filter((c, k) => k !== 0);
    const T = others[0], d = A.j - T.j;
    const probe = Core.prepare({ ...P, clues: [{ t: 'room', p: 'Anna', room: P.rooms[T.r].name }] }).clues[0];
    SO({ t: 'someone', p: 'Anna', rels: [{ t: 'colDiff', d }], who: { t: 'room', room: P.rooms[T.r].name } }, 'Optimal');
    const bad = [-6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6].find(x => !others.some(c => c.r === T.r && A.j - c.j === x));
    SO({ t: 'someone', p: 'Anna', rels: [{ t: 'colDiff', d: bad }], who: { t: 'room', room: P.rooms[T.r].name } }, 'Infeasible');
    SO({ t: 'someone', p: 'Anna', neg: true, rels: [{ t: 'colDiff', d }], who: { t: 'room', room: P.rooms[T.r].name } }, 'Infeasible');
    const mates = others.some(c => c.r === A.r);
    SO({ t: 'someone', p: 'Anna', rels: [{ t: 'sameRoom' }], who: { t: 'room', room: P.rooms[A.r].name } }, mates ? 'Optimal' : 'Infeasible');
  }
  const emptyRoom = P.rooms.findIndex((r, i) => W.cells.some(d => d.r === i && W.occ(d)) && !sol.some(c => c.r === i));
  T({ t: 'noEmpty' }, emptyRoom < 0 ? 'Optimal' : 'Infeasible');
  for (const [i, r] of P.rooms.entries()) T({ t: 'roomCount', room: r.name, count: 0, neg: true }, sol.some(c => c.r === i) ? 'Optimal' : 'Infeasible');
  assert(Core.prepare({ ...P, clues: [{ t: 'roomCount', room: ['Kitchen', 'Garden'], count: 0, neg: true }] }).errors.length === 1, 'core: a room count over a list of rooms is reported, not misread');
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
    ['Anna was right next to Bruno.', { t: 'adjacent', p: 'Anna', q: 'Bruno' }],
    ['East of Anna was Bruno.', { t: 'colLess', p: 'Anna', q: 'Bruno' }],
    ['Al norte de Anna estaba Bruno.', { t: 'rowLess', p: 'Bruno', q: 'Anna' }],
    ['Había exactamente una persona en la cama.', { t: 'objCount', obj: 'Bed', count: 1 }],
    ['Exactly two people were sitting on a chair.', { t: 'objCount', obj: 'Chair', count: 2 }],
    ['Nadie estaba junto a una planta.', { t: 'objCount', obj: 'Plant', count: 0, rel: 'beside' }],
    ['No había ninguna habitación vacía.', { t: 'noEmpty' }],
    ['Every room had at least one person.', { t: 'noEmpty' }],
    ['No había ninguna zona vacía.', { t: 'noEmpty' }],
    ['Diego era el único sospechoso sobre una cama.', { t: 'on', p: 'Diego', obj: 'Bed', only: true, suspects: true }],
    ['The kitchen was not empty.', { t: 'roomCount', room: 'Kitchen', count: 0, neg: true }]
  ];
  const strip = ({ src, ...c }) => c;
  for (const [s, e] of T) { const r = CP.parse(s, P); assert(r.clues.length === 1 && JSON.stringify(strip(r.clues[0])) === JSON.stringify(e), `rules: “${s}”`); }
  assert(CP.parse('The gardener saw Anna and Bruno whispering by the window.', P).clues.length === 0, 'rules: leave unclear sentences for the AI');
  assert(JSON.stringify(CP.parse('Anna no era el asesino.\nBruno was the murderer.', P).clues.map(strip)) === JSON.stringify([{ t: 'sameRoom', p: 'Anna', q: 'Victor', neg: true }, { t: 'sameRoom', p: 'Bruno', q: 'Victor' }]), 'rules: “P is (not) the murderer” means P is (not) in the victim’s room');
  assert(CP.parse('Anna estaba con el asesino.', P).unparsed.length === 1, 'rules: other sentences about the murderer stay unparsed');
  {
    const r = CP.parse('Hay exactamente un forajido escondido entre los sospechosos. El forajido puede ser o no el asesino.\nEl forajido estaba junto a una mesa.\nDiego no es el forajido. Estaba junto a una silla.\nAnna estaba sentada en una silla. Estaba con el forajido.\nElena estaba al sur de Anna, en una zona diferente.\nVictor, la víctima. No es el forajido.', P);
    assert(JSON.stringify(r.clues.map(strip)) === JSON.stringify([{ t: 'hidden', role: 'forajido' }, { t: 'beside', obj: 'Table', role: 'forajido' }, { t: 'roleIs', p: 'Diego', role: 'forajido', neg: true }, { t: 'beside', p: 'Diego', obj: 'Chair' }, { t: 'on', p: 'Anna', obj: 'Chair' }, { t: 'roleWith', p: 'Anna', role: 'forajido' }, { t: 'rowLess', p: 'Anna', q: 'Elena' }, { t: 'sameRoom', p: 'Elena', q: 'Anna', neg: true }]) && !r.unparsed.length, 'rules: a hidden role (forajido) and the clues about it: ' + JSON.stringify(r.clues.map(strip)) + JSON.stringify(r.unparsed));
  }
  assert(JSON.stringify(CP.parse('Elena estaba al sur de Anna,\nElena estaba en una zona diferente.', P).clues.map(strip)) === JSON.stringify([{ t: 'rowLess', p: 'Anna', q: 'Elena' }, { t: 'sameRoom', p: 'Elena', q: 'Anna', neg: true }]), 'rules: “in a different zone” on its own line refers to the other person of the sentence before');
  {
    const r = CP.parse('Anna estaba 2 columnas al oeste de alguien que está junto a una planta.\nBruno estaba 3 filas al sur de alguien sentado en una silla.\nEn la sala de Clara hay alguien junto a una mesa al este.\nDiego was in the kitchen with another person who was sitting on a chair.\nElena no estaba con Anna.', P);
    assert(JSON.stringify(r.clues.map(strip)) === JSON.stringify([
      { t: 'someone', p: 'Anna', rels: [{ t: 'colDiff', d: -2 }], who: { t: 'beside', obj: 'Plant' } },
      { t: 'someone', p: 'Bruno', rels: [{ t: 'rowDiff', d: 3 }], who: { t: 'on', obj: 'Chair' } },
      { t: 'someone', p: 'Clara', rels: [{ t: 'west' }, { t: 'sameRoom' }], who: { t: 'beside', obj: 'Table' } },
      { t: 'room', p: 'Diego', room: 'Kitchen' }, { t: 'someone', p: 'Diego', rels: [{ t: 'sameRoom' }], who: { t: 'on', obj: 'Chair' } },
      { t: 'sameRoom', p: 'Elena', q: 'Anna', neg: true }]) && !r.unparsed.length, 'rules: “… of someone who …” gives the property to the other person: ' + JSON.stringify(r.clues.map(strip)) + JSON.stringify(r.unparsed));
  }
  assert(CP.parse('La víctima no es uno de los sospechosos.', P).known.length === 1, 'rules: “the victim is not a suspect” restates the rules');
  const k1 = CP.parse('Victor, the victim. He was alone with the murderer.', P);
  assert(k1.clues.length === 0 && k1.unparsed.length === 0 && k1.known.length === 2, 'rules: sentences that restate the murder rule are recognised, not errors');
  assert(JSON.stringify(CP.parse('La víctima estaba en el bedroom.', P).clues.map(strip)) === JSON.stringify([{ t: 'room', p: 'Victor', room: 'Bedroom' }]), 'rules: “the victim” names the victim');
  assert(CP.parse('Anna estaba solo con el asesino.', P).unparsed.length === 1, 'rules: other sentences about the murderer are left unparsed, never guessed');
  assert(JSON.stringify(CP.parse('Anna was in the kitchen. She was on a chair.', P).clues.map(strip)) === JSON.stringify([{ t: 'room', p: 'Anna', room: 'Kitchen' }, { t: 'on', p: 'Anna', obj: 'Chair' }]), 'rules: a sentence with no one named continues the previous one on the line');
  assert(JSON.stringify(CP.parse('Diego was east of Anna. He was not on a chair.', P).clues.map(strip)) === JSON.stringify([{ t: 'colLess', p: 'Anna', q: 'Diego' }, { t: 'on', p: 'Diego', obj: 'Chair', neg: true }]), 'rules: after a sentence naming two people, the next one continues with the person it started with');
  assert(JSON.stringify(CP.parse('Diego was east of Anna.\nHe was not on a chair.\nNobody was on a bed.', P).clues.map(strip)) === JSON.stringify([{ t: 'colLess', p: 'Anna', q: 'Diego' }, { t: 'on', p: 'Diego', obj: 'Chair', neg: true }, { t: 'objCount', obj: 'Bed', count: 0 }]), 'rules: a line that opens with a verb or pronoun continues the line above; “nobody…” does not');
  assert(CP.parse('East of Anna was Diego. He was not on a chair.', P).unparsed.length === 1, 'rules: …and is left unparsed when the subject is not clear');
  const all = CP.parse(P.clues.map(c => c.src).join('\n'), P);
  assert(all.unparsed.length === 0 && Core.solveCP(Core.prepare({ ...P, clues: all.clues }), 2).sols.length === 1, 'rules: the example case parses into a unique solution');
}

// Symbolic LaTeX model: every clue type produces its formula, with balanced braces
{
  const Latex = require('../latex.js');
  const all = [...P.clues, { t: 'adjacent', p: 'Bruno', q: 'Clara', neg: true }, { t: 'sameRoom', p: 'Anna', q: 'Bruno', neg: true }, { t: 'alone', p: 'Elena' },
    { t: 'aloneWith', p: 'Diego', q: 'Victor' }, { t: 'roomCount', room: 'Kitchen', count: 1 }, { t: 'rowLess', p: 'Anna', q: 'Elena' }, { t: 'colDiff', p: 'Clara', q: 'Anna', d: 1 },
    { t: 'company', p: 'Diego', count: 1, suspects: false }, { t: 'on', p: 'Anna', obj: ['Rug', 'Chair'] }, { t: 'row', p: 'Anna', k: 1, only: true }, { t: 'room', p: 'Clara', room: ['Kitchen', 'Bathroom'], neg: true },
    { t: 'rowWith', p: 'Elena', obj: 'Plant' }, { t: 'colWith', p: 'Clara', obj: ['Table', 'Bed'] }, { t: 'corner', p: 'Clara' }, { t: 'corner', p: 'Anna', of: 'house' }, { t: 'edge', p: 'Bruno' }, { t: 'edge', p: 'Elena', of: 'house', neg: true },
    { t: 'objCount', obj: 'Chair', count: 1 }, { t: 'objCount', obj: ['Plant', 'Table'], count: 2, rel: 'beside' }, { t: 'noEmpty' }, { t: 'roomCount', room: 'Garden', count: 0, neg: true }, { t: 'beside', p: 'Bruno', obj: 'Table', only: true, suspects: true },
    { t: 'hidden', role: 'Outlaw' }, { t: 'beside', role: 'Outlaw', obj: 'Table' }, { t: 'roleIs', p: 'Diego', role: 'Outlaw', neg: true }, { t: 'roleWith', p: 'Anna', role: 'Outlaw' },
    { t: 'someone', p: 'Anna', rels: [{ t: 'colDiff', d: -2 }, { t: 'sameRoom' }], who: { t: 'beside', obj: 'Plant' } }, { t: 'someone', p: 'Bruno', neg: true, rels: [{ t: 'north' }], who: { t: 'on', obj: 'Chair' } }];
  const m = Latex.build(Core.prepare({ ...P, clues: all }), { describe: Core.describe });
  const clues = m.sections.find(s => s.title === 'Clues').items;
  assert(clues.length === all.length && clues.every(it => it.math), 'latex: every clue type gets a formula');
  const strip = m.tex.replace(/\\[{}]/g, '');
  assert((strip.match(/{/g) || []).length === (strip.match(/}/g) || []).length && /\\begin{document}[\s\S]*\\end{document}/.test(m.tex), 'latex: the .tex document is well formed');
}

// Clue analysis: needed / redundant clues and a minimal set of clashing clues
(async () => {
  const A = require('../analysis.js'), h = await highs();
  const solve = async (clues, cuts = []) => {
    const W = Core.prepare({ ...P, clues }), r = h.solve(Core.buildLP(W, cuts));
    return r.Status === 'Optimal' ? { ok: true, sol: Core.parseSol(W, r) } : { ok: false };
  };
  const W = Core.prepare(P), first = Core.parseSol(W, h.solve(Core.buildLP(W)));
  const nec = await A.necessity(P.clues, first, solve);
  for (const x of nec) {
    // check the verdict directly: without the clue, the constraint search finds 1 solution (redundant) or more (needed)
    const n = Core.solveCP(Core.prepare({ ...P, clues: P.clues.filter((_, i) => i !== x.k) }), 2).sols.length;
    assert(x.needed === (n > 1), `analysis: clue ${x.k + 1} is ${x.needed ? 'needed' : 'redundant'} (${n} solution(s) without it)`);
  }
  const bad = [...P.clues, { t: 'col', p: 'Anna', k: 2 }, { t: 'row', p: 'Elena', k: 1 }];
  const c = await A.conflict(bad, solve);
  const core = c.core.map(i => bad[i]);
  assert(!c.rulesAlone && !(await solve(core)).ok, 'analysis: the clashing clues found are infeasible together');
  let minimal = true; for (let i = 0; i < core.length; i++) if (!(await solve(core.filter((_, j) => j !== i))).ok) minimal = false;
  assert(minimal && core.length >= 2, `analysis: the set is minimal (${core.length} clues): dropping any one makes it solvable`);
  const blocked = { ...P, cellObj: P.cellObj.map((r, i) => r.map((x, j) => i === 0 ? 3 : x)) }; // a whole row of tables
  const c2 = await A.conflict(P.clues, async cl => { const W2 = Core.prepare({ ...blocked, clues: cl }); return { ok: h.solve(Core.buildLP(W2)).Status === 'Optimal' }; });
  assert(c2.rulesAlone, 'analysis: an impossible board is reported as such, not blamed on the clues');
})();
