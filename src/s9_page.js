import { ROLE_NAMES, CHANGE_KINDS, rolePermissions, attemptPush, attemptMerge, parseApprovers } from './s9_access.js';

export function mount(root) {
  const h1 = document.createElement('h1');
  h1.textContent = 'Repository access controls';
  root.appendChild(h1);

  function el(tag, parent, props) {
    const e = document.createElement(tag);
    Object.assign(e, props || {});
    parent.appendChild(e);
    return e;
  }
  function field(parent, id, text, tag, props) {
    const wrap = el('div', parent, { className: 's9-field' });
    const l = el('label', wrap, { textContent: text });
    l.setAttribute('for', id);
    const c = el(tag, wrap, Object.assign({ id }, props || {}));
    return c;
  }

  const acct = el('section', root);
  el('h2', acct, { textContent: 'Account' });
  const name = field(acct, 's9-name', 'Account name', 'input', { type: 'text' });
  const role = field(acct, 's9-role', 'Role', 'select');
  for (const r of ROLE_NAMES) el('option', role, { value: r, textContent: r });
  role.value = 'read';
  const mfa = field(acct, 's9-mfa', 'Multi-factor authentication enabled', 'input', { type: 'checkbox' });
  const permOut = el('p', acct, { id: 's9-perms' });
  permOut.setAttribute('role', 'status');

  function showPerms() {
    permOut.textContent = 'Permissions for ' + role.value + ': ' + rolePermissions(role.value).join(', ');
  }
  role.addEventListener('change', showPerms);
  role.addEventListener('input', showPerms);
  showPerms();

  const alertBox = el('p', root, { id: 's9-error' });
  alertBox.setAttribute('role', 'alert');

  function user() {
    if (name.value.trim() === '') {
      alertBox.textContent = 'Enter an account name.';
      return null;
    }
    alertBox.textContent = '';
    return { name: name.value.trim(), role: role.value, mfa: mfa.checked };
  }

  const push = el('section', root);
  el('h2', push, { textContent: 'Push to a branch' });
  const branch = field(push, 's9-branch', 'Branch name', 'input', { type: 'text', value: 'main' });
  const pushBtn = el('button', push, { type: 'button', textContent: 'Try push' });
  const pushOut = el('p', push, { id: 's9-push-result' });
  pushOut.setAttribute('role', 'status');
  pushBtn.addEventListener('click', () => {
    pushOut.textContent = '';
    const u = user();
    if (!u) return;
    if (branch.value.trim() === '') { alertBox.textContent = 'Enter a branch name.'; return; }
    pushOut.textContent = attemptPush(u, branch.value).reason;
  });

  const merge = el('section', root);
  el('h2', merge, { textContent: 'Merge a pull request into main' });
  const kind = field(merge, 's9-kind', 'Change type', 'select');
  for (const k of CHANGE_KINDS) el('option', kind, { value: k, textContent: k });
  const author = field(merge, 's9-author', 'Pull request author', 'input', { type: 'text' });
  const approvers = field(merge, 's9-approvers', 'Reviewers who approved (comma separated)', 'input', { type: 'text' });
  const mergeBtn = el('button', merge, { type: 'button', textContent: 'Try merge' });
  const mergeOut = el('p', merge, { id: 's9-merge-result' });
  mergeOut.setAttribute('role', 'status');
  mergeBtn.addEventListener('click', () => {
    mergeOut.textContent = '';
    const u = user();
    if (!u) return;
    if (author.value.trim() === '') { alertBox.textContent = 'Enter the pull request author.'; return; }
    mergeOut.textContent = attemptMerge(u, { author: author.value, kind: kind.value, approvals: parseApprovers(approvers.value) }).reason;
  });
}
