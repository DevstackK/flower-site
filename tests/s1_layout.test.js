import { describe, it, expect } from 'vitest';
import { renderPage, renderHeader, escapeHtml } from '../src/s1_layout.js';
import { mount } from '../src/s1_page.js';

function hdr(h) { return h.match(/<header>[\s\S]*<\/header>/)[0]; }

describe('logic', () => {
  it('shares header markup apart from current marker', () => {
    const a = hdr(renderPage({ id: 'home', title: 'A' })).replace(' aria-current="page"', '');
    const b = hdr(renderPage({ id: 'gallery', title: 'B' })).replace(' aria-current="page"', '');
    expect(a).toBe(b);
    expect(a).toBe(renderHeader('none'));
  });
  it('sets aria-current on current page only', () => {
    const h = renderHeader('gallery');
    expect(h).toContain('<a href="gallery.html" aria-current="page">Gallery</a>');
    expect(h.match(/aria-current/g).length).toBe(1);
  });
  it('has lang and landmarks', () => {
    const h = renderPage({ id: 'home', title: 'T', lang: 'fr' });
    expect(h).toContain('<html lang="fr">');
    for (const t of ['<header>', '<nav', '<main>', '<footer>']) expect(h).toContain(t);
    expect(renderPage({ id: 'home', title: 'T' })).toContain('<html lang="en">');
  });
  it('escapes content', () => {
    const h = renderPage({ id: 'home', title: '<script>alert(1)</script>', body: '"x" & <b>' });
    expect(h).not.toContain('<script>');
    expect(h).toContain('&lt;script&gt;alert(1)&lt;/script&gt;');
    expect(h).toContain('&quot;x&quot; &amp; &lt;b&gt;');
    expect(escapeHtml(null)).toBe('');
  });
  it('throws on bad input', () => {
    expect(() => renderPage(null)).toThrow();
    expect(() => renderPage({ id: 'x', title: 'T' })).toThrow();
    expect(() => renderPage({ id: 'home', title: ' ' })).toThrow();
    expect(() => renderPage({ id: 'home', title: 'T', lang: '' })).toThrow();
  });
});

describe('page', () => {
  function setup() {
    const root = document.createElement('div');
    mount(root);
    return root;
  }
  const click = (root) => Array.from(root.querySelectorAll('button')).find((b) => b.textContent === 'Build pages').click();
  it('has h1 and labelled inputs', () => {
    const root = setup();
    expect(root.querySelector('h1').textContent.length).toBeGreaterThan(0);
    expect(root.querySelector('label[for="s1-title"]')).not.toBeNull();
    expect(root.querySelector('label[for="s1-lang"]')).not.toBeNull();
  });
  it('builds pages and reports shared header, current page, lang', () => {
    const root = setup();
    click(root);
    expect(root.querySelector('[role="status"]').textContent).toContain('share the same header');
    expect(root.querySelectorAll('section').length).toBe(2);
    expect(root.textContent).toContain('html lang: en');
    expect(root.textContent).toContain('Current page: Gallery');
    expect(root.textContent).toContain('header, nav, main, footer');
    expect(root.querySelectorAll('a[aria-current="page"]').length).toBe(2);
  });
  it('shows escaped script text without executing', () => {
    const root = setup();
    root.querySelector('#s1-title').value = '<img src=x onerror=alert(1)>';
    click(root);
    expect(root.querySelector('img')).toBeNull();
    expect(root.querySelector('pre').textContent).toContain('&lt;img');
  });
  it('shows an error for empty title or language', () => {
    const root = setup();
    root.querySelector('#s1-title').value = '';
    click(root);
    expect(root.querySelector('[role="alert"]').textContent).toContain('title');
    root.querySelector('#s1-title').value = 'Ok';
    root.querySelector('#s1-lang').value = '';
    click(root);
    expect(root.querySelector('[role="alert"]').textContent).toContain('lang');
  });
});
