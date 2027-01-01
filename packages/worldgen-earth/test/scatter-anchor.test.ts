import {
  createEmptyTerrainSemanticTile,
  webMercatorScaleAtLatitude,
  wgs84ToWebMercator,
} from '@bendyline/molen-terrain/kernel';
import { PLACEMENT_STRIDE } from '@bendyline/molen-worldgen/kernel';
import { describe, expect, it } from 'vitest';
import { createRegionResolver } from '../src/kernel/region';
import type { TileGeometry } from '../src/kernel/semantic-adapter';
import { generateWorldgenTile } from '../src/kernel/tile-generate';
import { loadDefaultAtlas, loadDefaultPack } from './helpers/pack';

const atlas = await loadDefaultAtlas();
const pack = await loadDefaultPack();
const WORLD = 40_075_016.685578488;

/** The slippy tile over a place, in the world of a view opened at `mount`. */
function tileOver(lon: number, lat: number, level: number, mount: number): TileGeometry {
  const metersPerUnit = webMercatorScaleAtLatitude(mount);
  const edge = WORLD / 2 ** level;
  const [px, pz] = wgs84ToWebMercator(lon, lat);
  const x = Math.floor((px + WORLD / 2) / edge),
    z = Math.floor((pz + WORLD / 2) / edge);
  return {
    level,
    x,
    z,
    originX: (x * edge - WORLD / 2) * metersPerUnit,
    originZ: (z * edge - WORLD / 2) * metersPerUnit,
    size: edge * metersPerUnit,
    metersPerUnit,
    levelBelowMax: 15 - level,
  };
}

/** What a park grows, as `model @ projected meters`, wherever the view that shows it opened. */
function parkPlants(lon: number, lat: number, level: number, mount: number): string[] {
  const tile = createEmptyTerrainSemanticTile();
  const outer: [number, number][] = [
    [0, 0],
    [1, 0],
    [1, 1],
    [0, 1],
  ];
  tile.landcover.push({ id: 1, class: 'park', polygons: [{ outer }] });
  const geom = tileOver(lon, lat, level, mount);
  const output = generateWorldgenTile({
    tile,
    geom,
    ground: { sampleHeight: () => 12, slopeAt: () => 0, normalAt: () => [0, 1, 0] },
    pack,
    atlas,
    regions: createRegionResolver(atlas, { metersPerUnit: geom.metersPerUnit }),
    features: { buildings: false },
  });
  return output.placements.flatMap((set) =>
    Array.from({ length: set.count }, (_, i) => {
      const at = i * PLACEMENT_STRIDE;
      const east = (geom.originX + (set.data[at] as number)) / geom.metersPerUnit,
        south = (geom.originZ + (set.data[at + 2] as number)) / geom.metersPerUnit;
      return `${set.modelRef} @ ${Math.round(east)},${Math.round(south)}`;
    }),
  );
}

describe('plants and the view they are seen from', () => {
  // The Alamo's garden had live oaks in a view opened west of it and shrubs in one opened east:
  // cells were a rule's meters in the scale of the latitude the view was opened at, counted from
  // the equator, so a view opened a hundred meters north spaced them ten meters away.
  it.each([
    [29.4259, -98.4861, 29.4268],
    [51.5007, -0.1246, 51.6],
    [-33.8568, 151.2153, -33.2],
  ])('grow the same at %f, %f for a view opened at latitude %f', (lat, lon, mount) => {
    for (const level of [15, 14]) {
      const own = parkPlants(lon, lat, level, lat);
      const other = new Set(parkPlants(lon, lat, level, mount));
      expect(own.length).toBeGreaterThan(40);
      // Not every one: a plant may round to the next meter, or stand on a tile's edge or a slope's.
      const kept = own.filter((plant) => other.has(plant)).length;
      expect(kept / own.length).toBeGreaterThan(0.95);
    }
  });
});
