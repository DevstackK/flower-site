import { getNavLinks, getIntro } from './s2_home.js';

/**
 * Builds the home page inside the given element.
 * @param {HTMLElement} root Empty element to fill.
 * @returns {void}
 */
export function mount(root) {
  const intro = getIntro();
  const h1 = document.createElement('h1');
  h1.textContent = intro.title;
  root.appendChild(h1);

  const nav = document.createElement('nav');
  nav.setAttribute('aria-label', 'Main');
  for (const l of getNavLinks()) {
    const a = document.createElement('a');
    a.textContent = l.label;
    a.setAttribute('href', l.href);
    nav.appendChild(a);
  }
  root.appendChild(nav);

  const main = document.createElement('main');
  for (const t of intro.paragraphs) {
    const p = document.createElement('p');
    p.textContent = t;
    main.appendChild(p);
  }
  const h2 = document.createElement('h2');
  h2.textContent = 'Flowers to discover';
  main.appendChild(h2);
  const ul = document.createElement('ul');
  for (const t of intro.highlights) {
    const li = document.createElement('li');
    li.textContent = t;
    ul.appendChild(li);
  }
  main.appendChild(ul);
  root.appendChild(main);
}
