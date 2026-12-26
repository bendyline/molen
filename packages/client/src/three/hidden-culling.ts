// Leaving out what stands behind buildings (WebGL): draws, and parts of large meshes, that no pixel
// of the frame would show.
//
// In a street nearly everything in the view volume is behind the first row of houses, and all of
// it was drawn: in central Osaka at High, eye height, 93% of the opaque draws and 89% of 10
// million triangles left nothing on screen, and drawing only the rest took the frame from 8.0 ms
// of GPU time to 2.4 and from 5.9 ms of the main thread's to 4.1 (2026-12-22, Apple M5 Max). The
// GPU could be asked what is hidden, but its answer comes frames late, and ending such a query
// can lock up WebKit. So it is worked out here, before the frame is drawn:
//
// - The owner of streamed content states which upright solids stand in it (`RENDER_SOLIDS`: a
//   building's outline, from its foot to its eaves), prepared off the main thread.
// - Each frame, the few hundred that cover most of the view are drawn into a small picture of
//   depths, a few hundred pixels across.
// - Anything whose bounds lie wholly behind that picture is left out: a whole render group before
//   three walks it, then each draw three has listed, then runs of a large mesh's triangles, where
//   its geometry says which triangles stand where (`RENDER_PARTS`, see render-parts.ts).
// - The parts of such a mesh that are far enough off for it are drawn coarser, where its geometry
//   has them so: each at the coarsest version that strays from it by less than a pixel.
//
// It errs one way only. A solid covers a pixel of the picture when it covers all of it, at the
// farthest depth it has there; bounds are read at their nearest point over every pixel they touch.
// A thin gap between two houses therefore keeps what is seen through it.
//
// Only the view's own draws are left out. Shadow maps are drawn from the scene (what stands behind
// a house still shades the street), and so are reflection captures.
//
// Which walls are drawn: from below a solid's top, those facing the camera. From above it, a line
// of sight that comes down through the roof and goes on to anything beyond leaves through a wall
// facing away, so those cover what the solid hides; the roof, where the outline is convex, and the
// walls facing the camera are drawn too, being nearer. A solid the camera is inside hides nothing.
//
// Three r184-r186: `renderLists.get(scene, 0)` is the list a top-level render fills, sorted before
// the shadow pass runs and read after it, and an item's `group` limits the indices it draws.
//
// Related: renderer.ts (`cullOutOfView`, `leaveOutHidden`), render-parts.ts, group-draw-lists.ts,
// worldgen's kernel/building-solids.ts (where the solids come from).

import * as THREE from 'three';
import { partsOf, type RenderLevel, type RenderParts } from './render-parts';

/** `userData` key of the solids that stand in an object's own frame: see {@link RenderSolids}. */
export const RENDER_SOLIDS: 'renderSolids' = 'renderSolids';

/** Numbers that come before a solid's outline in `RenderSolids.data`. */
export const SOLID_HEADER = 7;

/**
 * Upright solids nothing can be seen through, for the renderer to leave out what they hide.
 *
 * Each is an outline raised from `bottom` to `top`: `[bottom, top, clear, x, z, radius, roofed]`,
 * then the outline's points `x, z`, in the order that gives it a positive area (sum of `x0 z1 - x1
 * z0`). `x, z, radius` is a circle around the outline; `roofed` is 1, or 0 where the roof has an
 * opening (a courtyard), through which what stands inside the outline is seen from above. State no more than is solid from every side: the
 * eaves of a pitched roof, not its ridge. `clear` is the height the solid is whole from while
 * `seeThrough` says it can be seen through lower down (a shop with glass on two sides).
 *
 * The largest come first, by `solidSize`: far off, the rest are too small to look at.
 */
export interface RenderSolids {
  data: Float32Array;
  /** Where each solid begins in `data`, and where the last one ends. */
  starts: Uint32Array;
  /** Whether a solid can be seen through below its `clear` height now. */
  seeThrough?(solid: number): boolean;
}

/** What solids are sorted by, largest first: about the most of a view one can cover. */
export function solidSize(height: number, radius: number): number {
  return 2 * radius * Math.max(height, radius);
}

/** What the last frame left out. */
export interface HiddenCullingInfo {
  /** Solids standing in the groups in view, and those drawn into the picture of depths. */
  solids: number;
  drawn: number;
  /** Render groups left out whole. */
  groups: number;
  /** Draws three listed, those left out, and those cut down to the parts that can be seen. */
  draws: number;
  hidden: number;
  cut: number;
  /** Parts drawn coarser than their mesh was built. */
  coarse: number;
  /** Triangles fewer than three listed (whole groups are not counted). */
  triangles: number;
  /** Main-thread time spent on all of it, ms. */
  ms: number;
}

/** Columns of the picture of depths; its rows follow the view's shape. */
const COLUMNS = 320;
/** Edge of the blocks its nearest-to-far summary is kept in, pixels. */
const BLOCK = 8;
/** Solids drawn a frame, about: the least size one must have on screen is steered to this. */
const SOLIDS_DRAWN = 320;
/** The least a solid must cover to be worth drawing, as a share of the view's height squared. */
const LEAST_SIZE = 4e-5;
/** How often a group is searched for solids again, ms: content comes and goes inside it. */
const SEARCH_MS = 500;
/** A solid hides nothing until it has stood this long, ms: tiles dissolve in over 400. */
const SETTLED_MS = 600;
/** Walls nearer than this to the camera are cut there, meters. */
const NEAR = 0.05;
/** A roof with more corners than this is left to its walls. */
const MOST_CORNERS = 12;
/** How far a part drawn coarser may stray from the mesh as built, pixels. */
const LEVEL_PIXELS = 0.6;
/** After this many frames in which the picture did not pay for itself, only one frame in ... */
const IDLE_AFTER = 20;
/** ... this many has one, until it does. */
const IDLE_EVERY = 15;
/**
 * A draw takes the main thread about as long as the GPU takes over this many triangles. What is
 * hidden is weighed by it, against the picture (a solid in it costs about a draw), and so is
 * cutting a mesh into another run.
 */
