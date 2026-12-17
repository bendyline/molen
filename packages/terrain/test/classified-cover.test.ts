import { describe, expect, it } from 'vitest';
import {
  createClassifiedCoverTileEnricher,
  prepareTerrainClassifiedCover,
  terrainClassifiedCoverFor,
  terrainClassifiedFillFor,
  withTerrainClassifiedCover,
} from '../src/classified-cover';
import type { TerrainPyramidTileAddress } from '../src/pyramid-types';
import {
  packTerrainSemanticTile,
  rememberTerrainSemanticTilePacket,
  terrainSemanticTileFromPacket,
  terrainSemanticTilePacket,
} from '../src/semantic-packet';
import {
  createEmptyTerrainSemanticTile,
  setTerrainSemanticTileContentHash,
  type TerrainLandcoverFeature,
  type TerrainSemanticTile,
  terrainSemanticTileContentHash,
} from '../src/semantic-types';

const square = (u0: number, v0: number, u1: number, v1: number) => ({
  outer: [
    [u0, v0],
    [u1, v0],
    [u1, v1],
    [u0, v1],
  ] as [number, number][],
});

/** A zoom-7 tile: scrub over its west half, forest in the east, farmland and town classified too. */
function classifiedTile(): TerrainSemanticTile {
  const tile = createEmptyTerrainSemanticTile();
  tile.landcover = [
    { class: 'scrub', evidence: 'classified', polygons: [square(0, 0, 0.5, 1)] },
    { class: 'forest', evidence: 'classified', polygons: [square(0.5, 0, 1, 1)] },
    { class: 'farmland', evidence: 'classified', polygons: [square(0, 0, 1, 0.25)] },
    { class: 'urban_area', evidence: 'classified', polygons: [square(0.4, 0.4, 0.6, 0.6)] },
    // Mapped land use in the coarse tile stays with the coarse tile.
    { class: 'park', polygons: [square(0, 0, 1, 1)] },
  ];
  return tile;
}

const coarse: TerrainPyramidTileAddress = { level: 7, x: 10, z: 20 };

function must<T>(value: T | undefined): T {
  if (value === undefined) throw new Error('expected a value');
  return value;
}

