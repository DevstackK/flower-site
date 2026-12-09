import { describe, it, expect, beforeEach } from 'vitest';
import { mount } from '../src/s4_page.js';

let root;
function field(label) {
  const l = [...root.querySelectorAll('label')].find((x) => x.textContent.startsWith(label));
  return root.querySelector('#' + l.htmlFor);
}
function setv(label, v) {
  const e = field(label);
  e.value = v;
  e.dispatchEvent(new Event('input', { bubbles: true }));
}
function fillGood() {
  setv('Built media', JSON.stringify([{ name: 'hero', width: 10, height: 10, belowFold: true, loading: 'lazy' }]));
  setv('Axe results', JSON.stringify([{ name: 'home', violations: [] }, { name: 'about', violations: [] }]));
  setv('Dependencies', '{"a":"1.0.0"}');
  setv('Lockfile', '{"a":"1.0.0"}');
  setv('Known vulnerabilities', '[]');
  setv('Lighthouse', '95');
  const c = field('Build runs');
  c.checked = true;
  c.dispatchEvent(new Event('change', { bubbles: true }));
}
function run() {
  [...root.querySelectorAll('button')].find((b) => b.textContent === 'Run build checks').click();
}
const status = () => root.querySelector('[role=status]').textContent;
const alertText = () => root.querySelector('[role=alert]').textContent;

describe('page', () => {
  beforeEach(() => {
    root = document.createElement('div');
    mount(root);
  });
  it('starts with h1', () => {
    expect(root.querySelector('h1').textContent).toBe('Build quality gate');
  });
  it('passes with good input', () => {
    fillGood();
    run();
    expect(status()).toContain('Build passed');
    expect(alertText()).toBe('');
  });
  it('fails on low performance score', () => {
    fillGood();
    setv('Lighthouse', '89');
    run();
    expect(status()).toContain('Build failed');
    expect(status()).toContain('Performance score 89 is below 90');
  });
  it('fails on serious axe violation', () => {
    fillGood();
    setv('Axe results', JSON.stringify([{ name: 'home', violations: [] }, { name: 'about', violations: [{ id: 'color-contrast', impact: 'serious' }] }]));
    run();
    expect(status()).toContain('about: serious violation color-contrast');
  });
  it('fails on missing image size and non-lazy media', () => {
    fillGood();
    setv('Built media', JSON.stringify([{ name: 'pic', belowFold: true, loading: 'eager' }]));
    run();
    expect(status()).toContain('pic: missing declared width and height');
    expect(status()).toContain('pic: below-the-fold media must use lazy loading');
  });
  it('fails on unpinned dependency and non-isolated build', () => {
    fillGood();
    setv('Dependencies', '{"a":"^1.0.0"}');
    const c = field('Build runs');
    c.checked = false;
    run();
    expect(status()).toContain('a: unpinned version ^1.0.0');
    expect(status()).toContain('Build is not running in an isolated environment');
  });
  it('fails on known vulnerability', () => {
    fillGood();
    setv('Known vulnerabilities', '[{"name":"a","version":"1.0.0"}]');
    run();
    expect(status()).toContain('a: known vulnerability');
  });
  it('shows an alert for invalid JSON', () => {
    fillGood();
    setv('Built media', '{bad');
    run();
    expect(alertText()).toBe('Error: Built media is not valid JSON');
    expect(status()).toBe('');
  });
  it('shows an alert for empty score', () => {
    fillGood();
    setv('Lighthouse', '');
    run();
    expect(alertText()).toContain('Score must be a number from 0 to 100');
  });
});
