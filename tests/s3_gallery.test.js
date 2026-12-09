import { describe, it, expect, beforeEach } from 'vitest';
import { getFlowers, columnsForWidth, altText } from '../src/s3_flowers.js';
import { mount } from '../src/s3_page.js';

describe('logic', () => {
  it('returns several flowers with names', () => {
    const f = getFlowers();
    expect(f.length).toBeGreaterThan(1);
    f.forEach((x) => expect(x.name.length).toBeGreaterThan(0));
  });
  it('columns adjust from 320 to 1920', () => {
    expect(columnsForWidth(320)).toBe(1);
    expect(columnsForWidth(599)).toBe(1);
    expect(columnsForWidth(600)).toBe(2);
    expect(columnsForWidth(900)).toBe(3);
    expect(columnsForWidth(1280)).toBe(4);
    expect(columnsForWidth(1920)).toBe(4);
  });
  it('rejects bad widths', () => {
    expect(() => columnsForWidth(-1)).toThrow(TypeError);
    expect(() => columnsForWidth(NaN)).toThrow(TypeError);
    expect(() => columnsForWidth('5')).toThrow(TypeError);
  });
  it('altText combines and validates', () => {
    expect(altText({ name: 'A', description: 'b' })).toBe('A: b');
    expect(() => altText({ name: '', description: 'b' })).toThrow(TypeError);
    expect(() => altText(null)).toThrow(TypeError);
  });
});

describe('page', () => {
  let root;
  beforeEach(() => {
    document.body.textContent = '';
    root = document.createElement('div');
    document.body.appendChild(root);
  });
  it('has h1 and a grid of captioned flowers', () => {
    mount(root);
    expect(root.querySelector('h1').textContent).toBe('Flower Gallery');
    const figs = root.querySelectorAll('figure');
    expect(figs.length).toBe(getFlowers().length);
    figs.forEach((fig) => {
      expect(fig.querySelector('figcaption').textContent.length).toBeGreaterThan(0);
      expect(fig.querySelector('svg')).not.toBeNull();
    });
  });
  it('each svg has a text alternative', () => {
    mount(root);
    root.querySelectorAll('svg').forEach((s) => {
      expect(s.getAttribute('role')).toBe('img');
      const id = s.getAttribute('aria-labelledby');
      const t = root.querySelector('[id="' + id + '"]');
      expect(t.textContent.length).toBeGreaterThan(5);
    });
  });
  it('links to home', () => {
    mount(root);
    const a = root.querySelector('nav a');
    expect(a.textContent).toBe('Home');
    expect(a.getAttribute('href')).toBe('./index.html');
  });
  it('column count follows resize', () => {
    mount(root);
    const grid = root.querySelector('ul');
    const status = root.querySelector('[role="status"]');
    const cases = [[320, '1'], [700, '2'], [1000, '3'], [1920, '4']];
    cases.forEach(([w, c]) => {
      window.innerWidth = w;
      window.dispatchEvent(new Event('resize'));
      expect(grid.getAttribute('data-columns')).toBe(c);
      expect(grid.style.gridTemplateColumns).toContain('repeat(' + c);
      expect(status.textContent).toContain(c + ' column');
    });
  });
  it('svg scales via viewBox without fixed size', () => {
    mount(root);
    const s = root.querySelector('svg');
    expect(s.getAttribute('viewBox')).toBe('0 0 100 100');
    expect(s.getAttribute('width')).toBeNull();
  });
});