const DRAW_TRIANGLES = 5000;
/** Draws a render group left out whole stands for: three never lists them. */
const GROUP_DRAWS = 10;

interface Source {
  solids: RenderSolids;
  object: THREE.Object3D;
  /** The object's placement in the group's parent, which holds still. */
  placement: THREE.Matrix4;
  /** Around every solid, in the object's own frame. */
  bounds: THREE.Box3;
  /** When it was first seen on show without a break. */
  since: number;
}

interface GroupSources {
  sources: Source[];
  searchedAt: number;
}

/** One of three's render items (see WebGLRenderLists). */
interface Item {
  id: number | null;
  object: THREE.Object3D;
  geometry: THREE.BufferGeometry;
  material: THREE.Material;
  materialVariant?: number;
  groupOrder: number;
  renderOrder: number;
  z: number;
  group: { start: number; count: number; materialIndex?: number } | null;
}

export interface ListedDraws {
  opaque: unknown[];
  transmissive: unknown[];
  transparent: unknown[];
}

/** A draw left out of the frame that three had listed, and so uploaded. */
export interface LeftOut {
  object: THREE.Object3D;
  geometry: THREE.BufferGeometry;
}

/** What `place` found: bounds in view, reaching the camera, or outside the view. */
type Placed = 0 | 1 | 2;
const IN_VIEW = 0;
const AT_CAMERA = 1;
const OUTSIDE = 2;

/** What an item of a past frame is left holding. */
const NOTHING = { object: null, geometry: null, material: null };

const noInfo = (): HiddenCullingInfo => ({
  solids: 0,
  drawn: 0,
  groups: 0,
  draws: 0,
  hidden: 0,
  cut: 0,
  coarse: 0,
  triangles: 0,
  ms: 0,
});

const matrix = new THREE.Matrix4();
const inverse = new THREE.Matrix4();
const eye = new THREE.Vector3();

/** `into = view x world`: all of it but the row for depth, which nothing here reads. */
function toClip(into: Float64Array, view: Float64Array, world: ArrayLike<number>): void {
  for (let column = 0; column < 16; column += 4) {
    const x = world[column] as number,
      y = world[column + 1] as number,
      z = world[column + 2] as number,
      w = column === 12 ? 1 : 0;
    for (let row = 0; row < 4; row++)
      if (row !== 2)
        into[column + row] =
          (view[row] as number) * x +
          (view[row + 4] as number) * y +
          (view[row + 8] as number) * z +
          (view[row + 12] as number) * w;
  }
}

/** Around every solid. */
function boundsOf({ data, starts }: RenderSolids): THREE.Box3 {
  const box = new THREE.Box3();
  for (let s = 0; s + 1 < starts.length; s++) {
    const at = starts[s] as number;
    const x = data[at + 3] as number,
      z = data[at + 4] as number,
      radius = data[at + 5] as number;
    box.min.set(
      Math.min(box.min.x, x - radius),
      Math.min(box.min.y, data[at] as number),
      Math.min(box.min.z, z - radius),
    );
    box.max.set(
      Math.max(box.max.x, x + radius),
      Math.max(box.max.y, data[at + 1] as number),
      Math.max(box.max.z, z + radius),
    );
  }
  return box;
}

export class HiddenCulling {
  /** What the last frame left out; a new object each frame. */
  info: HiddenCullingInfo = noInfo();
  /** The draws left out of this frame's list. */
  readonly leftOut: LeftOut[] = [];
  private count: HiddenCullingInfo = this.info;
  private rows = 0;
  /** One over the distance along the view of what covers each pixel; 0 where nothing does. */
  private depths = new Float32Array(0);
  /** The least of each block of pixels. */
  private blocks = new Float32Array(0);
  private blockColumns = 0;
  private blockRows = 0;
  private readonly view = new Float64Array(16);
  /** Takes the frame being worked in to clip space. */
  private readonly clip = new Float64Array(16);
  private readonly cameraAt = new THREE.Vector3();
  private readonly groups = new WeakMap<THREE.Object3D, GroupSources>();
  /** The least size on screen a solid is drawn at: steered so that about `SOLIDS_DRAWN` are. */
  private least = LEAST_SIZE;
  /** Whether this frame has a picture to test against. */
  private ready = false;
  private quiet = 0;
  private frame = 0;
  // A face being drawn: its corners in pixels, one over their depth, and which edges end the solid.
  private readonly px = new Float64Array(MOST_CORNERS + 1);
  private readonly py = new Float64Array(MOST_CORNERS + 1);
  private readonly pq = new Float64Array(MOST_CORNERS + 1);
  private readonly outer = new Uint8Array(MOST_CORNERS);
  private readonly corners = new Float64Array(MOST_CORNERS * 3);
  private readonly cut = new Float64Array((MOST_CORNERS + 1) * 3);
  private readonly cutOuter = new Uint8Array(MOST_CORNERS + 1);
  private facing = new Int8Array(64);
  private readonly side = new Int8Array(MOST_CORNERS + 1);
  private readonly slope = new Float64Array(MOST_CORNERS + 1);
  private readonly start = new Float64Array(MOST_CORNERS + 1);
  /** The rectangle and nearest depth of the last bounds `place` was given. */
  private left = 0;
  private right = 0;
  private low = 0;
  private high = 0;
  private nearest = 0;
  private readonly spare: Item[] = [];
  private spares = 0;
  private readonly kept: Item[] = [];
  /** Runs of a mesh's index: where each starts, and where it ends. */
  private readonly runs: number[] = [];
  /** The version each part of a mesh is drawn at; -1 for one not drawn. */
  private versions = new Int8Array(64);
  /** While runs are chosen: the least cost of ending with a part drawn each way, and from what. */
  private costs: number[] = [];
  private nextCosts: number[] = [];
  private cameFrom = new Uint8Array(256);
  /** Whether this frame's view is one to judge sizes in, and its pixels to a meter a meter away. */
  private viewed = false;
  private pixels = 1;
  /** What the solids were found to hide this frame, in draws (see `DRAW_TRIANGLES`). */
  private found = 0;
  /** Geometries whose draw range was opened up to their coarser versions, and their counts. */
  private readonly opened: THREE.BufferGeometry[] = [];
  private readonly openedCounts: number[] = [];

