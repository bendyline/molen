/**
 * Classified cover beneath unmapped ground.
 *
 * A basemap's land cover comes in two kinds. Mapped land use (OpenStreetMap's `landuse`/`natural`
 * outlines) is precise but only as complete as the people who mapped it; a classification of
 * imagery (a global land-cover raster turned into polygons) is coarse but covers all land. The
 * Protomaps basemap keeps its classification only to zoom 7 (`PROTOMAPS_CLASSIFIED_LANDCOVER_MAX_LEVEL`),
 * so a finer tile of a thinly mapped place has no land polygon at all: southern Madagascar's spiny
 * thicket, the Sahel's scrub and most of rural Africa and inner Asia arrived as unlabelled ground,
 * planted as bare open ground with a tree every two hectares, though the zoom-7 tile over them says
 * scrub or forest.
 *
 * This module carries the classification down. For a tile finer than the classified level it takes
 * the ancestor's features with `evidence: 'classified'` (the decoder tags them; see
 * `classifiedLandcoverLayers` in mvt-semantic-decoder.ts), keeps the natural classes, clips them to
 * the tile and puts them first in its land cover. Land cover is painted and planted in order, later
 * entries over earlier ones, so every mapped outline (and any retrieved agriculture cell, which a
 * host adds before this) still wins where it lies; the classification only names ground that
 * nothing else names.
 *
 * Gotchas:
 * - Only natural classes come down by default (`CLASSIFIED_COVER_CLASSES`). A classified farmland
 *   or urban blob is drawn from a kilometer-scale raster: fields would be ruled across villages and
 *   rivers, and built-up ground would pave a hamlet's yards. Pass `classes` to choose otherwise.
 * - Hosts should give this to the ground and vegetation (classification) tiles only. Building
 *   infill treats non-open land cover as an obstacle, so a kilometer-scale scrub polygon over a
 *   village would stop houses being invented along its streets.
 * - A tile that already holds classified features of its own (at or above the classified level)
 *   is returned as it is.
 *
 * Related: mvt-semantic-decoder.ts (tagging), semantic-overzoom.ts (the same rescale and clip),
 * agriculture-client.ts (the enricher pattern), package-semantic-client.ts (wiring).
 */

import { polygonBounds, type TerrainSemanticBounds } from './polygon';
import type { TerrainPyramidTileAddress } from './pyramid-types';
import { clipTerrainSemanticRing } from './semantic-overzoom';
import {
  deriveTerrainSemanticTileContentHash,
  deriveTerrainSemanticTilePacket,
} from './semantic-packet';
import {
  markTerrainSemanticTileChecked,
  type TerrainLandcoverFeature,
  type TerrainSemanticPolygon,
  type TerrainSemanticRing,
  type TerrainSemanticTile,
  terrainSemanticTileChecked,
  terrainSemanticTileContentHash,
} from './semantic-types';

/** Classes carried beneath finer tiles unless a host names others: natural ground only. */
export const CLASSIFIED_COVER_CLASSES: readonly string[] = [
  'forest',
  'wood',
  'scrub',
  'grassland',
  'barren',
  'glacier',
];

export interface TerrainClassifiedCoverOptions {
  /**
   * The finest level whose tiles carry the classification (Protomaps:
   * `PROTOMAPS_CLASSIFIED_LANDCOVER_MAX_LEVEL`). Finer tiles read it from their ancestor there.
   */
  level: number;
  /** Classes carried down (default `CLASSIFIED_COVER_CLASSES`). */
  classes?: readonly string[];
  /** Clip margin around a tile in tile units (default 1/64, as semantic overzoom keeps). */
  buffer?: number;
  /** Classified ancestor tiles kept prepared (default 16; each serves 4^d descendants). */
  cacheSize?: number;
}

interface PreparedPolygon {
  polygon: TerrainSemanticPolygon;
  bounds: TerrainSemanticBounds;
}

