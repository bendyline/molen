/**
 * Building detail: take a semantic tile's buildings and places from a finer vector level.
 *
 * Basemaps generalize buildings below their last zoom. Protomaps keeps almost none below zoom 15,
 * so a terrain tile that reads zoom 13 or 14 shows streets and trees but no houses. A host can ship
 * that last zoom separately, only where people look, as a building-detail sidecar. A feature tile
 * up to `maxDepth` levels coarser than the detail level then takes its buildings and places from
 * its descendants at that level; roads, water and land use stay as the tile had them.
 *
 * The composed tile keeps the contract of a real tile at the coarser level, drawn at the detail
 * level's precision. Every footprint appears once: whole, or, when it runs past the descendants'
 * clip buffers, as the union of its clipped copies, which ends exactly where a real tile at the
 * coarser level with a proportionally narrower buffer would end it. `buildingSourceLevel` on the
 * result names the level the footprints came from, so a renderer applying tile-edge ownership can
 * narrow its buffer by the same factor and neighbouring tiles still reach the same verdict.
 * Footprints without a source id cannot be matched across copies; each belongs to the descendant
 * holding its center. Descendants the sidecar lacks keep the coarse tile's own buildings in their
 * part of the tile, so coverage fades from detailed to generalized instead of leaving holes. A
 * descendant that cannot be read (the network, a server error) counts as one the sidecar lacks, and
 * `onMissing` reports it; failing the whole tile took its land cover and roads with it.
 *
 * A tile two or more levels coarser is drawn as distant massing, a few hundred shells, yet its 16
 * detail tiles would hand it every footprint of 25 km2: 134,000 in central Bogotá, each one
 * transformed, matched, cloned to the workers that paint and plant the tile, and held while it
 * shows. Such a tile takes only the largest buildings of each detail tile (`coarseBuildingLimit`,
 * by footprint x height, with every clipped copy of a chosen footprint) and carries the coverage
 * of all of them as `buildingCoverage`, so its ground still paves over where the city is dense.
 * One level coarser keeps every footprint: those tiles draw each building, as a stand-in at least.
 *
 * Composing runs where the tile is asked for, which for a page is its main thread, and a tile of
 * dense housing is tens of thousands of footprints. The source composes in steps
 * (`composeTerrainBuildingDetailSteps`) and lets a frame through every few milliseconds. In one
 * piece, a flight past Belém held single frames for 100 to 390 ms each time a coarser tile of the
 * city streamed in: the longest stalls of the flight.
 *
 * A composed tile is made on the page, so it came with no packet (semantic-packet.ts): it was cloned
 * whole to every worker it went to, and it and every tile derived from it was kept whole by each
 * layer that keeps tiles for rebuilds. For a 2.4 km tile of central Bogotá (36,700 footprints) a
 * clone took 200 ms of the page's thread, three or four times over, and the tile stayed as 40 MB of
 * objects while it showed. So it is packed as it is made, in steps too: less work than one clone
 * of it, and it then posts in a fraction of a millisecond and is kept as a tenth of the heap. The
 * layers that show a tile each ask for it, the ground's and the human features': they get one
 * tile, composed once.
 */

import polygonClipping, { type MultiPolygon, type Polygon } from 'polygon-clipping';
import { blurTerrainBuildingCoverage, TERRAIN_BUILDING_COVERAGE_SIZE } from './building-coverage';
import { polygonArea, polygonBounds } from './polygon';
import type { TerrainPyramidTileAddress } from './pyramid-types';
import { breathe } from './road-separation';
import { overzoomTerrainSemanticTile, type TerrainSemanticTileLoader } from './semantic-overzoom';
import { packTerrainSemanticTileSteps, rememberTerrainSemanticTilePacket } from './semantic-packet';
import {
  createEmptyTerrainSemanticTile,
  setTerrainSemanticTileContentHash,
  type TerrainBuildingFeature,
  type TerrainPoiFeature,
  type TerrainSemanticPoint,
  type TerrainSemanticPolygon,
  type TerrainSemanticRing,
  type TerrainSemanticTile,
  terrainSemanticTileContentHash,
} from './semantic-types';

