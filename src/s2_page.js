import { SITE_NAME, getIntroduction, getTitle } from './s2_home.js';

export function mount(root) {
  const intro = getIntroduction(SITE_NAME);
  document.title = getTitle(SITE_NAME);
  if (document.documentElement && !document.documentElement.getAttribute('lang')) {
    document.documentElement.setAttribute('lang', 'en');
  }

  const header = document.createElement('header');
  const nav = document.createElement('nav');
  nav.setAttribute('aria-label', 'Main');
  const link = document.createElement('a');
  link.href = intro.galleryHref;
  link.textContent = intro.galleryLinkText;
  nav.appendChild(link);
  header.appendChild(nav);

  const main = document.createElement('main');
  const h1 = document.createElement('h1');
  h1.textContent = intro.heading;
  main.appendChild(h1);
  intro.paragraphs.forEach(function (t) {
    const p = document.createElement('p');
    p.textContent = t;
    main.appendChild(p);
  });

  const footer = document.createElement('footer');
  const small = document.createElement('p');
  small.textContent = SITE_NAME + ' - a static flower website.';
  footer.appendChild(small);

  root.appendChild(header);
  root.appendChild(main);
  root.appendChild(footer);
}
