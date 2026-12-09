import { buildHeaders, headersToText, checkCsp, respondTo, findThirdPartyScripts, authorizeDeploy } from './s7_hosting.js';

function el(tag, text, attrs) {
  const e = document.createElement(tag);
  if (text !== undefined) e.textContent = text;
  if (attrs) Object.keys(attrs).forEach((k) => e.setAttribute(k, attrs[k]));
  return e;
}

function field(parent, id, label, control) {
  const wrap = el('div');
  wrap.appendChild(el('label', label, { for: id }));
  control.id = id;
  wrap.appendChild(control);
  parent.appendChild(wrap);
  return control;
}

function show(msg, text, ok) {
  msg.setAttribute('role', ok ? 'status' : 'alert');
  msg.textContent = text;
}

function option(value, text) {
  const o = el('option', text);
  o.value = value;
  return o;
}

/**
 * Build the secure hosting page inside root.
 * @param {HTMLElement} root empty element to fill.
 * @returns {void}
 */
export function mount(root) {
  root.appendChild(el('h1', 'Secure hosting configuration'));

  const s1 = el('section');
  s1.appendChild(el('h2', 'Security headers'));
  const headers = buildHeaders();
  s1.appendChild(el('pre', headersToText(headers), { 'aria-label': 'Security headers' }));
  const cspMsg = el('p');
  const c = checkCsp(headers['Content-Security-Policy']);
  show(cspMsg, c.ok ? 'CSP blocks inline and third-party scripts.' : 'CSP problems: ' + c.problems.join('; '), c.ok);
  s1.appendChild(cspMsg);
  root.appendChild(s1);

  const s2 = el('section');
  s2.appendChild(el('h2', 'Check a request'));
  const url = field(s2, 's7-url', 'Request URL', el('input', undefined, { type: 'text' }));
  const b2 = el('button', 'Check request', { type: 'button' });
  const m2 = el('p');
  const out2 = el('pre', '', { 'aria-label': 'Response headers' });
  b2.addEventListener('click', () => {
    out2.textContent = '';
    try {
      const r = respondTo(url.value);
      if (r.redirect) show(m2, 'Redirected with status ' + r.status + ' to ' + r.location, true);
      else {
        show(m2, 'Served over HTTPS with status ' + r.status, true);
        out2.textContent = headersToText(r.headers);
      }
    } catch (e) { show(m2, e.message, false); }
  });
  s2.append(b2, m2, out2);
  root.appendChild(s2);

  const s3 = el('section');
  s3.appendChild(el('h2', 'Scan page for scripts'));
  const origin = field(s3, 's7-origin', 'Site origin', el('input', undefined, { type: 'text' }));
  origin.value = 'https://petal.example';
  const html = field(s3, 's7-html', 'Page HTML', el('textarea'));
  const b3 = el('button', 'Scan scripts', { type: 'button' });
  const m3 = el('p');
  const list = el('ul', undefined, { 'aria-label': 'Script findings' });
  b3.addEventListener('click', () => {
    list.textContent = '';
    try {
      const issues = findThirdPartyScripts(html.value, origin.value);
      if (!issues.length) show(m3, 'No third-party or inline scripts found.', true);
      else {
        show(m3, issues.length + ' script problem(s) found.', false);
        issues.forEach((i) => list.appendChild(el('li', i.kind + ': ' + i.detail)));
      }
    } catch (e) { show(m3, e.message, false); }
  });
  s3.append(b3, m3, list);
  root.appendChild(s3);

  const s4 = el('section');
  s4.appendChild(el('h2', 'Production deploy'));
  const actor = field(s4, 's7-actor', 'Actor', el('select'));
  actor.append(option('developer', 'Developer'), option('anonymous', 'Anonymous'), option('pipeline', 'Build pipeline'));
  const event = field(s4, 's7-event', 'Trigger', el('select'));
  event.append(option('manual', 'Manual upload'), option('push', 'Push'), option('merge', 'Merge'));
  const branch = field(s4, 's7-branch', 'Branch', el('input', undefined, { type: 'text' }));
  branch.value = 'main';
  const cred = field(s4, 's7-cred', 'Deploy credential presented', el('input', undefined, { type: 'checkbox' }));
  const b4 = el('button', 'Request deploy', { type: 'button' });
  const m4 = el('p');
  b4.addEventListener('click', () => {
    const r = authorizeDeploy({ actor: actor.value, event: event.value, branch: branch.value, hasCredential: cred.checked });
    show(m4, r.reason, r.allowed);
  });
  s4.append(b4, m4);
  root.appendChild(s4);
}
