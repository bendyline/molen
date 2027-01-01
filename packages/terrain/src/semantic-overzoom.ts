/**
 * Semantic overzoom: serve a terrain tile finer than its semantic sidecar from the nearest
 * ancestor semantic tile, rescaled and clipped to the finer tile.
 *
 * Vector sidecars commonly stop short of the terrain's finest level (Protomaps planet builds end
 * at zoom 15, many hosts' archives at 13 or 14), while the terrain keeps refining near the
 * camera. Without overzoom the finest terrain tiles carry no water, roads or buildings. Semantic
 * geometry is normalized tile-local `[u, v]`, so an ancestor `d` levels up maps onto a descendant
 * by `u' = u·2^d − ox`, `v' = v·2^d − oy`. Lines and areas are then clipped to the descendant
 * (plus a small buffer, as decoders keep); buildings and points are kept by the descendant that
 * holds their anchor, so each appears exactly once.
 *
 * The same serves a tile the sidecar lacks at a level it does carry. An archive cut to an area
 * keeps every tile that touches it, so its coarse tiles reach past the edge and their finer
 * descendants there do not exist (a regional extract's zoom-12 tile runs kilometers beyond its
 * box). Read as tiles with nothing in them, they replaced the coarse tile's water, land cover and
 * roads with bare ground as the camera came near.
 *
 * A descendant is cut from the whole ancestor, and sixteen descendants two levels down each read
 * all of it, on the page as well as in workers. So nothing is allocated for geometry a descendant
 * does not keep: points are rescaled as numbers and only kept ones become arrays. Rescaling every
 * point of every feature first made 500 MB of short-lived arrays in a flight's first 14 seconds,
 * which WebKit's collector let stand as real memory on a phone.
 */

import { polygonBounds } from './polygon';
import { clipPolygonToBox } from './polygon-box-clip';
import { type TerrainPyramidTileAddress, terrainPyramidAncestor } from './pyramid-types';
import { deriveOverzoomTerrainSemanticTilePacket } from './semantic-packet';
import type {
  TerrainSemanticLine,
  TerrainSemanticPoint,
  TerrainSemanticPolygon,
  TerrainSemanticRing,
  TerrainSemanticTile,
} from './semantic-types';

export interface TerrainSemanticOverzoomOptions {
  /** Clip margin around the descendant in tile units (default 1/64, about one road width). */
  buffer?: number;
}

type Box = [minU: number, minV: number, maxU: number, maxV: number];

/** Clip margin of mapped cliffs, in tile units: how far past the edge one still matters. */
const CLIFF_BUFFER = 1 / 8;

function transformPoint(point: TerrainSemanticPoint, scale: number, ox: number, oy: number) {
  return [point[0] * scale - ox, point[1] * scale - oy] as TerrainSemanticPoint;
}

/**
 * Liang–Barsky clip of every segment of `line`, rescaled by `u' = u·scale − ox`,
 * `v' = v·scale − oy`; consecutive kept segments join into one line. Pieces are appended to `out`.
 */
function clipRescaledLine(
  line: TerrainSemanticLine,
  scale: number,
  ox: number,
  oy: number,
  box: Box,
  out: TerrainSemanticLine[],
): void {
  const minU = box[0];
  const minV = box[1];
  const maxU = box[2];
  const maxV = box[3];
  let current: TerrainSemanticLine | undefined;
  if (line.length < 2) return;
  const first = line[0] as TerrainSemanticPoint;
  let bx = first[0] * scale - ox;
  let by = first[1] * scale - oy;
  for (let index = 0; index + 1 < line.length; index++) {
    const ax = bx;
    const ay = by;
    const next = line[index + 1] as TerrainSemanticPoint;
    bx = next[0] * scale - ox;
    by = next[1] * scale - oy;
    const dx = bx - ax;
    const dy = by - ay;
    let t0 = 0;
    let t1 = 1;
    let inside = true;
    // The four edges in turn, as (p, q): (−dx, ax − minU), (dx, maxU − ax), (−dy, ay − minV),
    // (dy, maxV − ay). Written out: an array of pairs a segment was most of the clip's garbage.
    if (dx === 0) {
      if (ax - minU < 0 || maxU - ax < 0) inside = false;
    } else {
      const ta = (ax - minU) / -dx;
      const tb = (maxU - ax) / dx;
      if (dx > 0) {
        t0 = Math.max(t0, ta);
        t1 = Math.min(t1, tb);
      } else {
        t1 = Math.min(t1, ta);
        t0 = Math.max(t0, tb);
      }
    }
    if (dy === 0) {
      if (ay - minV < 0 || maxV - ay < 0) inside = false;
    } else {
      const ta = (ay - minV) / -dy;
      const tb = (maxV - ay) / dy;
      if (dy > 0) {
        t0 = Math.max(t0, ta);
        t1 = Math.min(t1, tb);
      } else {
        t1 = Math.min(t1, ta);
        t0 = Math.max(t0, tb);
      }
    }
    if (!inside || t0 > t1) {
      current = undefined;
      continue;
    }
    if (current === undefined || t0 > 0) {
      current = [[ax + dx * t0, ay + dy * t0]];
      out.push(current);
    }
    current.push([ax + dx * t1, ay + dy * t1]);
    if (t1 < 1) current = undefined;
  }
}

