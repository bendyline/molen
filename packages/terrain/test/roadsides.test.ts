import { describe, expect, it } from 'vitest';
import {
  landcoverAppearance,
  orderLandcover,
  TERRAIN_RIVERBANK_CLASS,
  TERRAIN_VERGE_CLASS,
} from '../src/landcover-appearance';
import { pointInPolygon } from '../src/polygon';
import { terrainRiversidePolygons, withTerrainRiversides } from '../src/riversides';
import {
  TERRAIN_ROADSIDES,
  TERRAIN_ROADSIDES_WIDE,
  terrainRoadsidePolygons,
  withTerrainRoadsides,
} from '../src/roadsides';
import type {
  TerrainLandcoverFeature,
  TerrainSemanticPoint,
  TerrainSemanticPolygon,
  TerrainSemanticTile,
  TerrainTransportationFeature,
  TerrainWaterFeature,
} from '../src/semantic-types';
import {
  createEmptyTerrainSemanticTile,
  setTerrainSemanticTileContentHash,
  terrainSemanticTileContentHash,
} from '../src/semantic-types';

/** A tile this many meters across, so a hundredth of it is ten. */
const SIZE = 1000;
const rect = (x0: number, z0: number, x1: number, z1: number): TerrainSemanticPolygon => ({
  outer: [
    [x0 / SIZE, z0 / SIZE],
    [x1 / SIZE, z0 / SIZE],
    [x1 / SIZE, z1 / SIZE],
    [x0 / SIZE, z1 / SIZE],
  ],
});
const land = (name: string, ...polygons: TerrainSemanticPolygon[]): TerrainLandcoverFeature => ({
  class: name,
  polygons,
});
/** A road along z = 500 from edge to edge, 8 m wide unless told. */
const road = (
  subclass: string,
  extra: Partial<TerrainTransportationFeature> = {},
): TerrainTransportationFeature => ({
  class: subclass === 'motorway' ? 'highway' : subclass === 'rail' ? 'rail' : 'major_road',
  subclass,
  width: 8,
  lines: [
    [
      [0, 0.5],
      [1, 0.5],
    ],
  ],
  ...extra,
});
const tileOf = (
  landcover: TerrainLandcoverFeature[],
  transportation: TerrainTransportationFeature[] = [],
  water: TerrainWaterFeature[] = [],
): TerrainSemanticTile => ({
  ...createEmptyTerrainSemanticTile(),
  landcover,
  transportation,
  water,
});
const FIELD = land('farmland', rect(-50, -50, 1050, 1050));
const holds = (polygons: readonly TerrainSemanticPolygon[], x: number, z: number): boolean =>
  polygons.some((polygon) => pointInPolygon([x / SIZE, z / SIZE], polygon));
/** How far from the line z = 500 the strips reach at `x`, on the side `sign` points to. */
const reachAt = (
  polygons: readonly TerrainSemanticPolygon[],
  x: number,
  sign: 1 | -1 = 1,
): number => {
  let reach = 0;
  for (let offset = 0.25; offset < 60; offset += 0.25)
    if (holds(polygons, x, 500 + sign * offset)) reach = offset;
  return reach;
};

