// ===== Rule-based clue interpreter (English and Spanish), no AI needed =====
// parse(text, puzzle) -> { clues: [...], unparsed: [sentence, ...] }
const ClueParser = (() => {
  const norm = s => String(s ?? '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[’`]/g, "'").replace(/[^a-z0-9'ñ\s-]/g, ' ').replace(/\s+/g, ' ').trim();
  // same clean-up but keeping capitals: short names such as "A" or "E" are only recognised as written ("A", not the word "a")
  const normCase = s => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[’`]/g, "'").replace(/[^A-Za-z0-9'ñÑ\s-]/g, ' ').replace(/\s+/g, ' ').trim();
  // names that are also everyday words in English or Spanish must match their exact capitals
  const COMMON = new Set(('a e i o u y el la lo los las un una uno de del al en con por sin sobre no si se me te le mi tu su ' +
    'the an and or of to in on at by as is it be he we us so up if my no do go me').split(' '));
  const has = (s, re) => re.test(s);

  // the furniture catalog (icons and synonyms): global in the page, required in Node
  const CAT = typeof Catalog !== 'undefined' ? Catalog : (typeof require !== 'undefined' ? require('./catalog.js') : { synonyms: () => [] });
  // broad families of words, used when the board has no more specific object (see lookups)
  const OBJ_SYN = {
    chair: ['chair', 'chairs', 'seat', 'stool', 'armchair', 'silla', 'sillas', 'asiento', 'taburete', 'sillon'],
    rug: ['rug', 'rugs', 'carpet', 'mat', 'alfombra', 'alfombras', 'felpudo'],
    bed: ['bed', 'beds', 'cama', 'camas'],
    table: ['table', 'tables', 'desk', 'counter', 'mesa', 'mesas', 'escritorio', 'mostrador'],
    plant: ['plant', 'plants', 'flower', 'flowers', 'tree', 'planta', 'plantas', 'maceta', 'flor', 'flores', 'arbol'],
    shelf: ['shelf', 'shelves', 'bookshelf', 'bookcase', 'cabinet', 'estanteria', 'estanterias', 'libreria', 'armario', 'estante'],
    tv: ['tv', 'television', 'tele', 'televisor', 'television'],
    car: ['car', 'cars', 'coche', 'coches', 'auto', 'automovil'],
    water: ['puddle', 'water', 'charco', 'agua'],
    box: ['box', 'boxes', 'crate', 'crates', 'chest', 'caja', 'cajas', 'cajon', 'baul']
  };
  const NUM = { one: 1, a: 1, an: 1, single: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10,
    un: 1, uno: 1, una: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10 };
  const ORD = { first: 1, second: 2, third: 3, fourth: 4, fifth: 5, sixth: 6, seventh: 7, eighth: 8, ninth: 9, tenth: 10,
    primera: 1, primero: 1, primer: 1, segunda: 2, segundo: 2, tercera: 3, tercero: 3, tercer: 3, cuarta: 4, cuarto: 4, quinta: 5, quinto: 5,
    sexta: 6, sexto: 6, septima: 7, septimo: 7, octava: 8, octavo: 8, novena: 9, noveno: 9, decima: 10, decimo: 10 };

  const NEG = /\b(not|never|no|nunca|ni|wasn't|weren't|didn't|isn't|nor)\b|n't\b/;
  const ROW = /\b(?:rows?|filas?)\b/, COL = /\b(?:columns?|columnas?|cols?)\b/;
  const NORTH = /\b(north|above|up|norte|arriba|encima de|por encima)\b/, SOUTH = /\b(south|below|beneath|under|down|sur|abajo|debajo|por debajo)\b/;
  const WEST = /\b(west|westward|to the left|left of|on the left|oeste|izquierda)\b/, EAST = /\b(east|eastward|to the right|right of|on the right|este|derecha)\b/;
  const BESIDE = /\b(beside|next to|by|near|nearby|adjacent|alongside|close to|junto|al lado|cerca|contigu[oa]|pegad[oa])\b/;
  const ON = /\b(on|onto|upon|sitting|seated|lying|standing on|sobre|encima|sentad[oa]|tumbad[oa]|acostad[oa]|subid[oa])\b/;

  function lookups(P) {
    const people = P.people.map((p, k) => {
      const full = norm(p.name), first = full.split(' ')[0];
      const strict = w => w.length <= 2 || COMMON.has(w);
      // strict keys are matched case-sensitively against the sentence as written
      const keys = [full, first].filter(w => !strict(w));
      if (k === P.victim) keys.push('la victima', 'the victim', 'victima', 'victim'); // “the victim” names the victim
      return { k, keys, cased: [normCase(p.name), normCase(p.name).split(' ')[0]].filter(w => strict(w.toLowerCase())) };
    });
    const rooms = P.rooms.map((r, k) => {
      const n = norm(r.name), keys = [n];
      const w = n.split(' ');
      if (w.length > 1 && w[w.length - 1] === 'room') keys.push(w.slice(0, -1).join(' '));
      return { k, keys };
    });
    // an object is found by its name, then by the catalog synonyms of its icon; the broad families of OBJ_SYN only
    // apply to words no other object of the board claims (on a board with an armchair, “sillon” means the armchair)
    const plur = w => [w, w + 's', w + 'es'];
    const own = P.objectTypes.map(o => new Set([...plur(norm(o.name)), ...CAT.synonyms(o.icon).flatMap(plur)]));
    const objs = P.objectTypes.map((o, k) => {
      const extra = (OBJ_SYN[o.icon] || []).flatMap(plur).filter(w => !own.some((s, h) => h !== k && s.has(w)));
      return { k, keys: [...new Set([...own[k], ...extra])] };
    });
    return { people, rooms, objs };
  }
  // all mentions of a list of entities, in order of appearance
  function find(s, list, sc = s, withPos = false) {
    const hits = [], q = k => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    for (const e of list) {
      let best = -1;
      for (const key of e.keys) {
        if (!key) continue;
        const m = new RegExp(`(^|[^a-z0-9ñ])${q(key)}(?=$|[^a-z0-9ñ])`).exec(s);
        if (m && (best < 0 || m.index < best)) best = m.index;
      }
      for (const key of e.cased || []) {
        if (!key) continue;
        const m = new RegExp(`(^|[^A-Za-z0-9ñÑ])${q(key)}(?=$|[^A-Za-z0-9ñÑ])`).exec(sc);
        if (m && (best < 0 || m.index < best)) best = m.index;
      }
      if (best >= 0) hits.push({ k: e.k, at: best });
    }
    hits.sort((a, b) => a.at - b.at);
    return withPos ? hits : hits.map(h => h.k);
  }
  const numberNear = (s, re) => {
    // a number word or digit just before "row(s)/column(s)" (e.g. "two rows", "2 filas")
    const m = new RegExp(`\\b(\\d+|${Object.keys(NUM).join('|')})\\s+(?:${re.source.replace(/\\b/g, '')})`).exec(s);
    return m ? (+m[1] || NUM[m[1]]) : null;
  };
  function lineIndex(s, re, n) {
    // "row 3", "fila 3", "third row", "tercera fila", "last/top/bottom row", "first column", "leftmost column"
    const w = re.source.replace(/\\b/g, '');
    let m = new RegExp(`(?:${w})\\s+(?:number\\s+|n\\s+|numero\\s+)?(\\d+)`).exec(s); if (m) return +m[1];
    m = new RegExp(`\\b(${Object.keys(ORD).join('|')}|\\d+(?:st|nd|rd|th|a|o|ª|º))\\s+(?:${w})`).exec(s);
    if (m) return ORD[m[1]] || parseInt(m[1]);
    m = new RegExp(`(?:${w})\\s+(${Object.keys(ORD).join('|')})\\b`).exec(s); if (m) return ORD[m[1]];
    if (new RegExp(`\\b(last|final|ultima|ultimo|bottom|rightmost)\\s+(?:${w})|(?:${w})\\s+(?:de\\s+)?(?:mas\\s+)?(?:abajo|inferior|a la derecha|derecha|ultima)`).test(s)) return n;
    if (new RegExp(`\\b(top|leftmost|upper)\\s+(?:${w})|(?:${w})\\s+(?:de\\s+)?(?:mas\\s+)?(?:arriba|superior|a la izquierda|izquierda)`).test(s)) return 1;
    return null;
  }

  // company: a trigger ("with", "con", "acompañado de") followed within a few words by "suspect(s)/person/people/someone"
  function company(s) {
    const m = /\b(?:together with|accompanied by|alone with|with|junto con|acompanad[oa] (?:de|por)|a solas con|con)\s+((?:[a-z0-9]+\s+){0,3}?)(suspects?|persons?|people|someone|somebody|sospechos[oa]s?|personas?|alguien)\b(\s+(?:mas|else))?/.exec(s);
    if (!m) return null;
    const words = (m[1] || '').trim().split(/\s+/).filter(Boolean);
    if (words.some(w => !/^(an?|one|other|another|single|only|just|exactly|un|una|uno|otr[oa]s?|solo|sola|solamente|exactamente|mas|\d+|two|three|four|five|dos|tres|cuatro|cinco)$/.test(w))) return null;
    const num = words.map(w => +w || NUM[w]).find(x => x && x > 1);
    return { count: num || 1, suspects: /^(suspect|sospechos)/.test(m[2]) };
  }

  function roomGroup(s, P) {
    for (const w of new Set(s.split(/[^a-z0-9ñ]+/).filter(w => w.length >= 3))) {
      const re = new RegExp(`^${w}\\s*(?:[a-z]|\\d+)$`), g = P.rooms.map((r, k) => k).filter(k => re.test(norm(P.rooms[k].name)));
      if (g.length > 1) return g;
    }
    return [];
  }
  // “B was 8 columns west of someone who was beside a shelf”, “en la sala de I hay alguien junto a una planta al este”
  const SOMEONE = /\b(alguien|otra persona|otro sospechoso|otra sospechosa|someone|somebody|another person|anyone|anybody|nadie)\b/;
  const P2of = new WeakMap();
  function someone(raw, P, L) {
    const s = norm(raw), m = SOMEONE.exec(s); if (!m) return null;
    const hits = find(s, L.people, normCase(raw), true);
    if (hits.length !== 1 || hits[0].at > m.index) return null;
    if (!P2of.has(P)) { const P2 = { ...P, people: [...P.people, { name: PH }] }; P2of.set(P, [P2, lookups(P2)]); }
    const [P2, L2] = P2of.get(P), ph = P.people.length, p = P.people[hits[0].k].name, src = raw.trim();
    // the name as written, so that one-letter names (matched with their capital) are still found
    let left = s.slice(0, m.index).trim().replace(new RegExp(`(^|[^a-z0-9ñ])${norm(p).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![a-z0-9ñ])`), (x, a) => a + p), right = s.slice(m.index + m[0].length).replace(/^[\s,]*(?:que|who|that)?\s*/, '');
    // a bare direction at the end belongs to the other person: “alguien junto a una planta al este” (to the east of p)
    const rels = [];
    const DIRS = { este: 'west', east: 'west', oeste: 'east', west: 'east', norte: 'south', north: 'south', sur: 'north', south: 'north' };
    right = right.replace(/,?\s*(?:al|to the|hacia el)\s+(este|oeste|norte|sur|east|west|north|south)\s*$/, (x, d) => { rels.push({ t: DIRS[d] }); return ''; });
    const inner = sentence(`${PH} ${right}`, P2, L2);
    if (!inner || inner.length !== 1 || inner[0].p !== PH || !SET.includes(inner[0].t)) return null;
    const { p: _p, src: _s, only, suspects, ...who } = inner[0];
    const out = [];
    // “en la sala de I hay”, “B estaba en un aula con”: the same room; what comes before “con” is a clue about p of its own
    if (/\b(con|with)$/.test(left)) {
      rels.push({ t: 'sameRoom' });
      const own = left.replace(/\s*\b(con|with)$/, '').trim();
      if (own.split(' ').length > 2) { const r = sentence(own, P, L); if (r) out.push(...r.map(c => ({ ...c, src }))); }
    } else if (/\b(sala|habitacion|cuarto|zona|room)\b/.test(left) && /\b(hay|habia|there (?:is|was))\b/.test(left)) rels.push({ t: 'sameRoom' });
    else {
      const two = sentence(`${left} ${PH}`, P2, L2) || [];
      for (const c of two) {
        const mine = c.p === p, d = c.d;
        if (c.t === 'rowDiff') rels.push({ t: 'rowDiff', d: mine ? d : -d });
        else if (c.t === 'colDiff') rels.push({ t: 'colDiff', d: mine ? d : -d });
        else if (c.t === 'rowLess') rels.push({ t: mine ? 'north' : 'south' });
        else if (c.t === 'colLess') rels.push({ t: mine ? 'west' : 'east' });
        else if (c.t === 'sameRoom') rels.push({ t: c.neg ? 'otherRoom' : 'sameRoom' });
        else if (c.t === 'adjacent') rels.push({ t: 'adjacent' });
        else return null;
      }
    }
    if (!rels.length) return null;
    const neg = m[1] === 'nadie' || has(left, NEG);
    out.push({ t: 'someone', p, rels, who, ...(neg ? { neg: true } : {}), src });
    return out;
  }

  function sentence(raw, P, L) {
    const s = norm(raw), out = [];
    const hits = find(s, L.people, normCase(raw), true), obs = find(s, L.objs);
    let rms = find(s, L.rooms), group = false;
    // “en un aula” with rooms AulaA and AulaB: any of the rooms whose name is that word plus a letter or a number
    if (!rms.length) { const g = roomGroup(s, P); if (g.length > 1) { rms = g; group = true; } }
    const ppl = hits.map(h => h.k);
    // “East of B was D”: the relation comes first, so the person it describes is the second one named
    if (ppl.length >= 2 && hits[0].at > 0) {
      const pre = s.slice(0, hits[0].at + 1);
      if ([NORTH, SOUTH, WEST, EAST, BESIDE].some(re => re.test(pre))) [ppl[0], ppl[1]] = [ppl[1], ppl[0]];
    }
    const name = k => P.people[k].name, neg = has(s, NEG);
    const src = raw.trim();
    if (MURDERER.test(s) && ppl.length === 1 && P.victim != null && ppl[0] !== P.victim && IS_MURDERER.test(s))
      return [{ t: 'sameRoom', p: name(ppl[0]), q: name(P.victim), ...(neg ? { neg: true } : {}), src }];
    if (MURDERER.test(s)) return null; // “X was with the murderer”, etc.: leave it to a person or an AI
    // --- nobody named: counts of people
    const nobody = /\b(nobody|no one|noone|nadie|ninguna persona|ningun sospechoso|ninguno)\b/.test(s), empty = /\b(empty|vacia|vacio|vacias|vacios)\b/.test(s);
    if (!ppl.length && !rms.length && !obs.length && /\b(rooms?|areas?|zones?|habitacion(?:es)?|cuartos?|salas?|estancias?|zonas?)\b/.test(s)) {
      // “no room was empty”, “ninguna habitación estaba vacía”, “every room had at least one person”
      if (empty && (neg || /\b(ningun[oa]?|none)\b/.test(s))) return [{ t: 'noEmpty', src }];
      if (/\b(every|each|all|todas|cada)\b/.test(s) && /\b(someone|somebody|at least one|occupied|alguien|al menos una?|ocupad[oa]s?)\b/.test(s)) return [{ t: 'noEmpty', src }];
      return null;
    }
    const howMany = () => {
      if (nobody) return 0;
      if (/\b(only one|just one|a single|exactly one|una sola|un solo|solo una?|solamente una?|exactamente una?)\s+(?:persons?|people|suspects?|personas?|sospechos[oa]s?)\b/.test(s)) return 1;
      const m = /\b(\d+|one|two|three|four|five|six|seven|eight|nine|ten|un|uno|una|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez)\s+(?:people|persons?|suspects?|personas?|sospechos[oa]s?)\b/.exec(s);
      return m ? (+m[1] || NUM[m[1]]) : null;
    };
    if (!ppl.length && obs.length && !rms.length) {
      // “exactly two people were sitting on a chair”, “nobody was next to the TV”
      const k = howMany(); if (k == null) return null;
      if (obs.length > 1 && !/\b(o|u|or|either)\b/.test(s)) return null;
      const o = P.objectTypes[obs[0]], beside = has(s, BESIDE), on = has(s, ON);
      const rel = beside && !on ? 'beside' : on ? 'on' : (o.occ ? 'on' : 'beside');
      return [{ t: 'objCount', obj: obs.length > 1 ? obs.map(h => P.objectTypes[h].name) : o.name, count: k, ...(rel === 'beside' ? { rel } : {}), src }];
    }
    // --- rooms holding a number of people
    if (!ppl.length && rms.length === 1 && !obs.length) {
      const room = P.rooms[rms[0]].name;
      if (nobody) return [{ t: 'roomCount', room, count: 0, src }];
      if (empty) return [{ t: 'roomCount', room, count: 0, ...(neg ? { neg: true } : {}), src }];
      const m = /\b(\d+|one|two|three|four|five|six|uno|una|dos|tres|cuatro|cinco|seis)\s+(people|persons|person|personas|persona|suspects|sospechosos)\b/.exec(s);
      if (m) return [{ t: 'roomCount', room, count: +m[1] || NUM[m[1]], src }];
      if (/\b(only one|just one|solo una|una sola|un solo)\b/.test(s)) return [{ t: 'roomCount', room, count: 1, src }];
      return null;
    }
    if (!ppl.length) return null;
    const p = name(ppl[0]);
    // --- two people
    if (ppl.length >= 2) {
      const q = name(ppl[1]);
      if (/\b(alone with|a solas con|sol[oa] con|only with)\b/.test(s)) return [{ t: 'aloneWith', p, q, src }];
      // same or another room; it may come with a direction (“al sur de Hazel, en una zona diferente”)
      const RW = '(?:room|zone|area|habitacion|cuarto|sala|zona|estancia)';
      const other = new RegExp(`\\b(?:different|another|other|otr[oa]|distint[oa]|diferente)\\s+${RW}\\b|\\b${RW}\\s+(?:distint[oa]|diferente)\\b`).test(s);
      const same = !other && new RegExp(`\\b(?:same|mism[oa])\\s+${RW}\\b`).test(s);
      const roomPart = other ? [{ t: 'sameRoom', p, q, neg: true, src }] : same ? [{ t: 'sameRoom', p, q, ...(neg ? { neg: true } : {}), src }] : [];
      const rest = (() => {
      if (/\b(same row|misma fila)\b/.test(s)) return [{ t: 'rowDiff', p, q, d: 0, src }];
      if (/\b(same column|misma columna)\b/.test(s)) return [{ t: 'colDiff', p, q, d: 0, src }];
      const qn = norm(q).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const near = new RegExp(`\\b(?:beside|next to|by|near|adjacent to|alongside|close to|junto a|al lado de|cerca de|contigu[oa] a|pegad[oa] a)\\s+(?:[a-z]+\\s+){0,1}${qn}\\b`);
      if (near.test(s)) return [{ t: 'adjacent', p, q, ...(neg ? { neg: true } : {}), src }];
      const north = has(s, NORTH), south = has(s, SOUTH), west = has(s, WEST), east = has(s, EAST);
      if ((north || south) && !(west || east)) {
        // one person per row and column: "directly above" can only mean one row up
        const direct = /\b(directly|immediately|just|right|justo|inmediatamente|justamente)\b/.test(s) && !/\b(somewhere|anywhere)\b/.test(s);
        const k = numberNear(s, ROW) ?? (direct ? 1 : null);
        if (k != null) return [{ t: 'rowDiff', p, q, d: north ? -k : k, src }];
        return [north !== neg ? { t: 'rowLess', p, q, src } : { t: 'rowLess', p: q, q: p, src }];
      }
      if ((west || east) && !(north || south)) {
        const direct = /\b(directly|immediately|just|justo|inmediatamente|justamente)\b/.test(s);
        const k = numberNear(s, COL) ?? (direct ? 1 : null);
        if (k != null) return [{ t: 'colDiff', p, q, d: west ? -k : k, src }];
        return [west !== neg ? { t: 'colLess', p, q, src } : { t: 'colLess', p: q, q: p, src }];
      }
      // “J no estaba con F”, “Ana was with Bruno”: the same room
      if (/\b(con|with)\b/.test(s)) return [{ t: 'sameRoom', p, q, ...(neg ? { neg: true } : {}), src }];
      return null;
      })();
      // with a room part, a negation belongs to it (“not in the same room”), not to the direction
      const out2 = [...(rest && !(roomPart.length && neg && same) ? rest : []), ...roomPart];
      return out2.length ? out2 : null;
    }
    // --- one person
    // "with another suspect", "con otros dos sospechosos", "acompañado de otra persona": p's room holds exactly k more people
    const comp = company(s);
    if (comp) return [...(rms.length ? [{ t: 'room', p, room: P.rooms[rms[0]].name, src }] : []), { t: 'company', p, count: comp.count, suspects: comp.suspects, src }];
    // alone (“solo” at the start of the sentence means “only”, handled below)
    if (/\b(alone|by (him|her|them)self|on (his|her|their) own|sol[oa]|a solas)\b/.test(s) && !/^(solo|solamente)\b/.test(s) && !obs.length && rms.length <= 1)
      return [...(rms.length ? [{ t: 'room', p, room: P.rooms[rms[0]].name, ...(neg ? { neg: true } : {}), src }] : []), { t: 'alone', p, src }];
    const n = P.n;
    const r = has(s, ROW) ? lineIndex(s, ROW, n) : null, c = has(s, COL) ? lineIndex(s, COL, n) : null;
    if (r != null) out.push({ t: 'row', p, k: r, ...(neg ? { neg: true } : {}), src });
    if (c != null) out.push({ t: 'col', p, k: c, ...(neg ? { neg: true } : {}), src });
    // several rooms or objects: only as alternatives (“in X or Y”, “neither X nor Y”); anything else is too ambiguous
    const alt = /\b(o|u|or|either|ni|nor|neither)\b/.test(s);
    if ((obs.length > 1 || (rms.length > 1 && !group)) && !alt) return null;
    const one = (list, names) => list.length > 1 ? list.map(k => names[k].name) : names[list[0]].name;
    // “the only person sitting on a chair”: nobody else is there
    const only = !neg && (/\b(only|la unica|el unico|unic[oa]|unicamente|nadie mas|no one else|nobody else)\b/.test(s) || /^(solo|solamente)\b/.test(s));
    // “the only suspect…”: the victim is not a suspect, so it may be there too
    const onlySus = only && /\b(suspects?|sospechos[oa]s?)\b/.test(s);
    const mods = { ...(neg ? { neg: true } : {}), ...(only ? { only: true } : {}), ...(onlySus ? { suspects: true } : {}) };
    // “in the same row / column as a plant”
    const sameRow = /\b(same row as|misma fila que)\b/.test(s), sameCol = /\b(same column as|misma columna que)\b/.test(s);
    if ((sameRow || sameCol) && obs.length && !(sameRow && sameCol))
      return [{ t: sameRow ? 'rowWith' : 'colWith', p, obj: one(obs, P.objectTypes), ...mods, src }, ...(rms.length ? [{ t: 'room', p, room: one(rms, P.rooms), src }] : [])];
    // corners and walls: of the room by default; of the whole board when the house, board or outside is mentioned
    const corner = /\b(corner|corners|esquina|esquinas|rincon)\b/.test(s), edge = /\b(edge|border|wall|walls|borde|pared|paredes|muro)\b/.test(s);
    if (corner || edge) {
      if (obs.length || (corner && edge)) return null; // e.g. “the corner by the piano”: leave it to a person or an AI
      const house = /\b(house|board|map|grid|outer|outside|exterior|casa|tablero|mapa|plano|cuadricula)\b/.test(s);
      return [...out, { t: corner ? 'corner' : 'edge', p, ...(house ? { of: 'house' } : {}), ...mods, src }, ...(rms.length ? [{ t: 'room', p, room: one(rms, P.rooms), src }] : [])];
    }
    if (obs.length) {
      const o = P.objectTypes[obs[0]];
      const beside = has(s, BESIDE), on = has(s, ON);
      const t = beside && !on ? 'beside' : on && !beside ? 'on' : beside ? 'beside' : (o.occ ? 'on' : 'beside');
      out.push({ t, p, obj: one(obs, P.objectTypes), ...mods, src });
    }
    if (rms.length) out.push({ t: 'room', p, room: one(rms, P.rooms), ...(neg && !obs.length ? { neg: true } : {}), ...(only && !obs.length ? { only: true } : {}), ...(onlySus && !obs.length ? { suspects: true } : {}), src });
    if (only && !obs.length && !rms.length) for (const c of out) if (c.t === 'row' || c.t === 'col') Object.assign(c, { only: true }, onlySus ? { suspects: true } : {});
    return out.length ? out : null;
  }

  // sentences that only restate the general rule (“V, the victim.”, “the victim was alone with the murderer”)
  const MURDERER = /\b(asesin[oa]|culpable|murderer|killer|culprit)\b/;
  // “D is (not) the murderer”: the murderer is the only other person in the victim's room
  const IS_MURDERER = /\b(?:es|era|fue|is|was)\s+(?:not\s+)?(?:el|la|the)\s+(?:asesin[oa]|culpable|murderer|killer|culprit)\b/;
  // a hidden role: “Hay exactamente un forajido escondido entre los sospechosos”, “Exactly one outlaw is hiding among the suspects”
  const DECL = /\b(?:hay|habia|there\s+(?:is|was))\s+(?:exactamente\s+|exactly\s+|solo\s+|only\s+)?(?:un|una|one|an?)\s+([a-z]+)\s+(?:(?:que\s+)?(?:esta|estaba)\s+|(?:who\s+)?(?:is|was)\s+)?(?:escondid[oa]|ocult[oa]|hidden|hiding)\s+(?:entre|among)\b/;
  const PH = 'Qzxrole';
  const SET = ['room', 'row', 'col', 'on', 'beside', 'rowWith', 'colWith', 'corner', 'edge']; // stands for the role while a sentence about it is read like one about a person
  function restatesRule(s, who, P) {
    if (who.length > 1 || (who.length === 1 && who[0] !== P.victim)) return false;
    // “the victim is not one of the suspects”: true by definition
    if (/\b(no es|no era|is not|was not|isn't|wasn't)\b/.test(s) && /\b(suspects?|sospechos[oa]s?)\b/.test(s) && /victim/.test(s)) return true;
    if (MURDERER.test(s)) return /\b(sol[oa]|a solas|alone)\b/.test(s) && /\b(con|with)\b/.test(s);
    // only the victim's name and the word “victim”
    let rest = ' ' + s + ' ';
    for (const w of [norm(P.people[P.victim].name), 'la victima', 'the victim', 'victima', 'victim']) rest = rest.replace(' ' + w + ' ', ' ');
    return who.length === 1 && /victim/.test(s) && /^\s*(?:(?:was|is|era|es|fue)\s+)?(?:la\s+|the\s+|el\s+)?(?:victima|victim)?\s*$/.test(rest);
  }
  // how a sentence that continues the previous subject starts: a verb or a pronoun, never “there was” / “había”
  const CONT = /^(?:(?:no|not|tampoco|also|tambien|but|pero|y|and)\s+)*(?:(?:el|ella|he|she|they|it)\s+(?:no\s+|not\s+)?)?(?:estaba|estuvo|era|fue|se encontraba|was|wasn't|were|is|had|tenia)\b/;
  function parse(text, P) {
    const L = lookups(P), clues = [], unparsed = [], known = [];
    // hidden roles declared anywhere in the text
    const roles = [];
    for (const m of String(text).split(/\n|(?<=[.;!?])\s+/).map(x => DECL.exec(norm(x))).filter(Boolean))
      if (!roles.some(r => r.name === m[1])) roles.push({ name: m[1], at: new RegExp(`^(?:el|la|the)\\s+${m[1]}\\b`), any: new RegExp(`\\b(?:el|la|the)\\s+${m[1]}\\b`), raw: new RegExp(`\\b(?:el|la|the)\\s+${m[1]}\\b`, 'i') });
    const P2 = roles.length ? { ...P, people: [...P.people, { name: PH }] } : null, L2 = P2 && lookups(P2);
    let last = null; // the subject the previous line ended with
    let pair = null; // the two people of the previous sentence, for “I estaba en una zona diferente” right after “I estaba al sur de H”
    const OTHER_ROOM = /\b(?:different|another|other|otr[oa]|distint[oa]|diferente)\s+(?:room|zone|area|habitacion|cuarto|sala|zona|estancia)\b|\b(?:room|zone|area|habitacion|cuarto|sala|zona|estancia)\s+(?:distint[oa]|diferente)\b/;
    for (const line of String(text).split('\n')) {
      let subject = null; // a sentence with no one named continues the previous sentence on the same line
      let first = true;
      for (let raw of line.split(/(?<=[.;!?])\s+/).map(x => x.trim()).filter(x => x && /[a-zA-Z]/.test(x))) {
        const s = norm(raw), hits = find(s, L.people, normCase(raw), true), ppl = hits.map(h => h.k);
        const role = roles.find(r => r.any.test(s)) || (DECL.test(s) ? roles.find(r => r.name === DECL.exec(s)[1]) : null);
        if (role) {
          const src = raw.trim();
          first = false;
          if (DECL.test(s)) { clues.push({ t: 'hidden', role: role.name, src }); subject = null; continue; }
          // “the outlaw may or may not be the murderer”: nothing to add
          if (MURDERER.test(s) && /\b(puede|podria|may|might|could|o no|or not)\b/.test(s)) { known.push(raw); continue; }
          if (!ppl.length && role.at.test(s)) {
            // “El forajido estaba junto a una mesa”: read it as a sentence about a person, then hand it to the role
            let r = null;
            try { r = sentence(raw.replace(role.raw, PH), P2, L2); } catch (e) { r = null; }
            const ok = r && r.length && r.every(c => c.p === PH && !('q' in c) && SET.includes(c.t));
            if (ok) clues.push(...r.map(({ p, only, suspects, ...c }) => ({ ...c, role: role.name, src }))); else unparsed.push(raw);
            subject = null; continue;
          }
          const who = ppl.length ? ppl[0] : subject;
          if (who == null || ppl.length > 1) { unparsed.push(raw); continue; }
          const neg = has(s, NEG), p = P.people[who].name;
          if (who === P.victim && neg) known.push(raw); // the victim is never a suspect
          else if (new RegExp(`\\b(?:es|era|fue|is|was)\\s+(?:not\\s+)?(?:el|la|the)\\s+${role.name}\\b`).test(s)) clues.push({ t: 'roleIs', p, role: role.name, ...(neg ? { neg: true } : {}), src: ppl.length ? src : p + ' ' + src });
          else if (new RegExp(`\\b(?:con|with)\\s+(?:el|la|the)\\s+${role.name}\\b`).test(s)) clues.push({ t: 'roleWith', p, role: role.name, ...(neg ? { neg: true } : {}), src: ppl.length ? src : p + ' ' + src });
          else unparsed.push(raw);
          if (ppl.length) subject = ppl[0];
          continue;
        }
        // a line that opens with a verb or a pronoun (“No estaba junto a una mesa.”, “He was in the hall.”) continues the line above
        if (first && !ppl.length && last != null && CONT.test(s)) subject = last;
        first = false;
        if (!ppl.length && subject != null) raw = P.people[subject].name + ' ' + raw.replace(/^[*\-•\s]+/, '');
        const who = ppl.length ? ppl : subject != null ? [subject] : [];
        if (restatesRule(s, who, P)) { known.push(raw); if (ppl.length === 1) subject = ppl[0]; continue; }
        if (ppl.length === 1 && pair && pair.includes(ppl[0]) && OTHER_ROOM.test(s) && !find(s, L.rooms).length && !find(s, L.objs).length) {
          clues.push({ t: 'sameRoom', p: P.people[ppl[0]].name, q: P.people[pair.find(k => k !== ppl[0])].name, neg: true, src: raw.trim() });
          pair = null; subject = ppl[0]; continue;
        }
        pair = ppl.length === 2 ? ppl : null;
        let r = null;
        try { r = someone(raw, P, L) || sentence(raw, P, L); } catch (e) { r = null; }
        if (r && r.length) clues.push(...r); else unparsed.push(raw);
        // the next sentence continues with this one's subject: the only person named, or the one it starts with (“D was east of B.”)
        if (ppl.length === 1 || (ppl.length > 1 && hits[0].at === 0)) subject = ppl[0];
        else if (ppl.length) subject = null;
      }
      last = subject;
    }
    return { clues, unparsed, known };
  }
  return { parse };
})();
if (typeof module !== 'undefined') module.exports = ClueParser;
