import { getFlowers, columnsForWidth, altText } from './s3_flowers.js';

const NS = 'http://www.w3.org/2000/svg';

function svgEl(name, attrs) {
  const e = document.createElementNS(NS, name);
  for (const k of Object.keys(attrs)) e.setAttribute(k, String(attrs[k]));
  return e;
}

function buildSvg(flower, titleId) {
  const svg = svgEl('svg', { viewBox: '0 0 100 100', role: 'img', 'aria-labelledby': titleId, preserveAspectRatio: 'xMidYMid meet', class: 'flower-svg' });
  const title = svgEl('title', { id: titleId });
  title.textContent = altText(flower);
  svg.appendChild(title);
  svg.appendChild(svgEl('rect', { x: 0, y: 0, width: 100, height: 100, fill: '#eef7ee' }));
  svg.appendChild(svgEl('rect', { x: 48, y: 50, width: 4, height: 50, fill: '#2d7a3a' }));
  for (let i = 0; i < 8; i++) {
    svg.appendChild(svgEl('ellipse', { cx: 50, cy: 28, rx: 9, ry: 16, fill: flower.color, stroke: '#555', 'stroke-width': 1, transform: 'rotate(' + i * 45 + ' 50 45)' }));
  }
  svg.appendChild(svgEl('circle', { cx: 50, cy: 45, r: 9, fill: flower.center }));
  return svg;
}

export function mount(root) {
  const wrap = document.createElement('div');
  wrap.className = 'gallery-page';

  const nav = document.createElement('nav');
  nav.setAttribute('aria-label', 'Main');
  const home = document.createElement('a');
  home.href = './index.html';
  home.textContent = 'Home';
  nav.appendChild(home);
  wrap.appendChild(nav);

  const main = document.createElement('main');
  const h1 = document.createElement('h1');
  h1.textContent = 'Flower Gallery';
  main.appendChild(h1);

  const status = document.createElement('p');
  status.setAttribute('role', 'status');
  main.appendChild(status);

  const list = document.createElement('ul');
  list.className = 'gallery-grid';
  list.setAttribute('aria-label', 'Flowers');
  const flowers = getFlowers();
  flowers.forEach((f) => {
    const li = document.createElement('li');
    const fig = document.createElement('figure');
    fig.appendChild(buildSvg(f, 'flower-title-' + f.id));
    const cap = document.createElement('figcaption');
    cap.textContent = f.name;
    fig.appendChild(cap);
    li.appendChild(fig);
    list.appendChild(li);
  });
  main.appendChild(list);
  wrap.appendChild(main);
  root.appendChild(wrap);

  function update() {
    const w = typeof window.innerWidth === 'number' ? window.innerWidth : 1024;
    const cols = columnsForWidth(w);
    list.style.gridTemplateColumns = 'repeat(' + cols + ', minmax(0, 1fr))';
    list.setAttribute('data-columns', String(cols));
    status.textContent = 'Showing ' + flowers.length + ' flowers in ' + cols + (cols === 1 ? ' column' : ' columns') + '.';
  }
  window.addEventListener('resize', update);
  update();
}
