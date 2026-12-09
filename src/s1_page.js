import { renderPage, renderHeader, NAV_ITEMS } from './s1_layout.js';

function headerOf(html) {
  const m = html.match(/<header>[\s\S]*<\/header>/);
  return m ? m[0] : '';
}

function row(parent, text) {
  const p = document.createElement('p');
  p.textContent = text;
  parent.appendChild(p);
  return p;
}

export function mount(root) {
  const h1 = document.createElement('h1');
  h1.textContent = 'Shared layout template preview';
  root.appendChild(h1);

  const form = document.createElement('div');
  const tl = document.createElement('label');
  tl.setAttribute('for', 's1-title');
  tl.textContent = 'Page title';
  const ti = document.createElement('input');
  ti.id = 's1-title';
  ti.type = 'text';
  ti.value = 'Welcome';
  const ll = document.createElement('label');
  ll.setAttribute('for', 's1-lang');
  ll.textContent = 'Document language';
  const li = document.createElement('input');
  li.id = 's1-lang';
  li.type = 'text';
  li.value = 'en';
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.textContent = 'Build pages';
  form.append(tl, ti, ll, li, btn);
  root.appendChild(form);

  const status = document.createElement('p');
  status.setAttribute('role', 'status');
  root.appendChild(status);
  const alert = document.createElement('p');
  alert.setAttribute('role', 'alert');
  root.appendChild(alert);
  const out = document.createElement('div');
  root.appendChild(out);

  btn.addEventListener('click', () => {
    out.textContent = '';
    alert.textContent = '';
    status.textContent = '';
    try {
      const pages = NAV_ITEMS.map((n) => renderPage({ id: n.id, title: ti.value + (n.id === 'gallery' ? ' gallery' : ''), body: 'Sample content', lang: li.value }));
      pages.forEach((html, i) => {
        const id = NAV_ITEMS[i].id;
        const sec = document.createElement('section');
        sec.setAttribute('aria-label', 'Built ' + id + ' page');
        const h2 = document.createElement('h2');
        h2.textContent = 'Built ' + id + ' page';
        sec.appendChild(h2);
        const lang = html.match(/<html lang="([^"]*)"/);
        row(sec, 'html lang: ' + (lang ? lang[1] : 'none'));
        row(sec, 'Landmarks: ' + ['header', 'nav', 'main', 'footer'].filter((t) => html.includes('<' + t)).join(', '));
        const cur = html.match(/<a href="[^"]*" aria-current="page">([^<]*)<\/a>/);
        row(sec, 'Current page: ' + (cur ? cur[1] : 'none'));
        const pre = document.createElement('pre');
        pre.textContent = html;
        sec.appendChild(pre);
        const nav = document.createElement('nav');
        nav.setAttribute('aria-label', id + ' preview navigation');
        const ul = document.createElement('ul');
        NAV_ITEMS.forEach((item) => {
          const l = document.createElement('li');
          const a = document.createElement('a');
          a.textContent = item.label;
          a.setAttribute('href', item.href);
          if (item.id === id) a.setAttribute('aria-current', 'page');
          l.appendChild(a);
          ul.appendChild(l);
        });
        nav.appendChild(ul);
        sec.appendChild(nav);
        out.appendChild(sec);
      });
      const same = headerOf(pages[0]).replace(/ aria-current="page"/g, '') === headerOf(pages[1]).replace(/ aria-current="page"/g, '');
      status.textContent = same ? 'Home and gallery share the same header and navigation markup.' : 'Headers differ.';
    } catch (e) {
      alert.textContent = 'Error: ' + e.message;
    }
  });
}

export { renderHeader };
