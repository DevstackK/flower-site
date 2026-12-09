import { runChecks, parseSecrets } from './s8_guard.js';

/**
 * Build the page inside root.
 * @param {HTMLElement} root empty element
 * @returns {void}
 */
export function mount(root) {
  const h1 = document.createElement('h1');
  h1.textContent = 'Build protection checks';
  root.appendChild(h1);
  const fields = {};
  const add = (id, label, tag) => {
    const wrap = document.createElement('div');
    const l = document.createElement('label');
    l.htmlFor = id;
    l.textContent = label;
    const el = document.createElement(tag);
    el.id = id;
    if (tag === 'input') el.type = 'number';
    wrap.append(l, el);
    root.appendChild(wrap);
    fields[id] = el;
  };
  add('deps', 'Dependencies (JSON)', 'textarea');
  add('script', 'Build script', 'textarea');
  add('html', 'Generated page', 'textarea');
  add('logs', 'Build logs', 'textarea');
  add('secrets', 'Secret store (NAME=value per line)', 'textarea');
  add('paths', 'Changed files (one per line)', 'textarea');
  add('approvals', 'Approvals', 'input');
  fields.approvals.value = '0';
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.textContent = 'Run checks';
  const status = document.createElement('div');
  status.setAttribute('role', 'status');
  const alertBox = document.createElement('div');
  alertBox.setAttribute('role', 'alert');
  const list = document.createElement('ul');
  root.append(btn, status, alertBox, list);
  btn.addEventListener('click', () => {
    status.textContent = '';
    alertBox.textContent = '';
    list.textContent = '';
    let deps;
    try {
      deps = fields.deps.value.trim() === '' ? {} : JSON.parse(fields.deps.value);
    } catch (e) {
      alertBox.textContent = 'Dependencies must be valid JSON.';
      return;
    }
    const approvals = Number(fields.approvals.value);
    let res;
    try {
      res = runChecks({
        deps,
        script: fields.script.value,
        html: fields.html.value,
        logs: fields.logs.value,
        secrets: parseSecrets(fields.secrets.value),
        paths: fields.paths.value.split('\n').map((s) => s.trim()).filter(Boolean),
        approvals
      });
    } catch (e) {
      alertBox.textContent = 'Invalid input: ' + e.message;
      return;
    }
    if (res.passed) {
      status.textContent = 'All checks passed. Deploy allowed.';
    } else {
      alertBox.textContent = 'Build failed. Nothing is deployed.';
      for (const f of res.findings) {
        const li = document.createElement('li');
        li.textContent = f.message;
        list.appendChild(li);
      }
    }
  });
}
