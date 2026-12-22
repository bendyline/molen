/**
 * Region resolution in projected world meters. Atlas geometry is projected once (the only place
 * geospatial math runs); every lookup afterwards is a comparison, so per-building resolution in
 * a straddling tile costs nothing noticeable.
 *
 * The projection comes from `./projection` (dmath), not from the terrain package: the region a
 * building lands in picks its style, and that must not depend on how one engine rounds `tan`.
 */

import type { StyleRule } from '@bendyline/molen-worldgen/kernel';
import { projectWgs84 } from './projection';
import type { AtlasRegion, RegionAtlasDoc } from './region-atlas-types';

export type WorldBounds = [minX: number, minZ: number, maxX: number, maxZ: number];

/**
 * A ring's vertices, x and z in turn. An atlas has fifty thousand vertices and an Earth view
 * three resolvers: as a pair of numbers each in an array of its own they took three times this.
 */
type Ring = Float64Array;

export interface ProjectedRegion {
  region: AtlasRegion;
  bounds: WorldBounds;
  polygons: Ring[];
  polygonBounds: WorldBounds[];
}

/**
 * A ring's edges by the horizontal bands their z range spans. Only an edge spanning a point's z
 * can flip its even-odd test, so testing a band's edges gives `pointInRing`'s answer. Country
 * and continent outlines run to thousands of vertices, and every building resolves its region:
 * walking whole rings was a tenth of a town tile's generation.
 */
interface RingBands {
  minZ: number;
  bandHeight: number;
  /** Band b's edges are `edges[offsets[b]]` up to `edges[offsets[b + 1]]`, by end vertex. */
  offsets: Int32Array;
  edges: Int32Array;
}

/** Rings shorter than this walk every edge. */
const BANDED_RING_EDGES = 64;

function ringBands(ring: Ring, bounds: WorldBounds): RingBands | undefined {
  const length = ring.length / 2;
  const count = Math.min(1024, Math.floor(length / 8));
  const bandHeight = (bounds[3] - bounds[1]) / count;
  if (length < BANDED_RING_EDGES || !(bandHeight > 0) || !Number.isFinite(bandHeight))
    return undefined;
  const band = (z: number): number =>
    Math.max(0, Math.min(count - 1, Math.floor((z - bounds[1]) / bandHeight)));
  const span = (index: number): [number, number] => {
    const a = ring[index * 2 + 1] as number;
    const b = ring[(index === 0 ? length : index) * 2 - 1] as number;
    return [band(Math.min(a, b)), band(Math.max(a, b))];
  };
  const offsets = new Int32Array(count + 1);
  for (let index = 0; index < length; index++) {
    const [from, to] = span(index);
    for (let b = from; b <= to; b++) (offsets[b + 1] as number)++;
  }
  for (let b = 0; b < count; b++)
    offsets[b + 1] = (offsets[b + 1] as number) + (offsets[b] as number);
  const edges = new Int32Array(offsets[count] as number);
  const filled = offsets.slice(0, count);
  for (let index = 0; index < length; index++) {
    const [from, to] = span(index);
    for (let b = from; b <= to; b++) edges[(filled[b] as number)++] = index;
  }
  return { minZ: bounds[1], bandHeight, offsets, edges };
}

/**
 * Whether the edge that ends at vertex `index` crosses the ray from a point: `pointInRing`'s test
 * (molen-worldgen), term for term.
 */
function crosses(ring: Ring, index: number, x: number, z: number): boolean {
  const before = index === 0 ? ring.length - 2 : index * 2 - 2;
  const cx = ring[index * 2] as number,
    cz = ring[index * 2 + 1] as number,
    bx = ring[before] as number,
    bz = ring[before + 1] as number;
  return cz > z !== bz > z && x < ((bx - cx) * (z - cz)) / (bz - cz) + cx;
}

function inRing(ring: Ring, x: number, z: number): boolean {
  let inside = false;
  for (let index = 0; index * 2 < ring.length; index++)
    if (crosses(ring, index, x, z)) inside = !inside;
  return inside;
}

