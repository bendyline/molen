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
 * The classification is generalized as well as coarse, and its polygons stop short of the real
 * coast: at zoom 7 the Waimānalo lowland and the whole Makapuʻu headland on Oʻahu, up to 6 km of
 * land, lay outside every polygon, and were drawn as the region's bare open ground beside forest
 * on a dead-straight line. So land no classified polygon covers takes the class of the nearest one
 * within `fill.reach` (`terrainClassifiedFillFor`): a grid of cells over the tile, each cell on
 * land (not in the tile's water) and outside every classified polygon named by the nearest, a
 * natural class carried down only if that polygon's is one. The fill lies beneath the clipped
 * classification, so every polygon still wins where it lies.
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
 * - The fill reads the tile's own water to keep off the sea and lakes. A tile loaded without its
 *   water fills to the coast's generalized line, under water the ground cut hides anyway.
 * - The nearest polygon decides even when its class is not carried: land beside a classified town
 *   or farmland stays unnamed, as it was, rather than taking a forest farther off.
 *
 * Related: mvt-semantic-decoder.ts (tagging), semantic-overzoom.ts (the same rescale and clip),
 * agriculture-client.ts (the enricher pattern), package-semantic-client.ts (wiring).
 */

import { polygonBounds, polygonPointTest, type TerrainSemanticBounds } from './polygon';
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
  /**
   * Name land the generalized classification leaves out by its nearest polygon (default on, see
   * `terrainClassifiedFillFor`); `false` leaves it unnamed.
   */
  fill?: false | TerrainClassifiedFillOptions;
}

/** How far the classification reaches into land it leaves out, and how finely. */
export interface TerrainClassifiedFillOptions {
  /**
   * Farthest a polygon names land from, in the classified tile's units (default 1/32: about 10 km
   * at the equator for zoom 7, the widest gap the Protomaps cover leaves along coasts).
   */
  reach?: number;
  /** Cells across a descendant tile (default 16, from 2 to 64). */
  cells?: number;
}

const DEFAULT_FILL_REACH = 1 / 32;
const DEFAULT_FILL_CELLS = 16;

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
  /**
   * The tile's other classified polygons (classes not carried down: farmland, built-up ground),
   * for the fill: land they cover is named, and land nearest them stays unnamed.
   */
  others: PreparedPolygon[];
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
  const others: PreparedPolygon[] = [];
  for (const feature of tile.landcover) {
    if (feature.evidence !== 'classified') continue;
    const { polygons, ...rest } = feature;
    const prepared = polygons
      .filter((polygon) => polygon.outer.length >= 3)
      .map((polygon) => ({ polygon, bounds: polygonBounds(polygon) }));
    if (!wanted.has(feature.class)) others.push(...prepared);
    else if (prepared.length > 0) features.push({ feature: rest, polygons: prepared });
  }
  if (features.length === 0) return undefined;
  const hash = terrainSemanticTileContentHash(tile);
  return {
    address: { ...address },
    key: `${hash ?? `${address.level}/${address.x}/${address.z}`}:${[...wanted].sort().join(',')}`,
    features,
    others,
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

/** Squared distance from a point to a segment. */
function segmentDistanceSquared(
  px: number,
  py: number,
  ax: number,
  ay: number,
  bx: number,
  by: number,
): number {
  const dx = bx - ax;
  const dy = by - ay;
  const length = dx * dx + dy * dy;
  const t = length > 0 ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / length)) : 0;
  const ex = ax + dx * t - px;
  const ey = ay + dy * t - py;
  return ex * ex + ey * ey;
}

/** Squared distance from a point outside `polygon` to its edges, holes' included. */
function edgeDistanceSquared(point: [number, number], polygon: TerrainSemanticPolygon): number {
  let best = Number.POSITIVE_INFINITY;
  for (const ring of [polygon.outer, ...(polygon.holes ?? [])]) {
    for (let index = 0, previous = ring.length - 1; index < ring.length; previous = index++) {
      const a = ring[previous] as [number, number];
      const b = ring[index] as [number, number];
      const distance = segmentDistanceSquared(point[0], point[1], a[0], a[1], b[0], b[1]);
      if (distance < best) best = distance;
    }
  }
  return best;
}

/** A polygon clipped to `box`, holes and all; undefined when nothing of it is inside. */
function clipPolygon(
  polygon: TerrainSemanticPolygon,
  box: TerrainSemanticBounds,
): TerrainSemanticPolygon | undefined {
  const outer = clipTerrainSemanticRing(polygon.outer, box);
  if (outer.length < 3) return undefined;
  const holes = (polygon.holes ?? [])
    .map((hole) => clipTerrainSemanticRing(hole, box))
    .filter((hole) => hole.length >= 3);
  return holes.length > 0 ? { outer, holes } : { outer };
}

const overlaps = (a: TerrainSemanticBounds, b: TerrainSemanticBounds): boolean =>
  a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1];

/**
 * The land of `to` (a descendant of `cover`'s tile) that the generalized classification leaves out,
 * named by its nearest classified polygon: each of `cells` × `cells` cells whose middle lies
 * outside every classified polygon and outside `water` (the descendant's own water features, in its
 * `[u, v]`) takes the class of the nearest polygon within `reach` (classified-tile units), when
 * that polygon's class is carried down. Runs of a class along a row are joined; the features are
 * in the descendant's `[u, v]`, the outermost cells reaching `buffer` past its edges as clipped
 * cover does, with `evidence: 'classified'`. Empty when every cell is named, wet or out of reach.
 */