  /**
   * Draw this frame's picture of depths from the solids standing in `groups` (the render groups in
   * view, their parents' world matrices current), for `camera`, whose world matrix is current.
   * `height` is the frame's, in pixels.
   */
  begin(
    camera: THREE.Camera,
    groups: readonly THREE.Object3D[],
    now: number,
    height: number,
  ): void {
    const from = performance.now();
    this.count = noInfo();
    this.leftOut.length = 0;
    // Nothing kept from the last frame's runs: what they drew may be gone by now.
    for (let i = 0; i < this.spares; i++) Object.assign(this.spare[i] as Item, NOTHING);
    this.spares = 0;
    this.ready = false;
    this.frame++;
    this.found = 0;
    const lens = camera as THREE.PerspectiveCamera;
    this.viewed = lens.isPerspectiveCamera === true;
    if (this.viewed) {
      matrix.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
      this.view.set(matrix.elements);
      this.pixels = ((camera.projectionMatrix.elements[5] as number) * height) / 2;
    }
    // Too little hidden lately (a flight over the roofs, open country): look again now and then.
    const resting = this.quiet > IDLE_AFTER && this.frame % IDLE_EVERY !== 0;
    if (this.viewed && !resting) this.drawPicture(lens, groups, now);
    this.finish(from);
  }

  private drawPicture(
    camera: THREE.PerspectiveCamera,
    groups: readonly THREE.Object3D[],
    now: number,
  ): void {
    this.resize(camera);
    this.cameraAt.setFromMatrixPosition(camera.matrixWorld);
    for (const group of groups) {
      const parent = group.parent;
      if (parent === null) continue;
      for (const source of this.sourcesOf(group, now)) {
        if (!onShow(source.object, group)) {
          source.since = Number.POSITIVE_INFINITY;
          continue;
        }
        if (source.since === Number.POSITIVE_INFINITY) source.since = now;
        if (now - source.since < SETTLED_MS) continue;
        matrix.multiplyMatrices(parent.matrixWorld, source.placement);
        this.drawSolids(source.solids, source.bounds);
      }
    }
    const { drawn } = this.count;
    if (drawn > SOLIDS_DRAWN * 1.15) this.least *= 1.15;
    else if (drawn < SOLIDS_DRAWN * 0.85) this.least = Math.max(LEAST_SIZE, this.least / 1.15);
    if (drawn > 0) {
      this.summarize();
      this.ready = true;
    }
  }

  /** Whether a box in the world lies wholly behind the solids. */
  hides(box: THREE.Box3): boolean {
    if (!this.ready) return false;
    const { min, max } = box;
    const hidden =
      this.place(this.view, min.x, min.y, min.z, max.x, max.y, max.z) === IN_VIEW && this.covered();
    if (hidden) this.count.groups++;
    return hidden;
  }

  /**
   * Take the draws nobody would see out of the list three has sorted and is about to draw, and cut
   * large meshes down to the parts that can be seen. `release` once they are drawn.
   */
  leaveOut(list: ListedDraws): void {
    const from = performance.now();
    if (this.viewed) {
      this.filter(list.opaque as Item[]);
      this.filter(list.transmissive as Item[]);
      this.filter(list.transparent as Item[]);
    }
    if (this.ready) {
      if (this.found + this.count.groups * GROUP_DRAWS >= this.count.drawn) this.quiet = 0;
      else this.quiet++;
    }
    this.finish(from);
    this.info = this.count;
  }

  /** The frame is drawn: give the meshes drawn coarser their own draw ranges back. */
  release(): void {
    for (let i = 0; i < this.opened.length; i++)
      (this.opened[i] as THREE.BufferGeometry).drawRange.count = this.openedCounts[i] as number;
    this.opened.length = 0;
    this.openedCounts.length = 0;
  }

  /** Let go of what is known about a group that has left the scene. */
  forget(group: THREE.Object3D): void {
    this.groups.delete(group);
  }

  private finish(from: number): void {
    this.count.ms += performance.now() - from;
  }

  private resize(lens: THREE.PerspectiveCamera): void {
    const p = lens.projectionMatrix.elements;
    // The view's shape as the lens draws it, whatever part of a picture it is set to.
    const aspect = Math.min(4, Math.max(0.25, (p[5] as number) / (p[0] as number)));
    const rows = Math.max(BLOCK, Math.round(COLUMNS / aspect / BLOCK) * BLOCK);
    if (rows !== this.rows) {
      this.rows = rows;
      this.blockColumns = COLUMNS / BLOCK;
      this.blockRows = rows / BLOCK;
      this.depths = new Float32Array(COLUMNS * rows);
      this.blocks = new Float32Array(this.blockColumns * this.blockRows);
    } else {
      this.depths.fill(0);
    }
  }

