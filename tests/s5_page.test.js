import { describe, it, expect } from 'vitest';
import { evaluatePush, evaluateMerge, createPreview } from '../src/s5_rules.js';
import { mount } from '../src/s5_page.js';

function setup() {
  const root = document.createElement('div');
  document.body.appendChild(root);
  mount(root);
  return root;
}
function byLabel(root, text) {
  const l = [...root.querySelectorAll('label')].find((x) => x.textContent === text);
  return root.querySelector('#' + l.getAttribute('for'));
}
function btn(root, text) {
  return [...root.querySelectorAll('button')].find((b) => b.textContent === text);
}

describe('logic', () => {
  it('refuses direct push to main', () => {
    expect(evaluatePush({ branch: 'main', direct: true }).allowed).toBe(false);
  });
  it('allows direct push to other branch and PR merge to main', () => {
    expect(evaluatePush({ branch: 'feature', direct: true }).allowed).toBe(true);
    expect(evaluatePush({ branch: 'main', direct: false }).allowed).toBe(true);
  });
  it('rejects empty branch', () => {
    expect(() => evaluatePush({ branch: ' ', direct: true })).toThrow();
  });
  it('blocks merge without approval', () => {
    const r = evaluateMerge({ approvals: 0, checks: 'passing', changesRequested: false, unreviewedChanges: false });
    expect(r.allowed).toBe(false);
  });
  it('blocks failing checks and unreviewed changes', () => {
    const r = evaluateMerge({ approvals: 1, checks: 'failing', changesRequested: false, unreviewedChanges: true });
    expect(r.reasons.length).toBe(2);
  });
  it('allows approved passing merge', () => {
    expect(evaluateMerge({ approvals: 2, checks: 'passing', changesRequested: false, unreviewedChanges: false }).allowed).toBe(true);
  });
  it('validates merge input', () => {
    expect(() => evaluateMerge({ approvals: -1, checks: 'passing' })).toThrow();
    expect(() => evaluateMerge({ approvals: 1, checks: 'x' })).toThrow();
  });
  it('creates preview', () => {
    expect(createPreview(7).url).toContain('vercel.app');
    expect(() => createPreview(0)).toThrow();
  });
});

describe('page', () => {
  it('starts with h1', () => {
    expect(setup().firstElementChild.tagName).toBe('H1');
  });
  it('refuses direct push to main', () => {
    const root = setup();
    btn(root, 'Attempt push').click();
    const a = root.querySelector('[role=alert]');
    expect(a.textContent).toContain('refused');
  });
  it('allows push via PR', () => {
    const root = setup();
    const m = byLabel(root, 'Push type');
    m.value = 'pr';
    m.dispatchEvent(new Event('change'));
    btn(root, 'Attempt push').click();
    expect(root.querySelector('[role=status]').textContent).toBe('Push allowed.');
  });
  it('shows error for empty branch', () => {
    const root = setup();
    byLabel(root, 'Branch').value = '';
    btn(root, 'Attempt push').click();
    expect(root.querySelector('[role=alert]').textContent).toContain('required');
  });
  it('blocks merge without approval', () => {
    const root = setup();
    btn(root, 'Attempt merge').click();
    expect(root.querySelector('[role=alert]').textContent).toContain('approving review');
  });
  it('blocks failing checks even with approval', () => {
    const root = setup();
    byLabel(root, 'Approving reviews').value = '1';
    byLabel(root, 'Required checks').value = 'failing';
    btn(root, 'Attempt merge').click();
    expect(root.querySelector('[role=alert]').textContent).toContain('checks');
  });
  it('allows merge when reviewed and passing', () => {
    const root = setup();
    byLabel(root, 'Approving reviews').value = '1';
    byLabel(root, 'Required checks').value = 'passing';
    btn(root, 'Attempt merge').click();
    expect(root.textContent).toContain('Merge allowed');
  });
  it('creates preview when PR opened', () => {
    const root = setup();
    byLabel(root, 'Pull request number').value = '12';
    btn(root, 'Open pull request').click();
    expect(root.textContent).toContain('https://preview-pr-12.vercel.app');
  });
  it('errors on invalid PR number', () => {
    const root = setup();
    byLabel(root, 'Pull request number').value = '0';
    btn(root, 'Open pull request').click();
    expect(root.querySelector('[role=alert]')).not.toBeNull();
  });
});
