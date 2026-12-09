import { describe, it, expect, beforeEach } from 'vitest';
import { mount } from '../src/s9_page.js';

let root;
function byLabel(text) {
  const l = Array.from(root.querySelectorAll('label')).find((x) => x.textContent === text);
  return root.querySelector('#' + l.getAttribute('for'));
}
function btn(text) {
  return Array.from(root.querySelectorAll('button')).find((b) => b.textContent === text);
}
function set(text, value) {
  const e = byLabel(text);
  e.value = value;
  e.dispatchEvent(new Event('input', { bubbles: true }));
  e.dispatchEvent(new Event('change', { bubbles: true }));
}
function mfa(on) {
  const e = byLabel('Multi-factor authentication enabled');
  e.checked = on;
  e.dispatchEvent(new Event('change', { bubbles: true }));
}
const text = (id) => root.querySelector('#' + id).textContent;

beforeEach(() => {
  root = document.createElement('div');
  mount(root);
});

describe('access controls page', () => {
  it('starts with an h1', () => {
    expect(root.querySelector('h1').textContent).toBe('Repository access controls');
  });
  it('shows least-privilege permissions per role', () => {
    expect(text('s9-perms')).toContain('read');
    expect(text('s9-perms')).not.toContain('push-feature-branch');
    set('Role', 'write');
    expect(text('s9-perms')).toContain('push-feature-branch');
    expect(text('s9-perms')).not.toContain('manage-branch-protection');
  });
  it('refuses direct push to main', () => {
    set('Account name', 'sam');
    set('Role', 'write');
    mfa(true);
    set('Branch name', 'main');
    btn('Try push').click();
    expect(text('s9-push-result')).toContain('direct pushes to main');
  });
  it('allows write role with MFA to push a feature branch', () => {
    set('Account name', 'sam');
    set('Role', 'write');
    mfa(true);
    set('Branch name', 'feature');
    btn('Try push').click();
    expect(text('s9-push-result')).toContain('Allowed');
  });
  it('refuses push without MFA', () => {
    set('Account name', 'sam');
    set('Role', 'write');
    set('Branch name', 'feature');
    btn('Try push').click();
    expect(text('s9-push-result')).toContain('multi-factor');
  });
  it('requires a review to merge content', () => {
    set('Account name', 'sam');
    set('Role', 'write');
    mfa(true);
    set('Change type', 'content');
    set('Pull request author', 'ann');
    btn('Try merge').click();
    expect(text('s9-merge-result')).toContain('review');
    expect(text('s9-merge-result')).toContain('Refused');
    set('Reviewers who approved (comma separated)', 'bob');
    btn('Try merge').click();
    expect(text('s9-merge-result')).toContain('Allowed');
  });
  it('requires a review to merge image metadata and ignores self approval', () => {
    set('Account name', 'sam');
    set('Role', 'write');
    mfa(true);
    set('Change type', 'image-metadata');
    set('Pull request author', 'ann');
    set('Reviewers who approved (comma separated)', 'ann');
    btn('Try merge').click();
    expect(text('s9-merge-result')).toContain('Refused');
  });
  it('refuses merge for read role even if approved', () => {
    set('Account name', 'sam');
    mfa(true);
    set('Pull request author', 'ann');
    set('Reviewers who approved (comma separated)', 'bob');
    btn('Try merge').click();
    expect(text('s9-merge-result')).toContain('no write access');
  });
  it('shows an alert when account name is missing', () => {
    btn('Try push').click();
    expect(root.querySelector('[role=alert]').textContent).toBe('Enter an account name.');
  });
  it('shows an alert when author is missing', () => {
    set('Account name', 'sam');
    btn('Try merge').click();
    expect(root.querySelector('[role=alert]').textContent).toContain('author');
  });
});
