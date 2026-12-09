/**
 * Returns the list of flowers in the gallery.
 * @returns {{id:string,name:string,description:string,color:string,center:string}[]} new array of flower records; id is a lowercase slug, color and center are CSS hex colours.
 * Throws no errors.
 */
export function getFlowers() {
  return [
    { id: 'rose', name: 'Rose', description: 'A pink rose with layered round petals', color: '#e75480', center: '#8b1a3a' },
    { id: 'sunflower', name: 'Sunflower', description: 'A yellow sunflower with a large brown centre', color: '#f9c80e', center: '#5c3a1e' },
    { id: 'daisy', name: 'Daisy', description: 'A white daisy with a yellow centre', color: '#ffffff', center: '#f2b705' },
    { id: 'tulip', name: 'Tulip', description: 'A red tulip with a cup-shaped bloom on a green stem', color: '#d62828', center: '#7a1010' },
    { id: 'lavender', name: 'Lavender', description: 'A purple lavender spike with small blossoms', color: '#9b6bcc', center: '#5b3a8c' },
    { id: 'violet', name: 'Violet', description: 'A blue violet with five rounded petals', color: '#4b6cc1', center: '#f5e663' }
  ];
}

/**
 * Computes how many grid columns fit a viewport width.
 * @param {number} width viewport width in px, finite number >= 0
 * @returns {number} 1 (<600), 2 (<900), 3 (<1280), 4 otherwise
 * Throws TypeError if width is not a finite number or is negative.
 */
export function columnsForWidth(width) {
  if (typeof width !== 'number' || !Number.isFinite(width) || width < 0) {
    throw new TypeError('width must be a finite number >= 0');
  }
  if (width < 600) return 1;
  if (width < 900) return 2;
  if (width < 1280) return 3;
  return 4;
}

/**
 * Builds the text alternative for a flower illustration.
 * @param {{name:string,description:string}} flower record with non-empty strings
 * @returns {string} text such as "Rose: A pink rose ..."
 * Throws TypeError if name or description is missing or empty.
 */
export function altText(flower) {
  if (!flower || typeof flower.name !== 'string' || !flower.name || typeof flower.description !== 'string' || !flower.description) {
    throw new TypeError('flower needs name and description');
  }
  return flower.name + ': ' + flower.description;
}
