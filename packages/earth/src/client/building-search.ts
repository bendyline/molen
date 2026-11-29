/**
 * `view.findBuildings`: the buildings around a place, found before the map there has streamed.
 * Where `view.buildings` answers from the tiles on screen, this reads the terrain package's
 * building-detail tiles around the place itself (through the view's archive transport, so the byte
 * cache, and its semantic decoder, so the worker), surveys each (`surveyTileBuildings`: footprints,
 * plan areas, kept tags and the use the adapter's rules argue, the airport `terminal` among them),
 * and merges the pieces a tile edge cut by their map id. Tiles the view already has generated at
 * that level answer from the view instead, with their rooms and doors.
 *
 * Places are found in Web Mercator tile coordinates at the detail level (the package's XYZ
 * pyramid), so the answer does not depend on where the view's metric frame is anchored; distances
 * are measured on a local plane around the place asked about. Land use comes from the package's
 * feature tiles at their finest level, moved into each detail tile's frame.
 *
 * Related: buildings.ts (`view.buildings`, the hit shape), worldgen-earth's building-survey.ts,
 * earth-view.ts (wiring), terrain's `OpenTerrainPackageBuildingDetail`.
 */

import type {
  TerrainPyramidTileAddress,
  TerrainSemanticTile,
} from '@bendyline/molen-terrain/kernel';
import { type SurveyedBuilding, surveyTileBuildings } from '@bendyline/molen-worldgen-earth/client';
import {
  BUILDINGS_LIMIT,
  BUILDINGS_MAX_RADIUS,
  BUILDINGS_RADIUS,
  type EarthBuildingQuery,
} from './buildings';
import type { EarthBuildingHit } from './overrides';

/** A source of decoded semantic tiles at given addresses. */
export interface EarthTileSource {
  load(
    address: TerrainPyramidTileAddress,
    signal: AbortSignal,
  ): Promise<TerrainSemanticTile | undefined>;
}

/** What `findEarthBuildings` reads. */
export interface EarthBuildingSearchSource {
  /** The package's building-detail tiles (buildings and POIs) at their one level. */
  detail: EarthTileSource & { level: number };
  /** The package's feature tiles, for the land use under a building (their finest level is read). */
  features?: EarthTileSource & { maxLevel: number };
  /**
   * The view's own answer for the tiles it has generated at the detail level (with rooms and
   * doors), and whether it holds a tile at an address: those tiles are not read again.
   */
  resident?: {
    has(address: TerrainPyramidTileAddress): boolean;
    hits(query: EarthBuildingQuery): EarthBuildingHit[];
  };
}

/** `findEarthBuildings` options. */
export interface EarthBuildingSearchOptions {
  signal?: AbortSignal;
  /** Reject after this long (default 20 000 ms), frames or not. */
  timeoutMs?: number;
  /** Tiles read at once (default 4). */
  concurrency?: number;
}

/** Most detail tiles one search reads. */
const MAX_TILES = 64;
const EARTH_CIRCUMFERENCE = 40_075_016.686;
const RAD = Math.PI / 180;

const mercatorX = (longitude: number, level: number): number =>
  ((longitude + 180) / 360) * 2 ** level;
const mercatorY = (latitude: number, level: number): number => {
  const phi = Math.max(-85.05112878, Math.min(85.05112878, latitude)) * RAD;
  return ((1 - Math.log(Math.tan(phi) + 1 / Math.cos(phi)) / Math.PI) / 2) * 2 ** level;
};
const longitudeOf = (x: number, level: number): number => (x / 2 ** level) * 360 - 180;
const latitudeOf = (y: number, level: number): number =>
  Math.atan(Math.sinh(Math.PI * (1 - (2 * y) / 2 ** level))) / RAD;

function abortError(): Error {
  return typeof DOMException === 'function'
    ? new DOMException('findBuildings aborted', 'AbortError')
    : Object.assign(new Error('findBuildings aborted'), { name: 'AbortError' });
}
function timeoutError(ms: number): Error {
  const message = `findBuildings timed out after ${ms} ms`;
  return typeof DOMException === 'function'
    ? new DOMException(message, 'TimeoutError')
    : Object.assign(new Error(message), { name: 'TimeoutError' });
}

/** A building found on the tiles, in geographic terms, merged across tile edges. */
interface Found {
  hit: EarthBuildingHit;
  /** Area of the largest piece that argued its use. */
  usedArea: number;
}

/** Whether a hit matches a query's filters (as `WorldgenSemanticRenderers.buildingsNear`'s). */
function keeps(hit: EarthBuildingHit, query: EarthBuildingQuery): boolean {
  const match = query.match?.map((value) => value.toLowerCase());
  if (match !== undefined && match.length > 0) {
    const words = [hit.class, hit.use, ...(hit.kind === 'landmark' ? [hit.name] : [])].map((word) =>
      word?.toLowerCase(),
    );
    for (const [key, value] of Object.entries(hit.tags ?? {}))
      words.push(value.toLowerCase(), `${key}=${value}`.toLowerCase());
    if (!match.some((wanted) => words.includes(wanted))) return false;
  }
  if (query.minArea !== undefined && (hit.area ?? 0) < query.minArea) return false;
  if (query.enterable !== undefined && (hit.interior !== undefined) !== query.enterable)
    return false;
  return true;
}

