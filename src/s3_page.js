import { ITEMS, MIN_WIDTH, MAX_WIDTH, columnsForWidth, layoutName, parseWidth, filterItems, categoriesOf } from './s3_layout.js';

function el(tag, text, attrs) {
  const e = document.createElement(tag);
  if (text) e.textContent = text;
  if (attrs) for (const k of Object.keys(attrs)) e.setAttribute(k, attrs[k]);
  return e;
}

function flowerSvg(item) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 100 100');
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', item.name + ' illustration');
  svg.setAttribute('class', 's3-img');
  for (let i = 0; i < 6; i++) {
    const c = document.createElementNS(ns, 'circle');
    c.setAttribute('cx', String(50 + 22 * Math.cos((i * Math.PI) / 3)));
    c.setAttribute('cy', String(50 + 22 * Math.sin((i * Math.PI) / 3)));
    c.setAttribute('r', '16');
    c.setAttribute('fill', item.color);
    svg.appendChild(c);
  }
  const mid = document.createElementNS(ns, 'circle');
  mid.setAttribute('cx', '50');
  mid.setAttribute('cy', '50');
  mid.setAttribute('r', '9');
  mid.setAttribute('fill', 'var(--surface)');
  svg.appendChild(mid);
  return svg;
}

export function mount(root) {
  const page = el('main', '', { class: 's3-page' });
  page.appendChild(el('h1', 'Flower gallery with responsive preview'));

  let category = 'All';
  let width = Math.min(Math.max(window.innerWidth || 375, MIN_WIDTH), 1280);

  const filterBar = el('div', '', { role: 'group', 'aria-label': 'Filter by category', class: 's3-filters' });
  page.appendChild(filterBar);

  const field = el('div', '', { class: 's3-field' });
  field.appendChild(el('label', 'Preview width (px)', { for: 's3-width' }));
  const input = el('input', '', { id: 's3-width', type: 'number', min: String(MIN_WIDTH), max: String(MAX_WIDTH), step: '1', 'aria-describedby': 's3-error s3-status' });
  field.appendChild(input);
  const err = el('p', '', { id: 's3-error', role: 'alert', class: 's3-error' });
  field.appendChild(err);
  page.appendChild(field);

  const presets = el('div', '', { role: 'group', 'aria-label': 'Width presets' });
  [['Mobile 320px', 320], ['Tablet 768px', 768], ['Desktop 1280px', 1280]].forEach(([t, w]) => {
    const b = el('button', t, { type: 'button' });
    b.addEventListener('click', () => { clearError(); setWidth(w); });
    presets.appendChild(b);
  });
  page.appendChild(presets);

  const status = el('p', '', { id: 's3-status', role: 'status' });
  page.appendChild(status);

  const region = el('div', '', { role: 'region', 'aria-label': 'Gallery preview', tabindex: '0', class: 's3-region' });
  const frame = el('div', '', { class: 's3-frame' });
  const grid = el('ul', '', { class: 's3-grid' });
  frame.appendChild(grid);
  region.appendChild(frame);
  page.appendChild(region);

  function clearError() {
    err.textContent = '';
    input.removeAttribute('aria-invalid');
  }

  function renderGrid() {
    const cols = columnsForWidth(width);
    frame.style.width = width + 'px';
    grid.style.gridTemplateColumns = 'repeat(' + cols + ', minmax(0, 1fr))';
    grid.setAttribute('data-columns', String(cols));
    grid.textContent = '';
    filterItems(ITEMS, category).forEach((item) => {
      const li = el('li', '', { class: 's3-item' });
      const fig = el('figure', '');
      fig.appendChild(flowerSvg(item));
      fig.appendChild(el('figcaption', item.name));
      li.appendChild(fig);
      grid.appendChild(li);
    });
    status.textContent = 'Layout: ' + layoutName(width) + ', ' + cols + (cols === 1 ? ' column' : ' columns') + ' at ' + width + 'px. Showing ' + grid.children.length + ' flowers.';
  }

  function setWidth(w) {
    width = w;
    input.value = String(w);
    renderGrid();
  }

  function renderFilters() {
    filterBar.textContent = '';
    ['All'].concat(categoriesOf(ITEMS)).forEach((c) => {
      const b = el('button', c, { type: 'button', 'aria-pressed': String(c === category) });
      b.addEventListener('click', () => { category = c; renderFilters(); renderGrid(); });
      filterBar.appendChild(b);
    });
  }

  input.addEventListener('change', () => {
    try {
      const w = parseWidth(input.value);
      clearError();
      setWidth(w);
    } catch (e) {
      err.textContent = 'Error: ' + e.message;
      input.setAttribute('aria-invalid', 'true');
    }
  });

  renderFilters();
  setWidth(width);
  root.appendChild(page);
}
