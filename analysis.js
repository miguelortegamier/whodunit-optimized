// ===== Clue analysis: which clues are needed, and which clues clash =====
// Both work by solving the model again with fewer clues. `solve(clues, cuts)` is supplied by the caller (HiGHS or the
// constraint search) and resolves to { ok: true, sol } when a solution exists, { ok: false } when none does, or
// { ok: null } when it could not tell (e.g. a search limit).
const Analysis = (() => {
  const pause = () => new Promise(r => setTimeout(r, 0)); // let the page repaint between solves

  // With a unique solution `sol`: drop clue k, forbid `sol` with a cut, and solve. If something else fits,
  // clue k was needed to make the solution unique; if nothing does, the other clues already force it (redundant).
  // Each clue is tested on its own: dropping two redundant clues together may still break uniqueness.
  async function necessity(clues, sol, solve, progress = () => {}) {
    const out = [];
    for (let k = 0; k < clues.length; k++) {
      progress(k + 1, clues.length); await pause();
      const r = await solve(clues.filter((_, i) => i !== k), [sol]);
      out.push({ k, needed: r.ok === null ? null : r.ok, alt: r.ok ? r.sol : null });
    }
    return out;
  }

  // Deletion filter: start from every clue (infeasible together) and drop each clue for good if the rest are still
  // infeasible without it. What is left is a minimal set of clashing clues: drop any one of them and a solution exists.
  async function conflict(clues, solve, progress = () => {}) {
    progress(0, clues.length); await pause();
    const base = await solve([]);
    if (base.ok === false) return { rulesAlone: true, core: [] }; // the board and house rules alone have no solution
    let keep = clues.map((_, i) => i);
    for (let n = 0; n < clues.length; n++) {
      const k = clues.length - 1 - n; // from the last clue back, so the earliest clues tend to be the ones kept
      progress(n + 1, clues.length); await pause();
      const rest = keep.filter(i => i !== k);
      const r = await solve(rest.map(i => clues[i]));
      if (r.ok === null) return { unknown: true, core: keep };
      if (!r.ok) keep = rest;
    }
    return { rulesAlone: false, core: keep };
  }
  return { necessity, conflict };
})();
if (typeof module !== 'undefined') module.exports = Analysis;