function inBandedRing(ring: Ring, bands: RingBands, x: number, z: number): boolean {
  const count = bands.offsets.length - 1;
  const b = Math.max(0, Math.min(count - 1, Math.floor((z - bands.minZ) / bands.bandHeight)));
  let inside = false;
  for (let e = bands.offsets[b] as number; e < (bands.offsets[b + 1] as number); e++)
    if (crosses(ring, bands.edges[e] as number, x, z)) inside = !inside;
  return inside;
}

/** Edges to a run of a ring's outline that carries bounds of its own (see `ringRuns`). */
const RUN_EDGES = 16;

/**
 * Bounds of each run of `RUN_EDGES` consecutive edges of a ring, four numbers a run: edge `i`
 * goes from vertex `i` to vertex `i + 1`, the last back to the first. A point outside every
 * region (open water, a gap a simplified coast leaves) takes the region of the nearest edge
 * within the atlas's fallback distance, and finding it measured the point against every edge of
 * every outline in reach, thousands of them along a coast. Ground colouring asks once a cell,
 * a thousand cells a tile: over Seattle's water at High it was 27 ms of each second on the page's
 * thread. A run whose bounds lie farther than an edge already known to be near is passed over.
 */
function ringRuns(ring: Ring): Float64Array {
  const length = ring.length / 2;
  const count = Math.ceil(length / RUN_EDGES);
  const runs = new Float64Array(count * 4);
  for (let run = 0; run < count; run++) {
    let minX = Infinity,
      minZ = Infinity,
      maxX = -Infinity,
      maxZ = -Infinity;
    const end = Math.min(length, (run + 1) * RUN_EDGES);
    for (let i = run * RUN_EDGES; i <= end; i++) {
      const x = ring[(i % length) * 2] as number,
        z = ring[(i % length) * 2 + 1] as number;
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (z < minZ) minZ = z;
      if (z > maxZ) maxZ = z;
    }
    runs[run * 4] = minX;
    runs[run * 4 + 1] = minZ;
    runs[run * 4 + 2] = maxX;
    runs[run * 4 + 3] = maxZ;
  }
  return runs;
}

export interface RegionResolver {
  readonly atlas: RegionAtlasDoc;
  /** Highest-priority region containing a world point (document order breaks ties). */
  resolve(x: number, z: number): AtlasRegion | undefined;
  /** Regions whose extent intersects a world rectangle. */
  intersecting(bounds: WorldBounds): AtlasRegion[];
}

export interface RegionResolverOptions {
  /** cos(center latitude) factor the terrain package applies to Mercator meters. */
  metersPerUnit: number;
  /**
   * False: the resolver's regions, and its atlas's, come without their `polygons` (default true).
   * For a caller that wants a region's id or bindings and would let the atlas go: the resolver
   * works on outlines of its own.
   */
  outlines?: boolean;
}

function project(lon: number, lat: number, metersPerUnit: number): [number, number] {
  const [x, z] = projectWgs84(lon, lat);
  return [x * metersPerUnit, z * metersPerUnit];
}

function ringBounds(ring: Ring): WorldBounds {
  let minX = Infinity,
    minZ = Infinity,
    maxX = -Infinity,
    maxZ = -Infinity;
  for (let i = 0; i < ring.length; i += 2) {
    const x = ring[i] as number,
      z = ring[i + 1] as number;
    minX = Math.min(minX, x);
    minZ = Math.min(minZ, z);
    maxX = Math.max(maxX, x);
    maxZ = Math.max(maxZ, z);
  }
  return [minX, minZ, maxX, maxZ];
}