  /** The solids stated inside `group`, searched for again every so often. */
  private sourcesOf(group: THREE.Object3D, now: number): readonly Source[] {
    let known = this.groups.get(group);
    if (known !== undefined && now - known.searchedAt < SEARCH_MS) return known.sources;
    const before = known?.sources;
    const sources: Source[] = [];
    group.traverse((object) => {
      const solids = object.userData[RENDER_SOLIDS] as RenderSolids | undefined;
      if (solids === undefined) return;
      const same = before?.find((source) => source.object === object && source.solids === solids);
      if (same !== undefined) {
        sources.push(same);
        return;
      }
      const placement = new THREE.Matrix4();
      for (
        let cursor: THREE.Object3D | null = object;
        cursor !== null && cursor !== group.parent;
        cursor = cursor.parent
      ) {
        if (cursor.matrixAutoUpdate) cursor.updateMatrix();
        placement.premultiply(cursor.matrix);
      }
      const bounds = boundsOf(solids);
      sources.push({ solids, object, placement, bounds, since: Number.POSITIVE_INFINITY });
    });
    // Groups first seen together are not all searched again together.
    const searchedAt = known === undefined ? now - ((group.id * 37) % SEARCH_MS) : now;
    known = { sources, searchedAt };
    this.groups.set(group, known);
    return sources;
  }

  /** Draw the solids of one source, placed in the world by `matrix`, that are large enough. */
  private drawSolids(solids: RenderSolids, bounds: THREE.Box3): void {
    const { data, starts } = solids;
    const total = starts.length - 1;
    this.count.solids += total;
    inverse.copy(matrix).invert();
    eye.copy(this.cameraAt).applyMatrix4(inverse);
    // The least any of them can measure and be drawn: the rest, sorted by size, are passed over.
    const enough = this.least * bounds.distanceToPoint(eye) ** 2;
    if (total > 0 && this.sizeAt(solids, 0) < enough) return;
    const m = this.clip;
    toClip(m, this.view, matrix.elements);
    // The view's four sides in the solids' own frame, each facing inward and of unit length.
    const m0 = m[0] as number,
      m1 = m[1] as number,
      m3 = m[3] as number,
      m4 = m[4] as number,
      m5 = m[5] as number,
      m7 = m[7] as number,
      m8 = m[8] as number,
      m9 = m[9] as number,
      m11 = m[11] as number,
      m12 = m[12] as number,
      m13 = m[13] as number,
      m15 = m[15] as number;
    const leftLength = Math.hypot(m3 + m0, m7 + m4, m11 + m8),
      rightLength = Math.hypot(m3 - m0, m7 - m4, m11 - m8),
      lowLength = Math.hypot(m3 + m1, m7 + m5, m11 + m9),
      highLength = Math.hypot(m3 - m1, m7 - m5, m11 - m9);
    for (let s = 0; s < total; s++) {
      const at = starts[s] as number;
      let bottom = data[at] as number;
      const top = data[at + 1] as number,
        x = data[at + 3] as number,
        z = data[at + 4] as number,
        radius = data[at + 5] as number;
      const dx = x - eye.x,
        dz = z - eye.z,
        dy = eye.y > top ? eye.y - top : eye.y < bottom ? bottom - eye.y : 0;
      if (solidSize(top - bottom, radius) < enough) break;
      const distance2 = dx * dx + dz * dz + dy * dy;
      // How much of the view it can cover: its faces, by the square of the distance.
      if (2 * radius * Math.max(top - bottom, eye.y > top ? radius : 0) < this.least * distance2)
        continue;
      const y = (top + bottom) / 2,
        reach = Math.hypot(radius, (top - bottom) / 2);
      const cx = m0 * x + m4 * y + m8 * z + m12,
        cy = m1 * x + m5 * y + m9 * z + m13,
        cw = m3 * x + m7 * y + m11 * z + m15;
      if (
        cw < -reach ||
        cw + cx < -reach * leftLength ||
        cw - cx < -reach * rightLength ||
        cw + cy < -reach * lowLength ||
        cw - cy < -reach * highLength
      )
        continue;
      if (solids.seeThrough?.(s) === true) bottom = data[at + 2] as number;
      if (bottom >= top) continue;
      const roofed = data[at + 6] === 1;
      this.drawSolid(m, data, at + SOLID_HEADER, starts[s + 1] as number, bottom, top, roofed);
      this.count.drawn++;
    }
  }

  private sizeAt({ data, starts }: RenderSolids, solid: number): number {
    const at = starts[solid] as number;
    return solidSize((data[at + 1] as number) - (data[at] as number), data[at + 5] as number);
  }

  /** Draw the walls of the outline `data[from..to)`, from `bottom` to `top`, and its roof. */
  private drawSolid(
    m: Float64Array,
    data: Float32Array,
    from: number,
    to: number,
    bottom: number,
    top: number,
    roofed: boolean,
  ): void {
    const n = (to - from) / 2;
    if (n < 3) return;
    if (this.facing.length < n) this.facing = new Int8Array(n * 2);
    const facing = this.facing;
    const above = eye.y > top;
    let inside = false;
    let convex = above && roofed && n <= MOST_CORNERS;
    for (let i = 0; i < n; i++) {
      const j = i + 1 === n ? 0 : i + 1;
      const ax = data[from + i * 2] as number,
        az = data[from + i * 2 + 1] as number,
        bx = data[from + j * 2] as number,
        bz = data[from + j * 2 + 1] as number;
      // Outward is (dz, -dx) for a positive outline.
      facing[i] = (bz - az) * (eye.x - ax) - (bx - ax) * (eye.z - az) > 0 ? 1 : 0;
      if (az > eye.z !== bz > eye.z && eye.x < ((bx - ax) * (eye.z - az)) / (bz - az) + ax)
        inside = !inside;
      if (convex) {
        const k = j + 1 === n ? 0 : j + 1;
        const cx = data[from + k * 2] as number,
          cz = data[from + k * 2 + 1] as number;
        if ((bx - ax) * (cz - bz) - (bz - az) * (cx - bx) < -1e-3) convex = false;
      }
    }
    if (inside && !above) return;
    const c = this.corners;
    if (convex) {
      for (let i = 0; i < n; i++) {
        this.corner(
          m,
          c,
          i * 3,
          data[from + i * 2] as number,
          top,
          data[from + i * 2 + 1] as number,
        );
        // Over a wall facing the camera the roof meets it; elsewhere it ends the solid.
        this.outer[i] = facing[i] === 1 ? 0 : 1;
      }
      this.drawFace(n);
    }
    for (let i = 0; i < n; i++) {
      const front = facing[i] as number;
      // Under a roof that was drawn, the walls facing away add nothing: it covers them, nearer.
      if (front === 0 && (!above || convex)) continue;
      const j = i + 1 === n ? 0 : i + 1;
      const ax = data[from + i * 2] as number,
        az = data[from + i * 2 + 1] as number,
        bx = data[from + j * 2] as number,
        bz = data[from + j * 2 + 1] as number;
      this.corner(m, c, 0, ax, bottom, az);
      this.corner(m, c, 3, bx, bottom, bz);
      this.corner(m, c, 6, bx, top, bz);
      this.corner(m, c, 9, ax, top, az);
      // A wall's end is the solid's outline on screen where the next wall faces the other way:
      // there it must cover a pixel whole. Two walls facing alike share the pixels between them.
      const before = facing[i === 0 ? n - 1 : i - 1],
        after = facing[j];
      this.outer[0] = 1;
      this.outer[1] = after === front ? 0 : 1;
      this.outer[2] = convex && front === 1 ? 0 : 1;
      this.outer[3] = before === front ? 0 : 1;
      this.drawFace(4);
    }
  }