export function terrainClassifiedFillFor(
  cover: TerrainClassifiedCover,
  to: TerrainPyramidTileAddress,
  water: TerrainSemanticTile['water'] = [],
  options: TerrainClassifiedFillOptions = {},
  buffer: number = 1 / 64,
): TerrainLandcoverFeature[] {
  const from = cover.address;
  const depth = to.level - from.level;
  if (!Number.isSafeInteger(depth) || depth <= 0) return [];
  const scale = 2 ** depth;
  const ox = to.x - from.x * scale;
  const oy = to.z - from.z * scale;
  if (ox < 0 || oy < 0 || ox >= scale || oy >= scale) return [];
  const reach = options.reach ?? DEFAULT_FILL_REACH;
  if (!(reach > 0)) return [];
  const cells = Math.max(2, Math.min(64, Math.round(options.cells ?? DEFAULT_FILL_CELLS)));
  // The tile, and the reach round it, in the classified tile's units.
  const tile: TerrainSemanticBounds = [ox / scale, oy / scale, (ox + 1) / scale, (oy + 1) / scale];
  const near: TerrainSemanticBounds = [
    tile[0] - reach,
    tile[1] - reach,
    tile[2] + reach,
    tile[3] + reach,
  ];
  // Every classified polygon that could name a cell, clipped to the reach round the tile (the
  // nearest point of a polygon within reach of a cell lies inside it, so the clip changes no
  // answer), each with the class it carries down (undefined: one that is not carried).
  const candidates: Array<{
    polygon: TerrainSemanticPolygon;
    bounds: TerrainSemanticBounds;
    inside: (point: [number, number]) => boolean;
    class: string | undefined;
  }> = [];
  const add = (prepared: PreparedPolygon, kind: string | undefined) => {
    if (!overlaps(prepared.bounds, near)) return;
    const clipped = clipPolygon(prepared.polygon, near);
    if (clipped === undefined) return;
    candidates.push({
      polygon: clipped,
      bounds: polygonBounds(clipped),
      // Asked at every cell: long rings by band (a zoom-7 forest is thousands of points).
      inside: polygonPointTest(clipped),
      class: kind,
    });
  };
  for (const { feature, polygons } of cover.features)
    for (const polygon of polygons) add(polygon, feature.class);
  for (const polygon of cover.others) add(polygon, undefined);
  if (!candidates.some((candidate) => candidate.class !== undefined)) return [];
  const wet = water
    .flatMap((feature) => feature.polygons ?? [])
    .map((polygon) => ({ bounds: polygonBounds(polygon), inside: polygonPointTest(polygon) }));
  const within = (bounds: TerrainSemanticBounds, x: number, y: number): boolean =>
    x >= bounds[0] && x <= bounds[2] && y >= bounds[1] && y <= bounds[3];
  const reachSquared = reach * reach;
  const named: Array<string | undefined> = new Array(cells * cells);
  let any = false;
  for (let row = 0; row < cells; row++) {
    for (let column = 0; column < cells; column++) {
      const u = (column + 0.5) / cells;
      const v = (row + 0.5) / cells;
      if (wet.some((pool) => within(pool.bounds, u, v) && pool.inside([u, v]))) continue;
      const point: [number, number] = [(ox + u) / scale, (oy + v) / scale];
      if (
        candidates.some(
          (candidate) => within(candidate.bounds, point[0], point[1]) && candidate.inside(point),
        )
      )
        continue;
      let best = reachSquared;
      let kind: string | undefined;
      for (const candidate of candidates) {
        // No point of a polygon is nearer than its bounds.
        const bx = Math.max(candidate.bounds[0] - point[0], 0, point[0] - candidate.bounds[2]);
        const by = Math.max(candidate.bounds[1] - point[1], 0, point[1] - candidate.bounds[3]);
        if (bx * bx + by * by > best) continue;
        const distance = edgeDistanceSquared(point, candidate.polygon);
        if (distance <= best) {
          best = distance;
          kind = candidate.class;
        }
      }
      if (kind === undefined) continue;
      named[row * cells + column] = kind;
      any = true;
    }
  }
  if (!any) return [];
  // Join each row's runs of one class into a rectangle; one feature a class.
  const edge = (index: number): number =>
    index === 0 ? -buffer : index === cells ? 1 + buffer : index / cells;
  const byClass = new Map<string, TerrainSemanticPolygon[]>();
  for (let row = 0; row < cells; row++) {
    let column = 0;
    while (column < cells) {
      const kind = named[row * cells + column];
      let end = column + 1;
      while (end < cells && named[row * cells + end] === kind) end++;
      if (kind !== undefined) {
        const [u0, u1, v0, v1] = [edge(column), edge(end), edge(row), edge(row + 1)];
        const polygons = byClass.get(kind) ?? [];
        polygons.push({
          outer: [
            [u0, v0],
            [u1, v0],
            [u1, v1],
            [u0, v1],
          ],
        });
        byClass.set(kind, polygons);
      }
      column = end;
    }
  }
  const template = new Map(cover.features.map(({ feature }) => [feature.class, feature]));
  return [...byClass].map(([kind, polygons]) => ({
    ...(template.get(kind) ?? { class: kind, evidence: 'classified' as const }),
    id: `classified-fill:${kind}`,
    polygons,
  }));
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
  const fill = options.fill === false ? undefined : (options.fill ?? {});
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
      // The fill goes beneath the clipped classification: every polygon wins where it lies.
      const features = [
        ...(fill !== undefined
          ? terrainClassifiedFillFor(prepared, address, tile.water, fill, buffer)
          : []),
        ...terrainClassifiedCoverFor(prepared, address, buffer),
      ];
      return withTerrainClassifiedCover(
        tile,
        features,
        `${prepared.key}>${address.level}/${address.x}/${address.z}`,
      );
    },
  });
}
