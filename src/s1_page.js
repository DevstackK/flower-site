import { getContent, validateInternalHref } from './s1_home.js';

const NS = 'http://www.w3.org/2000/svg';

function el(tag, text, attrs) {
  const e = document.createElement(tag);
  if (text) e.textContent = text;
  if (attrs) for (const k of Object.keys(attrs)) e.setAttribute(k, attrs[k]);
  return e;
}

function sv(tag, attrs, parent) {
  const e = document.createElementNS(NS, tag);
  for (const k of Object.keys(attrs || {})) e.setAttribute(k, attrs[k]);
  if (parent) parent.appendChild(e);
  return e;
}

function svg(label, box, cls) {
  const s = sv('svg', { viewBox: box, role: 'img', 'aria-label': label, class: cls });
  const t = sv('title', {}, s);
  t.textContent = label;
  return s;
}

function line(parent, d) {
  sv('path', { d, class: 'line' }, parent);
}

function heroArt() {
  const s = svg('Line drawing of a single tulip-like flower on a tall stem with two leaves', '0 0 400 400', 'art');
  sv('rect', { x: 200, y: 30, width: 150, height: 190, rx: 14, class: 'block-sage' }, s);
  sv('rect', { x: 40, y: 260, width: 140, height: 120, rx: 14, class: 'block-rose' }, s);
  line(s, 'M215 360 L218 180 C220 150 224 130 226 110');
  line(s, 'M226 110 C200 110 190 85 200 70 C215 75 225 90 226 110 Z');
  line(s, 'M226 110 C250 110 262 85 252 70 C237 75 228 90 226 110 Z');
  line(s, 'M226 110 C215 95 222 75 226 65 C232 75 238 95 226 110 Z');
  line(s, 'M218 220 C225 190 250 170 280 160 C275 195 250 215 218 220 Z');
  line(s, 'M216 270 C200 240 170 225 150 225 C150 255 180 280 216 270 Z');
  return s;
}

function cardArt(i, label) {
  const s = svg(label, '0 0 200 160', 'card-art');
  if (i === 0) {
    sv('rect', { x: 60, y: 20, width: 80, height: 100, rx: 10, class: 'block-sage' }, s);
    line(s, 'M95 140 L97 70');
    line(s, 'M97 70 C85 60 85 45 95 35 C105 45 108 60 97 70 Z');
    line(s, 'M96 100 C85 90 80 85 80 78 C90 82 96 90 96 100 Z');
  } else if (i === 1) {
    sv('rect', { x: 60, y: 30, width: 80, height: 100, rx: 10, class: 'block-rose' }, s);
    sv('circle', { cx: 100, cy: 55, r: 12, class: 'line' }, s);
    line(s, 'M100 67 L99 140');
    line(s, 'M88 55 L78 55 M112 55 L122 55 M100 43 L100 33');
  } else {
    sv('rect', { x: 55, y: 20, width: 90, height: 110, rx: 10, class: 'block-sage' }, s);
    line(s, 'M85 140 C88 110 85 90 78 70');
    line(s, 'M120 140 C122 115 125 95 128 75');
    line(s, 'M122 100 C115 92 118 82 128 78 C130 88 128 95 122 100 Z');
  }
  return s;
}

function link(text, href, cls) {
  return el('a', text, { href: validateInternalHref(href), class: cls });
}

function section(id, cls) {
  return el('section', '', { 'aria-labelledby': id, class: cls });
}

/**
 * Builds the home page inside the given element.
 * @param {HTMLElement} root empty element to fill.
 * @returns {void}
 */
export function mount(root) {
  const c = getContent();
  document.title = 'Petale \u2013 Home';
  const main = el('main', '', { id: 'main', class: 'home' });

  const hero = section('home-title', 'hero');
  const copy = el('div', '', { class: 'hero-copy' });
  copy.append(el('p', c.eyebrow, { class: 'eyebrow' }));
  copy.append(el('h1', c.title, { id: 'home-title' }));
  copy.append(el('p', c.intro, { class: 'lead' }));
  copy.append(link(c.galleryLabel, c.galleryHref, 'button'));
  const panel = el('div', '', { class: 'hero-panel' });
  panel.append(heroArt());
  hero.append(copy, panel);
  main.append(hero);

  const themes = section('themes-title', 'themes');
  themes.append(el('p', c.themesEyebrow, { class: 'eyebrow' }));
  themes.append(el('h2', c.themesHeading, { id: 'themes-title' }));
  themes.append(el('p', c.themesIntro, { class: 'lead' }));
  const grid = el('div', '', { class: 'cards' });
  c.themes.forEach((t, i) => {
    const card = el('article', '', { class: 'card' });
    const frame = el('div', '', { class: 'card-frame' });
    frame.append(cardArt(i, 'Line drawing for ' + t.title));
    card.append(frame, el('h3', t.title), el('p', t.text));
    grid.append(card);
  });
  themes.append(grid);
  main.append(themes);

  const archive = section('archive-title', 'archive');
  const box = el('div', '', { class: 'archive-box' });
  box.append(el('p', c.archiveEyebrow, { class: 'eyebrow' }));
  box.append(el('h2', c.archiveHeading, { id: 'archive-title' }));
  box.append(el('p', c.archiveText, { class: 'lead' }));
  box.append(link(c.galleryLabel, c.galleryHref, 'button'));
  archive.append(box);
  main.append(archive);

  root.append(main);
}
