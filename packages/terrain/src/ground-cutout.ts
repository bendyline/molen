/** Model-owned openings in rendered ground. Heights remain available for anchoring. */
import {
  deriveRecoverable,
  discardGeometry,
  isRecoverableFromGpu,
  partsOf,
  type RecoverableRelease,
  type RenderParts,
  recoverGeometry,
  releaseRecoverable,
} from '@bendyline/molen-client/instancing';
import * as THREE from 'three';
import { compactScale, isCompactAttribute } from './compact-attributes';
import { setTerrainMeshParts } from './mesh-levels';

type Point = readonly [number, number];
export type TerrainGroundOutline = readonly Point[];
const owners = new WeakMap<THREE.Object3D, readonly TerrainGroundOutline[]>();
const ceilings = new WeakMap<THREE.Object3D, number>();
const floors = new WeakMap<THREE.Object3D, number>();
const pavementOpenings = new WeakMap<THREE.Object3D, readonly TerrainGroundOutline[]>();
const surfaces = new WeakSet<THREE.Mesh>();
const waterSurfaces = new WeakSet<THREE.Mesh>();
const waterOwners = new WeakSet<THREE.Object3D>();
const shorelineOwners = new WeakSet<THREE.Object3D>();
const shorelineSurfaces = new WeakSet<THREE.Mesh>();
const pavementSurfaces = new WeakSet<THREE.Mesh>();
const preservePavementOwners = new WeakSet<THREE.Object3D>();
const shorelineLevels = new WeakMap<THREE.Object3D, readonly number[]>();
const ownerRefs = new Set<WeakRef<THREE.Object3D>>();
const surfaceRefs = new Set<WeakRef<THREE.Mesh>>();
/** Each listed object's own entry in those sets, for `forgetTerrainGroundCutout`. */
const ownerRefOf = new WeakMap<THREE.Object3D, WeakRef<THREE.Object3D>>();
const surfaceRefOf = new WeakMap<THREE.Mesh, WeakRef<THREE.Mesh>>();
function listOwner(object: THREE.Object3D): void {
  if (owners.has(object)) return;
  const ref = new WeakRef(object);
  ownerRefs.add(ref);
  ownerRefOf.set(object, ref);
}
const cutScopes = new WeakSet<THREE.Object3D>();
const scopedOwners = new WeakSet<THREE.Object3D>();
const outlineCeilings = new WeakMap<THREE.Object3D, readonly number[]>();
interface CutState {
  source: THREE.BufferGeometry;
  rendered: THREE.BufferGeometry;
  key: string;
  /** What the cut was made from (see TerrainGroundCutoutController.update), cheaply compared. */
  depends?: number[];
  /** The source normals' version the rendered copy carries (see copyCutNormals). */
  normals?: number;
  release(): void;
}

const identities = new WeakMap<object, number>();
let nextIdentity = 1;
function identity(value: object): number {
  let id = identities.get(value);
  if (id === undefined) {
    id = nextIdentity++;
    identities.set(value, id);
  }
  return id;
}

/**
 * Openings mapped into a ground mesh's frame are rounded for its cut's key: a floating-origin
 * rebase moves both through world space, and the round trip changed the last digits, so the same
 * cut was made again, tens of milliseconds for each tile near a fast flight's path.
 */
function millimeters(value: number): number {
  return Math.round(value * 1000) / 1000;
}

/**
 * Gives a ground geometry the bounds three would, read straight off its position array.
 * computeBoundingBox and computeBoundingSphere walk the vertices through per-vertex accessors that
 * box every coordinate; over a Sydney flight that was a quarter of the time spent cutting ground
 * as tiles swapped in, and a large share of the page's garbage. Geometries this does not read
 * plainly (interleaved, normalized or morphed positions) keep three's own.
 */
function ensureBounds(geometry: THREE.BufferGeometry): void {
  if (geometry.boundingBox !== null && geometry.boundingSphere !== null) return;
  const position = geometry.getAttribute('position');
  if (
    !(position instanceof THREE.BufferAttribute) ||
    position.normalized ||
    position.itemSize !== 3 ||
    !ArrayBuffer.isView(position.array) ||
    geometry.morphAttributes.position !== undefined
  ) {
    if (geometry.boundingBox === null) geometry.computeBoundingBox();
    if (geometry.boundingSphere === null) geometry.computeBoundingSphere();
    return;
  }
  const p = position.array as ArrayLike<number>;
  const end = position.count * 3;
  if (geometry.boundingBox === null) {
    let minX = Number.POSITIVE_INFINITY,
      minY = Number.POSITIVE_INFINITY,
      minZ = Number.POSITIVE_INFINITY,
      maxX = Number.NEGATIVE_INFINITY,
      maxY = Number.NEGATIVE_INFINITY,
      maxZ = Number.NEGATIVE_INFINITY;
    for (let i = 0; i < end; i += 3) {
      const x = p[i] as number,
        y = p[i + 1] as number,
        z = p[i + 2] as number;
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
      if (z < minZ) minZ = z;
      if (z > maxZ) maxZ = z;
    }
    geometry.boundingBox = new THREE.Box3(
      new THREE.Vector3(minX, minY, minZ),
      new THREE.Vector3(maxX, maxY, maxZ),
    );
  }
  if (geometry.boundingSphere === null) {
    // Like three's: centered on the box, out to the farthest vertex.
    const center = geometry.boundingBox.getCenter(new THREE.Vector3());
    let farthest = 0;
    for (let i = 0; i < end; i += 3) {
      const dx = (p[i] as number) - center.x,
        dy = (p[i + 1] as number) - center.y,
        dz = (p[i + 2] as number) - center.z;
      const d = dx * dx + dy * dy + dz * dz;
      if (d > farthest) farthest = d;
    }
    geometry.boundingSphere = new THREE.Sphere(center, Math.sqrt(farthest));
  }
}

function sameNumbers(a: readonly number[], b: readonly number[]): boolean {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
  return true;
}
const states = new WeakMap<THREE.Mesh, CutState>();

/** Mark ground for model openings. Native shorelines clear elevation/landcover, not paving. */
export function markTerrainGroundSurface(mesh: THREE.Mesh, shoreline = true): void {
  if (!surfaces.has(mesh)) {
    const ref = new WeakRef(mesh);
    surfaceRefs.add(ref);
    surfaceRefOf.set(mesh, ref);
  }
  surfaces.add(mesh);
  waterSurfaces.delete(mesh);
  pavementSurfaces.delete(mesh);
  if (shoreline) shorelineSurfaces.add(mesh);
  else shorelineSurfaces.delete(mesh);
}

/**
 * Confine native shoreline openings to the ground within this object (a streamed tile): a tile's
 * water then cuts only its own ground and land cover, which it covers exactly. Unscoped, every
 * water triangle cut every overlapping ground mesh, so each level change of a neighboring tile's
 * water re-cut the ground around it: panning over Seattle's lakes and Sound held frames for
 * 70-600 ms, many times a second. Model-owned openings still cut across scopes.
 */
export function markTerrainGroundCutScope(object: THREE.Object3D): void {
  cutScopes.add(object);
}

/** Mark native water that can be replaced by an explicit model-owned water opening. */
export function markTerrainWaterSurface(mesh: THREE.Mesh): void {
  markTerrainGroundSurface(mesh, false);
  waterSurfaces.add(mesh);
}

/** Mark native road/sidewalk surfaces that a terrain-only bridge opening may retain. */
export function markTerrainPavementSurface(mesh: THREE.Mesh): void {
  markTerrainGroundSurface(mesh, false);
  pavementSurfaces.add(mesh);
}

/** How a mesh was marked as ground that openings cut, if it was (see the `mark…` functions). */
export type TerrainGroundSurfaceKind = 'shoreline' | 'ground' | 'water' | 'pavement';

/**
 * How `mesh` was marked as ground that openings cut, or undefined. For a mesh built where its
 * marks cannot follow it (a worker): hand this over with it, and `markTerrainGroundSurfaceKind`
 * where it lands, or openings never cut it.
 */
export function terrainGroundSurfaceKind(mesh: THREE.Mesh): TerrainGroundSurfaceKind | undefined {
  if (!surfaces.has(mesh)) return undefined;
  if (waterSurfaces.has(mesh)) return 'water';
  if (pavementSurfaces.has(mesh)) return 'pavement';
  return shorelineSurfaces.has(mesh) ? 'shoreline' : 'ground';
}

const tileSurfaces = new WeakSet<THREE.Mesh>();

/** Mark a streamed tile's own surface: the terrain grid `sampleSurfaceHeight` reads. */
export function markTerrainTileSurface(mesh: THREE.Mesh): void {
  markTerrainGroundSurface(mesh);
  tileSurfaces.add(mesh);
}

/**
 * Whether `mesh` is ground drawn over a tile's own surface: land cover, paving, painted bands,
 * banks and water. Each is draped a little above the terrain's heights to stay clear of it in the
 * depth buffer (land cover 0.18 m, airport pavement about half a metre), so a host that stands a
 * vehicle on the terrain's heights (`sampleSurfaceHeight`) and collides its parts with the drawn
 * scene meets these drapes above the ground its wheels roll on. Such a host collides with the
 * tile's own surface and lets its drapes pass. Bridge decks, rails and signs are not ground.
 */
export function isTerrainGroundDrape(mesh: THREE.Mesh): boolean {
  return surfaces.has(mesh) && !tileSurfaces.has(mesh);
}

/** Mark `mesh` as `terrainGroundSurfaceKind` found its counterpart marked. */
export function markTerrainGroundSurfaceKind(
  mesh: THREE.Mesh,
  kind: TerrainGroundSurfaceKind,
): void {
  if (kind === 'water') markTerrainWaterSurface(mesh);
  else if (kind === 'pavement') markTerrainPavementSurface(mesh);
  else markTerrainGroundSurface(mesh, kind === 'shoreline');
}

/** A simple model-local X/Z polygon. Only a visible owner opens the ground.
 * `maxHeight` limits removal to ground below this model-local Y, preserving terrain above a bore.
 * `minHeight` retains lower banks and caps removed high ground at that model-local Y.
 * Height-limited owners use translation and rotation about Y (no pitch/roll). */
export function setTerrainGroundCutout(
  object: THREE.Object3D,
  outline: TerrainGroundOutline,
  maxHeight?: number,
  options?: {
    preservePaving?: boolean;
    minHeight?: number;
    pavingOutlines?: readonly TerrainGroundOutline[];
    /**
     * The outlines lie within the owner's cut scope (its tile, see markTerrainGroundCutScope):
     * they cut only that scope's ground, as shorelines do. A city's tunnel bores are thousands
     * of owners; checked against every ground mesh, they made each pass cost 10 ms and more.
     */
    withinScope?: boolean;
    /** A ceiling per outline (model-local Y), in place of `maxHeight` for each. */
    ceilings?: readonly number[];
  },
): void {
  setTerrainGroundCutouts(object, [outline], maxHeight, options);
}

/** Separate model-local openings preserve ground between river channels, stairs and basements.
 * Replaces this owner's previous openings. The optional ceiling applies to every outline. */
