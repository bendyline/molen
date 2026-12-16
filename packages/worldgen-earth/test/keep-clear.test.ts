import {
  createEmptyTerrainSemanticTile,
  type TerrainBuildingFeature,
  type TerrainSemanticTile,
  type TerrainTransportationFeature,
  webMercatorScaleAtLatitude,
  wgs84ToWebMercator,
} from '@bendyline/molen-terrain/kernel';
import { describe, expect, it } from 'vitest';
import { keepClearFor, roadsideIndex } from '../src/kernel/keep-clear';
import { semanticTileToBatch, type TileGeometry } from '../src/kernel/semantic-adapter';
import { loadDefaultPack } from './helpers/pack';

/** Tile edge, world units: a 200 m tile, so a meter is 0.005 of it. */
const SIZE = 200;
const m = (meters: number): number => meters / SIZE;

/** A street along z = 100 m across the whole tile, 4 m wide as the street fitter left it. */
function street(patch: Partial<TerrainTransportationFeature> = {}): TerrainTransportationFeature {
  return {
    class: 'minor_road',
    subclass: 'residential',
    width: 4,
    lines: [
      [
        [0, m(100)],
        [1, m(100)],
      ],
    ],
    ...patch,
  };
}

/** A 10 x 6 m house at `x` whose front wall stands `gap` meters from the street's asphalt. */
function house(id: number, x: number, gap: number, patch: Partial<TerrainBuildingFeature> = {}) {
  const front = 100 - 2 - gap;
  return {
    id,
    class: 'building',
    subclass: 'house',
    polygons: [
      {
        outer: [
          [m(x), m(front - 6)],
          [m(x + 10), m(front - 6)],
          [m(x + 10), m(front)],
          [m(x), m(front)],
        ] as [number, number][],
      },
    ],
    ...patch,
  } satisfies TerrainBuildingFeature;
}

function tileWith(
  roads: TerrainTransportationFeature[],
  buildings: TerrainBuildingFeature[] = [],
): TerrainSemanticTile {
  const tile = createEmptyTerrainSemanticTile();
  tile.transportation.push(...roads);
  tile.buildings.push(...buildings);
  return tile;
}

describe('the roads a building keeps clear', () => {
  it('sends the street a house fronts, in its local meters, and nothing to a house set back', () => {
    const tile = tileWith([street()]);
    const index = roadsideIndex(tile, SIZE);
    if (index === undefined) throw new Error('no roadside index');
    const near = keepClearFor(index, house(1, 50, 0.6).polygons[0] as never);
    expect(near).toHaveLength(1);
    expect(near?.[0]?.a[0]).toBeCloseTo(0, 9);
    expect(near?.[0]?.a[1]).toBeCloseTo(100, 9);
    expect(near?.[0]?.b[0]).toBeCloseTo(200, 9);
    expect(near?.[0]?.halfWidth).toBe(2);
    expect(keepClearFor(index, house(2, 50, 3.5).polygons[0] as never)).toBeUndefined();
    // The index is the tile's: asked again, it is not built again.
    expect(roadsideIndex(tile, SIZE)).toBe(index);
  });

  it('counts roads, service ways and tracks at their drawn width, rail at a train’s', () => {
    const halfOf = (road: TerrainTransportationFeature): number | undefined => {
      const index = roadsideIndex(tileWith([road]), SIZE);
      return index && keepClearFor(index, house(1, 50, 0.6).polygons[0] as never)?.[0]?.halfWidth;
    };
    expect(halfOf(street({ width: undefined }))).toBe(3);
    expect(halfOf(street({ class: 'service', subclass: 'alley', width: undefined }))).toBe(2.25);
    expect(halfOf(street({ class: 'rail', subclass: 'rail', width: undefined }))).toBe(1.7);
  });

  it('leaves out footpaths and ways that pass over or under', () => {
    for (const road of [
      street({ class: 'path', subclass: 'footway', width: undefined }),
      street({ tunnel: true }),
      street({ bridge: true }),
      street({ layer: 1 }),
    ])
      expect(roadsideIndex(tileWith([road]), SIZE)).toBeUndefined();
  });

  it('sends at most two dozen stretches, the nearest', () => {
    // A street drawn as many short segments past a long building, and one far behind it.
    const points: [number, number][] = [];
    for (let x = 0; x <= 200; x += 2) points.push([m(x), m(100)]);
    const tile = tileWith([street({ lines: [points] })]);
    const index = roadsideIndex(tile, SIZE);
    if (index === undefined) throw new Error('no roadside index');
    const long = {
      outer: [
        [m(20), m(90)],
        [m(180), m(90)],
        [m(180), m(97.4)],
        [m(20), m(97.4)],
      ] as [number, number][],
    };
    const stretches = keepClearFor(index, long);
    expect(stretches).toHaveLength(24);
    // The nearest to the building's middle (x = 100).
    for (const stretch of stretches ?? [])
      expect(Math.abs((stretch.a[0] + stretch.b[0]) / 2 - 100)).toBeLessThan(26);
  });
});

const pack = await loadDefaultPack();

describe('the adapter', () => {
  const metersPerUnit = webMercatorScaleAtLatitude(6.3);
  const [x, z] = wgs84ToWebMercator(-10.77, 6.29);
  const geom: TileGeometry = {
    level: 16,
    x: 0,
    z: 0,
    originX: x * metersPerUnit,
    originZ: z * metersPerUnit,
    size: SIZE,
    metersPerUnit,
    levelBelowMax: 0,
  };

  it('tells a house on the street which road to keep clear, and no one else', () => {
    const tile = tileWith(
      [street()],
      [
        house(1, 40, 0.6),
        house(2, 80, 12),
        // A skybridge over the street stands nothing at street level.
        house(3, 120, 0.6, { minHeight: 5, height: 9 }),
      ],
    );
    const batch = semanticTileToBatch(tile, geom, { pack });
    const byId = new Map(batch.buildings.map((request) => [request.identity, request]));
    expect(byId.get('f:1')?.keepClear).toEqual([{ a: [0, 100], b: [200, 100], halfWidth: 2 }]);
    expect(byId.get('f:2')?.keepClear).toBeUndefined();
    expect(byId.get('f:3')?.keepClear).toBeUndefined();
  });
});
