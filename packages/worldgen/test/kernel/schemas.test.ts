import { getSchema, listSchemas, validateByKind } from '@bendyline/molen-schema';
import { describe, expect, it } from 'vitest';
import '../../src/kernel';
import { ARCHSTYLE_EXAMPLE } from '../../src/kernel/archstyle-schema';
import { WORLDGEN_BATCH_EXAMPLE } from '../../src/kernel/batch-schema';
import { matchesWhen, selectStyle } from '../../src/kernel/rules';
import { SCATTER_EXAMPLE } from '../../src/kernel/scatter-schema';
import type { ScatterDoc } from '../../src/kernel/scatter-types';
import { resolveStylePackDocuments } from '../../src/kernel/stylepack';
import { STYLEPACK_EXAMPLE } from '../../src/kernel/stylepack-schema';
import { createTestPack, TEST_PACK_DOCS, TEST_PACK_ROOT, testStyle } from '../helpers/pack';

function validate(kind: string, doc: unknown): ReturnType<typeof validateByKind> {
  return validateByKind(kind as never, doc);
}

function issuesOf(
  kind: string,
  doc: unknown,
): Array<{ code: string; path: string; hint?: string }> {
  const result = validate(kind, doc);
  if (result.ok)
    return (result.notices ?? []).map((n) => ({
      code: n.code,
      path: n.path,
      ...(n.hint !== undefined ? { hint: n.hint } : {}),
    }));
  return result.issues.map((issue) => ({
    code: issue.code,
    path: issue.path,
    ...(issue.hint !== undefined ? { hint: issue.hint } : {}),
  }));
}