/** Liang–Barsky clip of every segment; consecutive kept segments join into one line. */
export function clipTerrainSemanticLine(
  line: TerrainSemanticLine,
  box: Box,
): TerrainSemanticLine[] {
  const out: TerrainSemanticLine[] = [];
  clipRescaledLine(line, 1, 0, 0, box, out);
  return out;
}

/** Sutherland–Hodgman clip of a ring against an axis-aligned box. */
export function clipTerrainSemanticRing(ring: TerrainSemanticRing, box: Box): TerrainSemanticRing {
  let points = ring;
  const edges: Array<[axis: 0 | 1, limit: number, keepAbove: boolean]> = [
    [0, box[0], true],
    [0, box[2], false],
    [1, box[1], true],
    [1, box[3], false],
  ];
  for (const [axis, limit, keepAbove] of edges) {
    if (points.length === 0) break;
    const inside = (point: TerrainSemanticPoint) =>
      keepAbove ? point[axis] >= limit : point[axis] <= limit;
    const next: TerrainSemanticRing = [];
    for (let index = 0; index < points.length; index++) {
      const a = points[index] as TerrainSemanticPoint;
      const b = points[(index + 1) % points.length] as TerrainSemanticPoint;
      const aIn = inside(a);
      const bIn = inside(b);
      if (aIn) next.push(a);
      if (aIn !== bIn) {
        const t = (limit - a[axis]) / (b[axis] - a[axis]);
        next.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
      }
    }
    points = next;
  }
  return points;
}

function ringArea(ring: TerrainSemanticRing): number {
  let area = 0;
  for (let index = 0; index < ring.length; index++) {
    const a = ring[index] as TerrainSemanticPoint;
    const b = ring[(index + 1) % ring.length] as TerrainSemanticPoint;
    area += a[0] * b[1] - b[0] * a[1];
  }
  return Math.abs(area) / 2;
}

const MIN_AREA = 1e-9;

/** Where a rescaled ring lies against the box: wholly outside, wholly inside, or across its edge. */
function ringAgainstBox(
  ring: TerrainSemanticRing,
  scale: number,
  ox: number,
  oy: number,
  box: Box,
): 'outside' | 'inside' | 'across' {
  let minU = Number.POSITIVE_INFINITY;
  let minV = Number.POSITIVE_INFINITY;
  let maxU = Number.NEGATIVE_INFINITY;
  let maxV = Number.NEGATIVE_INFINITY;
  for (let index = 0; index < ring.length; index++) {
    const point = ring[index] as TerrainSemanticPoint;
    const u = point[0] * scale - ox;
    const v = point[1] * scale - oy;
    if (u < minU) minU = u;
    if (u > maxU) maxU = u;
    if (v < minV) minV = v;
    if (v > maxV) maxV = v;
  }
  if (maxU < box[0] || minU > box[2] || maxV < box[1] || minV > box[3]) return 'outside';
  return minU >= box[0] && maxU <= box[2] && minV >= box[1] && maxV <= box[3] ? 'inside' : 'across';
}

function rescaleRing(
  ring: TerrainSemanticRing,
  scale: number,
  ox: number,
  oy: number,
): TerrainSemanticRing {
  const out: TerrainSemanticRing = new Array(ring.length);
  for (let index = 0; index < ring.length; index++)
    out[index] = transformPoint(ring[index] as TerrainSemanticPoint, scale, ox, oy);
  return out;
}

/**
 * A polygon rescaled and clipped to the box, appended to `out`. One the box's edge cuts is joined
 * along that edge (see polygon-box-clip.ts), and may come out as several.
 */
function clipRescaledPolygon(
  polygon: TerrainSemanticPolygon,
  scale: number,
  ox: number,
  oy: number,
  box: Box,
  out: TerrainSemanticPolygon[],
): void {
  const where = ringAgainstBox(polygon.outer, scale, ox, oy, box);
  if (where === 'outside') return;
  const holes = polygon.holes?.filter(
    (hole) => ringAgainstBox(hole, scale, ox, oy, box) !== 'outside',
  );
  const near = transformPolygon(
    holes !== undefined && holes.length > 0
      ? { outer: polygon.outer, holes }
      : { outer: polygon.outer },
    scale,
    ox,
    oy,
  );
  if (where === 'across') {
    for (const piece of clipPolygonToBox(near, box)) out.push(piece);
  } else if (ringArea(near.outer) >= MIN_AREA) {
    const kept = near.holes?.filter((hole) => ringArea(hole) >= MIN_AREA) ?? [];
    out.push(kept.length > 0 ? { outer: near.outer, holes: kept } : { outer: near.outer });
  }
}

