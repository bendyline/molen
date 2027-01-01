/**
 * Retrieval of a package's built-up grid (built-up-grid.ts) and the enricher that attaches it to
 * semantic tiles as `TerrainSemanticTile.builtUp`.
 *
 * How it fits in: package-semantic-client.ts wraps the classification and human-feature sources
 * with it when a package declares `builtUp`, after building detail has composed the tile, so
 * every reader of a tile sees the same evidence. Downloads are bounded and shared between the
 * tiles under one grid document, as the agriculture enricher's are.
 *
 * What a tile gets:
 * - a document was found: the part of its grid over the tile, and how built up the country round
 *   the tile is;
 * - no document (404 or 204) inside the source's `bounds`: evidence that nothing is built;
 * - outside `bounds`, coarser than the grid's level, or a failed download: no `builtUp` at all,
 *   and readers behave as they do without a grid.
 *
 * Gotchas:
 * - A failed download leaves a tile without evidence for 30 seconds of retries, so the same place
 *   can be generated with and without it. The enriched tile's content hash names the grid, so
 *   caches keyed by content keep the two apart.
 * - The grid document is fetched once per parent tile and kept (32 documents); a tile's coverage
 *   is a few dozen numbers, so enriched tiles stay cheap to post to a worker.
 * - A base tile yields the same enriched tile every time, unless a retry after a failed download
 *   has since found the document.
 */
import {
  decodeBuiltUpGrid,
  emptyTerrainBuiltUpCoverage,
  type TerrainBuiltUpCoverage,
  type TerrainBuiltUpGrid,
  type TerrainBuiltUpSource,
  type TerrainShareGrid,
  terrainBuiltUpCoverage,
  terrainBuiltUpCovers,
  terrainBuiltUpSurroundings,
  withTerrainBuiltUp,
} from './built-up-grid';
import type { TerrainPyramidTileAddress } from './pyramid-types';
import type { TerrainSemanticTileSource } from './semantic-client';
import {
  setTerrainSemanticTileContentHash,
  type TerrainSemanticTile,
  terrainSemanticTileContentHash,
} from './semantic-types';

interface LoadedGrid {
  grid: TerrainShareGrid;
  cells: Uint8Array;
}

/**
 * What one kind of share grid needs from the shared enricher: how to name it in errors and
 * content hashes, decode a document, and attach a coverage to a tile (canopy-client.ts and
 * cover-client.ts are the other kinds). A covered area with no document reads as `emptyTerrainBuiltUpCoverage`: a zero
 * share everywhere.
 */
export interface TerrainShareGridKind {
  /** Lower-case name for errors and the content hash, e.g. `built-up`, `canopy`. */
  label: string;
  /** The content-hash key, e.g. `builtUp`. */
  hashKey: string;
  decode(grid: TerrainShareGrid): Uint8Array;
  /**
   * Give a tile the part of the grid over it. `from` is the document it came from, for a format
   * that carries more than shares (canopy heights); absent where the area has no document.
   */
  attach?(
    tile: TerrainSemanticTile,
    coverage: TerrainBuiltUpCoverage,
    from?: { address: TerrainPyramidTileAddress; grid: TerrainShareGrid; cells: Uint8Array },
  ): TerrainSemanticTile;
  /**
   * In place of `attach`, derive the tile from its whole document (cover-client.ts, whose outlines
   * read cells past the tile's edge). A tile with no document is left as it is.
   */
  join?(
    tile: TerrainSemanticTile,
    address: TerrainPyramidTileAddress,
    grid: TerrainShareGrid,
    cells: Uint8Array,
  ): TerrainSemanticTile;
}

