export const NAV_LINKS = Object.freeze([
  Object.freeze({ id: 'home', label: 'Home', href: 'index.html' }),
  Object.freeze({ id: 'gallery', label: 'Gallery', href: 'gallery.html' })
]);

export const FOOTER_TEXT = '\u00a9 2024 Photo Gallery. All rights reserved.';

export const VIEWPORT_CONTENT = 'width=device-width, initial-scale=1';

/**
 * Builds the navigation link model for a page.
 * @param {string} currentId - id of the current page; one of 'home' or 'gallery'. Any other string marks no link as current.
 * @returns {Array<{id:string,label:string,href:string,current:boolean}>} links in display order; current is true for the matching link.
 * @throws {TypeError} if currentId is not a string.
 */
export function getNavItems(currentId) {
  if (typeof currentId !== 'string') throw new TypeError('currentId must be a string');
  return NAV_LINKS.map((l) => ({ id: l.id, label: l.label, href: l.href, current: l.id === currentId }));
}

/**
 * Checks that a URL is a local reference (not third-party).
 * @param {string} url - a URL or path string.
 * @returns {boolean} true when the URL is relative or protocol-free (no scheme and not starting with //), false otherwise.
 * @throws {TypeError} if url is not a string.
 */
export function isSelfHosted(url) {
  if (typeof url !== 'string') throw new TypeError('url must be a string');
  const u = url.trim();
  if (u.startsWith('//')) return false;
  return !/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(u);
}

/**
 * Computes the WCAG contrast ratio between two colours.
 * @param {string} fg - colour as '#rrggbb'.
 * @param {string} bg - colour as '#rrggbb'.
 * @returns {number} contrast ratio from 1 to 21.
 * @throws {TypeError} if a colour is not in '#rrggbb' form.
 */
export function contrastRatio(fg, bg) {
  const lum = (c) => {
    if (typeof c !== 'string' || !/^#[0-9a-fA-F]{6}$/.test(c)) throw new TypeError('colour must be #rrggbb');
    const ch = [1, 3, 5].map((i) => {
      const v = parseInt(c.slice(i, i + 2), 16) / 255;
      return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2];
  };
  const a = lum(fg);
  const b = lum(bg);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}
