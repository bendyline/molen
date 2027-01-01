import { describe, expect, it } from 'vitest';
import {
  BUILT_UP_LAND_FLOOR,
  TERRAIN_BUILT_UP_CALIBRATION,
  terrainBuildingCoverage,
  terrainBuiltUpFloor,
  terrainUrbanGroundCoverage,
} from '../src/building-coverage';
import { createBuiltUpTileEnricher } from '../src/built-up-client';
import {
  decodeBuiltUpGrid,
  sampleTerrainBuiltUp,
  type TerrainBuiltUpGrid,
  terrainBuiltUpCoverage,
  terrainBuiltUpCovers,
  terrainBuiltUpSurroundings,
  withTerrainBuiltUp,
} from '../src/built-up-grid';
import {
  deriveTerrainSemanticTilePacket,
  packTerrainSemanticTile,
  rememberTerrainSemanticTilePacket,
  terrainSemanticTileFromPacket,
  terrainSemanticTilePacket,
} from '../src/semantic-packet';
import {
  assertTerrainSemanticTile,
  createEmptyTerrainSemanticTile,
  setTerrainSemanticTileContentHash,
  terrainSemanticTileChecked,
  terrainSemanticTileContentHash,
} from '../src/semantic-types';

/** A 4 x 4 grid at level 10: 40% built in the north-west quarter, 10% in one south-east cell. */
const grid = (): TerrainBuiltUpGrid => ({
  format: 'molen/built-up-grid@1',
  level: 10,
  x: 244,
  z: 380,
  resolution: 4,
  source: 'fixture',
  year: 2020,
  runs: [2, 40, 2, 0, 2, 40, 2, 0, 7, 0, 1, 10],
});
const address = { level: 10, x: 244, z: 380 };
const source = {
  urlTemplate: 'https://test.invalid/{z}/{x}/{y}.json',
  level: 10,
  source: 'fixture',
  year: 2020,
};
const signal = new AbortController().signal;

