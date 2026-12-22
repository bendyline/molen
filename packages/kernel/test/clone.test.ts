import { describe, expect, it } from 'vitest';
import { cloneJson, patchJson } from '../src/clone';

describe('cloneJson', () => {
  it('copies records at every depth, aliasing nothing', () => {
    const value = { a: 1, list: [{ b: [1, 2] }], nested: { c: { d: null } }, flag: false };
    const copy = cloneJson(value);
    expect(copy).toEqual(value);
    expect(Object.keys(copy)).toEqual(Object.keys(value));
    copy.nested.c = { d: null };
    (copy.list[0] as { b: number[] }).b.push(3);
    expect(value).toEqual({ a: 1, list: [{ b: [1, 2] }], nested: { c: { d: null } }, flag: false });
  });

  it('keeps every legal key, and inherits none', () => {
    const value = JSON.parse('{"__proto__":{"x":1},"constructor":2,"list":[{"__proto__":3}]}');
    const copy = cloneJson(value);
    expect(Object.getPrototypeOf(copy)).toBe(null);
    expect(Object.keys(copy)).toEqual(['__proto__', 'constructor', 'list']);
    expect(JSON.stringify(copy)).toBe(JSON.stringify(value));
    expect('toString' in copy).toBe(false);
    // A key added later is a key, whatever it is called.
    const patched = patchJson(cloneJson({ a: 1 }), JSON.parse('{"__proto__":{"y":2}}'));
    expect(Object.keys(patched)).toEqual(['a', '__proto__']);
    expect(Object.getPrototypeOf(patched)).toBe(null);
  });

  it('copies a frozen record into one that can be written', () => {
    const copy = cloneJson(Object.freeze({ a: 1, b: Object.freeze({ c: 2 }) }));
    (copy as { a: number }).a = 5;
    (copy.b as { c: number }).c = 6;
    expect(copy).toEqual({ a: 5, b: { c: 6 } });
  });
});
