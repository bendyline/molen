/** Airside pavement and paint, batched and draped on the same grid as ordinary surfaces. */
import { buildTextMesh } from '@bendyline/molen-materials/text';
import * as THREE from 'three';
import { sampleTerrainLine } from './line-path';
import {
  appendTerrainLineBand,
  appendTerrainSurfaceArea,
  TERRAIN_PAVEMENT,
  TERRAIN_SURFACE_KIND,
  type TerrainLinePath,
  TerrainSurfaceMeshBuilder,
  terrainLinePath,
  terrainPaintBeneath,
} from './linear-features';
import type { TerrainPyramidTileLayerContext } from './pyramid-stream';
import type { TerrainSemanticPoint, TerrainSemanticTile } from './semantic-types';
import { resolveTerrainSurfaceStyle, type TerrainSurfaceOptions } from './surface-styles';
import {
  taggedTerrainObjects,
  taggedTerrainObjectsVersion,
  tagTerrainObject,
  terrainRootOffset,
} from './tagged-objects';
import { isAeroway } from './transport-features';

/** Name of each surface tile's airside pavement mesh (aprons, taxiways, runways). */
export const AIRPORT_PAVEMENT_MESH = 'surfaces:airport-pavement';
/**
 * Name of each surface tile's paved areas mesh (surface-client.ts): car parks, plazas and
 * footway areas, 0.3 to 0.42 m above the terrain grid, a map override's `paved` ground among
 * them. Aircraft stand on it as on airside pavement ({@link isAircraftPavementMesh}).
 */
export const PAVED_AREAS_MESH = 'surface:areas';
// Pavement is draped 0.48-0.55 m above the terrain grid; a car's support ray starts as high.
const PAVEMENT_REACH = 0.65;
/** The most `sampleAirportPavement` stands above the ground it is given, meters. */
export const AIRPORT_PAVEMENT_REACH: number = PAVEMENT_REACH;

/**
 * Lifts over the draped ground, bottom to top: mapped areas (aprons, then taxiway and runway
 * outlines over them), taxiways, their centerlines, runways, their markings. Each class clears
 * the one below it by more than the stacking below takes from it, so runways still cover
 * taxiway centerlines and every runway's markings stay over its own pavement.
 */
const AREA_LIFT: Readonly<Record<string, number>> = { apron: 0.48, taxiway: 0.484, runway: 0.488 };
const TAXIWAY_LIFT = 0.51;
const TAXIWAY_PAINT_LIFT = 0.535;
const RUNWAY_LIFT = 0.55;
const RUNWAY_PAINT_LIFT = 0.565;
/**
 * Meters between the levels overlapping runways, or overlapping taxiways, are stacked on. Every
 * runway was draped at one height over the one ground grid, so where two crossed their triangles
 * were exactly coplanar and the depth test chose between them triangle by triangle: a concrete
 * runway crossing an asphalt one (Las Vegas, 01L over 08L) broke into light and dark sawteeth.
 * As `SurfaceNetwork.stackRoads` does for streets, the one on top is chosen once; the step is
 * twice a street's, as airports are seen from farther away.
 */
const AIRSIDE_STACK_STEP = 0.004;
const AIRSIDE_STACK_LEVELS = 4;
// A mesh's plan grid has cells of about this many meters, 32 to 128 along a side: an aircraft's
// probes ask hundreds of times a tick, and a coarse tile's 32 cells were 75 m wide, scores of
// triangles each.
const PAVEMENT_CELL_SIZE = 12;
const MIN_PAVEMENT_CELLS = 32;
const MAX_PAVEMENT_CELLS = 128;
const PAVEMENT_RETRY_MS = 100;

/** A mesh built here or reassembled from a surface worker, for {@link sampleAirportPavement}. */
export function tagAirportPavement(mesh: THREE.Mesh): void {
  tagTerrainObject(AIRPORT_PAVEMENT_MESH, mesh);
}

/**
 * Whether a surface tile's mesh of this name is pavement aircraft stand on: airside pavement, and
 * the paved areas drawn beside streets (a helicopter set down on a car park, an airplane parked
 * on a host's paved ramp). Read as bare terrain, those areas' 0.3 to 0.42 m lift hid an aircraft's
 * wheels under them while cars beside it stood on top. Roads, paint and land cover are not.
 */
export function isAircraftPavementMesh(name: string): boolean {
  return name === AIRPORT_PAVEMENT_MESH || name === PAVED_AREAS_MESH;
}

