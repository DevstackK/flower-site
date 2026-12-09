import { describe, it, expect } from 'vitest';
import { rolePermissions, hasWriteRole, attemptPush, attemptMerge, parseApprovers } from '../src/s9_access.js';

const u = (role, mfa = true, name = 'sam') => ({ name, role, mfa });

describe('roles', () => {
  it('gives read role only read', () => {
    expect(rolePermissions('read')).toEqual(['read']);
  });
  it('does not give write role protection management', () => {
    expect(rolePermissions('write')).not.toContain('manage-branch-protection');
    expect(rolePermissions('admin')).toContain('manage-branch-protection');
  });
  it('rejects unknown role', () => {
    expect(() => rolePermissions('root')).toThrow(TypeError);
    expect(() => rolePermissions('toString')).toThrow(TypeError);
  });
  it('detects write role', () => {
    expect(hasWriteRole('read')).toBe(false);
    expect(hasWriteRole('write')).toBe(true);
  });
});

describe('attemptPush', () => {
  it('refuses direct push to main for every role', () => {
    for (const r of ['read', 'write', 'maintain', 'admin']) {
      const d = attemptPush(u(r), 'main');
      expect(d.allowed).toBe(false);
      expect(d.reason).toContain('direct pushes to main');
    }
  });
  it('refuses main with surrounding spaces', () => {
    expect(attemptPush(u('admin'), ' main ').allowed).toBe(false);
  });
  it('allows write role with MFA on a feature branch', () => {
    expect(attemptPush(u('write'), 'feature-x').allowed).toBe(true);
  });
  it('refuses read role on feature branch', () => {
    expect(attemptPush(u('read'), 'feature-x').allowed).toBe(false);
  });
  it('refuses without MFA', () => {
    const d = attemptPush(u('write', false), 'feature-x');
    expect(d.allowed).toBe(false);
    expect(d.reason).toContain('multi-factor');
  });
  it('throws on bad input', () => {
    expect(() => attemptPush(u('write'), '')).toThrow(TypeError);
    expect(() => attemptPush(null, 'x')).toThrow(TypeError);
    expect(() => attemptPush(u('nope'), 'x')).toThrow(TypeError);
  });
});

describe('attemptMerge', () => {
  const pr = (kind, approvals, author = 'ann') => ({ author, kind, approvals });
  it('requires one review for content', () => {
    expect(attemptMerge(u('write'), pr('content', [])).allowed).toBe(false);
    expect(attemptMerge(u('write'), pr('content', ['bob'])).allowed).toBe(true);
  });
  it('requires one review for image metadata', () => {
    expect(attemptMerge(u('write'), pr('image-metadata', [])).allowed).toBe(false);
    expect(attemptMerge(u('write'), pr('image-metadata', ['bob'])).allowed).toBe(true);
  });
  it('does not count the author approving own PR', () => {
    const d = attemptMerge(u('write'), pr('content', ['ANN']));
    expect(d.allowed).toBe(false);
    expect(d.validApprovals).toBe(0);
  });
  it('refuses without write role or MFA even when approved', () => {
    expect(attemptMerge(u('read'), pr('content', ['bob'])).allowed).toBe(false);
    expect(attemptMerge(u('write', false), pr('image-metadata', ['bob'])).allowed).toBe(false);
  });
  it('throws on invalid pr', () => {
    expect(() => attemptMerge(u('write'), pr('video', []))).toThrow(TypeError);
    expect(() => attemptMerge(u('write'), null)).toThrow(TypeError);
  });
});

describe('parseApprovers', () => {
  it('trims, drops blanks and duplicates', () => {
    expect(parseApprovers(' a, b,,A ')).toEqual(['a', 'b']);
    expect(parseApprovers('')).toEqual([]);
  });
  it('throws on non-string', () => {
    expect(() => parseApprovers(3)).toThrow(TypeError);
  });
});
