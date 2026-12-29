import type * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { Heightfield } from '../src/heightfield';
import type { TerrainPyramidTileLayerContext } from '../src/pyramid-stream';
import type { TerrainLandcoverFeature, TerrainSemanticPolygon } from '../src/semantic-types';
import {
  WATER_CALM_ATTRIBUTE,
  WATER_SHORE_ATTRIBUTE,
  WATER_SHORE_DETAIL,
  WATER_SHORE_RANGE,
  WATER_SHORE_SURF,
  WaterShore,
  type WaterShoreBody,
  WaterShoreSurfaceBuilder,
  waterBeachRun,
  waterCalmByWidth,
  waterPond,
} from '../src/water-shore';
import { buildTerrainWaterBanks } from '../src/water-shoreline';

// A 400 m tile of level ground on a 25 m grid, at `ground` metres.
const tile = (ground: number): TerrainPyramidTileLayerContext =>
  ({
    origin: [1000, 2000],
    tileSize: 400,
    heightfield: new Heightfield(new Float32Array(17 * 17).fill((ground + 10) / 20), 17, 17, {
      origin: [1000, 2000],
      worldSize: [400, 400],
      height: { min: -10, max: 10 },
    }),
  }) as TerrainPyramidTileLayerContext;

// The sea over the tile's south half, carried past the tile on three sides as decoded tiles carry
// it: its one shore is the line v = 0.5 (z = 200 m).
const SEA: TerrainSemanticPolygon = {
  outer: [
    [-1 / 32, 0.5],
    [1 + 1 / 32, 0.5],
    [1 + 1 / 32, 1 + 1 / 32],
    [-1 / 32, 1 + 1 / 32],
  ],
};
// Sand along the shore's dry side.
const BEACH: TerrainLandcoverFeature = {
  class: 'beach',
  polygons: [
    {
      outer: [
        [0, 0.4],
        [1, 0.4],
        [1, 0.5],
        [0, 0.5],
      ],
    },
  ],
};

function surface(
  context: TerrainPyramidTileLayerContext,
  bodies: WaterShoreBody[],
  landcover: TerrainLandcoverFeature[] = [],
): { geometry: THREE.BufferGeometry; shore: WaterShore; builder: WaterShoreSurfaceBuilder } {
  const shore = new WaterShore(bodies, context, 0.18, landcover);
  const builder = new WaterShoreSurfaceBuilder(shore);
  const size = context.tileSize;
  for (const [body, { polygon }] of bodies.entries())
    builder.addPiece(
      polygon.outer.map(([u, v]) => [u * size, v * size] as const),
      body,
    );
  const geometry = builder.geometry();
  if (!geometry) throw new Error('Expected a water surface');
  return { geometry, shore, builder };
}

