/**
 * Retrieval of a package's canopy grid (canopy-grid.ts) and the enricher that attaches it to
 * semantic tiles as `TerrainSemanticTile.canopy`.
 *
 * How it fits in: package-semantic-client.ts wraps the same tile sources with it as with the
 * built-up enricher, when a package declares `canopy`. It is that enricher with another format
 * (`createTerrainShareGridTileEnricher`, built-up-client.ts), so what a tile gets is the same:
 * the part of a document over it; inside the source's `bounds` with no document, a zero share
 * (no canopy observed); outside `bounds`, coarser than the grid's level or after a failed
 * download, no `canopy` at all, and readers keep their priors.
 */
import { createTerrainShareGridTileEnricher } from './built-up-client';
import {
  decodeCanopyGrid,
  type TerrainCanopyGrid,
  type TerrainCanopySource,
  withTerrainCanopy,
} from './canopy-grid';
import type { TerrainSemanticTileSource } from './semantic-client';

export function createCanopyTileEnricher(
  source: TerrainCanopySource,
  baseUrl?: string | URL,
  options: { fetch?: typeof fetch; onError?: (error: Error) => void } = {},
): (base: TerrainSemanticTileSource) => TerrainSemanticTileSource {
  return createTerrainShareGridTileEnricher(
    {
      label: 'canopy',
      hashKey: 'canopy',
      decode: (grid) => decodeCanopyGrid(grid as TerrainCanopyGrid),
      attach: withTerrainCanopy,
    },
    source,
    baseUrl,
    options,
  );
}
