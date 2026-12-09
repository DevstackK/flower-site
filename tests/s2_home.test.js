import { describe, it, expect } from 'vitest';
import { getNavLinks, getIntro, HOME_HREF, GALLERY_HREF } from '../src/s2_home.js';
import { mount } from '../src/s2_page.js';

describe('logic', () => {
  it('nav links are Home and Gallery', () => {
    expect(getNavLinks()).toEqual([
      { label: 'Home', href: HOME_HREF },
      { label: 'Gallery', href: GALLERY_HREF },
    ]);
  });
  it('intro has non-empty content', () => {
    const i = getIntro();
    expect(i.title.length).toBeGreaterThan(0);
    expect(i.paragraphs.length).toBeGreaterThan(0);
    expect(i.paragraphs.every((p) => p.length > 0)).toBe(true);
    expect(i.highlights.length).toBeGreaterThan(0);
  });
});

describe('page', () => {
  it('shows a visible title and intro content', () => {
    const root = document.createElement('div');
    mount(root);
    const h1 = root.querySelector('h1');
    expect(h1.textContent).toBe(getIntro().title);
    expect(root.textContent).toContain(getIntro().paragraphs[0]);
    expect(root.querySelectorAll('li').length).toBe(3);
  });
  it('first element is the h1', () => {
    const root = document.createElement('div');
    mount(root);
    expect(root.firstElementChild.tagName).toBe('H1');
  });
  it('has a gallery link with the exact href', () => {
    const root = document.createElement('div');
    mount(root);
    const links = Array.from(root.querySelectorAll('nav a'));
    const g = links.find((a) => a.textContent === 'Gallery');
    expect(g.getAttribute('href')).toBe(GALLERY_HREF);
  });
  it('has a home link with the exact href', () => {
    const root = document.createElement('div');
    mount(root);
    const h = Array.from(root.querySelectorAll('nav a')).find((a) => a.textContent === 'Home');
    expect(h.getAttribute('href')).toBe(HOME_HREF);
  });
  it('contains no forms or inputs', () => {
    const root = document.createElement('div');
    mount(root);
    expect(root.querySelector('form, input, button')).toBeNull();
  });
});
