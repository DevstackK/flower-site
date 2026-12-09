const SVG_PREFIX = 'data:image/svg+xml;charset=utf-8,';

/**
 * Checks that an image source is built in code on this site (an inline SVG data string), not a remote or file path.
 * @param {string} path Image source to check. Only strings starting with 'data:image/svg+xml;charset=utf-8,' are accepted.
 * @returns {boolean} true when the source is a local inline SVG, otherwise false. Never throws.
 */
export function isLocalImagePath(path) {
  return typeof path === 'string' && path.startsWith(SVG_PREFIX) && path.length > SVG_PREFIX.length;
}

/**
 * Builds an inline SVG line drawing of a flower as an image source string.
 * @param {string} colour Petal fill colour as a 6-digit hex string such as '#f4d6cc'.
 * @param {number} petals Number of petals, integer from 3 to 12.
 * @returns {string} A data:image/svg+xml source string.
 * @throws {RangeError} If colour is not a 6-digit hex string or petals is not an integer from 3 to 12.
 */
export function buildFlowerSrc(colour, petals) {
  if (typeof colour !== 'string' || !/^#[0-9a-fA-F]{6}$/.test(colour)) {
    throw new RangeError('colour must be a 6-digit hex string');
  }
  if (!Number.isInteger(petals) || petals < 3 || petals > 12) {
    throw new RangeError('petals must be an integer from 3 to 12');
  }
  let p = '';
  for (let i = 0; i < petals; i++) {
    const a = Math.round((360 / petals) * i);
    p += '<ellipse cx="60" cy="26" rx="7" ry="14" fill="' + colour + '" stroke="#1a1c1a" stroke-width="1.2" transform="rotate(' + a + ' 60 40)"/>';
  }
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="240" height="240">' +
    '<rect width="120" height="120" fill="#eceeea"/>' +
    '<path d="M60 44 L60 112" stroke="#1a1c1a" stroke-width="1.4" fill="none"/>' +
    '<path d="M60 92 C46 90 40 80 38 72 C50 74 58 82 60 92 Z" fill="#dcebdf" stroke="#1a1c1a" stroke-width="1.2"/>' +
    p + '<circle cx="60" cy="40" r="6" fill="#f8f5ee" stroke="#1a1c1a" stroke-width="1.2"/></svg>';
  return SVG_PREFIX + encodeURIComponent(svg);
}

const FLOWERS = [
  ['Daisy', '#ffffff', 10, 'A white daisy with narrow petals around a pale centre on a slender stem'],
  ['Lavender', '#d9d2ec', 6, 'A lavender bloom with soft violet petals on a thin stem'],
  ['Peony', '#f8e1da', 12, 'A full blush-pink peony with layered petals on a single stem'],
  ['Rose', '#f1c9c0', 8, 'A rose in muted terracotta pink with rounded petals on a stem with one leaf'],
  ['Sunflower', '#f3e2a6', 12, 'A sunflower with long golden petals around a round centre'],
  ['Tulip', '#f4d6cc', 3, 'A tulip with three smooth petals on a straight green stem']
];

/**
 * Returns the gallery items with image source, caption, alt text, size and loading mode.
 * @param {number} [eagerCount=3] How many leading items load eagerly (above the fold); integer from 0 to 6.
 * @returns {Array<{name:string, alt:string, src:string, width:number, height:number, loading:string}>} Items; the first eagerCount are 'eager', the rest 'lazy'.
 * @throws {RangeError} If eagerCount is not an integer from 0 to 6.
 */
export function getGalleryItems(eagerCount = 3) {
  if (!Number.isInteger(eagerCount) || eagerCount < 0 || eagerCount > FLOWERS.length) {
    throw new RangeError('eagerCount must be an integer from 0 to ' + FLOWERS.length);
  }
  return FLOWERS.map((f, i) => ({
    name: f[0],
    alt: f[3],
    src: buildFlowerSrc(f[1], f[2]),
    width: 240,
    height: 240,
    loading: i < eagerCount ? 'eager' : 'lazy'
  }));
}

/**
 * Builds the gallery status message.
 * @param {number} shown Number of flowers currently shown; integer >= 0.
 * @returns {string} 'No flowers to show right now.' for 0, '1 flower shown.' for 1, otherwise 'N flowers shown.'.
 * @throws {RangeError} If shown is not a non-negative integer.
 */
export function statusMessage(shown) {
  if (!Number.isInteger(shown) || shown < 0) {
    throw new RangeError('shown must be a non-negative integer');
  }
  if (shown === 0) return 'No flowers to show right now.';
  return shown + (shown === 1 ? ' flower shown.' : ' flowers shown.');
}