/**
 * The buildings within `query.radius` (default 30 m, at most 2 km) of a place, read from the
 * building-detail tiles around it (see the file comment). Rejects on abort or after `timeoutMs`.
 */
export async function findEarthBuildings(
  source: EarthBuildingSearchSource,
  query: EarthBuildingQuery,
  options: EarthBuildingSearchOptions = {},
): Promise<EarthBuildingHit[]> {
  const timeoutMs = options.timeoutMs ?? 20_000;
  const controller = new AbortController();
  const outer = options.signal;
  if (outer?.aborted) throw abortError();
  let failure: Error | undefined;
  const stop = (error: Error): void => {
    failure ??= error;
    controller.abort();
  };
  const onAbort = (): void => stop(abortError());
  outer?.addEventListener('abort', onAbort, { once: true });
  const timer = Number.isFinite(timeoutMs)
    ? setTimeout(() => stop(timeoutError(timeoutMs)), Math.max(0, timeoutMs))
    : undefined;
  // Settles as soon as the search is called off, whatever a tile read is doing.
  const cancelled = new Promise<never>((_, reject) => {
    controller.signal.addEventListener('abort', () => reject(failure ?? abortError()), {
      once: true,
    });
  });
  cancelled.catch(() => undefined);
  try {
    return await Promise.race([search(source, query, controller.signal, options), cancelled]);
  } finally {
    if (timer !== undefined) clearTimeout(timer);
    outer?.removeEventListener('abort', onAbort);
    controller.abort();
  }
}