/** One classified ancestor tile's natural cover, with polygon bounds for cheap clipping. */
export interface TerrainClassifiedCover {
  address: TerrainPyramidTileAddress;
  /** Names the ancestor's content for derived content hashes. */
  key: string;
  features: Array<{
    feature: Omit<TerrainLandcoverFeature, 'polygons'>;
    polygons: PreparedPolygon[];
  }>;
}

const MIN_AREA = 1e-9;

function ringArea(ring: TerrainSemanticRing): number {
  let area = 0;
  for (let index = 0; index < ring.length; index++) {
    const a = ring[index] as [number, number];
    const b = ring[(index + 1) % ring.length] as [number, number];
    area += a[0] * b[1] - b[0] * a[1];
  }
  return Math.abs(area) / 2;
}

/**
 * The classified natural cover of an ancestor tile, ready to clip for its descendants. Undefined
 * when it has none of `classes`.
 */
export function prepareTerrainClassifiedCover(
  tile: TerrainSemanticTile,
  address: TerrainPyramidTileAddress,
  classes: readonly string[] = CLASSIFIED_COVER_CLASSES,
): TerrainClassifiedCover | undefined {
  const wanted = new Set(classes);
  const features: TerrainClassifiedCover['features'] = [];
  for (const feature of tile.landcover) {
    if (feature.evidence !== 'classified' || !wanted.has(feature.class)) continue;
    const { polygons, ...rest } = feature;
    const prepared = polygons
      .filter((polygon) => polygon.outer.length >= 3)
      .map((polygon) => ({ polygon, bounds: polygonBounds(polygon) }));
    if (prepared.length > 0) features.push({ feature: rest, polygons: prepared });
  }
  if (features.length === 0) return undefined;
  const hash = terrainSemanticTileContentHash(tile);
  return {
    address: { ...address },
    key: `${hash ?? `${address.level}/${address.x}/${address.z}`}:${[...wanted].sort().join(',')}`,
    features,
  };
}

/**
 * `cover` re-expressed for `to`, a descendant of its tile: each feature's polygons clipped to the
 * descendant (plus `buffer`) in its own `[u, v]`. Features with nothing inside are dropped.
 */
export function terrainClassifiedCoverFor(
  cover: TerrainClassifiedCover,
  to: TerrainPyramidTileAddress,
  buffer: number = 1 / 64,
): TerrainLandcoverFeature[] {
  const from = cover.address;
  const depth = to.level - from.level;
  if (!Number.isSafeInteger(depth) || depth <= 0) return [];
  const scale = 2 ** depth;
  const ox = to.x - from.x * scale;
  const oy = to.z - from.z * scale;
  if (ox < 0 || oy < 0 || ox >= scale || oy >= scale) return [];
  // Clip in the ancestor's units, then map the (few) kept points into the descendant's.
  const box: TerrainSemanticBounds = [
    (ox - buffer) / scale,
    (oy - buffer) / scale,
    (ox + 1 + buffer) / scale,
    (oy + 1 + buffer) / scale,
  ];
  const minArea = MIN_AREA / (scale * scale);
  const map = (ring: TerrainSemanticRing): TerrainSemanticRing =>
    ring.map(([u, v]) => [u * scale - ox, v * scale - oy]);
  const out: TerrainLandcoverFeature[] = [];
  for (const { feature, polygons } of cover.features) {
    const clipped: TerrainSemanticPolygon[] = [];
    for (const { polygon, bounds } of polygons) {
      if (bounds[0] >= box[2] || bounds[2] <= box[0] || bounds[1] >= box[3] || bounds[3] <= box[1])
        continue;
      const outer = clipTerrainSemanticRing(polygon.outer, box);
      if (outer.length < 3 || ringArea(outer) < minArea) continue;
      const holes = (polygon.holes ?? [])
        .map((hole) => clipTerrainSemanticRing(hole, box))
        .filter((hole) => hole.length >= 3 && ringArea(hole) >= minArea)
        .map(map);
      clipped.push(holes.length > 0 ? { outer: map(outer), holes } : { outer: map(outer) });
    }
    if (clipped.length > 0) out.push({ ...feature, polygons: clipped });
  }
  return out;
}

