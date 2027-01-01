/**
 * Mapped building heights nothing built could have.
 *
 * A basemap passes on whatever height a building is mapped with, and a slip in OpenStreetMap then
 * stands in the scene. A house near Pecatu, Bali (OSM way 1268101274, about 10 m across) was
 * mapped with `building:levels=211` in April 2024; the Protomaps basemap reads that as 635 m, and
 * molen drew a 635 m shaft over the Bukit peninsula, taller than anything in Indonesia. The map
 * was corrected two years later, but basemaps are rebuilt far less often than the map is fixed,
 * so such slips outlive their corrections.
 *
 * A measurement is set aside here when nothing built could have it:
 * - a height over `TERRAIN_BUILDING_MAX_HEIGHT`, or a base raised past it;
 * - more storeys than `TERRAIN_BUILDING_MAX_LEVELS`;
 * - for a whole building standing on the ground, a height over 50 m and more than
 *   `TERRAIN_BUILDING_MAX_SLENDERNESS` times the footprint's longest extent.
 * The building keeps its footprint and is drawn like any building whose map gives no height: as
 * tall as its style and district guess.
 *
 * A building part (`class: 'building_part'`) is never measured against its footprint, nor is
 * anything raised off the ground or standing within another building's outline. Parts are
 * slender by design and belong to a tower mapped in full: in Chicago's Loop the John Hancock
 * Center's antennas are parts 457 m tall on 4.5 m and the Trump tower's spire 423 m on 1.8 m,
 * and in Singapore's CBD rows of facade fins stand 65 m on 2 m. The Protomaps basemap drops
 * `min_height`, so every piece arrives standing on the ground, and a piece mapped as a building
 * looks like a whole one: the Milad Tower's mast (OSM way 531217153, 355 to 395 m) arrives as a
 * building 395 m tall on 3.6 m, inside the tower's outline. Only the absolute limits apply to
 * these.
 *
 * Only a footprint wholly inside its tile is measured against its extent. A piece cut by the
 * tile's edge is not the whole plan, and a real tower straddling a tile corner would otherwise
 * be cut short in one tile and drawn whole in the next. A whole footprint measures the same in
 * every tile that holds it, so every tile sets the same heights aside.
 */
import { pointInRing, polygonBounds } from './polygon';
import {
  deriveTerrainSemanticTileContentHash,
  deriveTerrainSemanticTilePacket,
} from './semantic-packet';
import type { TerrainBuildingFeature, TerrainSemanticTile } from './semantic-types';

/**
 * The tallest height a map may give a building, world units (read as meters): no building or
 * tower stands taller than the Burj Khalifa's 828 m. A height past it is a unit slip or a typo.
 */
export const TERRAIN_BUILDING_MAX_HEIGHT = 1000;
/** The most storeys a map may give a building: the Burj Khalifa has 163. */
export const TERRAIN_BUILDING_MAX_LEVELS = 200;
/**
 * Tag on a building whose `levels` a decoder read back out of its height rather than off the
 * map, valued with the source's name (`'protomaps'`: see `createProtomapsTerrainMvtDecoder`).
 * Its height is as the source wrote it, a storey count times a nominal storey plus a roof, so a
 * rule tuned on that height (a shaft's tiers of openings) still reads the count as unmapped.
 */
export const TERRAIN_LEVELS_FROM_HEIGHT_TAG = 'molen:levels-from-height';
/**
 * The most a whole building's height may be over its footprint's longest extent. Measured over
 * Protomaps zoom-15 tiles round fifteen city centres (Manhattan, Dubai, Hong Kong, Shanghai,
 * Chicago, Siena, Istanbul and others: 330,346 buildings, 14,373 of them over 50 m), the real
 * ones stay far under it: none of the slenderest passed 16, a 153 m tower in Chicago's Loop.
 * Over it were the Pecatu house (44: 635 m on 14 world units) and two facade strips of a Kuala
 * Lumpur tower, filed as whole 25-storey buildings 2.4 m wide until the map refiled them as
 * parts in 2026. A slip of a few storeys passes; what is caught is a tower no footprint of that
 * size carries: on a 10 m house, anything past 300 m.
 *
 * The survey measured footprints in Web Mercator units, of which a meter is 1/cos(latitude): in
 * meters, as a tile drawn in a metric frame (`TerrainPackageFrame`) has them, the Chicago tower
 * comes to 22. On a package drawn without a frame the test leans lenient away from the equator.
 */
export const TERRAIN_BUILDING_MAX_SLENDERNESS = 30;
/**
 * Below this height a footprint is never measured against its extent, meters: a slip that
 * leaves a building lower than a twelve-storey block is not one anyone sees, and a thin steel
 * stack or a mast's cabin mapped on a meter or two is real.
 */
const SLENDER_FROM = 50;
/** Meters to a storey, to read a level count as a height (Protomaps reads levels at 3 m). */
const STOREY = 3;
/** Tile-fraction slack for a footprint that touches its tile's edge. */
const EDGE = 1e-9;

/** A building measurement that can be set aside. */
export type TerrainBuildingMeasure = 'height' | 'levels' | 'minHeight';

/** A footprint lying wholly inside its tile: its longest extent (world units) and its middle. */
interface WholeFootprint {
  extent: number;
  middle: [number, number];
}

/** The footprint of `feature` when it lies wholly inside its tile; undefined for one cut by, or
 * reaching past, the tile's edge. */