describe('the verge of a country road', () => {
  const verge = TERRAIN_ROADSIDES.verges.secondary as number;

  it('is as wide as its class has them, both sides, over the field the map runs to the road', () => {
    const polygons = terrainRoadsidePolygons(tileOf([FIELD], [road('secondary')]), {
      tileSize: SIZE,
    });
    for (const sign of [1, -1] as const)
      expect(reachAt(polygons, 400, sign)).toBeCloseTo(4 + verge, 0);
    const wide = terrainRoadsidePolygons(
      tileOf([FIELD], [road('secondary')]),
      { tileSize: SIZE },
      TERRAIN_ROADSIDES_WIDE,
    );
    expect(reachAt(wide, 400)).toBeCloseTo(
      4 + (TERRAIN_ROADSIDES_WIDE.verges.secondary as number),
      0,
    );
  });

  it('runs on over ground nothing maps to the field that starts a little beyond it', () => {
    const far = tileOf([land('farmland', rect(-50, 513, 1050, 1050))], [road('secondary')]);
    const polygons = terrainRoadsidePolygons(far, { tileSize: SIZE });
    // To the field's edge, 13 m out, and into it by no more than the raster's cells.
    expect(reachAt(polygons, 400)).toBeGreaterThanOrEqual(13);
    expect(reachAt(polygons, 400)).toBeLessThan(17);
    // On the other side nothing is mapped at all: about its own width, its edge wandering.
    const open = [100, 250, 400, 550, 700, 850].map((x) => reachAt(polygons, x, -1));
    for (const reach of open) expect(Math.abs(reach - 4 - verge)).toBeLessThan(verge * 0.35);
    expect(new Set(open).size).toBeGreaterThan(2);
  });

  it('stops at a garden, and is not laid along one', () => {
    const tile = tileOf(
      [FIELD, land('garden', rect(300, 505, 500, 540)), land('garden', rect(600, 509, 800, 540))],
      [road('secondary')],
    );
    const polygons = terrainRoadsidePolygons(
      tile,
      { tileSize: SIZE },
      { id: 'test', verges: { secondary: 9 } },
    );
    expect(reachAt(polygons, 400)).toBe(0);
    expect(reachAt(polygons, 700)).toBeLessThan(9.5);
    expect(reachAt(polygons, 700)).toBeGreaterThan(6);
    expect(reachAt(polygons, 200)).toBeCloseTo(13, 0);
    expect(reachAt(polygons, 400, -1)).toBeCloseTo(13, 0);
  });

  it('gives way to sidewalks where houses stand along the street', () => {
    const houses = Array.from({ length: 16 }, (_, i) => ({
      polygons: [
        rect(20 + i * 25, 510, 34 + i * 25, 522),
        rect(20 + i * 25, 478, 34 + i * 25, 490),
      ],
    }));
    const tile = { ...tileOf([FIELD], [road('tertiary')]), buildings: houses };
    const polygons = terrainRoadsidePolygons(tile as TerrainSemanticTile, { tileSize: SIZE });
    expect(reachAt(polygons, 200)).toBe(0);
    expect(reachAt(polygons, 800)).toBeGreaterThan(6);
  });

  it('is not laid beside bridges, tunnels, footways, service roads or trams', () => {
    for (const feature of [
      road('secondary', { bridge: true }),
      road('secondary', { tunnel: true }),
      road('footway', { class: 'path' }),
      road('service', { class: 'minor_road' }),
      road('tram', { class: 'rail' }),
    ])
      expect(terrainRoadsidePolygons(tileOf([FIELD], [feature]), { tileSize: SIZE })).toEqual([]);
    expect(
      terrainRoadsidePolygons(tileOf([FIELD], [road('rail', { class: 'rail' })]), {
        tileSize: SIZE,
      }),
    ).not.toEqual([]);
  });

  it('stays out of a town where nothing is mapped, but for a motorway', () => {
    const town = (feature: TerrainTransportationFeature): TerrainSemanticTile => ({
      ...tileOf([], [feature]),
      builtUp: {
        source: 'fixture',
        year: 2020,
        columns: 1,
        rows: 1,
        box: [0, 0, 1, 1],
        values: [0.5],
        surroundings: { size: 1, values: [0.5, 0.5, 0.5, 0.5] },
      },
    });
    const polygons = (name: string) =>
      terrainRoadsidePolygons(town(road(name)), { tileSize: SIZE });
    expect(polygons('secondary')).toEqual([]);
    expect(reachAt(polygons('motorway'), 400)).toBeGreaterThan(8);
  });

  it('follows the bank of a raised road down to its foot', () => {
    // Level to 6 m from the line, then a 1 in 2 bank down to 12 m, then the level field.
    const heightAt = (_x: number, z: number): number =>
      -Math.max(0, Math.min(6, Math.abs(z - 500) - 6)) / 2;
    const polygons = terrainRoadsidePolygons(tileOf([FIELD], [road('tertiary')]), {
      tileSize: SIZE,
      heightAt,
    });
    const level = terrainRoadsidePolygons(tileOf([FIELD], [road('tertiary')]), {
      tileSize: SIZE,
      heightAt: () => 0,
    });
    expect(reachAt(level, 400)).toBeCloseTo(4 + (TERRAIN_ROADSIDES.verges.tertiary as number), 0);
    expect(reachAt(polygons, 400)).toBeGreaterThanOrEqual(12);
    expect(reachAt(polygons, 400)).toBeLessThan(18);
  });

  it('is land cover above all other, and edits the content hash', () => {
    const tile = tileOf([FIELD], [road('secondary')]);
    setTerrainSemanticTileContentHash(tile, 'mapped');
    const ground = withTerrainRoadsides(tile, { tileSize: SIZE });
    const top = orderLandcover(ground.landcover).at(-1) as TerrainLandcoverFeature;
    expect(top.class).toBe(TERRAIN_VERGE_CLASS);
    expect(landcoverAppearance(top)).toBe('grass');
    expect(terrainSemanticTileContentHash(ground)).toMatch(/^.+$/);
    expect(terrainSemanticTileContentHash(ground)).not.toBe('mapped');
    const bare = tileOf([FIELD]);
    expect(withTerrainRoadsides(bare, { tileSize: SIZE })).toBe(bare);
  });
});

