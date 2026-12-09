const LEVELS = { AA: [4.5, 3], AAA: [7, 4.5] };
const NATIVE = ['A', 'BUTTON', 'INPUT', 'SELECT', 'TEXTAREA', 'SUMMARY'];
const FOCUS_SEL = 'a[href],button,input:not([type=hidden]),select,textarea,[tabindex]';

function parse(html) {
  if (typeof html !== 'string') throw new TypeError('Markup must be a string');
  if (!html.trim()) throw new Error('Markup is empty');
  return new DOMParser().parseFromString(html, 'text/html');
}

function nameOf(el) {
  const doc = el.ownerDocument;
  let n = (el.getAttribute('aria-label') || '').trim();
  if (n) return n;
  const lb = el.getAttribute('aria-labelledby');
  if (lb) {
    n = lb.split(' ').map((id) => { const t = doc.getElementById(id); return t ? t.textContent : ''; }).join(' ').trim();
    if (n) return n;
  }
  n = (el.textContent || '').trim();
  if (n) return n;
  for (const i of el.querySelectorAll('img')) if ((i.getAttribute('alt') || '').trim()) return 'img';
  return (el.getAttribute('title') || '').trim();
}

function hasLabel(el) {
  const doc = el.ownerDocument;
  const id = el.getAttribute('id');
  if (id) {
    for (const l of doc.querySelectorAll('label')) if (l.getAttribute('for') === id && l.textContent.trim()) return true;
  }
  const wrap = el.closest('label');
  if (wrap && wrap.textContent.trim()) return true;
  return Boolean(nameOf(el) && !el.textContent.trim() ? true : (el.getAttribute('aria-label') || el.getAttribute('aria-labelledby') || el.getAttribute('title')));
}

/**
 * Formats a contrast ratio for display.
 * @param {number} ratio contrast ratio, 1 to 21
 * @returns {string} text such as '4.5:1'
 */
export function formatRatio(ratio) {
  return String(ratio) + ':1';
}

/**
 * Parses a hex colour.
 * @param {string} hex '#rgb' or '#rrggbb' (case-insensitive, leading # required)
 * @returns {number[]} [r, g, b], each 0-255
 * @throws {Error} when the value is not a valid hex colour
 */
export function parseHex(hex) {
  const m = typeof hex === 'string' ? /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.exec(hex.trim()) : null;
  if (!m) throw new Error('Invalid colour: ' + String(hex) + '. Use #rgb or #rrggbb.');
  let h = m[1];
  if (h.length === 3) h = h.split('').map((c) => c + c).join('');
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
}