export function setTerrainGroundCutouts(
  object: THREE.Object3D,
  outlines: readonly TerrainGroundOutline[],
  maxHeight?: number,
  options?: {
    preservePaving?: boolean;
    minHeight?: number;
    pavingOutlines?: readonly TerrainGroundOutline[];
    /**
     * The outlines lie within the owner's cut scope (its tile, see markTerrainGroundCutScope):
     * they cut only that scope's ground, as shorelines do. A city's tunnel bores are thousands
     * of owners; checked against every ground mesh, they made each pass cost 10 ms and more.
     */
    withinScope?: boolean;
    /** A ceiling per outline (model-local Y), in place of `maxHeight` for each. */
    ceilings?: readonly number[];
  },
): void {
  if (maxHeight !== undefined && !Number.isFinite(maxHeight))
    throw new Error('Ground cutout ceiling must be finite');
  if (options?.minHeight !== undefined && !Number.isFinite(options.minHeight))
    throw new Error('Ground cutout floor must be finite');
  if (options?.minHeight !== undefined && maxHeight !== undefined && options.minHeight > maxHeight)
    throw new Error('Ground cutout floor must not exceed its ceiling');
  if (!outlines.length || outlines.length > 64)
    throw new Error('Ground cutouts require 1–64 outlines');
  const polygons = outlines.map((outline) => {
    const points = outline.map(([x, z]) => [x, z] as Point);
    if (
      points.length > 3 &&
      points[0]?.[0] === points.at(-1)?.[0] &&
      points[0]?.[1] === points.at(-1)?.[1]
    )
      points.pop();
    if (points.length < 3 || points.length > 512 || points.some((p) => !p.every(Number.isFinite)))
      throw new Error('Ground cutout requires 3–512 finite X/Z vertices');
    return points;
  });
  const paving = options?.pavingOutlines?.map((outline) => {
    if (
      outline.length < 3 ||
      outline.length > 512 ||
      outline.some((p) => !p.every(Number.isFinite))
    )
      throw new Error('Paving cutout requires 3–512 finite X/Z vertices');
    return outline.map(([x, z]) => [x, z] as Point);
  });
  if ((paving?.length ?? 0) > 64) throw new Error('Paving cutouts require at most64 outlines');
  listOwner(object);
  owners.set(object, polygons);
  if (paving?.length) pavementOpenings.set(object, paving);
  else pavementOpenings.delete(object);
  waterOwners.delete(object);
  shorelineOwners.delete(object);
  if (options?.withinScope) scopedOwners.add(object);
  else scopedOwners.delete(object);
  const perOutline = options?.ceilings;
  if (perOutline !== undefined) {
    if (perOutline.length !== outlines.length || !perOutline.every(Number.isFinite))
      throw new Error('Ground cutout ceilings need one finite height per outline');
    outlineCeilings.set(object, [...perOutline]);
  } else outlineCeilings.delete(object);
  if (options?.preservePaving) preservePavementOwners.add(object);
  else preservePavementOwners.delete(object);
  if (options?.minHeight !== undefined) floors.set(object, options.minHeight);
  else floors.delete(object);
  if (maxHeight !== undefined) {
    ceilings.set(object, maxHeight);
  } else ceilings.delete(object);
}

/** Internal: triangles from the rendered native water, already triangulated around islands.
 * Tile residency owns these openings; loading a landmark is not required to expose a lake. */
export function setTerrainShorelineCutouts(
  object: THREE.Object3D,
  outlines: readonly TerrainGroundOutline[],
  levels: readonly number[],
): void {
  if (!outlines.length) return;
  listOwner(object);
  owners.set(object, outlines);
  pavementOpenings.delete(object);
  ceilings.delete(object);
  floors.delete(object);
  waterOwners.delete(object);
  shorelineOwners.add(object);
  preservePavementOwners.delete(object);
  shorelineLevels.set(object, levels);
}

/**
 * An object that is being disposed leaves the lists every cut pass walks: its openings no longer
 * cut, and its ground is no longer cut. Those lists hold weak references and drop a collected
 * object on their own, but a pass dereferences every entry to find that out, and a browser keeps
 * whatever a job has dereferenced until the job ends. A frame that renders for most of its job
 * ends its collections inside it, so an object dereferenced every frame is never collected: an
 * evicted tile's ground mesh held the whole tile through its parent, and a flight kept every
 * tile it had evicted (4.4 GiB of buffers after 150 s over Osaka, all of it freed by a
 * collection forced from outside a frame). The terrain stream and the semantic layers call this
 * for what they dispose (`retireTerrainObjects`).
 * @internal
 */
export function forgetTerrainGroundCutout(object: THREE.Object3D): void {
  const owner = ownerRefOf.get(object);
  if (owner !== undefined) {
    ownerRefs.delete(owner);
    ownerRefOf.delete(object);
    owners.delete(object);
  }
  const surface = surfaceRefOf.get(object as THREE.Mesh);
  if (surface !== undefined) {
    surfaceRefs.delete(surface);
    surfaceRefOf.delete(object as THREE.Mesh);
    surfaces.delete(object as THREE.Mesh);
  }
}

/** Replace only native water within this visible owner's footprint. Ground remains intact. */
export function setTerrainWaterCutout(object: THREE.Object3D, outline: TerrainGroundOutline): void {
  setTerrainGroundCutout(object, outline);
  waterOwners.add(object);
}

/** Original regular grid, used by terrain height morphs and normal-apron updates. */
export function terrainGroundSourceGeometry(mesh: THREE.Mesh): THREE.BufferGeometry {
  return states.get(mesh)?.source ?? mesh.geometry;
}

function signedArea(points: readonly Point[]): number {
  return (
    points.reduce((a, p, i) => {
      const q = points[(i + 1) % points.length] as Point;
      return a + p[0] * q[1] - q[0] * p[1];
    }, 0) / 2
  );
}
function bounds(points: readonly Point[]): [number, number, number, number] {
  return [
    Math.min(...points.map((p) => p[0])),
    Math.min(...points.map((p) => p[1])),
    Math.max(...points.map((p) => p[0])),
    Math.max(...points.map((p) => p[1])),
  ];
}
function overlaps(a: readonly number[], b: readonly number[]): boolean {
  return (
    (a[0] as number) < (b[2] as number) &&
    (a[2] as number) > (b[0] as number) &&
    (a[1] as number) < (b[3] as number) &&
    (a[3] as number) > (b[1] as number)
  );
}
function pieces(outline: TerrainGroundOutline): Point[][] {
  let points = outline.slice();
  if (
    points.length > 3 &&
    points[0]?.[0] === points.at(-1)?.[0] &&
    points[0]?.[1] === points.at(-1)?.[1]
  )
    points.pop();
  if (signedArea(points) < 0) points = points.reverse();
  // Most stadium footprints are convex: retain one cutter instead of a fan of triangles.
  const convex = points.every((p, i) => {
    const q = points[(i + 1) % points.length] as Point,
      r = points[(i + 2) % points.length] as Point;
    return (q[0] - p[0]) * (r[1] - q[1]) - (q[1] - p[1]) * (r[0] - q[0]) >= -1e-8;
  });
  if (convex) return [points];
  return THREE.ShapeUtils.triangulateShape(
    points.map((p) => new THREE.Vector2(...p)),
    [],
  ).map((t) => t.map((i) => points[i] as Point));
}
/**
 * One side of a cutter: an outline edge from (ax, az) along (ex, ez), positive to its left; or
 * a ceiling (positive below `h`) or floor (positive above it). Made once per cut, not per clipped
 * triangle: closures per triangle and cutter were most of a streaming flight's garbage.
 */
interface ClipPlane {
  kind: 0 | 1 | 2;
  ax: number;
  az: number;
  ex: number;
  ez: number;
  h: number;
}

function planeDistance(plane: ClipPlane, p: readonly number[]): number {
  if (plane.kind === 0)
    return plane.ex * ((p[2] as number) - plane.az) - plane.ez * ((p[0] as number) - plane.ax);
  return plane.kind === 1 ? plane.h - (p[1] as number) : (p[1] as number) - plane.h;
}

/**
 * A fan triangle whose cross product, squared, is under this is not drawn: one of less than a
 * thousandth of a square millimeter.
 */
const SLIVER = 1e-18;

/** Whether any triangle of a polygon's fan would be drawn. A part without one is no ground. */
function hasArea(polygon: number[][]): boolean {
  const a = polygon[0] as number[];
  for (let j = 1; j + 1 < polygon.length; j++) {
    const b = polygon[j] as number[],
      c = polygon[j + 1] as number[];
    const ux = (b[0] as number) - (a[0] as number),
      uy = (b[1] as number) - (a[1] as number),
      uz = (b[2] as number) - (a[2] as number),
      vx = (c[0] as number) - (a[0] as number),
      vy = (c[1] as number) - (a[1] as number),
      vz = (c[2] as number) - (a[2] as number);
    const cx = uy * vz - uz * vy,
      cy = uz * vx - ux * vz,
      cz = ux * vy - uy * vx;
    if (cx * cx + cy * cy + cz * cz >= SLIVER) return true;
  }
  return false;
}

/** Each point's distance from the plane `planeSide` last looked at, for `splitByPlane`. */
let planeDistances = new Float64Array(32);

/**
 * Which side of a plane a polygon lies on: 1 with no point strictly on its negative side, -1 with
 * none strictly on its positive side, 0 when it has points on both and the plane splits it.
 *
 * A polygon that only touches the plane is on one side of it, and splitting it would give the
 * polygon back with a second piece of no area along the touching edge. Openings share edge lines
 * (a bore's segments run end to end and side by side), so such pieces were split again by each
 * opening they touched, into more pieces of no area: one triangle of a coarse tile under Rome's
 * tunnels became 81,835 parts at once, and a cut that draws 4,000 triangles made 3 million parts.
 * That was gigabytes of garbage in seconds, on the page's thread, and ended the page on a phone.
 */
function planeSide(polygon: number[][], plane: ClipPlane): -1 | 0 | 1 {
  const n = polygon.length;
  if (planeDistances.length < n) planeDistances = new Float64Array(n * 2);
  let negative = false,
    positive = false;
  for (let i = 0; i < n; i++) {
    const d = planeDistance(plane, polygon[i] as number[]);
    planeDistances[i] = d;
    if (d < 0) negative = true;
    else if (d > 0) positive = true;
  }
  return !negative ? 1 : !positive ? -1 : 0;
}

/**
 * Split `polygon` by the plane `planeSide` just found it to straddle, in one walk: the part on
 * the plane's negative side is added to `outside`, the part on its positive side to `inside`.
 * Each part is what a walk of its own would give (the same points in the same order, by the same
 * arithmetic), so cuts are unchanged; a point made where an edge crosses the plane is made once
 * and stands in both. Two walks made every such point twice, and they were a quarter of what a
 * cut left behind for the collector.
 */
