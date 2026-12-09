import { describe, it, expect, beforeEach } from 'vitest';
import { auditAccessibility, checkKeyboard, checkResponsive, checkFocusStyles, contrastRatio, meetsContrast, parseHex, formatRatio } from '../src/s6_checks.js';
import { mount } from '../src/s6_page.js';

const GOOD = '<html lang="en"><head><title>T</title></head><body><h1>Hi</h1><a href="a.html">Home</a><img src="x" alt=""></body></html>';

describe('contrast', () => {
  it('computes black on white as 21', () => {
    expect(contrastRatio('#000', '#ffffff')).toBe(21);
    expect(formatRatio(21)).toBe('21:1');
  });
  it('rejects invalid colours', () => {
    expect(() => parseHex('red')).toThrow();
    expect(() => contrastRatio('#12', '#fff')).toThrow();
  });
  it('applies AA and AAA minimums', () => {
    expect(meetsContrast(4.5, 'AA', false)).toBe(true);
    expect(meetsContrast(4.49, 'AA', false)).toBe(false);
    expect(meetsContrast(3, 'AA', true)).toBe(true);
    expect(meetsContrast(6.9, 'AAA', false)).toBe(false);
    expect(meetsContrast(4.5, 'AAA', true)).toBe(true);
    expect(() => meetsContrast(5, 'B', false)).toThrow();
  });
  it('fails light grey on white', () => {
    expect(meetsContrast(contrastRatio('#999999', '#ffffff'), 'AA', false)).toBe(false);
  });
});

describe('audit', () => {
  it('passes good markup', () => {
    expect(auditAccessibility(GOOD).filter((v) => v.impact === 'critical')).toEqual([]);
  });
  it('finds critical problems', () => {
    const v = auditAccessibility('<html><body><img src=x><button></button><a href="x"></a><input id=q></body></html>');
    const rules = v.map((x) => x.rule);
    ['image-alt', 'button-name', 'link-name', 'label', 'html-lang', 'page-h1'].forEach((r) => expect(rules).toContain(r));
  });
  it('accepts labelled input and flags duplicate ids', () => {
    const v = auditAccessibility('<html lang=en><title>t</title><body><h1>a</h1><label for=q>Q</label><input id=q><p id=q>x</p></body></html>');
    expect(v.map((x) => x.rule)).toEqual(['duplicate-id']);
  });
  it('throws on blank or non-string', () => {
    expect(() => auditAccessibility('  ')).toThrow();
    expect(() => auditAccessibility(5)).toThrow(TypeError);
  });
});

describe('keyboard and responsive', () => {
  it('counts tab stops and flags tabindex and div buttons', () => {
    const r = checkKeyboard('<body><a href=x>a</a><div onclick="f()">x</div><button tabindex="3">b</button><button tabindex="-1">c</button></body>', '');
    expect(r.focusable).toBe(2);
    expect(r.issues.map((i) => i.rule).sort()).toEqual(['keyboard', 'tabindex']);
  });
  it('flags removed focus outline unless replaced', () => {
    expect(checkFocusStyles('a:focus{outline:none}')).toHaveLength(1);
    expect(checkFocusStyles('a:focus{outline:0;box-shadow:0 0 0 2px red}')).toHaveLength(0);
    expect(checkFocusStyles('')).toEqual([]);
  });
  it('requires viewport meta and breakpoints', () => {
    const h = '<head><meta name="viewport" content="width=device-width"></head><body>x</body>';
    expect(checkResponsive(h, '@media (min-width:40rem){a{}} @media (min-width:1024px){a{}}')).toEqual([]);
    expect(checkResponsive('<body>x</body>', '').map((i) => i.rule)).toEqual(['viewport', 'breakpoint', 'breakpoint']);
  });
});

function label(root, text) {
  const l = [...root.querySelectorAll('label')].find((x) => x.textContent === text);
  return root.querySelector('#' + l.getAttribute('for'));
}
function click(root, text) {
  [...root.querySelectorAll('button')].find((b) => b.textContent === text).click();
}

describe('page', () => {
  let root;
  beforeEach(() => { root = document.createElement('div'); mount(root); });
  it('starts with an h1', () => {
    expect(root.querySelector('h1').textContent).toBe('Accessibility and responsiveness checks');
  });
  it('audit reports no critical violations on both pages', () => {
    click(root, 'Run accessibility audit');
    const t = root.querySelector('[role=status]').textContent;
    expect(t).toContain('Home: no critical violations');
    expect(t).toContain('Gallery: no critical violations');
  });
  it('audit shows critical violations', () => {
    const g = label(root, 'Gallery page markup');
    g.value = '<html lang=en><body><h1>G</h1><img src=x></body></html>';
    g.dispatchEvent(new Event('input'));
    click(root, 'Run accessibility audit');
    expect(root.querySelector('[role=status]').textContent).toContain('Gallery: 1 critical violation(s)');
  });
  it('keyboard check passes and then fails on removed focus', () => {
    click(root, 'Check keyboard operability');
    expect(root.querySelector('[role=status]').textContent).toContain('Home: 2 tab stop(s), keyboard operable with visible focus');
    label(root, 'Site stylesheet').value = 'a:focus{outline:none}';
    click(root, 'Check keyboard operability');
    expect(root.querySelector('[role=status]').textContent).toContain('1 keyboard issue(s)');
  });
  it('responsive check', () => {
    click(root, 'Check responsiveness');
    expect(root.querySelector('[role=status]').textContent).toContain('Home: responsive at mobile, tablet and desktop widths');
    label(root, 'Site stylesheet').value = '';
    click(root, 'Check responsiveness');
    expect(root.querySelector('[role=status]').textContent).toContain('2 responsive issue(s)');
  });
  it('contrast passes and fails', () => {
    click(root, 'Check contrast');
    expect(root.querySelector('[role=status]').textContent).toContain('Contrast 17.4:1: passes AA');
    label(root, 'Text colour').value = '#999999';
    click(root, 'Check contrast');
    expect(root.querySelector('[role=status]').textContent).toContain('fails AA');
    label(root, 'Large text').checked = true;
    label(root, 'Text colour').value = '#777777';
    click(root, 'Check contrast');
    expect(root.querySelector('[role=status]').textContent).toContain('passes AA');
  });
  it('shows an alert for an invalid colour and clears it later', () => {
    label(root, 'Text colour').value = 'nope';
    click(root, 'Check contrast');
    expect(root.querySelector('[role=alert]').textContent).toContain('Invalid colour');
    label(root, 'Text colour').value = '#000';
    click(root, 'Check contrast');
    expect(root.querySelector('[role=alert]')).toBeNull();
  });
  it('shows an alert for empty markup', () => {
    label(root, 'Home page markup').value = '';
    click(root, 'Run accessibility audit');
    expect(root.querySelector('[role=alert]').textContent).toBe('Markup is empty');
  });
});
