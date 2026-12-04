/**
 * How deep a walker finds the terrain's water. Mapped water carries no depth: the elevation data
 * under a lake or the sea is its surface, not its bed, and the ground there is cut away. So the bed
 * is made up from how far the nearest shore is. It shelves from just under the surface at the
 * waterline, gently off a beach and more steeply off any other shore, and some kinds of water are
 * never deep (a fountain) or deep from the edge (a swimming pool). Narrow water never gets deep
 * enough to swim in, so a creek or a small river is waded across.
 *
 * The water mesh of each semantic tile keeps its shores (`terrainWaterShores`), in tile metres from
 * the tile's origin; a host measures from every shown tile near the point, since the nearest shore
 * can lie in the next tile.
 */
import type * as THREE from 'three';

/** The bed's depth where it starts: at the waterline, or the foot of a beach's face, metres. */
export const TERRAIN_WATER_BED_LIP: number = 0.05;
/** Shores further than this from a point are not looked for, metres: past it, water is open. */
export const TERRAIN_WATER_SHORE_REACH: number = 48;
/** `TerrainWaterShores.flags`: the shore is a beach (its bed shelves gently). */
export const TERRAIN_WATER_SHORE_BEACH: number = 1;
/** `TerrainWaterShores.flags`: water lies on both sides (overlapping map polygons): no shore. */
export const TERRAIN_WATER_SHORE_WET: number = 2;

/** One of a tile's water bodies, as its depth needs it. */
export interface TerrainWaterBodyInfo {
  /** The mapped feature's class and finer class (Protomaps `kind` and `kind_detail`). */
  readonly class?: string;
  readonly subclass?: string;
  /** At sea level. */
  readonly sea: boolean;
  /** Its outline's bounds, tile metres: [minX, minZ, maxX, maxZ]. */
  readonly bounds: readonly [number, number, number, number];
}

/** A tile's shores, as `WaterShore.shores()` keeps them with its water mesh. */
export interface TerrainWaterShores {
  /** The tile's size, metres. */
  readonly size: number;
  /** Four floats a shore: its start (x, z) and its run (dx, dz), tile metres. */
  readonly segments: Float32Array;
  /** Two floats a shore: how far a dry beach's face runs into the water at its two ends, metres. */
  readonly faces: Float32Array;
  /** The body (index into `bodies`) each shore belongs to. */
  readonly body: Uint16Array;
  /** `TERRAIN_WATER_SHORE_BEACH` and `TERRAIN_WATER_SHORE_WET` bits, a shore. */
  readonly flags: Uint8Array;
  readonly bodies: readonly TerrainWaterBodyInfo[];
}

/** The nearest shore to a point (see `nearestTerrainWaterShore`). */
export interface TerrainWaterShoreHit {
  /** Metres from where the bed starts: the waterline, or the foot of a beach's face. */
  distance: number;
  beach: boolean;
  /** Index of its body in `TerrainWaterShores.bodies`. */
  body: number;
}

/** How a kind of water's bed shelves away from its shore. */
export interface TerrainWaterBed {
  /** Depth gained a metre out from a beach, and from any other shore. */
  readonly beachSlope: number;
  readonly slope: number;
  /** The deepest it gets, metres: undefined for no limit. */
  readonly cap?: number;
  /** Walled: this deep from its very edge, metres (a swimming pool). */
  readonly flat?: number;
}

/**
 * Water of no listed kind (the sea, a lake, a river): about 13 m out from a beach's face, or 7.5 m
 * from any other bank, before it is deeper than a standing adult's chest. Water narrower than
 * about 15 m bank to bank never gets that deep.
 */
export const TERRAIN_WATER_BED: TerrainWaterBed = { beachSlope: 0.1, slope: 0.17 };

const SHALLOW: TerrainWaterBed = { beachSlope: 0.5, slope: 0.5, cap: 0.35 };
const WADED: TerrainWaterBed = { beachSlope: 0.2, slope: 0.2, cap: 0.6 };
const WALLED: TerrainWaterBed = { beachSlope: 1, slope: 1 };

