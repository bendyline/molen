/**
 * Exercises deterministic yard-tree placement through the production semantic adapter and
 * shipped atlas. Covers regional density, mapped exclusions, generalized data, and tile seams.
 */
import {
  createEmptyTerrainSemanticTile,
  pointInPolygon,
  polygonArea,
  type TerrainSemanticTile,
  webMercatorScaleAtLatitude,
  wgs84ToWebMercator,
} from '@bendyline/molen-terrain/kernel';
import { FLAT_GROUND, generateWorldgenBatch, type Vec2 } from '@bendyline/molen-worldgen/kernel';
import polygonClipping, { type Polygon } from 'polygon-clipping';
import { describe, expect, it } from 'vitest';
import { MAP_OVERRIDE_COVER_CLASS, MAP_OVERRIDE_TAG } from '../src/kernel/map-override-tags';
import { createRegionResolver } from '../src/kernel/region';
import type { RegionAtlasDoc } from '../src/kernel/region-atlas-types';
import { semanticTileToBatch, type TileGeometry } from '../src/kernel/semantic-adapter';
import { loadDefaultAtlas, loadDefaultPack } from './helpers/pack';

const pack = await loadDefaultPack();
const atlas = await loadDefaultAtlas();
const metersPerUnit = webMercatorScaleAtLatitude(47.6);
function geometry(lon = -122.03, lat = 47.61): TileGeometry {
  const [x, z] = wgs84ToWebMercator(lon, lat);
  return {
    level: 15,
    x: 0,
    z: 0,
    originX: x * metersPerUnit,
    originZ: z * metersPerUnit,
    size: 200,
    metersPerUnit,
    levelBelowMax: 0,
  };
}
const rect = (x: number, z: number, w: number, h: number): Vec2[] => [
  [x, z],
  [x + w, z],
  [x + w, z + h],
  [x, z + h],
];
function neighborhood(): TerrainSemanticTile {
  const tile = createEmptyTerrainSemanticTile();
  tile.buildings = Array.from({ length: 9 }, (_, i) => ({
    id: i,
    class: 'house',
    polygons: [{ outer: rect(0.18 + (i % 3) * 0.25, 0.18 + Math.floor(i / 3) * 0.25, 0.06, 0.05) }],
  }));
  return tile;
}
function batch(tile: TerrainSemanticTile, geom = geometry(), doc = atlas) {
  return semanticTileToBatch(tile, geom, {
    pack,
    atlas: doc,
    regions: createRegionResolver(doc, { metersPerUnit }),
    features: { buildings: false, scatter: true },
  });
}
function trees(tile: TerrainSemanticTile, geom = geometry(), doc = atlas, keep = 1) {
  const input = batch(tile, geom, doc);
  if (input.scatter) input.scatter.keep = keep;
  // Trees only: knee-high ground cover has its own budget pool and is not under test here.
  return generateWorldgenBatch({
    ...input,
    ground: FLAT_GROUND,
    budgets: { maxGroundCoverInstances: 0 },
  }).placements.flatMap((set) =>
    Array.from({ length: set.count }, (_, i) => ({
      model: set.modelRef,
      x: set.data[i * 10] as number,
      z: set.data[i * 10 + 2] as number,
      data: [...set.data.slice(i * 10, (i + 1) * 10)],
    })),
  );
}

