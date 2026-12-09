const COLOR_PATTERN = /^var\(--[a-z-]+\)$/;

const FLOWERS = [
  { id: 'rose', name: 'Rose', petals: 8, petalColor: 'var(--primary)', centerColor: 'var(--tertiary)' },
  { id: 'daisy', name: 'Daisy', petals: 12, petalColor: 'var(--surface-container-high)', centerColor: 'var(--secondary)' },
  { id: 'tulip', name: 'Tulip', petals: 6, petalColor: 'var(--error)', centerColor: 'var(--on-surface-variant)' },
  { id: 'lavender', name: 'Lavender', petals: 5, petalColor: 'var(--secondary)', centerColor: 'var(--primary-container)' },
  { id: 'sunflower', name: 'Sunflower', petals: 16, petalColor: 'var(--tertiary)', centerColor: 'var(--on-surface)' },
  { id: 'peony', name: 'Peony', petals: 10, petalColor: 'var(--primary-container)', centerColor: 'var(--primary)' }
];

/**
 * Returns the gallery flowers.
 * @returns {Array<{id: string, name: string, petals: number, petalColor: string, centerColor: string}>} a fresh array of copies; colors are CSS var() strings.
 * Throws nothing.
 */
export function getFlowers() {
  return FLOWERS.map((f) => ({ ...f }));
}

/**
 * Checks that a flower description can be drawn.
 * @param {{name: string, petals: number, petalColor: string, centerColor: string}} flower name non-empty string; petals integer 3..24; colors strings like 'var(--primary)'.
 * @returns {true} when valid.
 * @throws {TypeError} if flower is not an object.
 * @throws {Error} if any field is invalid.
 */
export function validateFlower(flower) {
  if (flower === null || typeof flower !== 'object') throw new TypeError('Flower must be an object');
  if (typeof flower.name !== 'string' || flower.name.trim() === '') throw new Error('Flower needs a name');
  if (!Number.isInteger(flower.petals) || flower.petals < 3 || flower.petals > 24) throw new Error('Petals must be an integer from 3 to 24');
  if (typeof flower.petalColor !== 'string' || !COLOR_PATTERN.test(flower.petalColor)) throw new Error('Invalid petal color');
  if (typeof flower.centerColor !== 'string' || !COLOR_PATTERN.test(flower.centerColor)) throw new Error('Invalid center color');
  return true;
}

/**
 * Single source for the caption text, also used as the image's accessible label.
 * @param {{name: string}} flower object with a non-empty string name.
 * @returns {string} the caption text (the trimmed name).
 * @throws {Error} if the name is missing or empty.
 */
export function captionFor(flower) {
  if (!flower || typeof flower.name !== 'string' || flower.name.trim() === '') throw new Error('Flower needs a name');
  return flower.name.trim();
}

/**
 * Evenly spaced petal rotation angles in degrees.
 * @param {number} count integer 1..64.
 * @returns {number[]} count angles starting at 0, step 360/count.
 * @throws {Error} if count is not an integer in range.
 */
export function petalAngles(count) {
  if (!Number.isInteger(count) || count < 1 || count > 64) throw new Error('Count must be an integer from 1 to 64');
  const out = [];
  for (let i = 0; i < count; i++) out.push((360 / count) * i);
  return out;
}