describe('worldgen formats', () => {
  it('registers four kinds with valid examples', () => {
    const kinds = listSchemas().map((entry) => entry.kind);
    for (const kind of ['archstyle', 'scatter', 'stylepack', 'worldgen-batch']) {
      expect(kinds).toContain(kind);
      for (const example of getSchema(kind)?.meta.examples ?? []) {
        const result = validate(kind, example);
        expect(result.ok, `${kind} example`).toBe(true);
      }
    }
    expect(validate('archstyle', ARCHSTYLE_EXAMPLE).ok).toBe(true);
    expect(validate('scatter', SCATTER_EXAMPLE).ok).toBe(true);
    expect(validate('stylepack', STYLEPACK_EXAMPLE).ok).toBe(true);
    expect(validate('worldgen-batch', WORLDGEN_BATCH_EXAMPLE).ok).toBe(true);
  });

  it("takes a rule set's open-water color as '#rrggbb'", () => {
    const scatter = structuredClone(SCATTER_EXAMPLE) as { surface: Record<string, unknown> };
    scatter.surface.water = '#071f2b';
    expect(validate('scatter', scatter).ok).toBe(true);
    scatter.surface.water = 'navy';
    expect(issuesOf('scatter', scatter).map((issue) => issue.path)).toContain('/surface/water');
  });

  it('takes the labels a rule set fixes against a host palette', () => {
    const scatter = structuredClone(SCATTER_EXAMPLE) as { surface: Record<string, unknown> };
    scatter.surface.fixed = ['open_ground', 'cemetery'];
    expect(validate('scatter', scatter).ok).toBe(true);
    scatter.surface.fixed = 'cemetery';
    expect(issuesOf('scatter', scatter).map((issue) => issue.path)).toContain('/surface/fixed');
  });

  it("takes a rule set's ground seasons and refuses two seasons in one month", () => {
    const scatter = structuredClone(SCATTER_EXAMPLE) as { surface: Record<string, unknown> };
    scatter.surface.seasons = [
      { title: 'dry summer', months: [7, 8, 9], colors: { grass: '#9a8a62' } },
    ];
    expect(validate('scatter', scatter).ok).toBe(true);
    scatter.surface.seasons = [{ title: 'dry summer', months: [13], colors: { grass: '#9a8a62' } }];
    expect(issuesOf('scatter', scatter).map((issue) => issue.path)).toContain(
      '/surface/seasons/0/months/0',
    );
    scatter.surface.seasons = [
      { title: 'dry summer', months: [7, 8, 9], colors: { grass: '#9a8a62' } },
      { title: 'late summer', months: [9], colors: { meadow: '#a08d65' } },
    ];
    expect(issuesOf('scatter', scatter)).toContainEqual(
      expect.objectContaining({ code: 'season_overlap', path: '/surface/seasons/1/months' }),
    );
  });

  it('reports archstyle cross-field problems with did-you-mean hints', () => {
    const doc = structuredClone(ARCHSTYLE_EXAMPLE) as Record<string, unknown> & {
      massing: { floorHeight: { min: number; max: number }; heightFallback: unknown[] };
      materials: { wall: { palette: string } };
      roof: { choices: Array<{ pitchDeg?: unknown }> };
    };
    doc.massing.floorHeight = { min: 3, max: 2 };
    doc.materials.wall.palette = 'sidings';
    doc.massing.heightFallback = [{ when: { areaMax: 10 }, levels: { min: 1, max: 1 } }];
    doc.roof.choices = [{ ...(doc.roof.choices[1] as object), pitchDeg: undefined }];
    const issues = issuesOf('archstyle', doc);
    const codes = issues.map((issue) => issue.code);
    expect(codes).toContain('range_order');
    expect(codes).toContain('unknown_palette');
    expect(codes).toContain('height_fallback_catch_all');
    expect(codes).toContain('pitch_required');
    expect(issues.find((issue) => issue.code === 'unknown_palette')?.hint).toContain('siding');
  });

  it('checks the palette a material choice names', () => {
    const doc = structuredClone(ARCHSTYLE_EXAMPLE) as Record<string, unknown> & {
      materials: { wall: { choices: Array<{ palette?: string }> } };
    };
    (doc.materials.wall.choices[0] as { palette?: string }).palette = 'sidings';
    const issue = issuesOf('archstyle', doc).find((entry) => entry.code === 'unknown_palette');
    expect(issue?.path).toBe('/materials/wall/choices/0/palette');
    expect(issue?.hint).toContain('siding');
  });

  it('reports scatter and stylepack problems', () => {
    const scatter = structuredClone(SCATTER_EXAMPLE) as Record<string, unknown> & {
      defaults: { lod: { keepByTier: number[] } };
      rules: Array<{ id: string }>;
    };
    scatter.defaults.lod.keepByTier = [0.5, 0.8];
    scatter.rules[1] = { ...(scatter.rules[1] as object), id: 'conifer-forest' } as { id: string };
    const scatterCodes = issuesOf('scatter', scatter).map((issue) => issue.code);
    expect(scatterCodes).toContain('keep_not_monotonic');
    expect(scatterCodes).toContain('duplicate_rule_id');
    const pack = structuredClone(STYLEPACK_EXAMPLE) as Record<string, unknown> & {
      styles: Record<string, string>;
    };
    pack.styles['other.vendor.house'] = 'x.json';
    expect(issuesOf('stylepack', pack).map((issue) => issue.code)).toContain(
      'id_outside_namespace',
    );
  });

  it("carries a scatter request's turf and checks what it names", () => {
    // A dumped batch keeps the request's turf, so the file regenerates the same cover.
    const square = [
      [0, 0],
      [10, 0],
      [10, 10],
      [0, 10],
    ];
    const doc = {
      ...structuredClone(WORLDGEN_BATCH_EXAMPLE),
      scatter: {
        polygons: [],
        emitBounds: [0, 0, 10, 10],
        frame: {},
        turf: {
          swards: [{ label: 'lawn', height: 0.08, density: 1.5 }],
          ground: [{ ring: square, sward: 0 }],
          clear: [{ polyline: [square[0], square[1]], width: 4, radius: 0, kind: 'roads' }],
        },
      },
    };
    expect(validate('worldgen-batch', doc).ok).toBe(true);
    doc.scatter.turf.ground[0] = { ring: square, sward: 1 };
    doc.scatter.turf.clear[0] = { radius: 1 } as (typeof doc.scatter.turf.clear)[0];
    expect(issuesOf('worldgen-batch', doc).map((issue) => [issue.path, issue.code])).toEqual([
      ['/scatter/turf/clear/0', 'exclusion_shape'],
      ['/scatter/turf/ground/0/sward', 'sward_range'],
    ]);
  });

  it('evaluates rules with word matching and bounds', () => {
    const metrics = {
      labels: ['semidetached_house', 'building'],
      context: 'residential',
      areaM2: 120,
      perimeterM: 44,
      vertexCount: 6,
      hasHoles: false,
      elongation: 1.3,
      rectangularity: 0.8,
    };
    expect(
      matchesWhen({ class: ['house'], contextClass: ['residential'], areaMax: 200 }, metrics),
    ).toBe(true);
    expect(matchesWhen({ class: ['warehouse'] }, metrics)).toBe(false);
    expect(matchesWhen({ heightMin: 3 }, metrics)).toBe(false);
    expect(matchesWhen({ contextClass: ['none'] }, { ...metrics, context: undefined })).toBe(true);
    expect(matchesWhen({ hasHeight: false }, metrics)).toBe(true);
    const selection = selectStyle(
      [
        { when: { class: ['shed'] }, style: 'a.shed' },
        { when: { class: ['house'], areaMax: 150 }, style: 'a.house' },
      ],
      metrics,
      'a.default',
    );
    expect(selection).toEqual({ style: 'a.house', ruleIndex: 1 });
    expect(selectStyle([], metrics, 'a.default').ruleIndex).toBe(-1);
  });

  it('resolves a pack bundle and rejects dangling references', async () => {
    const pack = await createTestPack();
    expect(Object.keys(pack.archstyles).sort()).toEqual(['test.pack.box', 'test.pack.house']);
    expect(pack.hash.startsWith('sha256:')).toBe(true);
    const broken = structuredClone(TEST_PACK_ROOT) as Record<string, unknown> & {
      defaults: { style: string };
    };
    broken.defaults.style = 'test.pack.hous';
    await expect(
      resolveStylePackDocuments(broken, async (path) => structuredClone(TEST_PACK_DOCS[path])),
    ).rejects.toThrow(/default_style_missing|did you mean "test.pack.house"/);
    const mismatched = structuredClone(TEST_PACK_ROOT);
    await expect(
      resolveStylePackDocuments(mismatched, async (path) =>
        path === 'house.archstyle.json'
          ? testStyle('test.pack.other')
          : structuredClone(TEST_PACK_DOCS[path]),
      ),
    ).rejects.toThrow(/id_mismatch|declares id/);
  });

  it('takes a supplied hash instead of hashing the documents, with the same result otherwise', async () => {
    const read = async (path: string): Promise<unknown> => structuredClone(TEST_PACK_DOCS[path]);
    const hashed = await resolveStylePackDocuments(structuredClone(TEST_PACK_ROOT), read);
    const named = await resolveStylePackDocuments(structuredClone(TEST_PACK_ROOT), read, {
      hash: 'sha256:pack-content-hash',
    });
    expect(named.hash).toBe('sha256:pack-content-hash');
    expect({ ...named, hash: hashed.hash }).toEqual(hashed);
    // Validation still runs: a supplied hash skips only the hashing.
    const broken = structuredClone(TEST_PACK_ROOT) as Record<string, unknown> & {
      defaults: { style: string };
    };
    broken.defaults.style = 'test.pack.hous';
    await expect(
      resolveStylePackDocuments(broken, read, { hash: 'sha256:pack-content-hash' }),
    ).rejects.toThrow(/default_style_missing|did you mean "test.pack.house"/);
  });
});

it('validates positive, ordered crown-width ranges', () => {
  const doc = structuredClone(SCATTER_EXAMPLE) as unknown as ScatterDoc;
  const population = doc.rules[0]?.populations[0];
  if (population === undefined) throw new Error('missing example population');
  population.widthScale = { min: 0.8, max: 1.3 };
  expect(validate('scatter', doc).ok).toBe(true);
  population.widthScale = { min: 1.3, max: 0.8 };
  expect(issuesOf('scatter', doc)).toContainEqual({
    code: 'range_order',
    path: '/rules/0/populations/0/widthScale',
  });
  population.widthScale = { min: 0, max: 1 };
  expect(validate('scatter', doc).ok).toBe(false);
});
