/** Shared identity for building geometry and its inferred surroundings. */
import type { TerrainBuildingFeature } from '@bendyline/molen-terrain/kernel';
import {
  hashCoord,
  hashString,
  quantizedIdentity,
  ringCentroid,
  unit01,
  type Vec2,
} from '@bendyline/molen-worldgen/kernel';
import type { TileGeometry } from './semantic-adapter';

/**
 * Loose groups, independent of tile edges, loading order and LOD. Stagger the rows
 * and leave individual buildings among the repeats. Geography and use still decide
 * the eligible styles. No retained neighbourhood map.
 */
export function streetIdentityFor(x: number, z: number, identity: string): string | undefined {
  if (unit01(hashString(identity), 923) >= 0.62) return undefined;
  const row = Math.floor(z / 108);
  const column = Math.floor(x / 144 + 0.5 * (row & 1));
  return `street:${hashCoord(column, row, 317)}`;
}

export function identityFor(
  feature: TerrainBuildingFeature,
  polygonIndex: number,
  outline: Vec2[],
  geom: TileGeometry,
): string {
  if (feature.id !== undefined) {
    return polygonIndex === 0 ? `f:${feature.id}` : `f:${feature.id}|poly:${polygonIndex}`;
  }
  const centroid = ringCentroid(outline);
  return quantizedIdentity(
    (geom.originX + centroid[0]) / geom.metersPerUnit,
    (geom.originZ + centroid[1]) / geom.metersPerUnit,
  );
}
