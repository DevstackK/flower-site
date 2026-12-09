import { getFlowers, validateFlower, captionFor, petalAngles } from './s3_flowers.js';

const NS = 'http://www.w3.org/2000/svg';

function svgEl(name, attrs) {
  const el = document.createElementNS(NS, name);
  for (const k of Object.keys(attrs)) el.setAttribute(k, String(attrs[k]));
  return el;
}

function drawFlower(flower) {
  validateFlower(flower);
  const caption = captionFor(flower);
  const svg = svgEl('svg', { viewBox: '0 0 100 100', role: 'img', 'aria-label': caption, class: 'flower-svg' });
  svg.appendChild(svgEl('line', { x1: 50, y1: 50, x2: 50, y2: 98, stroke: 'var(--on-surface-variant)', 'stroke-width': 2 }));
  for (const a of petalAngles(flower.petals)) {
    svg.appendChild(svgEl('ellipse', {
      cx: 50, cy: 30, rx: 7, ry: 16, fill: flower.petalColor,
      stroke: 'var(--outline-variant)', 'stroke-width': 0.5,
      transform: 'rotate(' + a + ' 50 50)'
    }));
  }
  svg.appendChild(svgEl('circle', { cx: 50, cy: 50, r: 9, fill: flower.centerColor }));
  return svg;
}

/**
 * Builds one captioned figure. If drawing fails, a text placeholder keeps the frame.
 * @param {object} flower flower description (see validateFlower).
 * @returns {HTMLElement} a figure element.
 */
export function renderFigure(flower) {
  const figure = document.createElement('figure');
  figure.className = 'flower-figure';
  const frame = document.createElement('div');
  frame.className = 'flower-frame';
  try {
    frame.appendChild(drawFlower(flower));
  } catch (e) {
    const fb = document.createElement('div');
    fb.className = 'flower-fallback';
    fb.setAttribute('role', 'img');
    fb.setAttribute('aria-label', 'Image unavailable');
    fb.textContent = 'Image unavailable';
    frame.appendChild(fb);
  }
  const cap = document.createElement('figcaption');
  let text;
  try {
    text = captionFor(flower);
  } catch (e) {
    text = 'Untitled flower';
  }
  cap.textContent = text;
  figure.appendChild(frame);
  figure.appendChild(cap);
  return figure;
}

/**
 * Builds the gallery page inside root.
 * @param {HTMLElement} root empty element.
 * @returns {void}
 */
export function mount(root) {
  const main = document.createElement('main');
  main.className = 'gallery-page';
  const h1 = document.createElement('h1');
  h1.textContent = 'Flower gallery';
  const intro = document.createElement('p');
  intro.textContent = 'Browse a collection of flowers, each drawn in code.';
  const flowers = getFlowers();
  const status = document.createElement('p');
  status.setAttribute('role', 'status');
  status.textContent = 'Showing ' + flowers.length + ' flowers';
  const list = document.createElement('ul');
  list.className = 'gallery-grid';
  for (const f of flowers) {
    const li = document.createElement('li');
    li.appendChild(renderFigure(f));
    list.appendChild(li);
  }
  main.appendChild(h1);
  main.appendChild(intro);
  main.appendChild(status);
  main.appendChild(list);
  root.appendChild(main);
}