/**
 * Beds by the mapped feature's finer class or class (the finer one is looked up first): ornamental
 * and paddling water is ankle to shin deep, drainage and retention water knee deep, a stream's
 * polygon thigh deep at most, a swimming pool deep from its wall, and a canal or a dock deep a
 * stride from the quay.
 */
export const TERRAIN_WATER_BEDS: Readonly<Record<string, TerrainWaterBed>> = {
  fountain: SHALLOW,
  reflecting_pool: SHALLOW,
  wading_pool: SHALLOW,
  paddling_pool: SHALLOW,
  splash_pad: SHALLOW,
  basin: WADED,
  ditch: WADED,
  drain: WADED,
  spa: WADED,
  stream: { beachSlope: 0.2, slope: 0.2, cap: 0.8 },
  swimming_pool: { beachSlope: 1, slope: 1, flat: 1.5 },
  canal: WALLED,
  dock: WALLED,
  lock: WALLED,
};

/** The bed of a body of water of this class and finer class. */
export function terrainWaterBed(
  body?: Pick<TerrainWaterBodyInfo, 'class' | 'subclass'>,
): TerrainWaterBed {
  return (
    (body?.subclass !== undefined ? TERRAIN_WATER_BEDS[body.subclass] : undefined) ??
    (body?.class !== undefined ? TERRAIN_WATER_BEDS[body.class] : undefined) ??
    TERRAIN_WATER_BED
  );
}

/**
 * The bed's depth under the surface `distance` metres from where it starts (the waterline, or the
 * foot of a beach's face), for a body of this kind. Infinity is open water with no limit.
 */
export function terrainWaterDepth(
  distance: number,
  beach: boolean,
  body?: Pick<TerrainWaterBodyInfo, 'class' | 'subclass'>,
): number {
  const bed = terrainWaterBed(body);
  if (bed.flat !== undefined) return bed.flat;
  const depth =
    TERRAIN_WATER_BED_LIP + Math.max(0, distance) * (beach ? bed.beachSlope : bed.slope);
  return bed.cap === undefined ? depth : Math.min(bed.cap, depth);
}

const records = new WeakMap<THREE.Object3D, TerrainWaterShores>();

/**
 * Keep a tile's shores with its water mesh, for a walker's depth there: the semantic tiles do it
 * for map water, and a host that draws its own water (tagged `'water'`) can do it too.
 */
export function setTerrainWaterShores(mesh: THREE.Object3D, shores: TerrainWaterShores): void {
  records.set(mesh, shores);
}

/**
 * The shores kept with a semantic tile's water mesh: undefined for any other water (a model's
 * pool, whose basin is real geometry).
 */
export function terrainWaterShores(mesh: THREE.Object3D): TerrainWaterShores | undefined {
  return records.get(mesh);
}

/** The shores that can be nearest in each cell of a grid over the tile and its reach around it. */
interface ShoreIndex {
  cell: number;
  cols: number;
  lists: (number[] | undefined)[];
}

const indexes = new WeakMap<TerrainWaterShores, ShoreIndex>();
/** About this wide a cell, with at most this many a side (a distant tile is coarse anyway). */
const INDEX_CELL = 16;
const INDEX_MOST = 128;

