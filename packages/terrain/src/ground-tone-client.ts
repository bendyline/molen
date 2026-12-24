/**
 * Retrieval of a package's ground tone grid (ground-tone-grid.ts) and the enricher that attaches
 * it to semantic tiles as `TerrainSemanticTile.groundTone`.
 *
 * How it fits in: package-semantic-client.ts wraps the sources of painted ground with it when a
 * package declares `groundTone`. It is the built-up enricher with another format
 * (`createTerrainShareGridTileEnricher`, built-up-client.ts): downloads are bounded, shared by the
 * tiles under one document and retried after a failure. A tile with no document, or coarser than
 * the grid's level, is left as it is and keeps its palette's color.
 */
import { createTerrainShareGridTileEnricher } from './built-up-client';
import {
  decodeGroundToneGrid,
  type TerrainGroundToneGrid,
  type TerrainGroundToneSource,
  terrainGroundTone,
  withTerrainGroundTone,
} from './ground-tone-grid';
import type { TerrainSemanticTileSource } from './semantic-client';

/** Its cells are read from the document itself. */
const NO_CELLS = new Uint8Array(0);

export function createGroundToneTileEnricher(
  source: TerrainGroundToneSource,
  baseUrl?: string | URL,
  options: { fetch?: typeof fetch; onError?: (error: Error) => void } = {},
): (base: TerrainSemanticTileSource) => TerrainSemanticTileSource {
  return createTerrainShareGridTileEnricher(
    {
      label: 'ground tone',
      hashKey: 'groundTone',
      decode: (grid) => {
        decodeGroundToneGrid(grid as unknown as TerrainGroundToneGrid);
        return NO_CELLS;
      },
      join: (tile, address, grid) => {
        const tone = terrainGroundTone(address, grid as unknown as TerrainGroundToneGrid);
        return tone === undefined ? tile : withTerrainGroundTone(tile, tone);
      },
    },
    source,
    baseUrl,
    options,
  );
}