function splitByPlane(polygon: number[][], outside: number[][], inside: number[][]): void {
  const n = polygon.length;
  for (let i = 0; i < n; i++) {
    const p = polygon[i] as number[],
      q = polygon[(i + 1) % n] as number[],
      dp = planeDistances[i] as number,
      dq = planeDistances[(i + 1) % n] as number;
    // A point on the plane (a distance of zero, of either sign) is on both sides.
    const pIn = dp >= 0,
      pOut = dp <= 0,
      qIn = dq >= 0,
      qOut = dq <= 0;
    if (pIn) inside.push(p);
    if (pOut) outside.push(p);
    const crossesIn = pIn !== qIn,
      crossesOut = pOut !== qOut;
    if (crossesIn || crossesOut) {
      // The same quotient from either side: both terms change sign together.
      const t = crossesIn ? dp / (dp - dq) : -dp / (-dp - -dq);
      const point = new Array<number>(p.length);
      for (let k = 0; k < p.length; k++)
        point[k] = (p[k] as number) + ((q[k] as number) - (p[k] as number)) * t;
      if (crossesIn) inside.push(point);
      if (crossesOut) outside.push(point);
    }
  }
}

/** Subtract exact polygon boundaries, interpolating Y and all vertex attributes at new edges.
 * Handles indexed grids, coarse triangles covering the entire opening, and concave outlines.
 * It never drops a whole grid cell just because one corner lies within an opening. */
export function subtractTerrainGroundGeometry(
  source: THREE.BufferGeometry,
  outlines: readonly TerrainGroundOutline[],
  maxHeights: readonly (number | undefined)[] = [],
  minHeights: readonly (number | undefined)[] = [],
): THREE.BufferGeometry {
  const steps = terrainGroundCutSteps(source, outlines, maxHeights, minHeights);
  for (;;) {
    const step = steps.next();
    if (step.done) return step.value;
  }
}

/** One attribute of a ground geometry as plain values, to cross to a cut made elsewhere and back. */
export interface TerrainGroundCutAttribute {
  name: string;
  array: THREE.TypedArray;
  itemSize: number;
  normalized: boolean;
}

interface CutGroup {
  start: number;
  count: number;
  materialIndex?: number;
}

/**
 * A ground geometry and the openings to cut from it, as plain arrays: what
 * `subtractTerrainGroundGeometry` reads, for a `TerrainGroundCutter` that makes the cut in a
 * worker. Posted without a transfer list, the arrays are copied and the geometry stays whole.
 */
export interface TerrainGroundCutRequest {
  attributes: TerrainGroundCutAttribute[];
  index: THREE.TypedArray | undefined;
  groups: CutGroup[];
  drawRange: { start: number; count: number };
  /** The source's parts and their coarser versions (mesh-levels.ts), each of which is cut. */
  parts?: RenderParts;
  /** The source's bounds where it has them (box min and max, sphere center and radius). */
  bounds: number[] | undefined;
  outlines: TerrainGroundOutline[];
  maxHeights: (number | undefined)[];
  minHeights: (number | undefined)[];
}

/** The cut geometry on its way back (see `TerrainGroundCutRequest`). */
export interface TerrainGroundCutResult {
  attributes: TerrainGroundCutAttribute[];
  index: THREE.TypedArray | undefined;
  groups: CutGroup[];
  parts?: RenderParts;
  bounds: number[] | undefined;
}

/**
 * Makes a cut somewhere other than the calling thread. Resolves to undefined when it cannot
 * (cancelled, or nobody there to make it), and the controller then makes the cut itself.
 */
export type TerrainGroundCutter = (
  request: TerrainGroundCutRequest,
  signal: AbortSignal,
) => Promise<TerrainGroundCutResult | undefined>;

function plainBounds(geometry: THREE.BufferGeometry): number[] | undefined {
  const box = geometry.boundingBox,
    sphere = geometry.boundingSphere;
  if (box === null || sphere === null) return undefined;
  return [...box.min.toArray(), ...box.max.toArray(), ...sphere.center.toArray(), sphere.radius];
}

function plainAttributes(geometry: THREE.BufferGeometry): TerrainGroundCutAttribute[] | undefined {
  const attributes: TerrainGroundCutAttribute[] = [];
  for (const [name, attribute] of Object.entries(geometry.attributes)) {
    // Interleaved or generic attributes do not cross as they are: such a cut is made here.
    if (!(attribute instanceof THREE.BufferAttribute) || !ArrayBuffer.isView(attribute.array))
      return undefined;
    attributes.push({
      name,
      array: attribute.array,
      itemSize: attribute.itemSize,
      normalized: attribute.normalized,
    });
  }
  return attributes;
}

function geometryFrom(
  attributes: readonly TerrainGroundCutAttribute[],
  index: THREE.TypedArray | undefined,
  groups: readonly CutGroup[],
  bounds: readonly number[] | undefined,
  parts: RenderParts | undefined,
): THREE.BufferGeometry {
  const geometry = new THREE.BufferGeometry();
  // In the order given: a cut lays its vertices out by it.
  for (const { name, array, itemSize, normalized } of attributes)
    geometry.setAttribute(name, new THREE.BufferAttribute(array, itemSize, normalized));
  if (index !== undefined) geometry.setIndex(new THREE.BufferAttribute(index, 1));
  for (const group of groups) geometry.addGroup(group.start, group.count, group.materialIndex);
  if (bounds !== undefined) {
    const n = bounds as number[];
    geometry.boundingBox = new THREE.Box3(
      new THREE.Vector3(n[0], n[1], n[2]),
      new THREE.Vector3(n[3], n[4], n[5]),
    );
    geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(n[6], n[7], n[8]), n[9]);
  }
  if (parts !== undefined) setTerrainMeshParts(geometry, parts);
  return geometry;
}

/**
 * A cut as a request a `TerrainGroundCutter` can take elsewhere, or undefined for a geometry that
 * cannot cross as plain arrays (interleaved attributes, morph targets).
 */
export function terrainGroundCutRequest(
  source: THREE.BufferGeometry,
  outlines: readonly TerrainGroundOutline[],
  maxHeights: readonly (number | undefined)[] = [],
  minHeights: readonly (number | undefined)[] = [],
): TerrainGroundCutRequest | undefined {
  const attributes = plainAttributes(source);
  if (attributes === undefined || Object.keys(source.morphAttributes).length > 0) return undefined;
  if (source.index !== null && !ArrayBuffer.isView(source.index.array)) return undefined;
  const parts = partsOf(source);
  return {
    attributes,
    index: source.index === null ? undefined : source.index.array,
    groups: source.groups.map((group) => ({ ...group })),
    drawRange: { start: source.drawRange.start, count: source.drawRange.count },
    ...(parts === undefined ? {} : { parts }),
    bounds: plainBounds(source),
    outlines: [...outlines],
    maxHeights: [...maxHeights],
    minHeights: [...minHeights],
  };
}

/**
 * Make the cut a `TerrainGroundCutRequest` asks for (`subtractTerrainGroundGeometry`, on the
 * geometry rebuilt from its arrays). `transfer` lists the result's buffers, for a worker to hand
 * them back without a copy.
 */
export function cutTerrainGroundRequest(request: TerrainGroundCutRequest): {
  result: TerrainGroundCutResult;
  transfer: ArrayBufferLike[];
} {
  const source = geometryFrom(
    request.attributes,
    request.index,
    request.groups,
    request.bounds,
    request.parts,
  );
  source.setDrawRange(request.drawRange.start, request.drawRange.count);
  const cut = subtractTerrainGroundGeometry(
    source,
    request.outlines,
    request.maxHeights,
    request.minHeights,
  );
  const attributes = plainAttributes(cut) as TerrainGroundCutAttribute[];
  const index = cut.index === null ? undefined : cut.index.array;
  const parts = partsOf(cut);
  const transfer = new Set<ArrayBufferLike>(attributes.map(({ array }) => array.buffer));
  if (index !== undefined) transfer.add(index.buffer);
  return {
    result: {
      attributes,
      index,
      groups: cut.groups.map((group) => ({ ...group })),
      ...(parts === undefined ? {} : { parts }),
      bounds: plainBounds(cut),
    },
    transfer: [...transfer],
  };
}

/** A sliced cut pauses once a slice has run SLICE_MS, checking the clock every SLICE_CHECK work
 * units: a triangle copied whole counts 1, one near an opening 5, and a clipped one CLIP_WORK
 * more for each opening it is clipped against (one under many water triangles can take a
 * millisecond on its own, and a flat count let a harbor's slices run past 10 ms). */
const SLICE_MS = 1;
const SLICE_CHECK = 256;
const CLIP_WORK = 24;
/** A grid cell without openings. */
const NO_CUTTERS: readonly number[] = [];

/**
 * subtractTerrainGroundGeometry in slices: it pauses after about SLICE_MS of work and returns the
 * geometry when done. A coarse tile under Puget Sound took 300 ms to cut in one go.
 */
