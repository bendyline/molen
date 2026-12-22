/**
 * Reading documents a newer molen wrote: keys this version's schema does not know are left out
 * instead of failing the document.
 *
 * Formats grow by adding optional fields (a lamp's `light`, an engine's `windmillPower`). An
 * engine already shipped, in an app or a cached page, then meets content packs built by a newer
 * one, and every format here is a `strictObject`: one new field failed the document, and where
 * a loader reads its documents as a set (a style pack, a landmark catalog, the packs of an
 * index), the whole set. An Earth view drew plain boxes. A field an older engine can safely
 * ignore is the additive kind of change; anything an older engine would misread bumps the format
 * version, which still fails as it should.
 *
 * `parseIgnoringUnknownKeys` is the zod-level reader; `validateByKind(kind, data,
 * { unknownKeys: 'ignore' })` does the same with the registry's checks and reports each key it
 * left out as a notice (`ignored_unknown_key`). Runtime loaders of built content use them;
 * authoring and pack tools keep rejecting unknown keys, so a typo is still an error where it
 * can be fixed.
 *
 * Only keys are dropped. A value this version does not know (a new enum member, a new union
 * branch) still fails its document. Keys reported inside a union are removed only from a branch
 * whose every complaint is an unknown key, so a key another branch needs is never taken.
 */

import type { z } from 'zod';

/** A zod issue as far as this module reads one. */
interface KeyIssue {
  code?: string;
  path: PropertyKey[];
  keys?: string[];
  errors?: KeyIssue[][];
}

/** Rounds of remove-and-check before giving up (unions can reveal keys one level at a time). */
const MAX_ROUNDS = 8;

/**
 * A copy of the plain objects and arrays in `value` (what a JSON document is made of); anything
 * else is shared. Only what is copied is ever changed.
 */
function copyPlain(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(copyPlain);
  if (value === null || typeof value !== 'object') return value;
  const proto = Object.getPrototypeOf(value);
  if (proto !== Object.prototype && proto !== null) return value;
  // Not begun as `Object.create(null)`, which V8 would keep as a hash table for life.
  const out: Record<string, unknown> = { ...value };
  if (proto === null) Object.setPrototypeOf(out, null);
  for (const [key, item] of Object.entries(out))
    if (typeof item === 'object' && item !== null) out[key] = copyPlain(item);
  return out;
}

const escapePointer = (segment: string): string =>
  segment.replaceAll('~', '~0').replaceAll('/', '~1');

/** A JSON Pointer for a zod path. */
export function pointerOf(path: readonly PropertyKey[]): string {
  return path.map((segment) => `/${escapePointer(String(segment))}`).join('');
}

function valueAt(root: unknown, path: readonly PropertyKey[]): unknown {
  let current = root;
  for (const segment of path) {
    if (current === null || typeof current !== 'object') return undefined;
    current = (current as Record<PropertyKey, unknown>)[segment];
  }
  return current;
}

/** Every issue is an unknown key, here or in a union branch that is itself only unknown keys. */
function onlyUnknownKeys(issues: readonly KeyIssue[]): boolean {
  return issues.every(
    (issue) =>
      issue.code === 'unrecognized_keys' ||
      (issue.code === 'invalid_union' &&
        Array.isArray(issue.errors) &&
        issue.errors.some((branch) => branch.length > 0 && onlyUnknownKeys(branch))),
  );
}

/** The unknown keys the issues name, as [object path, key] pairs. */
function unknownKeyPaths(
  issues: readonly KeyIssue[],
  base: readonly PropertyKey[],
): PropertyKey[][] {
  const out: PropertyKey[][] = [];
  for (const issue of issues) {
    const at = [...base, ...issue.path];
    if (issue.code === 'unrecognized_keys') {
      for (const key of issue.keys ?? []) out.push([...at, key]);
    } else if (issue.code === 'invalid_union' && Array.isArray(issue.errors)) {
      // Union branch paths are relative to the union. Only a branch that fails on unknown keys
      // alone is the one the document meant; another branch's "unknown" keys may be this one's.
      const branch = issue.errors.find((errors) => errors.length > 0 && onlyUnknownKeys(errors));
      if (branch !== undefined) out.push(...unknownKeyPaths(branch, at));
    }
  }
  return out;
}

/**
 * Remove the keys `issues` report as unknown from `target`, in place. Returns the JSON Pointer
 * of each key removed (none when the issues name no key that is there).
 */
export function removeUnknownKeys(target: unknown, issues: readonly KeyIssue[]): string[] {
  const removed: string[] = [];
  for (const path of unknownKeyPaths(issues, [])) {
    const key = path[path.length - 1] as PropertyKey;
    const parent = valueAt(target, path.slice(0, -1));
    if (parent === null || typeof parent !== 'object' || Array.isArray(parent)) continue;
    if (!Object.hasOwn(parent, key)) continue;
    delete (parent as Record<PropertyKey, unknown>)[key];
    removed.push(pointerOf(path));
  }
  return removed;
}

/** Whether a zod error names any unknown key (at the top or in a union branch). */
export function hasUnknownKeys(issues: readonly KeyIssue[]): boolean {
  return unknownKeyPaths(issues, []).length > 0;
}

/**
 * `schema.safeParse`, leaving out keys the schema does not know: they are removed from a copy
 * of `data` (never from `data` itself) and the copy checked again. `ignored` receives each removed
 * key's JSON Pointer. Any other problem fails as it would without this.
 */
export function safeParseIgnoringUnknownKeys<T>(
  schema: z.ZodType<T>,
  data: unknown,
  ignored?: (pointer: string) => void,
): ReturnType<z.ZodType<T>['safeParse']> {
  let input = data;
  let copied = false;
  let result = schema.safeParse(input);
  for (let round = 0; !result.success && round < MAX_ROUNDS; round++) {
    const issues = result.error.issues as unknown as KeyIssue[];
    if (!hasUnknownKeys(issues)) break;
    if (!copied) {
      input = copyPlain(input);
      copied = true;
    }
    const removed = removeUnknownKeys(input, issues);
    if (removed.length === 0) break;
    for (const pointer of removed) ignored?.(pointer);
    result = schema.safeParse(input);
  }
  return result;
}

/**
 * `schema.parse`, leaving out keys the schema does not know (see
 * `safeParseIgnoringUnknownKeys`). Throws the schema's own error for anything else.
 */
export function parseIgnoringUnknownKeys<T>(
  schema: z.ZodType<T>,
  data: unknown,
  ignored?: (pointer: string) => void,
): T {
  const result = safeParseIgnoringUnknownKeys(schema, data, ignored);
  if (!result.success) throw result.error;
  return result.data;
}