function transformPolygon(
  polygon: TerrainSemanticPolygon,
  scale: number,
  ox: number,
  oy: number,
): TerrainSemanticPolygon {
  return polygon.holes !== undefined
    ? {
        outer: rescaleRing(polygon.outer, scale, ox, oy),
        holes: polygon.holes.map((hole) => rescaleRing(hole, scale, ox, oy)),
      }
    : { outer: rescaleRing(polygon.outer, scale, ox, oy) };
}

/**
 * Re-express an ancestor's semantic tile for one of its descendants. `from` must be an ancestor of
 * (or equal to) `to`.
 */
export function overzoomTerrainSemanticTile(
  tile: TerrainSemanticTile,
  from: TerrainPyramidTileAddress,
  to: TerrainPyramidTileAddress,
  options: TerrainSemanticOverzoomOptions = {},
): TerrainSemanticTile {
  const depth = to.level - from.level;
  if (!Number.isSafeInteger(depth) || depth < 0) {
    throw new Error('semantic overzoom needs an ancestor tile at or above the requested level');
  }
  const scale = 2 ** depth;
  const ox = to.x - from.x * scale;
  const oy = to.z - from.z * scale;
  if (ox < 0 || oy < 0 || ox >= scale || oy >= scale) {
    throw new Error('semantic overzoom source is not an ancestor of the requested tile');
  }
  if (depth === 0) return tile;
  const buffer = options.buffer ?? 1 / 64;
  const box: Box = [-buffer, -buffer, 1 + buffer, 1 + buffer];
  const areas = (polygons: readonly TerrainSemanticPolygon[]): TerrainSemanticPolygon[] => {
    const kept: TerrainSemanticPolygon[] = [];
    for (const polygon of polygons) clipRescaledPolygon(polygon, scale, ox, oy, box, kept);
    return kept;
  };
  const lines = (list: readonly TerrainSemanticLine[]): TerrainSemanticLine[] => {
    const kept: TerrainSemanticLine[] = [];
    for (const line of list) clipRescaledLine(line, scale, ox, oy, box, kept);
    return kept;
  };

  const landcover = tile.landcover.flatMap((feature) => {
    const polygons = areas(feature.polygons);
    return polygons.length > 0 ? [{ ...feature, polygons }] : [];
  });
  const water = tile.water.flatMap((feature) => {
    const polygons = feature.polygons !== undefined ? areas(feature.polygons) : undefined;
    const waterLines = feature.lines !== undefined ? lines(feature.lines) : undefined;
    if ((polygons?.length ?? 0) === 0 && (waterLines?.length ?? 0) === 0) return [];
    const { polygons: _polygons, lines: _lines, ...rest } = feature;
    return [
      {
        ...rest,
        ...(polygons !== undefined && polygons.length > 0 ? { polygons } : {}),
        ...(waterLines !== undefined && waterLines.length > 0 ? { lines: waterLines } : {}),
      },
    ];
  });
  const transportation = tile.transportation.flatMap((feature) => {
    const clipped = lines(feature.lines);
    return clipped.length > 0
      ? [
          {
            ...feature,
            lines: clipped,
            ...(feature.bridgeApproachProfile
              ? {
                  bridgeApproachProfile: feature.bridgeApproachProfile.map((sample) => ({
                    ...sample,
                    point: transformPoint(sample.point, scale, ox, oy),
                  })),
                }
              : {}),
            ...(feature.bridgeConnections
              ? {
                  bridgeConnections: feature.bridgeConnections.map((connection) => ({
                    ...connection,
                    point: transformPoint(connection.point, scale, ox, oy),
                  })),
                }
              : {}),
          },
        ]
      : [];
  });
  // A building belongs to the one descendant holding its footprint's center: never cut, never
  // drawn twice.
  // Decided from the footprint's own bounds, rescaled (a power of two and a shift keep a
  // minimum the minimum), so only the descendant that keeps a building copies its polygons.
  const buildings: TerrainSemanticTile['buildings'] = [];
  for (const feature of tile.buildings) {
    const first = feature.polygons[0];
    if (first === undefined) continue;
    const [minU, minV, maxU, maxV] = polygonBounds(first);
    const u = (minU * scale - ox + (maxU * scale - ox)) / 2;
    const v = (minV * scale - oy + (maxV * scale - oy)) / 2;
    if (!(u >= 0 && u < 1 && v >= 0 && v < 1)) continue;
    buildings.push({
      ...feature,
      polygons: feature.polygons.map((polygon) => transformPolygon(polygon, scale, ox, oy)),
    });
  }
  const heldPoint = (point: TerrainSemanticPoint): TerrainSemanticPoint | undefined => {
    const u = point[0] * scale - ox;
    const v = point[1] * scale - oy;
    return u >= 0 && u < 1 && v >= 0 && v < 1 ? [u, v] : undefined;
  };
  const pois = tile.pois?.flatMap((feature) => {
    const point = heldPoint(feature.point);
    return point !== undefined ? [{ ...feature, point }] : [];
  });
  // A place label, like a POI, belongs to the one descendant holding its point.
  const places = tile.places?.flatMap((feature) => {
    const point = heldPoint(feature.point);
    return point !== undefined ? [{ ...feature, point }] : [];
  });
  // A cliff rules the ground for some way round it (cliff-lines.ts), so a line just past the
  // edge comes too: an eighth of a tile holds its reach at the finest levels a map is drawn to.
  const wide = Math.max(buffer, CLIFF_BUFFER);
  const cliffs: TerrainSemanticLine[] = [];
  for (const line of tile.cliffs ?? [])
    clipRescaledLine(line, scale, ox, oy, [-wide, -wide, 1 + wide, 1 + wide], cliffs);
  return {
    format: tile.format,
    landcover,
    water,
    transportation,
    buildings,
    ...(pois !== undefined ? { pois } : {}),
    ...(places !== undefined && places.length > 0 ? { places } : {}),
    ...(cliffs.length > 0 ? { cliffs } : {}),
    ...(tile.buildingsGeneralized !== undefined
      ? { buildingsGeneralized: tile.buildingsGeneralized }
      : {}),
  };
}

