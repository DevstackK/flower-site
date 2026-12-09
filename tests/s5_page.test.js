import { describe, it, expect, beforeEach } from 'vitest';
import { mount } from '../src/s5_page.js';
import { IMAGE_SIZES } from '../src/s5_gallery.js';

let root;
function field(text) {
  const label = [...root.querySelectorAll('label')].find((l) => l.textContent === text);
  return root.querySelector('#' + label.getAttribute('for'));
}
function fill(text, value) {
  const el = field(text);
  el.value = value;
  el.dispatchEvent(new Event('input', { bubbles: true }));
}
function fillGood() {
  fill('Name', 'Rose');
  fill('Caption', 'A rose');
  fill('Alt text', 'Red rose');
  fill('Licence', 'CC-BY');
  fill('Attribution', 'J. Doe');
  fill('Image path', 'img/rose.jpg');
  fill('File size (KB)', '50');
}
function add() {
  [...root.querySelectorAll('button')].find((b) => b.textContent === 'Add item').click();
}
const alertEl = () => root.querySelector('[role="alert"]');
const statusEl = () => root.querySelector('[role="status"]');

beforeEach(() => {
  root = document.createElement('div');
  mount(root);
});

describe('gallery page', () => {
  it('starts with an h1', () => {
    expect(root.querySelector('h1').textContent.length).toBeGreaterThan(0);
    expect(root.firstElementChild.tagName).toBe('H1');
  });
  it('publishes a valid item with lazy, sized image and attribution', () => {
    fillGood();
    add();
    expect(statusEl().textContent).toContain('published');
    const img = root.querySelector('.s5-gallery img');
    expect(img.getAttribute('alt')).toBe('Red rose');
    expect(img.getAttribute('loading')).toBe('lazy');
    expect(img.getAttribute('sizes')).toBe(IMAGE_SIZES);
    expect(img.getAttribute('width')).toBe('400');
    expect(root.querySelector('figcaption').textContent).toContain('Licence: CC-BY. Attribution: J. Doe');
  });
  it('refuses an item without licence', () => {
    fillGood();
    fill('Licence', '');
    add();
    expect(alertEl().textContent).toContain('licence is required');
    expect(root.querySelectorAll('.s5-gallery li').length).toBe(0);
  });
  it('refuses missing alt text and attribution', () => {
    fillGood();
    fill('Alt text', '');
    fill('Attribution', '');
    add();
    expect(alertEl().textContent).toContain('alt is required');
    expect(alertEl().textContent).toContain('attribution is required');
  });
  it('refuses an oversized image', () => {
    fillGood();
    fill('File size (KB)', '500');
    add();
    expect(alertEl().textContent).toContain('size limit');
    expect(root.querySelectorAll('.s5-gallery li').length).toBe(0);
  });
  it('refuses empty size', () => {
    fillGood();
    fill('File size (KB)', '');
    add();
    expect(alertEl().textContent).toContain('sizeBytes');
  });
  it('strips svg scripts and metadata and says so', () => {
    fillGood();
    fill('Image path', 'img/rose.svg');
    fill('SVG source (optional)', '<svg><script>x()</script></svg>');
    field('File has embedded metadata').checked = true;
    field('File has embedded metadata').dispatchEvent(new Event('change', { bubbles: true }));
    add();
    expect(root.querySelectorAll('.s5-gallery li').length).toBe(1);
    expect(statusEl().textContent).toContain('unsafe SVG content removed');
    expect(statusEl().textContent).toContain('embedded metadata removed');
  });
  it('clears the form after publishing and clears old errors', () => {
    add();
    expect(alertEl().textContent).not.toBe('');
    fillGood();
    add();
    expect(alertEl().textContent).toBe('');
    expect(field('Name').value).toBe('');
  });
});
