import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  createEmptyTerrainSemanticTile,
  type TerrainSemanticLine,
  type TerrainSemanticPolygon,
  type TerrainSemanticTile,
  type TerrainTransportationFeature,
} from '../src/semantic-types';
import { sliceSurfacePath } from '../src/surface-alleys';
import { SurfaceNetwork, type SurfaceRoad } from '../src/surface-network';
import { resolveTerrainSurfaceStyle, TERRAIN_SURFACE_STYLES } from '../src/surface-styles';

const SIZE = 400;
/** Tile-local meters to the normalized coordinates tiles carry. */
const at = (x: number, z: number): [number, number] => [x / SIZE, z / SIZE];
const line = (...points: [number, number][]): TerrainSemanticLine =>
  points.map(([x, z]) => at(x, z));
const box = (x: number, z: number, w: number, h: number): TerrainSemanticPolygon => ({
  outer: [at(x, z), at(x + w, z), at(x + w, z + h), at(x, z + h)],
});
const street = (...lines: TerrainSemanticLine[]): TerrainTransportationFeature => ({
  class: 'minor_road',
  subclass: 'residential',
  lines,
});
const lane = (
  lines: TerrainSemanticLine[],
  extra: Partial<TerrainTransportationFeature> = {},
): TerrainTransportationFeature => ({ class: 'minor_road', subclass: 'service', lines, ...extra });

/**
 * One block of homes between two streets 100 m apart (z = 100 and 200), closed by cross streets
 * at x = 40 and 360, with an unnamed service lane down its middle from cross street to cross
 * street: the back alley of a US residential grid.
 */
function block(): TerrainSemanticTile {
  const tile = createEmptyTerrainSemanticTile();
  tile.transportation = [
    street(
      line([0, 100], [400, 100]),
      line([0, 200], [400, 200]),
      line([40, 0], [40, 400]),
      line([360, 0], [360, 400]),
    ),
    lane([line([40, 150], [360, 150])]),
  ];
  for (let x = 60; x < 340; x += 30)
    tile.buildings.push({ polygons: [box(x, 112, 12, 12)] }, { polygons: [box(x, 176, 12, 12)] });
  tile.landcover = [{ class: 'residential', polygons: [box(40, 100, 320, 100)] }];
  return tile;
}

const unpavedAlleys = { ...TERRAIN_SURFACE_STYLES.modern, unpavedAlleys: true };
/** The pieces the network draws of the lane along z, west to east. */
function laneAt(tile: TerrainSemanticTile, z: number, style = unpavedAlleys): SurfaceRoad[] {
  return new SurfaceNetwork(tile, SIZE, resolveTerrainSurfaceStyle(style)).roads
    .filter(
      (road) =>
        road.kind === 'service' && road.path.points.every((point) => Math.abs(point[1] - z) < 1),
    )
    .sort((a, b) => (a.path.points[0]?.[0] ?? 0) - (b.path.points[0]?.[0] ?? 0));
}
/** Meters of the lane along z drawn as dirt alley. */
const alleyMeters = (tile: TerrainSemanticTile, z = 150, style = unpavedAlleys): number =>
  laneAt(tile, z, style)
    .filter((road) => road.alley && road.unpaved)
    .reduce((sum, road) => sum + road.path.length, 0);