export function createBuiltUpTileEnricher(
  source: TerrainBuiltUpSource,
  baseUrl?: string | URL,
  options: { fetch?: typeof fetch; onError?: (error: Error) => void } = {},
): (base: TerrainSemanticTileSource) => TerrainSemanticTileSource {
  return createTerrainShareGridTileEnricher(
    {
      label: 'built-up',
      hashKey: 'builtUp',
      decode: (grid) => decodeBuiltUpGrid(grid as TerrainBuiltUpGrid),
      attach: (tile, coverage, from) =>
        withTerrainBuiltUp(tile, {
          ...coverage,
          surroundings:
            from === undefined
              ? { size: 1, values: [0, 0, 0, 0] }
              : terrainBuiltUpSurroundings(from.address, from.grid, from.cells),
        }),
    },
    source,
    baseUrl,
    options,
  );
}

/** A source's documents by grid tile: `undefined` where it has none, `null` after a failed download. */
export type TerrainShareGridDocuments = (
  x: number,
  z: number,
) => Promise<LoadedGrid | undefined | null>;

/**
 * Bounded, shared downloads of a share grid's documents, the last 32 kept: what the enricher below
 * reads tiles' evidence from, and `createTerrainWaterTone` (water-tone.ts) the water's color.
 */
export function createTerrainShareGridDocuments(
  kind: Pick<TerrainShareGridKind, 'label' | 'decode'>,
  source: TerrainBuiltUpSource,
  baseUrl?: string | URL,
  options: { fetch?: typeof fetch; onError?: (error: Error) => void } = {},
): TerrainShareGridDocuments {
  if (
    !Number.isInteger(source.level) ||
    source.level < 0 ||
    source.level > 20 ||
    !Number.isInteger(source.year) ||
    source.year < 1900 ||
    source.year > 2200 ||
    !source.source ||
    !['{x}', '{y}', '{z}'].every((token) => source.urlTemplate.includes(token)) ||
    (source.maxTileBytes !== undefined &&
      (!Number.isInteger(source.maxTileBytes) ||
        source.maxTileBytes < 1 ||
        source.maxTileBytes > 1_048_576)) ||
    [...(source.bounds !== undefined ? [source.bounds] : []), ...(source.areas ?? [])].some(
      (box) =>
        !Array.isArray(box) ||
        box.length !== 4 ||
        box.some((value) => !Number.isFinite(value)) ||
        !(box[2] > box[0]) ||
        !(box[3] > box[1]),
    ) ||
    (source.areas !== undefined && (!Array.isArray(source.areas) || source.areas.length === 0))
  )
    throw new Error(`Invalid ${kind.label} source descriptor`);
  const fetcher = options.fetch ?? fetch;
  // undefined: the source has no document there. null: the download failed.
  const cache = new Map<string, Promise<LoadedGrid | undefined | null>>();
  const retryAfter = new Map<string, number>();
  const limit = Math.min(1_048_576, source.maxTileBytes ?? 131072);
  const download = async (
    key: string,
    x: number,
    z: number,
  ): Promise<LoadedGrid | undefined | null> => {
    const path = source.urlTemplate
      .replace('{z}', String(source.level))
      .replace('{x}', String(x))
      .replace('{y}', String(z));
    const response = await fetcher(new URL(path, baseUrl), {
      signal: AbortSignal.timeout(8000),
      headers: { Accept: 'application/json' },
    });
    if (response.status === 404 || response.status === 204) return undefined;
    if (!response.ok) throw new Error(`${kind.label} tile ${key}: HTTP ${response.status}`);
    if (Number(response.headers.get('content-length') ?? 0) > limit) {
      await response.body?.cancel();
      throw new Error(`${kind.label} tile exceeds byte budget`);
    }
    const reader = response.body?.getReader();
    if (!reader) throw new Error(`Empty ${kind.label} response`);
    let bytes = 0;
    const chunks: Uint8Array[] = [];
    while (true) {
      const next = await reader.read();
      if (next.done) break;
      bytes += next.value.length;
      if (bytes > limit) {
        await reader.cancel();
        throw new Error(`${kind.label} tile exceeds byte budget`);
      }
      chunks.push(next.value);
    }
    const buffer = new Uint8Array(bytes);
    let offset = 0;
    for (const chunk of chunks) {
      buffer.set(chunk, offset);
      offset += chunk.length;
    }
    const grid = JSON.parse(new TextDecoder().decode(buffer)) as TerrainShareGrid;
    const cells = kind.decode(grid);
    if (
      grid.level !== source.level ||
      grid.x !== x ||
      grid.z !== z ||
      grid.source !== source.source ||
      grid.year !== source.year
    )
      throw new Error(`${kind.label} tile identity/provenance mismatch`);
    return { grid, cells };
  };
  return (x, z) => {
    const key = `${source.level}/${x}/${z}`;
    let request = cache.get(key);
    if ((retryAfter.get(key) ?? Number.POSITIVE_INFINITY) <= Date.now()) {
      cache.delete(key);
      retryAfter.delete(key);
      request = undefined;
    }
    if (!request) {
      request = download(key, x, z).catch((error: unknown) => {
        // One cooldown for every reader of the document: an outage must not retry per tile.
        if (cache.has(key)) retryAfter.set(key, Date.now() + 30_000);
        options.onError?.(error instanceof Error ? error : new Error(String(error)));
        return null;
      });
      cache.set(key, request);
      while (cache.size > 32) {
        const oldest = cache.keys().next().value as string;
        cache.delete(oldest);
        retryAfter.delete(oldest);
      }
    }
    return request;
  };
}