/** How many levels coarser than the detail level a tile is composed from it, by default. */
export const TERRAIN_BUILDING_DETAIL_MAX_DEPTH = 2;

export interface TerrainBuildingDetailOptions {
  /** The level the detail sidecar serves (e.g. 15 for Protomaps). */
  level: number;
  /**
   * How many levels coarser than `level` a tile may be and still be composed from it (default 2:
   * a tile two levels up reads 16 detail tiles). Coarser tiles keep their own buildings.
   */
  maxDepth?: number;
  /** Recently loaded detail tiles kept for overlapping requests (default 48). */
  cacheSize?: number;
  /**
   * Most footprints those kept tiles hold between them (default 160,000), the newest always
   * kept: 48 tiles of an ordinary town are a few megabytes, 48 of central Bogotá (10,000
   * footprints each) were half a gigabyte of a page's heap.
   */
  cacheBuildings?: number;
  /**
   * Most buildings one detail tile gives a tile two or more levels coarser (default 256; the
   * largest by footprint x height). `Infinity` keeps every footprint, as before.
   */
  coarseBuildingLimit?: number;
  /**
   * A detail tile could not be read. The tiles over it are composed without it, keeping their own
   * buildings in its part as where the sidecar has no tile, and are not built again by the source:
   * a host that wants the detail back builds them again later (`createTerrainDetailRefresh`). The
   * failed read is not kept, so that rebuild reads the detail tile afresh.
   */
  onMissing?: (address: TerrainPyramidTileAddress, error: unknown) => void;
}

/** How a coarse tile is composed (see composeTerrainBuildingDetail). */
export interface ComposeTerrainBuildingDetailOptions {
  /**
   * Most buildings taken from each descendant, the largest by footprint x height; the composed
   * tile then carries `buildingCoverage` for all of them. Default: every building.
   */
  limitPerChild?: number;
}

/** One descendant at the detail level and its tile, or undefined where the sidecar has none. */
export interface TerrainBuildingDetailChild {
  x: number;
  z: number;
  tile: TerrainSemanticTile | undefined;
}

type Transform = (point: TerrainSemanticPoint) => TerrainSemanticPoint;

function transformRing(ring: TerrainSemanticRing, map: Transform): TerrainSemanticRing {
  return ring.map(map);
}

function transformPolygon(polygon: TerrainSemanticPolygon, map: Transform): TerrainSemanticPolygon {
  return polygon.holes !== undefined
    ? {
        outer: transformRing(polygon.outer, map),
        holes: polygon.holes.map((h) => transformRing(h, map)),
      }
    : { outer: transformRing(polygon.outer, map) };
}

function center(polygon: TerrainSemanticPolygon): TerrainSemanticPoint {
  const [minU, minV, maxU, maxV] = polygonBounds(polygon);
  return [(minU + maxU) / 2, (minV + maxV) / 2];
}

function inUnitSquare(point: TerrainSemanticPoint): boolean {
  return point[0] >= 0 && point[0] < 1 && point[1] >= 0 && point[1] < 1;
}

function sameRing(a: TerrainSemanticRing, b: TerrainSemanticRing): boolean {
  if (a.length !== b.length) return false;
  for (let index = 0; index < a.length; index++) {
    const p = a[index] as TerrainSemanticPoint;
    const q = b[index] as TerrainSemanticPoint;
    if (p[0] !== q[0] || p[1] !== q[1]) return false;
  }
  return true;
}

function samePolygons(
  a: readonly TerrainSemanticPolygon[],
  b: readonly TerrainSemanticPolygon[],
): boolean {
  if (a.length !== b.length) return false;
  return a.every((polygon, index) => {
    const other = b[index] as TerrainSemanticPolygon;
    const holes = polygon.holes ?? [];
    const otherHoles = other.holes ?? [];
    return (
      sameRing(polygon.outer, other.outer) &&
      holes.length === otherHoles.length &&
      holes.every((hole, hi) => sameRing(hole, otherHoles[hi] as TerrainSemanticRing))
    );
  });
}

