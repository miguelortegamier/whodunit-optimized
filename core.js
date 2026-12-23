// ===== Core: validation, MILP model (LP format), CP search and clue descriptions =====
const Core = (() => {
  const norm = s => String(s ?? '').trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

  // Resuelve nombres -> índices y devuelve estructura de trabajo
  function prepare(P) {
    const n = P.n, N = P.people.length, errors = [], errs = [];
    // errors: English text (tests, Node); errs: {m, v} so the page can translate them with t(m, v)
    const err = (m, v = {}) => { errs.push({ m, v }); errors.push(m.replace(/\{(\w+)\}/g, (x, k) => v[k] ?? x)); };
    if (N !== n) err('There are {N} people but the grid is {n}×{n}: they must match (one per row and column).', { N, n });
    if (P.victim == null || P.victim < 0 || P.victim >= N) err('Mark who the victim is.');
    const pIdx = name => { const i = P.people.findIndex(p => norm(p.name) === norm(name)); if (i < 0) err('Unknown person: “{name}”', { name }); return i; };
    const rIdx = name => { const i = P.rooms.findIndex(r => norm(r.name) === norm(name)); if (i < 0) err('Unknown room: “{name}”', { name }); return i; };
    const oIdx = name => { const i = P.objectTypes.findIndex(o => norm(o.name) === norm(name)); if (i < 0) err('Unknown object: “{name}”', { name }); return i; };
    const cells = [];
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) cells.push({ i, j, r: P.cellRoom[i][j], o: P.cellObj[i][j] });
    const at = (i, j) => cells[i * n + j];
    const occ = c => c.o == null || c.o < 0 || P.objectTypes[c.o]?.occ;
    const nb = c => [[-1, 0], [1, 0], [0, -1], [0, 1]].map(([a, b]) => [c.i + a, c.j + b])
      .filter(([a, b]) => a >= 0 && b >= 0 && a < n && b < n).map(([a, b]) => at(a, b)).filter(d => d.r === c.r);
    // hidden roles (“exactly one outlaw is hiding among the suspects”), declared by a clue {t: 'hidden', role}
    const roles = [];
    for (const c of P.clues || []) if (c.t === 'hidden' && c.role && !roles.some(r => norm(r) === norm(c.role))) roles.push(c.role);
    const clues = (P.clues || []).map((c, k) => {
      const o = { ...c, id: k };
      if ('role' in c) { o.Ro = roles.findIndex(r => norm(r) === norm(c.role)); if (o.Ro < 0) err('Clue {i}: the role “{role}” is not declared (add a clue {"t": "hidden", "role": "{role}"})', { i: k + 1, role: c.role }); }
      if ('role' in c && SET.includes(c.t) && 'p' in c) err('Clue {i}: give either a person or a role, not both', { i: k + 1 });
      if ('p' in c) o.P = pIdx(c.p);
      if ('q' in c) o.Q = pIdx(c.q);
      // room / obj may be a list: “in the kitchen or the garden” → any of them
      if ('room' in c) { o.Rs = [].concat(c.room).map(rIdx); o.R = o.Rs[0]; }
      // a name shared by several object types (two “Coffee machine” icons) means any of them
      if ('obj' in c) { o.Os = [...new Set([].concat(c.obj).flatMap(name => { const i = oIdx(name); return i < 0 ? [i] : P.objectTypes.map((t, j) => j).filter(j => norm(P.objectTypes[j].name) === norm(name)); }))]; o.O = o.Os[0]; }
      if (c.t === 'roomCount' && o.Rs.length > 1) err('Clue {i}: a room count names one room (for “no room was empty” use noEmpty)', { i: k + 1 });
      if (c.t === 'roomCount' && c.neg && c.count !== 0) err('Clue {i}: “neg” on a room count only works with count 0 (“the room was not empty”)', { i: k + 1 });
      if (c.t === 'objCount' && !(c.count >= 0 && Number.isInteger(c.count))) err('Clue {i}: the count must be a whole number', { i: k + 1 });
      if ((c.t === 'row' || c.t === 'col') && !(c.k >= 1 && c.k <= n)) err(c.t === 'row' ? 'Clue {i}: row {k} out of range' : 'Clue {i}: column {k} out of range', { i: k + 1, k: c.k });
      return o;
    });
    // conjunto de celdas para pistas unarias
    // a wall on that side: the edge of the board or another room
    const wall = (d, a, b) => { const i = d.i + a, j = d.j + b; return i < 0 || j < 0 || i >= n || j >= n || at(i, j).r !== d.r; };
    for (const c of clues) {
      if (c.t === 'room') c.S = cells.filter(d => c.Rs.includes(d.r));
      if (c.t === 'row') c.S = cells.filter(d => d.i === c.k - 1);
      if (c.t === 'col') c.S = cells.filter(d => d.j === c.k - 1);
      if (c.t === 'on') c.S = cells.filter(d => c.Os.includes(d.o));
      if (c.t === 'beside') c.S = cells.filter(d => nb(d).some(e => c.Os.includes(e.o)));
      // same row / column as an object (anywhere in that line, any room)
      if (c.t === 'rowWith') c.S = cells.filter(d => cells.some(e => e.i === d.i && c.Os.includes(e.o)));
      if (c.t === 'colWith') c.S = cells.filter(d => cells.some(e => e.j === d.j && c.Os.includes(e.o)));
      // corners and walls: of the person's room by default, of the whole board with of: 'house'
      if (c.t === 'corner') c.S = cells.filter(d => c.of === 'house' ? (d.i === 0 || d.i === n - 1) && (d.j === 0 || d.j === n - 1) : (wall(d, -1, 0) || wall(d, 1, 0)) && (wall(d, 0, -1) || wall(d, 0, 1)));
      // how many people stood on (or next to) an object: the squares are kept in T, as nobody in particular is meant
      if (c.t === 'objCount') c.T = cells.filter(d => c.rel === 'beside' ? nb(d).some(e => c.Os.includes(e.o)) : c.Os.includes(d.o));
      if (c.t === 'edge') c.S = cells.filter(d => c.of === 'house' ? d.i === 0 || d.i === n - 1 || d.j === 0 || d.j === n - 1 : wall(d, -1, 0) || wall(d, 1, 0) || wall(d, 0, -1) || wall(d, 0, 1));
      // “p was 8 columns west of someone who was beside a shelf”: the squares that someone could stand on (Q),
      // and, for each square of p, the squares of Q in the stated relation to it (T)
      if (c.t === 'someone') {
        const w = c.who || {};
        if (!SET.includes(w.t)) { err('Clue {i}: “who” must be a clue about one person (room, row, col, on, beside, rowWith, colWith, corner or edge)', { i: c.id + 1 }); continue; }
        const sub = prepare({ ...P, clues: [{ ...w, p: P.people[0]?.name, neg: undefined, only: undefined }] });
        for (const e of sub.errs) err('Clue {i}: ' + e.m, { ...e.v, i: c.id + 1 });
        const S = new Set((sub.clues[0].S || []).map(d => d.i * n + d.j));
        const rels = [].concat(c.rels || []);
        if (!rels.length || rels.some(r => !REL[r.t])) { err('Clue {i}: unknown relation in “rels”', { i: c.id + 1 }); continue; }
        c.Wh = cells.filter(d => occ(d) && S.has(d.i * n + d.j) !== !!w.neg);
        c.Tof = d => c.Wh.filter(e => e !== d && rels.every(r => REL[r.t](d, e, r)));
      }
    }
    return { P, n, N, V: P.victim, cells, at, occ, nb, clues, errors, errs, R: P.rooms.length, roles };
  }

  const SET = ['room', 'row', 'col', 'on', 'beside', 'rowWith', 'colWith', 'corner', 'edge'];
  // how p's square d stands to the other person's square e (clue type someone)
  const REL = {
    sameRoom: (d, e) => d.r === e.r, otherRoom: (d, e) => d.r !== e.r,
    north: (d, e) => d.i < e.i, south: (d, e) => d.i > e.i, west: (d, e) => d.j < e.j, east: (d, e) => d.j > e.j,
    rowDiff: (d, e, r) => d.i - e.i === r.d, colDiff: (d, e, r) => d.j - e.j === r.d,
    adjacent: (d, e) => d.r === e.r && Math.abs(d.i - e.i) + Math.abs(d.j - e.j) === 1
  };
  const isRole = c => c.Ro != null && c.Ro >= 0 && (c.t === 'roleIs' || c.t === 'roleWith' || (SET.includes(c.t) && c.P == null));
  // ---------- Modelo PLE ----------
  function buildLP(W, cuts = []) {
    const { n, N, V, cells, occ, nb, clues, R } = W;
    const X = (p, c) => `x_${p}_${c.i + 1}_${c.j + 1}`;
    const free = cells.filter(occ);
    const inRoom = (p, r) => free.filter(c => c.r === r).map(c => X(p, c));
    const sum = (arr, coef = 1) => arr.length ? arr.map(v => (coef === 1 ? '+ ' : coef === -1 ? '- ' : (coef > 0 ? '+ ' : '- ') + Math.abs(coef) + ' ') + v).join(' ').replace(/^\+ /, '') : '0 ' + X(0, free[0]);
    const L = [], cmt = [];
    const add = (name, expr, rhs) => L.push(` ${name}: ${expr} ${rhs}`);
    const lin = terms => terms.filter(t => t[0] !== 0).map(([a, v], idx) => `${a < 0 ? '-' : idx ? '+' : ''} ${Math.abs(a) === 1 ? '' : Math.abs(a) + ' '}${v}`).join(' ').trim();
    // 1. cada persona en exactamente una celda ocupable
    for (let p = 0; p < N; p++) add(`una_celda_${p}`, sum(free.map(c => X(p, c))), '= 1');
    // 2. una persona por fila y por columna
    for (let i = 0; i < n; i++) add(`fila_${i + 1}`, sum(free.filter(c => c.i === i).flatMap(c => [...Array(N).keys()].map(p => X(p, c)))), '= 1');
    for (let j = 0; j < n; j++) add(`col_${j + 1}`, sum(free.filter(c => c.j === j).flatMap(c => [...Array(N).keys()].map(p => X(p, c)))), '= 1');
    // 3. regla del asesinato: en la habitación de la víctima hay exactamente otra persona
    for (let r = 0; r < R; r++) {
      const others = [...Array(N).keys()].filter(p => p !== V).flatMap(p => inRoom(p, r));
      const v = inRoom(V, r); if (!v.length) continue;
      const big = N;
      add(`victima_max_${r}`, lin([...others.map(x => [1, x]), ...v.map(x => [big, x])]), `<= ${big + 1}`);
      add(`victima_min_${r}`, lin([...others.map(x => [1, x]), ...v.map(x => [-1, x])]), '>= 0');
    }
    // 4. pistas
    const rowT = (p, s = 1) => free.filter(c => c.i > 0).map(c => [s * (c.i + 1), X(p, c)]);
    const rowFull = (p, s = 1) => free.map(c => [s * (c.i + 1), X(p, c)]);
    const colFull = (p, s = 1) => free.map(c => [s * (c.j + 1), X(p, c)]);
    // hidden roles: z_k_p = 1 if suspect p (not the victim) holds role k; exactly one of them does
    const sus = [...Array(N).keys()].filter(p => p !== V), Z = (k, p) => `z_${k}_${p}`;
    const yR = (p, r, a = 1) => inRoom(p, r).map(x => [a, x]);
    W.roles.forEach((r, k) => add(`papel_${k}`, sum(sus.map(p => Z(k, p))), '= 1'));
    for (const c of clues) {
      const tag = `pista_${c.id + 1}`;
      if (c.t === 'hidden') continue;
      if (c.t === 'someone' && c.Tof) {
        // x_p,d ≤ Σ_{q≠p} Σ_{e∈T(d)} x_q,e for every square d of p; neg: nobody stands on T(d) while p is on d
        for (const d of free) {
          const T = c.Tof(d), others = [...Array(N).keys()].filter(q => q !== c.P);
          if (c.neg) { for (const q of others) for (const e of T) add(`${tag}_${d.i + 1}_${d.j + 1}_${q}_${e.i + 1}_${e.j + 1}`, lin([[1, X(c.P, d)], [1, X(q, e)]]), '<= 1'); }
          else add(`${tag}_${d.i + 1}_${d.j + 1}`, lin([[1, X(c.P, d)], ...others.flatMap(q => T.map(e => [-1, X(q, e)]))]), '<= 0');
        }
        continue;
      }
      if (isRole(c)) {
        const k = c.Ro;
        if (c.t === 'roleIs') {
          if (c.P === V) { if (!c.neg) add(tag, '0 ' + X(0, free[0]), '= 1'); }
          else add(tag, Z(k, c.P), c.neg ? '= 0' : '= 1');
        } else if (c.t === 'roleWith') {
          // with: whoever holds the role is someone else, in p's room; neg: whoever holds it (if not p) is in another room
          if (!c.neg && c.P !== V) add(`${tag}_otro`, Z(k, c.P), '= 0');
          for (const q of sus) if (q !== c.P) for (let r = 0; r < R; r++) {
            if (!inRoom(q, r).length) continue;
            if (c.neg) add(`${tag}_${q}_${r}`, lin([[1, Z(k, q)], ...yR(q, r), ...yR(c.P, r)]), '<= 2');
            else add(`${tag}_${q}_${r}`, lin([[1, Z(k, q)], ...yR(q, r), ...yR(c.P, r, -1)]), '<= 1');
          }
        } else {
          // a set clue about the role: if p holds it, p is (not) in S
          for (const q of sus) {
            const vs = c.S.filter(occ).map(d => X(q, d));
            if (c.neg) add(`${tag}_${q}`, lin([[1, Z(k, q)], ...vs.map(x => [1, x])]), '<= 1');
            else add(`${tag}_${q}`, lin([[1, Z(k, q)], ...vs.map(x => [-1, x])]), '<= 0');
          }
        }
        continue;
      }
      if (c.S) {
        const vs = c.S.filter(occ).map(d => X(c.P, d));
        if (!vs.length) { if (!c.neg) add(tag, '0 ' + X(c.P, free[0]), '= 1'); continue; }
        add(tag, sum(vs), c.neg ? '= 0' : '= 1');
        // only: true → nobody else is in that set of squares (“the only person sitting on a chair”)
        // with suspects: true the victim does not count (“the only suspect beside a shelf”)
        if (c.only && !c.neg) { const ws = [...Array(N).keys()].filter(q => q !== c.P && !(c.suspects && q === V)).flatMap(q => c.S.filter(occ).map(d => X(q, d))); if (ws.length) add(`${tag}_only`, sum(ws), '= 0'); }
      } else if (c.t === 'sameRoom') {
        for (let r = 0; r < R; r++) {
          const a = inRoom(c.P, r), b = inRoom(c.Q, r); if (!a.length && !b.length) continue;
          if (c.neg) add(`${tag}_${r}`, lin([...a.map(x => [1, x]), ...b.map(x => [1, x])]), '<= 1');
          else add(`${tag}_${r}`, lin([...a.map(x => [1, x]), ...b.map(x => [-1, x])]), '= 0');
        }
      } else if (c.t === 'alone' || c.t === 'aloneWith') {
        const ex = c.t === 'alone' ? [c.P] : [c.P, c.Q];
        if (c.t === 'aloneWith') for (let r = 0; r < R; r++) {
          const a = inRoom(c.P, r), b = inRoom(c.Q, r); if (!a.length && !b.length) continue;
          add(`${tag}_juntos_${r}`, lin([...a.map(x => [1, x]), ...b.map(x => [-1, x])]), '= 0');
        }
        for (let r = 0; r < R; r++) {
          const a = inRoom(c.P, r); if (!a.length) continue;
          const others = [...Array(N).keys()].filter(p => !ex.includes(p)).flatMap(p => inRoom(p, r));
          if (!others.length) continue;
          add(`${tag}_solo_${r}`, lin([...others.map(x => [1, x]), ...a.map(x => [N, x])]), `<= ${N}`);
        }
      } else if (c.t === 'rowDiff' || c.t === 'colDiff') {
        const f = c.t === 'rowDiff' ? rowFull : colFull;
        add(tag, lin([...f(c.P), ...f(c.Q, -1)]), `= ${c.d}`);
      } else if (c.t === 'rowLess' || c.t === 'colLess') {
        const f = c.t === 'rowLess' ? rowFull : colFull;
        const [a, b] = c.neg ? [c.Q, c.P] : [c.P, c.Q];
        add(tag, lin([...f(a), ...f(b, -1)]), '<= -1');
      } else if (c.t === 'adjacent') {
        for (const d of free) {
          const near = nb(d).filter(occ).map(e => X(c.Q, e));
          if (c.neg) near.forEach((y, h) => add(`${tag}_${d.i + 1}_${d.j + 1}_${h}`, `${X(c.P, d)} + ${y}`, '<= 1'));
          else add(`${tag}_${d.i + 1}_${d.j + 1}`, lin([[1, X(c.P, d)], ...near.map(y => [-1, y])]), '<= 0');
        }
      } else if (c.t === 'roomCount') {
        add(tag, sum([...Array(N).keys()].flatMap(p => inRoom(p, c.R))), c.neg ? '>= 1' : `= ${c.count}`);
      } else if (c.t === 'objCount') {
        const vs = [...Array(N).keys()].flatMap(p => c.T.filter(occ).map(d => X(p, d)));
        if (vs.length) add(tag, sum(vs), `= ${c.count}`); else if (c.count) add(tag, '0 ' + X(0, free[0]), '= 1');
      } else if (c.t === 'noEmpty') {
        // every room with somewhere to stand holds at least one person
        for (let r = 0; r < R; r++) { const vs = [...Array(N).keys()].flatMap(p => inRoom(p, r)); if (vs.length) add(`${tag}_${r}`, sum(vs), '>= 1'); }
      } else if (c.t === 'company') {
        // p's room holds exactly `count` other people; with suspects: true they are suspects, so the victim is elsewhere
        const k = c.count;
        for (let r = 0; r < R; r++) {
          const a = inRoom(c.P, r); if (!a.length) continue;
          const others = [...Array(N).keys()].filter(q => q !== c.P && !(c.suspects && q === V)).flatMap(q => inRoom(q, r));
          add(`${tag}_max_${r}`, lin([...others.map(x => [1, x]), ...a.map(x => [N, x])]), `<= ${k + N}`);
          if (k > 0) add(`${tag}_min_${r}`, lin([...others.map(x => [1, x]), ...a.map(x => [-k, x])]), '>= 0');
          if (c.suspects && c.P !== V) { const v = inRoom(V, r); if (v.length) add(`${tag}_novictim_${r}`, lin([...a.map(x => [1, x]), ...v.map(x => [1, x])]), '<= 1'); }
        }
      }
    }
    // 5. cortes de unicidad
    cuts.forEach((sol, h) => add(`corte_unicidad_${h + 1}`, sum(sol.map((c, p) => X(p, c))), `<= ${N - 1}`));
    const vars = [];
    for (let p = 0; p < N; p++) for (const c of free) vars.push(X(p, c));
    W.roles.forEach((r, k) => sus.forEach(p => vars.push(Z(k, p))));
    return `\\ Murder-mystery grid puzzle as a binary integer program (generated)\n\\ x_p_i_j = 1 if person p stands in row i, column j\nMinimize\n obj: 0 ${vars[0]}\nSubject To\n${L.join('\n')}\nBinary\n ${vars.join('\n ')}\nEnd\n`;
  }

  function parseSol(W, res) {
    const sol = Array(W.N);
    for (const [name, v] of Object.entries(res.Columns || {})) {
      if (v.Primal > 0.5 && name.startsWith('x_')) { const [, p, i, j] = name.split('_').map(Number); sol[p] = W.at(i - 1, j - 1); }
    }
    return sol;
  }

  // ---------- Evaluación de pistas (verificación y CP) ----------
  // does suspect p fit a clue about a hidden role?
  function fitsRole(W, c, pos, p) {
    if (p === W.V) return false;
    if (c.t === 'roleIs') return (p === c.P) !== !!c.neg;
    if (c.t === 'roleWith') return c.neg ? p === c.P || pos[p].r !== pos[c.P].r : p !== c.P && pos[p].r === pos[c.P].r;
    return c.S.includes(pos[p]) !== !!c.neg;
  }
  // the suspects who could hold role k, given everyone's position and all the clues about it
  function roleCandidates(W, pos, k) {
    const cs = W.clues.filter(c => isRole(c) && c.Ro === k);
    return [...Array(W.N).keys()].filter(p => p !== W.V && cs.every(c => fitsRole(W, c, pos, p)));
  }
  function check(W, c, pos) {
    if (isRole(c)) return [...Array(W.N).keys()].some(p => fitsRole(W, c, pos, p));
    if (c.t === 'hidden') return true;
    if (c.t === 'someone') { if (!c.Tof) return true; const T = c.Tof(pos[c.P]); return pos.some((x, q) => q !== c.P && x && T.includes(x)) !== !!c.neg; }
    const a = pos[c.P], b = pos[c.Q];
    const roomPeople = r => pos.filter((x, p) => x && x.r === r).length;
    let ok;
    switch (c.t) {
      case 'room': case 'row': case 'col': case 'on': case 'beside': case 'rowWith': case 'colWith': case 'corner': case 'edge':
        if (c.only && !c.neg) return c.S.includes(a) && pos.every((x, q) => q === c.P || (c.suspects && q === W.V) || !x || !c.S.includes(x));
        ok = c.S.includes(a); break;
      case 'sameRoom': ok = a.r === b.r; break;
      case 'alone': ok = roomPeople(a.r) === 1; return ok;
      case 'aloneWith': return a.r === b.r && roomPeople(a.r) === 2;
      case 'rowDiff': return a.i - b.i === c.d;
      case 'colDiff': return a.j - b.j === c.d;
      case 'rowLess': ok = a.i < b.i; break;
      case 'colLess': ok = a.j < b.j; break;
      case 'adjacent': ok = W.nb(a).includes(b); break;
      case 'roomCount': return c.neg ? roomPeople(c.R) > 0 : roomPeople(c.R) === c.count;
      case 'objCount': return pos.filter(x => x && c.T.includes(x)).length === c.count;
      case 'noEmpty': return [...Array(W.R).keys()].every(r => !W.cells.some(d => d.r === r && W.occ(d)) || roomPeople(r) > 0);
      case 'company': return pos.filter((x, q) => q !== c.P && x && x.r === a.r).length === c.count && !(c.suspects && c.P !== W.V && pos[W.V] && pos[W.V].r === a.r);
      default: return true;
    }
    return c.neg ? !ok : ok;
  }
  const needs = c => isRole(c) || c.t === 'someone' || c.t === 'roomCount' || c.t === 'objCount' || c.t === 'noEmpty' || c.t === 'company' || c.only || c.t === 'alone' || c.t === 'aloneWith' ? 'all' : ('Q' in c ? [c.P, c.Q] : [c.P]);
  function victimOk(W, pos) {
    const v = pos[W.V]; return pos.filter(x => x.r === v.r).length === 2;
  }
  function verify(W, pos) { return W.clues.every(c => check(W, c, pos)) && victimOk(W, pos) && W.roles.every((r, k) => roleCandidates(W, pos, k).length > 0); }

  // CP: búsqueda en profundidad con dominios por persona y comprobación hacia delante
  function solveCP(W, limit = 2, maxNodes = 3e6) {
    const { N, cells, occ, clues } = W;
    const dom = [...Array(N).keys()].map(p => cells.filter(occ).filter(c => clues.every(k => !k.S || k.P !== p || (k.neg ? !k.S.includes(c) : k.S.includes(c)))));
    const order = [...Array(N).keys()].sort((a, b) => dom[a].length - dom[b].length);
    const pos = Array(N), rowU = Array(W.n).fill(false), colU = Array(W.n).fill(false), sols = [];
    let nodes = 0;
    const partial = clues.filter(c => needs(c) !== 'all');
    const rec = d => {
      if (sols.length >= limit || ++nodes > maxNodes) return;
      if (d === N) { if (verify(W, pos)) sols.push(pos.slice()); return; }
      const p = order[d];
      for (const c of dom[p]) {
        if (rowU[c.i] || colU[c.j]) continue;
        pos[p] = c; rowU[c.i] = colU[c.j] = true;
        if (partial.every(k => needs(k).some(x => pos[x] == null) || check(W, k, pos))) rec(d + 1);
        rowU[c.i] = colU[c.j] = false; pos[p] = undefined;
      }
    };
    rec(0);
    return { sols, nodes, complete: nodes <= maxNodes };
  }

  // ---------- Texto legible de una pista ----------
  function describe(c, lang = 'en') {
    // a set clue about a hidden role reads with the role as its subject (“The outlaw was beside a table”)
    if (c.role && !('p' in c) && SET.includes(c.t)) return describe({ ...c, p: (lang === 'es' ? 'El ' : 'The ') + String(c.role).toLowerCase() }, lang);
    if (lang === 'es') return describeEs(c);
    const no = c.neg ? 'not ' : '', lc = x => String(x ?? '').toLowerCase();
    // lists: “in the kitchen or the garden”, “in neither the kitchen nor the garden”
    const many = x => [].concat(x).length > 1;
    const listEn = (x, art) => [].concat(x).map(y => art + lc(y)).join(c.neg ? ' nor ' : ' or ');
    const onlyEn = c.only && !c.neg ? (c.suspects ? ' (no other suspect was)' : ' (nobody else was)') : '';
    const n = (k, w) => `${k} ${w}${Math.abs(k) === 1 ? '' : 's'}`;
    switch (c.t) {
      case 'room': return many(c.room) ? `${c.p} was in ${c.neg ? 'neither ' : ''}${listEn(c.room, 'the ')}` : `${c.p} was ${no}in the ${lc(c.room)}${onlyEn}`;
      case 'row': return `${c.p} was ${no}in row ${c.k}${onlyEn}`;
      case 'col': return `${c.p} was ${no}in column ${c.k}${onlyEn}`;
      case 'on': return many(c.obj) ? `${c.p} was on ${c.neg ? 'neither ' : ''}${listEn(c.obj, 'a ')}` : `${c.p} was ${no}on a ${lc(c.obj)}${onlyEn}`;
      case 'beside': return many(c.obj) ? `${c.p} was beside ${c.neg ? 'neither ' : ''}${listEn(c.obj, 'a ')}` : `${c.p} was ${no}beside a ${lc(c.obj)}${onlyEn}`;
      case 'rowWith': return `${c.p} was ${no}in the same row as ${many(c.obj) ? 'a ' + [].concat(c.obj).map(lc).join(' or a ') : 'a ' + lc(c.obj)}${onlyEn}`;
      case 'colWith': return `${c.p} was ${no}in the same column as ${many(c.obj) ? 'a ' + [].concat(c.obj).map(lc).join(' or a ') : 'a ' + lc(c.obj)}${onlyEn}`;
      case 'corner': return `${c.p} was ${no}in a corner of ${c.of === 'house' ? 'the house' : 'the room'}${onlyEn}`;
      case 'edge': return c.of === 'house' ? `${c.p} was ${no}on the outer edge of the house${onlyEn}` : `${c.p} was ${no}against a wall of the room${onlyEn}`;
      case 'sameRoom': return `${c.p} was ${c.neg ? 'not in the same room as' : 'in the same room as'} ${c.q}`;
      case 'alone': return `${c.p} was alone in the room`;
      case 'aloneWith': return `${c.p} was alone with ${c.q}`;
      case 'rowDiff': return c.d === 0 ? `${c.p} was in the same row as ${c.q}` : `${c.p} was ${n(Math.abs(c.d), 'row')} ${c.d < 0 ? 'north' : 'south'} of ${c.q}`;
      case 'colDiff': return c.d === 0 ? `${c.p} was in the same column as ${c.q}` : `${c.p} was ${n(Math.abs(c.d), 'column')} ${c.d < 0 ? 'west' : 'east'} of ${c.q}`;
      case 'rowLess': return `${c.p} was ${c.neg ? 'south' : 'north'} of ${c.q}`;
      case 'colLess': return `${c.p} was ${c.neg ? 'east' : 'west'} of ${c.q}`;
      case 'adjacent': return `${c.p} was ${no}next to ${c.q}`;
      case 'roomCount': return c.neg ? `The ${lc(c.room)} was not empty` : `There ${c.count === 1 ? 'was' : 'were'} ${n(c.count, 'person').replace('persons', 'people')} in the ${lc(c.room)}`;
      case 'objCount': return `${c.count === 0 ? 'Nobody was' : `Exactly ${n(c.count, 'person').replace('persons', 'people')} ${c.count === 1 ? 'was' : 'were'}`} ${c.rel === 'beside' ? 'beside' : 'on'} a ${[].concat(c.obj).map(lc).join(' or a ')}`;
      case 'noEmpty': return 'No room was empty';
      case 'hidden': return `Exactly one of the suspects was the ${lc(c.role)}`;
      case 'someone': {
        const k = r => r.d === 0 ? 'the same' : Math.abs(r.d), pl = (r, w) => Math.abs(r.d) === 1 ? w : w + 's';
        const R = { sameRoom: 'in the same room as', otherRoom: 'in a different room from', north: 'north of', south: 'south of', west: 'west of', east: 'east of', adjacent: 'right next to',
          rowDiff: r => r.d === 0 ? 'in the same row as' : `${Math.abs(r.d)} ${pl(r, 'row')} ${r.d > 0 ? 'south' : 'north'} of`,
          colDiff: r => r.d === 0 ? 'in the same column as' : `${Math.abs(r.d)} ${pl(r, 'column')} ${r.d > 0 ? 'east' : 'west'} of` };
        const rs = [].concat(c.rels || []), room = rs.find(r => r.t === 'sameRoom' || r.t === 'otherRoom'), rest = rs.filter(r => r !== room);
        const rel = (rest.length ? rest : [room]).map(r => typeof R[r.t] === 'function' ? R[r.t](r) : R[r.t] || r.t).join(' and ');
        const who = (c.neg ? 'anyone' : 'someone') + (room && rest.length ? (room.t === 'sameRoom' ? ' in the same room' : ' in another room') : '');
        const pred = describe({ ...(c.who || {}), p: '@' }, 'en').replace(/^@ /, '');
        return `${c.p} was ${c.neg ? 'not ' : ''}${rel} ${who} who ${pred}`;
      }
      case 'roleIs': return `${c.p} was ${no}the ${lc(c.role)}`;
      case 'roleWith': return `${c.p} was ${no}with the ${lc(c.role)}`;
      case 'company': return `${c.p} was in the room with exactly ${c.count === 1 ? 'one other' : c.count + ' other'} ${c.suspects ? (c.count === 1 ? 'suspect' : 'suspects') : (c.count === 1 ? 'person' : 'people')}${c.suspects ? ' (not the victim)' : ''}`;
      default: return JSON.stringify(c);
    }
  }
  function describeEs(c) {
    const no = c.neg ? 'no ' : '', lc = x => String(x ?? '').toLowerCase();
    const orEs = (x, f) => [].concat(x).map(f).join(c.neg ? ' ni ' : ' o ');
    const onlyEs = c.only && !c.neg ? (c.suspects ? ' (y ningún otro sospechoso)' : ' (y nadie más)') : '';
    const n = (k, w, ws) => `${k} ${Math.abs(k) === 1 ? w : ws}`;
    switch (c.t) {
      case 'room': return `${c.p} ${no}estaba en la habitación ${orEs(c.room, x => x)}${onlyEs}`;
      case 'row': return `${c.p} ${no}estaba en la fila ${c.k}${onlyEs}`;
      case 'col': return `${c.p} ${no}estaba en la columna ${c.k}${onlyEs}`;
      case 'on': return `${c.p} ${no}estaba sobre una casilla con ${orEs(c.obj, lc)}${onlyEs}`;
      case 'beside': return `${c.p} ${no}estaba junto a una casilla con ${orEs(c.obj, lc)}${onlyEs}`;
      case 'rowWith': return `${c.p} ${no}estaba en la misma fila que una casilla con ${orEs(c.obj, lc)}${onlyEs}`;
      case 'colWith': return `${c.p} ${no}estaba en la misma columna que una casilla con ${orEs(c.obj, lc)}${onlyEs}`;
      case 'corner': return `${c.p} ${no}estaba en una esquina de ${c.of === 'house' ? 'la casa' : 'la habitación'}${onlyEs}`;
      case 'edge': return c.of === 'house' ? `${c.p} ${no}estaba en el borde exterior de la casa${onlyEs}` : `${c.p} ${no}estaba junto a una pared de la habitación${onlyEs}`;
      case 'sameRoom': return `${c.p} ${c.neg ? 'no estaba en la misma habitación que' : 'estaba en la misma habitación que'} ${c.q}`;
      case 'alone': return `${c.p} estaba solo/a en su habitación`;
      case 'aloneWith': return `${c.p} estaba a solas con ${c.q}`;
      case 'rowDiff': return c.d === 0 ? `${c.p} estaba en la misma fila que ${c.q}` : `${c.p} estaba ${n(Math.abs(c.d), 'fila', 'filas')} al ${c.d < 0 ? 'norte' : 'sur'} de ${c.q}`;
      case 'colDiff': return c.d === 0 ? `${c.p} estaba en la misma columna que ${c.q}` : `${c.p} estaba ${n(Math.abs(c.d), 'columna', 'columnas')} al ${c.d < 0 ? 'oeste' : 'este'} de ${c.q}`;
      case 'rowLess': return `${c.p} estaba al ${c.neg ? 'sur' : 'norte'} de ${c.q}`;
      case 'colLess': return `${c.p} estaba al ${c.neg ? 'este' : 'oeste'} de ${c.q}`;
      case 'adjacent': return `${c.p} ${no}estaba al lado de ${c.q}`;
      case 'roomCount': return c.neg ? `La habitación ${c.room} no estaba vacía` : `En la habitación ${c.room} había ${n(c.count, 'persona', 'personas')}`;
      case 'objCount': return `${c.count === 0 ? 'Nadie estaba' : `Exactamente ${n(c.count, 'persona estaba', 'personas estaban')}`} ${c.rel === 'beside' ? 'junto a' : 'sobre'} una casilla con ${orEs(c.obj, lc)}`;
      case 'noEmpty': return 'Ninguna habitación estaba vacía';
      case 'hidden': return `Exactamente uno de los sospechosos era el ${lc(c.role)}`;
      case 'someone': {
        const pl = (r, a, b) => Math.abs(r.d) === 1 ? a : b;
        const R = { sameRoom: 'en la misma habitación que', otherRoom: 'en otra habitación que', north: 'al norte de', south: 'al sur de', west: 'al oeste de', east: 'al este de', adjacent: 'justo al lado de',
          rowDiff: r => r.d === 0 ? 'en la misma fila que' : `${Math.abs(r.d)} ${pl(r, 'fila', 'filas')} al ${r.d > 0 ? 'sur' : 'norte'} de`,
          colDiff: r => r.d === 0 ? 'en la misma columna que' : `${Math.abs(r.d)} ${pl(r, 'columna', 'columnas')} al ${r.d > 0 ? 'este' : 'oeste'} de` };
        const rs = [].concat(c.rels || []), room = rs.find(r => r.t === 'sameRoom' || r.t === 'otherRoom'), rest = rs.filter(r => r !== room);
        const rel = (rest.length ? rest : [room]).map(r => typeof R[r.t] === 'function' ? R[r.t](r) : R[r.t] || r.t).join(' y ');
        const who = (c.neg ? 'nadie' : 'alguien') + (room && rest.length ? (room.t === 'sameRoom' ? ' de su misma habitación' : ' de otra habitación') : '');
        const pred = describe({ ...(c.who || {}), p: '@' }, 'es').replace(/^@ /, '');
        return `${c.p} ${c.neg ? 'no ' : ''}estaba ${rel} ${who} que ${pred}`;
      }
      case 'roleIs': return `${c.p} ${no}era el ${lc(c.role)}`;
      case 'roleWith': return `${c.p} ${no}estaba con el ${lc(c.role)}`;
      case 'company': return `${c.p} estaba en su habitación con exactamente ${c.count === 1 ? (c.suspects ? 'otro sospechoso' : 'otra persona') : c.count + (c.suspects ? ' sospechosos más' : ' personas más')}${c.suspects ? ' (no la víctima)' : ''}`;
      default: return JSON.stringify(c);
    }
  }
  // comprobación de una pista con posiciones parciales: true / false / null (aún no se puede saber)
  function status(W, c, pos) {
    const need = isRole(c) || c.t === 'someone' || c.t === 'roomCount' || c.t === 'objCount' || c.t === 'noEmpty' || c.t === 'company' || c.only || c.t === 'alone' || c.t === 'aloneWith' ? [...Array(W.N).keys()] : ('Q' in c ? [c.P, c.Q] : [c.P]);
    if (need.some(p => !pos[p])) return null;
    return check(W, c, pos);
  }
  return { prepare, buildLP, parseSol, solveCP, verify, describe, status, check, victimOk, roleCandidates, norm };
})();
if (typeof module !== 'undefined') module.exports = Core;
