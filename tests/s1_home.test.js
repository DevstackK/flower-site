import { describe, it, expect } from 'vitest';
import { getContent, validateInternalHref } from '../src/s1_home.js';
import { mount } from '../src/s1_page.js';

function page() {
  const root = document.createElement('div');
  mount(root);
  return root;
}

describe('home logic', () => {
  it('content has three themes and a relative gallery link', () => {
    const c = getContent();
    expect(c.themes.length).toBe(3);
    expect(validateInternalHref(c.galleryHref)).toBe(c.galleryHref);
  });
  it('rejects external and non-string hrefs', () => {
    expect(() => validateInternalHref('https://x.com')).toThrow();
    expect(() => validateInternalHref('//x.com')).toThrow();
    expect(() => validateInternalHref('')).toThrow();
    expect(() => validateInternalHref(5)).toThrow(TypeError);
  });
});

describe('home page', () => {
  it('shows title and intro', () => {
    const r = page();
    expect(r.querySelector('h1').textContent).toBe('A quiet sanctuary for seasonal blooms.');
    expect(r.textContent).toContain('unhurried digital space');
    expect(document.title).toBe('Petale \u2013 Home');
  });
  it('has gallery links that are real anchors with internal hrefs', () => {
    const links = page().querySelectorAll('a');
    expect(links.length).toBeGreaterThan(0);
    links.forEach((a) => {
      expect(a.textContent).toBe('Flower gallery');
      expect(a.getAttribute('href')).toBe('gallery.html');
    });
  });
  it('has landmark main, labelled sections and accessible inline svg, no img', () => {
    const r = page();
    expect(r.querySelectorAll('main').length).toBe(1);
    r.querySelectorAll('section').forEach((s) => {
      const id = s.getAttribute('aria-labelledby');
      expect(r.querySelector('#' + id)).not.toBeNull();
    });
    expect(r.querySelectorAll('img').length).toBe(0);
    const svgs = r.querySelectorAll('svg');
    expect(svgs.length).toBe(4);
    svgs.forEach((s) => expect(s.getAttribute('aria-label')).toBeTruthy());
  });
  it('has no link to a missing notes section', () => {
    const r = page();
    expect(r.textContent).not.toContain('Seasonal Notes');
    r.querySelectorAll('a').forEach((a) => expect(a.getAttribute('href')).not.toContain('#'));
  });
  it('has no own header, footer, nav, inline scripts or handlers', () => {
    const r = page();
    expect(r.querySelectorAll('header,footer,nav,script').length).toBe(0);
    r.querySelectorAll('*').forEach((e) => {
      for (const a of e.getAttributeNames()) expect(a.startsWith('on')).toBe(false);
    });
  });
  it('has no style attributes', () => {
    expect(page().querySelectorAll('[style]').length).toBe(0);
  });
  it('has three theme cards with headings', () => {
    const cards = page().querySelectorAll('article');
    expect(cards.length).toBe(3);
    expect([...cards].map((a) => a.querySelector('h3').textContent)).toEqual(['Seasonal Studies', 'Form & Color', 'Quiet Stems']);
  });
  it('shows the archive section heading', () => {
    const hs = [...page().querySelectorAll('h2')].map((h) => h.textContent);
    expect(hs).toContain('Step into the Flower Gallery.');
    expect(hs).toContain('Three quiet studies in botanical form.');
  });
});