interface PavementGrid {
  version: number;
  minX: number;
  minZ: number;
  cell: number;
  /** Cells along each side. */
  side: number;
  /** Each cell's triangles: `triangles[starts[cell]]` up to `triangles[starts[cell + 1]]`. */
  starts: Uint32Array;
  triangles: Uint32Array;
}
const grids = new WeakMap<THREE.BufferGeometry, PavementGrid>();

/** Vertex numbers of a triangle list, indexed (ground cutouts) or not (as built). */
function corners(geometry: THREE.BufferGeometry): ArrayLike<number> | undefined {
  return geometry.index?.array;
}

// Bucket the triangles by plan cell once per geometry: a query then tests a handful rather than
// the whole airport tile, each frame for every parked aircraft.
function pavementGrid(geometry: THREE.BufferGeometry, box: THREE.Box3): PavementGrid {
  const position = geometry.getAttribute('position') as THREE.BufferAttribute;
  const known = grids.get(geometry);
  if (known !== undefined && known.version === position.version) return known;
  const p = position.array;
  const index = corners(geometry);
  const count = Math.floor((index?.length ?? position.count) / 3);
  const extent = Math.max(1, box.max.x - box.min.x, box.max.z - box.min.z);
  const side = Math.min(
    MAX_PAVEMENT_CELLS,
    Math.max(MIN_PAVEMENT_CELLS, Math.ceil(extent / PAVEMENT_CELL_SIZE)),
  );
  const cell = extent / side;
  const at = (value: number, from: number): number =>
    Math.max(0, Math.min(side - 1, Math.floor((value - from) / cell)));
  const cells = (t: number, each: (cell: number) => void): void => {
    let minX = Infinity,
      maxX = -Infinity,
      minZ = Infinity,
      maxZ = -Infinity;
    for (let k = 0; k < 3; k++) {
      const v = (index?.[t * 3 + k] ?? t * 3 + k) * 3;
      minX = Math.min(minX, p[v] as number);
      maxX = Math.max(maxX, p[v] as number);
      minZ = Math.min(minZ, p[v + 2] as number);
      maxZ = Math.max(maxZ, p[v + 2] as number);
    }
    for (let z = at(minZ, box.min.z); z <= at(maxZ, box.min.z); z++)
      for (let x = at(minX, box.min.x); x <= at(maxX, box.min.x); x++) each(z * side + x);
  };
  const starts = new Uint32Array(side * side + 1);
  for (let t = 0; t < count; t++)
    cells(t, (c) => {
      starts[c + 1] = (starts[c + 1] as number) + 1;
    });
  for (let c = 1; c < starts.length; c++)
    starts[c] = (starts[c] as number) + (starts[c - 1] as number);
  const triangles = new Uint32Array(starts[starts.length - 1] as number);
  const next = starts.slice(0, -1);
  for (let t = 0; t < count; t++)
    cells(t, (c) => {
      triangles[next[c] as number] = t;
      next[c] = (next[c] as number) + 1;
    });
  const grid = {
    version: position.version,
    minX: box.min.x,
    minZ: box.min.z,
    cell,
    side,
    starts,
    triangles,
  };
  grids.set(geometry, grid);
  return grid;
}

/** A pavement mesh placed under a root: its offset there and its plan bounds in that frame. */
interface PlacedPavement {
  mesh: WeakRef<THREE.Mesh>;
  offset: THREE.Vector3;
  minX: number;
  minZ: number;
  maxX: number;
  maxZ: number;
}
interface PavementIndex {
  version: number;
  placed: PlacedPavement[];
  /** Tagged meshes not yet under the root (built, waiting for publication), tried again. */
  unplaced: WeakRef<THREE.Mesh>[];
  /** When `unplaced` was last tried (performance.now()). */
  tried: number;
}
const pavementIndexes = new WeakMap<THREE.Object3D, PavementIndex>();

