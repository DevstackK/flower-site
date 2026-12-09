import { describe, it, expect } from 'vitest';
import { checkMedia, checkAxe, checkLighthouse, checkDependencies, runChecks } from '../src/s4_logic.js';

describe('checkMedia', () => {
  it('passes with dimensions and lazy below the fold', () => {
    expect(checkMedia([{ name: 'a', width: 10, height: 5, belowFold: true, loading: 'lazy' }, { name: 'b', width: 1, height: 1, belowFold: false, loading: 'eager' }]).ok).toBe(true);
  });
  it('fails on missing dimensions', () => {
    const r = checkMedia([{ name: 'a', width: 0, height: 5, belowFold: false }]);
    expect(r.ok).toBe(false);
    expect(r.problems[0]).toBe('a: missing declared width and height');
  });
  it('fails below the fold without lazy', () => {
    expect(checkMedia([{ name: 'a', width: 1, height: 1, belowFold: true, loading: 'eager' }]).problems).toEqual(['a: below-the-fold media must use lazy loading']);
  });
  it('throws on non-array', () => {
    expect(() => checkMedia({})).toThrow(TypeError);
  });
});

describe('checkAxe', () => {
  it('passes with minor and moderate only', () => {
    expect(checkAxe([{ name: 'home', violations: [{ id: 'x', impact: 'minor' }, { id: 'y', impact: 'moderate' }] }, { name: 'two', violations: [] }]).ok).toBe(true);
  });
  it('fails on serious or critical on either page', () => {
    const r = checkAxe([{ name: 'home', violations: [] }, { name: 'two', violations: [{ id: 'label', impact: 'critical' }] }]);
    expect(r.ok).toBe(false);
    expect(r.problems).toEqual(['two: critical violation label']);
    expect(checkAxe([{ name: 'home', violations: [{ id: 'q', impact: 'serious' }] }]).ok).toBe(false);
  });
  it('throws on bad input', () => {
    expect(() => checkAxe([])).toThrow(TypeError);
    expect(() => checkAxe([{ name: 'a' }])).toThrow(TypeError);
  });
});

describe('checkLighthouse', () => {
  it('boundary 90 passes, 89 fails', () => {
    expect(checkLighthouse(90).ok).toBe(true);
    const r = checkLighthouse(89);
    expect(r.ok).toBe(false);
    expect(r.problems).toEqual(['Performance score 89 is below 90']);
  });
  it('throws out of range or NaN', () => {
    expect(() => checkLighthouse(101)).toThrow(RangeError);
    expect(() => checkLighthouse(NaN)).toThrow(RangeError);
    expect(() => checkLighthouse(-1)).toThrow(RangeError);
  });
});

describe('checkDependencies', () => {
  it('passes when pinned, locked, clean, isolated', () => {
    expect(checkDependencies({ a: '1.2.3' }, { a: '1.2.3' }, [], true).ok).toBe(true);
  });
  it('fails on unpinned', () => {
    const r = checkDependencies({ a: '^1.2.3' }, { a: '1.2.3' }, [], true);
    expect(r.problems).toContain('a: unpinned version ^1.2.3');
  });
  it('fails when missing from or mismatching lockfile', () => {
    expect(checkDependencies({ a: '1.0.0' }, {}, [], true).problems).toContain('a: not in lockfile');
    expect(checkDependencies({ a: '1.0.0' }, { a: '1.0.1' }, [], true).ok).toBe(false);
  });
  it('fails on known vulnerability', () => {
    expect(checkDependencies({ a: '1.0.0' }, { a: '1.0.0' }, [{ name: 'a', version: '1.0.0' }], true).problems).toEqual(['a: known vulnerability']);
  });
  it('fails when not isolated', () => {
    expect(checkDependencies({}, {}, [], false).problems).toEqual(['Build is not running in an isolated environment']);
  });
  it('throws on bad types', () => {
    expect(() => checkDependencies([], {}, [], true)).toThrow(TypeError);
    expect(() => checkDependencies({}, {}, null, true)).toThrow(TypeError);
  });
});

describe('runChecks', () => {
  const good = { media: [], axe: [{ name: 'h', violations: [] }], score: 95, deps: {}, lock: {}, advisories: [], isolated: true };
  it('passes overall', () => {
    const r = runChecks(good);
    expect(r.ok).toBe(true);
    expect(r.sections).toHaveLength(4);
  });
  it('fails overall if one fails', () => {
    expect(runChecks({ ...good, score: 50 }).ok).toBe(false);
  });
});