function* terrainGroundCutSteps(
  source: THREE.BufferGeometry,
  outlines: readonly TerrainGroundOutline[],
  maxHeights: readonly (number | undefined)[],
  minHeights: readonly (number | undefined)[],
): Generator<void, THREE.BufferGeometry> {
  let work = 0;
  let slice = performance.now();
  const names = ['position', ...Object.keys(source.attributes).filter((n) => n !== 'position')];
  const attrs = names.map((n) => source.getAttribute(n));
  const cutters = outlines.flatMap((outline, i) =>
    pieces(outline).map((points) => {
      const maxHeight = maxHeights[i];
      const minHeight = minHeights[i];
      const planes: ClipPlane[] = points.map((a, j) => {
        const b = points[(j + 1) % points.length] as Point;
        return { kind: 0, ax: a[0], az: a[1], ex: b[0] - a[0], ez: b[1] - a[1], h: 0 };
      });
      // A bore removes only ground below its ceiling. The hill above it stays intact.
      if (maxHeight !== undefined)
        planes.push({ kind: 1, ax: 0, az: 0, ex: 0, ez: 0, h: maxHeight });
      // Bridges remove only obstructing high ground, retaining lower dry banks.
      if (minHeight !== undefined)
        planes.push({ kind: 2, ax: 0, az: 0, ex: 0, ez: 0, h: minHeight });
      return { points, bounds: bounds(points), maxHeight, minHeight, planes };
    }),
  );
  // A mapped bore has hundreds of short cutters. Index them so a fine DEM triangle
  // only visits nearby segments instead of scanning every opening on the tile.
  const cellSize = 64;
  // Numeric cell keys: tile-local cells are well within ±32768 of the origin.
  const cellKey = (x: number, z: number): number => (x + 32768) * 65536 + (z + 32768);
  const cells = new Map<number, number[]>();
  const broad: number[] = [];
  const cellBounds = (box: readonly number[]): [number, number, number, number] => [
    Math.floor((box[0] as number) / cellSize),
    Math.floor((box[1] as number) / cellSize),
    Math.floor((box[2] as number) / cellSize),
    Math.floor((box[3] as number) / cellSize),
  ];
  if (cutters.length > 16)
    cutters.forEach((cutter, i) => {
      const [x0, z0, x1, z1] = cellBounds(cutter.bounds);
      if ((x1 - x0 + 1) * (z1 - z0 + 1) > 256) {
        broad.push(i);
        return;
      }
      for (let x = x0; x <= x1; x++)
        for (let z = z0; z <= z1; z++) {
          const key = cellKey(x, z),
            values = cells.get(key) ?? [];
          values.push(i);
          cells.set(key, values);
        }
    });
  // The query each cutter was last considered for: one spanning several of a triangle's cells is
  // taken once. A set of candidates, spread, sorted and filtered for each triangle near an
  // opening was most of a cut's time, more than the clipping itself.
  const considered = new Uint32Array(cutters.length);
  let query = 0;
  const nearbyCutters = (box: readonly number[]): typeof cutters => {
    const [x0, z0, x1, z1] = cellBounds(box);
    if (cutters.length <= 16 || (x1 - x0 + 1) * (z1 - z0 + 1) > 256)
      return cutters.filter((c) => overlaps(box, c.bounds));
    query++;
    const found: number[] = [];
    const consider = (i: number): void => {
      if (considered[i] === query) return;
      considered[i] = query;
      if (overlaps(box, (cutters[i] as (typeof cutters)[number]).bounds)) found.push(i);
    };
    for (const i of broad) consider(i);
    for (let x = x0; x <= x1; x++)
      for (let z = z0; z <= z1; z++)
        for (const i of cells.get(cellKey(x, z)) ?? NO_CUTTERS) consider(i);
    // In the cutters' own order, as before.
    if (found.length > 1) found.sort((a, b) => a - b);
    return found.map((i) => cutters[i] as (typeof cutters)[number]);
  };
  // The union of every cutter's bounds, which most of a tile's triangles lie outside.
  const reach = [Infinity, Infinity, -Infinity, -Infinity];
  for (const { bounds: b } of cutters) {
    reach[0] = Math.min(reach[0] as number, b[0]);
    reach[1] = Math.min(reach[1] as number, b[1]);
    reach[2] = Math.max(reach[2] as number, b[2]);
    reach[3] = Math.max(reach[3] as number, b[3]);
  }
  const [reachMinX, reachMinZ, reachMaxX, reachMaxZ] = reach as [number, number, number, number];
  // A city tile's thousands of openings, planed and indexed, are a slice of their own.
  if (performance.now() - slice > SLICE_MS) {
    yield;
    slice = performance.now();
  }
  // Whether any cutter's bounds overlap a box: nearbyCutters without building the list. Most of a
  // tile's triangles lie away from every opening and take the plain copy below.
  const touchesCutter = (minX: number, minZ: number, maxX: number, maxZ: number): boolean => {
    if (minX >= reachMaxX || maxX <= reachMinX || minZ >= reachMaxZ || maxZ <= reachMinZ)
      return false;
    const hits = (i: number): boolean => {
      const b = (cutters[i] as (typeof cutters)[number]).bounds;
      return minX < b[2] && maxX > b[0] && minZ < b[3] && maxZ > b[1];
    };
    const x0 = Math.floor(minX / cellSize),
      z0 = Math.floor(minZ / cellSize),
      x1 = Math.floor(maxX / cellSize),
      z1 = Math.floor(maxZ / cellSize);
    if (cutters.length <= 16 || (x1 - x0 + 1) * (z1 - z0 + 1) > 256) {
      for (let i = 0; i < cutters.length; i++) if (hits(i)) return true;
      return false;
    }
    for (const i of broad) if (hits(i)) return true;
    for (let x = x0; x <= x1; x++)
      for (let z = z0; z <= z1; z++)
        for (const i of cells.get(cellKey(x, z)) ?? NO_CUTTERS) if (hits(i)) return true;
    return false;
  };
  const index = source.index;
  const count = index?.count ?? source.getAttribute('position').count;
  // A mesh in parts is cut part by part, and so is every coarser version of them, which lie past
  // its draw range (mesh-levels.ts), and each version for shadow maps, which is one run: the cut
  // then has the same parts, wherever they landed.
  const whole = partsOf(source);
  const ranges: { start: number; end: number; materialIndex?: number }[] =
    whole === undefined
      ? (source.groups.length ? source.groups : [{ start: 0, count, materialIndex: 0 }]).map(
          (group) => ({
            start: Math.max(group.start, source.drawRange.start),
            end: Math.min(
              count,
              group.start + group.count,
              source.drawRange.start + source.drawRange.count,
            ),
            ...(group.materialIndex === undefined ? {} : { materialIndex: group.materialIndex }),
          }),
        )
      : [
          ...partVersions(whole).flatMap((starts) =>
            Array.from({ length: starts.length - 1 }, (_, part) => ({
              start: starts[part] as number,
              end: starts[part + 1] as number,
            })),
          ),
          ...(whole.shadow ?? []).map(({ start, count }) => ({ start, end: start + count })),
        ];
  /** Where each range's triangles begin in the cut. */
  const landed: number[] = [];
  const result = new THREE.BufferGeometry();
  // Indexed output over a copy of every source vertex: triangles away from all openings keep their
  // own indices, and only clipped pieces add vertices. A tile with one small opening is then a
  // bulk copy and an index pass; de-indexing every triangle took tens of milliseconds a tile.
  // Clipped pieces' vertices gather apart, and each attribute is allocated once at its final size:
  // growing and trimming whole copies of a tile's attributes was most of a flight's garbage.
  const sizes = attrs.map((a) => a.itemSize);
  const sourceVertices = (attrs[0] as THREE.BufferAttribute).count;
  let capacity = 256;
  let added = attrs.map((_, k) => new Float32Array(capacity * (sizes[k] as number)));
  let written = sourceVertices;
  // Room for every source triangle and a few hundred clipped pieces, so most cuts never grow it.
  let indices = new Uint32Array(Math.max(3, count + 768));
  let indexed = 0;
  const pushIndex = (value: number): void => {
    if (indexed === indices.length) {
      const grown = new Uint32Array(indices.length * 2);
      grown.set(indices);
      indices = grown;
    }
    indices[indexed++] = value;
  };
  const writeVertex = (values: readonly number[]): void => {
    const slot = written - sourceVertices;
    if (slot === capacity) {
      capacity *= 2;
      added = added.map((output, k) => {
        const grown = new Float32Array(capacity * (sizes[k] as number));
        grown.set(output);
        return grown;
      });
    }
    let offset = 0;
    for (let k = 0; k < attrs.length; k++) {
      const size = sizes[k] as number;
      const output = added[k] as Float32Array;
      for (let j = 0; j < size; j++) output[slot * size + j] = values[offset + j] as number;
      offset += size;
    }
    pushIndex(written++);
  };
  // Each source vertex's sides outside the union of the openings' bounds (left, right, near, far),
  // as touchesCutter tests them: a triangle whose corners share a side misses every opening.
  const sides = new Uint8Array(sourceVertices);
  {
    const position = attrs[0] as THREE.BufferAttribute;
    for (let v = 0; v < sourceVertices; v++) {
      const x = position.getX(v),
        z = position.getZ(v);
      sides[v] =
        (x <= reachMinX ? 1 : 0) |
        (x >= reachMaxX ? 2 : 0) |
        (z <= reachMinZ ? 4 : 0) |
        (z >= reachMaxZ ? 8 : 0);
    }
  }
  // Whether a convex opening misses a triangle: all three corners strictly outside one of its
  // edges, or strictly above its ceiling. Bounds alone let a long diagonal canal send a fifth of
  // a tile through clipping that only copied each triangle back out, as new vertices.
  // Written out over the three corners: a function made for each edge of each opening near each
  // triangle was garbage by the million on a city tile.
  const misses = (
    cutter: (typeof cutters)[number],
    corners: readonly (readonly [number, number, number])[],
  ): boolean => {
    const c0 = corners[0] as readonly [number, number, number],
      c1 = corners[1] as readonly [number, number, number],
      c2 = corners[2] as readonly [number, number, number];
    const ceiling = cutter.maxHeight;
    if (ceiling !== undefined && c0[1] > ceiling && c1[1] > ceiling && c2[1] > ceiling) return true;
    const floor = cutter.minHeight;
    if (floor !== undefined && c0[1] < floor && c1[1] < floor && c2[1] < floor) return true;
    const points = cutter.points;
    for (let j = 0; j < points.length; j++) {
      const a = points[j] as Point,
        b = points[(j + 1) % points.length] as Point;
      const ex = b[0] - a[0],
        ez = b[1] - a[1];
      if (
        ex * (c0[2] - a[1]) - ez * (c0[0] - a[0]) < 0 &&
        ex * (c1[2] - a[1]) - ez * (c1[0] - a[0]) < 0 &&
        ex * (c2[2] - a[1]) - ez * (c2[0] - a[0]) < 0
      )
        return true;
    }
    return false;
  };
  // The parts of a triangle as openings are taken from it, and each part's bounds in x and z
  // beside it (four numbers a part; the first is NaN until the part is measured). Every part is
  // tried against every opening near its triangle, and coarse ground under a city's openings has
  // hundreds of openings to a triangle. Two things made that 16 GB of garbage in the minute a
  // view took to arrive in Rome, on the page's thread, which ended the page on a phone:
  // - each part was measured again for each opening, into a new list, walked by an iterator.
  //   The lists here are written by position and counted, never emptied, so they keep their room
  //   from one opening and one triangle to the next;
  // - an opening whose bounds overlapped a part was taken from it edge by edge even when it lay
  //   clear of the part, which cut the part along each of the opening's edge lines for nothing.
  //   Parts multiplied into thousands, and so did the triangles drawn (see `clearOf`).
  let parts: number[][][] = [];
  let partBounds: number[] = [];
  let partCount = 0;
  let nextParts: number[][][] = [];
  let nextBounds: number[] = [];
  let nextCount = 0;
  // Whether an opening lies clear of a part: no point of the part inside one of the opening's
  // sides (an edge, its ceiling or its floor), on it at most. What `misses` asks of a whole
  // triangle, asked of each part: taking the opening from it would only return it in pieces.
  // A part that touches the side counts as clear: the parts beside a straight bore touch the
  // side line of every segment of it, and each segment cut them across at its ends for nothing.
  const clearOf = (planes: readonly ClipPlane[], polygon: number[][]): boolean => {
    for (let n = 0; n < planes.length; n++) {
      const plane = planes[n] as ClipPlane;
      let outside = true;
      for (let k = 0; k < polygon.length && outside; k++)
        outside = planeDistance(plane, polygon[k] as number[]) <= 0;
      if (outside) return true;
    }
    return false;
  };
  const normalIndex = names.indexOf('normal');
  let normalOffset = 0;
  for (let k = 0; k < normalIndex; k++)
    normalOffset += (attrs[k] as THREE.BufferAttribute).itemSize;
  for (const { start: first, end, materialIndex } of ranges) {
    const start = indexed;
    landed.push(start);
    const position = attrs[0] as THREE.BufferAttribute;
    // Read plain float positions and the index straight from their arrays: the accessors cost a
    // tile with a single opening most of its cut.
    const xyz =
      position instanceof THREE.BufferAttribute &&
      !position.normalized &&
      position.array instanceof Float32Array
        ? position.array
        : undefined;
    const stride = position.itemSize;
    const order = index?.array;
    for (let i = first; i + 2 < end; i += 3) {
      if (++work >= SLICE_CHECK) {
        work = 0;
        if (performance.now() - slice > SLICE_MS) {
          yield;
          slice = performance.now();
        }
      }
      const v0 = order ? (order[i] as number) : i,
        v1 = order ? (order[i + 1] as number) : i + 1,
        v2 = order ? (order[i + 2] as number) : i + 2;
      // All three corners on one outer side of every opening: the plain copy, from one byte each.
      if (((sides[v0] as number) & (sides[v1] as number) & (sides[v2] as number)) !== 0) {
        pushIndex(v0);
        pushIndex(v1);
        pushIndex(v2);
        continue;
      }
      const ax = xyz ? (xyz[v0 * stride] as number) : position.getX(v0),
        bx = xyz ? (xyz[v1 * stride] as number) : position.getX(v1),
        cx = xyz ? (xyz[v2 * stride] as number) : position.getX(v2),
        az = xyz ? (xyz[v0 * stride + 2] as number) : position.getZ(v0),
        bz = xyz ? (xyz[v1 * stride + 2] as number) : position.getZ(v1),
        cz = xyz ? (xyz[v2 * stride + 2] as number) : position.getZ(v2);
      if (
        !touchesCutter(
          Math.min(ax, bx, cx),
          Math.min(az, bz, cz),
          Math.max(ax, bx, cx),
          Math.max(az, bz, cz),
        )
      ) {
        pushIndex(v0);
        pushIndex(v1);
        pushIndex(v2);
        continue;
      }
      work += 4;
      const vertices = [v0, v1, v2];
      const triangleBounds = bounds(vertices.map((v) => [position.getX(v), position.getZ(v)]));
      const nearby = nearbyCutters(triangleBounds);
      work += nearby.length;
      const corners = vertices.map(
        (v) => [position.getX(v), position.getY(v), position.getZ(v)] as const,
      );
      if (nearby.every((cutter) => misses(cutter, corners))) {
        pushIndex(v0);
        pushIndex(v1);
        pushIndex(v2);
        continue;
      }
      work += CLIP_WORK * nearby.length;
      parts[0] = vertices.map((v) => {
        const values: number[] = [];
        for (const a of attrs)
          for (let j = 0; j < a.itemSize; j++) values.push(a.getComponent(v, j));
        return values;
      });
      partBounds[0] = Number.NaN;
      partCount = 1;
      for (let c = 0; c < nearby.length; c++) {
        const cutter = nearby[c] as (typeof cutters)[number];
        const reachOf = cutter.bounds;
        const planes = cutter.planes;
        nextCount = 0;
        for (let k = 0; k < partCount; k++) {
          const polygon = parts[k] as number[][];
          const at = k * 4;
          let minX = partBounds[at] as number,
            minZ = partBounds[at + 1] as number,
            maxX = partBounds[at + 2] as number,
            maxZ = partBounds[at + 3] as number;
          if (Number.isNaN(minX)) {
            minX = Infinity;
            minZ = Infinity;
            maxX = -Infinity;
            maxZ = -Infinity;
            for (let n = 0; n < polygon.length; n++) {
              const p = polygon[n] as number[];
              minX = Math.min(minX, p[0] as number);
              maxX = Math.max(maxX, p[0] as number);
              minZ = Math.min(minZ, p[2] as number);
              maxZ = Math.max(maxZ, p[2] as number);
            }
          }
          if (
            !(
              minX < (reachOf[2] as number) &&
              maxX > (reachOf[0] as number) &&
              minZ < (reachOf[3] as number) &&
              maxZ > (reachOf[1] as number)
            ) ||
            clearOf(planes, polygon)
          ) {
            const to = nextCount * 4;
            nextParts[nextCount++] = polygon;
            nextBounds[to] = minX;
            nextBounds[to + 1] = minZ;
            nextBounds[to + 2] = maxX;
            nextBounds[to + 3] = maxZ;
            continue;
          }
          // What is left of the part inside the sides taken so far; nothing once a side has
          // all of it outside.
          let remainder: number[][] | undefined = polygon;
          for (let n = 0; n < planes.length && remainder !== undefined; n++) {
            const side = planeSide(remainder, planes[n] as ClipPlane);
            // Wholly inside this side: it takes nothing off.
            if (side === 1) continue;
            if (side === -1) {
              // Wholly outside it: all that is left stays ground, as it is.
              const to = nextCount * 4;
              nextBounds[to] = remainder === polygon ? minX : Number.NaN;
              nextBounds[to + 1] = minZ;
              nextBounds[to + 2] = maxX;
              nextBounds[to + 3] = maxZ;
              nextParts[nextCount++] = remainder;
              remainder = undefined;
              break;
            }
            const fragment: number[][] = [],
              kept: number[][] = [];
            splitByPlane(remainder, fragment, kept);
            if (fragment.length >= 3 && hasArea(fragment)) {
              nextBounds[nextCount * 4] = Number.NaN;
              nextParts[nextCount++] = fragment;
            }
            remainder = kept.length >= 3 && hasArea(kept) ? kept : undefined;
          }
          if (cutter.minHeight !== undefined && remainder !== undefined) {
            const floor = cutter.minHeight;
            nextBounds[nextCount * 4] = Number.NaN;
            nextParts[nextCount++] = remainder.map((p) => {
              const cap = p.slice();
              cap[1] = floor;
              if (normalIndex >= 0) cap.splice(normalOffset, 3, 0, 1, 0);
              return cap;
            });
          }
        }
        const spare = parts,
          spareBounds = partBounds;
        parts = nextParts;
        partBounds = nextBounds;
        partCount = nextCount;
        nextParts = spare;
        nextBounds = spareBounds;
        if (partCount === 0) break;
      }
      for (let k = 0; k < partCount; k++) {
        const polygon = parts[k] as number[][];
        for (let j = 1; j + 1 < polygon.length; j++) {
          const a = polygon[0] as number[],
            b = polygon[j] as number[],
            c = polygon[j + 1] as number[];
          // Skip slivers: |(b - a) x (c - a)|^2, without vectors.
          const ux = (b[0] as number) - (a[0] as number),
            uy = (b[1] as number) - (a[1] as number),
            uz = (b[2] as number) - (a[2] as number),
            vx = (c[0] as number) - (a[0] as number),
            vy = (c[1] as number) - (a[1] as number),
            vz = (c[2] as number) - (a[2] as number);
          const cx = uy * vz - uz * vy,
            cy = uz * vx - ux * vz,
            cz = ux * vy - uy * vx;
          if (cx * cx + cy * cy + cz * cz < SLIVER) continue;
          writeVertex(a);
          writeVertex(b);
          writeVertex(c);
        }
      }
    }
    const emitted = indexed - start;
    if (emitted && whole === undefined) result.addGroup(start, emitted, materialIndex);
  }
  landed.push(indexed);
  // Copying a large tile's attributes out is a slice of its own.
  if (performance.now() - slice > SLICE_MS) yield;
  names.forEach((name, k) => {
    const size = sizes[k] as number;
    const attribute = attrs[k] as THREE.BufferAttribute;
    // Packed bytes (compact-attributes.ts) stay packed: the source's copied as they are, the
    // few vertices made on clipped edges packed again. As floats, a cut tile's land cover
    // came back at its old size.
    if (attribute instanceof THREE.BufferAttribute && isCompactAttribute(attribute)) {
      const source = attribute.array as Int8Array | Uint8Array | Int16Array;
      const scale = compactScale(source);
      const least = source instanceof Uint8Array ? 0 : -1;
      const packedOutput = new (source.constructor as new (length: number) => typeof source)(
        written * size,
      );
      packedOutput.set(source.subarray(0, sourceVertices * size));
      const extra = (added[k] as Float32Array).subarray(0, (written - sourceVertices) * size);
      const offset = sourceVertices * size;
      for (let i = 0; i < extra.length; i++) {
        const value = extra[i] as number;
        packedOutput[offset + i] = Math.round(Math.max(least, Math.min(1, value)) * scale);
      }
      result.setAttribute(name, new THREE.BufferAttribute(packedOutput, size, true));
      return;
    }
    const output = new Float32Array(written * size);
    const plain =
      attribute instanceof THREE.BufferAttribute &&
      !attribute.normalized &&
      attribute.array instanceof Float32Array
        ? attribute.array
        : undefined;
    if (plain !== undefined) output.set(plain.subarray(0, sourceVertices * size));
    else
      for (let v = 0; v < sourceVertices; v++)
        for (let j = 0; j < size; j++) output[v * size + j] = attribute.getComponent(v, j);
    output.set(
      (added[k] as Float32Array).subarray(0, (written - sourceVertices) * size),
      sourceVertices * size,
    );
    result.setAttribute(name, new THREE.BufferAttribute(output, size));
  });
  // A view of the room left over, not a trimmed copy: openings remove only a few triangles.
  result.setIndex(
    new THREE.BufferAttribute(
      written <= 65_536
        ? Uint16Array.from(indices.subarray(0, indexed))
        : indices.subarray(0, indexed),
      1,
    ),
  );
  // Only vertices made on clipped edges carry interpolated normals; copied ones keep theirs.
  const normal = result.getAttribute('normal') as THREE.BufferAttribute | undefined;
  if (normal !== undefined && normal.itemSize === 3) {
    const n = normal.array as Float32Array;
    for (let i = sourceVertices * 3; i < written * 3; i += 3) {
      const length = Math.hypot(n[i] as number, n[i + 1] as number, n[i + 2] as number);
      if (length > 0) {
        n[i] = (n[i] as number) / length;
        n[i + 1] = (n[i + 1] as number) / length;
        n[i + 2] = (n[i + 2] as number) / length;
      }
    }
  }
  // A cut only removes ground, so the source's bounds still bound it: measuring every vertex
  // again cost a High-detail flight more than the cut itself.
  ensureBounds(source);
  result.boundingBox = (source.boundingBox as THREE.Box3).clone();
  result.boundingSphere = (source.boundingSphere as THREE.Sphere).clone();
  // A bridge floor can add a cap below the original grid, extending its bounds downward.
  for (const floor of minHeights) {
    if (floor !== undefined && floor < result.boundingBox.min.y) {
      result.boundingBox.min.y = floor;
      result.boundingBox.getBoundingSphere(result.boundingSphere);
    }
  }
  if (whole !== undefined) setTerrainMeshParts(result, cutParts(whole, landed, minHeights));
  return result;
}