function projectRegion(region: AtlasRegion, metersPerUnit: number): ProjectedRegion {
  const polygons = (region.polygons ?? []).map((ring): Ring => {
    const projected = new Float64Array(ring.length * 2);
    ring.forEach(([lon, lat], i) => {
      projected.set(project(lon, lat, metersPerUnit), i * 2);
    });
    return projected;
  });
  let bounds: WorldBounds;
  if (region.bbox !== undefined) {
    const [minLon, minLat, maxLon, maxLat] = region.bbox;
    const west = project(minLon, maxLat, metersPerUnit);
    const east = project(maxLon, minLat, metersPerUnit);
    bounds = [west[0], west[1], east[0], east[1]];
  } else {
    let minX = Number.POSITIVE_INFINITY;
    let minZ = Number.POSITIVE_INFINITY;
    let maxX = Number.NEGATIVE_INFINITY;
    let maxZ = Number.NEGATIVE_INFINITY;
    for (const ring of polygons) {
      const [x0, z0, x1, z1] = ringBounds(ring);
      minX = Math.min(minX, x0);
      minZ = Math.min(minZ, z0);
      maxX = Math.max(maxX, x1);
      maxZ = Math.max(maxZ, z1);
    }
    bounds = [minX, minZ, maxX, maxZ];
  }
  return { region, bounds, polygons, polygonBounds: polygons.map(ringBounds) };
}

function inBounds(bounds: WorldBounds, x: number, z: number, pad = 0): boolean {
  return (
    x >= bounds[0] - pad && x <= bounds[2] + pad && z >= bounds[1] - pad && z <= bounds[3] + pad
  );
}

function boundsOverlap(a: WorldBounds, b: WorldBounds, pad = 0): boolean {
  return a[0] - pad <= b[2] && b[0] <= a[2] + pad && a[1] - pad <= b[3] && b[1] <= a[3] + pad;
}

/** Squared distance from a point to the ring's edge from vertex `index` to the next. */
function distanceSquared(x: number, z: number, ring: Ring, index: number): number {
  const next = index * 2 + 2 === ring.length ? 0 : index * 2 + 2;
  const ax = ring[index * 2] as number,
    az = ring[index * 2 + 1] as number;
  const dx = (ring[next] as number) - ax,
    dz = (ring[next + 1] as number) - az;
  const length = dx * dx + dz * dz;
  const t = length === 0 ? 0 : Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / length));
  return (x - ax - t * dx) ** 2 + (z - az - t * dz) ** 2;
}

function withoutOutlines(region: AtlasRegion): AtlasRegion {
  const { polygons: _polygons, ...rest } = region;
  return rest;
}

export function createRegionResolver(
  source: RegionAtlasDoc,
  options: RegionResolverOptions,
): RegionResolver {
  const projected = source.regions.map((region) => projectRegion(region, options.metersPerUnit));
  let atlas = source;
  if (options.outlines === false) {
    for (const entry of projected) entry.region = withoutOutlines(entry.region);
    atlas = { ...source, regions: projected.map(({ region }) => region) };
  }
  return resolverOf(atlas, projected);
}