describe('built-up grid', () => {
  it('rejects truncated, overflowing and out-of-range data', () => {
    for (const changed of [
      { runs: [16] },
      { runs: [15, 0] },
      { runs: [17, 0] },
      { runs: [16, 101] },
      { runs: [16, 0.5] },
      { resolution: 512 },
      { format: 'molen/agriculture-grid@1' },
    ])
      expect(() => decodeBuiltUpGrid({ ...grid(), ...changed } as TerrainBuiltUpGrid)).toThrow();
    expect(Array.from(decodeBuiltUpGrid(grid())).slice(0, 6)).toEqual([40, 40, 0, 0, 40, 40]);
  });

  it('gives a tile the cells lying over it, at the grid level and finer', () => {
    const whole = terrainBuiltUpCoverage(address, grid());
    expect(whole).toMatchObject({ columns: 4, rows: 4, box: [0, 0, 1, 1], source: 'fixture' });
    expect(whole?.values.slice(0, 4)).toEqual([0.4, 0.4, 0, 0]);
    // The south-east child holds the grid's last four cells.
    const child = terrainBuiltUpCoverage({ level: 11, x: 489, z: 761 }, grid());
    expect(child).toMatchObject({ columns: 2, rows: 2, box: [0, 0, 1, 1] });
    expect(child?.values).toEqual([0, 0, 0, 0.1]);
    // A tile finer than one cell reads the cell around it: the box reaches past the tile.
    const deep = terrainBuiltUpCoverage({ level: 13, x: 244 * 8, z: 380 * 8 }, grid());
    expect(deep).toMatchObject({ columns: 1, rows: 1, box: [0, 0, 2, 2], values: [0.4] });
    // Not this grid's descendant.
    expect(terrainBuiltUpCoverage({ level: 10, x: 245, z: 380 }, grid())).toBeUndefined();
    expect(terrainBuiltUpCoverage({ level: 9, x: 122, z: 190 }, grid())).toBeUndefined();
  });

  it('tells a village from the edge of a city by the country round it', () => {
    // 256 cells of ~107 m at 46 degrees north: a village of four cells in the north-west, a city
    // as closely built over the whole south-east quarter.
    const n = 256;
    const fine = { ...grid(), x: 530, z: 363, resolution: n, runs: [n * n, 0] };
    const cells = new Uint8Array(n * n);
    for (let row = 0; row < n; row++)
      for (let column = 0; column < n; column++)
        if ((row >= 128 && column >= 128) || (row >> 1 === 20 && column >> 1 === 20))
          cells[row * n + column] = 40;
    const at = (level: number, x: number, z: number) => {
      const factor = 2 ** (level - 10);
      return terrainBuiltUpSurroundings(
        { level, x: 530 * factor + x, z: 363 * factor + z },
        fine,
        cells,
      );
    };
    // Zoom-15 tiles are 8 cells across: the village fills half of one, the city all of another.
    const village = at(15, 5, 5);
    const city = at(15, 24, 24);
    expect(village.size).toBe(2);
    expect(Math.max(...village.values)).toBeLessThan(0.01);
    expect(Math.min(...city.values)).toBe(0.4);
    // The edge two tiles share reads alike in both, and in the coarser tile over them.
    const [west, east] = [at(15, 15, 20), at(15, 16, 20)];
    const column = (tile: { size: number; values: number[] }, c: number): number[] =>
      Array.from(
        { length: tile.size + 1 },
        (_, row) => tile.values[row * (tile.size + 1) + c] as number,
      );
    expect(column(west, west.size)).toEqual(column(east, 0));
    expect(column(west, west.size)[0]).toBeCloseTo(0.2, 1);
    const parent = at(14, 8, 10);
    expect(parent.size).toBe(4);
    expect(column(parent, 0).slice(0, 3)).toEqual(column(east, 0));
    // A tile as wide as the document keeps a bounded number of points.
    expect(at(10, 0, 0).size).toBe(32);
  });

  it('samples by tile-unit point, reading the nearest cell past the edge', () => {
    const coverage = terrainBuiltUpCoverage(address, grid());
    if (coverage === undefined) throw new Error('no coverage');
    expect(sampleTerrainBuiltUp(coverage, 0.1, 0.1)).toBe(0.4);
    expect(sampleTerrainBuiltUp(coverage, 0.6, 0.1)).toBe(0);
    expect(sampleTerrainBuiltUp(coverage, 0.9, 0.9)).toBe(0.1);
    expect(sampleTerrainBuiltUp(coverage, 1.4, 1.2)).toBe(0.1);
    expect(sampleTerrainBuiltUp(coverage, -0.2, -3)).toBe(0.4);
  });

  it('keeps a checked tile checked and rejects malformed coverage', () => {
    const tile = createEmptyTerrainSemanticTile();
    assertTerrainSemanticTile(tile);
    const coverage = terrainBuiltUpCoverage(address, grid());
    if (coverage === undefined) throw new Error('no coverage');
    const enriched = withTerrainBuiltUp(tile, coverage);
    expect(enriched.builtUp).toBe(coverage);
    expect(tile.builtUp).toBeUndefined();
    expect(terrainSemanticTileChecked(enriched)).toBe(true);
    expect(() =>
      assertTerrainSemanticTile({
        ...createEmptyTerrainSemanticTile(),
        builtUp: { ...coverage, values: [0.4] },
      }),
    ).toThrow(/builtUp/);
    expect(() =>
      assertTerrainSemanticTile({
        ...createEmptyTerrainSemanticTile(),
        builtUp: { ...coverage, values: coverage.values.map(() => 1.5) },
      }),
    ).toThrow(/builtUp/);
    expect(() =>
      assertTerrainSemanticTile({
        ...createEmptyTerrainSemanticTile(),
        builtUp: { ...coverage, surroundings: { size: 2, values: [0, 0, 0, 0] } },
      }),
    ).toThrow(/surroundings/);
  });

  it('rides on the packet a decoded tile crosses to workers in', () => {
    const tile = createEmptyTerrainSemanticTile();
    tile.buildings.push({
      class: 'building',
      polygons: [
        {
          outer: [
            [0.1, 0.1],
            [0.2, 0.1],
            [0.2, 0.2],
          ],
        },
      ],
    });
    const coverage = terrainBuiltUpCoverage(address, grid());
    if (coverage === undefined) throw new Error('no coverage');
    // A tile made on this thread has no packet, with or without evidence.
    expect(terrainSemanticTilePacket(withTerrainBuiltUp(tile, coverage))).toBeUndefined();
    // One from a decoder worker keeps its packet, with the evidence beside the packed points.
    const packet = packTerrainSemanticTile(tile);
    rememberTerrainSemanticTilePacket(tile, packet);
    const enriched = withTerrainBuiltUp(tile, coverage);
    const carried = terrainSemanticTilePacket(enriched);
    expect(carried?.points).toBe(packet.points);
    expect(carried?.builtUp).toBe(coverage);
    const received = terrainSemanticTileFromPacket(structuredClone(carried as typeof packet));
    expect(received.builtUp).toEqual(coverage);
    expect(received.buildings).toEqual(tile.buildings);
    // A tile derived from the enriched one (footprints filtered) still has a packet, and the evidence.
    const filtered = { ...enriched, buildings: [] };
    deriveTerrainSemanticTilePacket(enriched, filtered);
    const derived = terrainSemanticTilePacket(filtered);
    expect(derived?.builtUp).toBe(coverage);
    expect(terrainSemanticTileFromPacket(structuredClone(derived as typeof packet))).toMatchObject({
      buildings: [],
      builtUp: coverage,
    });
  });

  it('knows which tiles a bounded source covers', () => {
    // Level-10 tile 244/380 spans about 265.8°E..., i.e. -94.22..-93.87 longitude, 41.2..41.5 N.
    const inside = { bounds: [-95, 41, -93, 42] as [number, number, number, number] };
    const outside = { bounds: [0, 41, 5, 42] as [number, number, number, number] };
    expect(terrainBuiltUpCovers({}, address)).toBe(true);
    expect(terrainBuiltUpCovers(inside, address)).toBe(true);
    expect(terrainBuiltUpCovers(outside, address)).toBe(false);
  });

  it('raises the coverage urban ground paves by to the evidence, never below the footprints', () => {
    const tile = createEmptyTerrainSemanticTile();
    // One mapped shed in the south-east quarter, nothing mapped in the north-west.
    tile.buildings = [
      {
        polygons: [
          {
            outer: [
              [0.7, 0.7],
              [0.8, 0.7],
              [0.8, 0.8],
              [0.7, 0.8],
            ],
          },
        ],
      },
    ];
    const footprints = terrainBuildingCoverage(tile, 4);
    // No evidence: the footprints alone.
    expect(Array.from(terrainUrbanGroundCoverage(tile, 4).cells)).toEqual(
      Array.from(footprints.cells),
    );
    // The fixture grid's level-10 tile: 40% built in the north-west quarter (a yard of containers
    // nobody mapped), 10% in its last cell, none elsewhere.
    tile.builtUp = terrainBuiltUpCoverage(address, grid());
    const raised = terrainUrbanGroundCoverage(tile, 4);
    expect(raised.cells[0]).toBeCloseTo(0.4, 6);
    expect(raised.cells[5]).toBeCloseTo(0.4, 6);
    // Where the footprints say more than the evidence, they stand.
    for (let i = 0; i < 16; i++)
      expect(raised.cells[i] as number).toBeGreaterThanOrEqual(footprints.cells[i] as number);
    expect(raised.cells[15]).toBeCloseTo(Math.max(0.1, footprints.cells[15] as number), 6);
    // Ground the evidence and the footprints both leave open stays open.
    expect(raised.cells[2]).toBe(0);
    // The tile's own precomputed coverage is not written through.
    const carried = { ...tile, buildingCoverage: { size: 4, cells: Array(16).fill(0.05) } };
    terrainUrbanGroundCoverage(carried, 4);
    expect(carried.buildingCoverage.cells[0]).toBe(0.05);
  });

  it('reads the evidence against footprints that account for most of it', () => {
    const { scale, missing, complete } = TERRAIN_BUILT_UP_CALIBRATION;
    // A suburb whose footprints are complete (Cupertino: 28% under footprints, 35% evidence):
    // three quarters of the evidence is less than the footprints, which stand.
    expect(terrainBuiltUpFloor(0.28, 0.35)).toBe(0.28);
    // A less complete one (Phoenix: 22% and 35%) keeps three quarters of the evidence.
    expect(terrainBuiltUpFloor(0.22, 0.35)).toBeCloseTo(0.35 * scale, 6);
    // Footprints accounting for little (a container yard, unmapped houses): all of it.
    expect(terrainBuiltUpFloor(0, 0.4)).toBeCloseTo(0.4, 6);
    expect(terrainBuiltUpFloor(0.4 * missing, 0.4)).toBeCloseTo(0.4, 6);
    // Between, a straight blend.
    const between = (missing + complete) / 2;
    expect(terrainBuiltUpFloor(0.4 * between, 0.4)).toBeCloseTo(0.4 * (scale + (1 - scale) / 2), 6);
    // Evidence below the footprints, or none, leaves them as they are.
    expect(terrainBuiltUpFloor(0.5, 0.3)).toBe(0.5);
    expect(terrainBuiltUpFloor(0.2, 0)).toBe(0.2);
    expect(terrainBuiltUpFloor(0, 0)).toBe(0);
    // Never below the footprints, anywhere on the blend.
    for (let f = 0; f <= 1; f += 0.05)
      for (let e = 0; e <= 1; e += 0.05)
        expect(terrainBuiltUpFloor(f, e)).toBeGreaterThanOrEqual(f);
  });

  it('gives the evidence as measured when asked for it uncalibrated', () => {
    const tile = createEmptyTerrainSemanticTile();
    // A whole tile 30% under footprints (one big roof per cell would do; a carried grid is simpler)
    // and 36% built in the evidence.
    const carried = {
      ...tile,
      buildingCoverage: { size: 4, cells: Array(16).fill(0.3) },
      builtUp: {
        source: 'fixture',
        year: 2020,
        columns: 1,
        rows: 1,
        box: [0, 0, 1, 1] as [number, number, number, number],
        values: [0.36],
      },
    };
    expect(terrainUrbanGroundCoverage(carried, 4).cells[5]).toBeCloseTo(0.3, 6);
    expect(terrainUrbanGroundCoverage(carried, 4, { calibrated: false }).cells[5]).toBeCloseTo(
      0.36,
      6,
    );
  });

  it("reads a shore cell's evidence over its land, not its water", () => {
    const tile = createEmptyTerrainSemanticTile();
    // Two evidence cells: a quay half over the harbor (25% of the whole cell built, so half its
    // land), and open water reading nothing.
    tile.builtUp = {
      source: 'fixture',
      year: 2020,
      columns: 2,
      rows: 1,
      box: [0, 0, 1, 1],
      values: [0.25, 0.25],
    };
    const dry = terrainUrbanGroundCoverage(tile, 4);
    expect(dry.cells[0]).toBeCloseTo(0.25, 6);
    // The harbor fills the west cell's western half and nearly all of the east cell.
    const harbor = (u0: number, u1: number) => ({
      outer: [
        [u0, 0],
        [u1, 0],
        [u1, 1],
        [u0, 1],
      ] as [number, number][],
    });
    tile.water = [{ class: 'ocean', polygons: [harbor(-0.1, 0.25), harbor(0.53, 1.1)] }];
    const wet = terrainUrbanGroundCoverage(tile, 4);
    expect(wet.cells[1]).toBeCloseTo(0.5, 6);
    // A cell almost all water is scaled no further than BUILT_UP_LAND_FLOOR allows.
    expect(wet.cells[3]).toBeCloseTo(0.25 / BUILT_UP_LAND_FLOOR, 6);
  });
});