  private corner(
    m: Float64Array,
    out: Float64Array,
    at: number,
    x: number,
    y: number,
    z: number,
  ): void {
    out[at] =
      (m[0] as number) * x + (m[4] as number) * y + (m[8] as number) * z + (m[12] as number);
    out[at + 1] =
      (m[1] as number) * x + (m[5] as number) * y + (m[9] as number) * z + (m[13] as number);
    out[at + 2] =
      (m[3] as number) * x + (m[7] as number) * y + (m[11] as number) * z + (m[15] as number);
  }

  /** Draw the flat, convex face whose `n` corners (clip x, y, w) are in `corners`. */
  private drawFace(n: number): void {
    let c = this.corners;
    let outer = this.outer;
    let behind = 0;
    for (let i = 0; i < n; i++) if ((c[i * 3 + 2] as number) < NEAR) behind++;
    if (behind === n) return;
    if (behind > 0) {
      const cut = this.cut;
      let k = 0;
      for (let i = 0; i < n; i++) {
        const j = i + 1 === n ? 0 : i + 1;
        const aw = c[i * 3 + 2] as number,
          bw = c[j * 3 + 2] as number;
        if (aw >= NEAR) {
          cut[k * 3] = c[i * 3] as number;
          cut[k * 3 + 1] = c[i * 3 + 1] as number;
          cut[k * 3 + 2] = aw;
          this.cutOuter[k++] = outer[i] as number;
        }
        if (aw >= NEAR !== bw >= NEAR) {
          const t = (NEAR - aw) / (bw - aw);
          cut[k * 3] = (c[i * 3] as number) + ((c[j * 3] as number) - (c[i * 3] as number)) * t;
          cut[k * 3 + 1] =
            (c[i * 3 + 1] as number) + ((c[j * 3 + 1] as number) - (c[i * 3 + 1] as number)) * t;
          cut[k * 3 + 2] = NEAR;
          // Leaving the camera's side the next edge is the cut's own; coming back, the wall's.
          this.cutOuter[k++] = aw >= NEAR ? 0 : (outer[i] as number);
        }
      }
      n = k;
      c = cut;
      outer = this.cutOuter;
    }
    const px = this.px,
      py = this.py,
      pq = this.pq,
      rows = this.rows;
    let least = Number.POSITIVE_INFINITY,
      most = Number.NEGATIVE_INFINITY,
      leftmost = Number.POSITIVE_INFINITY,
      rightmost = Number.NEGATIVE_INFINITY;
    for (let i = 0; i < n; i++) {
      const q = 1 / (c[i * 3 + 2] as number);
      const x = ((c[i * 3] as number) * q * 0.5 + 0.5) * COLUMNS,
        y = ((c[i * 3 + 1] as number) * q * 0.5 + 0.5) * rows;
      px[i] = x;
      py[i] = y;
      pq[i] = q;
      if (y < least) least = y;
      if (y > most) most = y;
      if (x < leftmost) leftmost = x;
      if (x > rightmost) rightmost = x;
    }
    if (rightmost < 1 || leftmost > COLUMNS - 1 || most < 1 || least > rows - 1) return;
    // The plane of one over the depth, from the largest triangle of the fan.
    let area = 0,
      best = 1,
      whole = 0;
    for (let i = 1; i + 1 < n; i++) {
      const a =
        ((px[i] as number) - (px[0] as number)) * ((py[i + 1] as number) - (py[0] as number)) -
        ((px[i + 1] as number) - (px[0] as number)) * ((py[i] as number) - (py[0] as number));
      whole += a;
      if (Math.abs(a) > Math.abs(area)) {
        area = a;
        best = i;
      }
    }
    // Seen edge on, or too small to cover a pixel.
    if (Math.abs(whole) < 2) return;
    const x0 = px[0] as number,
      y0 = py[0] as number,
      q0 = pq[0] as number;
    const ux = (px[best] as number) - x0,
      uy = (py[best] as number) - y0,
      uq = (pq[best] as number) - q0,
      vx = (px[best + 1] as number) - x0,
      vy = (py[best + 1] as number) - y0,
      vq = (pq[best + 1] as number) - q0;
    const qx = (uq * vy - vq * uy) / area,
      qy = (vq * ux - uq * vx) / area;
    // At the farthest corner of a pixel, from its middle.
    const q00 = q0 - qx * x0 - qy * y0 - (Math.abs(qx) + Math.abs(qy)) / 2;
    const turn = whole > 0 ? 1 : -1;
    const firstRow = Math.max(0, Math.ceil(least - 0.5)),
      lastRow = Math.min(rows - 1, Math.floor(most - 0.5));
    // Each edge as where it crosses a row, x = slope y + start, and the side of it that is inside.
    const side = this.side,
      slope = this.slope,
      start = this.start;
    let bottomRow = firstRow,
      topRow = lastRow;
    for (let i = 0; i < n; i++) {
      const j = i + 1 === n ? 0 : i + 1;
      const ax = px[i] as number,
        ay = py[i] as number;
      // Inside where a x + b y + k >= 0; by half a pixel's reach where the edge ends the solid.
      const a = -((py[j] as number) - ay) * turn,
        b = ((px[j] as number) - ax) * turn;
      const k = -a * ax - b * ay - (outer[i] === 1 ? (Math.abs(a) + Math.abs(b)) / 2 : 0);
      if (a > 1e-12 || a < -1e-12) {
        side[i] = a > 0 ? 1 : -1;
        slope[i] = -b / a;
        start[i] = -k / a;
        continue;
      }
      // Level: it bounds the rows.
      side[i] = 0;
      if (b > 0) bottomRow = Math.max(bottomRow, Math.ceil(-k / b - 0.5));
      else if (b < 0) topRow = Math.min(topRow, Math.floor(-k / b - 0.5));
    }
    const depths = this.depths;
    for (let row = bottomRow; row <= topRow; row++) {
      const y = row + 0.5;
      let from = 0.5,
        to = COLUMNS - 0.5;
      for (let i = 0; i < n; i++) {
        const inward = side[i] as number;
        if (inward === 0) continue;
        const x = (slope[i] as number) * y + (start[i] as number);
        if (inward > 0) {
          if (x > from) from = x;
        } else if (x < to) to = x;
      }
      if (to < from) continue;
      const first = Math.ceil(from - 0.5),
        last = Math.floor(to - 0.5);
      let q = q00 + qx * (first + 0.5) + qy * y;
      const base = row * COLUMNS;
      for (let column = first; column <= last; column++, q += qx)
        if (q > (depths[base + column] as number)) depths[base + column] = q;
    }
  }

