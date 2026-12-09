export const MIN_WIDTH = 320;
export const TABLET_MIN = 640;
export const DESKTOP_MIN = 1024;
export const MAX_CONTAINER = 1200;
export const TILE_COUNT = 6;

/**
 * Validate a viewport width.
 * @param {number} width finite number of CSS pixels, >= 320
 * @returns {number} the same width
 * @throws {RangeError} if width is not a finite number or is below 320
 */
export function checkWidth(width) {
  if (typeof width !== 'number' || !Number.isFinite(width)) throw new RangeError('Enter a width in pixels');
  if (width < MIN_WIDTH) throw new RangeError('Width must be at least ' + MIN_WIDTH + 'px');
  return width;
}

/**
 * Parse text typed by a user into a width.
 * @param {string} text decimal text such as '768'
 * @returns {number} the width in px
 * @throws {RangeError} if text is blank, not numeric, or below 320
 */
export function parseWidth(text) {
  const t = String(text).trim();
  if (t === '') throw new RangeError('Enter a width in pixels');
  return checkWidth(Number(t));
}

/**
 * Name the breakpoint for a width.
 * @param {number} width finite number, >= 320
 * @returns {'mobile'|'tablet'|'desktop'} breakpoint name (mobile <640, tablet 640-1023, desktop >=1024)
 * @throws {RangeError} if width is invalid
 */
export function breakpointForWidth(width) {
  checkWidth(width);
  if (width >= DESKTOP_MIN) return 'desktop';
  if (width >= TABLET_MIN) return 'tablet';
  return 'mobile';
}

/**
 * Gallery column count for a width.
 * @param {number} width finite number, >= 320
 * @returns {number} 1 on mobile, 2 on tablet, 3 on desktop
 * @throws {RangeError} if width is invalid
 */
export function columnsForWidth(width) {
  const b = breakpointForWidth(width);
  return b === 'desktop' ? 3 : b === 'tablet' ? 2 : 1;
}

/**
 * CSS grid-template-columns value for a column count (single source for page and tests).
 * @param {number} columns integer >= 1
 * @returns {string} e.g. 'repeat(2, minmax(0, 1fr))'
 * @throws {RangeError} if columns is not a positive integer
 */
export function gridTemplate(columns) {
  if (!Number.isInteger(columns) || columns < 1) throw new RangeError('columns must be a positive integer');
  return 'repeat(' + columns + ', minmax(0, 1fr))';
}

/**
 * Width the page content occupies: never wider than the viewport nor the 1200px container.
 * @param {number} width finite number, >= 320
 * @returns {number} content width in px
 * @throws {RangeError} if width is invalid
 */
export function contentWidth(width) {
  return Math.min(checkWidth(width), MAX_CONTAINER);
}

/**
 * Summary sentence shown on the page.
 * @param {number} width finite number, >= 320
 * @returns {string} text like 'Width 800px: tablet, 2 columns'
 * @throws {RangeError} if width is invalid
 */
export function describeLayout(width) {
  const c = columnsForWidth(width);
  return 'Width ' + width + 'px: ' + breakpointForWidth(width) + ', ' + c + (c === 1 ? ' column' : ' columns');
}