// Every contact of every aircraft asks each tick, and parked aircraft every frame. Each question
// walked every pavement mesh ever tagged (evicted tiles stay until collected) and found each one's
// place again, which took a takeoff 1-2 ms a frame. Bounds are gathered once per tagging instead;
// a ground cut only removes pavement within them, so they stay a superset.
function pavementIndex(root: THREE.Object3D): PavementIndex {
  const version = taggedTerrainObjectsVersion(AIRPORT_PAVEMENT_MESH);
  let index = pavementIndexes.get(root);
  if (index === undefined || index.version !== version) {
    index = { version, placed: [], unplaced: [], tried: Number.NEGATIVE_INFINITY };
    for (const object of taggedTerrainObjects(AIRPORT_PAVEMENT_MESH))
      index.unplaced.push(new WeakRef(object as THREE.Mesh));
    pavementIndexes.set(root, index);
  }
  // Tiles prepared ahead of the aircraft, or cancelled and not yet collected, wait here too: tried
  // for every question, a fast flight's hundreds of them cost more than the questions themselves.
  // A published tile is found within PAVEMENT_RETRY_MS.
  // The clock only while some wait: asked on every question, it was a sixth of their cost.
  const now = index.unplaced.length > 0 ? performance.now() : Number.NEGATIVE_INFINITY;
  if (index.unplaced.length > 0 && now - index.tried >= PAVEMENT_RETRY_MS) {
    index.tried = now;
    const placed = index.placed;
    index.unplaced = index.unplaced.filter((ref) => {
      const mesh = ref.deref();
      if (mesh === undefined) return false;
      // Its parents only, until it is published: finding its offset refreshes each one's matrix.
      let parent: THREE.Object3D | null = mesh.parent;
      while (parent !== null && parent !== root) parent = parent.parent;
      if (parent === null) return true;
      // Tile layers sit at a fixed translation under the stream, as for tunnel queries; anything
      // else under the root was never sampled.
      const offset = terrainRootOffset(mesh, root);
      if (offset === null) return false;
      const geometry = mesh.geometry;
      if (geometry.boundingBox === null) geometry.computeBoundingBox();
      const box = geometry.boundingBox as THREE.Box3;
      placed.push({
        mesh: ref,
        offset,
        minX: box.min.x + offset.x,
        minZ: box.min.z + offset.z,
        maxX: box.max.x + offset.x,
        maxZ: box.max.z + offset.z,
      });
      return false;
    });
  }
  return index;
}

/**
 * Height of the visible airport pavement at (x, z) in `root`'s frame (the terrain stream's
 * object) where it is drawn just above `ground`, otherwise undefined. Aprons, taxiways and runways
 * are draped about half a metre above the terrain, so whatever stands on them, such as a parked
 * aircraft, rests at this height rather than the terrain's. Paved areas (car parks, plazas,
 * footway areas: {@link isAircraftPavementMesh}) count too, drawn 0.3 to 0.42 m up; where they
 * overlap airside pavement the higher surface is the one drawn, and the one returned.
 */
export function sampleAirportPavement(
  root: THREE.Object3D,
  x: number,
  z: number,
  ground: number,
): number | undefined {
  let top: number | undefined;
  for (const placed of pavementIndex(root).placed) {
    if (x < placed.minX || x > placed.maxX || z < placed.minZ || z > placed.maxZ) continue;
    const mesh = placed.mesh.deref();
    if (mesh === undefined) continue;
    const offset = placed.offset;
    const lx = x - offset.x,
      lz = z - offset.z;
    const geometry = mesh.geometry;
    if (geometry.boundingBox === null) geometry.computeBoundingBox();
    const box = geometry.boundingBox as THREE.Box3;
    if (lx < box.min.x || lx > box.max.x || lz < box.min.z || lz > box.max.z) continue;
    // An evicted tile keeps its cached offset: it must still be attached, and shown.
    let shown = false;
    for (let p: THREE.Object3D | null = mesh; p; p = p.parent) {
      if (!p.visible) break;
      if (p === root) {
        shown = true;
        break;
      }
    }
    if (!shown) continue;
    const grid = pavementGrid(geometry, box);
    const cell =
      Math.min(grid.side - 1, Math.floor((lz - grid.minZ) / grid.cell)) * grid.side +
      Math.min(grid.side - 1, Math.floor((lx - grid.minX) / grid.cell));
    const p = geometry.getAttribute('position').array;
    const index = corners(geometry);
    for (let i = grid.starts[cell] as number; i < (grid.starts[cell + 1] as number); i++) {
      const t = grid.triangles[i] as number;
      const a = (index?.[t * 3] ?? t * 3) * 3,
        b = (index?.[t * 3 + 1] ?? t * 3 + 1) * 3,
        c = (index?.[t * 3 + 2] ?? t * 3 + 2) * 3;
      const ax = p[a] as number,
        az = p[a + 2] as number,
        bx = p[b] as number,
        bz = p[b + 2] as number,
        cx = p[c] as number,
        cz = p[c + 2] as number;
      // Barycentric weights of the plan point; walls and skirts are degenerate in plan.
      const d = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz);
      if (Math.abs(d) < 1e-9) continue;
      const u = ((bz - cz) * (lx - cx) + (cx - bx) * (lz - cz)) / d;
      const v = ((cz - az) * (lx - cx) + (ax - cx) * (lz - cz)) / d;
      if (u < -1e-6 || v < -1e-6 || u + v > 1 + 1e-6) continue;
      const y =
        offset.y +
        u * (p[a + 1] as number) +
        v * (p[b + 1] as number) +
        (1 - u - v) * (p[c + 1] as number);
      if (y > ground && y <= ground + PAVEMENT_REACH && (top === undefined || y > top)) top = y;
    }
  }
  return top;
}

