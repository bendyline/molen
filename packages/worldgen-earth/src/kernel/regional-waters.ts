/**
 * The colors of water at a point: the habitat's, or those of a named water beside it.
 *
 * A habitat's rivers are not one color. Across the temperate forests of North America the median
 * river reads dark olive and the Mississippi below the Missouri reads brown, so a catalog may name
 * waters (`RegionalCatalogDoc.waters`): a coarse path along each, how far to either side of it the
 * water is that one's, and the colors that differ from the habitat's. The nearest path within its
 * own reach answers.
 *
 * Gotchas:
 * - Distance is measured in projected metres corrected for latitude, against the path's straight
 *   legs. A path is a corridor that a camera is inside, not the river's outline: reaches are tens
 *   of kilometres, so ponds keep the habitat's color (`surface.pond`) inside one.
 */
import { dmath } from '@bendyline/molen-kernel/determinism';
import { projectWgs84 } from './projection';
import type { RegionalWater } from './regional-content';

/** Water's colors at a point: a named water's `water` and `river`, else the habitat's, and `pond`. */
export type RegionalWaterColors = Pick<RegionalWater, 'water' | 'river'> & {
  pond?: string;
  /** Which of them a named water gave: those were measured of this very water, in every season. */
  named?: ReadonlyArray<'water' | 'river'>;
};

interface Course {
  colors: RegionalWaterColors;
  /** World x, z of each point of the path. */
  points: Array<readonly [number, number]>;
  /** The reach in world units at each point of the path: Mercator stretches with latitude. */
  reach: number[];
}

const NONE: RegionalWaterColors = {};

/** Look up named waters by world x, z. With none, every point answers with no colors. */
export function createRegionalWaters(
  waters: readonly RegionalWater[],
  metersPerUnit: number,
): (x: number, z: number) => RegionalWaterColors {
  const courses: Course[] = waters.map(({ path, reach, water, river }) => ({
    colors: {
      ...(water !== undefined ? { water } : {}),
      ...(river !== undefined ? { river } : {}),
      named: [
        ...(water !== undefined ? (['water'] as const) : []),
        ...(river !== undefined ? (['river'] as const) : []),
      ],
    },
    points: path.map(([longitude, latitude]) => {
      const [x, z] = projectWgs84(longitude, latitude);
      return [x * metersPerUnit, z * metersPerUnit] as const;
    }),
    reach: path.map(
      ([, latitude]) => (reach * metersPerUnit) / dmath.cos((latitude * dmath.PI) / 180),
    ),
  }));
  if (courses.length === 0) return () => NONE;
  return (x, z) => {
    let best = NONE;
    let nearest = 1;
    for (const { colors, points, reach } of courses) {
      for (let i = 0; i < points.length; i++) {
        const [ax, az] = points[i] as readonly [number, number];
        const [bx, bz] = (points[i + 1] ?? points[i]) as readonly [number, number];
        const dx = bx - ax;
        const dz = bz - az;
        const length = dx * dx + dz * dz;
        const t = length === 0 ? 0 : dmath.clamp(((x - ax) * dx + (z - az) * dz) / length, 0, 1);
        // As a share of the reach, so a creek's narrow corridor is not lost inside a bay's.
        const share = dmath.hypot(x - ax - dx * t, z - az - dz * t) / (reach[i] as number);
        if (share < nearest) {
          nearest = share;
          best = colors;
        }
      }
    }
    return best;
  };
}
