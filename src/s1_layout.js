export const SITE_NAME = 'Petal';
export const DEFAULT_LANG = 'en';
export const NAV_ITEMS = [
  { id: 'home', label: 'Home', href: 'index.html' },
  { id: 'gallery', label: 'Gallery', href: 'gallery.html' }
];

/**
 * Escape HTML special characters.
 * @param {string} value any value; converted with String(); null/undefined become ''.
 * @returns {string} escaped text safe for HTML text and attribute contexts.
 */
export function escapeHtml(value) {
  if (value === null || value === undefined) return '';
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Render the shared header with navigation.
 * @param {string} currentId id of the current page: 'home' or 'gallery' (anything else marks none).
 * @returns {string} header HTML; the current link has aria-current="page".
 */
export function renderHeader(currentId) {
  const links = NAV_ITEMS.map((item) => {
    const cur = item.id === currentId ? ' aria-current="page"' : '';
    return '<li><a href="' + escapeHtml(item.href) + '"' + cur + '>' + escapeHtml(item.label) + '</a></li>';
  }).join('');
  return '<header><p class="site-name">' + escapeHtml(SITE_NAME) + '</p><nav aria-label="Main"><ul>' + links + '</ul></nav></header>';
}

/**
 * Render a full HTML page using the shared layout.
 * @param {{id: string, title: string, body?: string, lang?: string}} page id is 'home' or 'gallery'; title is plain text (escaped); body is plain text (escaped); lang is a non-empty language tag, default 'en'.
 * @returns {string} complete HTML document string.
 * @throws {Error} if page is not an object, id is unknown, or title is not a non-empty string, or lang is empty.
 */
export function renderPage(page) {
  if (!page || typeof page !== 'object') throw new Error('page is required');
  if (!NAV_ITEMS.some((i) => i.id === page.id)) throw new Error('unknown page id');
  if (typeof page.title !== 'string' || page.title.trim() === '') throw new Error('title is required');
  const lang = page.lang === undefined ? DEFAULT_LANG : page.lang;
  if (typeof lang !== 'string' || lang.trim() === '') throw new Error('lang is required');
  const title = escapeHtml(page.title);
  return '<!DOCTYPE html><html lang="' + escapeHtml(lang) + '"><head><meta charset="utf-8"><title>' + title + ' - ' + escapeHtml(SITE_NAME) + '</title></head><body>' +
    renderHeader(page.id) + '<main><h1>' + title + '</h1><p>' + escapeHtml(page.body || '') + '</p></main><footer><p>' + escapeHtml(SITE_NAME) + '</p></footer></body></html>';
}