  private summarize(): void {
    const depths = this.depths,
      blocks = this.blocks,
      blockColumns = this.blockColumns,
      blockRows = this.blockRows;
    for (let by = 0; by < blockRows; by++)
      for (let bx = 0; bx < blockColumns; bx++) {
        let least = Number.POSITIVE_INFINITY;
        const at = by * BLOCK * COLUMNS + bx * BLOCK;
        for (let y = 0; y < BLOCK && least > 0; y++)
          for (let x = 0; x < BLOCK; x++) {
            const q = depths[at + y * COLUMNS + x] as number;
            if (q < least) least = q;
          }
        blocks[by * blockColumns + bx] = least;
      }
  }

  /**
   * Where a box shows in the picture, in the frame `m` takes to clip space: in view, with its
   * rectangle and nearest depth set; reaching the camera, with nothing to test; or outside.
   */
  private place(
    m: Float64Array,
    minX: number,
    minY: number,
    minZ: number,
    maxX: number,
    maxY: number,
    maxZ: number,
  ): Placed {
    const m0 = m[0] as number,
      m1 = m[1] as number,
      m3 = m[3] as number,
      m4 = m[4] as number,
      m5 = m[5] as number,
      m7 = m[7] as number,
      m8 = m[8] as number,
      m9 = m[9] as number,
      m11 = m[11] as number;
    const x0 = m0 * minX + m4 * minY + m8 * minZ + (m[12] as number),
      y0 = m1 * minX + m5 * minY + m9 * minZ + (m[13] as number),
      w0 = m3 * minX + m7 * minY + m11 * minZ + (m[15] as number);
    const ex = maxX - minX,
      ey = maxY - minY,
      ez = maxZ - minZ;
    // The nearest and farthest corners, along the view.
    const wx = m3 * ex,
      wy = m7 * ey,
      wz = m11 * ez;
    const near = w0 + Math.min(0, wx) + Math.min(0, wy) + Math.min(0, wz);
    if (near < NEAR) {
      // It passes the camera's own plane: outside only if every corner is beyond one side.
      let left = true,
        right = true,
        low = true,
        high = true,
        behind = true;
      for (let corner = 0; corner < 8; corner++) {
        const a = corner & 1 ? 1 : 0,
          b = corner & 2 ? 1 : 0,
          d = corner & 4 ? 1 : 0;
        const x = x0 + a * m0 * ex + b * m4 * ey + d * m8 * ez,
          y = y0 + a * m1 * ex + b * m5 * ey + d * m9 * ez,
          w = w0 + a * wx + b * wy + d * wz;
        if (x >= -w) left = false;
        if (x <= w) right = false;
        if (y >= -w) low = false;
        if (y <= w) high = false;
        if (w > 0) behind = false;
      }
      return left || right || low || high || behind ? OUTSIDE : AT_CAMERA;
    }
    let left = Number.POSITIVE_INFINITY,
      right = Number.NEGATIVE_INFINITY,
      low = Number.POSITIVE_INFINITY,
      high = Number.NEGATIVE_INFINITY;
    for (let corner = 0; corner < 8; corner++) {
      const a = corner & 1 ? ex : 0,
        b = corner & 2 ? ey : 0,
        d = corner & 4 ? ez : 0;
      const q = 1 / (w0 + m3 * a + m7 * b + m11 * d);
      const x = (x0 + m0 * a + m4 * b + m8 * d) * q,
        y = (y0 + m1 * a + m5 * b + m9 * d) * q;
      if (x < left) left = x;
      if (x > right) right = x;
      if (y < low) low = y;
      if (y > high) high = y;
    }
    if (left > 1 || right < -1 || low > 1 || high < -1) return OUTSIDE;
    this.left = Math.max(0, Math.floor((left * 0.5 + 0.5) * COLUMNS));
    this.right = Math.min(COLUMNS - 1, Math.floor((right * 0.5 + 0.5) * COLUMNS));
    this.low = Math.max(0, Math.floor((low * 0.5 + 0.5) * this.rows));
    this.high = Math.min(this.rows - 1, Math.floor((high * 0.5 + 0.5) * this.rows));
    // A little nearer than it is: bounds are kept as 32-bit numbers.
    this.nearest = 1.001 / near;
    return IN_VIEW;
  }

