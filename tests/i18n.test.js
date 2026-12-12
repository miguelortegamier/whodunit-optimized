// Every text a visitor can see must exist in English and Spanish.
// Run with `npm test`. It fails, listing what is missing, when:
//  - a static text in the HTML is not marked with data-t (or translate="no"),
//  - a data-t / data-ta / t('...') text has no entry in i18n.es.js,
//  - the pages, rendered in Spanish and used a little, still show English text.
const fs = require('fs'), path = require('path');
const { JSDOM, VirtualConsole, requestInterceptor } = require('jsdom');
const ES = require('../i18n.es.js');
const root = path.join(__dirname, '..');
const PAGES = ['index.html', 'lab.html'];
let fails = 0;
const report = (ok, msg, list = []) => {
  if (ok) console.log('ok - ' + msg);
  else { fails++; console.error('FAIL: ' + msg + list.slice(0, 25).map(x => '\n    · ' + JSON.stringify(x)).join('') + (list.length > 25 ? `\n    … and ${list.length - 25} more` : '')); }
};
const LETTERS = /[A-Za-zÁÉÍÓÚáéíóúÑñ]{2}/;
const skip = el => el.closest('script,style,[translate="no"],[data-t],svg,pre');

// 1. static HTML: every text and labelled attribute is marked, and every marked text is translated
for (const page of PAGES) {
  const doc = new JSDOM(fs.readFileSync(path.join(root, page), 'utf8')).window.document;
  const unmarked = [], untranslated = [];
  const walker = doc.createTreeWalker(doc.body, 4);
  for (let n; (n = walker.nextNode());) { const x = n.nodeValue.trim(); if (LETTERS.test(x) && !skip(n.parentElement)) unmarked.push(x); }
  const title = doc.querySelector('title'); if (title && !title.hasAttribute('data-t')) unmarked.push(title.textContent);
  for (const el of doc.querySelectorAll('[aria-label],[title],[placeholder]')) {
    if (el.closest('[translate="no"]')) continue;
    const listed = (el.dataset.ta || '').split(/\s+/);
    for (const a of ['aria-label', 'title', 'placeholder']) if (el.hasAttribute(a) && LETTERS.test(el.getAttribute(a)) && !listed.includes(a)) unmarked.push(`${a}="${el.getAttribute(a)}"`);
  }
  for (const el of doc.querySelectorAll('[data-t]')) { const k = (el.dataset.t === 'html' ? el.innerHTML : el.textContent).trim(); if (!(k in ES)) untranslated.push(k); }
  for (const el of doc.querySelectorAll('[data-ta]')) for (const a of el.dataset.ta.split(/\s+/).filter(Boolean)) { const k = el.getAttribute(a) || ''; if (k && !(k in ES)) untranslated.push(k); }
  report(!unmarked.length, `${page}: every static text is marked for translation (data-t, data-ta or translate="no")`, unmarked);
  report(!untranslated.length, `${page}: every marked text has a Spanish translation in i18n.es.js`, untranslated);
}

