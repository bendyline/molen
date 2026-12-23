/**
 * Retrieval of a package's land-cover grid (cover-grid.ts) and the enricher that lays it beneath a
 * semantic tile's own land cover.
 *
 * How it fits in: package-semantic-client.ts wraps the ground and vegetation tiles with it when a
 * package declares `cover`, inside the basemap's zoom-7 classification: a tile the grid names holds
 * classified cover of its own, so the coarse one is left out of it (`withTerrainClassifiedCover`).
 * Downloads are the share grids' (`createTerrainShareGridTileEnricher`): bounded, and shared by the
 * tiles under one document. With no document, outside the source's area, coarser than its level or
 * after a failed download a tile keeps the basemap's classification.
 */
import { createTerrainShareGridTileEnricher } from './built-up-client';
import { withTerrainClassifiedCover } from './classified-cover';
import {
  decodeCoverGrid,
  type TerrainCoverGrid,
  type TerrainCoverSource,
  terrainCoverFeatures,
} from './cover-grid';
import { withTerrainDryBeds } from './dry-beds';
import type { TerrainSemanticTileSource } from './semantic-client';

export function createCoverTileEnricher(
  source: TerrainCoverSource,
  baseUrl?: string | URL,
  options: { fetch?: typeof fetch; onError?: (error: Error) => void } = {},
): (base: TerrainSemanticTileSource) => TerrainSemanticTileSource {
  return createTerrainShareGridTileEnricher(
    {
      label: 'land-cover',
      hashKey: 'cover',
      decode: (grid) => decodeCoverGrid(grid as TerrainCoverGrid),
      join: (tile, address, grid, cells) =>
        withTerrainClassifiedCover(
          tile,
          terrainCoverFeatures(address, grid as TerrainCoverGrid, cells),
          `${source.source}@${source.year}>${address.level}/${address.x}/${address.z}`,
        ),
    },
    source,
    baseUrl,
    options,
  );
}

/**
 * The enricher that takes a river's dry ground out of its water (dry-beds.ts), over tiles that
 * carry the map's water: the same grid, read before the water, the ground and the roads are.
 */
export function createDryBedTileEnricher(
  source: TerrainCoverSource,
  baseUrl?: string | URL,
  options: { fetch?: typeof fetch; onError?: (error: Error) => void } = {},
): (base: TerrainSemanticTileSource) => TerrainSemanticTileSource {
  return createTerrainShareGridTileEnricher(
    {
      label: 'land-cover',
      hashKey: 'dryBeds',
      decode: (grid) => decodeCoverGrid(grid as TerrainCoverGrid),
      join: (tile, address, grid, cells) =>
        withTerrainDryBeds(tile, address, grid as TerrainCoverGrid, cells),
    },
    source,
    baseUrl,
    options,
  );
}
