/**
 * The ground beside roads: mown grass verges, and the slopes of roads built up or cut in.
 *
 * A basemap says what a field or a wood is and where a road's middle runs, so the crop stood up to
 * the asphalt's edge and the forest floor lay against it. Almost no country road is like that. A
 * strip on each side belongs to the road: it drains it, it is kept open so drivers can see, and it
 * is mown. Measured on aerial photos (December 2026: the median distance from the asphalt's edge to
 * where the field or the trees begin, 8 to 98 stretches of road for each number):
 *
 * | | farm lane | tertiary | secondary | primary | trunk | motorway |
 * |---|---|---|---|---|---|---|
 * | France, Switzerland | 3.8, 4.5 m | 3.2, 2.5 m | 3.5 m | 4 m | 6 to 11 m | |
 * | Spain | | 4.5 m | 4.8 m | 6.8 m | | |
 * | Netherlands | 6 to 9 m | 9.8 m | 8 to 10 m | | | 9 m |
 * | Australia | 5 m | 9.5 m | | 7 m | | |
 *
 * North America's and Australia's roads were laid out in reserves of 20 m (66 ft) and more, which
 * the same strip fills: hence two tables, `TERRAIN_ROADSIDES` and `TERRAIN_ROADSIDES_WIDE`.
 *
 * The strip is written as land cover, a feature of class `verge` over the country it crosses, so
 * everything that reads the tile's land agrees on it: the ground is painted as the region's grass
 * (its palette's `verge`, else its `grass`: green in Normandy, straw in Castile in August), short
 * grass grows on it, trees, shrubs and crops keep off it, and a wheel on it is on grass.
 *
 * Where a road gets one (`COUNTRY`): over fields, woods, rough country and unmapped ground, out to
 * the mapped field's edge where that lies a little farther off (side-strips.ts). Never over mapped
 * town ground, a lawn or a park (kept already), rock, sand or water, nor where the street has
 * sidewalks (street-frontage.ts, which the painter draws them by). A motorway's runs through towns
 * too where the ground is open, and fills its median.
 *
 * Where the ground beside the road was graded to it (road-earthworks.ts), the strip runs on down the
 * bank or up the cutting, to `BANK_REACH` farther, until the slope eases to that of the country:
 * nobody plows a road's embankment.
 *
 * Pure (no three.js): exported from `@bendyline/molen-terrain/kernel`.
 *
 * Related: side-strips.ts (the strips' geometry), riversides.ts (the same beside water),
 * landcover-appearance.ts (orders and names the class), surface-client.ts (the road, its
 * shoulder and sidewalks), street-fit.ts (road widths), package-semantic-client.ts (applies this to
 * the finest land-classification tiles), docs-src/guide/surface-rendering.md ("Roadsides").
 */
import { TERRAIN_VERGE_CLASS } from './landcover-appearance';
import { sampleTerrainLinePoint, type TerrainLinePath, terrainLinePath } from './line-path';
import {
  deriveTerrainSemanticTileContentHash,
  deriveTerrainSemanticTilePacket,
} from './semantic-packet';
import type {
  TerrainSemanticPolygon,
  TerrainSemanticTile,
  TerrainTransportationFeature,
} from './semantic-types';
import { countryGround, sideReach, sideStrips, stripsKey } from './side-strips';
import { createStreetFrontage, frontageStretches, frontageThreshold } from './street-frontage';
import { isAeroway, isTracklessRail, transportKind, transportWidth } from './transport-features';

/** World units (m) from a road's asphalt to the field or the trees, by class (`subclass ?? class`). */
export interface TerrainRoadsideWidths {
  /** Names the table in a tile's content hash: change it with the numbers. */
  readonly id: string;
  readonly verges: Readonly<Record<string, number>>;
}

/** Roadsides most of the world has in common: the default. */
export const TERRAIN_ROADSIDES: TerrainRoadsideWidths = {
  id: 'common@1',
  verges: {
    motorway: 8,
    trunk: 6,
    primary: 4.5,
    secondary: 4,
    tertiary: 3.2,
    unclassified: 3,
    residential: 2.5,
    living_street: 2,
    rail: 4,
  },
};

/** Roads in wide reserves: North America, Australia, New Zealand, southern Africa, the Netherlands. */
export const TERRAIN_ROADSIDES_WIDE: TerrainRoadsideWidths = {
  id: 'wide@1',
  verges: {
    motorway: 11,
    trunk: 9,
    primary: 7.5,
    secondary: 7,
    tertiary: 6.5,
    unclassified: 5.5,
    residential: 4.5,
    living_street: 2,
    rail: 5,
  },
};

/** A tile's place and ground, for `withTerrainRoadsides`. */
export interface TerrainRoadsideFrame {
  /** The tile's edge, world units. */
  tileSize: number;
  /** The graded ground's height at a tile-local point, for the banks of roads built up or cut in. */
  heightAt?: (x: number, z: number) => number;
}

/** Ground a road's verge is cut out of, by the appearance it is painted with. */
const COUNTRY: ReadonlySet<string> = new Set([
  'open_ground',
  'farmland',
  'crop',
  'orchard',
  'vineyard',
  'forest',
  'wood',
  'trees',
  'scrub',
  'shrubland',
  'heath',
  'grassland',
  'meadow',
  'fell',
  'greenfield',
  'wetland',
]);

