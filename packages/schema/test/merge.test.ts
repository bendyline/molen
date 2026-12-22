import { describe, expect, it } from 'vitest';
import { deepMergeJson, type JsonObject } from '../src/index';

describe('deepMergeJson', () => {
  it('merges records, replaces lists and drops what is undefined', () => {
    const base = { a: { b: 1, c: [1, 2] }, d: 'x', gone: undefined } as unknown as JsonObject;
    const override = { a: { c: [3], e: undefined }, f: { g: 1 } } as unknown as JsonObject;
    const merged = deepMergeJson(base, override);
    expect(JSON.stringify(merged)).toBe('{"a":{"b":1,"c":[3]},"d":"x","f":{"g":1}}');
    expect(Object.keys(merged)).toEqual(['a', 'd', 'f']);
    expect(JSON.stringify(base)).toBe('{"a":{"b":1,"c":[1,2]},"d":"x"}');
  });

  it('keeps a key called __proto__ as a key', () => {
    const merged = deepMergeJson(JSON.parse('{"__proto__":{"a":1}}'), JSON.parse('{"b":2}'));
    expect(Object.getPrototypeOf(merged)).toBe(null);
    expect(JSON.stringify(merged)).toBe('{"__proto__":{"a":1},"b":2}');
  });
});