async function search(
  source: EarthBuildingSearchSource,
  query: EarthBuildingQuery,
  signal: AbortSignal,
  options: EarthBuildingSearchOptions,
): Promise<EarthBuildingHit[]> {
  const radius = Math.max(0, Math.min(BUILDINGS_MAX_RADIUS, query.radius ?? BUILDINGS_RADIUS));
  const level = source.detail.level;
  const { latitude, longitude } = query;
  // A local plane around the place, meters: east, south.
  const metersEast = 111_320 * Math.cos(latitude * RAD);
  const metersSouth = 110_574;
  const plane = (lon: number, lat: number): [number, number] => [
    (lon - longitude) * metersEast,
    -(lat - latitude) * metersSouth,
  ];
  const dLat = radius / metersSouth;
  const dLon = radius / Math.max(1, metersEast);
  const x0 = Math.floor(mercatorX(longitude - dLon, level));
  const x1 = Math.floor(mercatorX(longitude + dLon, level));
  const y0 = Math.floor(mercatorY(latitude + dLat, level));
  const y1 = Math.floor(mercatorY(latitude - dLat, level));
  const addresses: TerrainPyramidTileAddress[] = [];
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) addresses.push({ level, x, z: y });
  if (addresses.length > MAX_TILES)
    throw new RangeError(
      `findBuildings would read ${addresses.length} tiles; ask for a smaller radius`,
    );
  // The view's own answer for the tiles it has generated at this level.
  const found = new Map<string, Found>();
  const resident = source.resident;
  if (resident !== undefined)
    for (const hit of resident.hits({
      latitude,
      longitude,
      radius,
      limit: Number.MAX_SAFE_INTEGER,
    }))
      found.set(hit.id, { hit, usedArea: Number.POSITIVE_INFINITY });
  const wanted = addresses.filter((address) => resident?.has(address) !== true);
  // Land use from the feature tiles' finest level, once per tile there.
  const contexts = new Map<string, Promise<TerrainSemanticTile | undefined>>();
  const features = source.features;
  const contextOf = (address: TerrainPyramidTileAddress) => {
    if (features === undefined) return undefined;
    const shift = Math.max(0, level - features.maxLevel);
    const at = { level: level - shift, x: address.x >> shift, z: address.z >> shift };
    const key = `${at.level}/${at.x}/${at.z}`;
    let tile = contexts.get(key);
    if (tile === undefined) {
      tile = features.load(at, signal).catch(() => undefined);
      contexts.set(key, tile);
    }
    return { tile, shift, at };
  };
  const surveyed: Array<{ address: TerrainPyramidTileAddress; buildings: SurveyedBuilding[] }> = [];
  const queue = [...wanted];
  const worker = async (): Promise<void> => {
    for (let address = queue.shift(); address !== undefined; address = queue.shift()) {
      if (signal.aborted) return;
      const tile = await source.detail.load(address, signal);
      if (tile === undefined || signal.aborted) continue;
      const context = contextOf(address);
      const contextTile = await context?.tile;
      let landcover = tile.landcover;
      if (context !== undefined && contextTile !== undefined) {
        // The coarser tile's land use, in this tile's frame.
        const scale = 2 ** context.shift;
        const offsetU = address.x - context.at.x * scale;
        const offsetV = address.z - context.at.z * scale;
        const move = (ring: readonly (readonly number[])[]): [number, number][] =>
          ring.map((point) => [
            (point[0] ?? 0) * scale - offsetU,
            (point[1] ?? 0) * scale - offsetV,
          ]);
        landcover = contextTile.landcover.map((feature) => ({
          ...feature,
          polygons: feature.polygons.map((polygon) => ({
            outer: move(polygon.outer),
            ...(polygon.holes !== undefined ? { holes: polygon.holes.map(move) } : {}),
          })),
        }));
      }
      const middle = latitudeOf(address.z + 0.5, level);
      const tileSize = (EARTH_CIRCUMFERENCE * Math.cos(middle * RAD)) / 2 ** level;
      surveyed.push({ address, buildings: surveyTileBuildings(tile, { tileSize, landcover }) });
    }
  };
  await Promise.all(
    Array.from({ length: Math.max(1, Math.min(8, options.concurrency ?? 4)) }, () => worker()),
  );
  if (signal.aborted) return [];
  for (const { address, buildings } of surveyed) {
    const geo = ([u, v]: readonly [number, number]): [number, number] => [
      longitudeOf(address.x + u, level),
      latitudeOf(address.z + v, level),
    ];
    for (const building of buildings) {
      const id = building.mapped ? building.id : `${level}/${address.x}/${address.z}${building.id}`;
      const outlines = building.outlines.map((ring) => ring.map(geo));
      const [west, north] = geo([building.bounds[0], building.bounds[1]]);
      const [east, south] = geo([building.bounds[2], building.bounds[3]]);
      const distance = distanceTo(outlines, plane);
      const known = found.get(id);
      if (known !== undefined) {
        // Generated by the view: its answer stands. Else another piece of the same building.
        if (known.usedArea === Number.POSITIVE_INFINITY) continue;
        const hit = known.hit;
        hit.outlines.push(...outlines);
        hit.bounds = [
          Math.min(hit.bounds[0], west),
          Math.min(hit.bounds[1], south),
          Math.max(hit.bounds[2], east),
          Math.max(hit.bounds[3], north),
        ];
        hit.distance = Math.min(hit.distance, distance);
        hit.area = (hit.area ?? 0) + building.area;
        if (building.use !== undefined && building.area > known.usedArea) {
          hit.use = building.use;
          known.usedArea = building.area;
        }
        continue;
      }
      found.set(id, {
        hit: {
          kind: 'building',
          id,
          ...(building.name !== undefined ? { name: building.name } : {}),
          ...(building.class !== undefined ? { class: building.class } : {}),
          outlines,
          bounds: [west, south, east, north],
          ...(building.height !== undefined ? { height: building.height } : {}),
          ...(building.levels !== undefined ? { levels: building.levels } : {}),
          distance,
          area: building.area,
          ...(building.tags !== undefined ? { tags: building.tags } : {}),
          ...(building.use !== undefined ? { use: building.use } : {}),
        },
        usedArea: building.use !== undefined ? building.area : 0,
      });
    }
  }
  const kept = [...found.values()]
    .map(({ hit }) => hit)
    .filter((hit) => hit.distance <= radius && keeps(hit, query))
    .sort(
      (a, b) =>
        (query.sort === 'area' ? (b.area ?? 0) - (a.area ?? 0) : 0) ||
        a.distance - b.distance ||
        (a.area ?? 0) - (b.area ?? 0),
    );
  return kept.slice(0, Math.max(0, Math.floor(query.limit ?? BUILDINGS_LIMIT)));
}

/** Meters from the origin of `plane` to the nearest wall of the outlines; 0 inside one. */
function distanceTo(
  outlines: readonly (readonly [number, number])[][],
  plane: (longitude: number, latitude: number) => [number, number],
): number {
  let distance = Number.POSITIVE_INFINITY;
  for (const outline of outlines) {
    const ring = outline.map(([lon, lat]) => plane(lon, lat));
    let inside = false;
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const [xi, zi] = ring[i] as [number, number];
      const [xj, zj] = ring[j] as [number, number];
      if (zi > 0 !== zj > 0 && 0 < ((xj - xi) * (0 - zi)) / (zj - zi) + xi) inside = !inside;
      const dx = xj - xi;
      const dz = zj - zi;
      const length = dx * dx + dz * dz;
      const t = length > 0 ? Math.max(0, Math.min(1, (-xi * dx - zi * dz) / length)) : 0;
      distance = Math.min(distance, Math.hypot(xi + t * dx, zi + t * dz));
    }
    if (inside) return 0;
  }
  return distance;
}
