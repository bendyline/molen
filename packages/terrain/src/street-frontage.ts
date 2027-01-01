/**
 * Built-up frontage: which stretches of a street have houses or shops along them.
 *
 * The surface draws sidewalks only where a street is built up (a sidewalk on every street gave
 * country lanes curbs and concrete through open fields), and street trees are planted along the
 * same stretches. Both read this module, so a tree never stands where the street has no sidewalk
 * and the two never disagree about where town ends.
 *
 * The evidence is the tile's own: building centroids counted in 20 m cells (a point is built up
 * when the cells within about 70 m hold enough of them) and mapped commercial or retail land. A
 * tile without footprints reads mapped residential land as built up; one without land data either
 * cannot tell, and calls everything built up.
 *
 * Many cities map their sidewalks as ways of their own. Where one runs beside a street it is that
 * side's sidewalk, and the one the surface would infer at the curb a second copy of it:
 * `terrainWalkReach` says how far from the curb a mapped way still counts.
 *
 * Pure (no three.js): exported from `@bendyline/molen-terrain/kernel` for worldgen adapters.
 *
 * Related: surface-client.ts (sidewalks, markings), street-trees.ts (street tree sites).
 */

import { sampleTerrainLinePoint, type TerrainLinePath } from './line-path';
import { pointInPolygon, polygonBounds, type TerrainSemanticBounds } from './polygon';
import type { TerrainSemanticPolygon, TerrainSemanticTile } from './semantic-types';

/** Meters per cell of the building-centroid grid, and its reach in cells (about 70 m). */
const BUILT_CELL = 20;
const BUILT_REACH = 3;

/** Built-up frontage of one semantic tile, in tile-local world units. */
export interface TerrainStreetFrontage {
  /** Whether a tile-local point is built up: `threshold` buildings within reach, or shop land. */
  builtUp(x: number, z: number, threshold: number): boolean;
}

/**
 * Buildings near a point that make an arterial (trunk to tertiary) built up, and a local street.
 * Arterials keep sidewalks through thinner frontage than local streets do.
 */
export function frontageThreshold(category: string): number {
  return /^(trunk|primary|secondary|tertiary)/.test(category) ? 5 : 8;
}

/**
 * The widest planting strip, meters, between a street's curb and a way mapped as its sidewalk.
 * Measured along the built-up streets of Sydney, Seattle, Sammamish, Rome, Kyoto and Amsterdam as
 * they are drawn, the nearest sidewalk stands 0-6 m behind the curb, and past a low at 7 m come
 * the sidewalks of other streets and of a divided road's far side.
 */
const SIDEWALK_STRIP = 7;
/** Meters past an inferred sidewalk's place at the curb within which any footway stands for it. */
const FOOTWAY_MARGIN = 1.48;

/**
 * Meters from a street's curb to the near edge of a mapped way running beside it, within which
 * that way is the street's sidewalk on that side, and none is inferred at the curb. A way mapped
 * as a sidewalk (`subclass`) counts across a planting strip; a plain footway, a cycle track or a
 * park's path only about where the inferred sidewalk, `sidewalkWidth` wide, would lie.
 */
export function terrainWalkReach(subclass: string | undefined, sidewalkWidth: number): number {
  const beside = sidewalkWidth + FOOTWAY_MARGIN;
  return subclass === 'sidewalk' ? Math.max(SIDEWALK_STRIP, beside) : beside;
}

