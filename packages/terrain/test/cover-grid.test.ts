import { describe, expect, it, vi } from 'vitest';
import { createCoverTileEnricher } from '../src/cover-client';
import {
  decodeCoverGrid,
  TERRAIN_COVER_CLASSES,
  type TerrainCoverGrid,
  terrainCoverCellsFor,
  terrainCoverFeatures,
} from '../src/cover-grid';
import { polygonPointTest } from '../src/polygon';
import type { TerrainLandcoverFeature, TerrainSemanticTile } from '../src/semantic-types';

const code = (name: string) => TERRAIN_COVER_CLASSES.indexOf(name as never);

/** A level-11 document of 64 cells whose class is asked cell by cell. */
function document(classAt: (x: number, z: number) => string, resolution = 64): TerrainCoverGrid {
  const runs: number[] = [];
  for (let z = 0; z < resolution; z++)
    for (let x = 0; x < resolution; x++) {
      const value = code(classAt(x, z));
      if (runs.length > 0 && runs[runs.length - 1] === value)
        runs[runs.length - 2] = (runs[runs.length - 2] as number) + 1;
      else runs.push(1, value);
    }
  return {
    format: 'molen/cover-grid@1',
    level: 11,
    x: 965,
    z: 948,
    resolution,
    source: 'test-cover',
    year: 2021,
    runs,
  };
}

/** The topmost class at a tile-unit point, as a painter reads the features in order. */
function classAt(features: TerrainLandcoverFeature[], u: number, v: number): string {
  let found = '';
  for (const feature of features)
    if (feature.polygons.some((polygon) => polygonPointTest(polygon)([u, v])))
      found = feature.class;
  return found;
}

const tile = (x: number, z: number, level: number) => ({ level, x, z });

