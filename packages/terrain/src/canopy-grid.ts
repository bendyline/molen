/**
 * Canopy evidence: how much of the ground is under tree canopy, observed from above (a canopy
 * height map from aerial or satellite imagery), independent of the map.
 *
 * Basemaps rarely carry trees, and never say which streets a town planted: downtown Seattle's
 * streets are lined with trees and Tokyo's side streets are bare, and their maps look alike. A
 * host can ship a coarse grid of the canopy share of the ground beside its terrain package
 * (`TerrainPackageDescriptor.canopy`). Each semantic tile then carries the part of that grid
 * lying over it as `TerrainSemanticTile.canopy`, and street-trees.ts reads it to plant a street
 * only where canopy was seen along it.
 *
 * The grid has the built-up grid's shape (built-up-grid.ts): XYZ JSON documents at one level,
 * run-length encoded whole percents, format `molen/canopy-grid@1`, read through the same bounded
 * enricher (canopy-client.ts). A coverage is a `TerrainBuiltUpCoverage` whose values are canopy
 * shares. This module is pure (no fetch).
 *
 * Gotchas:
 * - Whole percents: a cell about 100 m across reads 0 with one street tree in it (a 6 m crown is
 *   0.3% of the cell). Readers treat 0 as "at most a tree or two", not "treeless ground".
 * - Canopy maps see crowns, not trunks: a street tree's crown over the roadway counts in the cell
 *   it hangs over, as it is drawn.
 * - Attach evidence with `withTerrainCanopy`, not by spreading a tile yourself: it keeps the
 *   tile's packet (semantic-packet.ts), as `withTerrainBuiltUp` does.
 *
 * Related files: built-up-grid.ts (the shared decoding and coverage), canopy-client.ts,
 * street-trees.ts (the reader), docs-src/guide/surface-rendering.md ("Street trees").
 */
import {
  decodeTerrainShareGrid,
  emptyTerrainBuiltUpCoverage,
  sampleTerrainBuiltUp,
  type TerrainBuiltUpSource,
  terrainBuiltUpCoverage,
} from './built-up-grid';
import type { TerrainPyramidTileAddress } from './pyramid-types';
import { deriveBuiltUpTerrainSemanticTilePacket } from './semantic-packet';
import {
  markTerrainSemanticTileChecked,
  type TerrainCanopyCoverage,
  type TerrainSemanticTile,
  terrainSemanticTileChecked,
} from './semantic-types';

export type { TerrainCanopyCoverage };

/**
 * Where a package's canopy grid is and what it is: the built-up source's fields, with `bounds`
 * the area inside which a missing document means no canopy.
 */
export type TerrainCanopySource = TerrainBuiltUpSource;

export interface TerrainCanopyGrid {
  format: 'molen/canopy-grid@1';
  level: number;
  x: number;
  z: number;
  /** Cells across and down, 1..256. */
  resolution: number;
  source: string;
  year: number;
  /** [run length, percent of the cell's ground under canopy 0..100, ...], row-major north to south. */
  runs: number[];
}

export function decodeCanopyGrid(grid: TerrainCanopyGrid): Uint8Array {
  return decodeTerrainShareGrid(grid, 'molen/canopy-grid@1', 'canopy');
}

/**
 * The part of a canopy grid lying over a tile at the grid's level or finer, or undefined when the
 * grid is not the tile's ancestor.
 */
export function terrainCanopyCoverage(
  address: TerrainPyramidTileAddress,
  grid: TerrainCanopyGrid,
  cells: Uint8Array = decodeCanopyGrid(grid),
): TerrainCanopyCoverage | undefined {
  return terrainBuiltUpCoverage(address, grid, cells);
}

/** Evidence that no canopy stands over a tile: a covered area with no document. */
export function emptyTerrainCanopyCoverage(
  source: Pick<TerrainCanopySource, 'source' | 'year'>,
): TerrainCanopyCoverage {
  return emptyTerrainBuiltUpCoverage(source);
}

/** A copy of `tile` carrying canopy `coverage`, keeping its packet (see built-up-grid.ts). */
export function withTerrainCanopy(
  tile: TerrainSemanticTile,
  coverage: TerrainCanopyCoverage,
): TerrainSemanticTile {
  const result: TerrainSemanticTile = { ...tile, canopy: coverage };
  if (terrainSemanticTileChecked(tile)) markTerrainSemanticTileChecked(result);
  deriveBuiltUpTerrainSemanticTilePacket(tile, result);
  return result;
}

/** The canopy share, 0..1, at a tile-unit point; points past the cells read the nearest cell. */
export function sampleTerrainCanopy(coverage: TerrainCanopyCoverage, u: number, v: number): number {
  return sampleTerrainBuiltUp(coverage, u, v);
}