/** Where the parts of a mesh begin, as built and then in each coarser version. */
function partVersions(parts: RenderParts): Uint32Array[] {
  return [parts.starts, ...(parts.levels ?? []).map(({ starts }) => starts)];
}

/** `parts` in a cut: where each begins now, under boxes that hold the floors left in openings. */
function cutParts(
  parts: RenderParts,
  landed: readonly number[],
  minHeights: readonly (number | undefined)[],
): RenderParts {
  const count = parts.starts.length - 1;
  const versionAt = (version: number): Uint32Array =>
    Uint32Array.from(landed.slice(version * count, (version + 1) * count + 1));
  const lowest = minHeights.reduce<number>(
    (least, floor) => (floor === undefined ? least : Math.min(least, floor)),
    Number.POSITIVE_INFINITY,
  );
  const boxes = parts.boxes.slice();
  for (let b = 1; b < boxes.length; b += 6) boxes[b] = Math.min(boxes[b] as number, lowest);
  /** Where the runs for shadow maps landed, after the parts of every version. */
  const runs = landed.slice(partVersions(parts).length * count);
  return {
    boxes,
    starts: versionAt(0),
    ...(parts.levels === undefined
      ? {}
      : {
          levels: parts.levels.map(({ error }, level) => ({ error, starts: versionAt(level + 1) })),
        }),
    ...(parts.shadow === undefined
      ? {}
      : {
          shadow: parts.shadow.map(({ error }, run) => {
            const start = runs[run] as number;
            return { error, start, count: (runs[run + 1] as number) - start };
          }),
        }),
  };
}

