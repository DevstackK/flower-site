export const HOME_HREF = './';
export const GALLERY_HREF = 'gallery.html';

/**
 * Returns the site navigation links.
 * @returns {{label: string, href: string}[]} Two links in order: Home, Gallery. Never throws.
 */
export function getNavLinks() {
  return [
    { label: 'Home', href: HOME_HREF },
    { label: 'Gallery', href: GALLERY_HREF },
  ];
}

/**
 * Returns the introductory content of the home page.
 * @returns {{title: string, paragraphs: string[], highlights: string[]}} title is non-empty, paragraphs and highlights are non-empty arrays of non-empty strings. Never throws.
 */
export function getIntro() {
  return {
    title: 'Petal: a quiet home for flowers',
    paragraphs: [
      'Petal is a calm editorial site dedicated to the appreciation of flowers.',
      'Slow down, look closely at petals, colour and form, and enjoy the unhurried beauty of the natural world.',
    ],
    highlights: ['Roses', 'Tulips', 'Peonies'],
  };
}