function toClipping(polygons: readonly TerrainSemanticPolygon[]): MultiPolygon {
  return polygons.map(
    (polygon): Polygon => [
      polygon.outer.map((p): [number, number] => [p[0], p[1]]),
      ...(polygon.holes ?? []).map((hole) => hole.map((p): [number, number] => [p[0], p[1]])),
    ],
  );
}

function openRing(ring: ReadonlyArray<readonly [number, number]>): TerrainSemanticRing {
  const points = ring.map((p): TerrainSemanticPoint => [p[0], p[1]]);
  const first = points[0];
  const last = points[points.length - 1];
  if (points.length > 1 && first && last && first[0] === last[0] && first[1] === last[1])
    points.pop();
  return points;
}

/** The union of one footprint's clipped copies; the first copy alone if the union fails. */
function unionCopies(copies: readonly TerrainSemanticPolygon[][]): TerrainSemanticPolygon[] {
  const first = copies[0] as TerrainSemanticPolygon[];
  // Most footprints lie in one descendant: nothing to compare or unite.
  if (copies.length === 1 || copies.every((copy) => samePolygons(copy, first))) return first;
  try {
    const [head, ...rest] = copies.map(toClipping);
    const merged = polygonClipping.union(head as MultiPolygon, ...rest);
    const polygons = merged
      .map((polygon): TerrainSemanticPolygon => {
        const [outer, ...holes] = polygon.map(openRing);
        return holes.length > 0
          ? { outer: outer as TerrainSemanticRing, holes }
          : { outer: outer as TerrainSemanticRing };
      })
      .filter((polygon) => polygon.outer.length >= 3);
    return polygons.length > 0 ? polygons : first;
  } catch {
    // A malformed copy must not lose the building.
    return first;
  }
}

/** A footprint's weight in distant massing: its area by its height (3 m at least). */
function massing(feature: TerrainBuildingFeature): number {
  let area = 0;
  for (const polygon of feature.polygons) area += polygonArea(polygon);
  return area * Math.max(3, feature.height ?? (feature.levels ?? 2) * 3.2);
}

/**
 * Compose `base`'s buildings and places from its descendants at `detailLevel`. `children` lists
 * every descendant of `address` at that level (missing tiles as `tile: undefined`). With no
 * descendant present, `base` is returned unchanged.
 */
export function composeTerrainBuildingDetail(
  base: TerrainSemanticTile | undefined,
  address: TerrainPyramidTileAddress,
  detailLevel: number,
  children: readonly TerrainBuildingDetailChild[],
  options: ComposeTerrainBuildingDetailOptions = {},
): TerrainSemanticTile | undefined {
  const steps = composeTerrainBuildingDetailSteps(base, address, detailLevel, children, options);
  for (;;) {
    const step = steps.next();
    if (step.done === true) return step.value;
  }
}

/** Footprints a composition handles between two yields, and unions of clipped copies. */
const COMPOSE_STEP_FEATURES = 256;
const COMPOSE_STEP_UNIONS = 16;

/**
 * `composeTerrainBuildingDetail` in steps: it yields every few hundred footprints (a fraction of a
 * millisecond of work each time), so whoever runs it on a thread that also draws can stop between
 * steps to let a frame through. The result is the same.
 */