interface Cutter {
  points: THREE.Vector3[];
  bounds: [number, number, number, number];
  maxHeight?: number;
  minHeight?: number;
  water: boolean;
  owner: THREE.Object3D;
  outline: object;
  ceiling: number;
  shoreline: boolean;
  preservePaving: boolean;
  pavingOnly: boolean;
  minimumHeight?: number;
}

/**
 * Ground wholly under a shoreline's water is left uncut (the water hides it) only this far below
 * the water's lowest surface, metres. Ground nearer it would be a floor a walker stands on: a tile
 * wholly inside a lake whose elevation data is the lake's surface lay 0.65 m under the water, and
 * people waded in the middle of the lake. Deeper than anyone stands, it is no floor to them.
 */
const UNDERWATER_GROUND_KEPT = 2;

/**
 * An owner's openings in world space, kept while what they are made from stays the same: its
 * placement, the registered outline lists (replaced, never mutated) and its options.
 */
interface OwnerCutters {
  matrix: Float64Array;
  openings: object | undefined;
  paving: object | undefined;
  ceiling: number | undefined;
  floor: number | undefined;
  levels: object | undefined;
  ceilingList: object | undefined;
  flags: number;
  cutters: Cutter[];
  /** The union of the cutters' bounds, in the root's frame. */
  bounds: [number, number, number, number];
}

function unionBounds(cutters: readonly Cutter[]): [number, number, number, number] {
  const all: [number, number, number, number] = [Infinity, Infinity, -Infinity, -Infinity];
  for (const { bounds: b } of cutters) {
    all[0] = Math.min(all[0], b[0]);
    all[1] = Math.min(all[1], b[1]);
    all[2] = Math.max(all[2], b[2]);
    all[3] = Math.max(all[3], b[3]);
  }
  return all;
}
const ownerCutters = new WeakMap<THREE.Object3D, OwnerCutters>();

/** How a cut pass sees an object (see `TerrainGroundCutoutController.update`'s `ahead`). */
const HIDDEN = 0;
const SHOWN = 1;
const AHEAD = 2;
type Shown = typeof HIDDEN | typeof SHOWN | typeof AHEAD;
/**
 * The share of an update's budget that ground cut ahead of showing has after the ground on screen
 * has had the whole of it. Its cuts are sent away, so it spends the share on deciding them.
 */
const AHEAD_BUDGET_SHARE = 0.5;

/**
 * An object's placement in `root`'s frame: the product of the local matrices between them.
 * Hosts move the world under a moving camera (a floating origin) every frame, and world matrices
 * moved with it: each pass of a flight rebuilt every opening and re-checked every cut. Cuts depend
 * only on placements relative to one another, which the world's motion leaves alone.
 */
function placementIn(
  root: THREE.Object3D,
  object: THREE.Object3D,
  target: THREE.Matrix4,
  parents: Map<THREE.Object3D, THREE.Matrix4>,
): THREE.Matrix4 {
  // Local matrices only: refreshing whole world-matrix chains for every opening and ground mesh
  // was a millisecond and more of each pass. Parents' placements are shared within a pass (a
  // tunnel's segments, a tile's meshes).
  if (object.matrixAutoUpdate) object.updateMatrix();
  target.copy(object.matrix);
  const parent = object.parent;
  if (parent && parent !== root) {
    let above = parents.get(parent);
    if (above === undefined) {
      above = placementIn(root, parent, new THREE.Matrix4(), parents);
      parents.set(parent, above);
    }
    target.premultiply(above);
  }
  return target;
}

function ownerFlags(object: THREE.Object3D): number {
  return (
    (waterOwners.has(object) ? 1 : 0) |
    (shorelineOwners.has(object) ? 2 : 0) |
    (preservePavementOwners.has(object) ? 4 : 0)
  );
}

/** Compared in place: a stamp array per owner per pass was much of a Sydney pass's time. */
function ownerCurrent(
  cached: OwnerCutters,
  object: THREE.Object3D,
  placement: THREE.Matrix4,
): boolean {
  const elements = placement.elements;
  for (let i = 0; i < 16; i++) if (cached.matrix[i] !== elements[i]) return false;
  return (
    cached.openings === owners.get(object) &&
    cached.paving === pavementOpenings.get(object) &&
    cached.ceiling === ceilings.get(object) &&
    cached.floor === floors.get(object) &&
    cached.levels === shorelineLevels.get(object) &&
    cached.ceilingList === outlineCeilings.get(object) &&
    cached.flags === ownerFlags(object)
  );
}

function buildOwnerCutters(object: THREE.Object3D, placement: THREE.Matrix4): Cutter[] {
  const floor = floors.get(object);
  const perOutline = outlineCeilings.get(object);
  const openings = [
    ...(owners.get(object) ?? []).map((outline) => ({ outline, pavingOnly: false })),
    ...(pavementOpenings.get(object) ?? []).map((outline) => ({ outline, pavingOnly: true })),
  ];
  return openings.map(({ outline, pavingOnly }, index) => {
    const points = outline.map(([x, z]) => new THREE.Vector3(x, 0, z).applyMatrix4(placement));
    const ceiling = (pavingOnly ? undefined : perOutline?.[index]) ?? ceilings.get(object);
    return {
      points,
      owner: object,
      outline,
      ceiling: ceiling ?? Number.NEGATIVE_INFINITY,
      water: waterOwners.has(object),
      shoreline: shorelineOwners.has(object),
      preservePaving: preservePavementOwners.has(object),
      pavingOnly,
      ...(shorelineOwners.has(object)
        ? {
            minimumHeight: new THREE.Vector3(
              0,
              shorelineLevels.get(object)?.[index] ?? 0,
              0,
            ).applyMatrix4(placement).y,
          }
        : {}),
      bounds: bounds(points.map((p) => [p.x, p.z])),
      ...(ceiling !== undefined
        ? { maxHeight: new THREE.Vector3(0, ceiling, 0).applyMatrix4(placement).y }
        : {}),
      ...(floor !== undefined
        ? { minHeight: new THREE.Vector3(0, floor, 0).applyMatrix4(placement).y }
        : {}),
    };
  });
}

function attributeVersion(
  attribute: THREE.BufferAttribute | THREE.InterleavedBufferAttribute,
): number {
  return attribute instanceof THREE.InterleavedBufferAttribute
    ? attribute.data.version
    : attribute.version;
}

/**
 * Versions a cut is made from: every attribute but the normals. Neighbors loading refresh a
 * tile's border normals, and re-cutting for that held frames; the rendered copy takes the new
 * normals instead (see copyCutNormals).
 */
function cutVersions(source: THREE.BufferGeometry): number[] {
  const versions: number[] = [];
  for (const [name, attribute] of Object.entries(source.attributes))
    if (name !== 'normal') versions.push(attributeVersion(attribute));
  return versions;
}

/**
 * Keep one copy of the vertices a cut has in common with its source. A cut is the source's
 * vertices exactly as they are, then the few made on clipped edges, under an index of its own;
 * the source stays (openings change, and its normals are refreshed as neighbors load), so every
 * cut mesh held its vertices twice. Over Seattle, where most ground meets water somewhere, that
 * second copy was a fifth of all the geometry on show at High. The source's attributes read
 * from the cut's arrays instead: the same values at the same length, so nothing is uploaded
 * again, and normals written to the source land in the cut's own (see copyCutNormals). An
 * attribute the cut stores differently (widened to floats) keeps its own array.
 */
function shareCutVertices(source: THREE.BufferGeometry, cut: THREE.BufferGeometry): void {
  for (const [name, from] of Object.entries(source.attributes)) {
    const to = cut.getAttribute(name);
    if (!(from instanceof THREE.BufferAttribute) || !(to instanceof THREE.BufferAttribute))
      continue;
    const kept = from.array,
      made = to.array;
    if (
      kept.constructor !== made.constructor ||
      from.itemSize !== to.itemSize ||
      from.normalized !== to.normalized ||
      made.length < kept.length ||
      kept.buffer === made.buffer
    )
      continue;
    from.array = made.subarray(0, kept.length);
  }
}

/**
 * `releaseRecoverable` for a mesh that may be ground with a cut standing: the cut it draws and the
 * grid it came from are both on the GPU, and share their arrays here. The two go together, once
 * the grid is there to be read back, for the next cut is made from it.
 */
export function releaseGroundCopies(
  mesh: THREE.Mesh,
  options: Parameters<typeof releaseRecoverable>[1] = {},
): RecoverableRelease {
  const state = states.get(mesh);
  if (state === undefined) return releaseRecoverable(mesh.geometry, options);
  const { source, rendered } = state;
  if (!isRecoverableFromGpu(source)) return { freed: 0, waiting: 'upload' };
  const cut = releaseRecoverable(rendered, options);
  if (cut.waiting !== false) return cut;
  const grid = releaseRecoverable(source, options);
  return { freed: cut.freed + grid.freed, waiting: grid.waiting };
}

/** Copy the source's normals onto the cut's copies of its vertices, which come first. */
function copyCutNormals(state: CutState): void {
  const from = state.source.getAttribute('normal');
  const to = state.rendered.getAttribute('normal');
  if (from === undefined || to === undefined || to.itemSize !== 3) return;
  const version = attributeVersion(from);
  if (state.normals === version) return;
  state.normals = version;
  const target = to.array as Float32Array;
  const count = Math.min(from.count, to.count);
  if (
    from instanceof THREE.BufferAttribute &&
    from.array instanceof Float32Array &&
    !from.normalized
  )
    target.set(from.array.subarray(0, count * 3));
  else
    for (let v = 0; v < count; v++) {
      target[v * 3] = from.getX(v);
      target[v * 3 + 1] = from.getY(v);
      target[v * 3 + 2] = from.getZ(v);
    }
  (to as THREE.BufferAttribute).needsUpdate = true;
}

/**
 * A cut in progress: advanced here a slice at a time (see terrainGroundCutSteps), or away with a
 * `TerrainGroundCutter` until its result lands.
 */
interface CutJob {
  /** The mesh's pass inputs when the job last checked its openings (see `settled`). */
  inputs: number[];
  key: string;
  depends: number[];
  source: THREE.BufferGeometry;
  /** Starts the cut here: at once without a cutter, or if the one it was sent to fails. */
  make: () => Generator<void, THREE.BufferGeometry>;
  steps?: Generator<void, THREE.BufferGeometry>;
  remote?: { result?: THREE.BufferGeometry; failed?: true; controller: AbortController };
}