function wholeFootprint(
  feature: TerrainBuildingFeature,
  tileSize: number,
): WholeFootprint | undefined {
  let minU = Number.POSITIVE_INFINITY,
    minV = Number.POSITIVE_INFINITY,
    maxU = Number.NEGATIVE_INFINITY,
    maxV = Number.NEGATIVE_INFINITY;
  for (const polygon of feature.polygons) {
    const [u0, v0, u1, v1] = polygonBounds(polygon);
    minU = Math.min(minU, u0);
    minV = Math.min(minV, v0);
    maxU = Math.max(maxU, u1);
    maxV = Math.max(maxV, v1);
  }
  if (!(minU >= -EDGE && minV >= -EDGE && maxU <= 1 + EDGE && maxV <= 1 + EDGE)) return undefined;
  return {
    extent: Math.max(maxU - minU, maxV - minV) * tileSize,
    middle: [(minU + maxU) / 2, (minV + maxV) / 2],
  };
}

/** Whether `point` (tile units) lies within the outline of a building other than `feature`. */
function withinAnother(
  feature: TerrainBuildingFeature,
  point: [number, number],
  buildings: readonly TerrainBuildingFeature[],
): boolean {
  for (const other of buildings) {
    if (other === feature) continue;
    for (const polygon of other.polygons) {
      const [u0, v0, u1, v1] = polygonBounds(polygon);
      if (point[0] < u0 || point[0] > u1 || point[1] < v0 || point[1] > v1) continue;
      // The outline, holes and all: a tower's shaft can be mapped as a ring round its mast.
      if (pointInRing(point, polygon.outer)) return true;
    }
  }
  return false;
}

/**
 * The measurements of `feature` nothing built could have (see above), empty when all hold.
 * `tileSize` is its tile's edge in world units; `buildings` are the tile's buildings, for
 * whether `feature` stands within another's outline (without them it is taken to stand alone).
 */
export function implausibleTerrainBuildingMeasures(
  feature: TerrainBuildingFeature,
  tileSize: number,
  buildings: readonly TerrainBuildingFeature[] = [],
): TerrainBuildingMeasure[] {
  const { height, levels, minHeight } = feature;
  if (height === undefined && levels === undefined && minHeight === undefined) return [];
  const out: TerrainBuildingMeasure[] = [];
  if (minHeight !== undefined && minHeight > TERRAIN_BUILDING_MAX_HEIGHT) out.push('minHeight');
  // A part or a raised piece is a tower's, however slender (see above).
  const measured =
    feature.class !== 'building_part' && (out.includes('minHeight') || !((minHeight ?? 0) > 0));
  // Undefined: not measured (cut by the tile's edge, or a piece of another building).
  let extent: number | undefined | null = null;
  const slender = (span: number): boolean => {
    if (!measured || !(span > SLENDER_FROM)) return false;
    if (extent === null) {
      const whole = wholeFootprint(feature, tileSize);
      extent =
        whole === undefined ||
        (span > TERRAIN_BUILDING_MAX_SLENDERNESS * whole.extent &&
          withinAnother(feature, whole.middle, buildings))
          ? undefined
          : whole.extent;
    }
    return extent !== undefined && span > TERRAIN_BUILDING_MAX_SLENDERNESS * extent;
  };
  if (height !== undefined && (height > TERRAIN_BUILDING_MAX_HEIGHT || slender(height)))
    out.push('height');
  if (levels !== undefined && (levels > TERRAIN_BUILDING_MAX_LEVELS || slender(levels * STOREY)))
    out.push('levels');
  return out;
}

/**
 * Buildings worked out for a tile's building list at a tile size (undefined: none changed). The
 * land-cover layer and the human-features layer each load a tile made of the same list.
 */
const settled = new WeakMap<
  readonly TerrainBuildingFeature[],
  { tileSize: number; buildings: TerrainBuildingFeature[] | undefined }
>();

function plausibleBuildings(
  buildings: readonly TerrainBuildingFeature[],
  tileSize: number,
): TerrainBuildingFeature[] | undefined {
  const known = settled.get(buildings);
  if (known?.tileSize === tileSize) return known.buildings;
  let result: TerrainBuildingFeature[] | undefined;
  for (const [index, feature] of buildings.entries()) {
    const aside = implausibleTerrainBuildingMeasures(feature, tileSize, buildings);
    if (aside.length === 0) continue;
    result ??= buildings.slice();
    const kept: TerrainBuildingFeature = { ...feature };
    for (const measure of aside) delete kept[measure];
    result[index] = kept;
  }
  settled.set(buildings, { tileSize, buildings: result });
  return result;
}

/**
 * The tile with the building measurements nothing built could have set aside (see above), so
 * those buildings are drawn as tall as an unmeasured one. Returns the tile itself when none
 * are. The result keeps the tile's packet and content hash, with the edit, so it still crosses
 * to workers and keys caches without being cloned whole. `tileSize` is the tile's edge in world
 * units.
 */
export function withPlausibleTerrainBuildingHeights(
  tile: TerrainSemanticTile,
  tileSize: number,
): TerrainSemanticTile {
  if (tile.buildings.length === 0) return tile;
  const buildings = plausibleBuildings(tile.buildings, tileSize);
  if (buildings === undefined) return tile;
  const derived: TerrainSemanticTile = { ...tile, buildings };
  deriveTerrainSemanticTileContentHash(tile, derived, `building-heights@1:${tileSize}`);
  deriveTerrainSemanticTilePacket(tile, derived);
  return derived;
}