// 2. t('…') literals in the code
{
  const miss = [];
  for (const f of [...PAGES, 'core.js', 'parser.js', 'roster.js', 'latex.js', 'catalog.js']) {
    const src = fs.readFileSync(path.join(root, f), 'utf8');
    for (const m of src.matchAll(/\bt\(\s*(['"])((?:\\.|(?!\1).)*)\1/g)) {
      const k = m[2].replace(/\\n/g, '\n').replace(/\\(['"\\])/g, '$1');
      if (LETTERS.test(k) && !(k in ES)) miss.push(`${f}: ${k}`);
    }
  }
  report(!miss.length, "every t('…') text in the code has a Spanish translation", miss);
}

// 2b. the furniture catalog: every name translated, every icon drawn
{
  const Catalog = require('../catalog.js');
  const miss = Catalog.ITEMS.filter(x => !(x.name in ES)).map(x => x.name);
  report(!miss.length, 'catalog.js: every object name has a Spanish translation', miss);
  report(Catalog.ITEMS.every(x => Catalog.ICONS[x.icon]), 'catalog.js: every object has an icon', Catalog.ITEMS.filter(x => !Catalog.ICONS[x.icon]).map(x => x.icon));
}

// 3. render each page in Spanish, use it a little, and look for English that slipped through
const ENGLISH = /\b(the|and|was|were|with|from|your|you|this|that|there|which|only|every|each|could|would|should|not|than|then|into|onto|of|is|are)\b/i;
async function render(page, act) {
  const html = fs.readFileSync(path.join(root, page), 'utf8');
  const vc = new VirtualConsole(); const errors = [];
  vc.on('jsdomError', e => { const m = String(e.message || e); if (!/Could not load (link|script): "https?:\/\/(?!localhost)/.test(m)) errors.push(m); });
  // serve the repository as http://localhost/ so the page gets a real origin (localStorage works)
  const local = requestInterceptor(req => {
    const u = new URL(req.url);
    if (u.host === 'localhost') {
      const f = path.join(root, decodeURIComponent(u.pathname));
      return fs.existsSync(f) ? new Response(fs.readFileSync(f), { headers: { 'content-type': f.endsWith('.js') ? 'text/javascript' : 'text/html' } }) : new Response('', { status: 404 });
    }
    return new Response('', { status: 404 }); // nothing from the internet in tests (fonts, CDN)
  });
  const dom = new JSDOM(html, {
    url: 'http://localhost/' + page + '?lang=es', runScripts: 'dangerously', resources: { interceptors: [local] }, pretendToBeVisual: true, virtualConsole: vc,
    beforeParse(w) {
      w.IntersectionObserver = class { observe() {} disconnect() {} };
      w.ResizeObserver = class { observe() {} disconnect() {} };
      w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
      w.scrollTo = () => {}; w.HTMLElement.prototype.scrollIntoView = () => {};
    }
  });
  await new Promise(r => dom.window.addEventListener('load', r));
  await new Promise(r => setTimeout(r, 50));
  const w = dom.window, d = w.document;
  await act(w, d);
  await new Promise(r => setTimeout(r, 50));
  const english = [];
  const walker = d.createTreeWalker(d.body, 4);
  for (let n; (n = walker.nextNode());) {
    const x = n.nodeValue.trim(), el = n.parentElement;
    if (!x || el.closest('script,style,[translate="no"],pre,code,textarea,.src')) continue; // code (JSON keys) stays as written
    if (ENGLISH.test(x)) english.push(x.slice(0, 120));
  }
  for (const el of d.querySelectorAll('[aria-label],[title],[placeholder]')) for (const a of ['aria-label', 'title', 'placeholder']) {
    const x = el.getAttribute(a); if (x && ENGLISH.test(x) && !el.closest('[translate="no"]')) english.push(`${a}="${x.slice(0, 100)}"`);
  }
  return { english, missing: [...w.I18n.missing], errors, lang: d.documentElement.lang };
}
const check = {};
(async () => {
  const idx = await render('index.html', async (w, d) => {
    const click = sel => d.querySelector(sel).dispatchEvent(new w.MouseEvent('click', { bubbles: true }));
    for (const [p, i, j] of [[0, 0, 2], [1, 1, 4], [2, 2, 3], [3, 5, 1], [4, 4, 5], [5, 3, 0]]) { click(`#chips [data-p="${p}"]`); click(`#playBoard [data-k="${i * 6 + j}"]`); }
    for (let k = 0; k < 6; k++) click('#next');
    d.getElementById('showMath').click();
    const n = d.getElementById('n'); for (const v of ['4', '10', '25']) { n.value = v; n.dispatchEvent(new w.Event('input')); }
    click('#rgrid [data-e="0"][data-d="0"]');
  });
  report(idx.lang === 'es' && !idx.errors.length, 'index.html runs in Spanish without errors', idx.errors);
  report(!idx.missing.length, 'index.html: no text asked for without a translation', idx.missing);
  report(!idx.english.length, 'index.html in Spanish shows no English text', idx.english);
  const lab = await render('lab.html', async (w, d) => {
    try { w.localStorage.clear(); } catch (e) {}
    d.querySelector('[data-tab="clues"]').click();
    d.getElementById('clueText').value = 'Anna estaba sobre una alfombra.\nEl jardinero vio algo raro.';
    d.getElementById('interpret').click();
    await new Promise(r => setTimeout(r, 30));
    for (const v of ['pollinations', 'groq', 'anthropic', 'rules']) { const s = d.getElementById('prov'); s.value = v; s.dispatchEvent(new w.Event('change')); }
    d.getElementById('loadSample').click();
    d.querySelector('[data-tab="solve"]').click();
    d.getElementById('eCP').click(); d.getElementById('go').click();
    await new Promise(r => setTimeout(r, 200));
    const an = d.querySelector('[data-an="need"]'); if (an) { an.click(); await new Promise(r => setTimeout(r, 1500)); }
    check.analysis = (d.querySelector('.anal') || {}).textContent || '';
    d.querySelector('[data-tab="board"]').click();
    d.getElementById('openCatalog').click(); d.querySelector('#catalog [data-cat="fridge"]').click();
    check.fridge = [...d.querySelectorAll('[data-oname]')].map(i => i.value).includes('Nevera');
    // my cases: save, change, open, delete and undo
    const name = d.getElementById('caseName'); name.value = 'Caso de prueba'; name.dispatchEvent(new w.Event('input'));
    d.getElementById('saveCase').click();
    d.getElementById('fitPeople').click();
    const list = d.getElementById('cases');
    list.querySelector('[data-open]').click();
    list.querySelector('[data-del]').click();
    d.getElementById('undoDel').click();
    check.saved = w.JSON.parse(w.localStorage.getItem('whodunit-lab-cases') || '[]').map(c => c.name);
    check.list = list.textContent;
  });
  report(/imprescindibles/.test(check.analysis), 'lab.html: the clue analysis runs and reports in Spanish', [check.analysis.slice(0, 100)]);
  report(check.fridge, 'lab.html: the catalog adds an object, named in Spanish', []);
  report(check.saved.length === 1 && check.saved[0] === 'Caso de prueba' && /Caso de prueba/.test(check.list), 'lab.html: “My cases” saves, deletes and restores a case', [check.saved, check.list.slice(0, 120)]);
  report(lab.lang === 'es' && !lab.errors.length, 'lab.html runs in Spanish without errors', lab.errors);
  report(!lab.missing.length, 'lab.html: no text asked for without a translation', lab.missing);
  report(!lab.english.length, 'lab.html in Spanish shows no English text', lab.english);
  if (fails) process.exitCode = 1;
})();