describe('residential back alleys', () => {
  it('draws the mid-block lane as dirt only where the style asks for unpaved alleys', () => {
    expect(alleyMeters(block())).toBeGreaterThan(290);
    const paved = laneAt(block(), 150, TERRAIN_SURFACE_STYLES.modern);
    expect(paved).toHaveLength(1);
    expect(paved[0]?.unpaved).toBe(false);
    expect(paved[0]?.alley).toBeUndefined();
  });

  it('keeps a paved apron where the alley leaves each street', () => {
    const pieces = laneAt(block(), 150);
    expect(pieces.map((road) => road.alley === true)).toEqual([false, true, false]);
    for (const apron of [pieces[0], pieces[2]]) {
      expect(apron?.unpaved).toBe(false);
      expect(apron?.path.length).toBeGreaterThan(4);
      expect(apron?.path.length).toBeLessThan(10);
    }
    // The stretches meet end to end, so the whole lane is still drawn.
    expect(pieces.reduce((sum, road) => sum + road.path.length, 0)).toBeCloseTo(320, 6);
  });

  it('needs homes or residential land around a lane, not just its place mid-block', () => {
    const unmapped = block();
    unmapped.buildings = [];
    expect(alleyMeters(unmapped)).toBeGreaterThan(290);
    const footprints = block();
    footprints.landcover = [];
    expect(alleyMeters(footprints)).toBeGreaterThan(290);
    // Nothing mapped around it: a lot drive or a canal road as likely as an alley.
    const bare = block();
    bare.buildings = [];
    bare.landcover = [];
    expect(alleyMeters(bare)).toBe(0);
  });

  it('keeps lanes paved behind shops, in parking combs, on driveways and where tagged paved', () => {
    const shops = block();
    shops.buildings = [];
    shops.landcover = [{ class: 'commercial', polygons: [box(40, 100, 320, 100)] }];
    expect(alleyMeters(shops)).toBe(0);

    // Stores backing onto the lane: 2,000 m² footprints along the block.
    const big = block();
    big.buildings = [60, 150, 240].map((x) => ({ polygons: [box(x, 112, 80, 25)] }));
    expect(alleyMeters(big)).toBe(0);

    // Aisles 18 m apart between two streets: a parking lot, not a row of back yards.
    const comb = block();
    comb.transportation.push(
      lane([line([40, 132], [360, 132])]),
      lane([line([40, 168], [360, 168])]),
    );
    for (const z of [132, 150, 168]) expect(alleyMeters(comb, z)).toBe(0);

    const driveway = block();
    driveway.transportation[1] = lane([line([200, 100], [200, 130])]);
    expect(
      new SurfaceNetwork(driveway, SIZE, resolveTerrainSurfaceStyle(unpavedAlleys)).roads.some(
        (road) => road.alley,
      ),
    ).toBe(false);

    for (const extra of [{ service: 'driveway' }, { surface: 'asphalt' }, { name: 'Palm Lane' }]) {
      const tagged = block();
      tagged.transportation[1] = lane([line([40, 150], [360, 150])], extra);
      expect(alleyMeters(tagged), JSON.stringify(extra)).toBe(0);
    }
  });

  it('dirties only the stretch of a lane that runs behind homes', () => {
    // Shops' land over the east half of the block: the lane stays paved behind them.
    const tile = block();
    tile.landcover.push({ class: 'retail', polygons: [box(200, 100, 160, 100)] });
    const pieces = laneAt(tile, 150);
    const dirt = pieces.filter((road) => road.alley);
    expect(dirt).toHaveLength(1);
    const [west, east] = [dirt[0]?.path.points[0]?.[0] ?? 0, dirt[0]?.path.points.at(-1)?.[0] ?? 0];
    expect(Math.min(west, east)).toBeLessThan(50);
    expect(Math.abs(Math.max(west, east) - 200)).toBeLessThan(STATION_SLACK);
  });

  it('takes a source alley tag without the mid-block test, but not behind shops', () => {
    const tile = block();
    tile.transportation[0] = street(line([40, 0], [40, 400]), line([360, 0], [360, 400]));
    expect(alleyMeters(tile)).toBe(0);
    tile.transportation[1] = lane([line([40, 150], [360, 150])], { service: 'alley' });
    expect(alleyMeters(tile)).toBeGreaterThan(290);
    tile.landcover = [{ class: 'retail', polygons: [box(40, 100, 320, 100)] }];
    tile.buildings = [];
    expect(alleyMeters(tile)).toBe(0);
  });

  it('agrees across a tile seam where the far street lies past the buffered data', () => {
    // The lane runs 5 m inside the tile's south edge: its far street is in the next tile.
    const tile = createEmptyTerrainSemanticTile();
    tile.transportation = [
      street(line([0, 345], [400, 345]), line([40, 0], [40, 406]), line([360, 0], [360, 406])),
      lane([line([40, 395], [360, 395])]),
    ];
    for (let x = 60; x < 340; x += 30) tile.buildings.push({ polygons: [box(x, 360, 12, 12)] });
    expect(alleyMeters(tile, 395)).toBeGreaterThan(290);
    // The same lane where the data runs on and holds no street to the south: a frontage lane.
    tile.transportation[0] = street(
      line([0, 345], [400, 345]),
      line([40, 0], [40, 520]),
      line([360, 0], [360, 520]),
    );
    expect(alleyMeters(tile, 395)).toBe(0);
  });

  it('keeps a lane piece cut short by the tile edge when its stretch runs on', () => {
    // 20 m of an alley inside the tile's west edge, the rest in the neighbor: under the length
    // a lane ending within the tile needs, but the same alley the neighbor draws.
    const tile = block();
    tile.transportation = [
      street(line([-6, 100], [400, 100]), line([-6, 200], [400, 200]), line([20, 0], [20, 400])),
      lane([line([-6, 150], [20, 150])]),
    ];
    tile.landcover = [{ class: 'residential', polygons: [box(-6, 100, 406, 100)] }];
    expect(alleyMeters(tile)).toBeGreaterThan(10);
  });
});

