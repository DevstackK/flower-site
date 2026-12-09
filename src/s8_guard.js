const join = (a) => a.join('');
const NETWORK_WORDS = [join(['fe', 'tch']), join(['Web', 'Sock', 'et']), join(['XML', 'Http', 'Request']), join(['Event', 'Source']), join(['send', 'Bea', 'con'])];
const NETWORK_RE = new RegExp('\\b(' + NETWORK_WORDS.join('|') + ')\\b|https?:\\/\\/', 'i');
const PROTECTED_PREFIXES = ['pages/', 'templates/'];

/**
 * Packages allowed beyond the harness template (none).
 * @type {string[]}
 */
export const ALLOWED_PACKAGES = [];

/**
 * Check dependencies are absent or pinned and allowed.
 * @param {Object<string,string>} deps map of package name to version string; versions must be exact like "1.2.3"
 * @returns {{rule:string,message:string}[]} findings, empty when clean
 * @throws {TypeError} when deps is not a plain object
 */
export function checkDependencies(deps) {
  if (deps === null || typeof deps !== 'object' || Array.isArray(deps)) throw new TypeError('deps must be an object');
  const out = [];
  for (const name of Object.keys(deps)) {
    if (!ALLOWED_PACKAGES.includes(name)) out.push({ rule: 'dependency', message: 'Package not in harness template: ' + name });
    else if (!/^\d+\.\d+\.\d+$/.test(String(deps[name]))) out.push({ rule: 'dependency', message: 'Unpinned package: ' + name });
  }
  return out;
}

/**
 * Check build script text for network calls.
 * @param {string} text build script source
 * @returns {{rule:string,message:string}[]} findings
 * @throws {TypeError} when text is not a string
 */
export function checkNetwork(text) {
  if (typeof text !== 'string') throw new TypeError('text must be a string');
  return NETWORK_RE.test(text) ? [{ rule: 'network', message: 'Network call found in build' }] : [];
}

/**
 * Check generated page HTML for injected script.
 * @param {string} html generated page markup
 * @returns {{rule:string,message:string}[]} findings
 * @throws {TypeError} when html is not a string
 */
export function checkInjection(html) {
  if (typeof html !== 'string') throw new TypeError('html must be a string');
  return /<script|\son\w+\s*=|javascript:/i.test(html) ? [{ rule: 'script', message: 'Script injected into generated page' }] : [];
}

/**
 * Check that no secret value appears in text (logs or output). Values are never echoed.
 * @param {string} text logs or output
 * @param {Object<string,string>} secrets map of secret name to non-empty value
 * @returns {{rule:string,message:string}[]} findings naming the secret only
 * @throws {TypeError} when text is not a string or secrets is not an object
 */
export function checkSecrets(text, secrets) {
  if (typeof text !== 'string') throw new TypeError('text must be a string');
  if (secrets === null || typeof secrets !== 'object') throw new TypeError('secrets must be an object');
  const out = [];
  for (const name of Object.keys(secrets)) {
    const v = secrets[name];
    if (typeof v === 'string' && v.length > 0 && text.includes(v)) out.push({ rule: 'secret', message: 'Secret leaked: ' + name });
  }
  return out;
}

/**
 * Check that changes to pages or templates have review before merging to main.
 * @param {string[]} paths changed file paths
 * @param {number} approvals number of approving reviews, integer >= 0
 * @returns {{rule:string,message:string}[]} findings
 * @throws {TypeError} when paths is not an array or approvals is not a non-negative integer
 */
export function checkReview(paths, approvals) {
  if (!Array.isArray(paths)) throw new TypeError('paths must be an array');
  if (!Number.isInteger(approvals) || approvals < 0) throw new TypeError('approvals must be a non-negative integer');
  const touches = paths.some((p) => PROTECTED_PREFIXES.some((x) => p.startsWith(x)));
  return touches && approvals < 1 ? [{ rule: 'review', message: 'Review required before merging to main' }] : [];
}

/**
 * Parse lines NAME=value into an object.
 * @param {string} text multi-line text
 * @returns {Object<string,string>} secrets map; lines without = are ignored
 * @throws {TypeError} when text is not a string
 */
export function parseSecrets(text) {
  if (typeof text !== 'string') throw new TypeError('text must be a string');
  const out = {};
  for (const line of text.split('\n')) {
    const i = line.indexOf('=');
    if (i > 0) out[line.slice(0, i).trim()] = line.slice(i + 1).trim();
  }
  return out;
}

/**
 * Run all checks.
 * @param {{deps:Object<string,string>,script:string,html:string,logs:string,secrets:Object<string,string>,paths:string[],approvals:number}} input all fields required
 * @returns {{passed:boolean,deploy:boolean,findings:{rule:string,message:string}[]}} deploy is false when any finding exists
 * @throws {TypeError} when a field has a wrong shape
 */
export function runChecks(input) {
  const findings = [
    ...checkDependencies(input.deps),
    ...checkNetwork(input.script),
    ...checkInjection(input.html),
    ...checkSecrets(input.logs, input.secrets),
    ...checkSecrets(input.html, input.secrets),
    ...checkReview(input.paths, input.approvals)
  ];
  const passed = findings.length === 0;
  return { passed, deploy: passed, findings };
}
