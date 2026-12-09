import { describe, it, expect } from 'vitest';
import { parseWidth, checkWidth, breakpointForWidth, columnsForWidth, gridTemplate, contentWidth, describeLayout } from '../src/s4_layout.js';
import { mount } from '../src/s4_page.js';

describe('logic', () => {
  it('column count adapts at the breakpoints', () => {
    expect(columnsForWidth(320)).toBe(1);
    expect(columnsForWidth(639)).toBe(1);
    expect(columnsForWidth(640)).toBe(2);
    expect(columnsForWidth(1023)).toBe(2);
    expect(columnsForWidth(1024)).toBe(3);
    expect(columnsForWidth(2560)).toBe(3);
  });
  it('names breakpoints', () => {
    expect(breakpointForWidth(375)).toBe('mobile');
    expect(breakpointForWidth(768)).toBe('tablet');
    expect(breakpointForWidth(1440)).toBe('desktop');
  });
  it('rejects widths below 320 and non-numbers', () => {
    expect(() => checkWidth(319)).toThrow(RangeError);
    expect(() => checkWidth(NaN)).toThrow(RangeError);
    expect(() => parseWidth('')).toThrow(RangeError);
    expect(() => parseWidth('abc')).toThrow(RangeError);
    expect(parseWidth(' 480 ')).toBe(480);
  });
  it('content never exceeds viewport or 1200', () => {
    expect(contentWidth(320)).toBe(320);
    expect(contentWidth(3000)).toBe(1200);
  });
  it('grid template and description', () => {
    expect(gridTemplate(2)).toBe('repeat(2, minmax(0, 1fr))');
    expect(() => gridTemplate(0)).toThrow(RangeError);
    expect(describeLayout(800)).toBe('Width 800px: tablet, 2 columns');
    expect(describeLayout(320)).toBe('Width 320px: mobile, 1 column');
  });
});

describe('page', () => {
  function setup() {
    const root = document.createElement('div');
    document.body.appendChild(root);
    mount(root);
    return root;
  }
  function apply(root, v) {
    const input = root.querySelector('#s4-width');
    input.value = v;
    input.dispatchEvent(new Event('input', { bubbles: true }));
    const b = [...root.querySelectorAll('button')].find((x) => x.textContent === 'Apply width');
    b.click();
  }
  it('has heading, label, nav and gallery', () => {
    const root = setup();
    expect(root.querySelector('h1').textContent).toBeTruthy();
    expect(root.querySelector('label[for="s4-width"]').textContent).toBe('Viewport width (px)');
    expect(root.querySelectorAll('nav a').length).toBe(2);
    expect(root.querySelectorAll('ul[aria-label="Gallery"] li').length).toBe(6);
  });
  it('gallery columns adapt to width', () => {
    const root = setup();
    const grid = root.querySelector('ul');
    const status = root.querySelector('[role="status"]');
    apply(root, '320');
    expect(grid.style.gridTemplateColumns).toBe(gridTemplate(1));
    expect(status.textContent).toBe('Width 320px: mobile, 1 column');
    apply(root, '800');
    expect(grid.dataset.columns).toBe('2');
    expect(status.textContent).toBe(describeLayout(800));
    apply(root, '1400');
    expect(grid.dataset.columns).toBe('3');
  });
  it('preview never wider than viewport', () => {
    const root = setup();
    const frame = root.querySelector('.s4-frame');
    apply(root, '320');
    expect(frame.style.width).toBe('320px');
    apply(root, '2000');
    expect(frame.style.width).toBe('1200px');
  });
  it('shows an error for invalid widths and clears it', () => {
    const root = setup();
    const alert = root.querySelector('[role="alert"]');
    apply(root, '200');
    expect(alert.textContent).toBe('Width must be at least 320px');
    apply(root, '');
    expect(alert.textContent).toBe('Enter a width in pixels');
    apply(root, '500');
    expect(alert.textContent).toBe('');
  });
});