describe('built-up tile enricher', () => {
  it('shares one bounded download between tiles and names the grid in the content hash', async () => {
    let calls = 0;
    const enrich = createBuiltUpTileEnricher(source, undefined, {
      fetch: (async () => {
        calls++;
        return new Response(JSON.stringify(grid()));
      }) as typeof fetch,
    });
    const tile = createEmptyTerrainSemanticTile();
    setTerrainSemanticTileContentHash(tile, 'base');
    const base = { load: async () => tile };
    const [a, b, child] = await Promise.all([
      enrich(base).load(address, signal),
      enrich(base).load(address, signal),
      enrich({ load: async () => createEmptyTerrainSemanticTile() }).load(
        { level: 11, x: 489, z: 761 },
        signal,
      ),
    ]);
    expect(calls).toBe(1);
    expect(a?.builtUp?.values).toHaveLength(16);
    // One enriched tile per base tile.
    expect(b).toBe(a);
    expect(child?.builtUp?.values).toEqual([0, 0, 0, 0.1]);
    expect(child?.builtUp?.surroundings?.values).toHaveLength(4);
    expect(a && terrainSemanticTileContentHash(a)).toBe(
      'base|builtUp:fixture@2020:10/244/380>10/244/380',
    );
  });

  it('reads a missing document as nothing built, inside the bounds only', async () => {
    const missing = (async () => new Response(null, { status: 404 })) as typeof fetch;
    const base = { load: async () => createEmptyTerrainSemanticTile() };
    const everywhere = createBuiltUpTileEnricher(source, undefined, { fetch: missing });
    expect((await everywhere(base).load(address, signal))?.builtUp).toMatchObject({
      columns: 1,
      rows: 1,
      values: [0],
      surroundings: { size: 1, values: [0, 0, 0, 0] },
    });
    let calls = 0;
    const elsewhere = createBuiltUpTileEnricher({ ...source, bounds: [0, 41, 5, 42] }, undefined, {
      fetch: (async () => {
        calls++;
        return new Response(null, { status: 404 });
      }) as typeof fetch,
    });
    expect((await elsewhere(base).load(address, signal))?.builtUp).toBeUndefined();
    expect(calls).toBe(0);
  });

  it('leaves tiles without evidence when the download fails, the identity is wrong or the tile is coarser', async () => {
    const base = { load: async () => createEmptyTerrainSemanticTile() };
    const errors: string[] = [];
    const failing = createBuiltUpTileEnricher(source, undefined, {
      fetch: (async () => new Response('nope', { status: 500 })) as typeof fetch,
      onError: (error) => errors.push(error.message),
    });
    expect((await failing(base).load(address, signal))?.builtUp).toBeUndefined();
    expect(errors).toHaveLength(1);
    const wrong = createBuiltUpTileEnricher(source, undefined, {
      fetch: (async () => new Response(JSON.stringify({ ...grid(), year: 2015 }))) as typeof fetch,
      onError: (error) => errors.push(error.message),
    });
    expect((await wrong(base).load(address, signal))?.builtUp).toBeUndefined();
    expect(errors[1]).toMatch(/identity/);
    let calls = 0;
    const counted = createBuiltUpTileEnricher(source, undefined, {
      fetch: (async () => {
        calls++;
        return new Response(JSON.stringify(grid()));
      }) as typeof fetch,
    });
    expect(
      (await counted(base).load({ level: 9, x: 122, z: 190 }, signal))?.builtUp,
    ).toBeUndefined();
    expect(calls).toBe(0);
    expect(() => createBuiltUpTileEnricher({ ...source, urlTemplate: 'no-tokens.json' })).toThrow();
  });
});