export interface TerrainGroundCutoutOptions {
  /**
   * Make cuts off the calling thread. A tile's land cover over a shoreline is tens of thousands
   * of vertices and dozens of openings: 46 ms of clipping on average over Seattle, 160 ms at
   * worst, which a controller on a 4 ms budget spread over fifteen frames while every tile
   * behind it waited its turn. Sent away, the cut costs this thread a copy of the mesh's arrays;
   * the ground keeps its current state until the result is back.
   */
  cut?: TerrainGroundCutter;
  /**
   * Fewest vertices a mesh on screen has for its cut to be sent away (default 5,000, a 65-sample
   * grid and its skirts). A smaller one is cut here, in the pass that first shows it; away, its
   * ground would stand uncut over its water for the frames the trip takes. Ground cut ahead of
   * showing (`update`'s `ahead`) is always sent away: nothing waits on screen for it, and over a
   * shoreline a 65-sample grid of land cover is no few milliseconds (hundreds of milliseconds of
   * 4 ms slices over Elliott Bay, each tile behind the last).
   */
  cutVertices?: number;
  /** A cut sent away has come back: `pending` is true, and an `update` applies it. */
  onResult?: () => void;
}

/** Coordinates cutouts across tile and LOD boundaries. No material or source grid is mutated. */
export class TerrainGroundCutoutController {
  constructor(private readonly options: TerrainGroundCutoutOptions = {}) {}
  private readonly active = new Map<THREE.Mesh, CutState>();
  private readonly jobs = new Map<THREE.Mesh, CutJob>();
  /**
   * Each ground mesh's last settled pass: what it was made from (placement, geometry, which
   * owners' openings could reach it) and whether it was cut. Unchanged, the mesh is skipped:
   * filtering a harbor's thousands of shoreline openings for every mesh in every pass, while
   * one sliced cut was pending, cost Sydney's frames 10-20 ms.
   */
  private readonly settled = new WeakMap<THREE.Mesh, { inputs: number[]; cut: boolean }>();
  private readonly changed = new Set<THREE.Mesh>();
  /** Meshes whose rendered geometry the last `update` replaced or restored. */
  get changedMeshes(): ReadonlySet<THREE.Mesh> {
    return this.changed;
  }
  /**
   * Whether an `update` has work waiting: the last one left cuts for a later one, its time budget
   * spent, or a cut sent away (see `TerrainGroundCutoutOptions.cut`) has come back since. Cuts
   * still away are not work: `onResult` says when one lands.
   */
  get pending(): boolean {
    return this.deferred || this.arrived;
  }
  private deferred = false;
  private arrived = false;
  /** Cut scopes the last `update` left ground in waiting for its cut (see `cutPending`). */
  private readonly waiting = new Set<THREE.Object3D>();

  /**
   * Whether ground within the cut scope `scope` (a streamed tile, see markTerrainGroundCutScope)
   * still waits for its cut after the last `update`: a cut deferred for want of time, or one under
   * way here or away. Ground that update did not reach (hidden, and not cut `ahead`) is not
   * counted, and neither is ground whose cut stands or that needs none.
   */
  cutPending(scope: THREE.Object3D): boolean {
    return this.waiting.has(scope);
  }

  /** Send a cut away; its job reads the result (or the failure) in a later update. */
  private send(
    cut: TerrainGroundCutter,
    request: TerrainGroundCutRequest,
  ): NonNullable<CutJob['remote']> {
    const controller = new AbortController();
    const remote: NonNullable<CutJob['remote']> = { controller };
    const landed = (): void => {
      if (controller.signal.aborted) return;
      this.arrived = true;
      this.options.onResult?.();
    };
    cut(request, controller.signal).then(
      (result) => {
        if (controller.signal.aborted) return;
        if (result === undefined) remote.failed = true;
        else
          remote.result = geometryFrom(
            result.attributes,
            result.index,
            result.groups,
            result.bounds,
            result.parts,
          );
        landed();
      },
      () => {
        remote.failed = true;
        landed();
      },
    );
    return remote;
  }

