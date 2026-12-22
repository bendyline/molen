import type { JsonObject, JsonValue } from '@bendyline/molen-schema';

/**
 * Structured deep clone of pure-JSON data. Used so stored components never alias caller data.
 *
 * Gotcha: copy a record whole and then take away its prototype. V8 keeps anything begun as
 * `Object.create(null)` as a hash table for life: a vehicle's state of seventeen numbers took
 * three times the memory and twice as long to read, and a replay keeps thousands of them.
 */
export function cloneJson<T extends JsonValue>(value: T): T {
  if (value === null || typeof value !== 'object') return value;
  if (Array.isArray(value)) return value.map((v) => cloneJson(v)) as T;
  // Null-prototype records preserve every legal JSON key, including "__proto__" and
  // "constructor", without invoking inherited setters.
  const out = Object.setPrototypeOf({ ...value }, null) as Record<string, JsonValue>;
  for (const key in out) {
    const part = out[key];
    if (typeof part === 'object' && part !== null) out[key] = cloneJson(part);
  }
  return out as T;
}

/** Deep-freeze pure-JSON data (dev mode) so in-place mutation throws instead of corrupting deltas. */
export function deepFreeze<T extends JsonValue>(value: T): T {
  if (value === null || typeof value !== 'object') return value;
  for (const key of Object.keys(value)) {
    deepFreeze((value as Record<string, JsonValue>)[key] as JsonValue);
  }
  Object.freeze(value);
  return value;
}

/**
 * Shallow-merge a partial patch into a clone of base (whole-component semantics at top level).
 * The result is a fresh null-prototype object, like every other stored component.
 */
export function patchJson<T extends JsonObject>(base: T, partial: Partial<T>): T {
  const out = cloneJson(base) as Record<string, JsonValue>;
  for (const key of Object.keys(partial)) {
    out[key] = cloneJson((partial as Record<string, JsonValue>)[key] as JsonValue);
  }
  return out as T;
}
