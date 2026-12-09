export const HSTS_VALUE = 'max-age=63072000; includeSubDomains; preload';
export const CSP_VALUE = "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self'; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'self'; upgrade-insecure-requests";

/**
 * Build the security headers sent with every response.
 * @returns {{[name: string]: string}} header name to value (Strict-Transport-Security, Content-Security-Policy, X-Content-Type-Options).
 * Throws nothing.
 */
export function buildHeaders() {
  return {
    'Strict-Transport-Security': HSTS_VALUE,
    'Content-Security-Policy': CSP_VALUE,
    'X-Content-Type-Options': 'nosniff'
  };
}

/**
 * Render headers as text, one 'Name: value' line each.
 * @param {{[name: string]: string}} headers plain object of header names to string values.
 * @returns {string} the text block, lines joined by newline.
 * Throws TypeError if headers is not an object.
 */
export function headersToText(headers) {
  if (!headers || typeof headers !== 'object') throw new TypeError('headers must be an object');
  return Object.keys(headers).map((k) => k + ': ' + headers[k]).join('\n');
}

/**
 * Check a CSP value blocks inline and third-party scripts.
 * @param {string} csp the Content-Security-Policy header value.
 * @returns {{ok: boolean, problems: string[]}} ok is true when problems is empty.
 * Throws TypeError if csp is not a string.
 */
export function checkCsp(csp) {
  if (typeof csp !== 'string') throw new TypeError('csp must be a string');
  const problems = [];
  const dirs = {};
  csp.split(';').map((s) => s.trim()).filter(Boolean).forEach((d) => {
    const parts = d.split(/\s+/);
    dirs[parts[0].toLowerCase()] = parts.slice(1);
  });
  const script = dirs['script-src'] || dirs['default-src'];
  if (!script) problems.push('No script-src or default-src');
  else {
    if (script.includes("'unsafe-inline'")) problems.push("script allows 'unsafe-inline'");
    if (script.includes("'unsafe-eval'")) problems.push("script allows 'unsafe-eval'");
    if (script.some((s) => s === '*' || s === 'http:' || s === 'https:' || s === 'data:' || /^(https?:)?\/\//.test(s))) problems.push('script allows third-party sources');
  }
  return { ok: problems.length === 0, problems };
}

/**
 * Work out the response to a request URL.
 * @param {string} url absolute http: or https: URL.
 * @returns {{redirect: boolean, status: number, location: string|null, headers: {[name: string]: string}}} http: gives 301 to the https: URL (no HSTS on plain HTTP); https: gives 200 with security headers.
 * Throws TypeError if url is not a valid absolute URL; RangeError if the scheme is not http or https.
 */
export function respondTo(url) {
  if (typeof url !== 'string') throw new TypeError('url must be a string');
  let u;
  try { u = new URL(url.trim()); } catch (e) { throw new TypeError('Not a valid absolute URL'); }
  if (u.protocol === 'http:') {
    u.protocol = 'https:';
    return { redirect: true, status: 301, location: u.href, headers: {} };
  }
  if (u.protocol === 'https:') return { redirect: false, status: 200, location: null, headers: buildHeaders() };
  throw new RangeError('Only http and https are supported');
}

/**
 * Find inline and third-party scripts in HTML.
 * @param {string} html page markup.
 * @param {string} origin the site's own origin, e.g. 'https://petal.example'.
 * @returns {{kind: 'inline'|'third-party'|'invalid', detail: string}[]} issues; empty means clean.
 * Throws TypeError if html is not a string or origin is not a valid URL.
 */
export function findThirdPartyScripts(html, origin) {
  if (typeof html !== 'string') throw new TypeError('html must be a string');
  let base;
  try { base = new URL(origin); } catch (e) { throw new TypeError('origin must be a valid URL'); }
  const doc = new DOMParser().parseFromString(html, 'text/html');
  const issues = [];
  doc.querySelectorAll('script').forEach((s) => {
    const src = s.getAttribute('src');
    if (src === null) {
      const type = (s.getAttribute('type') || '').toLowerCase();
      if (type !== 'application/json') issues.push({ kind: 'inline', detail: (s.textContent || '').trim().slice(0, 40) });
      return;
    }
    try {
      const r = new URL(src, base);
      if (r.origin !== base.origin) issues.push({ kind: 'third-party', detail: src });
    } catch (e) {
      issues.push({ kind: 'invalid', detail: src });
    }
  });
  return issues;
}

/**
 * Decide whether a deploy to production is allowed.
 * @param {{actor: string, event: string, branch: string, hasCredential: boolean}} req actor is 'pipeline'|'developer'|'anonymous'; event is 'merge'|'push'|'manual'; branch is a branch name; hasCredential is boolean.
 * @returns {{allowed: boolean, reason: string}} allowed only for pipeline, merge, main, with credential.
 * Throws TypeError if req is not an object.
 */
export function authorizeDeploy(req) {
  if (!req || typeof req !== 'object') throw new TypeError('req must be an object');
  if (!req.hasCredential) return { allowed: false, reason: 'Deploy refused: no deploy credential.' };
  if (req.actor !== 'pipeline') return { allowed: false, reason: 'Deploy refused: only the build pipeline may deploy.' };
  if (req.event !== 'merge' || String(req.branch).trim() !== 'main') return { allowed: false, reason: 'Deploy refused: only a merge to main deploys.' };
  return { allowed: true, reason: 'Deploy allowed: pipeline merge to main.' };
}