describe('the reported Yuma alley', () => {
  // The lane behind 2940 S Arizona Ave, Yuma: tan dirt behind the houses, asphalt at its mouth.
  const fixture = JSON.parse(
    readFileSync(new URL('./fixtures/yuma-alleys.json', import.meta.url), 'utf8'),
  ) as { tileSize: number; tile: TerrainSemanticTile };
  const roads = new SurfaceNetwork(
    fixture.tile,
    fixture.tileSize,
    resolveTerrainSurfaceStyle(unpavedAlleys),
  ).roads;
  /** The service-road piece drawn through a tile-local point (meters). */
  const pieceAt = (x: number, z: number): SurfaceRoad | undefined =>
    roads.find(
      (road) =>
        road.kind === 'service' &&
        road.path.points.some((point, i) => {
          const previous = road.path.points[i - 1];
          if (!previous) return false;
          const dx = point[0] - previous[0],
            dz = point[1] - previous[1];
          const t = Math.max(
            0,
            Math.min(1, ((x - previous[0]) * dx + (z - previous[1]) * dz) / (dx * dx + dz * dz)),
          );
          return Math.hypot(previous[0] + dx * t - x, previous[1] + dz * t - z) < 1.5;
        }),
    );

  it('is dirt behind the houses, 30 to 140 m in from the avenue', () => {
    for (const [x, z] of [
      [330.4, 198.2],
      [301.0, 203.3],
      [264.8, 219.4],
      [235.5, 245.7],
    ] as const) {
      const piece = pieceAt(x, z);
      expect(piece?.alley, `${x}, ${z}`).toBe(true);
      expect(piece?.unpaved).toBe(true);
    }
  });

  it('keeps its apron on South Arizona Avenue paved', () => {
    const apron = pieceAt(357.4, 198.7);
    expect(apron).toBeDefined();
    expect(apron?.unpaved).toBe(false);
  });
});

describe('sliceSurfacePath', () => {
  it('cuts a polyline between two distances, keeping the vertices between them', () => {
    const path = {
      points: [
        [0, 0],
        [10, 0],
        [10, 10],
      ] as [number, number][],
      distances: [0, 10, 20],
      length: 20,
    };
    expect(sliceSurfacePath(path, 5, 15)).toEqual({
      points: [
        [5, 0],
        [10, 0],
        [10, 5],
      ],
      distances: [0, 5, 10],
      length: 10,
    });
    expect(sliceSurfacePath(path, 0, 10).points).toEqual([
      [0, 0],
      [10, 0],
    ]);
  });
});

/** A stretch boundary falls on a station edge: within one station of the land-use line. */
const STATION_SLACK = 8;
