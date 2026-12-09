import { parseWidth, columnsForWidth, gridTemplate, contentWidth, describeLayout, breakpointForWidth, TILE_COUNT } from './s4_layout.js';

export function mount(root) {
  const wrap = document.createElement('div');
  wrap.className = 's4-wrap';

  const h1 = document.createElement('h1');
  h1.textContent = 'Responsive layout preview';
  wrap.appendChild(h1);

  const intro = document.createElement('p');
  intro.textContent = 'Choose a viewport width from 320px upward to see how navigation and the gallery adapt.';
  wrap.appendChild(intro);

  const label = document.createElement('label');
  label.setAttribute('for', 's4-width');
  label.textContent = 'Viewport width (px)';
  const input = document.createElement('input');
  input.id = 's4-width';
  input.type = 'number';
  input.value = '1024';
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.textContent = 'Apply width';
  wrap.append(label, input, btn);

  const status = document.createElement('p');
  status.setAttribute('role', 'status');
  const alert = document.createElement('p');
  alert.setAttribute('role', 'alert');
  wrap.append(status, alert);

  const frame = document.createElement('div');
  frame.className = 's4-frame';
  const nav = document.createElement('nav');
  nav.setAttribute('aria-label', 'Site');
  nav.className = 's4-nav';
  ['Home', 'Gallery'].forEach((t) => {
    const a = document.createElement('a');
    a.href = '#' + t.toLowerCase();
    a.textContent = t;
    nav.appendChild(a);
  });
  const grid = document.createElement('ul');
  grid.className = 's4-grid';
  grid.setAttribute('aria-label', 'Gallery');
  for (let i = 1; i <= TILE_COUNT; i++) {
    const li = document.createElement('li');
    li.textContent = 'Flower ' + i;
    grid.appendChild(li);
  }
  frame.append(nav, grid);
  wrap.appendChild(frame);

  function apply() {
    try {
      const w = parseWidth(input.value);
      frame.style.width = contentWidth(w) + 'px';
      frame.dataset.breakpoint = breakpointForWidth(w);
      grid.style.gridTemplateColumns = gridTemplate(columnsForWidth(w));
      grid.dataset.columns = String(columnsForWidth(w));
      status.textContent = describeLayout(w);
      alert.textContent = '';
    } catch (e) {
      alert.textContent = e.message;
      status.textContent = '';
    }
  }
  btn.addEventListener('click', apply);
  input.addEventListener('change', apply);
  input.addEventListener('input', apply);

  root.appendChild(wrap);
  apply();
}
