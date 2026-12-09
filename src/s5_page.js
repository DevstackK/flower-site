import { evaluatePush, evaluateMerge, createPreview } from './s5_rules.js';

function el(tag, text, attrs) {
  const e = document.createElement(tag);
  if (text !== undefined) e.textContent = text;
  if (attrs) for (const k of Object.keys(attrs)) e.setAttribute(k, attrs[k]);
  return e;
}

function field(parent, id, labelText, control) {
  const wrap = el('div');
  wrap.appendChild(el('label', labelText, { for: id }));
  control.id = id;
  wrap.appendChild(control);
  parent.appendChild(wrap);
  return control;
}

export function mount(root) {
  root.appendChild(el('h1', 'Main branch protection and reviewed commits'));

  // Push section
  const push = el('section');
  push.appendChild(el('h2', 'Attempt a push'));
  const branch = field(push, 'push-branch', 'Branch', el('input', undefined, { type: 'text' }));
  branch.value = 'main';
  const mode = field(push, 'push-mode', 'Push type', el('select'));
  for (const [v, t] of [['direct', 'Direct push'], ['pr', 'Via pull request']]) {
    const o = el('option', t, { value: v });
    mode.appendChild(o);
  }
  const pushBtn = el('button', 'Attempt push', { type: 'button' });
  push.appendChild(pushBtn);
  const pushOut = el('p', '', { role: 'status' });
  push.appendChild(pushOut);
  root.appendChild(push);

  pushBtn.addEventListener('click', () => {
    try {
      const r = evaluatePush({ branch: branch.value, direct: mode.value === 'direct' });
      pushOut.setAttribute('role', r.allowed ? 'status' : 'alert');
      pushOut.textContent = r.reason;
    } catch (e) {
      pushOut.setAttribute('role', 'alert');
      pushOut.textContent = e.message;
    }
  });

  // PR section
  const pr = el('section');
  pr.appendChild(el('h2', 'Pull request'));
  const num = field(pr, 'pr-number', 'Pull request number', el('input', undefined, { type: 'number' }));
  num.value = '1';
  const openBtn = el('button', 'Open pull request', { type: 'button' });
  pr.appendChild(openBtn);
  const openOut = el('p', '', { role: 'status' });
  pr.appendChild(openOut);

  const approvals = field(pr, 'pr-approvals', 'Approving reviews', el('input', undefined, { type: 'number' }));
  approvals.value = '0';
  const checks = field(pr, 'pr-checks', 'Required checks', el('select'));
  for (const v of ['passing', 'failing', 'pending']) checks.appendChild(el('option', v, { value: v }));
  const changes = field(pr, 'pr-changes', 'Changes requested', el('input', undefined, { type: 'checkbox' }));
  const unrev = field(pr, 'pr-unreviewed', 'Unreviewed changes', el('input', undefined, { type: 'checkbox' }));
  const mergeBtn = el('button', 'Attempt merge', { type: 'button' });
  pr.appendChild(mergeBtn);
  const mergeOut = el('div', '', { role: 'status' });
  pr.appendChild(mergeOut);
  root.appendChild(pr);

  openBtn.addEventListener('click', () => {
    try {
      const p = createPreview(Number(num.value));
      openOut.setAttribute('role', 'status');
      openOut.textContent = 'Vercel preview deployment ' + p.status + ': ' + p.url;
    } catch (e) {
      openOut.setAttribute('role', 'alert');
      openOut.textContent = e.message;
    }
  });

  mergeBtn.addEventListener('click', () => {
    mergeOut.textContent = '';
    try {
      const r = evaluateMerge({
        approvals: Number(approvals.value),
        checks: checks.value,
        changesRequested: changes.checked,
        unreviewedChanges: unrev.checked
      });
      if (r.allowed) {
        mergeOut.setAttribute('role', 'status');
        mergeOut.appendChild(el('p', 'Merge allowed: reviewed and checks passing.'));
      } else {
        mergeOut.setAttribute('role', 'alert');
        for (const reason of r.reasons) mergeOut.appendChild(el('p', reason));
      }
    } catch (e) {
      mergeOut.setAttribute('role', 'alert');
      mergeOut.appendChild(el('p', e.message));
    }
  });
}
