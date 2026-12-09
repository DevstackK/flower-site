import { describe, it, expect } from 'vitest';
import { columnsForWidth, layoutName, parseWidth, filterItems, categoriesOf, ITEMS } from '../src/s3_layout.js';

describe('layout logic', () => {
  it('gives 1, 2, 3 columns across breakpoints', () => {
    expect(columnsForWidth(320)).toBe(1);
    expect(columnsForWidth(767)).toBe(1);
    expect(columnsForWidth(768)).toBe(2);
    expect(columnsForWidth(1023)).toBe(2);
    expect(columnsForWidth(1024)).toBe(3);
    expect(columnsForWidth(1280)).toBe(3);
  });
  it('names layouts', () => {
    expect(layoutName(320)).toBe('mobile');
    expect(layoutName(768)).toBe('tablet');
    expect(layoutName(1280)).toBe('desktop');
  });
  it('parses widths', () => {
    expect(parseWidth('800')).toBe(800);
    expect(parseWidth(' 200 ')).toBe(200);
    expect(parseWidth('3000')).toBe(3000);
  });
  it('rejects bad input', () => {
    for (const bad of ['', 'abc', '199', '3001', '800.5', '-5']) {
      expect(() => parseWidth(bad)).toThrow(RangeError);
    }
    expect(() => columnsForWidth(-1)).toThrow(RangeError);
    expect(() => columnsForWidth(NaN)).toThrow(RangeError);
  });
  it('filters', () => {
    expect(filterItems(ITEMS, 'All')).toHaveLength(6);
    const spring = filterItems(ITEMS, 'Spring');
    expect(spring.length).toBeGreaterThan(0);
    expect(spring.every((i) => i.category === 'Spring')).toBe(true);
    expect(filterItems(ITEMS, 'None')).toEqual([]);
    expect(() => filterItems(null, 'All')).toThrow(TypeError);
    expect(categoriesOf(ITEMS)).toEqual(['Classic', 'Spring', 'Summer']);
  });
});