/** How the ground beside airport pavement meets it, for {@link sampleAirportSupport}. */
export interface AirportShoulder {
  /** Rise over run at which the ground beside the pavement rises to its edge. */
  grade: number;
  /** Terrain height at a point in the root's frame, for the ground's slope under the wheel. */
  ground(x: number, z: number): number | undefined;
}

/**
 * Rise over run of an airport pavement's shoulders for aircraft: its 0.48 m lift is met over
 * about 6 m. An airliner taxiing off a taxiway and back at 10 to 20 kt keeps its wheels on the
 * ground; met as a ledge at 10 kt, the edge threw it a meter into the air.
 */
export const AIRPORT_SHOULDER_GRADE = 0.08;

/** The point of a plan triangle nearest (px, pz): barycentric weights of a and b, and its distance. */
function nearestOnTriangle(
  ax: number,
  az: number,
  bx: number,
  bz: number,
  cx: number,
  cz: number,
  px: number,
  pz: number,
  out: { u: number; v: number; x: number; z: number; d: number },
): boolean {
  const det = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz);
  if (Math.abs(det) < 1e-9) return false;
  let x = px,
    z = pz;
  let u = ((bz - cz) * (x - cx) + (cx - bx) * (z - cz)) / det;
  let v = ((cz - az) * (x - cx) + (ax - cx) * (z - cz)) / det;
  if (u < 0 || v < 0 || u + v > 1) {
    let best = Infinity;
    const side = (sx: number, sz: number, ex: number, ez: number): void => {
      const dx = ex - sx,
        dz = ez - sz;
      const length = dx * dx + dz * dz;
      const s =
        length > 0 ? Math.max(0, Math.min(1, ((px - sx) * dx + (pz - sz) * dz) / length)) : 0;
      const qx = sx + dx * s,
        qz = sz + dz * s;
      const d = (qx - px) * (qx - px) + (qz - pz) * (qz - pz);
      if (d < best) {
        best = d;
        x = qx;
        z = qz;
      }
    };
    side(ax, az, bx, bz);
    side(bx, bz, cx, cz);
    side(cx, cz, ax, az);
    u = ((bz - cz) * (x - cx) + (cx - bx) * (z - cz)) / det;
    v = ((cz - az) * (x - cx) + (ax - cx) * (z - cz)) / det;
  }
  out.u = u;
  out.v = v;
  out.x = x;
  out.z = z;
  out.d = Math.hypot(x - px, z - pz);
  return true;
}

const nearest = { u: 0, v: 0, x: 0, z: 0, d: 0 };

/**
 * What a wheel stands on at an airport at (x, z) in `root`'s frame, over terrain at `ground`: the
 * pavement where it is drawn ({@link sampleAirportPavement}), and beside it the ground rising to
 * the pavement's edge at `shoulder.grade`. Undefined clear of the pavement and its shoulders,
 * where the terrain is what the wheel stands on.
 *
 * Pavement is draped half a metre above the terrain to stay clear of it in the depth buffer, not
 * because it stands there: built, a taxiway's edge meets the grass flush. Read as solid, the edge
 * was a ledge with nothing under it, and an aircraft rolling back onto it at taxiing speed was
 * thrown into the air. The pavement itself is not lowered, so an aircraft on it stands where it
 * is drawn; beside it a wheel rides up to the lift above the grass for the last meters.
 */