export function* composeTerrainBuildingDetailSteps(
  base: TerrainSemanticTile | undefined,
  address: TerrainPyramidTileAddress,
  detailLevel: number,
  children: readonly TerrainBuildingDetailChild[],
  options: ComposeTerrainBuildingDetailOptions = {},
): Generator<void, TerrainSemanticTile | undefined, void> {
  const depth = detailLevel - address.level;
  if (!Number.isSafeInteger(depth) || depth < 1) {
    throw new Error('building detail composes tiles coarser than the detail level');
  }
  const scale = 2 ** depth;
  const present = children.filter((child) => child.tile !== undefined);
  if (present.length === 0) return base;
  const covered = new Set<number>();
  for (const child of present) {
    const ox = child.x - address.x * scale;
    const oz = child.z - address.z * scale;
    if (ox < 0 || oz < 0 || ox >= scale || oz >= scale) {
      throw new Error('building detail child is not a descendant of the composed tile');
    }
    covered.add(oz * scale + ox);
  }
  // A coarse footprint or place stays where no detail tile covers its center.
  const uncovered = (point: TerrainSemanticPoint): boolean => {
    const ox = Math.min(scale - 1, Math.max(0, Math.floor(point[0] * scale)));
    const oz = Math.min(scale - 1, Math.max(0, Math.floor(point[1] * scale)));
    return !covered.has(oz * scale + ox);
  };

  // With a limit, a descendant holding more gives only its largest. A chosen footprint keeps
  // every clipped copy, whichever descendant holds it, so it is still whole after the union.
  const limit = options.limitPerChild ?? Number.POSITIVE_INFINITY;
  const limited = present.some(
    (child) => (child.tile as TerrainSemanticTile).buildings.length > limit,
  );
  const chosen = new Set<TerrainBuildingFeature>();
  const chosenIds = new Set<string>();
  let coverage: Float32Array | undefined;
  if (limited) {
    const size = TERRAIN_BUILDING_COVERAGE_SIZE;
    coverage = new Float32Array(size * size);
    for (const child of present) {
      const tile = child.tile as TerrainSemanticTile;
      const ox = child.x - address.x * scale;
      const oz = child.z - address.z * scale;
      // Every footprint counts toward coverage, in the cell holding its outline's mean point.
      for (const feature of tile.buildings)
        for (const polygon of feature.polygons) {
          const ring = polygon.outer;
          if (ring.length < 3) continue;
          let u = 0,
            v = 0;
          for (const point of ring) {
            u += point[0];
            v += point[1];
          }
          const col = Math.floor(((u / ring.length + ox) / scale) * size);
          const row = Math.floor(((v / ring.length + oz) / scale) * size);
          if (col < 0 || row < 0 || col >= size || row >= size) continue;
          coverage[row * size + col] =
            (coverage[row * size + col] as number) +
            (polygonArea(polygon) / (scale * scale)) * size * size;
        }
      const kept =
        tile.buildings.length > limit
          ? tile.buildings
              .map((feature, index) => ({ feature, index, weight: massing(feature) }))
              .sort((a, b) => b.weight - a.weight || a.index - b.index)
              .slice(0, Math.max(0, limit))
              .map((entry) => entry.feature)
          : tile.buildings;
      for (const feature of kept) {
        chosen.add(feature);
        if (feature.id !== undefined) chosenIds.add(`${feature.class ?? ''}|${feature.id}`);
      }
      yield;
    }
  }

  const matched = new Map<
    string,
    { feature: TerrainBuildingFeature; copies: TerrainSemanticPolygon[][] }
  >();
  const buildings: TerrainBuildingFeature[] = [];
  const pois: TerrainPoiFeature[] = [];
  for (const child of present) {
    const tile = child.tile as TerrainSemanticTile;
    const ox = child.x - address.x * scale;
    const oz = child.z - address.z * scale;
    const toParent: Transform = (p) => [(p[0] + ox) / scale, (p[1] + oz) / scale];
    let handled = 0;
    for (const feature of tile.buildings) {
      if (++handled % COMPOSE_STEP_FEATURES === 0) yield;
      const first = feature.polygons[0];
      if (first === undefined) continue;
      if (
        limited &&
        !chosen.has(feature) &&
        (feature.id === undefined || !chosenIds.has(`${feature.class ?? ''}|${feature.id}`))
      )
        continue;
      const polygons = feature.polygons.map((polygon) => transformPolygon(polygon, toParent));
      if (feature.id === undefined) {
        if (inUnitSquare(center(first))) buildings.push({ ...feature, polygons });
        continue;
      }
      const key = `${feature.class ?? ''}|${feature.id}`;
      const entry = matched.get(key);
      if (entry === undefined) matched.set(key, { feature, copies: [polygons] });
      else entry.copies.push(polygons);
    }
    for (const poi of tile.pois ?? []) {
      if (inUnitSquare(poi.point)) pois.push({ ...poi, point: toParent(poi.point) });
    }
    yield;
  }
  let merged = 0,
    united = 0;
  for (const { feature, copies } of matched.values()) {
    // A union of clipped copies is the slow one: a few to a step, against hundreds of the rest.
    if (copies.length > 1) united++;
    if (++merged % COMPOSE_STEP_FEATURES === 0 || united >= COMPOSE_STEP_UNIONS) {
      united = 0;
      yield;
    }
    buildings.push({ ...feature, polygons: unionCopies(copies) });
  }

  const tile = base ?? createEmptyTerrainSemanticTile();
  for (const feature of tile.buildings) {
    const first = feature.polygons[0];
    if (first !== undefined && uncovered(center(first))) buildings.push(feature);
  }
  for (const poi of tile.pois ?? []) {
    if (uncovered(poi.point)) pois.push(poi);
  }
  const complete = present.length === scale * scale;
  return {
    ...tile,
    buildings,
    ...(pois.length > 0 || tile.pois !== undefined ? { pois } : {}),
    buildingsGeneralized: complete ? false : tile.buildingsGeneralized === true,
    buildingSourceLevel: detailLevel,
    ...(coverage !== undefined
      ? {
          buildingCoverage: {
            size: TERRAIN_BUILDING_COVERAGE_SIZE,
            cells: Array.from(
              blurTerrainBuildingCoverage(coverage, TERRAIN_BUILDING_COVERAGE_SIZE),
            ),
          },
        }
      : {}),
  };
}

