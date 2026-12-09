export const SITE_NAME = 'Flower Garden';

export const GALLERY_HREF = 'gallery.html';

export const GALLERY_LINK_TEXT = 'Open the flower gallery';

/**
 * Builds the introduction content of the home page.
 * @param {string} siteName Non-empty site name, e.g. 'Flower Garden'.
 * @returns {{heading: string, paragraphs: string[], galleryHref: string, galleryLinkText: string}} Content for the page.
 * @throws {TypeError} If siteName is not a non-empty string.
 */
export function getIntroduction(siteName) {
  if (typeof siteName !== 'string' || siteName.trim() === '') {
    throw new TypeError('siteName must be a non-empty string');
  }
  return {
    heading: 'Welcome to ' + siteName,
    paragraphs: [
      siteName + ' is a website about flowers: their colours, shapes and the seasons in which they bloom.',
      'Browse our gallery to discover roses, tulips, daisies and many more beautiful flowers.'
    ],
    galleryHref: GALLERY_HREF,
    galleryLinkText: GALLERY_LINK_TEXT
  };
}

/**
 * Builds the page title.
 * @param {string} siteName Non-empty site name.
 * @returns {string} Descriptive document title.
 * @throws {TypeError} If siteName is not a non-empty string.
 */
export function getTitle(siteName) {
  if (typeof siteName !== 'string' || siteName.trim() === '') {
    throw new TypeError('siteName must be a non-empty string');
  }
  return 'Home - ' + siteName + ' - flower introduction and gallery';
}