export function sampleAirportSupport(
  root: THREE.Object3D,
  x: number,
  z: number,
  ground: number,
  shoulder: AirportShoulder,
): number | undefined {
  const on = sampleAirportPavement(root, x, z, ground);
  if (on !== undefined || !(shoulder.grade > 0)) return on;
  const reach = PAVEMENT_REACH / shoulder.grade;
  let slope: [number, number] | undefined;
  let best: number | undefined;
  for (const placed of pavementIndex(root).placed) {
    if (
      x < placed.minX - reach ||
      x > placed.maxX + reach ||
      z < placed.minZ - reach ||
      z > placed.maxZ + reach
    )
      continue;
    const mesh = placed.mesh.deref();
    if (mesh === undefined) continue;
    let shown = false;
    for (let p: THREE.Object3D | null = mesh; p; p = p.parent) {
      if (!p.visible) break;
      if (p === root) {
        shown = true;
        break;
      }
    }
    if (!shown) continue;
    const offset = placed.offset;
    const lx = x - offset.x,
      lz = z - offset.z;
    const geometry = mesh.geometry;
    if (geometry.boundingBox === null) geometry.computeBoundingBox();
    const grid = pavementGrid(geometry, geometry.boundingBox as THREE.Box3);
    const cellOf = (value: number, from: number): number =>
      Math.max(0, Math.min(grid.side - 1, Math.floor((value - from) / grid.cell)));
    const p = geometry.getAttribute('position').array;
    const index = corners(geometry);
    for (let row = cellOf(lz - reach, grid.minZ); row <= cellOf(lz + reach, grid.minZ); row++)
      for (let col = cellOf(lx - reach, grid.minX); col <= cellOf(lx + reach, grid.minX); col++) {
        const cell = row * grid.side + col;
        for (let i = grid.starts[cell] as number; i < (grid.starts[cell + 1] as number); i++) {
          const t = grid.triangles[i] as number;
          const a = (index?.[t * 3] ?? t * 3) * 3,
            b = (index?.[t * 3 + 1] ?? t * 3 + 1) * 3,
            c = (index?.[t * 3 + 2] ?? t * 3 + 2) * 3;
          if (
            !nearestOnTriangle(
              p[a] as number,
              p[a + 2] as number,
              p[b] as number,
              p[b + 2] as number,
              p[c] as number,
              p[c + 2] as number,
              lx,
              lz,
              nearest,
            ) ||
            nearest.d > reach
          )
            continue;
          const { u, v } = nearest;
          const y =
            offset.y +
            u * (p[a + 1] as number) +
            v * (p[b + 1] as number) +
            (1 - u - v) * (p[c + 1] as number);
          if (slope === undefined) {
            const east = shoulder.ground(x + 1, z);
            const south = shoulder.ground(x, z + 1);
            slope = [
              east === undefined ? 0 : east - ground,
              south === undefined ? 0 : south - ground,
            ];
          }
          // How far the pavement stands above the terrain under its edge.
          const lift = y - (ground + slope[0] * (nearest.x - lx) + slope[1] * (nearest.z - lz));
          if (!(lift > 0) || lift > PAVEMENT_REACH) continue;
          const height = ground + lift - nearest.d * shoulder.grade;
          if (height > ground && (best === undefined || height > best)) best = height;
        }
      }
  }
  return best;
}

type Point = TerrainSemanticPoint;

/** One mapped line of a runway, taxiway, taxilane or stand, with the level it is stacked on. */
interface AirsideStrip {
  feature: TerrainSemanticTile['transportation'][number];
  kind: string;
  path: TerrainLinePath;
  width: number;
  /** Plan bounds widened by half the width. */
  bounds: [number, number, number, number];
  /** 0 on top; each level lies {@link AIRSIDE_STACK_STEP} under the one above. */
  level: number;
  /** Overlapping strips of its own family drawn above it. */
  under: AirsideStrip[];
}

/** Plan distance between segments ab and cd (zero where they cross). */
function segmentGap(a: Point, b: Point, c: Point, d: Point): number {
  const cross = (o: Point, p: Point, q: Point): number =>
    (p[0] - o[0]) * (q[1] - o[1]) - (p[1] - o[1]) * (q[0] - o[0]);
  const d1 = cross(a, b, c),
    d2 = cross(a, b, d),
    d3 = cross(c, d, a),
    d4 = cross(c, d, b);
  if (((d1 > 0 && d2 < 0) || (d1 < 0 && d2 > 0)) && ((d3 > 0 && d4 < 0) || (d3 < 0 && d4 > 0)))
    return 0;
  const toSegment = (p: Point, s: Point, e: Point): number => {
    const dx = e[0] - s[0],
      dz = e[1] - s[1];
    const length = dx * dx + dz * dz;
    const t =
      length > 0 ? Math.max(0, Math.min(1, ((p[0] - s[0]) * dx + (p[1] - s[1]) * dz) / length)) : 0;
    return Math.hypot(p[0] - s[0] - t * dx, p[1] - s[1] - t * dz);
  };
  return Math.min(toSegment(a, c, d), toSegment(b, c, d), toSegment(c, a, b), toSegment(d, a, b));
}