  /** Whether something nearer covers every pixel of the rectangle `place` left. */
  private covered(): boolean {
    const depths = this.depths,
      blocks = this.blocks,
      blockColumns = this.blockColumns;
    const left = this.left,
      right = this.right,
      low = this.low,
      high = this.high,
      nearest = this.nearest;
    const firstX = left >> 3,
      lastX = right >> 3;
    for (let by = low >> 3; by <= high >> 3; by++)
      for (let bx = firstX; bx <= lastX; bx++) {
        if ((blocks[by * blockColumns + bx] as number) >= nearest) continue;
        const x0 = Math.max(left, bx * BLOCK),
          x1 = Math.min(right, bx * BLOCK + BLOCK - 1),
          y1 = Math.min(high, by * BLOCK + BLOCK - 1);
        for (let y = Math.max(low, by * BLOCK); y <= y1; y++)
          for (let x = x0; x <= x1; x++)
            if ((depths[y * COLUMNS + x] as number) < nearest) return false;
      }
    return true;
  }

  private filter(items: Item[]): void {
    const kept = this.kept;
    kept.length = 0;
    this.count.draws += items.length;
    for (let i = 0; i < items.length; i++) {
      const item = items[i] as Item;
      const { object, geometry, material } = item;
      const mesh = object as THREE.InstancedMesh;
      const parts = partsOf(geometry);
      if (
        // With no picture to test against, only a mesh in parts has anything to leave out.
        (!this.ready && parts === undefined) ||
        // What is drawn over everything, wherever it is, or larger on screen than its bounds say.
        mesh.isMesh !== true ||
        !object.frustumCulled ||
        !material.depthTest ||
        (object as THREE.Object3D as THREE.SkinnedMesh).isSkinnedMesh === true
      ) {
        kept.push(item);
        continue;
      }
      const batch =
        mesh.isInstancedMesh === true ||
        (object as THREE.Object3D as THREE.BatchedMesh).isBatchedMesh === true;
      const bounds: { boundingBox: THREE.Box3 | null; boundingSphere: THREE.Sphere | null } = batch
        ? mesh
        : geometry;
      const box = bounds.boundingBox;
      const sphere = bounds.boundingSphere;
      // Three culls by the sphere, so that is what an owner widens for parts that move: without
      // end, for what is never to be culled (sums of infinities would put it out of view).
      if (sphere === null || !(sphere.radius >= 0 && sphere.radius < Number.POSITIVE_INFINITY)) {
        kept.push(item);
        continue;
      }
      const m = this.clip;
      toClip(m, this.view, object.matrixWorld.elements);
      let placed: Placed;
      if (box !== null && holds(box, sphere)) {
        const { min, max } = box;
        placed = this.place(m, min.x, min.y, min.z, max.x, max.y, max.z);
      } else {
        const { x, y, z } = sphere.center;
        const r = sphere.radius;
        placed = this.place(m, x - r, y - r, z - r, x + r, y + r, z + r);
      }
      // Outside the view by its box, where three went by its sphere.
      if (placed === OUTSIDE || (placed === IN_VIEW && this.covered())) {
        const triangles = this.leave(item);
        if (placed === IN_VIEW) this.found += 1 + triangles / DRAW_TRIANGLES;
        continue;
      }
      if (parts !== undefined && !batch && this.cutDown(item, parts, m)) continue;
      kept.push(item);
    }
    items.length = 0;
    for (let i = 0; i < kept.length; i++) items.push(kept[i] as Item);
    kept.length = 0;
  }

  /** Leave a draw out of the list; the triangles it holds. */
  private leave(item: Item): number {
    this.leftOut.push(item);
    this.count.hidden++;
    const { geometry, object, group } = item;
    const total = geometry.index?.count ?? geometry.attributes.position?.count ?? 0;
    const drawn = Math.min(geometry.drawRange.count, group?.count ?? total, total);
    const instances = (object as THREE.InstancedMesh).isInstancedMesh
      ? (object as THREE.InstancedMesh).count
      : 1;
    const triangles = (drawn / 3) * instances;
    this.count.triangles += triangles;
    return triangles;
  }