/**
 * The enricher behind every share grid (built-up and canopy evidence): bounded, shared downloads
 * of a source's documents and the part of each over a tile, attached with `kind.attach`.
 */
export function createTerrainShareGridTileEnricher(
  kind: TerrainShareGridKind,
  source: TerrainBuiltUpSource,
  baseUrl?: string | URL,
  options: { fetch?: typeof fetch; onError?: (error: Error) => void } = {},
): (base: TerrainSemanticTileSource) => TerrainSemanticTileSource {
  const documents = createTerrainShareGridDocuments(kind, source, baseUrl, options);
  // One enriched tile per base tile: readers ask again and some keep what they derived by tile.
  const enrichedTiles = new WeakMap<TerrainSemanticTile, TerrainSemanticTile>();
  return (base) => ({
    async load(address, signal) {
      if (address.level < source.level || signal.aborted || !terrainBuiltUpCovers(source, address))
        return base.load(address, signal);
      const factor = 2 ** (address.level - source.level),
        x = Math.floor(address.x / factor),
        z = Math.floor(address.z / factor);
      const request = documents(x, z);
      const [tile, loaded] = await Promise.all([base.load(address, signal), request]);
      if (signal.aborted) return undefined;
      if (!tile || loaded === null) return tile;
      const known = enrichedTiles.get(tile);
      if (known !== undefined) return known;
      let enriched = tile;
      if (kind.join !== undefined) {
        if (loaded !== undefined) enriched = kind.join(tile, address, loaded.grid, loaded.cells);
      } else {
        const coverage =
          loaded === undefined
            ? emptyTerrainBuiltUpCoverage(source)
            : terrainBuiltUpCoverage(address, loaded.grid, loaded.cells);
        const from =
          loaded === undefined ? undefined : { address, grid: loaded.grid, cells: loaded.cells };
        if (coverage !== undefined) enriched = kind.attach?.(tile, coverage, from) ?? tile;
      }
      if (enriched === tile) return tile;
      enrichedTiles.set(tile, enriched);
      // Keyed by the base tile's content and the grid's checked identity, as agriculture is.
      const hash = terrainSemanticTileContentHash(tile);
      if (hash !== undefined)
        setTerrainSemanticTileContentHash(
          enriched,
          `${hash}|${kind.hashKey}:${source.source}@${source.year}:${loaded === undefined ? 'none' : `${source.level}/${x}/${z}`}>${address.level}/${address.x}/${address.z}`,
        );
      return enriched;
    },
  });
}
