/**
 * A resident tile's mapped buildings compacted for point queries: world-space bounds in one typed
 * array and each footprint's rings as flat coordinate arrays, built once from the decoded tile the
 * first time a host asks what stands near a point, and dropped with the tile.
 *
 * `WorldgenSemanticRenderers.buildingsNear` used to walk the decoded tile itself on every call,
 * measuring every footprint's bounds again, and the tile it reads is held weakly
 * (`keepTerrainSemanticTile`): once collected, a call decoded it afresh from its packet. The index
 * keeps what a query needs and nothing else, so a walker's building can be asked about a few times
 * a second (the Earth view's `walker.building()` and its `buildingchange` event) at the cost of a
 * scan over one `Float64Array` per tile.
 *
 * Related: renderers.ts (owns one per resident tile), building-use.ts (what `use` a record names).
 */

import type {
  TerrainPyramidTileLayerContext,
  TerrainSemanticTile,
} from '@bendyline/molen-terrain/client';
import { polygonArea } from '@bendyline/molen-terrain/kernel';

/** One mapped footprint of a tile, in world units. */
export interface TileBuildingEntry {
  /** The feature's id, or `<level>/<x>/<z>#<index>` for one without. */
  id: string;
  /** Whether the map gave the feature an id (`f:<id>` is then its worldgen identity). */
  mapped: boolean;
  name?: string;
  /** The finer class when the feature has one, else its class. */
  class?: string;
  /** The feature's own class (`building_part` is a part of the outline around it). */
  featureClass?: string;
  height?: number;
  levels?: number;
  /** The feature's kept map tags, as decoded (shared, never mutated). */
  tags?: Readonly<Record<string, string>>;
  /** Plan area, world units squared: outer rings less holes, summed over its polygons. */
  area: number;
  /** Outer rings, one per polygon, as `[x0, z0, x1, z1, …]` in world units. */
  rings: Float64Array[];
  /** Holes per polygon, in the same layout. */
  holes: Float64Array[][];
}

/** A tile's footprints and their world bounds: see the file comment. */
export interface TileBuildingIndex {
  entries: TileBuildingEntry[];
  /** `[minX, minZ, maxX, maxZ]` per entry, in entry order. */
  bounds: Float64Array;
  /** The mapped parts inside each outline, by the outline's id (see `tileBuildingParts`). */
  parts?: ReadonlyMap<string, readonly string[]>;
}

/**
 * The ids of the mapped `building_part`s inside each outline of a tile (an outline's bounds hold
 * the part's), worked out once per index: a parted building's rooms and argued use are its parts'.
 */
export function tileBuildingParts(
  index: TileBuildingIndex,
): ReadonlyMap<string, readonly string[]> {
  if (index.parts !== undefined) return index.parts;
  const parts = new Map<string, string[]>();
  const { entries, bounds } = index;
  for (let p = 0; p < entries.length; p++) {
    const part = entries[p] as TileBuildingEntry;
    if (part.featureClass !== 'building_part' || !part.mapped) continue;
    for (let o = 0; o < entries.length; o++) {
      const outline = entries[o] as TileBuildingEntry;
      if (o === p || outline.featureClass === 'building_part') continue;
      if (
        (bounds[o * 4] as number) <= (bounds[p * 4] as number) &&
        (bounds[o * 4 + 1] as number) <= (bounds[p * 4 + 1] as number) &&
        (bounds[o * 4 + 2] as number) >= (bounds[p * 4 + 2] as number) &&
        (bounds[o * 4 + 3] as number) >= (bounds[p * 4 + 3] as number)
      ) {
        parts.set(outline.id, [...(parts.get(outline.id) ?? []), part.id]);
        break;
      }
    }
  }
  index.parts = parts;
  return parts;
}

/** A footprint within reach of a query point. */
export interface TileBuildingCandidate {
  entry: TileBuildingEntry;
  /** Its world bounds. */
  bounds: [number, number, number, number];
}