  /**
   * List only the parts of a mesh that can be seen, each as coarse as its distance allows, as a
   * few runs of its indices. False when that is the mesh as it was listed.
   */
  private cutDown(item: Item, parts: RenderParts, m: Float64Array): boolean {
    const { boxes, starts } = parts;
    const { geometry, group } = item;
    const total = starts.length - 1;
    // A mesh of several materials has its parts across them: drawn as built, where in sight.
    const levels = group === null ? parts.levels : undefined;
    const from = Math.max(starts[0] as number, group?.start ?? 0),
      to = Math.min(starts[total] as number, group ? group.start + group.count : Infinity);
    if (this.versions.length < total) this.versions = new Int8Array(total * 2);
    const versions = this.versions;
    let coarse = 0,
      behind = 0;
    for (let part = 0; part < total; part++) {
      const b = part * 6;
      const placed = this.place(
        m,
        boxes[b] as number,
        boxes[b + 1] as number,
        boxes[b + 2] as number,
        boxes[b + 3] as number,
        boxes[b + 4] as number,
        boxes[b + 5] as number,
      );
      let version = 0;
      if (placed === OUTSIDE) version = -1;
      else if (placed === IN_VIEW && this.covered()) {
        version = -1;
        behind += (starts[part + 1] as number) - (starts[part] as number);
      } else if (placed === IN_VIEW && levels !== undefined) {
        // What strays by less than this at the part's nearest cannot be told from the mesh itself.
        const stray = LEVEL_PIXELS / (this.nearest * this.pixels);
        while (version < levels.length && (levels[version] as RenderLevel).error <= stray)
          version++;
        if (version > 0) coarse++;
      }
      versions[part] = version;
    }
    this.found += behind / 3 / DRAW_TRIANGLES;
    const runs = this.chooseRuns(parts, levels, from, to);
    if (runs.length === 0) {
      this.leave(item);
      return true;
    }
    let drawn = 0;
    for (let i = 0; i < runs.length; i += 2) drawn += (runs[i + 1] as number) - (runs[i] as number);
    const left = to - from - drawn;
    if (left === 0) return false;
    if (coarse > 0 && geometry.drawRange.count !== Infinity) {
      this.opened.push(geometry);
      this.openedCounts.push(geometry.drawRange.count);
      geometry.drawRange.count = Infinity;
    }
    this.count.cut++;
    this.count.coarse += coarse;
    this.count.triangles += left / 3;
    for (let i = 0; i < runs.length; i += 2)
      this.list(item, runs[i] as number, runs[i + 1] as number);
    return true;
  }

  /**
   * The runs of indices that draw every part at least as finely as `versions` asks for the least
   * cost, a run costing `DRAW_TRIANGLES`: a part out of sight, or one that could be coarser, is
   * drawn along with its neighbors where that is cheaper than another run.
   */
  private chooseRuns(
    { starts }: RenderParts,
    levels: readonly RenderLevel[] | undefined,
    from: number,
    to: number,
  ): readonly number[] {
    const versions = this.versions,
      runs = this.runs;
    const total = starts.length - 1,
      ways = (levels?.length ?? 0) + 2,
      not = ways - 1;
    if (this.cameFrom.length < total * ways) this.cameFrom = new Uint8Array(total * ways * 2);
    const cameFrom = this.cameFrom;
    let costs = this.costs,
      next = this.nextCosts;
    for (let way = 0; way < not; way++) costs[way] = Infinity;
    costs[not] = 0;
    let best = not;
    for (let part = 0; part < total; part++) {
      const wanted = versions[part] as number;
      const least = costs[best] as number;
      let nextBest = not;
      next[not] = wanted < 0 ? least : Infinity;
      cameFrom[part * ways + not] = best;
      for (let way = 0; way < not; way++) {
        if (wanted >= 0 && way > wanted) {
          next[way] = Infinity;
          continue;
        }
        const at = way === 0 ? starts : (levels?.[way - 1] as RenderLevel).starts;
        const goOn = costs[way] as number,
          begin = least + DRAW_TRIANGLES * 3;
        cameFrom[part * ways + way] = goOn <= begin ? way : best;
        next[way] =
          Math.min(goOn, begin) + Math.max(0, (at[part + 1] as number) - (at[part] as number));
        if ((next[way] as number) < (next[nextBest] as number)) nextBest = way;
      }
      best = nextBest;
      const spare = costs;
      costs = next;
      next = spare;
    }
    for (let part = total - 1; part >= 0; part--) {
      versions[part] = best === not ? -1 : best;
      best = cameFrom[part * ways + best] as number;
    }
    runs.length = 0;
    for (let part = 0; part < total; ) {
      const version = versions[part] as number;
      let end = part + 1;
      while (end < total && versions[end] === version) end++;
      if (version >= 0) {
        const at = version === 0 ? starts : (levels?.[version - 1] as RenderLevel).starts;
        // As built, no more than the mesh was listed for.
        const first = Math.max(version === 0 ? from : 0, at[part] as number),
          last = Math.min(version === 0 ? to : Infinity, at[end] as number);
        if (last > first) runs.push(first, last);
      }
      part = end;
    }
    return runs;
  }

  /** List `item` again for the indices from `start` to `end`. */
  private list(item: Item, start: number, end: number): void {
    let run = this.spare[this.spares];
    if (run === undefined) {
      run = { ...item, group: { start: 0, count: 0, materialIndex: 0 } };
      this.spare[this.spares] = run;
    }
    this.spares++;
    const group = run.group as { start: number; count: number; materialIndex?: number };
    group.start = start;
    group.count = end - start;
    group.materialIndex = item.group?.materialIndex ?? 0;
    run.id = item.id;
    run.object = item.object;
    run.geometry = item.geometry;
    run.material = item.material;
    run.groupOrder = item.groupOrder;
    run.renderOrder = item.renderOrder;
    run.z = item.z;
    if (item.materialVariant !== undefined) run.materialVariant = item.materialVariant;
    this.kept.push(run);
  }
}

/** Whether a box is as wide as the sphere round the same content: neither is out of date. */
function holds(box: THREE.Box3, sphere: THREE.Sphere): boolean {
  const { min, max } = box;
  const x = max.x - min.x,
    y = max.y - min.y,
    z = max.z - min.z;
  if (!(x >= 0 && y >= 0 && z >= 0)) return false;
  return sphere.radius * sphere.radius <= ((x * x + y * y + z * z) / 4) * 1.02 + 1e-6;
}

/** Whether `object` and everything between it and `group` is visible, and still in `group`. */
function onShow(object: THREE.Object3D, group: THREE.Object3D): boolean {
  for (let cursor: THREE.Object3D | null = object; cursor !== null; cursor = cursor.parent) {
    if (!cursor.visible) return false;
    if (cursor === group) return true;
  }
  return false;
}