describe('water that meets its shore', () => {
  it('drops the surface to meet a beach lower than the water, and only near it', () => {
    // Waikiki: sand at 1 m, the sea drawn at 2.15 m.
    const { geometry, builder } = surface(tile(1), [{ polygon: SEA, height: 2.15, sea: true }]);
    const p = geometry.getAttribute('position');
    const s = geometry.getAttribute(WATER_SHORE_ATTRIBUTE);
    let atShore = 0;
    for (let i = 0; i < p.count; i++) {
      const z = p.getZ(i),
        y = p.getY(i);
      if (Math.abs(z - 200) < 1e-6) {
        atShore++;
        // Ground plus the land cover's lift: the water's edge lies on the sand.
        expect(y).toBeCloseTo(1.18, 4);
        expect(s.getX(i)).toBeCloseTo(1, 6);
        // Away from the shore is south.
        expect(s.getW(i)).toBeCloseTo(1, 4);
      } else if (z > 200 + 36) expect(y).toBeCloseTo(2.15, 5);
      expect(y).toBeGreaterThanOrEqual(1.18 - 1e-4);
      expect(y).toBeLessThanOrEqual(2.15 + 1e-6);
      if (z > 300) expect(s.getX(i)).toBeLessThan(1 - 48 / WATER_SHORE_RANGE);
    }
    expect(atShore).toBeGreaterThan(10);
    expect(builder.lowest[0]).toBeCloseTo(1.18, 4);
  });

  it('falls with a river, and banks it down from its own height at each point', () => {
    // Ground at 0 m under a river falling from 5 m to 1 m along the tile.
    const context = tile(0);
    const fall = (x: number): number => 5 - x / 100;
    const body: WaterShoreBody = {
      polygon: {
        outer: [
          [-0.01, 0.4],
          [1.01, 0.4],
          [1.01, 0.6],
          [-0.01, 0.6],
        ],
      },
      height: fall(200),
      heightAt: fall,
      class: 'water',
      subclass: 'river',
    };
    const { geometry, shore } = surface(context, [body]);
    const position = geometry.getAttribute('position');
    let middle = 0;
    for (let i = 0; i < position.count; i++) {
      const [x, y, z] = [position.getX(i), position.getY(i), position.getZ(i)];
      expect(y).toBeLessThanOrEqual(fall(x) + 1e-4);
      if (Math.abs(z - 200) < 1) {
        middle++;
        expect(y).toBeCloseTo(fall(x), 1);
      }
    }
    expect(middle).toBeGreaterThan(4);
    const banks = buildTerrainWaterBanks([body], context, 0.18, shore)?.getAttribute('position');
    for (let i = 0; i < (banks?.count ?? 0); i++)
      expect(banks?.getY(i)).toBeLessThanOrEqual(fall(banks?.getX(i) as number) + 1e-3);
  });

  it('makes no shore where a river comes level with the lake it flows into', () => {
    const lake: WaterShoreBody = {
      polygon: {
        outer: [
          [0.5, 0.2],
          [0.9, 0.2],
          [0.9, 0.8],
          [0.5, 0.8],
          [0.5, 0.6],
          [0.5, 0.4],
        ],
      },
      height: 3,
      class: 'water',
    };
    const river = (meets: number): WaterShoreBody => ({
      polygon: {
        outer: [
          [0.1, 0.4],
          [0.5, 0.4],
          [0.5, 0.6],
          [0.1, 0.6],
        ],
      },
      height: 4,
      heightAt: (x) => meets + (200 - x) / 100,
      class: 'river',
    });
    // The shared side is the lake's fifth edge and the river's second.
    const level = new WaterShore([lake, river(3.1)], tile(0), 0.18);
    expect(level.shoreEdge(0, 0, 4)).toBeUndefined();
    expect(level.shoreEdge(1, 0, 1)).toBeUndefined();
    expect(level.shoreEdge(1, 0, 0)).toBeDefined();
    // Two meters over it, a step: the river ends in a bank there.
    const over = new WaterShore([lake, river(5)], tile(0), 0.18);
    expect(over.shoreEdge(1, 0, 1)).toBeDefined();
  });

  it('covers the water exactly, facing up, with no cracks between cells', () => {
    const { geometry } = surface(tile(1), [{ polygon: SEA, height: 2.15, sea: true }]);
    const p = geometry.getAttribute('position');
    const s = geometry.getAttribute(WATER_SHORE_ATTRIBUTE);
    let area = 0;
    for (let i = 0; i < p.count; i += 3) {
      const ax = p.getX(i),
        az = p.getZ(i);
      const ux = p.getX(i + 1) - ax,
        uz = p.getZ(i + 1) - az,
        vx = p.getX(i + 2) - ax,
        vz = p.getZ(i + 2) - az;
      // The normal's Y, (u × v).y, is up.
      const up = uz * vx - ux * vz;
      expect(up).toBeGreaterThan(0);
      area += up / 2;
    }
    // The tile and a quarter metre past it, south of the shore.
    expect(area).toBeCloseTo(400.5 * 200.25, 3);
    // Wherever two polygons share a vertex they agree on its height, and on its shore wherever
    // the shore shows: past the detail range a vertex of open water reads as open water.
    const seen = new Map<string, number[]>();
    const metres = (closeness: number): number => (1 - closeness) * WATER_SHORE_RANGE;
    for (let i = 0; i < p.count; i++) {
      const key = `${p.getX(i)},${p.getZ(i)}`;
      const value = [p.getY(i), s.getX(i), s.getY(i)];
      const known = seen.get(key);
      if (!known) {
        seen.set(key, value);
        continue;
      }
      expect(value[0]).toBe(known[0]);
      if (Math.min(metres(value[1] as number), metres(known[1] as number)) < WATER_SHORE_DETAIL)
        expect(value).toEqual(known);
    }
  });

  it('leaves water without shores flat and open', () => {
    const open: TerrainSemanticPolygon = {
      outer: [
        [-1 / 32, -1 / 32],
        [1 + 1 / 32, -1 / 32],
        [1 + 1 / 32, 1 + 1 / 32],
        [-1 / 32, 1 + 1 / 32],
      ],
    };
    const { geometry, shore } = surface(tile(1), [{ polygon: open, height: 2.15, sea: true }]);
    expect(shore.hasShores).toBe(false);
    const p = geometry.getAttribute('position');
    const s = geometry.getAttribute(WATER_SHORE_ATTRIBUTE);
    for (let i = 0; i < p.count; i++) {
      expect(p.getY(i)).toBeCloseTo(2.15, 5);
      expect(s.getX(i)).toBe(0);
    }
    // One polygon a grid row, not one a cell.
    expect(p.count).toBeLessThanOrEqual(18 * 6);
  });

  it('keeps an authored stage at its level to the edge', () => {
    const { geometry } = surface(tile(1), [{ polygon: SEA, height: 2.15, fixedStage: true }]);
    const p = geometry.getAttribute('position');
    for (let i = 0; i < p.count; i++) expect(p.getY(i)).toBeCloseTo(2.15, 5);
  });

  it('gives a sea beach full surf and a sheltered shore less', () => {
    const surfAtShore = (landcover: TerrainLandcoverFeature[], sea: boolean): number => {
      const { geometry } = surface(tile(1), [{ polygon: SEA, height: 2.15, sea }], landcover);
      const p = geometry.getAttribute('position');
      const s = geometry.getAttribute(WATER_SHORE_ATTRIBUTE);
      for (let i = 0; i < p.count; i++) if (Math.abs(p.getZ(i) - 200) < 1e-6) return s.getY(i);
      throw new Error('no shore vertex');
    };
    expect(surfAtShore([BEACH], true)).toBe(1);
    expect(surfAtShore([], true)).toBeLessThan(1);
    expect(surfAtShore([BEACH], false)).toBeLessThan(surfAtShore([BEACH], true));
    expect(surfAtShore([], false)).toBeLessThan(surfAtShore([BEACH], false));
  });

  it('breaks waves only on the open sea: a lake or river at its level laps like a lake', () => {
    const surfAtShore = (water: Omit<WaterShoreBody, 'polygon' | 'height'>): number => {
      const { geometry } = surface(tile(1), [{ polygon: SEA, height: 2.15, ...water }], [BEACH]);
      const p = geometry.getAttribute('position');
      const s = geometry.getAttribute(WATER_SHORE_ATTRIBUTE);
      for (let i = 0; i < p.count; i++) if (Math.abs(p.getZ(i) - 200) < 1e-6) return s.getY(i);
      throw new Error('no shore vertex');
    };
    expect(surfAtShore({ sea: true })).toBeCloseTo(WATER_SHORE_SURF.seaBeach);
    expect(surfAtShore({ sea: true, class: 'ocean' })).toBeCloseTo(WATER_SHORE_SURF.seaBeach);
    // Waves break over a reef as on the ocean's shore.
    expect(surfAtShore({ sea: true, class: 'reef' })).toBeCloseTo(WATER_SHORE_SURF.seaBeach);
    for (const subclass of ['lake', 'pond', 'river', 'basin'])
      expect(surfAtShore({ sea: true, class: 'water', subclass })).toBeCloseTo(
        WATER_SHORE_SURF.beach,
      );
    // Amsterdam: Protomaps files a canal mapped as `natural=water` as plain `water`, and polder
    // ground at the datum puts every one at the sea's level. It is not the sea.
    expect(surfAtShore({ sea: true, class: 'water' })).toBeCloseTo(WATER_SHORE_SURF.beach);
    expect(surfAtShore({ sea: true, class: 'dock' })).toBeCloseTo(WATER_SHORE_SURF.beach);
    expect(surfAtShore({ sea: true, class: 'lake' })).toBeCloseTo(WATER_SHORE_SURF.beach);
    expect(surfAtShore({ sea: false, class: 'water', subclass: 'lake' })).toBeCloseTo(
      WATER_SHORE_SURF.beach,
    );
    // The surf shader breaks waves only from a lake beach's surf up to the sea's.
    expect(WATER_SHORE_SURF.shore).toBeLessThan(WATER_SHORE_SURF.beach);
    expect(WATER_SHORE_SURF.beach).toBeLessThan(WATER_SHORE_SURF.sea);
  });

  it('stills canals, rivers and narrow water, and leaves the sea and wide lakes exposed', () => {
    // Calm over every vertex of a body of `width` metres between two banks (east-west), or of
    // the sea's half tile with its one shore.
    const calmOf = (
      water: Omit<WaterShoreBody, 'polygon' | 'height'>,
      width?: number,
    ): { min: number; max: number } => {
      const polygon: TerrainSemanticPolygon =
        width === undefined
          ? SEA
          : {
              outer: [
                [-1 / 32, 0.5 - width / 800],
                [1 + 1 / 32, 0.5 - width / 800],
                [1 + 1 / 32, 0.5 + width / 800],
                [-1 / 32, 0.5 + width / 800],
              ],
            };
      const { geometry } = surface(tile(1), [{ polygon, height: 2.15, ...water }]);
      const calm = geometry.getAttribute(WATER_CALM_ATTRIBUTE);
      expect(calm.count).toBe(geometry.getAttribute('position').count);
      let min = Number.POSITIVE_INFINITY,
        max = Number.NEGATIVE_INFINITY;
      for (let i = 0; i < calm.count; i++) {
        min = Math.min(min, calm.getX(i));
        max = Math.max(max, calm.getX(i));
      }
      return { min, max };
    };
    // The open sea and a wide lake: swell, surf and lapping as their class makes them.
    expect(calmOf({ sea: true, class: 'ocean' })).toEqual({ min: 0, max: 0 });
    expect(calmOf({ sea: false, class: 'water', subclass: 'lake' }, 200)).toEqual({
      min: 0,
      max: 0,
    });
    // A canal, river or dock is still however wide.
    for (const water of [
      { sea: true, class: 'water', subclass: 'canal' },
      { sea: true, class: 'water', subclass: 'river' },
      { sea: false, class: 'dock' },
    ])
      expect(calmOf(water, 200)).toEqual({ min: 1, max: 1 });
    // Any water narrow from bank to bank is still, as an Amsterdam gracht drawn as plain `water`
    // is, even a channel of the ocean's own.
    expect(calmOf({ sea: true, class: 'water' }, 20)).toEqual({ min: 1, max: 1 });
    expect(calmOf({ sea: true, class: 'ocean' }, 20)).toEqual({ min: 1, max: 1 });
    // Between the two, partly.
    const between = calmOf({ sea: true, class: 'water' }, 40);
    expect(between.min).toBeGreaterThan(0);
    expect(between.max).toBeLessThan(1);
    expect(waterCalmByWidth(10)).toBe(1);
    expect(waterCalmByWidth(Number.POSITIVE_INFINITY)).toBe(0);
  });

  it('opens a channel mapped through open water, and makes no shore of its sides there', () => {
    const box = (minX: number, minZ: number, maxX: number, maxZ: number) => ({
      outer: [
        [minX, minZ],
        [maxX, minZ],
        [maxX, maxZ],
        [minX, maxZ],
      ] as [number, number][],
    });
    // Venice: a lagoon over the tile's south half, and a dredged canal, 160 m wide, mapped
    // through it that runs on inland.
    const lagoon = { polygon: SEA, height: 2.15, sea: true, class: 'water', subclass: 'lake' };
    const canal = {
      polygon: box(0.3, 0.1, 0.7, 0.9),
      height: 2.15,
      sea: true,
      class: 'water',
      subclass: 'canal',
    };
    const { geometry, shore } = surface(tile(3), [lagoon, canal]);
    const p = geometry.getAttribute('position');
    const calm = geometry.getAttribute(WATER_CALM_ATTRIBUTE);
    let inland = 0;
    for (let i = 0; i < p.count; i++) {
      const z = p.getZ(i);
      if (z > 201) expect(calm.getX(i)).toBe(0);
      // Nearer its own banks than the lagoon's.
      if (z < 100) {
        inland++;
        expect(calm.getX(i)).toBe(1);
      }
    }
    expect(inland).toBeGreaterThan(0);
    // The canal's end in the lagoon is no shore; its end inland is.
    expect(shore.shoreEdge(1, 0, 2)).toBeUndefined();
    expect(shore.shoreEdge(1, 0, 0)).toBeDefined();
    // Another level is another water: a lock's canal keeps its walls.
    const { shore: stepped } = surface(tile(3), [lagoon, { ...canal, height: 3 }]);
    expect(stepped.shoreEdge(1, 0, 2)).toBeDefined();
  });

  it('calls small standing water and basins ponds, never rivers, lakes or a clipped corner', () => {
    const square = (min: number, max: number): TerrainSemanticPolygon => ({
      outer: [
        [min, min],
        [max, min],
        [max, max],
        [min, max],
      ],
    });
    const pond = (class_: string | undefined, subclass?: string, polygon = square(0.3, 0.6)) =>
      waterPond(
        {
          polygon,
          ...(class_ !== undefined ? { class: class_ } : {}),
          ...(subclass !== undefined ? { subclass } : {}),
        },
        1000,
      );
    expect(pond('water')).toBe(true);
    expect(pond('water', 'lake')).toBe(true);
    expect(pond('water', 'river')).toBe(false);
    expect(pond('ocean')).toBe(false);
    // An invented world's sea has no class.
    expect(pond(undefined)).toBe(false);
    // Too wide, or running past the tile: its class alone says.
    expect(pond('water', 'lake', square(0.1, 0.9))).toBe(false);
    expect(pond('water', 'lake', square(-0.02, 0.1))).toBe(false);
    expect(pond('water', 'pond', square(-0.02, 0.9))).toBe(true);
    // Read whole (water-stages.ts), a tank across a tile's edge is one, and a lake's corner is not.
    const cut = (span: number) =>
      waterPond({ polygon: square(-0.02, 0.2), class: 'water', span }, 1000);
    expect(cut(290)).toBe(true);
    expect(cut(4000)).toBe(false);
    expect(pond('water', 'basin', square(0.1, 0.9))).toBe(true);
  });

  it('keeps the swell off a pond, and marks it so its color can be its own', () => {
    const polygon: TerrainSemanticPolygon = {
      outer: [
        [0.3, 0.3],
        [0.7, 0.3],
        [0.7, 0.7],
        [0.3, 0.7],
      ],
    };
    const range = (subclass: string): [number, number] => {
      const { geometry } = surface(tile(1), [{ polygon, height: 2, class: 'water', subclass }]);
      const calm = geometry.getAttribute(WATER_CALM_ATTRIBUTE);
      const values = Array.from({ length: calm.count }, (_, i) => calm.getX(i));
      return [Math.min(...values), Math.max(...values)];
    };
    expect(range('pond')).toEqual([-1, -1]);
    expect(range('basin')).toEqual([-1, -1]);
    expect(range('river')).toEqual([1, 1]);
  });

  it('slopes a dry beach into the water and starts the surf at its waterline', () => {
    // Bondi: sand at 3.5 m above a sea drawn at 2.15 m.
    const context = tile(3.5);
    const bodies = [{ polygon: SEA, height: 2.15, sea: true }];
    const { geometry, shore } = surface(context, bodies, [BEACH]);
    const run = waterBeachRun(3.68 - 2.15, true);
    expect(run).toBeGreaterThan(5);
    const banks = buildTerrainWaterBanks(bodies, context, 0.18, shore);
    if (!banks) throw new Error('Expected a beach face');
    const b = banks.getAttribute('position');
    for (let i = 0; i < b.count; i++) {
      if (Math.abs(b.getY(i) - 3.68) < 1e-4) expect(b.getZ(i)).toBeCloseTo(200, 4);
      else {
        // The face's foot, under the water's surface, run metres out from the mapped edge.
        expect(b.getY(i)).toBeCloseTo(2.1, 4);
        expect(b.getZ(i)).toBeCloseTo(200 + run, 3);
      }
    }
    // The water is not lowered (the shore is higher), and its waterline is the face's.
    const p = geometry.getAttribute('position');
    const s = geometry.getAttribute(WATER_SHORE_ATTRIBUTE);
    for (let i = 0; i < p.count; i++) {
      expect(p.getY(i)).toBeCloseTo(2.15, 5);
      const z = p.getZ(i);
      if (z < 200 + run - 1e-3) expect(s.getX(i)).toBe(1);
      else if (z < 240) expect(s.getX(i)).toBeCloseTo(1 - (z - 200 - run) / WATER_SHORE_RANGE, 4);
    }
  });

  it('wets the sand from the waterline up the beach, and only on beaches', () => {
    const wet = (ground: number, landcover: TerrainLandcoverFeature[]) =>
      new WaterShore(
        [{ polygon: SEA, height: 2.15, sea: true }],
        tile(ground),
        0.18,
        landcover,
      ).wetSand(0.06);
    expect(wet(1, [])).toBeUndefined();
    for (const ground of [1, 3.5]) {
      const geometry = wet(ground, [BEACH]);
      if (!geometry) throw new Error('Expected wet sand on the beach');
      const p = geometry.getAttribute('position');
      const c = geometry.getAttribute('color');
      expect(c.itemSize).toBe(4);
      const run = ground > 2.15 ? waterBeachRun(ground + 0.18 - 2.15, true) : 0;
      let low = Number.POSITIVE_INFINITY,
        high = Number.NEGATIVE_INFINITY;
      for (let i = 0; i < p.count; i++) {
        const z = p.getZ(i),
          alpha = c.getW(i);
        low = Math.min(low, z);
        high = Math.max(high, z);
        // Fully faded at its top, 6 m up the beach (north); never over open water.
        if (z < 194 + 1e-3) expect(alpha).toBe(0);
        else expect(alpha).toBeGreaterThan(0.3);
        expect(z).toBeLessThanOrEqual(200 + run + 1e-3);
        // Over the sand and land cover, or on the face just over the water.
        expect(p.getY(i)).toBeGreaterThanOrEqual(Math.min(ground + 0.18, 2.15) + 0.06 - 1e-4);
      }
      expect(low).toBeCloseTo(194, 4);
      // A dry beach's face runs down to the water; low sand meets it at the mapped edge.
      expect(high).toBeCloseTo(200 + (run * (ground + 0.18 - 2.15)) / (ground + 0.18 - 2.1), 2);
    }
  });

  describe('bare strip of a natural shore', () => {
    const bare = (
      body: Partial<WaterShoreBody>,
      landcover: TerrainLandcoverFeature[] = [],
      built?: (u: number, v: number) => number,
      context = tile(3.5),
      wooded?: (x: number, z: number) => boolean,
    ) =>
      new WaterShore(
        [{ polygon: SEA, height: 2.15, ...body }],
        context,
        0.18,
        landcover,
        built,
      ).bareShore(undefined, wooded);
    const wood = (name: string): TerrainLandcoverFeature => ({
      ...BEACH,
      class: name,
      polygons: [
        {
          outer: [
            [0, 0.1],
            [1, 0.1],
            [1, 0.5],
            [0, 0.5],
          ],
        },
      ],
    });

    it('lies on the dry side of a wild shore, ragged, and fades where plants take over', () => {
      const geometry = bare({ sea: true, class: 'ocean' }, [wood('forest')]);
      if (!geometry) throw new Error('Expected a bare strip');
      const p = geometry.getAttribute('position');
      const c = geometry.getAttribute('color');
      const widths = new Set<number>();
      for (let i = 0; i < p.count; i++) {
        const inland = 200 - p.getZ(i);
        expect(inland).toBeGreaterThanOrEqual(-1e-3);
        expect(inland).toBeLessThanOrEqual(7 * 1.75 + 1e-3);
        expect(p.getY(i)).toBeCloseTo(3.5 + 0.18 + 0.05, 4);
        if (c.getW(i) === 0) widths.add(Math.round(inland * 10));
      }
      expect(widths.size).toBeGreaterThan(5);
      // Wet rock at the water is darker than the dry above it.
      const at = (test: (z: number) => boolean) => {
        const reds = [...Array(p.count).keys()]
          .filter((i) => test(p.getZ(i)))
          .map((i) => c.getX(i));
        return reds.reduce((sum, red) => sum + red, 0) / reds.length;
      };
      expect(at((z) => z > 199.99)).toBeLessThan(0.7 * at((z) => z < 199));
    });

    it('leaves beaches, kept and built land, and made edges as they are', () => {
      const sea = { sea: true, class: 'ocean' };
      expect(bare(sea, [BEACH])).toBeUndefined();
      expect(bare(sea, [wood('park')])).toBeUndefined();
      expect(bare(sea, [], () => 0.4)).toBeUndefined();
      expect(bare({ class: 'canal' })).toBeUndefined();
      expect(bare({ class: 'pond' })).toBeUndefined();
      expect(bare({ class: 'lake', span: 200 })).toBeUndefined();
      expect(bare({ class: 'lake', span: 9000 })).toBeDefined();
      expect(bare({ class: 'river' })).toBeDefined();
    });

    it('leaves a river’s shore to the trees where a wood stands on it, and the sea’s alone', () => {
      const across = (geometry: THREE.BufferGeometry | undefined): number[] => {
        const p = geometry?.getAttribute('position');
        if (!p) throw new Error('Expected a bare strip');
        return [...Array(p.count).keys()].map((i) => p.getX(i));
      };
      const west = (x: number): boolean => x < 200;
      const along = across(bare({ class: 'river' }, [], undefined, undefined, west));
      expect(Math.min(...along)).toBeGreaterThanOrEqual(200);
      expect(Math.max(...along)).toBeGreaterThan(390);
      expect(bare({ class: 'river' }, [], undefined, undefined, () => true)).toBeUndefined();
      const sea = bare({ sea: true, class: 'ocean' }, [], undefined, undefined, west);
      expect(Math.min(...across(sea))).toBeLessThan(10);
    });

    it('meets the neighboring tile’s strip: its raggedness is the world’s', () => {
      const east = tile(3.5);
      const next = { ...east, origin: [1400, 2000] } as TerrainPyramidTileLayerContext;
      next.heightfield = new Heightfield(new Float32Array(17 * 17).fill(0.675), 17, 17, {
        origin: [1400, 2000],
        worldSize: [400, 400],
        height: { min: -10, max: 10 },
      });
      const edge = (geometry: THREE.BufferGeometry | undefined, x: number) => {
        const p = geometry?.getAttribute('position');
        if (!p) throw new Error('Expected a bare strip');
        return [
          ...new Set(
            [...Array(p.count).keys()]
              .filter((i) => Math.abs(p.getX(i) - x) < 1e-3)
              .map((i) => p.getZ(i).toFixed(2)),
          ),
        ].sort();
      };
      const sea = { sea: true, class: 'ocean' };
      expect(edge(bare(sea, [], undefined, east), 400)).toEqual(
        edge(bare(sea, [], undefined, next), 0),
      );
    });
  });
});