describe('the bank of a river', () => {
  const river = (subclass: string, polygon: TerrainSemanticPolygon): TerrainWaterFeature => ({
    class: 'water',
    subclass,
    polygons: [polygon],
  });
  // 40 m of river along z = 480 to 520, cut by the tile's buffer at both ends.
  const along = rect(-50, 480, 1050, 520);

  it('leaves a strip between the water and the field, on the land side only', () => {
    const { grassland } = terrainRiversidePolygons(tileOf([FIELD], [], [river('river', along)]), {
      tileSize: SIZE,
    });
    for (const x of [100, 500, 900]) {
      expect(holds(grassland, x, 525)).toBe(true);
      expect(holds(grassland, x, 475)).toBe(true);
      expect(holds(grassland, x, 500)).toBe(false);
      expect(holds(grassland, x, 531)).toBe(false);
    }
  });

  it('is the same whichever way the ring winds, and runs round an island', () => {
    const outer = [...along.outer].reverse() as TerrainSemanticPoint[];
    const island = rect(400, 495, 600, 505).outer;
    for (const hole of [island, [...island].reverse() as TerrainSemanticPoint[]]) {
      const { grassland } = terrainRiversidePolygons(
        tileOf([FIELD], [], [river('river', { outer, holes: [hole] })]),
        { tileSize: SIZE },
      );
      expect(holds(grassland, 500, 525)).toBe(true);
      expect(holds(grassland, 500, 498)).toBe(true);
      expect(holds(grassland, 500, 490)).toBe(false);
    }
  });

  it('grows scrub in stretches of it, and on no canal', () => {
    const grown = (kind: string) =>
      terrainRiversidePolygons(tileOf([FIELD], [], [river(kind, along)]), { tileSize: SIZE });
    const { grassland, scrub } = grown('river');
    const share = Array.from({ length: 96 }, (_, i) => holds(scrub, 20 + i * 10, 523)).filter(
      Boolean,
    ).length;
    expect(share).toBeGreaterThan(15);
    expect(share).toBeLessThan(75);
    expect(grassland.length).toBeGreaterThan(0);
    expect(grown('canal').scrub).toEqual([]);
  });

  it('lines a stream mapped as a line, clear of its water', () => {
    const stream: TerrainWaterFeature = {
      class: 'stream',
      width: 4,
      lines: [
        [
          [0, 0.5],
          [1, 0.5],
        ],
      ],
    };
    const { grassland } = terrainRiversidePolygons(tileOf([FIELD], [], [stream]), {
      tileSize: SIZE,
    });
    expect(reachAt(grassland, 400)).toBeCloseTo(2 + 4, 0);
    expect(reachAt(grassland, 400, -1)).toBeCloseTo(2 + 4, 0);
  });

  it('leaves woods, lawns, the sea and made water as they are', () => {
    const bare = (landcover: TerrainLandcoverFeature[], kind: string): void => {
      const tile = tileOf(landcover, [], [river(kind, along)]);
      expect(withTerrainRiversides(tile, { tileSize: SIZE })).toBe(tile);
    };
    bare([land('wood', rect(-50, -50, 1050, 1050))], 'river');
    bare([land('park', rect(-50, -50, 1050, 1050))], 'river');
    for (const kind of ['ocean', 'bay', 'dock', 'swimming_pool', 'fountain']) bare([FIELD], kind);
  });

  it('lies under a road that crosses it, and over the field', () => {
    const tile = tileOf([FIELD], [road('secondary')], [river('river', rect(480, -50, 520, 1050))]);
    const ground = withTerrainRoadsides(withTerrainRiversides(tile, { tileSize: SIZE }), {
      tileSize: SIZE,
    });
    const order = orderLandcover(ground.landcover).map((feature) => feature.class);
    expect(order[0]).toBe('farmland');
    expect(order.at(-1)).toBe(TERRAIN_VERGE_CLASS);
    expect(order).toContain(TERRAIN_RIVERBANK_CLASS);
    const banks = ground.landcover.filter((f) => f.class === TERRAIN_RIVERBANK_CLASS);
    expect(banks.map(landcoverAppearance)).toEqual(['grassland', 'scrub']);
  });
});
