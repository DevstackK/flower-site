export const CSP_DIRECTIVES = [
  ["default-src", "'self'"],
  ["script-src", "'self'"],
  ["style-src", "'self'"],
  ["img-src", "'self' data:"],
  ["object-src", "'none'"],
  ["base-uri", "'self'"],
  ["frame-ancestors", "'none'"],
  ["form-action", "'self'"]
];

export const HSTS_VALUE = "max-age=63072000; includeSubDomains; preload";

/**
 * Builds the Content-Security-Policy header value from the shared directive list.
 * @returns {string} policy string, directives separated by "; ".
 * Throws nothing.
 */
export function buildCsp() {
  return CSP_DIRECTIVES.map(function (d) { return d[0] + " " + d[1]; }).join("; ");
}

/**
 * Builds the security headers for every response.
 * @returns {{key:string,value:string}[]} header list (Content-Security-Policy, Strict-Transport-Security, X-Content-Type-Options).
 * Throws nothing.
 */
export function buildHeaders() {
  return [
    { key: "Content-Security-Policy", value: buildCsp() },
    { key: "Strict-Transport-Security", value: HSTS_VALUE },
    { key: "X-Content-Type-Options", value: "nosniff" }
  ];
}

/**
 * Builds the vercel.json configuration text with headers, as embedded verbatim.
 * @returns {string} pretty JSON text of the config.
 * Throws nothing.
 */
export function buildVercelConfig() {
  return JSON.stringify({
    cleanUrls: true,
    headers: [{ source: "/(.*)", headers: buildHeaders() }]
  }, null, 2);
}

/**
 * Checks a header list for a strict CSP (no third-party script sources) and HSTS.
 * @param {{key:string,value:string}[]} headers list of header objects with string key and value.
 * @returns {{ok:boolean,problems:string[]}} result; problems lists failures.
 * @throws {TypeError} if headers is not an array.
 */
export function checkHeaders(headers) {
  if (!Array.isArray(headers)) throw new TypeError("headers must be an array");
  const problems = [];
  const find = function (name) {
    const h = headers.find(function (x) { return x && String(x.key).toLowerCase() === name; });
    return h ? String(h.value) : null;
  };
  const csp = find("content-security-policy");
  if (csp === null) problems.push("Content-Security-Policy missing");
  else {
    const script = csp.split(";").map(function (s) { return s.trim(); }).find(function (s) { return s.indexOf("script-src") === 0; });
    if (!script) problems.push("script-src missing");
    else if (/https?:|\*|unsafe-inline|unsafe-eval/.test(script)) problems.push("script-src allows third-party or unsafe scripts");
  }
  if (find("strict-transport-security") === null) problems.push("Strict-Transport-Security missing");
  return { ok: problems.length === 0, problems: problems };
}

/**
 * Decides the redirect for a request URL: http goes to https.
 * @param {string} url absolute URL starting with http:// or https://.
 * @returns {string|null} https URL to redirect to, or null if already https.
 * @throws {Error} if url is not an http(s) URL.
 */
export function redirectTarget(url) {
  if (typeof url !== "string") throw new Error("url must be a string");
  if (/^https:\/\//i.test(url)) return null;
  if (/^http:\/\//i.test(url)) return "https://" + url.slice(7);
  throw new Error("url must start with http:// or https://");
}

/**
 * Attempts a deploy; refused without a token.
 * @param {string} token pipeline secret value; empty or whitespace means missing.
 * @param {string} branch branch that was merged.
 * @returns {{ok:boolean,message:string,url?:string}} outcome; url is the production root on success.
 * Throws nothing.
 */
export function attemptDeploy(token, branch) {
  if (typeof token !== "string" || token.trim() === "") return { ok: false, message: "Deploy refused: no token provided." };
  if (branch !== "main") return { ok: false, message: "Deploy skipped: only merges to main are deployed to production." };
  return { ok: true, message: "Deployed to production.", url: "https://flower-site.vercel.app/" };
}

/**
 * Decides sign-in under the MFA policy.
 * @param {boolean} mfa whether the user signed in with MFA.
 * @returns {{ok:boolean,message:string}} outcome.
 * Throws nothing.
 */
export function checkSignIn(mfa) {
  return mfa === true ? { ok: true, message: "Access granted." } : { ok: false, message: "Access refused: MFA is required." };
}

/**
 * Compares DNS records / project domains against an approved baseline.
 * @param {string[]} baseline approved entries.
 * @param {string[]} current present entries.
 * @returns {{changed:boolean,added:string[],removed:string[]}} differences.
 * @throws {TypeError} if either argument is not an array.
 */
export function diffDomains(baseline, current) {
  if (!Array.isArray(baseline) || !Array.isArray(current)) throw new TypeError("arrays required");
  const added = current.filter(function (x) { return baseline.indexOf(x) < 0; });
  const removed = baseline.filter(function (x) { return current.indexOf(x) < 0; });
  return { changed: added.length + removed.length > 0, added: added, removed: removed };
}