/** Whether two strips' pavement overlaps anywhere. */
function stripsOverlap(s: AirsideStrip, t: AirsideStrip): boolean {
  const [a, b] = [s.bounds, t.bounds];
  if (a[0] > b[2] || b[0] > a[2] || a[1] > b[3] || b[1] > a[3]) return false;
  const reach = (s.width + t.width) / 2;
  const p = s.path.points,
    q = t.path.points;
  for (let i = 1; i < p.length; i++)
    for (let j = 1; j < q.length; j++)
      if (segmentGap(p[i - 1] as Point, p[i] as Point, q[j - 1] as Point, q[j] as Point) < reach)
        return true;
  return false;
}

/**
 * Stack one family of strips (runways, or taxiways and taxilanes) so none shares a plane with
 * another it overlaps: widest first, then longest (a runway's whole surveyed length), each on the
 * highest level no overlapping strip holds, or with every level held the one fewest of them do.
 */
function stackAirside(strips: AirsideStrip[]): void {
  const order = strips
    .map((strip, i) => ({ strip, i }))
    .sort(
      (p, q) =>
        q.strip.width - p.strip.width || q.strip.path.length - p.strip.path.length || p.i - q.i,
    );
  const placed: AirsideStrip[] = [];
  for (const { strip } of order) {
    const held = new Array<number>(AIRSIDE_STACK_LEVELS).fill(0);
    const touching = placed.filter((other) => stripsOverlap(strip, other));
    for (const other of touching) held[other.level] = (held[other.level] ?? 0) + 1;
    strip.level = held.indexOf(Math.min(...held));
    strip.under = touching.filter((other) => other.level < strip.level);
    placed.push(strip);
  }
}

/** Sutherland-Hodgman: the part of convex `points` where `side` is at least zero. */
function keepSide(points: readonly Point[], side: (p: Point) => number): Point[] {
  const kept: Point[] = [];
  for (let i = 0; i < points.length; i++) {
    const a = points[i] as Point,
      b = points[(i + 1) % points.length] as Point;
    const da = side(a),
      db = side(b);
    if (da >= 0) kept.push(a);
    if (da >= 0 !== db >= 0) {
      const t = da / (da - db);
      kept.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
    }
  }
  return kept;
}

function planArea(points: readonly Point[]): number {
  let area = 0;
  for (let i = 0; i < points.length; i++) {
    const a = points[i] as Point,
      b = points[(i + 1) % points.length] as Point;
    area += a[0] * b[1] - b[0] * a[1];
  }
  return Math.abs(area) / 2;
}

/**
 * Convex `points` less the pavement of `over`, as convex pieces. Where runways cross, the
 * markings of the one on top carry on through the crossing and the other's stop at its edges,
 * as they are painted.
 */
function outsideStrips(points: readonly Point[], over: readonly AirsideStrip[]): Point[][] {
  let pieces: Point[][] = [[...points]];
  for (const strip of over) {
    const half = strip.width / 2;
    const line = strip.path.points;
    for (let i = 1; i < line.length && pieces.length > 0; i++) {
      const a = line[i - 1] as Point,
        b = line[i] as Point;
      const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (length < 1e-6) continue;
      const ux = (b[0] - a[0]) / length,
        uz = (b[1] - a[1]) / length;
      const along = (p: Point): number => (p[0] - a[0]) * ux + (p[1] - a[1]) * uz;
      const across = (p: Point): number => (p[1] - a[1]) * ux - (p[0] - a[0]) * uz;
      const next: Point[][] = [];
      for (const piece of pieces) {
        // Whole pieces clear of this stretch stay whole.
        if (
          piece.every((p) => across(p) <= -half) ||
          piece.every((p) => across(p) >= half) ||
          piece.every((p) => along(p) <= 0) ||
          piece.every((p) => along(p) >= length)
        ) {
          next.push(piece);
          continue;
        }
        const middle = keepSide(
          keepSide(piece, (p) => across(p) + half),
          (p) => half - across(p),
        );
        for (const part of [
          keepSide(piece, (p) => -half - across(p)),
          keepSide(piece, (p) => across(p) - half),
          keepSide(middle, (p) => -along(p)),
          keepSide(middle, (p) => along(p) - length),
        ])
          if (part.length >= 3 && planArea(part) > 1e-4) next.push(part);
      }
      pieces = next;
    }
  }
  return pieces;
}