/** Anything that loads semantic tiles by pyramid address. */
export interface TerrainSemanticTileLoader {
  load(
    address: TerrainPyramidTileAddress,
    signal: AbortSignal,
  ): Promise<TerrainSemanticTile | undefined>;
}

export interface TerrainSemanticOverzoomSourceOptions extends TerrainSemanticOverzoomOptions {
  /** Decoded ancestors kept (default 32). */
  cacheSize?: number;
  /**
   * The source's coarsest level. With it, a tile the source lacks at any level is served from the
   * nearest coarser tile it has, down to this one. Without it only levels past `maxLevel` are
   * overzoomed, and a tile the source lacks stays missing.
   */
  minLevel?: number;
}

/**
 * Wrap a semantic source so levels above `maxLevel` load their `maxLevel` ancestor and overzoom
 * it, and (with `minLevel`) so a tile the source lacks is overzoomed from the nearest ancestor it
 * has. Recently decoded ancestors are kept (`cacheSize`, default 32), since a camera refining one
 * ancestor asks for its descendants within moments of each other.
 */
export function createOverzoomTerrainSemanticSource(
  source: TerrainSemanticTileLoader,
  maxLevel: number,
  options: TerrainSemanticOverzoomSourceOptions = {},
): TerrainSemanticTileLoader {
  const cacheSize = options.cacheSize ?? 32;
  const minLevel = Math.min(maxLevel, options.minLevel ?? maxLevel);
  // Ancestors are shared by several descendants, so no single caller's signal may cancel them.
  const shared = new AbortController().signal;
  const cache = new Map<string, Promise<TerrainSemanticTile | undefined>>();
  const ancestorTile = (address: TerrainPyramidTileAddress) => {
    const key = `${address.level}/${address.x}/${address.z}`;
    let request = cache.get(key);
    if (request !== undefined) {
      cache.delete(key);
      cache.set(key, request);
      return request;
    }
    request = source.load(address, shared).catch((error: unknown) => {
      cache.delete(key);
      throw error;
    });
    cache.set(key, request);
    while (cache.size > cacheSize) cache.delete(cache.keys().next().value as string);
    return request;
  };
  return {
    async load(address, signal) {
      if (address.level <= maxLevel) {
        const own = await source.load(address, signal);
        if (own !== undefined || signal.aborted) return own;
      }
      for (let level = Math.min(maxLevel, address.level - 1); level >= minLevel; level--) {
        const ancestor = terrainPyramidAncestor(address, level);
        const tile = await ancestorTile(ancestor);
        if (signal.aborted) return undefined;
        if (tile === undefined) continue;
        const overzoomed = overzoomTerrainSemanticTile(tile, ancestor, address, options);
        // Workers rebuild it from the ancestor's packet; caches key it by the ancestor's hash.
        deriveOverzoomTerrainSemanticTilePacket(
          tile,
          overzoomed,
          ancestor,
          address,
          options.buffer,
        );
        return overzoomed;
      }
      return undefined;
    },
  };
}
