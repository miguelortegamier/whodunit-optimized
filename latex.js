// ===== The integer program in symbolic LaTeX (sets and sums, not the expanded .lp) =====
// Latex.build(W, { t, describe, lang }) -> { sections: [{ title, items: [{ note, math }] }], tex }
// W = Core.prepare(case); t = the page's translation function; describe = Core.describe.
const Latex = (() => {
  const esc = s => String(s ?? '').replace(/\\/g, '\\textbackslash{}').replace(/([#$%&_{}])/g, '\\$1').replace(/~/g, '\\textasciitilde{}').replace(/\^/g, '\\textasciicircum{}');
  const txt = s => `\\text{${esc(s)}}`;
  const cellList = S => S.map(c => `(${c.i + 1},${c.j + 1})`).join(',\\allowbreak\\,'); // long sets may wrap

  function build(W, o = {}) {
    const t = o.t || ((s, v) => v ? s.replace(/\{(\w+)\}/g, (m, k) => v[k] ?? m) : s), lang = o.lang || 'en', describe = o.describe || (c => c.t);
    const P = W.P, N = W.N, V = P.victim, nm = p => txt(P.people[p].name);
    const room = r => `\\mathcal{C}_{${txt(P.rooms[r].name)}}`;
    const x = (p, c = 'c') => `x_{${nm(p)},${c}}`, y = (p, r = 'r') => `y_{${nm(p)},${r}}`;
    const sets = []; // explicit lists of the sets S_k, for the data section of the document
    const sections = [];

    sections.push({ title: t('Sets and data'), items: [
      { note: t('People (the victim is v) and walkable squares; blocked squares have no variable'), math: `\\mathcal{P}=\\{${P.people.map(p => txt(p.name)).join(',')}\\},\\quad v=${nm(V)},\\quad N=|\\mathcal{P}|=${N},\\quad n=${W.n}` },
      { note: t('Squares c = (i, j): row i from the top, column j from the left'), math: `\\mathcal{C}=\\{c=(i_c,j_c)\\text{ ${esc(t('that can be stood on'))}}\\},\\quad |\\mathcal{C}|=${W.cells.filter(W.occ).length}` },
      { note: t('Rooms, and the squares of each room'), math: `\\mathcal{R}=\\{${P.rooms.map(r => txt(r.name)).join(',')}\\},\\qquad \\mathcal{C}_r\\subseteq\\mathcal{C}\\ \\ \\forall r\\in\\mathcal{R}` },
      { note: t('Neighbours of a square: up, down, left or right, in the same room'), math: `\\mathcal{N}(c)=\\{c'\\in\\mathcal{C}: |i_c-i_{c'}|+|j_c-j_{c'}|=1,\\ \\text{room}(c')=\\text{room}(c)\\}` }
    ] });
    sections.push({ title: t('Variables'), items: [
      { note: t('1 if person p stands on square c'), math: `x_{p,c}\\in\\{0,1\\}\\qquad \\forall p\\in\\mathcal{P},\\ c\\in\\mathcal{C}` },
      ...W.roles.map(r => ({ note: t('1 if suspect p is the hidden {role}', { role: String(r).toLowerCase() }), math: `z_{${txt(r)},p}\\in\\{0,1\\}\\qquad \\forall p\\in\\mathcal{P}\\setminus\\{v\\}` }))
    ] });
    sections.push({ title: t('Auxiliary expressions (not variables)'), items: [
      { note: t('Person p is in room r'), math: `y_{p,r}=\\sum_{c\\in\\mathcal{C}_r} x_{p,c}` },
      { note: t('Row and column of person p'), math: `\\text{${esc(t('row'))}}(p)=\\sum_{c\\in\\mathcal{C}} i_c\\,x_{p,c},\\qquad \\text{${esc(t('col'))}}(p)=\\sum_{c\\in\\mathcal{C}} j_c\\,x_{p,c}` }
    ] });
    sections.push({ title: t('Objective'), items: [
      { note: t('There is nothing to optimise: any arrangement that meets every rule is a solution'), math: `\\min\\ 0` }
    ] });
    sections.push({ title: t('House rules'), items: [
      { note: t('Each person stands on exactly one square'), math: `\\sum_{c\\in\\mathcal{C}} x_{p,c}=1\\qquad \\forall p\\in\\mathcal{P}` },
      { note: t('Exactly one person in every row and every column'), math: `\\sum_{p\\in\\mathcal{P}}\\ \\sum_{c\\in\\mathcal{C}:\\,i_c=i} x_{p,c}=1\\quad \\forall i,\\qquad \\sum_{p\\in\\mathcal{P}}\\ \\sum_{c\\in\\mathcal{C}:\\,j_c=j} x_{p,c}=1\\quad \\forall j` },
      { note: t('The victim’s room holds exactly one other person, the murderer (N works as a big M)'), math: `y_{v,r}\\ \\le \\sum_{q\\ne v} y_{q,r}\\ \\le\\ 1+N\\,(1-y_{v,r})\\qquad \\forall r\\in\\mathcal{R}` }
    ] });

    const items = [];
    W.clues.forEach((c, k) => {
      const K = k + 1, S = `S_{${K}}`, p = c.P, q = c.Q, lines = [];
      const neg = !!c.neg;
      const Z = c.role != null ? txt(c.role) : '';
      if (c.t === 'hidden') {
        lines.push(`\\sum_{p\\ne v} z_{${Z},p}=1`);
      } else if (c.t === 'roleIs') {
        lines.push(`z_{${Z},${nm(p)}}=${neg ? 0 : 1}`);
      } else if (c.t === 'roleWith') {
        if (!neg) lines.push(`z_{${Z},${nm(p)}}=0`);
        lines.push(neg ? `z_{${Z},q}+y_{q,r}+${y(p)}\\le 2\\qquad \\forall q\\notin\\{${nm(p)},v\\},\\ r\\in\\mathcal{R}` : `z_{${Z},q}+y_{q,r}-${y(p)}\\le 1\\qquad \\forall q\\notin\\{${nm(p)},v\\},\\ r\\in\\mathcal{R}`);
      } else if (c.S) {
        let def;
        if (c.t === 'room') def = c.Rs.map(room).join('\\cup ');
        else if (c.t === 'row') def = `\\{c\\in\\mathcal{C}: i_c=${c.k}\\}`;
        else if (c.t === 'col') def = `\\{c\\in\\mathcal{C}: j_c=${c.k}\\}`;
        else if (c.t === 'on') def = `\\{c\\in\\mathcal{C}: \\text{obj}(c)\\in\\{${c.Os.map(o => txt(P.objectTypes[o].name)).join(',')}\\}\\}`;
        else if (c.t === 'beside') def = `\\{c\\in\\mathcal{C}: \\exists c'\\in\\mathcal{N}(c),\\ \\text{obj}(c')\\in\\{${c.Os.map(o => txt(P.objectTypes[o].name)).join(',')}\\}\\}`;
        else if (c.t === 'rowWith') def = `\\{c\\in\\mathcal{C}: \\exists c',\\ i_{c'}=i_c,\\ \\text{obj}(c')\\in\\{${c.Os.map(o => txt(P.objectTypes[o].name)).join(',')}\\}\\}`;
        else if (c.t === 'colWith') def = `\\{c\\in\\mathcal{C}: \\exists c',\\ j_{c'}=j_c,\\ \\text{obj}(c')\\in\\{${c.Os.map(o => txt(P.objectTypes[o].name)).join(',')}\\}\\}`;
        else if (c.t === 'corner') def = c.of === 'house' ? `\\{c\\in\\mathcal{C}: i_c\\in\\{1,n\\},\\ j_c\\in\\{1,n\\}\\}` : `\\{c\\in\\mathcal{C}: \\text{${esc(t('a wall above or below, and to the left or right'))}}\\}`;
        else def = c.of === 'house' ? `\\{c\\in\\mathcal{C}: i_c\\in\\{1,n\\}\\ \\text{${esc(t('or'))}}\\ j_c\\in\\{1,n\\}\\}` : `\\{c\\in\\mathcal{C}: \\text{${esc(t('at least one side against a wall'))}}\\}`;
        lines.push(`${S}=${def}`);
        if (c.role != null && p == null) lines.push(neg ? `z_{${Z},p}+\\sum_{c\\in ${S}} x_{p,c}\\le 1\\qquad \\forall p\\ne v` : `z_{${Z},p}\\le \\sum_{c\\in ${S}} x_{p,c}\\qquad \\forall p\\ne v`);
        else lines.push(`\\sum_{c\\in ${S}} ${x(p)}=${neg ? 0 : 1}`);
        if (c.only && !neg) lines.push(`\\sum_{${c.suspects ? `q\\notin\\{${nm(p)},v\\}` : `q\\ne ${nm(p)}`}}\\ \\sum_{c\\in ${S}} x_{q,c}=0`);
        sets.push({ K, cells: c.S.filter(W.occ) });
      } else if (c.t === 'someone') {
        // the squares the other person may stand on, and how they must stand to p's square c
        const pred = String(describe({ ...(c.who || {}), p: '@' }, lang)).replace(/^@ /, '');
        const RHO = { sameRoom: () => `r_{c'}=r_c`, otherRoom: () => `r_{c'}\\ne r_c`, north: () => `i_c<i_{c'}`, south: () => `i_c>i_{c'}`, west: () => `j_c<j_{c'}`, east: () => `j_c>j_{c'}`,
          rowDiff: r => `i_c-i_{c'}=${r.d}`, colDiff: r => `j_c-j_{c'}=${r.d}`, adjacent: () => `c'\\in\\mathcal{N}(c)` };
        const rho = [].concat(c.rels || []).map(r => (RHO[r.t] || (() => r.t))(r)).join(',\\ ');
        lines.push(`Q_{${K}}=\\{c\\in\\mathcal{C}: \\text{${esc(pred)}}\\}`);
        lines.push(neg ? `${x(p)}+x_{q,c'}\\le 1\\qquad \\forall c,\\ q\\ne ${nm(p)},\\ c'\\in Q_{${K}}: ${rho}` : `${x(p)}\\le \\sum_{q\\ne ${nm(p)}}\\ \\sum_{c'\\in Q_{${K}}:\\ ${rho}} x_{q,c'}\\qquad \\forall c\\in\\mathcal{C}`);
        if (c.Wh) sets.push({ K, cells: c.Wh, name: 'Q' });
      } else if (c.t === 'sameRoom') {
        lines.push(neg ? `${y(p)}+${y(q)}\\le 1\\qquad \\forall r\\in\\mathcal{R}` : `${y(p)}=${y(q)}\\qquad \\forall r\\in\\mathcal{R}`);
      } else if (c.t === 'rowDiff' || c.t === 'colDiff') {
        const f = c.t === 'rowDiff' ? esc(t('row')) : esc(t('col'));
        lines.push(`\\text{${f}}(${nm(p)})-\\text{${f}}(${nm(q)})=${c.d}`);
      } else if (c.t === 'rowLess' || c.t === 'colLess') {
        const f = c.t === 'rowLess' ? esc(t('row')) : esc(t('col')), [a, b] = neg ? [q, p] : [p, q];
        lines.push(`\\text{${f}}(${nm(a)})-\\text{${f}}(${nm(b)})\\le -1`);
      } else if (c.t === 'adjacent') {
        lines.push(neg ? `${x(p)}+${x(q, "c'")}\\le 1\\qquad \\forall c\\in\\mathcal{C},\\ c'\\in\\mathcal{N}(c)` : `${x(p)}\\le \\sum_{c'\\in\\mathcal{N}(c)} ${x(q, "c'")}\\qquad \\forall c\\in\\mathcal{C}`);
      } else if (c.t === 'alone') {
        lines.push(`\\sum_{q\\ne ${nm(p)}} y_{q,r}\\le N\\,(1-${y(p)})\\qquad \\forall r\\in\\mathcal{R}`);
      } else if (c.t === 'aloneWith') {
        lines.push(`${y(p)}=${y(q)}\\qquad \\forall r\\in\\mathcal{R}`);
        lines.push(`\\sum_{s\\notin\\{${nm(p)},${nm(q)}\\}} y_{s,r}\\le N\\,(1-${y(p)})\\qquad \\forall r\\in\\mathcal{R}`);
      } else if (c.t === 'roomCount') {
        lines.push(`\\sum_{p\\in\\mathcal{P}} y_{p,${txt(P.rooms[c.R].name)}}${c.neg ? '\\ge 1' : '=' + c.count}`);
      } else if (c.t === 'objCount') {
        const objs = `\\{${c.Os.map(o => txt(P.objectTypes[o].name)).join(',')}\\}`;
        lines.push(`${S}=` + (c.rel === 'beside' ? `\\{c\\in\\mathcal{C}: \\exists c'\\in\\mathcal{N}(c),\\ \\text{obj}(c')\\in${objs}\\}` : `\\{c\\in\\mathcal{C}: \\text{obj}(c)\\in${objs}\\}`));
        lines.push(`\\sum_{p\\in\\mathcal{P}}\\ \\sum_{c\\in ${S}} x_{p,c}=${c.count}`);
        sets.push({ K, cells: c.T.filter(W.occ) });
      } else if (c.t === 'noEmpty') {
        lines.push(`\\sum_{p\\in\\mathcal{P}} y_{p,r}\\ge 1\\qquad \\forall r\\in\\mathcal{R}`);
      } else if (c.t === 'company') {
        const Q = c.suspects ? `q\\notin\\{${nm(p)},v\\}` : `q\\ne ${nm(p)}`;
        lines.push(`${c.count === 1 ? '' : c.count + '\\,'}${y(p)}\\ \\le \\sum_{${Q}} y_{q,r}\\ \\le\\ ${c.count}+N\\,(1-${y(p)})\\qquad \\forall r\\in\\mathcal{R}`);
        if (c.suspects) lines.push(`${y(p)}+y_{v,r}\\le 1\\qquad \\forall r\\in\\mathcal{R}`);
      }
      const src = P.clues[k] && P.clues[k].src && P.clues[k].src.replace(/^[*\-•\s]+/, '');
      items.push({ note: t('Clue {k}: {text}', { k: K, text: describe(P.clues[k], lang) }) + (src ? ` (“${src}”)` : ''), math: lines.join('\\\\[4pt]\n') });
    });
    sections.push({ title: t('Clues'), items: items.length ? items : [{ note: t('No clues yet.'), math: '' }] });
    sections.push({ title: t('Uniqueness check'), items: [
      { note: t('With a solution c*(p) found, add this cut and solve again: if the model becomes infeasible, the solution is unique'), math: `\\sum_{p\\in\\mathcal{P}} x_{p,c^*(p)}\\le N-1` }
    ] });

    // ---------- complete document ----------
    const L = [];
    L.push('\\documentclass[11pt]{article}', '\\usepackage[utf8]{inputenc}', '\\usepackage[T1]{fontenc}',
      '\\usepackage{amsmath,amssymb}', '\\usepackage[margin=2.2cm]{geometry}', '\\setlength{\\parindent}{0pt}', '\\begin{document}',
      `\\section*{${esc(t('Integer programming model of the case'))}}`);
    for (const s of sections) {
      L.push(`\\subsection*{${esc(s.title)}}`);
      for (const it of s.items) {
        L.push(`\\noindent ${esc(it.note)}`);
        if (it.math) L.push(`\\begin{gather*}\n${it.math}\n\\end{gather*}`);
      }
    }
    L.push(`\\subsection*{${esc(t('Data: floor plan'))}}`, esc(t('Each square shows its room; a dagger marks a square that cannot be occupied.')), '',
      '{\\small\\begin{tabular}{c|' + 'c'.repeat(W.n) + '}', ' & ' + Array.from({ length: W.n }, (_, j) => j + 1).join(' & ') + ' \\\\ \\hline');
    for (let i = 0; i < W.n; i++) {
      L.push(`${i + 1} & ` + Array.from({ length: W.n }, (_, j) => { const c = W.at(i, j); return esc(P.rooms[c.r].name.slice(0, 3)) + (W.occ(c) ? '' : '$^\\dagger$'); }).join(' & ') + ' \\\\');
    }
    L.push('\\end{tabular}}');
    if (sets.length) {
      L.push(`\\subsection*{${esc(t('Data: squares of each clue set'))}}`, '\\begin{itemize}');
      for (const s of sets) L.push(`\\item $${s.name || 'S'}_{${s.K}}=\\{${cellList(s.cells)}\\}$`);
      L.push('\\end{itemize}');
    }
    L.push('\\end{document}', '');
    return { sections, tex: L.join('\n') };
  }
  return { build };
})();
if (typeof module !== 'undefined') module.exports = Latex;
