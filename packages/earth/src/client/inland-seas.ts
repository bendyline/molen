/**
 * Seas the map draws as part of the ocean that lie apart from it, at a level of their own.
 *
 * OpenStreetMap maps the Caspian by its coastline, as it maps the ocean, so a vector tile has the
 * two as one feature and no tile says how high the water stands. Drawn at the ocean's level the
 * Caspian stood 30 m over its own shore: at Baku and Derbent the whole seafront lay behind a wall
 * of water (December 2026). Lakes and lagoons need no entry, however low they lie: they are water
 * of their own, and their level is read from the ground (molen-terrain's water-stages.ts).
 *
 * Related: molen-terrain's `TerrainWaterStagesOptions.inlandSeas`, which takes these; earth-view.ts
 * hands them over with the package's sea level.
 */
import type { TerrainInlandSea } from '@bendyline/molen-terrain/client';
import {
  type TerrainPackageDescriptor,
  terrainPackageMetersPerUnit,
  wgs84ToWorld,
} from '@bendyline/molen-terrain/kernel';

/**
 * Each sea in a box of longitude and latitude no other sea reaches, and its level in metres as the
 * elevation data has it: what the ocean's 0 is to the ocean.
 */
const EARTH_INLAND_SEAS = [
  // It has fallen from -27 m at the elevation survey (2000) to about -29 m.
  { name: 'Caspian Sea', west: 46, south: 36, east: 55.5, north: 47.8, level: -29 },
] as const;

/**
 * The Earth's inland seas in a package's own frame, where its water is staged. A view's frame has
 * a scale of its own.
 */
export function earthInlandSeas(pkg: TerrainPackageDescriptor): TerrainInlandSea[] {
  if (pkg.coordinateSpace.kind !== 'geospatial') return [];
  const metersPerUnit = terrainPackageMetersPerUnit(pkg);
  return EARTH_INLAND_SEAS.map(({ west, south, east, north, level }) => {
    const [minX, minZ] = wgs84ToWorld(metersPerUnit, west, north);
    const [maxX, maxZ] = wgs84ToWorld(metersPerUnit, east, south);
    return { bounds: [minX, minZ, maxX, maxZ], level };
  });
}