/** Milliseconds composing or packing works before it lets a frame through (see above). */
const COMPOSE_SLICE_MS = 4;

const clock = (): number => (typeof performance !== 'undefined' ? performance.now() : Date.now());

/**
 * Run `steps` to the end, pausing for the event loop after each `COMPOSE_SLICE_MS` of work.
 * Undefined once `signal` is aborted.
 */
async function runInSlices<T>(
  steps: Generator<void, T, void>,
  signal: Pick<AbortSignal, 'aborted'>,
): Promise<T | undefined> {
  let started = clock();
  for (;;) {
    const step = steps.next();
    if (step.done === true) return step.value;
    if (clock() - started < COMPOSE_SLICE_MS) continue;
    await breathe();
    if (signal.aborted) return undefined;
    started = clock();
  }
}

/**
 * A detailed tile's content hash, from its base's and its detail tiles' (when each has one): the
 * same parts at the same addresses make the same tile. Without one, the worldgen cache keyed
 * each detailed tile by serializing it whole, 5-15 ms of main thread per dense tile.
 */
function hashDerived(
  tile: TerrainSemanticTile,
  base: TerrainSemanticTile | undefined,
  parts: readonly (readonly [string, TerrainSemanticTile | undefined])[],
  address: TerrainPyramidTileAddress,
): void {
  const baseHash = base === undefined ? 'none' : terrainSemanticTileContentHash(base);
  if (baseHash === undefined) return;
  const hashes: string[] = [];
  for (const [at, part] of parts) {
    const hash = part === undefined ? '-' : terrainSemanticTileContentHash(part);
    if (hash === undefined) return;
    hashes.push(`${at}=${hash}`);
  }
  setTerrainSemanticTileContentHash(
    tile,
    `${baseHash}|detail>${address.level}/${address.x}/${address.z}:${hashes.join(';')}`,
  );
}

/** Replace a tile's buildings and places with those of a detail tile covering it (an ancestor or itself). */
function withDetailFrom(
  base: TerrainSemanticTile | undefined,
  detail: TerrainSemanticTile,
  from: TerrainPyramidTileAddress,
  to: TerrainPyramidTileAddress,
): TerrainSemanticTile {
  const rescaled = overzoomTerrainSemanticTile(detail, from, to);
  const tile = base ?? createEmptyTerrainSemanticTile();
  const { buildingSourceLevel: _level, ...rest } = tile;
  return {
    ...rest,
    buildings: rescaled.buildings,
    ...(rescaled.pois !== undefined ? { pois: rescaled.pois } : {}),
    buildingsGeneralized: false,
  };
}

