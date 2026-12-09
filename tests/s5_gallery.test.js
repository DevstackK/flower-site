import { describe, it, expect } from 'vitest';
import { validateItem, sanitizeSvg, buildGallery, imageAttrs, MAX_IMAGE_BYTES, IMAGE_SIZES } from '../src/s5_gallery.js';

const good = () => ({ name: 'Rose', caption: 'A rose', alt: 'Red rose', licence: 'CC-BY 4.0', attribution: 'J. Doe', src: 'img/rose.jpg', sizeBytes: 1000 });

describe('validateItem', () => {
  it('accepts a complete item', () => {
    const r = validateItem(good());
    expect(r.ok).toBe(true);
    expect(r.item.name).toBe('Rose');
  });
  it.each(['name', 'caption', 'alt', 'licence', 'attribution'])('refuses missing %s', (f) => {
    const i = good();
    i[f] = '   ';
    const r = validateItem(i);
    expect(r.ok).toBe(false);
    expect(r.item).toBe(null);
    expect(r.errors.join(' ')).toContain(f);
  });
  it('refuses oversized images but accepts the exact limit', () => {
    expect(validateItem({ ...good(), sizeBytes: MAX_IMAGE_BYTES + 1 }).ok).toBe(false);
    expect(validateItem({ ...good(), sizeBytes: MAX_IMAGE_BYTES }).ok).toBe(true);
  });
  it('refuses bad size and bad src', () => {
    expect(validateItem({ ...good(), sizeBytes: NaN }).ok).toBe(false);
    expect(validateItem({ ...good(), src: 'javascript:alert(1)' }).ok).toBe(false);
    expect(validateItem({ ...good(), src: 'https://x.com/a.png' }).ok).toBe(false);
  });
  it('strips svg scripts and flags metadata', () => {
    const r = validateItem({ ...good(), src: 'a.svg', svg: '<svg><script>x()</script></svg>', hasMetadata: true });
    expect(r.ok).toBe(true);
    expect(r.item.svg).toBe('<svg></svg>');
    expect(r.item.hasMetadata).toBe(false);
    expect(r.stripped.length).toBe(2);
  });
  it('throws on non-object', () => {
    expect(() => validateItem(null)).toThrow(TypeError);
  });
});

describe('sanitizeSvg', () => {
  it('removes scripts, handlers, metadata, foreignObject, js links', () => {
    const r = sanitizeSvg('<svg onload="x()"><metadata>m</metadata><foreignObject>f</foreignObject><a href="javascript:x()"><circle/></a></svg>');
    expect(r.changed).toBe(true);
    expect(r.svg).not.toMatch(/onload|metadata|foreignObject|javascript/i);
    expect(r.svg).toContain('<circle/>');
  });
  it('leaves clean svg unchanged', () => {
    expect(sanitizeSvg('<svg><circle/></svg>').changed).toBe(false);
  });
  it('throws on non-string', () => {
    expect(() => sanitizeSvg(5)).toThrow(TypeError);
  });
});

describe('buildGallery', () => {
  it('publishes only valid items', () => {
    const bad = { ...good(), licence: '' };
    const r = buildGallery([good(), bad]);
    expect(r.published.length).toBe(1);
    expect(r.rejected[0].index).toBe(1);
  });
  it('throws on non-array', () => {
    expect(() => buildGallery({})).toThrow(TypeError);
  });
});

describe('imageAttrs', () => {
  it('uses lazy loading, dimensions and sizes', () => {
    const a = imageAttrs(good());
    expect(a.loading).toBe('lazy');
    expect(a.sizes).toBe(IMAGE_SIZES);
    expect(a.width).toBe('400');
    expect(a.alt).toBe('Red rose');
  });
});
