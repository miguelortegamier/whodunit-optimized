// ===== Staff rostering as a binary integer program (same solver as the puzzle) =====
const Roster = (() => {
  const SH = ['M', 'A', 'N'];
  // R = { staff:[names], days:[names], demand:{M,A,N}, requests:[[e,d]...], rules:{noNightMorning, maxNights, maxDays} }
  function buildLP(R) {
    const E = R.staff.length, D = R.days.length, L = [], y = (e, d, s) => `y_${e}_${d}_${s}`, add = (n, x, r) => L.push(` ${n}: ${x} ${r}`);
    for (let e = 0; e < E; e++) for (let d = 0; d < D; d++) add(`one_shift_${e}_${d}`, SH.map(s => y(e, d, s)).join(' + '), '<= 1');
    for (let d = 0; d < D; d++) for (const s of SH) add(`cover_${d}_${s}`, [...Array(E).keys()].map(e => y(e, d, s)).join(' + '), `= ${R.demand[s]}`);
    if (R.rules.noNightMorning) for (let e = 0; e < E; e++) for (let d = 0; d + 1 < D; d++) add(`rest_${e}_${d}`, `${y(e, d, 'N')} + ${y(e, d + 1, 'M')}`, '<= 1');
    if (R.rules.maxNights) for (let e = 0; e < E; e++) add(`nights_${e}`, [...Array(D).keys()].map(d => y(e, d, 'N')).join(' + '), `<= ${R.rules.maxNights}`);
    if (R.rules.maxDays) for (let e = 0; e < E; e++) add(`days_${e}`, [...Array(D).keys()].flatMap(d => SH.map(s => y(e, d, s))).join(' + '), `<= ${R.rules.maxDays}`);
    const obj = R.requests.flatMap(([e, d]) => SH.map(s => y(e, d, s)));
    const vars = []; for (let e = 0; e < E; e++) for (let d = 0; d < D; d++) for (const s of SH) vars.push(y(e, d, s));
    return `\\ Staff roster (generated)\nMinimize\n obj: ${obj.length ? obj.join(' + ') : '0 ' + vars[0]}\nSubject To\n${L.join('\n')}\nBinary\n ${vars.join('\n ')}\nEnd\n`;
  }
  function parse(R, res) {
    const g = R.staff.map(() => R.days.map(() => null));
    for (const [k, v] of Object.entries(res.Columns || {})) if (v.Primal > 0.5) { const [, e, d, s] = k.split('_'); g[+e][+d] = s; }
    return g;
  }
  return { buildLP, parse, SH };
})();
if (typeof module !== 'undefined') module.exports = Roster;