/** Start a composition's work, for as long as one of its callers still waits. */
function composeFor(
  composition: Composition,
  make: (signal: Pick<AbortSignal, 'aborted'>) => Promise<TerrainSemanticTile | undefined>,
): Promise<TerrainSemanticTile | undefined> {
  const { waiters } = composition;
  const settle = (result: TerrainSemanticTile | undefined): void => {
    composition.work = undefined;
    waiters.clear();
    if (result !== undefined) composition.result = new WeakRef(result);
  };
  return make({
    get aborted() {
      for (const waiter of waiters) if (!waiter.aborted) return false;
      return true;
    },
  }).then(
    (result) => {
      settle(result);
      return result;
    },
    (error: unknown) => {
      settle(undefined);
      throw error;
    },
  );
}

/** A tile composed for whoever asks for it (`createBuildingDetailTerrainSemanticSource`). */
interface Composition {
  /** Its address, and which of its detail tiles were there. */
  of: string;
  /** While it is composed, and the callers waiting for it: it is stopped once none is left. */
  work: Promise<TerrainSemanticTile | undefined> | undefined;
  waiters: Set<AbortSignal>;
  /** Once composed, for as long as someone holds it. */
  result: WeakRef<TerrainSemanticTile> | undefined;
}

/**
 * Wrap a feature source so tiles within `maxDepth` levels of the detail level take their buildings
 * and places from `detail` (see the module comment). Tiles at or finer than the detail level take
 * them from the covering detail tile; coarser tiles, and tiles the sidecar does not cover, are
 * served by `base` unchanged.
 */
