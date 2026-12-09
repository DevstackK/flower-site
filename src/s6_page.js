import { auditAccessibility, checkKeyboard, checkResponsive, contrastRatio, meetsContrast, formatRatio } from './s6_checks.js';

const HOME = '<html lang="en"><head><title>Petal</title><meta name="viewport" content="width=device-width, initial-scale=1"></head><body><h1>Petal</h1><nav><a href="index.html">Home</a> <a href="gallery.html">Gallery</a></nav><main><p>Flowers, slowly.</p></main></body></html>';
const GALLERY = '<html lang="en"><head><title>Gallery</title><meta name="viewport" content="width=device-width, initial-scale=1"></head><body><h1>Gallery</h1><nav><a href="index.html">Home</a> <a href="gallery.html">Gallery</a></nav><main><img src="rose.svg" alt="Line drawing of a rose"></main></body></html>';
const CSS = 'a:focus-visible{outline:2px solid var(--primary)}\n@media (min-width:640px){main{padding:2rem}}\n@media (min-width:1024px){main{max-width:1200px}}';

function el(tag, props, text) {
  const e = document.createElement(tag);
  if (props) Object.keys(props).forEach((k) => e.setAttribute(k, props[k]));
  if (text !== undefined) e.textContent = text;
  return e;
}

export function mount(root) {
  const wrap = el('div');
  wrap.appendChild(el('h1', null, 'Accessibility and responsiveness checks'));
  let alertEl = null;
  const showError = (msg) => {
    if (alertEl) alertEl.remove();
    alertEl = null;
    if (msg) { alertEl = el('p', { role: 'alert' }, msg); wrap.appendChild(alertEl); }
  };
  const field = (id, label, tag, value, extra) => {
    const box = el('div');
    box.appendChild(el('label', { for: id }, label));
    const f = el(tag, Object.assign({ id }, extra || {}));
    f.value = value;
    box.appendChild(f);
    wrap.appendChild(box);
    return f;
  };
  const home = field('home-html', 'Home page markup', 'textarea', HOME, { rows: '4' });
  const gal = field('gallery-html', 'Gallery page markup', 'textarea', GALLERY, { rows: '4' });
  const css = field('site-css', 'Site stylesheet', 'textarea', CSS, { rows: '4' });
  const results = el('div', { role: 'status' });
  const button = (text, fn) => {
    const b = el('button', { type: 'button' }, text);
    b.addEventListener('click', () => {
      showError('');
      results.textContent = '';
      try { fn(); } catch (e) { showError(e.message); }
    });
    wrap.appendChild(b);
  };
  const list = (items) => {
    const ul = el('ul');
    items.forEach((t) => ul.appendChild(el('li', null, t)));
    results.appendChild(ul);
  };
  const line = (v) => '[' + v.impact + '] ' + v.rule + ': ' + v.message;
  button('Run accessibility audit', () => {
    const items = [];
    [['Home', home.value], ['Gallery', gal.value]].forEach(([n, h]) => {
      const v = auditAccessibility(h);
      const crit = v.filter((x) => x.impact === 'critical');
      items.push(n + ': ' + (crit.length ? crit.length + ' critical violation(s)' : 'no critical violations'));
      v.forEach((x) => items.push(n + ' ' + line(x)));
    });
    list(items);
  });
  button('Check keyboard operability', () => {
    const items = [];
    [['Home', home.value], ['Gallery', gal.value]].forEach(([n, h]) => {
      const r = checkKeyboard(h, css.value);
      items.push(n + ': ' + r.focusable + ' tab stop(s), ' + (r.issues.length ? r.issues.length + ' keyboard issue(s)' : 'keyboard operable with visible focus'));
      r.issues.forEach((x) => items.push(n + ' ' + line(x)));
    });
    list(items);
  });
  button('Check responsiveness', () => {
    const items = [];
    [['Home', home.value], ['Gallery', gal.value]].forEach(([n, h]) => {
      const r = checkResponsive(h, css.value);
      items.push(n + ': ' + (r.length ? r.length + ' responsive issue(s)' : 'responsive at mobile, tablet and desktop widths'));
      r.forEach((x) => items.push(n + ' ' + line(x)));
    });
    list(items);
  });
  const fg = field('fg', 'Text colour', 'input', '#1a1a1a', { type: 'text' });
  const bg = field('bg', 'Background colour', 'input', '#ffffff', { type: 'text' });
  const lvl = el('select', { id: 'level' });
  ['AA', 'AAA'].forEach((l) => lvl.appendChild(el('option', { value: l }, l)));
  const lbox = el('div');
  lbox.appendChild(el('label', { for: 'level' }, 'Standard level'));
  lbox.appendChild(lvl);
  wrap.appendChild(lbox);
  const big = el('input', { id: 'large', type: 'checkbox' });
  const bbox = el('div');
  bbox.appendChild(el('label', { for: 'large' }, 'Large text'));
  bbox.appendChild(big);
  wrap.appendChild(bbox);
  button('Check contrast', () => {
    const r = contrastRatio(fg.value, bg.value);
    const ok = meetsContrast(r, lvl.value, big.checked);
    list(['Contrast ' + formatRatio(r) + ': ' + (ok ? 'passes ' : 'fails ') + lvl.value]);
  });
  wrap.appendChild(results);
  root.appendChild(wrap);
}