/** A bank: the strip follows a grade this steep, and this much steeper than the ground beyond. */
const BANK_GRADE = 0.16;
const BANK_REACH = 9;
/** World units between the points a bank is read at; finer than a detailed tile's ground samples. */
const BANK_STEP = 3;

function category(feature: TerrainTransportationFeature): string {
  const kind = transportKind(feature);
  if (kind === 'rail' || kind === 'motorway') return kind;
  return (feature.subclass ?? feature.class).replace(/_link$/, '');
}

/** The width of a feature's verge, or 0 for a way that has none. */
function vergeWidth(feature: TerrainTransportationFeature, widths: TerrainRoadsideWidths): number {
  if (feature.tunnel === true || feature.bridge === true || isAeroway(feature)) return 0;
  const kind = transportKind(feature);
  if (kind === 'path' || kind === 'service') return 0;
  if (kind === 'rail' && (isTracklessRail(feature) || /tram|subway/.test(feature.subclass ?? '')))
    return 0;
  const name = category(feature);
  return Object.hasOwn(widths.verges, name) ? (widths.verges[name] as number) : 0;
}

/**
 * How much farther than `from` the strip at a station runs, by the graded ground: to the foot (or
 * the top) of a bank that is steeper than the country beyond it.
 */
function bankReach(
  path: TerrainLinePath,
  distance: number,
  side: number,
  from: number,
  heightAt: (x: number, z: number) => number,
): number {
  const height = (offset: number): number => {
    const [x, z] = sampleTerrainLinePoint(path, distance, side * offset);
    return heightAt(x, z);
  };
  const end = from + BANK_REACH;
  const beyond = Math.abs(height(end + 2 * BANK_STEP) - height(end)) / (2 * BANK_STEP);
  const limit = Math.max(BANK_GRADE, beyond * 2);
  let reach = 0;
  let last = height(from);
  for (let offset = BANK_STEP; offset <= BANK_REACH; offset += BANK_STEP) {
    const next = height(from + offset);
    if (Math.abs(next - last) / BANK_STEP < limit) break;
    reach = offset;
    last = next;
  }
  return reach;
}

/** The strips along every road of `tile`, normalized to it. */
export function terrainRoadsidePolygons(
  tile: TerrainSemanticTile,
  { tileSize, heightAt }: TerrainRoadsideFrame,
  widths: TerrainRoadsideWidths = TERRAIN_ROADSIDES,
): TerrainSemanticPolygon[] {
  const roads = tile.transportation.filter((feature) => vergeWidth(feature, widths) > 0);
  if (roads.length === 0) return [];
  const ground = countryGround(tile, tileSize, COUNTRY);
  const country = ground(false);
  const corridor = ground(true);
  const frontage = createStreetFrontage(tile, tileSize);
  return roads.flatMap((feature) => {
    const name = category(feature);
    const verge = vergeWidth(feature, widths);
    const edge = transportWidth(feature) / 2;
    const at = name === 'motorway' ? corridor : country;
    const street = transportKind(feature) === 'street';
    return feature.lines.flatMap((line) => {
      const path = terrainLinePath(line, tileSize);
      // Asked once the ground is open somewhere along it: in a town that is most of the work.
      let walks: ReturnType<typeof frontageStretches> | undefined;
      const sidewalk = (distance: number): boolean => {
        if (!street) return false;
        walks ??= frontageStretches(path, frontage, frontageThreshold(name));
        return walks.at(distance);
      };
      return sideStrips(path, tileSize, {
        edge,
        reach: (distance, side) => {
          const reach = sideReach(at, path, distance, side, edge, verge);
          if (reach === 0 || sidewalk(distance)) return 0;
          return reach < verge || heightAt === undefined
            ? reach
            : Math.max(reach, verge + bankReach(path, distance, side, edge + 1, heightAt));
        },
      });
    });
  });
}

/**
 * The tile with the strips beside its country roads as land cover of their own (see the module
 * comment), above everything else its land holds. Returns the tile itself when no road has one. The
 * result keeps the tile's packet and content hash, with the edit, so it still crosses to workers
 * and keys caches without being cloned whole.
 */
export function withTerrainRoadsides(
  tile: TerrainSemanticTile,
  frame: TerrainRoadsideFrame,
  widths: TerrainRoadsideWidths = TERRAIN_ROADSIDES,
): TerrainSemanticTile {
  const polygons = terrainRoadsidePolygons(tile, frame, widths);
  if (polygons.length === 0) return tile;
  const derived: TerrainSemanticTile = {
    ...tile,
    landcover: [...tile.landcover, { class: TERRAIN_VERGE_CLASS, edge: 'crisp', polygons }],
  };
  deriveTerrainSemanticTileContentHash(
    tile,
    derived,
    `roadsides@1:${widths.id}:${frame.tileSize}:${stripsKey(polygons)}`,
  );
  deriveTerrainSemanticTilePacket(tile, derived);
  return derived;
}