export function createBuildingDetailTerrainSemanticSource(
  base: TerrainSemanticTileLoader,
  detail: TerrainSemanticTileLoader,
  options: TerrainBuildingDetailOptions,
): TerrainSemanticTileLoader {
  const level = options.level;
  const maxDepth = options.maxDepth ?? TERRAIN_BUILDING_DETAIL_MAX_DEPTH;
  const cacheSize = options.cacheSize ?? 48;
  const coarseLimit = options.coarseBuildingLimit ?? 256;
  if (!(coarseLimit >= 0)) throw new RangeError('coarseBuildingLimit must not be negative');
  if (!Number.isSafeInteger(level) || level < 0)
    throw new RangeError('detail level must be a whole level');
  if (!Number.isSafeInteger(maxDepth) || maxDepth < 0)
    throw new RangeError('maxDepth must be a whole number of levels');
  // A detail tile serves every tile it lies under, so no single caller's signal may cancel it.
  const shared = new AbortController().signal;
  const cacheBuildings = options.cacheBuildings ?? 160_000;
  const cache = new Map<string, Promise<TerrainSemanticTile | undefined>>();
  // Footprints of each kept tile, once it has loaded, and their sum.
  const weights = new Map<string, number>();
  let kept = 0;
  const evict = (key: string): void => {
    cache.delete(key);
    kept -= weights.get(key) ?? 0;
    weights.delete(key);
  };
  const trim = (): void => {
    while (cache.size > cacheSize || (kept > cacheBuildings && cache.size > 1))
      evict(cache.keys().next().value as string);
  };
  const detailTile = (x: number, z: number): Promise<TerrainSemanticTile | undefined> => {
    const key = `${x}/${z}`;
    let request = cache.get(key);
    if (request !== undefined) {
      cache.delete(key);
      cache.set(key, request);
      return request;
    }
    const loading = detail.load({ level, x, z }, shared).then(
      (tile) => {
        // Still the kept request: count what it holds, and make room.
        if (cache.get(key) === loading && tile !== undefined) {
          weights.set(key, tile.buildings.length);
          kept += tile.buildings.length;
          trim();
        }
        return tile;
      },
      (error: unknown) => {
        if (cache.get(key) === loading) evict(key);
        throw error;
      },
    );
    request = loading;
    cache.set(key, request);
    trim();
    return request;
  };
  // A detail tile that fails to load is one the sidecar lacks, for this composition: the tile
  // still draws, with its own buildings there. Failing it whole left its land cover, roads and
  // trees unbuilt too, as bare ground, since land cover reads the same feature tiles.
  const detailOrNone = (x: number, z: number): Promise<TerrainSemanticTile | undefined> =>
    detailTile(x, z).catch((error: unknown) => {
      options.onMissing?.({ level, x, z }, error);
      return undefined;
    });
  /** By the feature tile each was composed from, which its source answers the same every time. */
  const compositions = new WeakMap<TerrainSemanticTile, Composition>();
  /**
   * The tile `make` composes from `tile`, made once for the callers that ask for it while it is
   * made or held. `make` answers undefined once the signal it is given is aborted.
   */
  const composeOnce = async (
    tile: TerrainSemanticTile | undefined,
    of: string,
    signal: AbortSignal,
    make: (signal: Pick<AbortSignal, 'aborted'>) => Promise<TerrainSemanticTile | undefined>,
  ): Promise<TerrainSemanticTile | undefined> => {
    if (tile === undefined) return make(signal);
    for (;;) {
      let composition = compositions.get(tile);
      if (composition === undefined || composition.of !== of) {
        composition = { of, work: undefined, waiters: new Set(), result: undefined };
        compositions.set(tile, composition);
      }
      const known = composition.result?.deref();
      if (known !== undefined) return known;
      composition.waiters.add(signal);
      composition.work ??= composeFor(composition, make);
      const result = await composition.work;
      if (signal.aborted) return undefined;
      if (result !== undefined) return result;
      // Stopped for want of a caller just before this one joined: made again.
    }
  };
  /** Compose, packed: see the module comment. */
  const packed = async (
    composed: TerrainSemanticTile,
    signal: Pick<AbortSignal, 'aborted'>,
  ): Promise<TerrainSemanticTile | undefined> => {
    const packet = await runInSlices(packTerrainSemanticTileSteps(composed), signal);
    if (packet === undefined) return undefined;
    rememberTerrainSemanticTilePacket(composed, packet);
    return composed;
  };
  return {
    async load(address, signal) {
      const depth = level - address.level;
      const at = `${address.level}/${address.x}/${address.z}`;
      if (depth > maxDepth) return base.load(address, signal);
      if (depth <= 0) {
        const scale = 2 ** -depth;
        const from = { level, x: Math.floor(address.x / scale), z: Math.floor(address.z / scale) };
        const [tile, covering] = await Promise.all([
          base.load(address, signal),
          detailOrNone(from.x, from.z),
        ]);
        if (signal.aborted) return undefined;
        if (covering === undefined) return tile;
        return composeOnce(tile, at, signal, (wanted) => {
          const detailed = withDetailFrom(tile, covering, from, address);
          hashDerived(detailed, tile, [[`${from.level}/${from.x}/${from.z}`, covering]], address);
          return packed(detailed, wanted);
        });
      }
      const scale = 2 ** depth;
      const requests: Array<Promise<TerrainBuildingDetailChild>> = [];
      for (let dz = 0; dz < scale; dz++) {
        for (let dx = 0; dx < scale; dx++) {
          const x = address.x * scale + dx;
          const z = address.z * scale + dz;
          requests.push(detailOrNone(x, z).then((tile) => ({ x, z, tile })));
        }
      }
      const [tile, children] = await Promise.all([
        base.load(address, signal),
        Promise.all(requests),
      ]);
      if (signal.aborted) return undefined;
      const present = children.map((child) => (child.tile === undefined ? '-' : '+')).join('');
      return composeOnce(tile, `${at}:${present}`, signal, async (wanted) => {
        const composed = await runInSlices(
          composeTerrainBuildingDetailSteps(
            tile,
            address,
            level,
            children,
            depth >= 2 && Number.isFinite(coarseLimit) ? { limitPerChild: coarseLimit } : {},
          ),
          wanted,
        );
        if (composed === undefined || composed === tile) return composed;
        hashDerived(
          composed,
          tile,
          children.map((child) => [`${level}/${child.x}/${child.z}`, child.tile]),
          address,
        );
        return packed(composed, wanted);
      });
    },
  };
}