/** No road wheel tracks, gutters, curbs, street lamps or car bays on airport pavement. */
export function appendAirportSurfaces(
  group: THREE.Group,
  tile: TerrainSemanticTile,
  context: TerrainPyramidTileLayerContext,
  options: TerrainSurfaceOptions,
  material?: THREE.Material,
): void {
  const pavement = new TerrainSurfaceMeshBuilder(context),
    paint = new TerrainSurfaceMeshBuilder(context);
  pavement.ensureAttribute('surfaceDetail', 4);
  paint.ensureAttribute('surfaceDetail', 4);
  const white = '#eee9d4',
    yellow = '#e8bd57';
  const markings = resolveTerrainSurfaceStyle(options.style, options.details).markings;
  for (const feature of tile.landcover) {
    const kind = feature.subclass ?? feature.class;
    const lift = AREA_LIFT[kind];
    if (lift === undefined) continue;
    for (const polygon of feature.polygons) {
      const start = pavement.vertexCount;
      appendTerrainSurfaceArea(
        pavement,
        polygon,
        new THREE.Color(feature.class === 'apron' ? '#aaa79e' : '#686b69'),
        lift,
      );
      pavement.surfaceSince(start, TERRAIN_SURFACE_KIND.plain);
    }
  }
  const strips: AirsideStrip[] = [];
  for (const f of tile.transportation) {
    if (!isAeroway(f)) continue;
    const kind = f.subclass ?? f.tags?.aeroway ?? f.class;
    if (!['runway', 'taxiway', 'taxilane', 'parking_position'].includes(kind)) continue;
    const width = Math.max(2, Math.min(150, f.width ?? (kind === 'runway' ? 30 : 18)));
    for (const line of f.lines) {
      const path = terrainLinePath(line, context.tileSize);
      if (path.length < 1) continue;
      const xs = path.points.map((p) => p[0]),
        zs = path.points.map((p) => p[1]);
      strips.push({
        feature: f,
        kind,
        path,
        width,
        bounds: [
          Math.min(...xs) - width / 2,
          Math.min(...zs) - width / 2,
          Math.max(...xs) + width / 2,
          Math.max(...zs) + width / 2,
        ],
        level: 0,
        under: [],
      });
    }
  }
  stackAirside(strips.filter((s) => s.kind === 'runway'));
  stackAirside(strips.filter((s) => s.kind === 'taxiway' || s.kind === 'taxilane'));
  // A painted area (threshold bar, aiming point, a designation's glyph), less any runway above.
  const paintArea = (
    points: readonly Point[],
    elevation: number,
    width: number,
    beneath: number,
    over: readonly AirsideStrip[],
  ): void => {
    for (const piece of over.length ? outsideStrips(points, over) : [points]) {
      const start = paint.vertexCount;
      paint.polygon(piece, new THREE.Color(white), elevation);
      // Stroke width drives the pavement shader's distance fade, just as for painted bands.
      paint.surfaceSince(start, TERRAIN_SURFACE_KIND.paint, undefined, width, 0, beneath);
    }
  };
  const rect = (
    path: TerrainLinePath,
    distance: number,
    across: number,
    width: number,
    length: number,
    elevation: number,
    beneath: number,
    over: readonly AirsideStrip[],
  ): void => {
    const a = sampleTerrainLine(path, distance - length / 2, across - width / 2),
      b = sampleTerrainLine(path, distance + length / 2, across - width / 2);
    const c = sampleTerrainLine(path, distance + length / 2, across + width / 2),
      d = sampleTerrainLine(path, distance - length / 2, across + width / 2);
    paintArea(
      [
        [a.x, a.z],
        [b.x, b.z],
        [c.x, c.z],
        [d.x, d.z],
      ],
      elevation,
      width,
      beneath,
      over,
    );
  };
  for (const strip of strips) {
    const { feature: f, kind, path, width } = strip;
    const runway = kind === 'runway',
      stand = kind === 'parking_position';
    const sink = strip.level * AIRSIDE_STACK_STEP;
    const unpaved = /^(GRS|TURF|GRE|GRAVEL|DIRT)|grass|gravel|ground|turf|sand/i.test(
      f.surface ?? '',
    );
    const concrete = /^(CON)|concrete/i.test(f.surface ?? '');
    // Markings fade into the pavement they are painted on as they narrow under a pixel.
    const beneath = { color: concrete ? '#aaa79e' : '#646766' };
    const beneathCode = terrainPaintBeneath(beneath);
    if (!stand)
      appendTerrainLineBand(
        pavement,
        path,
        {
          width,
          elevation: (runway ? RUNWAY_LIFT : TAXIWAY_LIFT) - sink,
          color: unpaved ? '#8b9570' : concrete ? '#aaa79e' : '#646766',
          surface: TERRAIN_SURFACE_KIND.plain,
        },
        { spacing: 24, maxElements: 2500 },
      );
    if (!markings || unpaved) continue;
    if (!runway) {
      appendTerrainLineBand(
        paint,
        path,
        {
          width: 0.24,
          color: yellow,
          elevation: TAXIWAY_PAINT_LIFT - sink,
          surface: TERRAIN_SURFACE_KIND.paint,
          beneath,
        },
        { spacing: 12, maxElements: 1500 },
      );
      continue;
    }
    const elevation = RUNWAY_PAINT_LIFT - sink;
    const under = strip.under;
    const clip = under.length
      ? { clip: (points: readonly Point[]): Point[][] => outsideStrips(points, under) }
      : {};
    for (const sign of [-1, 1])
      appendTerrainLineBand(
        paint,
        path,
        {
          width: 0.45,
          offset: sign * (width / 2 - 0.6),
          color: white,
          elevation,
          surface: TERRAIN_SURFACE_KIND.paint,
          beneath,
        },
        { spacing: 24, maxElements: 2500, ...clip },
      );
    // Only a complete surveyed runway has end labels: clipped map fragments aren't thresholds.
    const surveyed = String(f.id).startsWith('airport:');
    // On a surveyed runway the centerline starts past each end's designation, as it is painted,
    // rather than running under the numbers.
    const clear = surveyed ? 100 : 0;
    appendTerrainLineBand(
      paint,
      path,
      {
        width: Math.min(0.9, width / 40),
        color: white,
        elevation,
        surface: TERRAIN_SURFACE_KIND.paint,
        beneath,
        dash: [30, 30],
        phase: 0,
      },
      { spacing: 30, maxElements: 1500, start: clear, end: path.length - clear, ...clip },
    );
    if (!surveyed) continue;
    for (const end of [0, 1]) {
      const fromEnd = (d: number): number => (end ? path.length - d : d);
      const stripes = Math.min(8, Math.floor((width - 4) / 5));
      for (let i = 0; i < stripes; i++)
        rect(
          path,
          fromEnd(22),
          (i - (stripes - 1) / 2) * 4.5,
          1.8,
          30,
          elevation,
          beneathCode,
          under,
        );
      if (path.length > 1200)
        for (const side of [-1, 1])
          rect(
            path,
            fromEnd(300),
            side * width * 0.27,
            width * 0.12,
            40,
            elevation,
            beneathCode,
            under,
          );
      const label = f.ref?.split('/')[end];
      if (!label || !options.fonts) continue;
      const text = buildTextMesh(label, options.fonts, {
        font: options.fonts.roles?.highway ?? options.fonts.defaultFont,
        align: 'center',
        verticalAlign: 'center',
        size: 20,
        maxWidth: width * 0.64,
        maxHeight: 20,
        maxCharacters: 6,
      });
      const origin = sampleTerrainLine(path, fromEnd(75));
      const toward = sampleTerrainLine(path, fromEnd(76));
      const dx = toward.x - origin.x,
        dz = toward.z - origin.z;
      for (let i = 0; i < text.indices.length; i += 3) {
        const points = [0, 1, 2].map((j): Point => {
          const k = (text.indices[i + j] as number) * 3;
          const x = text.positions[k] as number,
            y = text.positions[k + 1] as number;
          return [origin.x - dz * x + dx * y, origin.z + dx * x + dz * y];
        });
        paintArea(points, elevation, 2, beneathCode, under);
      }
    }
  }
  for (const [builder, name] of [
    [pavement, AIRPORT_PAVEMENT_MESH],
    [paint, 'surfaces:airport-markings'],
  ] as const) {
    const mesh = builder.mesh(name, material);
    if (mesh) {
      mesh.userData[TERRAIN_PAVEMENT] = true;
      if (name === AIRPORT_PAVEMENT_MESH) tagAirportPavement(mesh);
      group.add(mesh);
    }
  }
}