/**
 * `tile` with `cover` beneath its own land cover. The tile's packet and content hash carry over
 * (`key` names the cover), so the joined tile still crosses threads and keys caches cheaply.
 * Returns `tile` itself when there is nothing to add or it holds classified cover of its own.
 */
export function withTerrainClassifiedCover(
  tile: TerrainSemanticTile,
  cover: readonly TerrainLandcoverFeature[],
  key: string,
): TerrainSemanticTile {
  if (cover.length === 0 || tile.landcover.some((feature) => feature.evidence === 'classified'))
    return tile;
  const joined: TerrainSemanticTile = { ...tile, landcover: [...cover, ...tile.landcover] };
  deriveTerrainSemanticTilePacket(tile, joined);
  deriveTerrainSemanticTileContentHash(tile, joined, `classified:${key}`);
  if (terrainSemanticTileChecked(tile)) markTerrainSemanticTileChecked(joined);
  return joined;
}

interface Loadable {
  load(
    address: TerrainPyramidTileAddress,
    signal: AbortSignal,
  ): Promise<TerrainSemanticTile | undefined>;
}

/**
 * Wrap a semantic tile source so tiles finer than `options.level` carry their ancestor's classified
 * natural cover beneath their own land cover. `cover` loads the classified tiles (the package's
 * land-cover sidecar, at `options.level`); each ancestor is loaded once and shared by every
 * descendant, and a failed load leaves tiles as they are for 30 seconds before it is tried again.
 */
export function createClassifiedCoverTileEnricher<S extends Loadable>(
  cover: Loadable,
  options: TerrainClassifiedCoverOptions,
): (base: S) => S {
  const { level } = options;
  if (!Number.isInteger(level) || level < 0 || level > 30)
    throw new Error('Classified cover level must be an integer from 0 to 30');
  const classes = options.classes ?? CLASSIFIED_COVER_CLASSES;
  const buffer = options.buffer ?? 1 / 64;
  const cacheSize = Math.max(1, options.cacheSize ?? 16);
  const cache = new Map<string, Promise<TerrainClassifiedCover | undefined>>();
  const retryAfter = new Map<string, number>();
  const ancestor = (
    address: TerrainPyramidTileAddress,
  ): Promise<TerrainClassifiedCover | undefined> => {
    const factor = 2 ** (address.level - level);
    const from = { level, x: Math.floor(address.x / factor), z: Math.floor(address.z / factor) };
    const key = `${from.level}/${from.x}/${from.z}`;
    if ((retryAfter.get(key) ?? Number.POSITIVE_INFINITY) <= Date.now()) {
      cache.delete(key);
      retryAfter.delete(key);
    }
    let request = cache.get(key);
    if (request === undefined) {
      // Shared by every descendant, so one descendant's abort must not cancel it.
      request = cover
        .load(from, new AbortController().signal)
        .then((tile) => (tile ? prepareTerrainClassifiedCover(tile, from, classes) : undefined))
        .catch(() => {
          retryAfter.set(key, Date.now() + 30_000);
          return undefined;
        });
      cache.set(key, request);
      while (cache.size > cacheSize) {
        const oldest = cache.keys().next().value as string;
        cache.delete(oldest);
        retryAfter.delete(oldest);
      }
    } else {
      // Keep recently used ancestors: a moving camera reads one ancestor's descendants in runs.
      cache.delete(key);
      cache.set(key, request);
    }
    return request;
  };
  return (base) => ({
    ...base,
    async load(address: TerrainPyramidTileAddress, signal: AbortSignal) {
      if (address.level <= level || signal.aborted) return base.load(address, signal);
      const [tile, prepared] = await Promise.all([base.load(address, signal), ancestor(address)]);
      if (signal.aborted || tile === undefined || prepared === undefined) return tile;
      const features = terrainClassifiedCoverFor(prepared, address, buffer);
      return withTerrainClassifiedCover(
        tile,
        features,
        `${prepared.key}>${address.level}/${address.x}/${address.z}`,
      );
    },
  });
}