describe('residential tree infill', () => {
  it('fills unmapped PNW yards deterministically, including the scatter-only worker pass', () => {
    const tile = neighborhood();
    const result = trees(tile);
    expect(result.length).toBeGreaterThan(80);
    expect(result.length).toBeLessThan(300);
    expect(trees(tile)).toEqual(result);
    tile.buildings.reverse();
    expect(trees(tile)).toEqual(result);
    // Every footprint, including neighboring houses, remains clear.
    for (const tree of result)
      for (const building of tile.buildings) {
        const ring = building.polygons[0]?.outer as Vec2[];
        const min = ring[0] as Vec2,
          max = ring[2] as Vec2;
        const distance = Math.hypot(
          Math.max(min[0] * 200 - tree.x, 0, tree.x - max[0] * 200),
          Math.max(min[1] * 200 - tree.z, 0, tree.z - max[1] * 200),
        );
        expect(distance).toBeGreaterThan(3);
      }
    expect(batch(tile).buildings).toEqual([]);
  });

  it('plants modest residential canopy in Pleasanton without changing explicit regional overrides', () => {
    const tile = neighborhood();
    tile.landcover = [{ class: 'residential', polygons: [{ outer: rect(0, 0, 1, 1) }] }];
    const pleasanton = geometry(-121.8816, 37.6699);
    const result = trees(tile, pleasanton);
    expect(result.length).toBeGreaterThan(20);
    expect(result.length).toBeLessThan(trees(tile).length);
    expect(trees(tile, pleasanton)).toEqual(result);
    expect(batch(tile, pleasanton).scatter?.polygons.some((p) => p.label === 'home_canopy')).toBe(
      true,
    );
    // The Southwest's own, sparser factor still wins over the North American default.
    const phoenix = batch(tile, geometry(-112, 33.45)).scatter?.polygons.filter(
      (p) => p.label === 'home_canopy',
    );
    expect(phoenix?.length).toBeGreaterThan(0);
    for (const patch of phoenix ?? []) expect(patch.density).toBeLessThanOrEqual(0.3);
    tile.buildingsGeneralized = true;
    expect(trees(tile, pleasanton)).toEqual([]);
  });

  it('cuts yards with only the woodland near them, to the same outlines', () => {
    const tile = neighborhood();
    const yards = (cover: TerrainSemanticTile['landcover']) => {
      tile.landcover = cover;
      return (batch(tile).scatter?.polygons ?? [])
        .filter((p) => p.label === 'home_canopy')
        .map((p): Polygon => [p.ring as Vec2[], ...((p.holes ?? []) as Vec2[][])]);
    };
    // Two woods whose ragged edges wander through the yards, one with a clearing among them.
    const ragged = (from: number, to: number, base: number): Vec2[] =>
      Array.from({ length: 5000 }, (_, i): Vec2 => {
        const t = i / 4999;
        return [
          from + (to - from) * t,
          base + 0.03 * Math.sin(t * 61) + 0.004 * Math.sin(t * 9000),
        ];
      });
    const north: Vec2[] = [...ragged(0, 1, 0.3), [1, 0], [0, 0]];
    const south: Vec2[] = [...ragged(0, 1, 0.62), [1, 1], [0, 1]];
    const clearing: Vec2[] = Array.from({ length: 400 }, (_, i): Vec2 => {
      const a = (-i / 400) * Math.PI * 2;
      return [0.46 + 0.12 * Math.cos(a), 0.78 + 0.1 * Math.sin(a)];
    });
    const cuts: Polygon[] = [[north], [south, clearing]].map((polygon) =>
      polygon.map((ring) => ring.map(([x, z]): Vec2 => [x * 200, z * 200])),
    );
    const area = (polygons: readonly Polygon[]) =>
      polygons.reduce(
        (sum, [outer, ...holes]) =>
          sum + polygonArea({ outer: outer as Vec2[], holes: holes as Vec2[][] }),
        0,
      );
    const whole = yards([]);
    const expected = whole.flatMap((yard) => polygonClipping.difference(yard, ...cuts));
    const found = yards([
      { class: 'wood', polygons: [{ outer: north }] },
      { class: 'wood', polygons: [{ outer: south, holes: [clearing] }] },
    ]);
    expect(whole).toHaveLength(9);
    expect(area(expected)).toBeLessThan(area(whole) * 0.8);
    expect(found).toHaveLength(expected.length);
    for (const [index, yard] of expected.entries())
      expect(area(polygonClipping.xor(found[index] as Polygon, yard))).toBeLessThan(1e-3);
  });

  it('uses the house identity and keeps thinning nested without moving surviving trees', () => {
    const tile = neighborhood();
    const full = trees(tile);
    const coarse = trees(tile, geometry(), atlas, 0.3);
    expect(coarse.length).toBeGreaterThan(0);
    expect(coarse.length).toBeLessThan(full.length);
    for (const tree of coarse) expect(full).toContainEqual(tree);
    const lighter = structuredClone(atlas);
    const pnw = lighter.regions.find((region) => region.id === 'us.pnw');
    if (pnw) pnw.bindings.treeFillFactor = 0.3;
    for (const tree of trees(tile, geometry(), lighter)) expect(full).toContainEqual(tree);
    for (const building of tile.buildings) building.id = `other:${building.id}`;
    expect(trees(tile)).not.toEqual(full);
  });

  it('plants sparse irrigated canopy in Southwest yards and none in unconfigured regions or generalized building data', () => {
    const tile = neighborhood();
    const desert = trees(tile, geometry(-112, 33.45));
    expect(desert.length).toBeGreaterThan(0);
    expect(desert.length).toBeLessThan(trees(tile).length);
    expect(trees(tile, geometry(20, 20))).toEqual([]);
    tile.buildingsGeneralized = true;
    expect(trees(tile)).toEqual([]);
  });

  it('plants the same yards inside a named neighbourhood outline as on unlabelled ground', () => {
    // `other` is the Protomaps basemap's class for the outline. Unclassified footprints count
    // too: they are homes only where no land use says otherwise.
    for (const kind of ['other', 'neighbourhood'])
      for (const use of ['house', 'building']) {
        const tile = neighborhood();
        for (const building of tile.buildings) building.class = use;
        const unlabelled = trees(tile);
        expect(unlabelled.length).toBeGreaterThan(0);
        tile.landcover = [{ class: kind, polygons: [{ outer: rect(0, 0, 1, 1) }] }];
        expect(trees(tile)).toEqual(unlabelled);
      }
  });

  it('protects roads, water, parking, sports fields, mapped trees and existing forest', () => {
    const tile = neighborhood();
    tile.transportation = [
      {
        class: 'residential',
        width: 6,
        lines: [
          [
            [0, 0.36],
            [1, 0.36],
          ],
        ],
      },
    ];
    tile.water = [{ class: 'water', polygons: [{ outer: rect(0.32, 0, 0.06, 1) }] }];
    tile.landcover = [
      { class: 'residential', polygons: [{ outer: rect(0, 0, 1, 1) }] },
      ...['parking', 'pitch', 'forest', 'sand', 'farmland'].map((kind, i) => ({
        class: kind,
        polygons: [{ outer: rect(i * 0.2, 0.8, 0.2, 0.2) }],
      })),
    ];
    tile.pois = [{ id: 'tree', class: 'tree', point: [0.5, 0.5], crownDiameter: 12 }];
    const input = batch(tile);
    const patches = input.scatter?.polygons.filter((polygon) => polygon.seed !== undefined) ?? [];
    expect(patches.length).toBeGreaterThan(0);
    for (const patch of patches) expect(patch.ring.every((p) => p[1] <= 160.00001)).toBe(true);
    const result = trees(tile).filter(
      (tree) =>
        tree.z < 159 && tree.model.startsWith('builtin:tree.') && !tree.model.includes('.mapped.'),
    );
    expect(result.length).toBeGreaterThan(0);
    for (const tree of result) {
      expect(Math.abs(tree.z - 72)).toBeGreaterThan(7);
      expect(tree.x < 61 || tree.x > 79).toBe(true);
      expect(Math.hypot(tree.x - 100, tree.z - 100)).toBeGreaterThan(6);
    }
  });

  it('skips non-houses and fully occupied sites, and honors mapped landcover holes', () => {
    const tile = neighborhood();
    for (const building of tile.buildings) building.class = 'warehouse';
    expect(trees(tile)).toEqual([]);
    for (const building of tile.buildings) building.class = 'building';
    expect(trees(tile).length).toBeGreaterThan(0); // Small unclassified footprints remain usable.
    tile.buildings.push({ id: 100, class: 'warehouse', polygons: [{ outer: rect(0, 0, 1, 1) }] });
    expect(trees(tile)).toEqual([]);
    tile.buildings.pop();
    const opening = rect(0.1, 0.1, 0.8, 0.8);
    tile.landcover = [
      { class: 'parking', polygons: [{ outer: rect(0, 0, 1, 1), holes: [opening] }] },
    ];
    const result = trees(tile);
    expect(result.length).toBeGreaterThan(0);
    for (const tree of result)
      expect(pointInPolygon([tree.x / 200, tree.z / 200], { outer: opening })).toBe(true);
  });

  it("guesses no yard around a host's building, and plants nothing on ground a host cleared", () => {
    // Homes a map override placed: their owner laid the ground out, so no canopy is inferred.
    const hosted = neighborhood();
    for (const building of hosted.buildings) {
      building.id = `override:lot:home-${building.id}`;
      building.tags = { [MAP_OVERRIDE_TAG]: 'lot' };
    }
    expect(batch(hosted).scatter?.polygons.some((p) => p.label === 'home_canopy')).toBe(false);
    expect(trees(hosted)).toEqual([]);

    // Mapped homes beside a cleared strip: their canopy stops at its edge.
    const strip = rect(0.27, 0, 0.13, 1);
    const inStrip = (x: number): boolean => x > 0.27 * 200 && x < 0.4 * 200;
    const everything = (tile: TerrainSemanticTile) =>
      generateWorldgenBatch({ ...batch(tile), ground: FLAT_GROUND }).placements.flatMap((set) =>
        Array.from({ length: set.count }, (_, i) => set.data[i * 10] as number),
      );
    const tile = neighborhood();
    const before = everything(tile);
    expect(before.filter(inStrip).length).toBeGreaterThan(10);
    tile.landcover = [
      {
        id: 'override:lot:ground',
        class: MAP_OVERRIDE_COVER_CLASS,
        subclass: 'grass',
        density: 0,
        polygons: [{ outer: strip }],
      },
    ];
    const cleared = batch(tile).scatter?.polygons ?? [];
    expect(cleared.find((p) => p.label === 'cleared grass')?.density).toBe(0);
    const canopy = cleared.filter((p) => p.label === 'home_canopy');
    expect(canopy.length).toBeGreaterThan(0);
    for (const patch of canopy)
      for (const [x] of patch.ring)
        expect(x <= 0.27 * 200 + 1e-6 || x >= 0.4 * 200 - 1e-6).toBe(true);
    // Trees and ground cover alike: nothing lands on the strip, and the yards beside it remain.
    const after = everything(tile);
    expect(after.filter(inStrip)).toEqual([]);
    expect(after.length).toBeGreaterThan(40);
    expect(after.length).toBeLessThan(before.length);
  });

  it('rejects steep ground and obeys instance budgets', () => {
    const input = batch(neighborhood());
    const steep = generateWorldgenBatch({
      ...input,
      ground: { ...FLAT_GROUND, slopeAt: () => 0.9 },
    });
    expect(steep.placements).toEqual([]);
    const capped = generateWorldgenBatch({
      ...input,
      ground: FLAT_GROUND,
      budgets: { maxInstances: 5, maxGroundCoverInstances: 0 },
    });
    expect(capped.placements.reduce((n, set) => n + set.count, 0)).toBe(5);
  });

  it('gives a buffered home the same canopy in neighboring tiles with no duplicate trees', () => {
    const tile = createEmptyTerrainSemanticTile();
    // The id seeds the yard. A tree within a raster cell of a yard's edge may stand in one tile's
    // grid and not in another's (3 homes in 16 have one), so this home has none there.
    tile.buildings = [
      {
        id: 'boundary-house',
        class: 'house',
        polygons: [{ outer: rect(394 / 800, 194 / 800, 12 / 800, 10 / 800) }],
      },
    ];
    const geom = { ...geometry(), size: 800 };
    const keys = (rows: ReturnType<typeof trees>, offset = 0) =>
      rows.map((row) => `${row.model}:${(row.x + offset).toFixed(3)},${row.z.toFixed(3)}`);
    const whole = keys(trees(tile, geom)).sort();
    expect(whole.length).toBeGreaterThan(10);
    const split = [0, 400]
      .flatMap((offset) => {
        const part = structuredClone(tile);
        for (const feature of part.buildings)
          for (const polygon of feature.polygons)
            polygon.outer = polygon.outer.map(([x, z]) => [(x * 800 - offset) / 400, z * 2]);
        return keys(trees(part, { ...geom, size: 400, originX: geom.originX + offset }), offset);
      })
      .sort();
    expect(new Set(split).size).toBe(split.length);
    expect(split).toEqual(whole);
  });

  it('resolves fill for each house even when only one region intersects a boundary tile', () => {
    const tile = neighborhood(),
      geom = geometry();
    const local: RegionAtlasDoc = {
      ...atlas,
      default: { buildings: [], scatter: 'molen.worldgen.scatter.pnw', treeFillFactor: 0 },
      regions: [
        {
          id: 'local',
          priority: 1,
          bbox: [-122.04, 47.6, -122.029, 47.62],
          bindings: { buildings: [], treeFillFactor: 1 },
        },
      ],
    };
    const region = createRegionResolver(local, { metersPerUnit });
    const input = batch(tile, geom, local);
    expect(input.scatter?.polygons.some((p) => p.seed !== undefined)).toBe(true);
    expect(
      region.intersecting([geom.originX, geom.originZ, geom.originX + 200, geom.originZ + 200]),
    ).toHaveLength(1);
    expect(input.scatter?.polygons.filter((p) => p.seed !== undefined).length).toBe(3);
  });
});
