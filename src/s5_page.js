import { validateItem, imageAttrs, MAX_IMAGE_BYTES } from './s5_gallery.js';

const FIELDS = [
  ['name', 'Name', 'input'],
  ['caption', 'Caption', 'input'],
  ['alt', 'Alt text', 'input'],
  ['licence', 'Licence', 'input'],
  ['attribution', 'Attribution', 'input'],
  ['src', 'Image path', 'input'],
  ['sizeKb', 'File size (KB)', 'input'],
  ['svg', 'SVG source (optional)', 'textarea']
];

/**
 * Build the gallery data page inside root.
 * @param {HTMLElement} root empty element to fill.
 * @returns {void}
 */
export function mount(root) {
  const h1 = document.createElement('h1');
  h1.textContent = 'Flower gallery image data check';
  root.appendChild(h1);
  const intro = document.createElement('p');
  intro.textContent = 'Items need name, caption, alt text, licence and attribution. Images over ' + MAX_IMAGE_BYTES / 1024 + ' KB are refused; scripts and metadata are stripped.';
  root.appendChild(intro);
  const form = document.createElement('div');
  form.className = 's5-form';
  const inputs = {};
  for (const [key, text, tag] of FIELDS) {
    const wrap = document.createElement('div');
    const label = document.createElement('label');
    label.setAttribute('for', 's5-' + key);
    label.textContent = text;
    const el = document.createElement(tag);
    el.id = 's5-' + key;
    if (tag === 'input') el.type = 'text';
    inputs[key] = el;
    wrap.append(label, el);
    form.appendChild(wrap);
  }
  const metaWrap = document.createElement('div');
  const metaLabel = document.createElement('label');
  metaLabel.setAttribute('for', 's5-meta');
  metaLabel.textContent = 'File has embedded metadata';
  const meta = document.createElement('input');
  meta.type = 'checkbox';
  meta.id = 's5-meta';
  metaWrap.append(meta, metaLabel);
  form.appendChild(metaWrap);
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.textContent = 'Add item';
  form.appendChild(btn);
  root.appendChild(form);

  const status = document.createElement('p');
  status.setAttribute('role', 'status');
  const alertBox = document.createElement('div');
  alertBox.setAttribute('role', 'alert');
  root.append(status, alertBox);
  const h2 = document.createElement('h2');
  h2.textContent = 'Published items';
  const list = document.createElement('ul');
  list.className = 's5-gallery';
  root.append(h2, list);
  let count = 0;

  btn.addEventListener('click', () => {
    alertBox.textContent = '';
    const kbText = inputs.sizeKb.value.trim();
    const kb = kbText === '' ? NaN : Number(kbText);
    const r = validateItem({
      name: inputs.name.value, caption: inputs.caption.value, alt: inputs.alt.value,
      licence: inputs.licence.value, attribution: inputs.attribution.value, src: inputs.src.value,
      sizeBytes: Math.round(kb * 1024), svg: inputs.svg.value, hasMetadata: meta.checked
    });
    if (!r.ok) {
      status.textContent = 'Item refused and not published.';
      const ul = document.createElement('ul');
      for (const e of r.errors) {
        const li = document.createElement('li');
        li.textContent = e;
        ul.appendChild(li);
      }
      alertBox.appendChild(ul);
      return;
    }
    const it = r.item;
    const li = document.createElement('li');
    const fig = document.createElement('figure');
    const img = document.createElement('img');
    const a = imageAttrs(it);
    for (const k of Object.keys(a)) img.setAttribute(k, a[k]);
    img.style.maxWidth = '100%';
    img.style.height = 'auto';
    const cap = document.createElement('figcaption');
    const t = document.createElement('strong');
    t.textContent = it.name;
    const c = document.createElement('span');
    c.textContent = ' ' + it.caption;
    const l = document.createElement('small');
    l.textContent = ' Licence: ' + it.licence + '. Attribution: ' + it.attribution;
    cap.append(t, c, l);
    fig.append(img, cap);
    li.appendChild(fig);
    list.appendChild(li);
    count += 1;
    status.textContent = 'Item published. ' + count + ' published.' + (r.stripped.length ? ' Note: ' + r.stripped.join('; ') + '.' : '');
    for (const k of Object.keys(inputs)) inputs[k].value = '';
    meta.checked = false;
  });
}