describe('classified cover beneath unmapped ground', () => {
  it('keeps only classified natural cover and clips it to a descendant', () => {
    const prepared = must(prepareTerrainClassifiedCover(classifiedTile(), coarse));
    expect(prepared.features.map((f) => f.feature.class)).toEqual(['scrub', 'forest']);
    // Level 9, the first column of four: wholly inside the west half's scrub, buffer and all.
    const west = terrainClassifiedCoverFor(prepared, { level: 9, x: 40, z: 82 });
    expect(west.map((f) => f.class)).toEqual(['scrub']);
    expect(west[0]?.evidence).toBe('classified');
    const ring = west[0]?.polygons[0]?.outer ?? [];
    expect(Math.min(...ring.map((p) => p[0]))).toBeCloseTo(0);
    expect(Math.max(...ring.map((p) => p[0]))).toBeCloseTo(1 + 1 / 64);
    expect(Math.min(...ring.map((p) => p[1]))).toBeCloseTo(-1 / 64);
    // The third column straddles the boundary only through its buffer: forest, plus a sliver.
    const east = terrainClassifiedCoverFor(prepared, { level: 9, x: 42, z: 82 });
    expect(east.map((f) => f.class)).toEqual(['scrub', 'forest']);
    const sliver = east[0]?.polygons[0]?.outer ?? [];
    expect(Math.max(...sliver.map((p) => p[0]))).toBeCloseTo(0);
    // Not a descendant, or the tile itself: nothing.
    expect(terrainClassifiedCoverFor(prepared, { level: 9, x: 0, z: 0 })).toEqual([]);
    expect(terrainClassifiedCoverFor(prepared, coarse)).toEqual([]);
  });

  it('can be told which classes come down', () => {
    const prepared = prepareTerrainClassifiedCover(classifiedTile(), coarse, ['farmland']);
    expect(prepared?.features.map((f) => f.feature.class)).toEqual(['farmland']);
    const empty = createEmptyTerrainSemanticTile();
    expect(prepareTerrainClassifiedCover(empty, coarse)).toBeUndefined();
  });

  it('puts the cover beneath mapped land use and carries the packet and hash', () => {
    const fine = createEmptyTerrainSemanticTile();
    const park: TerrainLandcoverFeature = { class: 'park', polygons: [square(0.2, 0.2, 0.4, 0.4)] };
    fine.landcover = [park];
    rememberTerrainSemanticTilePacket(fine, packTerrainSemanticTile(fine));
    setTerrainSemanticTileContentHash(fine, 'fine');
    const cover = terrainClassifiedCoverFor(
      must(prepareTerrainClassifiedCover(classifiedTile(), coarse)),
      { level: 9, x: 40, z: 82 },
    );
    const joined = withTerrainClassifiedCover(fine, cover, 'k');
    expect(joined.landcover.map((f) => f.class)).toEqual(['scrub', 'park']);
    expect(joined.landcover[1]).toBe(park);
    expect(terrainSemanticTileContentHash(joined)).toBe('fine|classified:k');
    const packet = terrainSemanticTilePacket(joined);
    expect(packet).toBeDefined();
    const unpacked = terrainSemanticTileFromPacket(must(packet));
    expect(unpacked.landcover.map((f) => [f.class, f.evidence])).toEqual([
      ['scrub', 'classified'],
      ['park', undefined],
    ]);
    // Nothing to add, or classified cover of its own: the tile itself.
    expect(withTerrainClassifiedCover(fine, [], 'k')).toBe(fine);
    expect(withTerrainClassifiedCover(joined, cover, 'k')).toBe(joined);
  });

  it('loads each classified ancestor once for its descendants and only below its level', async () => {
    const loads: string[] = [];
    const cover = {
      async load(address: TerrainPyramidTileAddress) {
        loads.push(`${address.level}/${address.x}/${address.z}`);
        return classifiedTile();
      },
    };
    const base = {
      async load() {
        const tile = createEmptyTerrainSemanticTile();
        tile.landcover = [{ class: 'residential', polygons: [square(0, 0, 0.1, 0.1)] }];
        return tile;
      },
    };
    const source = createClassifiedCoverTileEnricher<typeof base>(cover, { level: 7 })(base);
    const signal = new AbortController().signal;
    const [a, b] = await Promise.all([
      source.load({ level: 13, x: 10 * 64 + 1, z: 20 * 64 + 1 }, signal),
      source.load({ level: 13, x: 10 * 64 + 40, z: 20 * 64 + 2 }, signal),
    ]);
    expect(loads).toEqual(['7/10/20']);
    expect(a?.landcover.map((f) => f.class)).toEqual(['scrub', 'residential']);
    expect(b?.landcover.map((f) => f.class)).toEqual(['forest', 'residential']);
    // At or above the classified level the tile is the base's own.
    const own = await source.load({ level: 7, x: 10, z: 20 }, signal);
    expect(own?.landcover.map((f) => f.class)).toEqual(['residential']);
    expect(loads).toEqual(['7/10/20']);
  });

  /** A zoom-7 tile whose classification stops short of the coast: forest to u 0.5, a town past it. */
  function coastTile(): TerrainSemanticTile {
    const tile = createEmptyTerrainSemanticTile();
    tile.landcover = [
      { class: 'forest', evidence: 'classified', polygons: [square(0, 0, 0.5, 1)] },
      { class: 'urban_area', evidence: 'classified', polygons: [square(0.9, 0, 1, 0.2)] },
    ];
    return tile;
  }
  const maxU = (feature: TerrainLandcoverFeature | undefined): number =>
    Math.max(...(feature?.polygons ?? []).flatMap((polygon) => polygon.outer.map((p) => p[0])));
  const minU = (feature: TerrainLandcoverFeature | undefined): number =>
    Math.min(...(feature?.polygons ?? []).flatMap((polygon) => polygon.outer.map((p) => p[0])));

  it('names land the generalized classification leaves out by its nearest polygon', () => {
    const prepared = must(prepareTerrainClassifiedCover(coastTile(), coarse));
    expect(prepared.others).toHaveLength(1);
    // Level 9, the column just east of the forest's edge (u 0.5 to 0.75 of the zoom-7 tile): the
    // reach, 1/32 of that tile, is an eighth of this one, two of its sixteen columns.
    const beside = { level: 9, x: 42, z: 82 };
    const fill = terrainClassifiedFillFor(prepared, beside);
    expect(fill.map((f) => [f.class, f.evidence])).toEqual([['forest', 'classified']]);
    expect(minU(fill[0])).toBeCloseTo(-1 / 64);
    expect(maxU(fill[0])).toBeCloseTo(2 / 16);
    // The tile's own water stays unnamed: its first column is sea.
    const sea = [{ class: 'ocean', polygons: [square(0, 0, 1 / 16, 1)] }];
    const dry = terrainClassifiedFillFor(prepared, beside, sea);
    expect(minU(dry[0])).toBeCloseTo(1 / 16);
    expect(maxU(dry[0])).toBeCloseTo(2 / 16);
    // A wider reach names more; out of reach (the next column east), nothing.
    expect(maxU(terrainClassifiedFillFor(prepared, beside, [], { reach: 1 / 8 })[0])).toBeCloseTo(
      8 / 16,
    );
    expect(terrainClassifiedFillFor(prepared, { level: 9, x: 43, z: 82 })).toEqual([]);
    // Inside the forest everything is named already.
    expect(terrainClassifiedFillFor(prepared, { level: 9, x: 40, z: 82 })).toEqual([]);
  });

  it('leaves land nearest a class that is not carried unnamed', () => {
    const prepared = must(prepareTerrainClassifiedCover(coastTile(), coarse));
    // Level 9's third column, top row (u 0.5 to 0.75): the forest's edge to the west, the
    // classified town (from u 0.9) to the east. With reach to spare, cells west of u 0.7 are
    // nearer the forest and take it; the rest are nearer the town and stay unnamed.
    const fill = terrainClassifiedFillFor(prepared, { level: 9, x: 42, z: 80 }, [], {
      reach: 1,
    });
    expect(fill.map((f) => f.class)).toEqual(['forest']);
    expect(maxU(fill[0])).toBeCloseTo(13 / 16);
    // In the last column every cell is nearer the town.
    expect(
      terrainClassifiedFillFor(prepared, { level: 9, x: 43, z: 80 }, [], { reach: 1 }),
    ).toEqual([]);
  });

  it('fills beneath the clipped cover in the enricher unless turned off', async () => {
    const cover = { load: async () => coastTile() };
    const base = { load: async () => createEmptyTerrainSemanticTile() };
    const signal = new AbortController().signal;
    // Level 13, a tile just east of the forest's edge (u 0.5 = column 32 of 64).
    const address = { level: 13, x: 10 * 64 + 32, z: 20 * 64 + 10 };
    const filled = await createClassifiedCoverTileEnricher<typeof base>(cover, { level: 7 })(
      base,
    ).load(address, signal);
    expect(filled?.landcover.map((f) => [f.class, f.id])).toEqual([
      ['forest', 'classified-fill:forest'],
      ['forest', undefined],
    ]);
    const plain = await createClassifiedCoverTileEnricher<typeof base>(cover, {
      level: 7,
      fill: false,
    })(base).load(address, signal);
    expect(plain?.landcover.map((f) => f.class)).toEqual(['forest']);
  });

  it('leaves tiles as they are when the classified tile fails or is aborted', async () => {
    const failing = {
      async load(): Promise<TerrainSemanticTile | undefined> {
        throw new Error('offline');
      },
    };
    const base = { load: async () => createEmptyTerrainSemanticTile() };
    const source = createClassifiedCoverTileEnricher<typeof base>(failing, { level: 7 })(base);
    const tile = await source.load({ level: 9, x: 0, z: 0 }, new AbortController().signal);
    expect(tile?.landcover).toEqual([]);
    const aborted = new AbortController();
    aborted.abort();
    const ok = { load: async () => classifiedTile() };
    const skipped = await createClassifiedCoverTileEnricher<typeof base>(ok, { level: 7 })(
      base,
    ).load({ level: 9, x: 40, z: 82 }, aborted.signal);
    expect(skipped?.landcover).toEqual([]);
    expect(() => createClassifiedCoverTileEnricher(ok, { level: -1 })).toThrow();
  });
});
