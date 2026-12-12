// ===== Languages: English (source) and Spanish =====
// How it works (see CLAUDE.md):
// - Write every user-facing text in English.
// - Static HTML: put data-t on an element whose content is only text (data-t="html" if it holds inline tags such as <b> or <a>),
//   and data-ta="aria-label placeholder title" to translate attributes. Brand names and data that must not change take translate="no".
// - JavaScript: wrap the English text in t('...'), with {name} placeholders for values: t('Step {i} of {n}', { i, n }).
// - Add the Spanish translation to ES below, keyed by the exact English text. `npm test` fails if any is missing.
const I18n = (() => {
  const LANGS = ['en', 'es'], KEY = 'whodunit-lang';
  const ES = typeof I18N_ES !== 'undefined' ? I18N_ES : {};
  // ?lang= in the address wins, then the visitor's last choice, then the browser's language
  function pick() {
    let q = null;
    try { q = new URLSearchParams(location.search).get('lang'); } catch (e) {}
    if (LANGS.includes(q)) { try { localStorage.setItem(KEY, q); } catch (e) {} return q; }
    try { const s = localStorage.getItem(KEY); if (LANGS.includes(s)) return s; } catch (e) {}
    return (navigator.language || 'en').toLowerCase().startsWith('es') ? 'es' : 'en';
  }
  let lang = typeof location !== 'undefined' ? pick() : 'en';
  const fill = (s, v) => v ? s.replace(/\{(\w+)\}/g, (m, k) => (v[k] ?? m)) : s;
  const missing = new Set(); // English texts asked for in Spanish without a translation (read by the tests)
  const t = (s, v) => {
    if (lang === 'es' && ES[s] === undefined && /[A-Za-z]{2}/.test(s)) missing.add(s);
    return fill(lang === 'es' ? (ES[s] ?? s) : s, v);
  };
  function apply(root = document) {
    root.querySelectorAll('[data-t]').forEach(el => {
      const html = el.dataset.t === 'html';
      if (el.dataset.en == null) el.dataset.en = (html ? el.innerHTML : el.textContent).trim();
      const v = t(el.dataset.en);
      if (lang === 'es' && ES[el.dataset.en] === undefined) missing.add(el.dataset.en);
      if (html) el.innerHTML = v; else el.textContent = v;
    });
    root.querySelectorAll('[data-ta]').forEach(el => el.dataset.ta.split(/\s+/).filter(Boolean).forEach(a => {
      const k = 'en_' + a.replace(/-/g, '_');
      if (el.dataset[k] == null) el.dataset[k] = el.getAttribute(a) || '';
      el.setAttribute(a, t(el.dataset[k]));
    }));
    document.documentElement.lang = lang;
    document.querySelectorAll('[data-lang-toggle]').forEach(b => {
      b.textContent = lang === 'es' ? 'EN' : 'ES';
      b.setAttribute('aria-label', lang === 'es' ? 'Switch to English' : 'Cambiar a español');
      b.title = b.getAttribute('aria-label');
    });
  }
  function set(l) {
    if (!LANGS.includes(l) || l === lang) return;
    lang = l;
    try { localStorage.setItem(KEY, l); const u = new URL(location.href); u.searchParams.set('lang', l); history.replaceState(null, '', u); } catch (e) {}
    apply();
    document.dispatchEvent(new CustomEvent('langchange'));
  }
  // numbers in the current language (decimal comma in Spanish)
  const num = (x, o) => Number(x).toLocaleString(lang === 'es' ? 'es-ES' : 'en-GB', o);
  if (typeof document !== 'undefined') {
    document.addEventListener('click', e => { if (e.target.closest('[data-lang-toggle]')) set(lang === 'es' ? 'en' : 'es'); });
    // the page's scripts come after the content, so translate right away (before they change any text) and again once parsed
    apply();
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => apply());
  }
  return { t, apply, set, num, ES, missing, get lang() { return lang; } };
})();
const t = I18n.t;
if (typeof window !== 'undefined') window.I18n = I18n;
if (typeof module !== 'undefined') module.exports = I18n;
