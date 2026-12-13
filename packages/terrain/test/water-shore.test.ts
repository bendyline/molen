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
});
