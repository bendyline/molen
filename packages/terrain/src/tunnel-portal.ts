import { sampleTerrainLine, type TerrainLinePath, terrainLinePath } from './line-path';
import type { TerrainPyramidDescriptor } from './pyramid-types';
import type { TerrainSemanticPoint } from './semantic-types';

/** A modeled entrance and its join to a complete mapped bore. Distances use projected world units. */
export interface TerrainTunnelPortal {
  end: 0 | 1;
  mouth: TerrainSemanticPoint;
  /** Unit vector pointing into the bore. */
  tangent: TerrainSemanticPoint;
  elevation: number;
  grade: number;
  width: number;
  springHeight: number;
  archRise: number;
  liningLength: number;
  transitionLength: number;
  liningFloorWidth?: number;
  liningPlacement?: string;
  farElevation?: number;
}

export type TerrainTunnelPortalResolver = (
  pyramid: TerrainPyramidDescriptor,
  start: TerrainSemanticPoint,
  end: TerrainSemanticPoint,
) => TerrainTunnelPortal | undefined;

function smoothstep(value: number): number {
  const t = Math.min(1, Math.max(0, value));
  return t * t * (3 - 2 * t);
}

/** Fit only the mouth and its transition. Travel on the result is always from the mouth inward. */
export function fitTerrainTunnelPortal(
  native: TerrainLinePath,
  origin: TerrainSemanticPoint,
  tileSize: number,
  portal: TerrainTunnelPortal,
  nativeWidth: number,
  nativeHeight: number,
  nativeFarElevation: number,
):
  | {
      path: TerrainLinePath;
      floor(distance: number): number;
      section(distance: number): { width: number; spring: number; rise: number };
    }
  | undefined {
  const { liningLength, transitionLength, tangent } = portal;
  const transitionEnd = liningLength + transitionLength;
  if (native.length <= transitionEnd) return undefined;
  const fromMouth = (station: number): number =>
    portal.end === 0 ? station : native.length - station;
  const nearStations = [0, liningLength, transitionEnd];
  // Normals and the arched roof turn smoothly over the short transition.
  for (let d = 2; d < transitionEnd; d += 2) nearStations.push(d);
  const stations = [
    ...new Set(nearStations),
    ...native.distances.map(fromMouth).filter((d) => d > transitionEnd),
  ].sort((a, b) => a - b);
  const mx = portal.mouth[0] - origin[0];
  const mz = portal.mouth[1] - origin[1];
  const path = terrainLinePath(
    stations.map((d) => {
      const stock = sampleTerrainLine(native, fromMouth(d));
      const weight = smoothstep((d - liningLength) / transitionLength);
      return [
        ((mx + tangent[0] * d) * (1 - weight) + stock.x * weight) / tileSize,
        ((mz + tangent[1] * d) * (1 - weight) + stock.z * weight) / tileSize,
      ];
    }),
    tileSize,
  );
  const liningEnd = portal.elevation + liningLength * portal.grade;
  const run = path.length - liningLength;
  const slope = ((portal.farElevation ?? nativeFarElevation) - liningEnd) / run;
  const blendLength = Math.min(run, transitionLength + 4);
  const nativeSection = { width: nativeWidth, spring: nativeHeight, rise: 0 };
  return {
    path,
    floor(d: number): number {
      if (d <= liningLength) return portal.elevation + portal.grade * d;
      const after = d - liningLength;
      const linear = liningEnd + slope * after;
      if (after >= blendLength) return linear;
      // Join the entrance grade to the inferred bore grade with continuous slope.
      const t = after / blendLength;
      return linear + (portal.grade - slope) * after * (1 - t) * (1 - t);
    },
    section(d: number) {
      if (d >= transitionEnd) return nativeSection;
      const weight = smoothstep((d - liningLength) / transitionLength);
      return {
        width: portal.width + (nativeWidth - portal.width) * weight,
        spring: portal.springHeight + (nativeHeight - portal.springHeight) * weight,
        rise: portal.archRise * (1 - weight),
      };
    },
  };
}
