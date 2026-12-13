import { describe, expect, it } from 'vitest';
import { terrainBuiltUpCovers, withTerrainBuiltUp } from '../src/built-up-grid';
import { createCanopyTileEnricher } from '../src/canopy-client';
import {
  decodeCanopyGrid,
  sampleTerrainCanopy,
  type TerrainCanopyGrid,
  terrainCanopyCoverage,
  withTerrainCanopy,
} from '../src/canopy-grid';
import {
  packTerrainSemanticTile,
  rememberTerrainSemanticTilePacket,
  terrainSemanticTileFromPacket,
  terrainSemanticTilePacket,
} from '../src/semantic-packet';
import {
  assertTerrainSemanticTile,
  createEmptyTerrainSemanticTile,
  setTerrainSemanticTileContentHash,
  terrainSemanticTileContentHash,
} from '../src/semantic-types';

/** A 4 x 4 canopy grid at level 10: 30% canopy in the north-west quarter, 5% in one south-east cell. */
const grid = (): TerrainCanopyGrid => ({
  format: 'molen/canopy-grid@1',
  level: 10,
  x: 244,
  z: 380,
  resolution: 4,
  source: 'canopy-fixture',
  year: 2024,
  runs: [2, 30, 2, 0, 2, 30, 2, 0, 7, 0, 1, 5],
});
const address = { level: 10, x: 244, z: 380 };
const source = {
  urlTemplate: 'https://test.invalid/canopy/{z}/{x}/{y}.json',
  level: 10,
  source: 'canopy-fixture',
  year: 2024,
};
const signal = new AbortController().signal;

describe('canopy grid', () => {
  it('decodes its own format only', () => {
    expect(decodeCanopyGrid(grid())[0]).toBe(30);
    expect(decodeCanopyGrid(grid())[15]).toBe(5);
    // A built-up document is not canopy evidence, though the body is the same shape.
    expect(() =>
      decodeCanopyGrid({
        ...grid(),
        format: 'molen/built-up-grid@1',
      } as unknown as TerrainCanopyGrid),
    ).toThrow('Invalid canopy grid');
    expect(() => decodeCanopyGrid({ ...grid(), runs: [2, 30] })).toThrow('Incomplete canopy RLE');
  });

  it('gives a tile the cells over it and samples by tile-unit point', () => {
    const child = terrainCanopyCoverage({ level: 11, x: 488, z: 760 }, grid());
    expect(child?.values).toEqual([0.3, 0.3, 0.3, 0.3]);
    const coverage = terrainCanopyCoverage(address, grid());
    if (coverage === undefined) throw new Error('no coverage');
    expect(sampleTerrainCanopy(coverage, 0.1, 0.1)).toBe(0.3);
    expect(sampleTerrainCanopy(coverage, 0.9, 0.9)).toBe(0.05);
    expect(sampleTerrainCanopy(coverage, 0.9, 0.1)).toBe(0);
    // It is checked like built-up evidence.
    const tile = withTerrainCanopy(createEmptyTerrainSemanticTile(), coverage);
    expect(() => assertTerrainSemanticTile(tile)).not.toThrow();
    expect(() =>
      assertTerrainSemanticTile({ ...tile, canopy: { ...coverage, values: [2] } }),
    ).toThrow('canopy must be a grid of shares');
  });

  it('rides on the packet beside built-up evidence', () => {
    const tile = createEmptyTerrainSemanticTile();
    const packet = packTerrainSemanticTile(tile);
    rememberTerrainSemanticTilePacket(tile, packet);
    const builtUp = {
      source: 'b',
      year: 2020,
      columns: 1,
      rows: 1,
      box: [0, 0, 1, 1],
      values: [0.4],
    } as const;
    const canopy = terrainCanopyCoverage(address, grid());
    if (canopy === undefined) throw new Error('no coverage');
    const both = withTerrainCanopy(
      withTerrainBuiltUp(tile, { ...builtUp, box: [...builtUp.box], values: [...builtUp.values] }),
      canopy,
    );
    const carried = terrainSemanticTilePacket(both);
    expect(carried?.points).toBe(packet.points);
    expect(carried?.canopy).toBe(canopy);
    expect(carried?.builtUp?.values).toEqual([0.4]);
    const received = terrainSemanticTileFromPacket(structuredClone(carried as typeof packet));
    expect(received.canopy).toEqual(canopy);
    expect(received.builtUp?.values).toEqual([0.4]);
  });

  it('covers the tiles of any of several areas', () => {
    // Level-10 tile 244/380 spans about -94.22..-93.87 longitude, 41.2..41.5 N.
    const areas = [
      [0, 41, 5, 42],
      [-95, 41, -93, 42],
    ] as [number, number, number, number][];
    expect(terrainBuiltUpCovers({ areas }, address)).toBe(true);
    expect(
      terrainBuiltUpCovers({ areas: [areas[0] as [number, number, number, number]] }, address),
    ).toBe(false);
    // Areas take the place of bounds.
    expect(
      terrainBuiltUpCovers({ bounds: [-95, 41, -93, 42], areas: [[0, 41, 5, 42]] }, address),
    ).toBe(false);
  });
});

describe('canopy tile enricher', () => {
  it('attaches the part of a document and names it in the content hash', async () => {
    let calls = 0;
    const enrich = createCanopyTileEnricher(source, undefined, {
      fetch: (async () => {
        calls++;
        return new Response(JSON.stringify(grid()));
      }) as typeof fetch,
    });
    const tile = createEmptyTerrainSemanticTile();
    setTerrainSemanticTileContentHash(tile, 'base');
    const enriched = await enrich({ load: async () => tile }).load(address, signal);
    expect(calls).toBe(1);
    expect(enriched?.canopy?.values).toHaveLength(16);
    expect(enriched?.builtUp).toBeUndefined();
    expect(enriched && terrainSemanticTileContentHash(enriched)).toBe(
      'base|canopy:canopy-fixture@2024:10/244/380>10/244/380',
    );
  });

  it('reads a missing document as no canopy inside its areas, and nothing outside them', async () => {
    const missing = (async () => new Response(null, { status: 404 })) as typeof fetch;
    const base = { load: async () => createEmptyTerrainSemanticTile() };
    const inside = createCanopyTileEnricher({ ...source, areas: [[-95, 41, -93, 42]] }, undefined, {
      fetch: missing,
    });
    expect((await inside(base).load(address, signal))?.canopy).toMatchObject({ values: [0] });
    const outside = createCanopyTileEnricher({ ...source, areas: [[0, 41, 5, 42]] }, undefined, {
      fetch: missing,
    });
    expect((await outside(base).load(address, signal))?.canopy).toBeUndefined();
    // A document of another kind is refused, and the tile keeps no evidence.
    const errors: Error[] = [];
    const wrong = createCanopyTileEnricher(source, undefined, {
      fetch: (async () =>
        new Response(
          JSON.stringify({ ...grid(), format: 'molen/built-up-grid@1' }),
        )) as typeof fetch,
      onError: (error) => errors.push(error),
    });
    expect((await wrong(base).load(address, signal))?.canopy).toBeUndefined();
    expect(errors[0]?.message).toBe('Invalid canopy grid');
    expect(() => createCanopyTileEnricher({ ...source, areas: [] })).toThrow(
      'Invalid canopy source descriptor',
    );
  });
});
