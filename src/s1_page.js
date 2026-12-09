import { getNavItems, FOOTER_TEXT, VIEWPORT_CONTENT } from './s1_layout.js';

function ensureViewport() {
  let m = document.head.querySelector('meta[name="viewport"]');
  if (!m) {
    m = document.createElement('meta');
    m.setAttribute('name', 'viewport');
    document.head.appendChild(m);
  }
  m.setAttribute('content', VIEWPORT_CONTENT);
}

/**
 * Builds the shared layout preview page.
 * @param {HTMLElement} root - empty element to fill.
 * @returns {void}
 */
export function mount(root) {
  ensureViewport();
  const wrap = document.createElement('div');
  wrap.className = 'layout-wrap';

  const header = document.createElement('header');
  header.className = 'site-header';
  const nav = document.createElement('nav');
  nav.setAttribute('aria-label', 'Main');
  const ul = document.createElement('ul');
  const status = document.createElement('p');
  status.setAttribute('role', 'status');

  const main = document.createElement('main');
  const h1 = document.createElement('h1');
  h1.textContent = 'Shared site layout';
  const intro = document.createElement('p');
  intro.textContent = 'Choose which page to preview; the navigation marks the current page.';
  const label = document.createElement('label');
  label.setAttribute('for', 'layout-page');
  label.textContent = 'Current page';
  const select = document.createElement('select');
  select.id = 'layout-page';
  getNavItems('').forEach((i) => {
    const o = document.createElement('option');
    o.value = i.id;
    o.textContent = i.label;
    select.appendChild(o);
  });

  function renderNav() {
    ul.textContent = '';
    getNavItems(select.value).forEach((i) => {
      const li = document.createElement('li');
      const a = document.createElement('a');
      a.href = i.href;
      a.textContent = i.label;
      if (i.current) a.setAttribute('aria-current', 'page');
      li.appendChild(a);
      ul.appendChild(li);
    });
    status.textContent = 'Previewing the ' + select.options[select.selectedIndex].textContent + ' page.';
  }
  select.addEventListener('change', renderNav);

  nav.appendChild(ul);
  header.appendChild(nav);
  main.append(h1, intro, label, select, status);
  const footer = document.createElement('footer');
  footer.className = 'site-footer';
  const fp = document.createElement('p');
  fp.textContent = FOOTER_TEXT;
  footer.appendChild(fp);

  wrap.append(header, main, footer);
  root.appendChild(wrap);
  renderNav();
}
