import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import {
  getSchema,
  parseIgnoringUnknownKeys,
  safeParseIgnoringUnknownKeys,
  validate,
} from '../src/index';

/** The registry's pack manifest example, plus fields a newer molen might write. */
function newerManifest(): Record<string, unknown> {
  const example = structuredClone(getSchema('pack')?.meta.examples[0]) as Record<string, unknown>;
  const entries = example.entries as Record<string, Record<string, unknown>>;
  (entries['NOTICE.md'] as Record<string, unknown>).checksumAlgorithm = 'sha256';
  return { ...example, publisher: 'a newer molen' };
}

describe("validate with unknownKeys: 'ignore'", () => {
  it('rejects unknown keys by default', () => {
    const r = validate('pack', newerManifest());
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.issues.map((issue) => issue.code)).toContain('unrecognized_keys');
  });

  it('leaves unknown keys out and reports each as a notice', () => {
    const doc = newerManifest();
    const before = structuredClone(doc);
    const r = validate('pack', doc, { unknownKeys: 'ignore' });
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.value).not.toHaveProperty('publisher');
    expect(r.value.entries['NOTICE.md']).not.toHaveProperty('checksumAlgorithm');
    const ignored = (r.notices ?? []).filter((n) => n.code === 'ignored_unknown_key');
    expect(ignored.map((n) => n.path).sort()).toEqual([
      '/entries/NOTICE.md/checksumAlgorithm',
      '/publisher',
    ]);
    expect(ignored.every((n) => n.severity === 'notice')).toBe(true);
    // The caller's document is never changed.
    expect(doc).toEqual(before);
  });

  it('still fails a value this version does not know', () => {
    const doc = { ...newerManifest(), version: 7 };
    const r = validate('pack', doc, { unknownKeys: 'ignore' });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.issues.map((issue) => issue.path)).toContain('/version');
  });

  it('still fails a newer format version', () => {
    const doc = { ...newerManifest(), format: 'molen/pack@2' };
    const r = validate('pack', doc, { unknownKeys: 'ignore' });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.issues[0]?.code).toBe('format_version_skew');
  });

  it('keeps an unknown field inside component data and reports it', () => {
    const doc = structuredClone(getSchema('types')?.meta.examples[0]) as {
      types: Record<string, { components: Record<string, Record<string, unknown>> }>;
    };
    const car = doc.types['train.car'];
    (car?.components.transform as Record<string, unknown>).brandNew = 1;
    expect(validate('types', doc).ok).toBe(false);
    const r = validate('types', doc, { unknownKeys: 'ignore' });
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.notices?.map((n) => [n.code, n.path])).toEqual([
      ['ignored_unknown_key', '/types/train.car/components/transform/brandNew'],
    ]);
  });

  it('accepts a valid document unchanged, with no notices', () => {
    const example = getSchema('pack')?.meta.examples[0];
    const r = validate('pack', example, { unknownKeys: 'ignore' });
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.notices).toBeUndefined();
  });
});

describe('parseIgnoringUnknownKeys', () => {
  const branchA = z.strictObject({ kind: z.literal('a'), size: z.number() });
  const branchB = z.strictObject({ kind: z.literal('b'), color: z.string() });
  const doc = z.strictObject({
    name: z.string(),
    parts: z.array(z.union([branchA, branchB])),
    nested: z.strictObject({ depth: z.number() }).optional(),
  });

  it('drops unknown keys at every depth, in arrays and in union branches', () => {
    const ignored: string[] = [];
    const value = parseIgnoringUnknownKeys(
      doc,
      {
        name: 'n',
        extra: true,
        parts: [
          { kind: 'a', size: 1, glow: 2 },
          { kind: 'b', color: 'red' },
        ],
        nested: { depth: 3, newer: 'x' },
      },
      (pointer) => ignored.push(pointer),
    );
    expect(value).toEqual({
      name: 'n',
      parts: [
        { kind: 'a', size: 1 },
        { kind: 'b', color: 'red' },
      ],
      nested: { depth: 3 },
    });
    expect(ignored.sort()).toEqual(['/extra', '/nested/newer', '/parts/0/glow']);
  });

  it('never takes a key another union branch needs', () => {
    // Branch b would call `size` unknown, but branch a fails on `glow` alone: only `glow` goes.
    const value = parseIgnoringUnknownKeys(doc, {
      name: 'n',
      parts: [{ kind: 'a', size: 1, glow: 2 }],
    });
    expect(value.parts[0]).toEqual({ kind: 'a', size: 1 });
  });

  it('throws the schema error when something other than a key is wrong', () => {
    expect(() =>
      parseIgnoringUnknownKeys(doc, { name: 'n', parts: [{ kind: 'c' }], extra: 1 }),
    ).toThrow(z.ZodError);
    const r = safeParseIgnoringUnknownKeys(doc, { name: 5, extra: 1, parts: [] });
    expect(r.success).toBe(false);
  });
});