/** Build the index of a tile's mapped buildings in world units. */
export function createTileBuildingIndex(
  tile: TerrainSemanticTile,
  context: Pick<TerrainPyramidTileLayerContext, 'origin' | 'tileSize' | 'address'>,
): TileBuildingIndex {
  const { origin, tileSize, address } = context;
  const entries: TileBuildingEntry[] = [];
  const bounds = new Float64Array(tile.buildings.length * 4);
  const flatten = (ring: readonly (readonly number[])[]): Float64Array => {
    const out = new Float64Array(ring.length * 2);
    for (let i = 0; i < ring.length; i++) {
      const point = ring[i] as readonly number[];
      out[i * 2] = origin[0] + (point[0] ?? 0) * tileSize;
      out[i * 2 + 1] = origin[1] + (point[1] ?? 0) * tileSize;
    }
    return out;
  };
  for (const [index, feature] of tile.buildings.entries()) {
    let minX = Infinity;
    let minZ = Infinity;
    let maxX = -Infinity;
    let maxZ = -Infinity;
    let area = 0;
    const rings: Float64Array[] = [];
    const holes: Float64Array[][] = [];
    for (const polygon of feature.polygons) {
      const ring = flatten(polygon.outer);
      for (let i = 0; i < ring.length; i += 2) {
        const x = ring[i] as number;
        const z = ring[i + 1] as number;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (z < minZ) minZ = z;
        if (z > maxZ) maxZ = z;
      }
      rings.push(ring);
      holes.push((polygon.holes ?? []).map(flatten));
      area += polygonArea(polygon) * tileSize * tileSize;
    }
    const at = entries.length * 4;
    bounds[at] = minX;
    bounds[at + 1] = minZ;
    bounds[at + 2] = maxX;
    bounds[at + 3] = maxZ;
    const kind = feature.subclass ?? feature.class;
    entries.push({
      id:
        feature.id !== undefined
          ? String(feature.id)
          : `${address.level}/${address.x}/${address.z}#${index}`,
      mapped: feature.id !== undefined,
      ...(feature.name !== undefined ? { name: feature.name } : {}),
      ...(kind !== undefined ? { class: kind } : {}),
      ...(feature.class !== undefined ? { featureClass: feature.class } : {}),
      ...(feature.height !== undefined ? { height: feature.height } : {}),
      ...(feature.levels !== undefined ? { levels: feature.levels } : {}),
      ...(feature.tags !== undefined ? { tags: feature.tags } : {}),
      area,
      rings,
      holes,
    });
  }
  return { entries, bounds: bounds.subarray(0, entries.length * 4) };
}

/** Footprints whose bounds come within `radius` of a point. */
export function tileBuildingsNear(
  index: TileBuildingIndex,
  x: number,
  z: number,
  radius: number,
): TileBuildingCandidate[] {
  const out: TileBuildingCandidate[] = [];
  const { bounds, entries } = index;
  for (let i = 0; i < entries.length; i++) {
    const at = i * 4;
    const minX = bounds[at] as number;
    const minZ = bounds[at + 1] as number;
    const maxX = bounds[at + 2] as number;
    const maxZ = bounds[at + 3] as number;
    const dx = Math.max(minX - x, 0, x - maxX);
    const dz = Math.max(minZ - z, 0, z - maxZ);
    if (dx * dx + dz * dz > radius * radius) continue;
    out.push({ entry: entries[i] as TileBuildingEntry, bounds: [minX, minZ, maxX, maxZ] });
  }
  return out;
}

function inRing(ring: Float64Array, x: number, z: number): boolean {
  let inside = false;
  const count = ring.length / 2;
  for (let i = 0, j = count - 1; i < count; j = i++) {
    const xi = ring[i * 2] as number;
    const zi = ring[i * 2 + 1] as number;
    const xj = ring[j * 2] as number;
    const zj = ring[j * 2 + 1] as number;
    if (zi > z !== zj > z && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) inside = !inside;
  }
  return inside;
}

/** World units from a point to a ring's edges. */
function ringDistance(ring: Float64Array, x: number, z: number): number {
  let distance = Infinity;
  const count = ring.length / 2;
  for (let i = 0; i < count; i++) {
    const ax = ring[i * 2] as number;
    const az = ring[i * 2 + 1] as number;
    const k = (i + 1) % count;
    const bx = ring[k * 2] as number;
    const bz = ring[k * 2 + 1] as number;
    const dx = bx - ax;
    const dz = bz - az;
    const length = dx * dx + dz * dz;
    const t = length > 0 ? Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / length)) : 0;
    distance = Math.min(distance, Math.hypot(x - ax - t * dx, z - az - t * dz));
  }
  return distance;
}

/**
 * World units from a point to a footprint's walls; 0 inside one of its polygons. A point in a
 * courtyard measures to the courtyard's walls.
 */
export function tileBuildingDistance(entry: TileBuildingEntry, x: number, z: number): number {
  let distance = Infinity;
  for (const [p, ring] of entry.rings.entries()) {
    const holes = entry.holes[p] ?? [];
    if (inRing(ring, x, z) && !holes.some((hole) => inRing(hole, x, z))) return 0;
    distance = Math.min(distance, ringDistance(ring, x, z));
    for (const hole of holes) distance = Math.min(distance, ringDistance(hole, x, z));
  }
  return distance;
}

/** A footprint's outer rings as `[x, z]` points. */
export function tileBuildingOutlines(entry: TileBuildingEntry): [number, number][][] {
  return entry.rings.map((ring) => {
    const points: [number, number][] = [];
    for (let i = 0; i < ring.length; i += 2)
      points.push([ring[i] as number, ring[i + 1] as number]);
    return points;
  });
}
