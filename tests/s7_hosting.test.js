import { describe, it, expect } from 'vitest';
import { buildHeaders, headersToText, checkCsp, respondTo, findThirdPartyScripts, authorizeDeploy, CSP_VALUE, HSTS_VALUE } from '../src/s7_hosting.js';
import { mount } from '../src/s7_page.js';

function page() {
  const root = document.createElement('div');
  document.body.appendChild(root);
  mount(root);
  return root;
}
function byLabel(root, text) {
  const l = Array.from(root.querySelectorAll('label')).find((x) => x.textContent === text);
  return root.querySelector('#' + l.getAttribute('for'));
}
function btn(root, text) {
  return Array.from(root.querySelectorAll('button')).find((b) => b.textContent === text);
}

describe('logic', () => {
  it('sends HSTS and strict CSP', () => {
    const h = buildHeaders();
    expect(h['Strict-Transport-Security']).toBe(HSTS_VALUE);
    expect(h['Content-Security-Policy']).toBe(CSP_VALUE);
    expect(checkCsp(CSP_VALUE)).toEqual({ ok: true, problems: [] });
    expect(headersToText(h)).toContain('Content-Security-Policy: ' + CSP_VALUE);
  });
  it('rejects weak CSP', () => {
    expect(checkCsp("script-src 'self' 'unsafe-inline'").ok).toBe(false);
    expect(checkCsp("script-src https://cdn.example.com").ok).toBe(false);
    expect(checkCsp("img-src 'self'").ok).toBe(false);
    expect(() => checkCsp(1)).toThrow(TypeError);
  });
  it('redirects http to https and serves https with headers', () => {
    const r = respondTo('http://petal.example/a?b=1');
    expect(r.redirect).toBe(true);
    expect(r.status).toBe(301);
    expect(r.location).toBe('https://petal.example/a?b=1');
    const s = respondTo('https://petal.example/');
    expect(s.redirect).toBe(false);
    expect(s.headers['Strict-Transport-Security']).toBe(HSTS_VALUE);
  });
  it('rejects bad urls', () => {
    expect(() => respondTo('nope')).toThrow(TypeError);
    expect(() => respondTo('ftp://x.example')).toThrow(RangeError);
  });
  it('finds third-party and inline scripts', () => {
    const o = 'https://petal.example';
    expect(findThirdPartyScripts('<script src="/a.js"></script><script src="https://petal.example/b.js"></script>', o)).toEqual([]);
    const i = findThirdPartyScripts('<script src="https://cdn.evil.com/x.js"></script><script src="//other.com/y.js"></script><script>alert(1)</script>', o);
    expect(i.map((x) => x.kind)).toEqual(['third-party', 'third-party', 'inline']);
    expect(() => findThirdPartyScripts(5, o)).toThrow(TypeError);
    expect(() => findThirdPartyScripts('', 'bad')).toThrow(TypeError);
  });
  it('authorizes only pipeline merge to main with credential', () => {
    const ok = { actor: 'pipeline', event: 'merge', branch: 'main', hasCredential: true };
    expect(authorizeDeploy(ok).allowed).toBe(true);
    expect(authorizeDeploy({ ...ok, hasCredential: false }).allowed).toBe(false);
    expect(authorizeDeploy({ ...ok, actor: 'developer' }).allowed).toBe(false);
    expect(authorizeDeploy({ ...ok, branch: 'dev' }).allowed).toBe(false);
    expect(authorizeDeploy({ ...ok, event: 'push' }).allowed).toBe(false);
    expect(() => authorizeDeploy(null)).toThrow(TypeError);
  });
});

describe('page', () => {
  it('starts with h1 and shows exact headers', () => {
    const root = page();
    expect(root.querySelector('h1').textContent.length).toBeGreaterThan(0);
    expect(root.querySelector('pre').textContent).toContain('Strict-Transport-Security: ' + HSTS_VALUE);
    expect(root.querySelector('pre').textContent).toContain('Content-Security-Policy: ' + CSP_VALUE);
    expect(root.querySelector('[role="status"]').textContent).toContain('CSP blocks');
  });
  it('shows redirect, headers and errors for requests', () => {
    const root = page();
    const u = byLabel(root, 'Request URL');
    u.value = 'http://petal.example/';
    btn(root, 'Check request').click();
    expect(root.textContent).toContain('Redirected with status 301 to https://petal.example/');
    u.value = 'https://petal.example/';
    btn(root, 'Check request').click();
    expect(root.querySelector('pre[aria-label="Response headers"]').textContent).toContain('Content-Security-Policy');
    u.value = 'bad';
    btn(root, 'Check request').click();
    expect(root.querySelector('p[role="alert"]').textContent).toContain('Not a valid');
  });
  it('scans scripts', () => {
    const root = page();
    const h = byLabel(root, 'Page HTML');
    h.value = '<script src="/a.js"></script>';
    btn(root, 'Scan scripts').click();
    expect(root.textContent).toContain('No third-party or inline scripts found.');
    h.value = '<script src="https://cdn.evil.com/x.js"></script>';
    btn(root, 'Scan scripts').click();
    expect(root.querySelector('ul li').textContent).toBe('third-party: https://cdn.evil.com/x.js');
    byLabel(root, 'Site origin').value = 'bad';
    btn(root, 'Scan scripts').click();
    expect(root.textContent).toContain('origin must be a valid URL');
  });
  it('refuses deploys except pipeline merge to main', () => {
    const root = page();
    btn(root, 'Request deploy').click();
    expect(root.textContent).toContain('Deploy refused');
    const actor = byLabel(root, 'Actor');
    actor.value = 'pipeline';
    actor.dispatchEvent(new Event('change'));
    byLabel(root, 'Trigger').value = 'merge';
    const c = byLabel(root, 'Deploy credential presented');
    c.checked = true;
    btn(root, 'Request deploy').click();
    expect(root.textContent).toContain('Deploy allowed: pipeline merge to main.');
    byLabel(root, 'Branch').value = 'feature';
    btn(root, 'Request deploy').click();
    expect(root.textContent).toContain('only a merge to main deploys');
    byLabel(root, 'Branch').value = 'main';
    c.checked = false;
    btn(root, 'Request deploy').click();
    expect(root.textContent).toContain('no deploy credential');
  });
});
