import { describe, expect, it } from 'vitest';
import {
  packSiteGradeGrid,
  readSiteGradeIndex,
  readSiteGradeRegion,
  unpackSiteGradeGrid,
} from '../dist/kernel.mjs';
import {
  buildGroundCatalogs,
  compileLandcover,
  compileSiteGrades,
  compileWaterFeatures,
} from '../scripts/build-ground-catalogs.mjs';
import { groundSourceIds, groundSourcePath, groundSourceText } from '../scripts/ground-sources.mjs';

const grade = (over) => ({
  id: 'check-ground',
  name: 'Check ground',
  anchor: [2.88535, 50.851155],
  heading: 0.5,
  bounds: [-20, -20, 20, 20],
  elevation: 21.4,
  blend: 12,
  basis: 'Surveyed.',
  reference: 'https://example.com/survey',
  ...over,
});
const entry = (record, kind = 'site-grades') => ({
  key: groundSourcePath(kind, record).replaceAll('\\', '/'),
  record,
});
const INDEX = 'terrain/compiled/site-grades/index.json';
const compiled = (records, options) => {
  const files = compileSiteGrades(
    records.map((record) => entry(record)),
    options,
  );
  const { regions } = readSiteGradeIndex(JSON.parse(files.get(INDEX)));
  const sites = (cell) => readSiteGradeRegion(JSON.parse(files.get(regions[cell].path)));
  return { files, regions, sites };
};

describe('site grade grids', () => {
  it('keeps centimetres exact and finer heights to the millimetre', () => {
    const surface = (round) =>
      Array.from({ length: 17 }, (_, row) =>
        Array.from({ length: 23 }, (_, col) => round(-3 + row * 0.37 + Math.sin(col) * 4)),
      );
    const centimetres = surface((y) => Math.round(y * 100) / 100 || 0);
    const packed = packSiteGradeGrid(centimetres);
    expect(packed).toMatchObject({ columns: 23, scale: 100 });
    expect(unpackSiteGradeGrid(packed)).toEqual(centimetres);
    const raw = surface((y) => y);
    const fine = packSiteGradeGrid(raw);
    expect(fine.scale).toBe(1000);
    const error = unpackSiteGradeGrid(fine).flat();
    raw.flat().forEach((y, i) => {
      expect(Math.abs(error[i] - y)).toBeLessThanOrEqual(0.0005 + 1e-9);
    });
  });

  it('refuses a grid that is not whole', () => {
    const packed = packSiteGradeGrid([
      [1, 2],
      [3, 4],
    ]);
    for (const over of [{ columns: 3 }, { scale: 0 }, { residuals: 'no' }, { columns: 1000 }])
      expect(() => unpackSiteGradeGrid({ ...packed, ...over })).toThrow(/packed/);
  });
});

describe('ground compiler', () => {
  it('drops evidence and files each grade once, by region', () => {
    const { files, regions, sites } = compiled([
      grade({}),
      grade({ id: 'far', anchor: [-122.33, 47.6] }),
    ]);
    expect(Object.keys(regions)).toEqual(['c2', 'u1']);
    expect(files.size).toBe(3);
    const { id, name, basis, reference, ...runtime } = grade({});
    expect(sites('u1')).toEqual([runtime]);
  });

  it('finds a grade over a cell border from both sides', () => {
    // On the meridian between geohash cells g and u.
    const { regions } = compiled([grade({ anchor: [0.0001, 51.5] })]);
    const [[cell, { bounds }], ...rest] = Object.entries(regions);
    expect([cell, rest]).toEqual(['u1', []]);
    expect(bounds[0]).toBeLessThan(0);
    expect(bounds[2]).toBeGreaterThan(0.0001);
  });

  it('subdivides a region too big to read at once', () => {
    const records = [grade({}), grade({ id: 'north', anchor: [2.88535, 54.9] })];
    expect(Object.keys(compiled(records).regions)).toEqual(['u1']);
    const { regions } = compiled(records, { maxRegionBytes: 200 });
    expect(Object.keys(regions)).toEqual(['u14', 'u1f']);
  });

  it('names every bad grade by its file', () => {
    expect(() =>
      compiled([grade({ blend: 0 }), grade({ id: 'worse', bounds: [1, 1, 0, 0] })]),
    ).toThrow(/Invalid site grades \(2\):\n.*u1\/u14\/check-ground\.json.*\n.*u14\/worse\.json/);
  });

  it('lays a patch with a higher priority over the others', () => {
    const outline = [
      [2, 50],
      [2.001, 50],
      [2.001, 50.001],
    ];
    const patch = (id, over) =>
      entry({ id, cover: 'lawn', outline, basis: 'Seen.', ...over }, 'landcover-patches');
    const colors = { gravel: '#b7afa2', lawn: '#66803f' };
    const { patches } = compileLandcover(colors, [patch('path', { priority: 1 }), patch('q')], []);
    expect(patches).toEqual([
      { id: 'q', cover: 'lawn', outline },
      { id: 'path', cover: 'lawn', outline },
    ]);
    expect(() => compileLandcover(colors, [patch('x', { cover: 'moss' })], [])).toThrow(
      /x\.json: no color for moss/,
    );
    expect(() => compileLandcover({ lawn: '#66803f', gravel: '#b7afa2' }, [], [])).toThrow(/order/);
  });

  it('files water by feature ID', () => {
    expect(groundSourcePath('water-features', { id: -17 })).toMatch(/water-features.-17\.json$/);
    expect(() => groundSourcePath('water-features', { id: 'lake' })).toThrow(/Invalid/);
    const features = [9, -17].map((id) =>
      entry({ id, name: 'Lake', elevation: 4, basis: 'Read.' }, 'water-features'),
    );
    expect(compileWaterFeatures(features).features).toEqual([
      { id: -17, elevation: 4 },
      { id: 9, elevation: 4 },
    ]);
  });

  it('writes a grid one row to a line', () => {
    const record = grade({
      elevationGrid: [
        [1, 2.5],
        [3, 4],
      ],
    });
    const text = groundSourceText(record);
    expect(JSON.parse(text)).toEqual(record);
    expect(text).toContain('  "elevationGrid": [\n    [1, 2.5],\n    [3, 4]\n  ]');
  });

  it('has current outputs for every checked-in source', async () => {
    expect(groundSourceIds('site-grades').length).toBeGreaterThan(6000);
    await buildGroundCatalogs({ check: true });
  }, 30_000);
});
