import { getGalleryItems, statusMessage, isLocalImagePath } from './s2_gallery.js';

/**
 * Builds the flower gallery page inside root.
 * @param {HTMLElement} root Empty element to fill.
 * @returns {void}
 */
export function mount(root) {
  const main = document.createElement('main');
  main.className = 'gallery-page';

  const eyebrow = document.createElement('p');
  eyebrow.className = 'gallery-eyebrow';
  eyebrow.textContent = 'The Archive';
  const h1 = document.createElement('h1');
  h1.textContent = 'Flower Gallery';
  const intro = document.createElement('p');
  intro.className = 'gallery-intro';
  intro.textContent = 'Browse botanical studies at your own pace.';
  const home = document.createElement('a');
  home.href = 'index.html';
  home.className = 'gallery-home';
  home.textContent = 'Back to home';

  const status = document.createElement('p');
  status.setAttribute('role', 'status');
  status.className = 'gallery-status';

  const list = document.createElement('ul');
  list.className = 'gallery-grid';

  const items = getGalleryItems(3).filter((i) => isLocalImagePath(i.src));
  let shown = items.length;

  items.forEach((item) => {
    const li = document.createElement('li');
    li.className = 'gallery-item';
    const fig = document.createElement('figure');
    const img = document.createElement('img');
    img.alt = item.alt;
    img.width = item.width;
    img.height = item.height;
    img.setAttribute('loading', item.loading);
    img.src = item.src;
    const cap = document.createElement('figcaption');
    cap.textContent = item.name;
    img.addEventListener('error', () => {
      if (!img.parentNode) return;
      const fb = document.createElement('p');
      fb.className = 'gallery-fallback';
      fb.textContent = 'Image unavailable: ' + item.name;
      img.replaceWith(fb);
      shown -= 1;
      status.textContent = statusMessage(shown);
    });
    fig.append(img, cap);
    li.append(fig);
    list.append(li);
  });

  status.textContent = statusMessage(shown);
  main.append(eyebrow, h1, intro, status, list, home);
  root.append(main);
}
