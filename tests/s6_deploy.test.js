import { describe, it, expect } from 'vitest';
import { mount } from '../src/s6_page.js';
import { buildCsp, buildHeaders, buildVercelConfig, checkHeaders, redirectTarget, attemptDeploy, checkSignIn, diffDomains, HSTS_VALUE } from '../src/s6_deploy.js';

function setup() {
  const root = document.createElement('div');
  document.body.appendChild(root);
  mount(root);
  return root;
}
function byLabel(root, text) {
  const l = Array.from(root.querySelectorAll('label')).find(function (x) { return x.textContent === text; });
  return root.querySelector('#' + l.getAttribute('for'));
}
function btn(root, text) {
  return Array.from(root.querySelectorAll('button')).find(function (b) { return b.textContent === text; });
}

describe('logic', function () {
  it('csp disallows third-party scripts', function () {
    expect(buildCsp()).toContain("script-src 'self'");
    expect(checkHeaders(buildHeaders()).ok).toBe(true);
  });
  it('detects bad headers', function () {
    expect(checkHeaders([]).ok).toBe(false);
    const r = checkHeaders([{ key: 'Content-Security-Policy', value: 'script-src https://cdn.example.com' }]);
    expect(r.problems.length).toBe(2);
    expect(() => checkHeaders(null)).toThrow(TypeError);
  });
  it('config embeds headers verbatim', function () {
    const cfg = JSON.parse(buildVercelConfig());
    const h = cfg.headers[0].headers;
    expect(h.find(function (x) { return x.key === 'Content-Security-Policy'; }).value).toBe(buildCsp());
    expect(h.find(function (x) { return x.key === 'Strict-Transport-Security'; }).value).toBe(HSTS_VALUE);
    expect(buildVercelConfig()).toContain(JSON.stringify(buildCsp()));
  });
  it('redirects http to https', function () {
    expect(redirectTarget('http://a.vercel.app/x')).toBe('https://a.vercel.app/x');
    expect(redirectTarget('https://a.vercel.app/')).toBe(null);
    expect(() => redirectTarget('ftp://a')).toThrow();
    expect(() => redirectTarget(5)).toThrow();
  });
  it('deploy requires token and main', function () {
    expect(attemptDeploy('', 'main').ok).toBe(false);
    expect(attemptDeploy('   ', 'main').ok).toBe(false);
    expect(attemptDeploy('t', 'dev').ok).toBe(false);
    const r = attemptDeploy('t', 'main');
    expect(r.ok).toBe(true);
    expect(r.url).toContain('vercel.app');
  });
  it('mfa and domain diff', function () {
    expect(checkSignIn(false).ok).toBe(false);
    expect(checkSignIn(true).ok).toBe(true);
    expect(diffDomains(['a'], ['a']).changed).toBe(false);
    expect(diffDomains(['a'], ['a', 'b']).added).toEqual(['b']);
    expect(diffDomains(['a', 'c'], ['a']).removed).toEqual(['c']);
    expect(() => diffDomains('a', [])).toThrow(TypeError);
  });
});

describe('page', function () {
  it('starts with h1 and mentions static', function () {
    const root = setup();
    expect(root.firstChild.tagName).toBe('H1');
    expect(root.textContent).toContain('no server-side code or database');
  });
  it('refuses deploy without token', function () {
    const root = setup();
    btn(root, 'Run deploy pipeline').click();
    expect(root.querySelector('#s6-deploy-err').textContent).toContain('refused');
  });
  it('deploys with token', function () {
    const root = setup();
    const t = byLabel(root, 'Pipeline secret token');
    t.value = 'abc';
    t.dispatchEvent(new Event('input'));
    btn(root, 'Run deploy pipeline').click();
    expect(root.querySelector('#s6-deploy-msg').textContent).toContain('vercel.app');
    expect(root.querySelector('#s6-deploy-err').textContent).toBe('');
  });
  it('shows config and checks headers', function () {
    const root = setup();
    expect(root.querySelector('pre').textContent).toBe(buildVercelConfig());
    btn(root, 'Check response headers').click();
    expect(root.querySelector('#s6-hdr-msg').textContent).toContain('Headers OK');
  });
  it('redirect check', function () {
    const root = setup();
    btn(root, 'Check redirect').click();
    expect(root.querySelector('#s6-redir-msg').textContent).toContain('https://flower-site.vercel.app/');
    const u = byLabel(root, 'Request URL');
    u.value = 'nonsense';
    btn(root, 'Check redirect').click();
    expect(root.querySelector('#s6-redir-err').textContent).not.toBe('');
  });
  it('MFA refusal', function () {
    const root = setup();
    btn(root, 'Sign in').click();
    expect(root.querySelector('#s6-sign-err').textContent).toContain('MFA');
    const m = byLabel(root, 'Signed in with MFA');
    m.checked = true;
    m.dispatchEvent(new Event('change'));
    btn(root, 'Sign in').click();
    expect(root.querySelector('#s6-sign-msg').textContent).toContain('granted');
    expect(root.querySelector('#s6-sign-err').textContent).toBe('');
  });
  it('domain monitoring alert', function () {
    const root = setup();
    btn(root, 'Check domains').click();
    expect(root.querySelector('#s6-dom-msg').textContent).toContain('No changes');
    const c = byLabel(root, 'Current domains (comma separated)');
    c.value = 'flower-site.vercel.app, evil.example.com';
    btn(root, 'Check domains').click();
    expect(root.querySelector('#s6-dom-err').textContent).toContain('evil.example.com');
  });
});
