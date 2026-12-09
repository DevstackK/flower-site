export const MIN_WIDTH = 200;
export const MAX_WIDTH = 3000;

export const ITEMS = [
  { id: 'rose', name: 'Rose', category: 'Classic', color: 'var(--primary)' },
  { id: 'tulip', name: 'Tulip', category: 'Spring', color: 'var(--secondary)' },
  { id: 'peony', name: 'Peony', category: 'Spring', color: 'var(--tertiary)' },
  { id: 'lily', name: 'Lily', category: 'Summer', color: 'var(--primary-container)' },
  { id: 'daisy', name: 'Daisy', category: 'Summer', color: 'var(--surface-container-high)' },
  { id: 'orchid', name: 'Orchid', category: 'Classic', color: 'var(--on-surface-variant)' }
];

/**
 * Number of gallery columns for a width.
 * @param {number} width viewport width in px, finite number >= 0
 * @returns {number} 1 below 768, 2 from 768 to 1023, 3 from 1024
 * @throws {RangeError} if width is not a finite number >= 0
 */
export function columnsForWidth(width) {
  if (typeof width !== 'number' || !Number.isFinite(width) || width < 0) {
    throw new RangeError('Width must be a number of 0 or more');
  }
  if (width < 768) return 1;
  if (width < 1024) return 2;
  return 3;
}

/**
 * Name of the layout for a width.
 * @param {number} width viewport width in px, finite number >= 0
 * @returns {string} 'mobile' (<768), 'tablet' (<1024) or 'desktop'
 * @throws {RangeError} if width is not a finite number >= 0
 */
export function layoutName(width) {
  const c = columnsForWidth(width);
  return c === 1 ? 'mobile' : c === 2 ? 'tablet' : 'desktop';
}

/**
 * Parse a width typed by the user.
 * @param {string} text whole number of px as text, 200 to 3000
 * @returns {number} the width as an integer
 * @throws {RangeError} if text is empty, not a whole number, or outside 200 to 3000
 */
export function parseWidth(text) {
  const t = String(text == null ? '' : text).trim();
  if (!/^\d+$/.test(t)) throw new RangeError('Enter a whole number of pixels between 200 and 3000');
  const n = Number(t);
  if (n < MIN_WIDTH || n > MAX_WIDTH) throw new RangeError('Width must be between 200 and 3000 pixels');
  return n;
}

/**
 * Filter gallery items by category.
 * @param {Array<{id:string,name:string,category:string,color:string}>} items list of items
 * @param {string} category category name, or 'All' for every item
 * @returns {Array} matching items in original order
 * @throws {TypeError} if items is not an array
 */
export function filterItems(items, category) {
  if (!Array.isArray(items)) throw new TypeError('items must be an array');
  if (category === 'All') return items.slice();
  return items.filter((i) => i.category === category);
}

/**
 * Distinct categories in order of first appearance.
 * @param {Array<{category:string}>} items list of items
 * @returns {string[]} category names
 * @throws {TypeError} if items is not an array
 */
export function categoriesOf(items) {
  if (!Array.isArray(items)) throw new TypeError('items must be an array');
  return [...new Set(items.map((i) => i.category))];
}