function lum(rgb) {
  const [r, g, b] = rgb.map((v) => { const c = v / 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/**
 * WCAG contrast ratio between two colours.
 * @param {string} fg foreground hex colour (#rgb or #rrggbb)
 * @param {string} bg background hex colour (#rgb or #rrggbb)
 * @returns {number} ratio from 1 to 21, rounded to 2 decimals
 * @throws {Error} when either colour is invalid
 */
export function contrastRatio(fg, bg) {
  const a = lum(parseHex(fg));
  const b = lum(parseHex(bg));
  const r = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
  return Math.round(r * 100) / 100;
}

/**
 * Whether a ratio meets the WCAG minimum.
 * @param {number} ratio contrast ratio (number >= 1)
 * @param {string} level 'AA' (4.5, large 3) or 'AAA' (7, large 4.5)
 * @param {boolean} large true for large text
 * @returns {boolean} true when ratio meets the minimum
 * @throws {Error} when level is not 'AA' or 'AAA' or ratio is not a number
 */
export function meetsContrast(ratio, level, large) {
  if (!LEVELS[level]) throw new Error('Level must be AA or AAA');
  if (typeof ratio !== 'number' || Number.isNaN(ratio)) throw new Error('Ratio must be a number');
  return ratio >= LEVELS[level][large ? 1 : 0];
}

/**
 * Static accessibility audit of one page's markup.
 * @param {string} html non-empty HTML document text
 * @returns {{rule:string,impact:string,message:string}[]} violations; impact is 'critical', 'serious' or 'moderate'
 * @throws {TypeError} when html is not a string
 * @throws {Error} when html is blank
 */
export function auditAccessibility(html) {
  const doc = parse(html);
  const out = [];
  const add = (rule, impact, message) => out.push({ rule, impact, message });
  if (!doc.documentElement.getAttribute('lang')) add('html-lang', 'serious', 'The html element has no lang attribute');
  if (!doc.title.trim()) add('document-title', 'moderate', 'The page has no title');
  if (!doc.querySelector('h1')) add('page-h1', 'serious', 'The page has no h1 heading');
  doc.querySelectorAll('img').forEach((i) => { if (!i.hasAttribute('alt')) add('image-alt', 'critical', 'An image has no alt attribute'); });
  doc.querySelectorAll('a[href]').forEach((a) => { if (!nameOf(a)) add('link-name', 'critical', 'A link has no accessible name'); });
  doc.querySelectorAll('button').forEach((b) => { if (!nameOf(b)) add('button-name', 'critical', 'A button has no accessible name'); });
  doc.querySelectorAll('input,select,textarea').forEach((f) => {
    const t = (f.getAttribute('type') || '').toLowerCase();
    if (['hidden', 'submit', 'button', 'reset', 'image'].includes(t)) return;
    if (!hasLabel(f)) add('label', 'critical', 'A form field has no label');
  });
  const seen = new Set();
  doc.querySelectorAll('[id]').forEach((e) => {
    const id = e.getAttribute('id');
    if (seen.has(id)) add('duplicate-id', 'serious', 'Duplicate id: ' + id);
    seen.add(id);
  });
  doc.querySelectorAll('h1,h2,h3,h4,h5,h6').forEach((h) => { if (!nameOf(h)) add('empty-heading', 'moderate', 'A heading is empty'); });
  return out;
}

/**
 * Checks CSS for removed focus indicators.
 * @param {string} css stylesheet text (may be empty)
 * @returns {{rule:string,impact:string,message:string}[]} issues
 * @throws {TypeError} when css is not a string
 */
export function checkFocusStyles(css) {
  if (typeof css !== 'string') throw new TypeError('CSS must be a string');
  const out = [];
  const re = /([^{}]+)\{([^{}]*)\}/g;
  let m;
  while ((m = re.exec(css))) {
    const sel = m[1].trim();
    const body = m[2].toLowerCase();
    if (!/outline(-style)?[ ]*:[ ]*(none|0)/.test(body)) continue;
    const replaced = /box-shadow[ ]*:[ ]*(?!none)[^;]+/.test(body) || /(border|background|text-decoration)[a-z-]*[ ]*:/.test(body);
    if (!replaced) out.push({ rule: 'focus-visible', impact: 'serious', message: 'Focus outline removed with no replacement for ' + sel });
  }
  return out;
}

/**
 * Keyboard operability check of markup and styles.
 * @param {string} html non-empty HTML document text
 * @param {string} css stylesheet text (may be empty)
 * @returns {{focusable:number,issues:{rule:string,impact:string,message:string}[]}} count of tab stops and issues
 * @throws {TypeError} when an argument is not a string
 * @throws {Error} when html is blank
 */
export function checkKeyboard(html, css) {
  const doc = parse(html);
  const issues = [];
  let focusable = 0;
  doc.querySelectorAll(FOCUS_SEL).forEach((e) => {
    const ti = e.getAttribute('tabindex');
    if (e.hasAttribute('disabled')) return;
    if (ti !== null && Number(ti) < 0) return;
    focusable += 1;
    if (ti !== null && Number(ti) > 0) issues.push({ rule: 'tabindex', impact: 'serious', message: 'Positive tabindex breaks the natural tab order' });
  });
  doc.querySelectorAll('[onclick],[role=button],[role=link]').forEach((e) => {
    if (!NATIVE.includes(e.tagName) && !e.hasAttribute('tabindex')) issues.push({ rule: 'keyboard', impact: 'critical', message: 'A clickable element cannot be reached with the keyboard' });
  });
  return { focusable, issues: issues.concat(checkFocusStyles(css)) };
}

/**
 * Responsive layout check.
 * @param {string} html non-empty HTML document text
 * @param {string} css stylesheet text
 * @returns {{rule:string,impact:string,message:string}[]} issues: missing viewport meta, missing 640px or 1024px breakpoint
 * @throws {TypeError} when an argument is not a string
 * @throws {Error} when html is blank
 */
export function checkResponsive(html, css) {
  const doc = parse(html);
  if (typeof css !== 'string') throw new TypeError('CSS must be a string');
  const out = [];
  const vp = doc.querySelector('meta[name=viewport]');
  if (!vp || !/width=device-width/.test(vp.getAttribute('content') || '')) out.push({ rule: 'viewport', impact: 'serious', message: 'Missing viewport meta with width=device-width' });
  const widths = new Set();
  const re = /@media[^{]*\([ ]*(?:min|max)-width[ ]*:[ ]*([0-9.]+)(px|em|rem)/g;
  let m;
  while ((m = re.exec(css))) widths.add(m[2] === 'px' ? Number(m[1]) : Number(m[1]) * 16);
  [640, 1024].forEach((w) => { if (!widths.has(w)) out.push({ rule: 'breakpoint', impact: 'serious', message: 'No media query at ' + w + 'px' }); });
  return out;
}