  /** Give up a job: a cut still away is called off, one back and never shown is released. */
  private abandon(job: CutJob | undefined): void {
    job?.remote?.controller.abort();
    job?.remote?.result?.dispose();
  }
  /**
   * Bring every visible ground mesh's cut up to date. With `budgetMs`, cutting stops once that
   * much time has passed: a cut in progress resumes in the next update, its ground keeping the
   * current state (or staying uncut a moment longer) until it is done, and `pending` asks for
   * that update. Each update advances at least one cut a slice. Several tiles arriving together
   * each needed their own cut, and made in one pass they held a frame for 20-40 ms; a coarse
   * tile under open water took 300 ms on its own.
   *
   * `ahead` names hidden objects to cut as though shown: a streamed tile about to take over, its
   * ground and the layers it will show (see the pyramid stream's cut-ahead handoff). Its ground is
   * cut by the openings it will be cut by once shown, so the cut stands when it shows; until then
   * only openings confined to their own scope count (a tile's water), never a model's, which would
   * open ground on screen before its model is. Ground on screen is cut first; ground cut ahead
   * then has a share of the budget of its own (AHEAD_BUDGET_SHARE, at least one decision a pass)
   * and is sent away whatever its size (see `cutVertices`). `cutPending` says which scopes still
   * wait.
   */
  update(
    root: THREE.Object3D,
    budgetMs: number = Number.POSITIVE_INFINITY,
    ahead?: ReadonlySet<THREE.Object3D>,
  ): boolean {
    this.changed.clear();
    this.deferred = false;
    this.arrived = false;
    this.waiting.clear();
    let started = performance.now();
    let stepped = false;
    // Weak registries avoid walking every building in regions with no ground openings.
    // HIDDEN, SHOWN, or AHEAD: hidden but for objects `ahead` names.
    const shownWithin = (object: THREE.Object3D): Shown => {
      let shown: Shown = SHOWN;
      for (let cursor: THREE.Object3D | null = object; cursor; cursor = cursor.parent) {
        if (!cursor.visible) {
          if (ahead?.has(cursor) !== true) return HIDDEN;
          shown = AHEAD;
        }
        if (cursor === root) return shown;
      }
      return HIDDEN;
    };
    const scopeOf = (object: THREE.Object3D): THREE.Object3D | undefined => {
      for (let cursor: THREE.Object3D | null = object; cursor; cursor = cursor.parent) {
        if (cutScopes.has(cursor)) return cursor;
        if (cursor === root) return undefined;
      }
      return undefined;
    };
    let cutterCount = 0;
    // Shoreline openings within a cut scope reach only that scope's ground (see
    // markTerrainGroundCutScope); every other opening may reach any ground mesh.
    const unscoped: Cutter[] = [];
    const scoped = new Map<THREE.Object3D, Cutter[]>();
    // The owners each scope (undefined: unscoped) brings, as identities of their cutter sets.
    const reachers = new Map<THREE.Object3D | undefined, number[]>();
    // Unscoped owners (landmarks, bores) with their bounds: a ground mesh's memo names only
    // those that reach it, so a landmark toggling as the view turns leaves the rest settled.
    const unscopedOwners: { id: number; bounds: [number, number, number, number] }[] = [];
    const ownerPlacement = new THREE.Matrix4();
    const parentPlacements = new Map<THREE.Object3D, THREE.Matrix4>();
    for (const ref of ownerRefs) {
      const object = ref.deref();
      if (!object) {
        ownerRefs.delete(ref);
        continue;
      }
      const shown = shownWithin(object);
      if (shown === HIDDEN) continue;
      const confined = shorelineOwners.has(object) || scopedOwners.has(object);
      const scope = confined ? scopeOf(object) : undefined;
      // Cut ahead, only openings kept to their own scope: any other would reach ground on screen.
      if (shown === AHEAD && scope === undefined) continue;
      // A water mesh's hundreds of triangles were placed into world space again on every pass.
      const placement = placementIn(root, object, ownerPlacement, parentPlacements);
      let cached = ownerCutters.get(object);
      if (cached === undefined || !ownerCurrent(cached, object, placement)) {
        cached = {
          matrix: Float64Array.from(placement.elements),
          openings: owners.get(object),
          paving: pavementOpenings.get(object),
          ceiling: ceilings.get(object),
          floor: floors.get(object),
          levels: shorelineLevels.get(object),
          ceilingList: outlineCeilings.get(object),
          flags: ownerFlags(object),
          cutters: [],
          bounds: [Infinity, Infinity, -Infinity, -Infinity],
        };
        cached.cutters = buildOwnerCutters(object, placement);
        cached.bounds = unionBounds(cached.cutters);
        ownerCutters.set(object, cached);
      }
      let list = unscoped;
      if (scope !== undefined) {
        list = scoped.get(scope) ?? [];
        scoped.set(scope, list);
      }
      for (const cutter of cached.cutters) list.push(cutter);
      if (scope === undefined) unscopedOwners.push({ id: identity(cached), bounds: cached.bounds });
      else {
        const ids = reachers.get(scope) ?? [];
        ids.push(identity(cached));
        reachers.set(scope, ids);
      }
      cutterCount += cached.cutters.length;
    }
    if (!cutterCount && !this.active.size && !this.jobs.size) return false;
    const targets: THREE.Mesh[] = [];
    // Ground cut ahead of showing: after the ground on screen, and always sent away.
    const aheadTargets = new Set<THREE.Mesh>();
    if (cutterCount)
      for (const ref of surfaceRefs) {
        const mesh = ref.deref();
        if (!mesh) {
          surfaceRefs.delete(ref);
          continue;
        }
        // Ground a covering layer hides (render layers off) is cut once it shows again.
        if (mesh.layers.mask === 0) continue;
        const shown = shownWithin(mesh);
        if (shown === SHOWN) targets.push(mesh);
        else if (shown === AHEAD) aheadTargets.add(mesh);
      }
    for (const mesh of aheadTargets) targets.push(mesh);
    // The budget is for cutting: the pass's fixed work (gathering openings) does not spend it.
    started = performance.now();
    const seen = new Set<THREE.Mesh>();
    let changed = false;
    let allowance = budgetMs;
    let aheadPhase = false;

    for (const mesh of targets) {
      // Ground cut ahead has a share of its own after the ground on screen has had the budget, and
      // at least one decision a pass: cuts on screen made here a slice at a time left it none, and
      // on a descent onto Alki Point 28 of 29 tiles waiting to take over never had their ground
      // looked at before their wait ran out.
      if (!aheadPhase && aheadTargets.has(mesh)) {
        aheadPhase = true;
        started = performance.now();
        stepped = false;
        allowance = budgetMs * AHEAD_BUDGET_SHARE;
      }
      const source = terrainGroundSourceGeometry(mesh);
      const placement = placementIn(root, mesh, new THREE.Matrix4(), parentPlacements);
      const scope = scopeOf(mesh);
      const versions = cutVersions(source);
      ensureBounds(source);
      // Bounds in the root's frame, like the openings' (see placementIn).
      const worldBox = source.boundingBox?.clone().applyMatrix4(placement);
      const near = worldBox
        ? [worldBox.min.x, worldBox.min.z, worldBox.max.x, worldBox.max.z]
        : [-Infinity, -Infinity, Infinity, Infinity];
      const inputs: number[] = [
        ...placement.elements,
        identity(source),
        ...versions,
        (waterSurfaces.has(mesh) ? 1 : 0) |
          (pavementSurfaces.has(mesh) ? 2 : 0) |
          (shorelineSurfaces.has(mesh) ? 4 : 0),
        -1,
        ...unscopedOwners.filter((owner) => overlaps(near, owner.bounds)).map((owner) => owner.id),
        -2,
        ...(scope === undefined ? [] : (reachers.get(scope) ?? [])),
      ];
      const memo = this.settled.get(mesh);
      if (memo !== undefined && sameNumbers(memo.inputs, inputs)) {
        if (!memo.cut) continue;
        const standing = this.active.get(mesh);
        if (standing !== undefined) {
          seen.add(mesh);
          copyCutNormals(standing);
          continue;
        }
      }
      this.settled.delete(mesh);
      const settle = (cut: boolean): void => {
        this.settled.set(mesh, { inputs, cut });
      };
      const spent = (): boolean => stepped && performance.now() - started > allowance;
      // This ground's cut is still to come: deferred, or under way.
      const wait = (): void => {
        if (scope !== undefined) this.waiting.add(scope);
      };
      let job = this.jobs.get(mesh);
      // A cut in progress from unchanged inputs resumes at once: refiltering a harbor's openings
      // for every pending cut, every pass, was most of a flight's cutout time.
      const quick = job !== undefined && job.source === source && sameNumbers(job.inputs, inputs);
      if (!quick && spent()) {
        // Out of time before the openings' filter: decided in a later pass, current cut kept.
        seen.add(mesh);
        this.deferred = true;
        wait();
        continue;
      }
      if (!quick) {
        const inverse = placement.clone().invert();
        const reachable =
          scope === undefined ? unscoped : [...unscoped, ...(scoped.get(scope) ?? [])];
        const nearby = reachable.filter(
          (c) =>
            c.water === waterSurfaces.has(mesh) &&
            (!c.pavingOnly || pavementSurfaces.has(mesh)) &&
            !(c.preservePaving && !c.pavingOnly && pavementSurfaces.has(mesh)) &&
            (!c.shoreline || shorelineSurfaces.has(mesh)) &&
            worldBox &&
            (c.minHeight === undefined || worldBox.max.y > c.minHeight) &&
            (c.minimumHeight === undefined ||
              worldBox.max.y > c.minimumHeight - UNDERWATER_GROUND_KEPT) &&
            overlaps([worldBox.min.x, worldBox.min.z, worldBox.max.x, worldBox.max.z], c.bounds),
        );
        if (!nearby.length) {
          settle(false);
          continue;
        }
        // The exact key below transforms every opening's outline into the mesh's frame and
        // serializes it, for every ground mesh in each visibility pass. When nothing it is made
        // from changed (the mesh's placement and geometry, which openings and their placements),
        // the cut stands; at High detail the keys alone cost more than the cuts.
        const depends: number[] = [...placement.elements, identity(source), ...versions];
        // A water mesh brings hundreds of triangles from one owner: its placement once per run.
        let previous: THREE.Object3D | undefined;
        for (const c of nearby) {
          depends.push(
            identity(c.outline),
            c.ceiling,
            c.minHeight ?? Number.NEGATIVE_INFINITY,
            c.minimumHeight ?? Number.NEGATIVE_INFINITY,
          );
          if (c.owner !== previous)
            depends.push(identity(c.owner), ...(ownerCutters.get(c.owner)?.matrix ?? []));
          previous = c.owner;
        }
        const current = this.active.get(mesh);
        if (current?.depends !== undefined && sameNumbers(current.depends, depends)) {
          seen.add(mesh);
          copyCutNormals(current);
          settle(true);
          // A cut begun for other openings, which have since gone back to these, is not wanted.
          if (job !== undefined) {
            this.abandon(job);
            this.jobs.delete(mesh);
          }
          continue;
        }
        // A cut in progress from the same openings resumes without rebuilding its key, a long string.
        const resuming =
          job !== undefined && job.source === source && sameNumbers(job.depends, depends);
        if (!resuming && spent()) {
          // Out of time: whether this ground needs a new cut is decided in a later pass.
          seen.add(mesh);
          this.deferred = true;
          wait();
          continue;
        }
        if (!resuming || job === undefined) {
          const outlines = nearby.flatMap((c) => {
            if (
              !worldBox ||
              !overlaps([worldBox.min.x, worldBox.min.z, worldBox.max.x, worldBox.max.z], c.bounds)
            )
              return [];
            return [
              c.points.map((point) => {
                const p = point.clone().applyMatrix4(inverse);
                return [p.x, p.z] as Point;
              }),
            ];
          });
          const maxHeights = nearby.map((c) =>
            c.maxHeight === undefined
              ? undefined
              : new THREE.Vector3(0, c.maxHeight, 0).applyMatrix4(inverse).y,
          );
          const minHeights = nearby.map((c) =>
            c.minHeight === undefined
              ? undefined
              : new THREE.Vector3(0, c.minHeight, 0).applyMatrix4(inverse).y,
          );
          if (!outlines.length) {
            settle(false);
            continue;
          }
          seen.add(mesh);
          const key = JSON.stringify([
            outlines.map((outline) => outline.map(([x, z]) => [millimeters(x), millimeters(z)])),
            maxHeights.map((height) => (height === undefined ? undefined : millimeters(height))),
            minHeights.map((height) => (height === undefined ? undefined : millimeters(height))),
            versions,
          ]);
          if (current?.key === key) {
            current.depends = depends;
            copyCutNormals(current);
            settle(true);
            if (job !== undefined) {
              this.abandon(job);
              this.jobs.delete(mesh);
            }
            continue;
          }
          if (job === undefined || job.key !== key || job.source !== source) {
            this.abandon(job);
            this.jobs.delete(mesh);
            // Ground away from the player may have given up the page's copy of its arrays. With a
            // graphics context lost they are not to be had: its tile is being built again.
            if (!recoverGeometry(source)) continue;
            const make = (): Generator<void, THREE.BufferGeometry> =>
              terrainGroundCutSteps(source, outlines, maxHeights, minHeights);
            // Small ground is cut here, as soon as it shows (see `cutVertices`); ground cut ahead
            // of showing, away.
            const cutter =
              aheadTargets.has(mesh) ||
              (source.getAttribute('position')?.count ?? 0) >= (this.options.cutVertices ?? 5000)
                ? this.options.cut
                : undefined;
            const request =
              cutter === undefined
                ? undefined
                : terrainGroundCutRequest(source, outlines, maxHeights, minHeights);
            job = { inputs, key, depends, source, make };
            if (cutter !== undefined && request !== undefined) {
              job.remote = this.send(cutter, request);
              // Sending is this pass's work on the cut, as a slice is: what follows keeps to
              // the budget.
              stepped = true;
            } else job.steps = make();
            this.jobs.set(mesh, job);
          } else job.depends = depends;
        }
        job.inputs = inputs;
      }
      if (job === undefined) continue;
      seen.add(mesh);
      let rendered: THREE.BufferGeometry | undefined;
      const remote = job.remote;
      if (remote?.failed) {
        // Whoever was to make it could not: made here after all.
        job.remote = undefined;
        job.steps = job.make();
      } else if (remote !== undefined) {
        // Still away: nothing to do until it lands, which `onResult` and `pending` report.
        if (remote.result === undefined) {
          wait();
          continue;
        }
        rendered = remote.result;
      }
      const steps = job.steps;
      // Every cut made here works in slices, the first in a pass too; at least one slice per
      // update.
      if (steps !== undefined && recoverGeometry(source))
        while (!spent()) {
          stepped = true;
          const step = steps.next();
          if (step.done) {
            rendered = step.value;
            break;
          }
        }
      if (rendered === undefined) {
        this.deferred = true;
        wait();
        continue;
      }
      this.jobs.delete(mesh);
      // The cut takes the source's normals as they are now, and lends it its own arrays.
      if (!recoverGeometry(source)) continue;
      this.active.get(mesh)?.release();
      this.stand(mesh, source, rendered, job);
      this.changed.add(mesh);
      changed = true;
      settle(true);
    }
    const shown = new Set(targets);
    // A cut whose ground left the view (or the scene) is dropped; it starts over if needed.
    for (const [mesh, job] of [...this.jobs])
      if (!seen.has(mesh)) {
        this.abandon(job);
        this.jobs.delete(mesh);
      }
    const attached = (object: THREE.Object3D): boolean => {
      for (let cursor: THREE.Object3D | null = object; cursor; cursor = cursor.parent)
        if (cursor === root) return true;
      return false;
    };
    for (const [mesh, state] of this.active)
      if (!seen.has(mesh)) {
        // Hidden ground keeps its cut while openings remain: tiles hide and show again as the
        // camera's cut changes, and cutting each one again when it came back stalled a fast
        // flight for tens of milliseconds at a time. Shown again, it is checked like the rest.
        if (cutterCount > 0 && !shown.has(mesh) && attached(mesh)) continue;
        state.release();
        this.changed.add(mesh);
        changed = true;
      }
    return changed;
  }
  /**
   * Draw `mesh` with `cut` in place of its `source` grid until the state made here is released.
   *
   * A method of its own for what its closures keep. A cut stands for as long as its ground stays
   * in the scene, and its `release` holds every variable of the scope that made it: made inside
   * `update`, that was the whole pass, the meshes it looked at, their placements by parent and
   * the objects named `ahead`, so a coarse tile's cut that stood through a flight kept each tile
   * that had been waiting to take over when it was made, long after the stream evicted them.
   */
  private stand(
    mesh: THREE.Mesh,
    source: THREE.BufferGeometry,
    cut: THREE.BufferGeometry,
    job: CutJob,
  ): void {
    let released = false;
    const release = (disposeRendered = true): void => {
      if (released) return;
      released = true;
      cut.removeEventListener('dispose', onDispose);
      mesh.geometry = source;
      states.delete(mesh);
      this.active.delete(mesh);
      if (!disposeRendered) return;
      cut.dispose();
      // What the source reads from the cut's arrays (see shareCutVertices) stays with it.
      const lent = new Set<ArrayBufferLike>();
      for (const attribute of Object.values(source.attributes)) lent.add(attribute.array.buffer);
      discardGeometry(cut, (buffer) => lent.has(buffer));
    };
    // If an adapter disposes a derived mesh first, its retained source must also leave memory.
    const onDispose = (): void => {
      release(false);
      source.dispose();
    };
    const state: CutState = {
      source,
      rendered: cut,
      key: job.key,
      depends: job.depends,
      release,
    };
    // The source's normals may have been refreshed while the cut was in progress.
    copyCutNormals(state);
    cut.addEventListener('dispose', onDispose);
    states.set(mesh, state);
    this.active.set(mesh, state);
    mesh.geometry = cut;
    shareCutVertices(source, cut);
    deriveRecoverable(source, cut);
  }

  /** Restore original grids before normal tile disposal. */
  restore(root: THREE.Object3D): void {
    root.traverse((object) => {
      this.abandon(this.jobs.get(object as THREE.Mesh));
      this.jobs.delete(object as THREE.Mesh);
      this.active.get(object as THREE.Mesh)?.release();
    });
  }
  dispose(): void {
    for (const job of this.jobs.values()) this.abandon(job);
    this.jobs.clear();
    for (const state of this.active.values()) state.release();
  }
}
