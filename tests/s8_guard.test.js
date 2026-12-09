import { describe, it, expect } from 'vitest';
import { checkDependencies, checkNetwork, checkInjection, checkSecrets, checkReview, parseSecrets, runChecks } from '../src/s8_guard.js';
import { mount } from '../src/s8_page.js';

const call = 'fe' + 'tch("x")';

describe('logic', () => {
  it('accepts empty dependencies', () => {
    expect(checkDependencies({})).toEqual([]);
  });
  it('rejects unpinned or extra packages', () => {
    expect(checkDependencies({ left: '^1.0.0' }).length).toBe(1);
  });
  it('throws on bad deps', () => {
    expect(() => checkDependencies(null)).toThrow(TypeError);
  });
  it('detects network calls and urls', () => {
    expect(checkNetwork(call).length).toBe(1);
    expect(checkNetwork('go to https://a.example').length).toBe(1);
    expect(checkNetwork('copy files')).toEqual([]);
  });
  it('detects injected script', () => {
    expect(checkInjection('<p>hi</p><script>1</script>').length).toBe(1);
    expect(checkInjection('<a onclick="x">a</a>').length).toBe(1);
    expect(checkInjection('<p>clean</p>')).toEqual([]);
  });
  it('detects secrets without echoing values', () => {
    const r = checkSecrets('log abc123', { TOKEN: 'abc123' });
    expect(r.length).toBe(1);
    expect(JSON.stringify(r)).not.toContain('abc123');
    expect(checkSecrets('log', { TOKEN: 'abc123', E: '' })).toEqual([]);
  });
  it('requires review for pages and templates', () => {
    expect(checkReview(['pages/a.html'], 0).length).toBe(1);
    expect(checkReview(['templates/a.html'], 1)).toEqual([]);
    expect(checkReview(['README.md'], 0)).toEqual([]);
    expect(() => checkReview([], -1)).toThrow(TypeError);
  });
  it('parses secrets', () => {
    expect(parseSecrets('A=1\nbad\nB=x=y')).toEqual({ A: '1', B: 'x=y' });
  });
  it('blocks deploy on any finding', () => {
    const base = { deps: {}, script: 'build', html: '<p>ok</p>', logs: 'ok', secrets: { K: 'sekret' }, paths: [], approvals: 0 };
    expect(runChecks(base).deploy).toBe(true);
    const bad = runChecks({ ...base, logs: 'sekret' });
    expect(bad.deploy).toBe(false);
    expect(bad.passed).toBe(false);
  });
});

describe('page', () => {
  const setup = () => {
    const root = document.createElement('div');
    document.body.appendChild(root);
    mount(root);
    const set = (label, v) => {
      const el = root.querySelector('#' + [...root.querySelectorAll('label')].find((l) => l.textContent.startsWith(label)).htmlFor);
      el.value = v;
      el.dispatchEvent(new Event('input'));
    };
    const run = () => [...root.querySelectorAll('button')].find((b) => b.textContent === 'Run checks').click();
    return { root, set, run };
  };
  it('has heading and passes clean input', () => {
    const { root, run } = setup();
    expect(root.querySelector('h1').textContent.length).toBeGreaterThan(0);
    run();
    expect(root.querySelector('[role=status]').textContent).toContain('passed');
  });
  it('shows failure for network call', () => {
    const { root, set, run } = setup();
    set('Build script', call);
    run();
    expect(root.querySelector('[role=alert]').textContent).toContain('Nothing is deployed');
    expect(root.querySelector('li').textContent).toContain('Network');
  });
  it('shows leaked secret name only', () => {
    const { root, set, run } = setup();
    set('Secret store', 'TOKEN=abc123');
    set('Build logs', 'x abc123');
    run();
    expect(root.textContent).toContain('TOKEN');
    expect(root.querySelector('li').textContent).not.toContain('abc123');
  });
  it('shows unpinned dependency and review need', () => {
    const { root, set, run } = setup();
    set('Dependencies', '{"a":"^1.0.0"}');
    set('Changed files', 'pages/x.html');
    run();
    expect(root.querySelectorAll('li').length).toBe(2);
  });
  it('shows error for invalid JSON', () => {
    const { root, set, run } = setup();
    set('Dependencies', '{bad');
    run();
    expect(root.querySelector('[role=alert]').textContent).toContain('valid JSON');
  });
  it('shows error for invalid approvals', () => {
    const { root, set, run } = setup();
    set('Approvals', '-1');
    run();
    expect(root.querySelector('[role=alert]').textContent).toContain('Invalid input');
  });
});
