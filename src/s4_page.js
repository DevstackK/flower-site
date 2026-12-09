import { runChecks, MIN_PERFORMANCE_SCORE } from './s4_logic.js';

const FIELDS = [
  ['media', 'Built media (JSON list)'],
  ['axe', 'Axe results per page (JSON list)'],
  ['deps', 'Dependencies (JSON object)'],
  ['lock', 'Lockfile versions (JSON object)'],
  ['advisories', 'Known vulnerabilities (JSON list)'],
];

function parse(text, label) {
  try {
    return JSON.parse(text);
  } catch (e) {
    throw new TypeError(label + ' is not valid JSON');
  }
}

export function mount(root) {
  const h1 = document.createElement('h1');
  h1.textContent = 'Build quality gate';
  root.appendChild(h1);
  const form = document.createElement('form');
  const els = {};
  FIELDS.forEach(([key, text]) => {
    const d = document.createElement('div');
    const l = document.createElement('label');
    l.htmlFor = 's4-' + key;
    l.textContent = text;
    const t = document.createElement('textarea');
    t.id = 's4-' + key;
    els[key] = t;
    d.append(l, t);
    form.appendChild(d);
  });
  const sd = document.createElement('div');
  const sl = document.createElement('label');
  sl.htmlFor = 's4-score';
  sl.textContent = 'Lighthouse mobile performance score (minimum ' + MIN_PERFORMANCE_SCORE + ')';
  const score = document.createElement('input');
  score.type = 'text';
  score.id = 's4-score';
  sd.append(sl, score);
  form.appendChild(sd);
  const cd = document.createElement('div');
  const cl = document.createElement('label');
  cl.htmlFor = 's4-isolated';
  cl.textContent = 'Build runs in an isolated environment';
  const iso = document.createElement('input');
  iso.type = 'checkbox';
  iso.id = 's4-isolated';
  cd.append(iso, cl);
  form.appendChild(cd);
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.textContent = 'Run build checks';
  form.appendChild(btn);
  root.appendChild(form);
  const alertBox = document.createElement('div');
  alertBox.setAttribute('role', 'alert');
  const status = document.createElement('div');
  status.setAttribute('role', 'status');
  root.append(alertBox, status);

  btn.addEventListener('click', () => {
    alertBox.textContent = '';
    status.textContent = '';
    try {
      const raw = score.value.trim();
      const result = runChecks({
        media: parse(els.media.value, 'Built media'),
        axe: parse(els.axe.value, 'Axe results'),
        score: raw === '' ? NaN : Number(raw),
        deps: parse(els.deps.value, 'Dependencies'),
        lock: parse(els.lock.value, 'Lockfile'),
        advisories: parse(els.advisories.value || '[]', 'Vulnerabilities'),
        isolated: iso.checked,
      });
      const head = document.createElement('p');
      head.textContent = result.ok ? 'Build passed' : 'Build failed';
      status.appendChild(head);
      result.sections.forEach((s) => {
        const p = document.createElement('p');
        p.textContent = s.name + ': ' + (s.ok ? 'pass' : 'fail');
        status.appendChild(p);
        if (s.problems.length) {
          const ul = document.createElement('ul');
          s.problems.forEach((m) => {
            const li = document.createElement('li');
            li.textContent = m;
            ul.appendChild(li);
          });
          status.appendChild(ul);
        }
      });
    } catch (e) {
      alertBox.textContent = 'Error: ' + e.message;
    }
  });
}
