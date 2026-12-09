import { describe, it, expect } from 'vitest';
import { getIntroduction, getTitle, SITE_NAME, GALLERY_HREF, GALLERY_LINK_TEXT } from '../src/s2_home.js';
import { mount } from '../src/s2_page.js';

describe('logic', () => {
  it('builds introduction mentioning flowers and gallery link', () => {
    const i = getIntroduction('Flower Garden');
    expect(i.heading).toContain('Flower Garden');
    expect(i.paragraphs.join(' ')).toContain('flowers');
    expect(i.galleryHref).toBe(GALLERY_HREF);
  });
  it('rejects empty site name', () => {
    expect(() => getIntroduction('')).toThrow(TypeError);
    expect(() => getIntroduction('  ')).toThrow(TypeError);
    expect(() => getTitle(5)).toThrow(TypeError);
  });
  it('builds descriptive title', () => {
    expect(getTitle('X')).toContain('X');
    expect(getTitle('X').length).toBeGreaterThan(10);
  });
});

describe('page', () => {
  it('shows h1 and flower introduction', () => {
    const root = document.createElement('div');
    mount(root);
    expect(root.querySelector('h1').textContent).toContain(SITE_NAME);
    expect(root.querySelector('main').textContent).toContain('flowers');
  });
  it('has landmarks', () => {
    const root = document.createElement('div');
    mount(root);
    expect(root.querySelector('header')).not.toBeNull();
    expect(root.querySelector('nav')).not.toBeNull();
    expect(root.querySelector('main')).not.toBeNull();
    expect(root.querySelector('footer')).not.toBeNull();
  });
  it('has gallery link with the exact shared href and text', () => {
    const root = document.createElement('div');
    mount(root);
    const a = root.querySelector('nav a');
    expect(a.getAttribute('href')).toBe(GALLERY_HREF);
    expect(a.textContent).toBe(GALLERY_LINK_TEXT);
  });
  it('sets title and lang', () => {
    const root = document.createElement('div');
    mount(root);
    expect(document.title).toBe(getTitle(SITE_NAME));
    expect(document.documentElement.getAttribute('lang')).toBeTruthy();
  });
});