describe('land-cover evidence', () => {
  // Woods over the west half with a clearing, fields over the east, nothing named in the south.
  const doc = document((x, z) => {
    if (z >= 48) return '';
    if (x < 32) return x > 10 && x < 20 && z > 10 && z < 20 ? 'grassland' : 'forest';
    return 'farmland';
  });

  it('draws a document of 512 cells: a clearing of a few cells up close, half as fine from afar', () => {
    // A lawn four cells across in a wood: at half the document's fineness it would be two.
    const fine = document(
      (x, z) => (x >= 100 && x < 104 && z >= 100 && z < 104 ? 'grassland' : 'forest'),
      512,
    );
    const cells = decodeCoverGrid(fine);
    const near = terrainCoverFeatures(tile(965 * 16 + 3, 948 * 16 + 3, 15), fine, cells);
    const at = (102 / 512) * 16 - 3;
    expect(classAt(near, at, at)).toBe('grassland');
    expect(classAt(near, 0.5, 0.5)).toBe('forest');
    const far = terrainCoverCellsFor(tile(965, 948, 11), { grid: fine, cells });
    expect(far.grid.resolution).toBe(256);
    expect(far.cells[51 * 256 + 51]).toBe(code('grassland'));
    expect(far.cells[48 * 256 + 48]).toBe(code('forest'));
    // The tiles below it are fine enough to read whole.
    expect(terrainCoverCellsFor(tile(1930, 1896, 12), { grid: fine, cells }).grid).toBe(fine);
    expect(() => decodeCoverGrid(document(() => 'forest', 1024))).toThrow(/Invalid land-cover/);
  });

  it('names each part of a tile, the clearing included, and leaves the rest unnamed', () => {
    const features = terrainCoverFeatures(tile(965, 948, 11), doc);
    expect(features.every((feature) => feature.evidence === 'classified')).toBe(true);
    expect(classAt(features, 6 / 64, 30 / 64)).toBe('forest');
    expect(classAt(features, 15.5 / 64, 15.5 / 64)).toBe('grassland');
    expect(classAt(features, 50 / 64, 20 / 64)).toBe('farmland');
    expect(classAt(features, 30 / 64, 58 / 64)).toBe('');
  });

  it('leaves no unnamed strip between two classes', () => {
    const features = terrainCoverFeatures(tile(965 * 4 + 1, 948 * 4 + 1, 13), doc);
    for (let i = 0; i < 40; i++)
      for (let j = 0; j < 40; j++)
        expect(classAt(features, (i + 0.5) / 40, (j + 0.5) / 40)).not.toBe('');
  });

  it('agrees along the edge two tiles share', () => {
    const west = terrainCoverFeatures(tile(965 * 16 + 7, 948 * 16 + 4, 15), doc);
    const east = terrainCoverFeatures(tile(965 * 16 + 8, 948 * 16 + 4, 15), doc);
    for (let j = 0; j < 50; j++) {
      const v = (j + 0.5) / 50;
      expect(classAt(west, 1.005, v)).toBe(classAt(east, 0.005, v));
    }
  });

  it('drops a lone cell and draws edges that are not the grid squares', () => {
    const speck = document((x, z) => (x === 30 && z === 30 ? 'forest' : 'grassland'));
    expect(terrainCoverFeatures(tile(965, 948, 11), speck).map((feature) => feature.class)).toEqual(
      ['grassland'],
    );
    const woods = terrainCoverFeatures(tile(965, 948, 11), doc).find(
      (feature) => feature.class === 'forest',
    );
    const slanted = woods?.polygons
      .flatMap((polygon) => polygon.holes ?? [])
      .flatMap((ring) =>
        ring.map((a, i) => {
          const b = ring[(i + 1) % ring.length] as [number, number];
          return Math.abs(a[0] - b[0]) > 1e-6 && Math.abs(a[1] - b[1]) > 1e-6;
        }),
      );
    expect(slanted?.filter(Boolean).length ?? 0).toBeGreaterThan(10);
  });

  it('reads the same outline each time and none for another tile', () => {
    const address = tile(965 * 16 + 3, 948 * 16 + 3, 15);
    expect(terrainCoverFeatures(address, doc)).toEqual(terrainCoverFeatures(address, doc));
    expect(terrainCoverFeatures(tile(3, 3, 11), doc)).toEqual([]);
    expect(terrainCoverFeatures(tile(482, 474, 10), doc)).toEqual([]);
  });

  it('refuses a class it does not know', () => {
    expect(() => decodeCoverGrid({ ...doc, runs: [64 * 64, 60] })).toThrow('Invalid land-cover');
  });

  it('lies beneath a tile’s own land cover, and only where a document names something', async () => {
    const mapped: TerrainLandcoverFeature = {
      id: 'park',
      class: 'park',
      polygons: [
        {
          outer: [
            [0.2, 0.2],
            [0.4, 0.2],
            [0.4, 0.4],
          ],
        },
      ],
    };
    const base = { landcover: [mapped], transportation: [], water: [], buildings: [], pois: [] };
    const fetcher = vi.fn(async (url: URL | RequestInfo) =>
      String(url).includes('/965/948')
        ? new Response(JSON.stringify(doc))
        : new Response(null, { status: 404 }),
    );
    const source = createCoverTileEnricher(
      { urlTemplate: 'cover/{z}/{x}/{y}.json', level: 11, source: 'test-cover', year: 2021 },
      'https://example.test/',
      { fetch: fetcher as typeof fetch },
    )({ load: async () => ({ ...base }) as unknown as TerrainSemanticTile } as never);
    const signal = new AbortController().signal;
    const named = await source.load(tile(965 * 16 + 2, 948 * 16 + 2, 15), signal);
    expect(named?.landcover.map((feature) => feature.class)).toEqual([
      'grassland',
      'forest',
      'park',
    ]);
    const elsewhere = await source.load(tile(900 * 16, 948 * 16, 15), signal);
    expect(elsewhere?.landcover.map((feature) => feature.class)).toEqual(['park']);
    const coarse = await source.load(tile(120, 118, 8), signal);
    expect(coarse?.landcover.map((feature) => feature.class)).toEqual(['park']);
    expect(fetcher).toHaveBeenCalledTimes(2);
  });
});
