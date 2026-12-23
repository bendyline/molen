/**
 * Canopy evidence: how much of the ground is under tree canopy, observed from above (a canopy
 * height map from aerial or satellite imagery), independent of the map.
 *
 * Basemaps rarely carry trees, and never say which streets a town planted: downtown Seattle's
 * streets are lined with trees and Tokyo's side streets are bare, and their maps look alike. A
 * host can ship a coarse grid of the canopy share of the ground beside its terrain package
 * (`TerrainPackageDescriptor.canopy`). Each semantic tile then carries the part of that grid
 * lying over it as `TerrainSemanticTile.canopy`. street-trees.ts reads it to plant a street only
 * where canopy was seen along it, and an Earth view's regional planting to stand as many trees in
 * a park, a neighborhood or a field as cover what was seen (a scatter rule's `canopy`).
 *
 * The grid has the built-up grid's shape (built-up-grid.ts): XYZ JSON documents at one level,
 * run-length encoded whole percents, format `molen/canopy-grid@1`, read through the same bounded
 * enricher (canopy-client.ts). A coverage is a `TerrainBuiltUpCoverage` whose values are canopy
 * shares. This module is pure (no fetch).
 *
 * A document may also say how tall those trees stand (`heights`: a coarser grid of the same tile,
 * whole meters, 0 where no tree was measured). A share alone cannot tell wind-cut thicket on a
 * dune from a forest: both cover the ground. A regional planting scales its trees to the height
 * seen (a scatter rule's `canopy.height`).
 *
 * Gotchas:
 * - Whole percents: a cell about 100 m across reads 0 with one street tree in it (a 6 m crown is
 *   0.3% of the cell). Readers treat 0 as "at most a tree or two", not "treeless ground".
 * - Canopy maps see crowns, not trunks: a street tree's crown over the roadway counts in the cell
 *   it hangs over, as it is drawn.
 * - Heights are of a cell's taller trees (say the 95th percentile of a 1 m canopy height map), and
 *   such maps read tall trees low; a reader scales a stand by them, never one tree to one value.
 * - Attach evidence with `withTerrainCanopy`, not by spreading a tile yourself: it keeps the
 *   tile's packet (semantic-packet.ts), as `withTerrainBuiltUp` does.
 *
 * Related files: built-up-grid.ts (the shared decoding and coverage), canopy-client.ts,
 * street-trees.ts and molen-worldgen-earth's semantic-adapter.ts (the readers),
 * docs-src/guide/surface-rendering.md ("Street trees").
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
  type TerrainCanopyHeights,
  type TerrainSemanticTile,
  terrainSemanticTileChecked,
} from './semantic-types';

export type { TerrainCanopyCoverage, TerrainCanopyHeights };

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
  /**
   * How tall the trees stand, on a grid of its own over the same tile: [run length, height of the
   * cell's taller trees in whole meters 0..100, ...]; 0 where no tree was measured.
   */
  heights?: { resolution: number; runs: number[] };
}

export function decodeCanopyGrid(grid: TerrainCanopyGrid): Uint8Array {
  return decodeTerrainShareGrid(grid, 'molen/canopy-grid@1', 'canopy');
}

const decodedHeights = new WeakMap<TerrainCanopyGrid, Uint8Array>();

/** A document's tree heights in meters, row-major north to south; undefined where it has none. */
export function decodeCanopyHeights(grid: TerrainCanopyGrid): Uint8Array | undefined {
  if (grid.heights === undefined) return undefined;
  let cells = decodedHeights.get(grid);
  if (cells === undefined) {
    // The share grid's own checks: whole numbers 0..100 in runs that fill the grid.
    cells = decodeTerrainShareGrid(
      { ...grid, resolution: grid.heights.resolution, runs: grid.heights.runs },
      'molen/canopy-grid@1',
      'canopy height',
    );
    decodedHeights.set(grid, cells);
  }
  return cells;
}

/**
 * The tree heights lying over a tile at the grid's level or finer; undefined when the document has
 * none or is not the tile's ancestor.
 */
export function terrainCanopyHeights(
  address: TerrainPyramidTileAddress,
  grid: TerrainCanopyGrid,
): TerrainCanopyHeights | undefined {
  const cells = decodeCanopyHeights(grid);
  if (cells === undefined || grid.heights === undefined) return undefined;
  const part = terrainBuiltUpCoverage(
    address,
    { ...grid, resolution: grid.heights.resolution },
    cells,
  );
  if (part === undefined) return undefined;
  // The shared slice reads whole percents as shares.
  return {
    columns: part.columns,
    rows: part.rows,
    box: part.box,
    values: part.values.map((share) => Math.round(share * 100)),
  };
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

/**
 * The canopy share, 0..1, at a tile-unit point, blended between the centers of the four cells
 * around it, for readers whose planting should not step from cell to cell.
 */
export function interpolateTerrainCanopy(
  coverage: TerrainCanopyCoverage,
  u: number,
  v: number,
): number {
  const { columns, rows, values } = coverage;
  const [u0, v0, u1, v1] = coverage.box;
  const x = Math.min(columns - 1, Math.max(0, ((u - u0) / (u1 - u0)) * columns - 0.5));
  const y = Math.min(rows - 1, Math.max(0, ((v - v0) / (v1 - v0)) * rows - 0.5));
  const column = Math.floor(x);
  const row = Math.floor(y);
  const right = Math.min(columns - 1, column + 1);
  const below = Math.min(rows - 1, row + 1);
  const at = (c: number, r: number): number => values[r * columns + c] ?? 0;
  const across = (r: number): number =>
    at(column, r) + (at(right, r) - at(column, r)) * (x - column);
  return across(row) + (across(below) - across(row)) * (y - row);
}

/**
 * The height in meters of the trees around a tile-unit point, blended between the four cells
 * around it that have one (weighted by nearness); undefined where none of them does.
 */
export function interpolateTerrainCanopyHeight(
  coverage: TerrainCanopyCoverage,
  u: number,
  v: number,
): number | undefined {
  if (coverage.heights === undefined) return undefined;
  const { columns, rows, values, box } = coverage.heights;
  const [u0, v0, u1, v1] = box;
  const x = Math.min(columns - 1, Math.max(0, ((u - u0) / (u1 - u0)) * columns - 0.5));
  const y = Math.min(rows - 1, Math.max(0, ((v - v0) / (v1 - v0)) * rows - 0.5));
  const column = Math.floor(x);
  const row = Math.floor(y);
  let sum = 0;
  let weight = 0;
  for (let j = 0; j < 2; j++)
    for (let i = 0; i < 2; i++) {
      const height =
        values[Math.min(rows - 1, row + j) * columns + Math.min(columns - 1, column + i)] ?? 0;
      if (height <= 0) continue;
      const share = Math.abs(1 - i - (x - column)) * Math.abs(1 - j - (y - row));
      sum += height * share;
      weight += share;
    }
  return weight > 0 ? sum / weight : undefined;
}
