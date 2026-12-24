/**
 * Which buildings of a tile stand in a dense town centre (`BuildingRequest.setting`).
 *
 * No map says how old a street is, and a style mix has to know: an old centre is where a town's
 * masonry blocks are. What the map does show is how much of the ground is built on. Measured on
 * 43 towns in December 2026 (each footprint's surroundings, itself left out), half of all
 * buildings in the centres of Milan, Paris, Vienna, Oslo, Prague, Lisbon and London have over
 * 55-60 % of the ground round them built on, and nine in ten over 40 %; in the suburbs of the same
 * cities the middle one has about 20 %, and one in ten over 30 %. So a building is of the core for
 * certain from `CORE_FROM.full`, never below `CORE_FROM.none`, and by its own draw between them:
 * a centre thins out over its edge instead of stopping at a line.
 *
 * A bank on a square, a quay or a park has half its surroundings empty and is of the centre all
 * the same, so the densest block beside a building counts too, at `BESIDE` of its worth. On the
 * same towns that took the centres of Dublin and Edinburgh from about 78 % core to 95 %, and most
 * suburbs from about 4 % to 7 %.
 *
 * Gotchas:
 * - A building's own footprint does not count. A shopping centre in a field covers its cell.
 * - Density alone does not make an old centre: Tokyo's suburbs of small houses are as built-up as
 *   Milan. The rules that read `core` tell those apart by party walls, storeys and size
 *   (content/ecology/source/architecture-rules.mjs).
 * - Cells are the same size on the ground at every level, so a tile's children agree with it, but
 *   for a tile whose coverage was counted before its buildings were thinned out.
 */
import {
  sampleTerrainBuildingCoverage,
  type TerrainSemanticTile,
  terrainBuildingCoverage,
} from '@bendyline/molen-terrain/kernel';
import { hashString, unit01 } from '@bendyline/molen-worldgen/kernel';
import type { TileGeometry } from './semantic-adapter';

/** The setting of a dense town centre, as style rules name it. */
export const CORE_SETTING = 'core';

/**
 * The setting of the middle of a listed city (`RegionalEnvironment.downtownAt`). There the map is
 * not asked how built-up the ground is: Old Delhi, Dakar and Bamako have too few of their buildings
 * mapped to read as centres. And a plot that stands clear of its neighbours by a hand's width is
 * still a shop in a row, where on other dense ground it is a house (Tokyo's suburbs).
 */
export const DOWNTOWN_SETTING = 'downtown';

/** Built-up share of the ground round a building: none below, all from. */
export const CORE_FROM: Readonly<{ none: number; full: number }> = { none: 0.28, full: 0.42 };

/** Edge of a coverage cell on the ground, meters; coverage is blurred over 3 x 3 of them. */
const CELL_METERS = 50;
/** What the built-up share one cell away counts for, against that round the building itself. */
const BESIDE = 0.8;

/** A building's setting by its middle, in tile coordinates, its footprint (m²) and identity. */
export type TownSettingAt = (
  u: number,
  v: number,
  areaM2: number,
  identity: string,
) => string | undefined;

/** The settings of a tile's buildings. Coverage is counted where the first one asks. */
export function townSettings(
  tile: Pick<TerrainSemanticTile, 'buildings' | 'buildingCoverage'>,
  geom: Pick<TileGeometry, 'size'>,
): TownSettingAt {
  let coverage: ReturnType<typeof terrainBuildingCoverage> | undefined;
  return (u, v, areaM2, identity) => {
    coverage ??= terrainBuildingCoverage(
      tile,
      tile.buildingCoverage?.size ?? Math.max(4, Math.min(96, Math.round(geom.size / CELL_METERS))),
    );
    const cell = geom.size / coverage.size;
    const own = Math.min(1, areaM2 / (9 * cell * cell));
    let share = sampleTerrainBuildingCoverage(coverage, u, v) - own;
    for (let i = -1; i <= 1 && share < CORE_FROM.full; i++)
      for (let j = -1; j <= 1; j++) {
        const x = Math.max(0, Math.min(1, u + i / coverage.size)),
          z = Math.max(0, Math.min(1, v + j / coverage.size));
        share = Math.max(share, BESIDE * (sampleTerrainBuildingCoverage(coverage, x, z) - own));
      }
    const t = (share - CORE_FROM.none) / (CORE_FROM.full - CORE_FROM.none);
    if (t <= 0) return undefined;
    if (t < 1 && unit01(hashString(identity), 611) >= t * t * (3 - 2 * t)) return undefined;
    return CORE_SETTING;
  };
}
