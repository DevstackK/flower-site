import { describe, it, expect } from 'vitest';
import { mount } from '../src/s3_page.js';

function setup() {
  const root = document.createElement('div');
  document.body.appendChild(root);
  mount(root);
  return root;
}
function btn(root, text) {
  return [...root.querySelectorAll('button')].find((b) => b.textContent === text);
}
function cols(root) {
  return root.querySelector('ul').getAttribute('data-columns');
}

describe('responsive gallery page', () => {
  it('starts with an h1 and labelled input', () => {
    const root = setup();
    expect(root.querySelector('h1').textContent.length).toBeGreaterThan(0);
    const label = root.querySelector('label[for="s3-width"]');
    expect(label).not.toBeNull();
    const input = root.querySelector('#s3-width');
    expect(input.min).toBe('200');
    expect(input.max).toBe('3000');
    expect(input.getAttribute('aria-describedby')).toContain('s3-error');
    expect(root.querySelectorAll('li')).toHaveLength(6);
    expect(root.querySelector('header, nav')).toBeNull();
  });
  it('preset buttons set width', () => {
    const root = setup();
    btn(root, 'Mobile 320px').click();
    expect(root.querySelector('#s3-width').value).toBe('320');
    expect(cols(root)).toBe('1');
    btn(root, 'Tablet 768px').click();
    expect(cols(root)).toBe('2');
    btn(root, 'Desktop 1280px').click();
    expect(cols(root)).toBe('3');
    expect(root.querySelector('[role=status]').textContent).toContain('desktop');
  });
  it('adjusts columns to width', () => {
    const root = setup();
    const input = root.querySelector('#s3-width');
    input.value = '900';
    input.dispatchEvent(new Event('change', { bubbles: true }));
    expect(cols(root)).toBe('2');
    expect(root.querySelector('ul').style.gridTemplateColumns).toContain('repeat(2');
  });
  it('shows an error for invalid width and keeps layout', () => {
    const root = setup();
    btn(root, 'Tablet 768px').click();
    const input = root.querySelector('#s3-width');
    input.value = '3';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    expect(root.querySelector('[role=alert]').textContent).toBe('');
    input.dispatchEvent(new Event('change', { bubbles: true }));
    const alert = root.querySelector('[role=alert]');
    expect(alert.textContent).toContain('Error');
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(input.nextElementSibling).toBe(alert);
    expect(cols(root)).toBe('2');
    btn(root, 'Mobile 320px').click();
    expect(alert.textContent).toBe('');
    expect(input.hasAttribute('aria-invalid')).toBe(false);
  });
  it('images scale via viewBox and have labels', () => {
    const root = setup();
    const svgs = root.querySelectorAll('svg');
    expect(svgs).toHaveLength(6);
    svgs.forEach((s) => {
      expect(s.getAttribute('viewBox')).toBe('0 0 100 100');
      expect(s.getAttribute('role')).toBe('img');
      expect(s.getAttribute('aria-label')).toContain('illustration');
    });
  });
  it('keyboard-operable navigation filters gallery', () => {
    const root = setup();
    const spring = btn(root, 'Spring');
    expect(spring.tagName).toBe('BUTTON');
    spring.click();
    expect(root.querySelectorAll('li')).toHaveLength(2);
    expect(btn(root, 'Spring').getAttribute('aria-pressed')).toBe('true');
    expect(btn(root, 'All').getAttribute('aria-pressed')).toBe('false');
    btn(root, 'All').click();
    expect(root.querySelectorAll('li')).toHaveLength(6);
  });
  it('puts the preview in a focusable labelled scroll region', () => {
    const root = setup();
    const region = root.querySelector('[role=region]');
    expect(region.getAttribute('tabindex')).toBe('0');
    expect(region.getAttribute('aria-label')).toBe('Gallery preview');
  });
});