/** The frontage evidence of a semantic tile `tileSize` world units across. */
export function createStreetFrontage(
  tile: TerrainSemanticTile,
  tileSize: number,
): TerrainStreetFrontage {
  const builtCells = new Map<string, number>();
  for (const building of tile.buildings)
    for (const polygon of building.polygons) {
      const bounds = polygonBounds(polygon);
      const x = ((bounds[0] + bounds[2]) / 2) * tileSize;
      const z = ((bounds[1] + bounds[3]) / 2) * tileSize;
      const key = `${Math.floor(x / BUILT_CELL)}/${Math.floor(z / BUILT_CELL)}`;
      builtCells.set(key, (builtCells.get(key) ?? 0) + 1);
    }
  const footprints = tile.buildings.length > 0;
  const unknownLand = !footprints && tile.landcover.length === 0;
  const shops: { polygon: TerrainSemanticPolygon; bounds: TerrainSemanticBounds }[] = tile.landcover
    .filter((feature) =>
      (footprints ? /^(commercial|retail)$/ : /^(commercial|retail|residential)$/).test(
        feature.subclass ?? feature.class,
      ),
    )
    .flatMap((feature) => feature.polygons)
    .map((polygon) => ({ polygon, bounds: polygonBounds(polygon) }));
  return {
    builtUp(x, z, threshold) {
      if (unknownLand) return true;
      const cx = Math.floor(x / BUILT_CELL),
        cz = Math.floor(z / BUILT_CELL);
      let count = 0;
      for (let i = -BUILT_REACH; i <= BUILT_REACH; i++)
        for (let j = -BUILT_REACH; j <= BUILT_REACH; j++)
          count += builtCells.get(`${cx + i}/${cz + j}`) ?? 0;
      if (count >= threshold) return true;
      const u = x / tileSize,
        v = z / tileSize;
      return shops.some(
        ({ polygon, bounds }) =>
          u >= bounds[0] &&
          u <= bounds[2] &&
          v >= bounds[1] &&
          v <= bounds[3] &&
          pointInPolygon([u, v], polygon),
      );
    },
  };
}

/**
 * Settle a row of 0/1 stations into runs, in place: grow every run by `grow` stations each way,
 * fill gaps of up to `gap` stations, then clear runs shorter than `minimum` stations unless they
 * reach an end of the row (where the line leaves the tile and may carry on).
 */
export function settleRuns(flags: Uint8Array, grow: number, gap: number, minimum: number): void {
  const source = flags.slice();
  for (let i = 0; i < flags.length; i++) {
    let on = 0;
    for (let k = Math.max(0, i - grow); k <= Math.min(flags.length - 1, i + grow) && !on; k++)
      on = source[k] ?? 0;
    flags[i] = on;
  }
  forEachRun(flags, 0, (start, end) => {
    if (start > 0 && end < flags.length && end - start <= gap) flags.fill(1, start, end);
  });
  forEachRun(flags, 1, (start, end) => {
    if (start > 0 && end < flags.length && end - start < minimum) flags.fill(0, start, end);
  });
}

/** World units between the points a street's frontage is asked at. */
const FRONTAGE_STATION = 10;

/**
 * Where along a street it is built up (`builtUp`, by `threshold`), settled into stretches: a
 * sidewalk runs on past the last house to the corner instead of stopping lot by lot. Answers for a
 * distance along `path`. The painter's sidewalks and curbs, and the verges that take their place
 * out of town (roadsides.ts), both stand where this says.
 */
export function frontageStretches(
  path: TerrainLinePath,
  frontage: TerrainStreetFrontage,
  threshold: number,
): { at(distance: number): boolean; any: boolean } {
  const stations = new Uint8Array(Math.ceil(path.length / FRONTAGE_STATION) + 1);
  for (let i = 0; i < stations.length; i++) {
    const [x, z] = sampleTerrainLinePoint(path, Math.min(path.length, i * FRONTAGE_STATION));
    stations[i] = frontage.builtUp(x, z, threshold) ? 1 : 0;
  }
  settleRuns(stations, 4, 12, 8);
  return {
    at: (distance) => stations[Math.round(Math.max(0, distance) / FRONTAGE_STATION)] === 1,
    any: stations.includes(1),
  };
}

/** Visit each maximal run `[start, end)` of `value` in `flags`. */
export function forEachRun(
  flags: Uint8Array,
  value: number,
  visit: (start: number, end: number) => void,
): void {
  for (let i = 0; i < flags.length; ) {
    if (flags[i] !== value) {
      i++;
      continue;
    }
    let j = i;
    while (j < flags.length && flags[j] === value) j++;
    visit(i, j);
    i = j;
  }
}
