/**
 * How deep an Earth view streams a terrain package: down to its building detail level.
 *
 * A package's pyramid ends where its elevation does. A basemap-backed world package ends at zoom
 * 13 (tiles 3.3 km a side in Seattle, 4.9 km at the equator) and carries its buildings at zoom 15
 * beside it (`features.buildingDetail`). Everything a view builds for a tile is budgeted for a
 * tile a kilometer or less across: its building vertices, the buildings it details and opens, the
 * houses it invents along unmapped streets, its plants, the grid its roads are graded on. Spent
 * over a zoom-13 tile's ten thousand footprints, that budget left a street of bare shells and
 * stand-in boxes, took 10-40 s a tile to generate and invented no building at all.
 *
 * The stream can go finer than the elevation: a tile past the archive's last zoom crops and
 * resamples its nearest ancestor, and vector sidecars overzoom the same way. So the view extends
 * the pyramid to the detail level, where each tile reads exactly one detail tile. Measured over
 * Singaraja, Bali at Balanced from 40 m: the view finished in 49 s instead of 170 s, with 201 MiB
 * of geometry instead of 374 MiB and 1,246 draws instead of 3,446, and the street under the
 * camera gained windows, doors, interiors, lane paint and its unmapped houses.
 *
 * Related files: earth-view.ts (applies it to every stack), fine-tiles.ts (readers that take the
 * finest tiles whatever their size), @bendyline/molen-terrain's package-client.ts (ancestor
 * elevation) and semantic-overzoom.ts.
 */
import type { TerrainPackageDescriptor } from '@bendyline/molen-terrain/kernel';

/**
 * Levels a pyramid is extended by at most. The building detail reader composes tiles up to two
 * levels coarser than its own, so a package is authored within two of it; a declaration further
 * off is a mistake, not a pyramid to resample eightfold or more.
 */
const MAX_EXTRA_LEVELS = 3;

// One refined descriptor per package: hosts compare terrain sources by identity.
const refined = new WeakMap<TerrainPackageDescriptor, TerrainPackageDescriptor>();

/**
 * The level an Earth view streams `pkg` down to: its building detail level where that is finer
 * than its own finest level (and within `MAX_EXTRA_LEVELS` of it), otherwise its own.
 */
export function earthDetailLevel(pkg: TerrainPackageDescriptor): number {
  const own = pkg.tileMatrix.maxLevel;
  const detail = pkg.features?.buildingDetail?.level;
  if (detail === undefined || !Number.isInteger(detail)) return own;
  return detail > own && detail - own <= MAX_EXTRA_LEVELS ? detail : own;
}

/**
 * `pkg` as an Earth view streams it: the same package with its pyramid extended to
 * `earthDetailLevel`, or `pkg` itself when it already reaches that level. The same package always
 * gives the same object.
 */
export function earthDetailPackage(pkg: TerrainPackageDescriptor): TerrainPackageDescriptor {
  const maxLevel = earthDetailLevel(pkg);
  if (maxLevel === pkg.tileMatrix.maxLevel) return pkg;
  let result = refined.get(pkg);
  if (result === undefined) {
    result = { ...pkg, tileMatrix: { ...pkg.tileMatrix, maxLevel } };
    refined.set(pkg, result);
  }
  return result;
}
