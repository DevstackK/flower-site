import { describe, it, expect, beforeEach } from 'vitest';
import { getFlowers, validateFlower, captionFor, petalAngles } from '../src/s3_flowers.js';
import { mount, renderFigure } from '../src/s3_page.js';

describe('logic', () => {
  it('returns multiple valid flowers with unique names', () => {
    const f = getFlowers();
    expect(f.length).toBeGreaterThan(1);
    f.forEach((x) => expect(validateFlower(x)).toBe(true));
    expect(new Set(f.map((x) => x.name)).size).toBe(f.length);
  });
  it('rejects invalid flowers', () => {
    const ok = getFlowers()[0];
    expect(() => validateFlower(null)).toThrow(TypeError);
    expect(() => validateFlower({ ...ok, name: ' ' })).toThrow();
    expect(() => validateFlower({ ...ok, petals: 2 })).toThrow();
    expect(() => validateFlower({ ...ok, petals: 3.5 })).toThrow();
    expect(() => validateFlower({ ...ok, petalColor: 'red' })).toThrow();
    expect(() => validateFlower({ ...ok, centerColor: 'url(http://x)' })).toThrow();
  });
  it('captionFor trims and throws without name', () => {
    expect(captionFor({ name: ' Rose ' })).toBe('Rose');
    expect(() => captionFor({})).toThrow();
  });
  it('petalAngles spaces evenly and validates', () => {
    expect(petalAngles(4)).toEqual([0, 90, 180, 270]);
    expect(() => petalAngles(0)).toThrow();
    expect(() => petalAngles(1.5)).toThrow();
  });
});

describe('page', () => {
  let root;
  beforeEach(() => {
    root = document.createElement('div');
    mount(root);
  });
  it('starts with an h1', () => {
    expect(root.querySelector('h1').textContent).toBe('Flower gallery');
  });
  it('shows several flowers in a grid, each with a caption naming it', () => {
    const flowers = getFlowers();
    const figs = root.querySelectorAll('ul.gallery-grid figure');
    expect(figs.length).toBe(flowers.length);
    expect(figs.length).toBeGreaterThan(1);
    figs.forEach((fig, i) => {
      expect(fig.querySelector('figcaption').textContent).toBe(flowers[i].name);
      const img = fig.querySelector('svg[role="img"]');
      expect(img.getAttribute('aria-label')).toBe(flowers[i].name);
    });
  });
  it('announces the count in a status', () => {
    expect(root.querySelector('[role="status"]').textContent).toBe('Showing ' + getFlowers().length + ' flowers');
  });
  it('needs no external files or network', () => {
    expect(root.querySelectorAll('img').length).toBe(0);
    expect(root.querySelectorAll('[src]').length).toBe(0);
    expect(root.querySelectorAll('[href]').length).toBe(0);
    expect(root.querySelectorAll('svg').length).toBe(getFlowers().length);
  });
  it('keeps layout with caption when an image cannot be drawn', () => {
    const fig = renderFigure({ name: 'Broken', petals: 0, petalColor: 'x', centerColor: 'y' });
    expect(fig.querySelector('.flower-frame')).not.toBeNull();
    expect(fig.querySelector('.flower-fallback').textContent).toBe('Image unavailable');
    expect(fig.querySelector('figcaption').textContent).toBe('Broken');
  });
  it('handles a completely invalid flower', () => {
    const fig = renderFigure({});
    expect(fig.querySelector('.flower-fallback')).not.toBeNull();
    expect(fig.querySelector('figcaption').textContent).toBe('Untitled flower');
  });
});
