import { describe, it, expect } from 'vitest';
import { getGalleryItems, statusMessage, isLocalImagePath, buildFlowerSrc } from '../src/s2_gallery.js';
import { mount } from '../src/s2_page.js';

describe('logic', () => {
  it('isLocalImagePath rules', () => {
    expect(isLocalImagePath(buildFlowerSrc('#ffffff', 5))).toBe(true);
    expect(isLocalImagePath('https://example.com/a.png')).toBe(false);
    expect(isLocalImagePath('/assets/flowers/rose.svg')).toBe(false);
    expect(isLocalImagePath(5)).toBe(false);
  });
  it('rejects bad colours', () => {
    expect(() => buildFlowerSrc('red', 5)).toThrow(RangeError);
    expect(() => buildFlowerSrc('#fff', 5)).toThrow(RangeError);
    expect(() => buildFlowerSrc('#ffffff', 1)).toThrow(RangeError);
  });
  it('rejects bad eagerCount', () => {
    expect(() => getGalleryItems(-1)).toThrow(RangeError);
    expect(() => getGalleryItems(1.5)).toThrow(RangeError);
    expect(() => getGalleryItems(99)).toThrow(RangeError);
  });
  it('items have names, alt, dimensions', () => {
    const items = getGalleryItems();
    expect(items.length).toBe(6);
    items.forEach((i) => {
      expect(i.name.length).toBeGreaterThan(0);
      expect(i.alt.length).toBeGreaterThan(10);
      expect(i.width).toBeGreaterThan(0);
      expect(i.height).toBeGreaterThan(0);
    });
  });
  it('status messages', () => {
    expect(statusMessage(0)).toBe('No flowers to show right now.');
    expect(statusMessage(1)).toBe('1 flower shown.');
    expect(statusMessage(6)).toBe('6 flowers shown.');
    expect(() => statusMessage(-1)).toThrow(RangeError);
  });
});

describe('page', () => {
  function build() {
    const root = document.createElement('div');
    mount(root);
    return root;
  }
  it('starts with h1', () => {
    const root = build();
    expect(root.querySelector('h1').textContent).toBe('Flower Gallery');
    expect(root.querySelector('main').firstElementChild.nextElementSibling.tagName).toBe('H1');
  });
  it('uses one main landmark and no own header or nav', () => {
    const root = build();
    expect(root.querySelectorAll('main').length).toBe(1);
    expect(root.querySelector('header')).toBeNull();
    expect(root.querySelector('nav')).toBeNull();
    expect(root.querySelector('footer')).toBeNull();
  });
  it('each item has image and visible caption', () => {
    const root = build();
    const figs = root.querySelectorAll('figure');
    expect(figs.length).toBe(6);
    figs.forEach((f) => {
      expect(f.querySelector('img')).not.toBeNull();
      expect(f.querySelector('figcaption').textContent.length).toBeGreaterThan(0);
    });
  });
  it('first items eager, rest lazy', () => {
    const imgs = [...build().querySelectorAll('img')];
    expect(imgs.slice(0, 3).every((i) => i.getAttribute('loading') === 'eager')).toBe(true);
    expect(imgs.slice(3).every((i) => i.getAttribute('loading') === 'lazy')).toBe(true);
  });
  it('below-fold images lazy with width and height', () => {
    const imgs = [...build().querySelectorAll('img')].slice(3);
    imgs.forEach((i) => {
      expect(i.getAttribute('loading')).toBe('lazy');
      expect(i.getAttribute('width')).toBe('240');
      expect(i.getAttribute('height')).toBe('240');
    });
  });
  it('images have meaningful alt text', () => {
    build().querySelectorAll('img').forEach((i) => {
      expect(i.getAttribute('alt').length).toBeGreaterThan(10);
    });
  });
  it('images are local only', () => {
    build().querySelectorAll('img').forEach((i) => {
      expect(isLocalImagePath(i.getAttribute('src'))).toBe(true);
    });
  });
  it('home link goes home', () => {
    const a = build().querySelector('a');
    expect(a.textContent).toBe('Back to home');
    expect(a.getAttribute('href')).toBe('index.html');
  });
  it('status message shown', () => {
    const s = build().querySelector('[role="status"]');
    expect(s.textContent).toBe('6 flowers shown.');
  });
  it('broken image shows fallback and updates status', () => {
    const root = build();
    root.querySelector('img').dispatchEvent(new Event('error'));
    expect(root.querySelectorAll('img').length).toBe(5);
    expect(root.querySelector('.gallery-fallback').textContent).toContain('Image unavailable');
    expect(root.querySelector('[role="status"]').textContent).toBe('5 flowers shown.');
  });
  it('all broken shows empty message', () => {
    const root = build();
    root.querySelectorAll('img').forEach((i) => i.dispatchEvent(new Event('error')));
    expect(root.querySelector('[role="status"]').textContent).toBe('No flowers to show right now.');
  });
});
