export const MAX_IMAGE_BYTES = 204800;
export const REQUIRED_FIELDS = ['name', 'caption', 'alt', 'licence', 'attribution'];
export const IMAGE_SIZES = '(max-width: 640px) 100vw, 400px';
const SRC_PATTERN = /^\/?[\w-]+(?:\/[\w-]+)*\.(?:png|jpe?g|webp|avif|gif|svg)$/i;
const SVG_RULES = [
  /<script[\s\S]*?<\/script\s*>/gi,
  /<script\b[^>]*>/gi,
  /<metadata[\s\S]*?<\/metadata\s*>/gi,
  /<foreignObject[\s\S]*?<\/foreignObject\s*>/gi,
  /\son\w+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi,
  /\s(?:xlink:)?href\s*=\s*("\s*javascript:[^"]*"|'\s*javascript:[^']*')/gi
];

/**
 * Strip scripts, event-handler attributes, javascript: links, foreignObject and metadata from SVG markup.
 * @param {string} svg SVG source text.
 * @returns {{svg: string, changed: boolean}} cleaned markup and whether anything was removed.
 * @throws {TypeError} if svg is not a string.
 */
export function sanitizeSvg(svg) {
  if (typeof svg !== 'string') throw new TypeError('svg must be a string');
  let out = svg;
  for (const rule of SVG_RULES) out = out.replace(rule, '');
  return { svg: out, changed: out !== svg };
}

/**
 * Validate one gallery item.
 * @param {{name: string, caption: string, alt: string, licence: string, attribution: string, src: string, sizeBytes: number, svg?: string, hasMetadata?: boolean}} item
 *   Text fields must be non-blank strings; src a relative image path (png, jpg, jpeg, webp, avif, gif, svg);
 *   sizeBytes a finite number >= 0 and <= MAX_IMAGE_BYTES; svg optional markup (stripped); hasMetadata optional boolean (metadata is stripped).
 * @returns {{ok: boolean, errors: string[], item: object|null, stripped: string[]}} item is a cleaned copy when ok, else null.
 * @throws {TypeError} if item is not an object.
 */
export function validateItem(item) {
  if (item === null || typeof item !== 'object' || Array.isArray(item)) throw new TypeError('item must be an object');
  const errors = [];
  const stripped = [];
  const clean = {};
  for (const f of REQUIRED_FIELDS) {
    const v = item[f];
    if (typeof v !== 'string' || v.trim() === '') errors.push(f + ' is required');
    else clean[f] = v.trim();
  }
  if (typeof item.src !== 'string' || !SRC_PATTERN.test(item.src.trim())) errors.push('src must be a relative image path');
  else clean.src = item.src.trim();
  const size = item.sizeBytes;
  if (typeof size !== 'number' || !Number.isFinite(size) || size < 0) errors.push('sizeBytes must be a number');
  else if (size > MAX_IMAGE_BYTES) errors.push('image exceeds size limit of ' + MAX_IMAGE_BYTES + ' bytes');
  else clean.sizeBytes = size;
  if (typeof item.svg === 'string' && item.svg !== '') {
    const r = sanitizeSvg(item.svg);
    clean.svg = r.svg;
    if (r.changed) stripped.push('unsafe SVG content removed');
  }
  if (item.hasMetadata === true) stripped.push('embedded metadata removed');
  if (errors.length) return { ok: false, errors, item: null, stripped };
  clean.hasMetadata = false;
  return { ok: true, errors, item: clean, stripped };
}

/**
 * Validate a list of items; invalid ones are refused and not published.
 * @param {object[]} items array of item records (see validateItem).
 * @returns {{published: object[], rejected: {index: number, name: string, errors: string[]}[]}}
 * @throws {TypeError} if items is not an array or an entry is not an object.
 */
export function buildGallery(items) {
  if (!Array.isArray(items)) throw new TypeError('items must be an array');
  const published = [];
  const rejected = [];
  items.forEach((it, index) => {
    const r = validateItem(it);
    if (r.ok) published.push(r.item);
    else rejected.push({ index, name: typeof it.name === 'string' ? it.name : '', errors: r.errors });
  });
  return { published, rejected };
}

/**
 * Attributes for rendering a published item's image (lazy loading, fixed size, responsive sizes).
 * @param {{src: string, alt: string}} item a validated item.
 * @returns {{src: string, alt: string, loading: string, decoding: string, width: string, height: string, sizes: string}}
 * @throws {TypeError} if item is not an object.
 */
export function imageAttrs(item) {
  if (item === null || typeof item !== 'object') throw new TypeError('item must be an object');
  return { src: item.src, alt: item.alt, loading: 'lazy', decoding: 'async', width: '400', height: '300', sizes: IMAGE_SIZES };
}
