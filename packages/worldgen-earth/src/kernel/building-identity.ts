/** Shared identity for building geometry and its inferred surroundings. */
import { dmath } from '@bendyline/molen-kernel/determinism';
import type { TerrainBuildingFeature } from '@bendyline/molen-terrain/kernel';
import {
  hashCoord,
  hashString,
  quantizedIdentity,
  ringCentroid,
  unit01,
  type Vec2,
} from '@bendyline/molen-worldgen/kernel';
import { MERCATOR_EARTH_RADIUS_METERS, unprojectMercator } from './projection';
import type { TileGeometry } from './semantic-adapter';

/** Ground meters a street group's cell spans east to west, and north to south. */
const STREET_CELL_WIDTH = 144;
const STREET_CELL_DEPTH = 108;
/** Ground meters in a degree of latitude, on the Web Mercator sphere. */
const METERS_PER_DEGREE = (MERCATOR_EARTH_RADIUS_METERS * dmath.PI) / 180;

/**
 * The street-group cell holding a WGS84 point: its row (a band of latitude 108 m tall) and its
 * column (144 m of ground wide at the row's middle latitude, every other row offset by half a
 * cell), with its bounds in degrees.
 */
export function streetCellAt(
  longitude: number,
  latitude: number,
): { row: number; column: number; west: number; south: number; east: number; north: number } {
  const rowDegrees = STREET_CELL_DEPTH / METERS_PER_DEGREE;
  const row = Math.floor(latitude / rowDegrees);
  const middle = ((row + 0.5) * rowDegrees * dmath.PI) / 180;
  const columnDegrees = STREET_CELL_WIDTH / (METERS_PER_DEGREE * dmath.cos(middle));
  const shift = 0.5 * (row & 1);
  const column = Math.floor(longitude / columnDegrees + shift);
  return {
    row,
    column,
    west: (column - shift) * columnDegrees,
    south: row * rowDegrees,
    east: (column + 1 - shift) * columnDegrees,
    north: (row + 1) * rowDegrees,
  };
}

/**
 * Loose groups, independent of tile edges, loading order and LOD. Stagger the rows
 * and leave individual buildings among the repeats. Geography and use still decide
 * the eligible styles. No retained neighbourhood map.
 *
 * `x` and `z` are world meters in a frame of `metersPerUnit` (Web Mercator meters times the
 * frame's scale). The cells are laid out on the globe, not in the frame: world meters change
 * with the latitude a view is anchored at, and a grid of them gave every street new groups (new
 * styles, roofs and colors) whenever a session started a few hundred meters further north or
 * the view re-anchored.
 */
export function streetIdentityFor(
  x: number,
  z: number,
  metersPerUnit: number,
  identity: string,
): string | undefined {
  if (unit01(hashString(identity), 923) >= 0.62) return undefined;
  if (!(metersPerUnit > 0) || !Number.isFinite(x) || !Number.isFinite(z)) return undefined;
  const [longitude, latitude] = unprojectMercator(x / metersPerUnit, z / metersPerUnit);
  const { row, column } = streetCellAt(longitude, latitude);
  return `street:${hashCoord(column, row, 317)}`;
}

export function identityFor(
  feature: TerrainBuildingFeature,
  polygonIndex: number,
  outline: Vec2[],
  geom: TileGeometry,
): string {
  if (feature.id !== undefined) {
    const sourceIndex = feature.sourcePolygonIndices?.[polygonIndex] ?? polygonIndex;
    return sourceIndex === 0 ? `f:${feature.id}` : `f:${feature.id}|poly:${sourceIndex}`;
  }
  const centroid = ringCentroid(outline);
  return quantizedIdentity(
    (geom.originX + centroid[0]) / geom.metersPerUnit,
    (geom.originZ + centroid[1]) / geom.metersPerUnit,
  );
}
