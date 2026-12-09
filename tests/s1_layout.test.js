import { describe, it, expect } from 'vitest';
import { getNavItems, isSelfHosted, contrastRatio, NAV_LINKS } from '../src/s1_layout.js';
import { mount } from '../src/s1_page.js';

describe('logic', () => {
  it('marks only the matching link current', () => {
    const items = getNavItems('gallery');
    expect(items.filter((i) => i.current).map((i) => i.id)).toEqual(['gallery']);
    expect(getNavItems('x').some((i) => i.current)).toBe(false);
    expect(items.length).toBe(NAV_LINKS.length);
  });
  it('rejects non-string', () => {
    expect(() => getNavItems(1)).toThrow(TypeError);
    expect(() => isSelfHosted(null)).toThrow(TypeError);
  });
  it('detects third-party URLs', () => {
    expect(isSelfHosted('app.js')).toBe(true);
    expect(isSelfHosted('/src/a.css')).toBe(true);
    expect(isSelfHosted('https://cdn.example.com/a.js')).toBe(false);
    expect(isSelfHosted('//cdn.example.com/a.js')).toBe(false);
  });
  it('computes contrast', () => {
    expect(contrastRatio('#000000', '#ffffff')).toBeCloseTo(21, 0);
    expect(contrastRatio('#ffffff', '#ffffff')).toBeCloseTo(1, 5);
    expect(contrastRatio('#ffffff', '#1a1a1a')).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio('#1a1a1a', '#ffffff')).toBeGreaterThanOrEqual(4.5);
    expect(() => contrastRatio('red', '#fff')).toThrow(TypeError);
  });
});

describe('page', () => {
  it('renders h1, nav, footer, viewport meta', () => {
    const root = document.createElement('div');
    mount(root);
    expect(root.querySelector('h1').textContent.length).toBeGreaterThan(0);
    expect(root.querySelector('nav a[href="index.html"]')).not.toBeNull();
    expect(root.querySelector('nav a[href="gallery.html"]')).not.toBeNull();
    expect(root.querySelector('footer').textContent).toContain('Photo Gallery');
    const metas = document.head.querySelectorAll('meta[name="viewport"]');
    expect(metas.length).toBe(1);
    expect(metas[0].getAttribute('content')).toContain('width=device-width');
  });
  it('sets aria-current on the chosen page and keeps same nav', () => {
    const root = document.createElement('div');
    mount(root);
    const sel = root.querySelector('#layout-page');
    expect(root.querySelector('label[for="layout-page"]').textContent).toBe('Current page');
    expect(root.querySelector('a[aria-current="page"]').textContent).toBe('Home');
    sel.value = 'gallery';
    sel.dispatchEvent(new Event('change'));
    const cur = root.querySelectorAll('a[aria-current="page"]');
    expect(cur.length).toBe(1);
    expect(cur[0].textContent).toBe('Gallery');
    expect(root.querySelectorAll('nav a').length).toBe(2);
    expect(root.querySelector('[role="status"]').textContent).toContain('Gallery');
  });
  it('adds no third-party or script elements', () => {
    const root = document.createElement('div');
    mount(root);
    expect(root.querySelector('script, link, iframe')).toBeNull();
  });
});