/** Of its own, so that its closures hold no atlas but the one they answer with. */
function resolverOf(atlas: RegionAtlasDoc, projected: ProjectedRegion[]): RegionResolver {
  const bands = projected.map((entry) =>
    entry.polygons.map((ring, i) => ringBands(ring, entry.polygonBounds[i] as WorldBounds)),
  );
  const fallback = atlas.fallbackDistanceMeters ?? 0;
  /** Each ring's runs of edges, made when a point first falls outside every region. */
  let runs: Float64Array[][] | undefined;
  return {
    atlas,
    resolve(x, z) {
      let best: ProjectedRegion | undefined;
      for (let r = 0; r < projected.length; r++) {
        const entry = projected[r] as ProjectedRegion;
        if (!inBounds(entry.bounds, x, z)) continue;
        const ringIndex = bands[r] as (RingBands | undefined)[];
        if (
          entry.polygons.length > 0 &&
          !entry.polygons.some((ring, i) => {
            if (!inBounds(entry.polygonBounds[i] as WorldBounds, x, z)) return false;
            const banded = ringIndex[i];
            return banded !== undefined ? inBandedRing(ring, banded, x, z) : inRing(ring, x, z);
          })
        ) {
          continue;
        }
        if (best === undefined || entry.region.priority > best.region.priority) best = entry;
      }
      // Exact containment always wins. Only fill small unclassified gaps left by coarse coasts.
      if (best === undefined && fallback > 0) {
        runs ??= projected.map((entry) => entry.polygons.map(ringRuns));
        let nearest = fallback * fallback;
        // No farther than the nearest edge can be: the nearest of each run's first vertex, each
        // the end of an edge. Runs wholly beyond it (with room for rounding and for the ties
        // below) cannot hold the nearest edge, nor one that ties with it.
        let within = nearest;
        for (const entry of projected) {
          if (!inBounds(entry.bounds, x, z, fallback)) continue;
          for (let index = 0; index < entry.polygons.length; index++) {
            if (!inBounds(entry.polygonBounds[index] as WorldBounds, x, z, fallback)) continue;
            const ring = entry.polygons[index] as Ring;
            for (let i = 0; i < ring.length; i += RUN_EDGES * 2) {
              const distance = (x - (ring[i] as number)) ** 2 + (z - (ring[i + 1] as number)) ** 2;
              if (distance < within) within = distance;
            }
          }
        }
        within = within * (1 + 1e-9) + 1e-3;
        for (let r = 0; r < projected.length; r++) {
          const entry = projected[r] as ProjectedRegion;
          if (!inBounds(entry.bounds, x, z, fallback)) continue;
          for (let index = 0; index < entry.polygons.length; index++) {
            if (!inBounds(entry.polygonBounds[index] as WorldBounds, x, z, fallback)) continue;
            const ring = entry.polygons[index] as Ring;
            const length = ring.length / 2;
            const bounds = (runs[r] as Float64Array[])[index] as Float64Array;
            for (let from = 0, run = 0; from < length; from += RUN_EDGES, run += 4) {
              const dx = Math.max((bounds[run] as number) - x, 0, x - (bounds[run + 2] as number));
              const dz = Math.max(
                (bounds[run + 1] as number) - z,
                0,
                z - (bounds[run + 3] as number),
              );
              if (dx * dx + dz * dz > within) continue;
              const to = Math.min(length, from + RUN_EDGES);
              for (let i = from; i < to; i++) {
                const distance = distanceSquared(x, z, ring, i);
                if (
                  distance < nearest - 1e-6 ||
                  (distance <= nearest + 1e-6 &&
                    (best === undefined || entry.region.priority > best.region.priority))
                ) {
                  nearest = distance;
                  best = entry;
                }
              }
            }
          }
        }
      }
      return best?.region;
    },
    intersecting(bounds) {
      return projected
        .filter(
          (entry) =>
            boundsOverlap(entry.bounds, bounds, fallback) &&
            (entry.polygons.length === 0 ||
              entry.polygonBounds.some((ringBounds) =>
                boundsOverlap(ringBounds, bounds, fallback),
              )),
        )
        .map((entry) => entry.region);
    },
  };
}

/** The ordered rule chain for a region: region rules, region default, atlas rules, atlas default. */
export function regionStyleRules(
  atlas: RegionAtlasDoc,
  region: AtlasRegion | undefined,
): StyleRule[] {
  const rules: StyleRule[] = [];
  if (region !== undefined) {
    rules.push(...region.bindings.buildings);
    if (region.bindings.default !== undefined) rules.push({ style: region.bindings.default });
  }
  rules.push(...atlas.default.buildings);
  if (atlas.default.style !== undefined) rules.push({ style: atlas.default.style });
  return rules;
}

/** Scatter rule set id for a region, falling back to the atlas default (may be undefined). */
export function regionScatterId(
  atlas: RegionAtlasDoc,
  region: AtlasRegion | undefined,
): string | undefined {
  return region?.bindings.scatter ?? atlas.default.scatter;
}
