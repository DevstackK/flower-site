export const MIN_PERFORMANCE_SCORE = 90;
export const BLOCKING_IMPACTS = ['critical', 'serious'];
const PINNED = /^\d+\.\d+\.\d+(-[0-9A-Za-z.-]+)?$/;

function isPosInt(n) {
  return Number.isInteger(n) && n > 0;
}

/**
 * Check built media for declared dimensions and lazy loading below the fold.
 * @param {Array<{name:string,width:number,height:number,belowFold:boolean,loading:string}>} items media list; width/height positive integers; loading 'lazy' or 'eager'.
 * @returns {{ok:boolean,problems:string[]}} result.
 * @throws {TypeError} if items is not an array.
 */
export function checkMedia(items) {
  if (!Array.isArray(items)) throw new TypeError('Media must be a list');
  const problems = [];
  items.forEach((it, i) => {
    const name = it && it.name ? it.name : 'item ' + (i + 1);
    if (!it || !isPosInt(it.width) || !isPosInt(it.height)) problems.push(name + ': missing declared width and height');
    if (it && it.belowFold === true && it.loading !== 'lazy') problems.push(name + ': below-the-fold media must use lazy loading');
  });
  return { ok: problems.length === 0, problems };
}

/**
 * Check axe results; any critical or serious violation on any page fails.
 * @param {Array<{name:string,violations:Array<{id:string,impact:string}>}>} pages one entry per built page; impact is minor, moderate, serious or critical.
 * @returns {{ok:boolean,problems:string[]}} result.
 * @throws {TypeError} if pages is not a non-empty array or a page has no violations list.
 */
export function checkAxe(pages) {
  if (!Array.isArray(pages) || pages.length === 0) throw new TypeError('Axe results must be a non-empty list of pages');
  const problems = [];
  pages.forEach((p, i) => {
    if (!p || !Array.isArray(p.violations)) throw new TypeError('Page ' + (i + 1) + ' needs a violations list');
    const name = p.name || 'page ' + (i + 1);
    p.violations.forEach((v) => {
      if (BLOCKING_IMPACTS.includes(v.impact)) problems.push(name + ': ' + v.impact + ' violation ' + v.id);
    });
  });
  return { ok: problems.length === 0, problems };
}

/**
 * Check the Lighthouse mobile performance score of the home page.
 * @param {number} score 0 to 100.
 * @param {number} [minimum=90] lowest passing score.
 * @returns {{ok:boolean,problems:string[]}} result.
 * @throws {RangeError} if score is not a finite number from 0 to 100.
 */
export function checkLighthouse(score, minimum = MIN_PERFORMANCE_SCORE) {
  if (typeof score !== 'number' || !Number.isFinite(score) || score < 0 || score > 100) throw new RangeError('Score must be a number from 0 to 100');
  const ok = score >= minimum;
  return { ok, problems: ok ? [] : ['Performance score ' + score + ' is below ' + minimum] };
}

/**
 * Check dependencies are pinned, in the lockfile, free of known vulnerabilities, and built in isolation.
 * @param {Object<string,string>} deps name to exact version (x.y.z).
 * @param {Object<string,string>} lock lockfile name to version.
 * @param {Array<{name:string,version:string}>} advisories known vulnerable versions.
 * @param {boolean} isolated true if the build runs in an isolated environment.
 * @returns {{ok:boolean,problems:string[]}} result.
 * @throws {TypeError} if deps or lock is not a plain object or advisories is not an array.
 */
export function checkDependencies(deps, lock, advisories, isolated) {
  const isObj = (o) => o !== null && typeof o === 'object' && !Array.isArray(o);
  if (!isObj(deps) || !isObj(lock)) throw new TypeError('Dependencies and lockfile must be objects');
  if (!Array.isArray(advisories)) throw new TypeError('Advisories must be a list');
  const problems = [];
  Object.keys(deps).forEach((n) => {
    const v = deps[n];
    if (typeof v !== 'string' || !PINNED.test(v)) problems.push(n + ': unpinned version ' + v);
    if (!(n in lock)) problems.push(n + ': not in lockfile');
    else if (lock[n] !== v) problems.push(n + ': does not match lockfile version ' + lock[n]);
    if (advisories.some((a) => a.name === n && a.version === (n in lock ? lock[n] : v))) problems.push(n + ': known vulnerability');
  });
  if (isolated !== true) problems.push('Build is not running in an isolated environment');
  return { ok: problems.length === 0, problems };
}

/**
 * Run all gate checks.
 * @param {{media:Array,axe:Array,score:number,deps:Object,lock:Object,advisories:Array,isolated:boolean}} input inputs for each check.
 * @returns {{ok:boolean,sections:Array<{name:string,ok:boolean,problems:string[]}>}} overall result.
 * @throws {TypeError|RangeError} as the individual checks do.
 */
export function runChecks(input) {
  const sections = [
    { name: 'Images', ...checkMedia(input.media) },
    { name: 'Accessibility (axe)', ...checkAxe(input.axe) },
    { name: 'Performance (Lighthouse)', ...checkLighthouse(input.score) },
    { name: 'Dependencies', ...checkDependencies(input.deps, input.lock, input.advisories, input.isolated) },
  ];
  return { ok: sections.every((s) => s.ok), sections };
}