function shoreIndex(shores: TerrainWaterShores): ShoreIndex {
  const known = indexes.get(shores);
  if (known !== undefined) return known;
  const reach = TERRAIN_WATER_SHORE_REACH;
  const span = shores.size + 2 * reach;
  const cols = Math.max(1, Math.min(INDEX_MOST, Math.ceil(span / INDEX_CELL)));
  const cell = span / cols;
  const lists: (number[] | undefined)[] = new Array(cols * cols);
  const at = (value: number): number =>
    Math.max(0, Math.min(cols - 1, Math.floor((value + reach) / cell)));
  const { segments, flags } = shores;
  for (let index = 0; index < flags.length; index++) {
    if (((flags[index] as number) & TERRAIN_WATER_SHORE_WET) !== 0) continue;
    const ax = segments[index * 4] as number,
      az = segments[index * 4 + 1] as number,
      bx = ax + (segments[index * 4 + 2] as number),
      bz = az + (segments[index * 4 + 3] as number);
    const x0 = at(Math.min(ax, bx) - reach),
      x1 = at(Math.max(ax, bx) + reach),
      z0 = at(Math.min(az, bz) - reach),
      z1 = at(Math.max(az, bz) + reach);
    for (let iz = z0; iz <= z1; iz++)
      for (let ix = x0; ix <= x1; ix++) {
        const key = iz * cols + ix;
        const list = lists[key];
        if (list === undefined) lists[key] = [index];
        else list.push(index);
      }
  }
  const index = { cell, cols, lists };
  indexes.set(shores, index);
  return index;
}

/**
 * The shore whose bed is shallowest at tile metres (x, z): the nearest, measured from where its bed
 * starts (past a beach's face). False when none lies within `TERRAIN_WATER_SHORE_REACH`.
 */
export function nearestTerrainWaterShore(
  shores: TerrainWaterShores,
  x: number,
  z: number,
  out: TerrainWaterShoreHit,
): boolean {
  const reach = TERRAIN_WATER_SHORE_REACH;
  const { cell, cols, lists } = shoreIndex(shores);
  const ix = Math.floor((x + reach) / cell),
    iz = Math.floor((z + reach) / cell);
  if (ix < 0 || iz < 0 || ix >= cols || iz >= cols) return false;
  const list = lists[iz * cols + ix];
  if (list === undefined) return false;
  const { segments, faces, flags, body } = shores;
  let best = Number.POSITIVE_INFINITY;
  for (const index of list) {
    const ax = segments[index * 4] as number,
      az = segments[index * 4 + 1] as number,
      dx = segments[index * 4 + 2] as number,
      dz = segments[index * 4 + 3] as number;
    const length2 = dx * dx + dz * dz;
    const t = length2 > 0 ? Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / length2)) : 0;
    const d = Math.hypot(x - ax - dx * t, z - az - dz * t);
    if (d > reach) continue;
    const beach = ((flags[index] as number) & TERRAIN_WATER_SHORE_BEACH) !== 0;
    const face = beach
      ? (faces[index * 2] as number) +
        ((faces[index * 2 + 1] as number) - (faces[index * 2] as number)) * t
      : 0;
    const from = Math.max(0, d - face);
    if (from >= best) continue;
    best = from;
    out.distance = from;
    out.beach = beach;
    out.body = body[index] as number;
  }
  return best !== Number.POSITIVE_INFINITY;
}

const scratchHit: TerrainWaterShoreHit = { distance: 0, beach: false, body: 0 };

/**
 * The bed's depth under the water at tile metres (x, z) of `shores`' tile, from the nearest shore
 * in it. Where none is within reach, the deepest any of the tile's bodies around the point gets:
 * Infinity (open water) unless every one of them is shallow by kind, and Infinity too where none
 * is (the point lies in another tile's water, which answers for itself).
 */
export function terrainWaterShoreDepth(shores: TerrainWaterShores, x: number, z: number): number {
  if (nearestTerrainWaterShore(shores, x, z, scratchHit))
    return terrainWaterDepth(scratchHit.distance, scratchHit.beach, shores.bodies[scratchHit.body]);
  let deepest = Number.NEGATIVE_INFINITY;
  for (const body of shores.bodies) {
    const [minX, minZ, maxX, maxZ] = body.bounds;
    if (x < minX || x > maxX || z < minZ || z > maxZ) continue;
    const bed = terrainWaterBed(body);
    deepest = Math.max(deepest, bed.flat ?? bed.cap ?? Number.POSITIVE_INFINITY);
  }
  return deepest === Number.NEGATIVE_INFINITY ? Number.POSITIVE_INFINITY : deepest;
}
