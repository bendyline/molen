// Kept draw lists for render groups (WebGL): a settled group is drawn from the list of draws
// three last made of it, instead of being walked again every frame.
//
// Three decides what to draw by walking the scene: every frame it visits every object for its
// world matrix and again to choose, cull and sort its draws. A streamed world is mostly ground
// that has not changed since it arrived, and the walk of it was the larger part of a frame: over
// Bellevue from 900 m at Balanced, about 2,100 objects were visited to issue 360 draws, and with
// each tile's draws listed again instead a settled frame's main-thread work went from about 12 ms
// to 6.4 ms (14.5 to 9.5 ms at High), the same draws (2026-11-27, a held camera, NVIDIA).
//
// So a group three has walked keeps what the walk found: every drawable under it that was on show,
// in view or not, with its bounds in the world. On later frames the group is hidden from three
// for the view's walks (as a group outside the view is: see `Renderer.cullRenderGroups`, which
// also keeps its world matrices out of the walk) and a stand-in object, which three does visit,
// lists the kept draws that are in view now: culled against the frame's own view and sorted by
// three with everything else. Shadow maps are drawn from the groups themselves, as before.
//
// A kept list is only as good as the walk it came from, so three walks the group again:
//
// - every half second at most, and sooner as the camera moves: after 3% of its distance to the
//   group, which is where a level of detail could change hands (they keep 15% of hysteresis);
// - every frame within 250 m, where detail follows the camera (near plants, turf, interiors);
// - at once when its owner has added content (`RENDER_MATRICES_STALE`) or resized it
//   (`RENDER_BOUNDS_STALE`), when the world origin or anything above the group has moved, when
//   the view's projection or layers change, when a geometry or instanced mesh it lists is
//   disposed, and while any buffer it draws from has been written to and not yet uploaded
//   (`needsUpdate`: a surface morphing into place, signal lenses changing), which is three's to
//   do in its walk;
// - on any frame that brings into view a draw three has not made yet: only three's own walk
//   uploads a geometry's buffers.
//
// Between walks nothing inside the group is looked at. A group holding something that needs three
// every frame keeps being walked: a part whose transform updates itself (`matrixAutoUpdate`, and
// so anything marked `userData.dynamicTransform`), a skinned, morphed or batched mesh, a sprite, a
// light. Anything else that changes inside a group more than 250 m away shows at the next walk,
// within half a second: a level of detail three chose, a mesh shown or hidden, a part added
// without a word to the group. Uniforms are three's every frame as before.
//
// Three r184–r186: `WebGLRenderLists.get(scene, 0)` is the list a top-level render of the scene is
// filling, and `push` its own way in. Revalidate with the three peer range.
//
// Related: renderer.ts (`cullOutOfView` decides for each group, `renderScene` finishes),
// render-bounds.ts, terrain's pyramid-stream.ts (tile groups skip matrix walks while hidden).

import * as THREE from 'three';
import { RENDER_BOUNDS_STALE, RENDER_MATRICES_STALE } from './render-bounds';
import { listenForRenderer } from './renderer-listeners';

/** Within this of the camera a group is walked every frame, meters. */
const NEAR_METERS = 250;
/** A kept list stands at most this long, ms (each group a little more or less: see `spread`). */
const MAX_AGE_MS = 500;
/** ... and until the camera has moved this share of its distance to the group. */
const MOVE_SHARE = 0.03;

type Drawable = THREE.Mesh | THREE.Line | THREE.Points;
type GeometryGroup = THREE.BufferGeometry['groups'][number];

/** One draw three made of a group, as three's render list takes it. */
interface Item {
  object: Drawable;
  geometry: THREE.BufferGeometry;
  material: THREE.Material;
  groupOrder: number;
  group: GeometryGroup | null;
  /** The bounds three culls and sorts it by, in the world. */
  sphere: THREE.Sphere;
  culled: boolean;
  /** Three has drawn it: its buffers are uploaded. */
  listed: boolean;
}

/** A buffer three uploads when its version has moved on: an attribute, or what it is laid out in. */
interface Versioned {
  version: number;
}

interface GroupState {
  /** The kept draws; the first `count` are the list, the rest wait to be used again. */
  items: Item[];
  count: number;
  /** Every buffer the items draw from, once each, and the versions three had uploaded. */
  buffers: Versioned[];
  versions: number[];
  /** The items in view this frame, when the group is drawn from its list. */
  inView: Item[];
  valid: boolean;
  epoch: number;
  keptAt: number;
  /** Where the camera was when the list was kept, and how far from the group. */
  eye: THREE.Vector3;
  distance: number;
  /** The world matrix of the group's parent then: the draws are placed by it. */
  frame: Float64Array;
  /** This group's share of `MAX_AGE_MS`, so that groups kept together do not all expire together. */
  spread: number;
}

/** What a frame did with the groups in view; see `GroupDrawLists.info`. */
export interface GroupDrawListInfo {
  /** Groups in view. */
  groups: number;
  /** Of them, drawn from their kept lists. */
  listed: number;
  /** Draws listed from kept lists. */
  draws: number;
  /** Groups three walked whose lists were kept after. */
  kept: number;
  /** Groups three walked, by why: within 250 m of the camera, */
  near: number;
  /** a list that had stood its time or the camera's movement, */
  due: number;
  /** content, placement or view changed (or no list yet), */
  changed: number;
  /** a draw come into view that three had not made yet, */
  unlisted: number;
  /** and groups that hold something three must see every frame (counted in the others too). */
  walkedForParts: number;
}

const noInfo = (): GroupDrawListInfo => ({
  groups: 0,
  listed: 0,
  draws: 0,
  kept: 0,
  near: 0,
  due: 0,
  changed: 0,
  unlisted: 0,
  walkedForParts: 0,
});

interface RenderList {
  opaque: { object: THREE.Object3D; geometry: THREE.BufferGeometry | null }[];
  transmissive: { object: THREE.Object3D; geometry: THREE.BufferGeometry | null }[];
  transparent: { object: THREE.Object3D; geometry: THREE.BufferGeometry | null }[];
  push(
    object: THREE.Object3D,
    geometry: THREE.BufferGeometry,
    material: THREE.Material,
    groupOrder: number,
    z: number,
    group: GeometryGroup | null,
  ): void;
}
/**
 * Three r184–r186: the render lists of a `WebGLRenderer`, by scene and depth of nested renders.
 * (Three's own typings give a geometry group there as a `THREE.Group`.)
 */
interface ListedRenderer {
  renderLists: { get(scene: THREE.Scene, depth: number): RenderList };
}

/** Three visits it in its walk of the scene, with the frame's render list open. */
class StandIn extends THREE.LOD {
  constructor(private readonly lists: GroupDrawLists) {
    super();
    this.name = 'molen:group-draw-lists';
    this.matrixAutoUpdate = false;
    this.frustumCulled = false;
  }
  override update(camera: THREE.Camera): void {
    this.lists.list(camera);
  }
}

let spreads = 0;

/** Whether any buffer a list draws from has been written to since three uploaded it. */
function rewritten(state: GroupState): boolean {
  const buffers = state.buffers;
  const versions = state.versions;
  for (let i = 0; i < buffers.length; i++)
    if ((buffers[i] as Versioned).version !== versions[i]) return true;
  return false;
}

/** Whether `parent`'s world matrix is still the one a list was kept under. */
function sameMatrix(kept: Float64Array, parent: THREE.Object3D | null): boolean {
  if (parent === null) return false;
  const now = parent.matrixWorld.elements;
  for (let i = 0; i < 16; i++) if (kept[i] !== now[i]) return false;
  return true;
}

export class GroupDrawLists {
  /** The last frame's count; a new object each frame. */
  info: GroupDrawListInfo = noInfo();
  private readonly standIn: StandIn;
  private readonly states = new WeakMap<THREE.Object3D, GroupState>();
  /** Groups drawn from their lists this frame, and groups whose lists are kept after it. */
  private readonly listing: GroupState[] = [];
  private readonly keeping: { group: THREE.Object3D; state: GroupState; distance: number }[] = [];
  /** The geometry three last drew each object with. */
  private readonly drawnWith = new WeakMap<THREE.Object3D, THREE.BufferGeometry>();
  /** Geometries disposed since three last drew them: their buffers are gone. */
  private readonly disposed = new WeakSet<object>();
  private readonly watchers = new WeakMap<object, Set<GroupState>>();
  /** The buffers found so far in the group being kept. */
  private readonly seen = new Set<Versioned>();
  private readonly frustum = new THREE.Frustum();
  private readonly projection = new THREE.Matrix4();
  private readonly eye = new THREE.Vector3();
  private camera: THREE.Camera | undefined;
  private lens = '';
  private epoch = 0;
  private now = 0;
  private armed = false;
  private count: GroupDrawListInfo = this.info;
  private readonly onDispose = (event: { target: object }): void => {
    const target = event.target;
    if ((target as THREE.BufferGeometry).isBufferGeometry === true) this.disposed.add(target);
    else this.drawnWith.delete(target as THREE.Object3D);
    const states = this.watchers.get(target);
    if (states === undefined) return;
    for (const state of states) state.valid = false;
    states.clear();
  };

  constructor(
    private readonly renderer: THREE.WebGLRenderer,
    private readonly scene: THREE.Scene,
  ) {
    this.standIn = new StandIn(this);
    scene.add(this.standIn);
  }

  /**
   * Start a frame's pass over the groups, for the camera the scene is about to be drawn with (its
   * world matrix current). Then `take` each group in view, draw, and `finish`.
   */
  begin(camera: THREE.Camera, now: number): void {
    this.listing.length = 0;
    this.keeping.length = 0;
    this.count = noInfo();
    this.now = now;
    // Levels of detail are chosen for a lens, and what is on show for a camera's layers.
    const p = camera.projectionMatrix.elements;
    const lens = `${p[0]}/${p[5]}/${p[10]}/${camera.layers.mask}`;
    if (camera !== this.camera || lens !== this.lens) {
      this.camera = camera;
      this.lens = lens;
      this.epoch++;
    }
    // As three will for the frame: its own view volume, and the matrix it sorts by.
    this.projection.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    this.frustum.setFromProjectionMatrix(
      this.projection,
      THREE.WebGLCoordinateSystem,
      (camera as THREE.Camera & { reversedDepth?: boolean }).reversedDepth === true,
    );
    this.eye.setFromMatrixPosition(camera.matrixWorld);
    this.armed = true;
  }

  /**
   * Decide for a group in view, whose bounds in the world are `bounds`: true when its kept list
   * is drawn this frame, and the caller hides the group from three for the view's walks; false
   * when three walks it.
   */
  take(group: THREE.Object3D, bounds: THREE.Box3): boolean {
    this.count.groups++;
    let state = this.states.get(group);
    if (state === undefined) {
      state = {
        items: [],
        count: 0,
        buffers: [],
        versions: [],
        inView: [],
        valid: false,
        epoch: -1,
        keptAt: 0,
        eye: new THREE.Vector3(),
        distance: 0,
        frame: new Float64Array(16),
        // 0.75 to 1.25 of the age, by turns.
        spread: 0.75 + ((spreads++ * 7) % 16) / 32,
      };
      this.states.set(group, state);
    }
    const distance = bounds.distanceToPoint(this.eye);
    if (distance < NEAR_METERS) {
      // Too near to keep a list of: nothing to do after the walk either.
      state.valid = false;
      this.count.near++;
      return false;
    }
    const reach = MOVE_SHARE * Math.min(distance, state.distance);
    if (
      !state.valid ||
      state.epoch !== this.epoch ||
      group.userData[RENDER_MATRICES_STALE] === true ||
      group.userData[RENDER_BOUNDS_STALE] === true ||
      group.matrixWorldNeedsUpdate ||
      !sameMatrix(state.frame, group.parent) ||
      rewritten(state)
    )
      this.count.changed++;
    else if (
      this.now - state.keptAt > MAX_AGE_MS * state.spread ||
      state.eye.distanceToSquared(this.eye) > reach * reach
    )
      this.count.due++;
    else {
      const inView = state.inView;
      inView.length = 0;
      let drawable = true;
      const items = state.items;
      for (let i = 0; i < state.count; i++) {
        const item = items[i] as Item;
        if (item.culled && !this.frustum.intersectsSphere(item.sphere)) continue;
        if (!item.listed) {
          // Three lists nothing whose material is hidden, so it has not drawn this one; nor
          // would it now.
          if (!item.material.visible) continue;
          // Come into view since the walk, and never drawn: three must upload it first.
          drawable = false;
          break;
        }
        inView.push(item);
      }
      if (drawable) {
        this.listing.push(state);
        this.count.listed++;
        return true;
      }
      this.count.unlisted++;
    }
    this.keeping.push({ group, state, distance });
    return false;
  }

  /** The stand-in's turn in three's walk: list this frame's kept draws. */
  list(camera: THREE.Camera): void {
    // Only the frame's own walk of the scene, once: a level-of-detail pass of some other kind
    // (a warm-up, a shadow map's) reaches the stand-in too.
    if (!this.armed || camera !== this.camera) return;
    this.armed = false;
    if (this.listing.length === 0) return;
    const list = (this.renderer as unknown as ListedRenderer).renderLists.get(this.scene, 0);
    const e = this.projection.elements;
    const e2 = e[2] as number,
      e6 = e[6] as number,
      e10 = e[10] as number,
      e14 = e[14] as number;
    let draws = 0;
    for (const state of this.listing)
      for (const item of state.inView) {
        // As three would: a material hidden since the walk draws nothing. An object hidden
        // since is drawn until the next walk: what replaces it (another level of detail, say)
        // is not in the list, and nothing there is better than something stale.
        if (!item.material.visible) continue;
        const center = item.sphere.center;
        // The depth three sorts by: its bounds' center through projection and view.
        const z = e2 * center.x + e6 * center.y + e10 * center.z + e14;
        list.push(item.object, item.geometry, item.material, item.groupOrder, z, item.group);
        draws++;
      }
    this.count.draws = draws;
  }

  /**
   * After three has drawn the scene: keep the lists of the groups it walked. `leftOut` is what was
   * taken out of three's list before it drew (hidden-culling.ts), as uploaded as the rest.
   */
  finish(
    leftOut: readonly { object: THREE.Object3D; geometry: THREE.BufferGeometry }[] = [],
  ): void {
    this.armed = false;
    this.listing.length = 0;
    const keeping = this.keeping;
    if (keeping.length > 0 && this.camera !== undefined) {
      // What three listed this frame it has uploaded.
      const list = (this.renderer as unknown as ListedRenderer).renderLists.get(this.scene, 0);
      for (const source of [list.opaque, list.transmissive, list.transparent, leftOut])
        for (const item of source) {
          if (item.geometry === null) continue;
          this.drawnWith.set(item.object, item.geometry);
          this.disposed.delete(item.geometry);
        }
      for (const { group, state, distance } of keeping) {
        // The list's own records are written over: a group is kept again several times a second
        // in flight, a few dozen draws each time.
        state.count = 0;
        state.inView.length = 0;
        state.buffers.length = 0;
        this.seen.clear();
        const whole = this.collect(group, 0, state, this.camera);
        this.seen.clear();
        state.valid = whole;
        if (!whole) {
          state.items.length = 0;
          state.count = 0;
          state.buffers.length = 0;
          this.count.walkedForParts++;
          continue;
        }
        state.items.length = state.count;
        state.versions.length = state.buffers.length;
        for (let i = 0; i < state.buffers.length; i++)
          state.versions[i] = (state.buffers[i] as Versioned).version;
        state.epoch = this.epoch;
        state.keptAt = this.now;
        state.eye.copy(this.eye);
        state.distance = distance;
        if (group.parent !== null) state.frame.set(group.parent.matrixWorld.elements);
        this.count.kept++;
      }
    }
    keeping.length = 0;
    this.info = this.count;
  }

  /** Whether `group` is drawn from its kept list in the frame under way. */
  lists(group: THREE.Object3D): boolean {
    const state = this.states.get(group);
    return state !== undefined && this.listing.includes(state);
  }

  /** A group has left the scene: let go of everything in it. */
  forget(group: THREE.Object3D): void {
    const state = this.states.get(group);
    if (state === undefined) return;
    state.valid = false;
    state.items.length = 0;
    state.count = 0;
    state.inView.length = 0;
    state.buffers.length = 0;
  }

  /** Every kept list is void: the world has moved under the camera (a floating-origin rebase). */
  reset(): void {
    this.epoch++;
  }

  dispose(): void {
    this.armed = false;
    this.listing.length = 0;
    this.keeping.length = 0;
    this.standIn.removeFromParent();
    this.epoch++;
  }

  /**
   * What three's walk makes of `object` and everything under it, without the view's culling:
   * three has just walked it, so levels of detail stand as chosen and world matrices are current.
   * False when something there needs three every frame, and no list is kept.
   */
  private collect(
    object: THREE.Object3D,
    groupOrder: number,
    state: GroupState,
    camera: THREE.Camera,
  ): boolean {
    if (!object.visible) return true;
    // A part that moves itself: only three's walk brings its world matrix up to date.
    if (object.matrixAutoUpdate) return false;
    if (object.layers.test(camera.layers)) {
      const mesh = object as THREE.Mesh;
      if ((object as THREE.Group).isGroup) groupOrder = object.renderOrder;
      else if (mesh.isMesh || (object as THREE.Line).isLine || (object as THREE.Points).isPoints) {
        if (
          (object as THREE.SkinnedMesh).isSkinnedMesh ||
          (object as THREE.BatchedMesh).isBatchedMesh ||
          mesh.morphTargetInfluences !== undefined
        )
          return false;
        this.keep(mesh, groupOrder, state);
      } else if (
        (object as THREE.Light).isLight ||
        (object as THREE.Sprite).isSprite ||
        (object as { isLightProbeGrid?: boolean }).isLightProbeGrid === true
      )
        return false;
    }
    const children = object.children;
    for (let i = 0; i < children.length; i++)
      if (!this.collect(children[i] as THREE.Object3D, groupOrder, state, camera)) return false;
    return true;
  }

  private keep(object: Drawable, groupOrder: number, state: GroupState): void {
    const geometry = object.geometry;
    // The bounds three culls and sorts by: an instanced mesh's own, else its geometry's.
    const bounded = object as Drawable & {
      boundingSphere?: THREE.Sphere | null;
      computeBoundingSphere?(): void;
    };
    let local: THREE.Sphere | null;
    if (bounded.boundingSphere !== undefined) {
      if (bounded.boundingSphere === null) bounded.computeBoundingSphere?.();
      local = bounded.boundingSphere ?? null;
    } else {
      if (geometry.boundingSphere === null) geometry.computeBoundingSphere();
      local = geometry.boundingSphere;
    }
    const listed = this.drawnWith.get(object) === geometry && !this.disposed.has(geometry);
    this.watch(geometry, state);
    if (geometry.index !== null) this.track(geometry.index, state);
    for (const name in geometry.attributes) {
      const attribute = geometry.attributes[name] as THREE.BufferAttribute & {
        data?: Versioned;
      };
      // An interleaved attribute is uploaded as the buffer it is laid out in.
      this.track(attribute.data ?? attribute, state);
    }
    const instanced = object as THREE.InstancedMesh;
    if (instanced.isInstancedMesh) {
      this.watch(object, state);
      this.track(instanced.instanceMatrix, state);
      if (instanced.instanceColor !== null) this.track(instanced.instanceColor, state);
    }
    const culled = object.frustumCulled && local !== null;
    const material = object.material;
    if (Array.isArray(material)) {
      for (const group of geometry.groups) {
        const part = material[group.materialIndex ?? 0];
        if (part !== undefined)
          this.record(state, object, geometry, part, groupOrder, group, local, culled, listed);
      }
    } else this.record(state, object, geometry, material, groupOrder, null, local, culled, listed);
  }

  private record(
    state: GroupState,
    object: Drawable,
    geometry: THREE.BufferGeometry,
    material: THREE.Material,
    groupOrder: number,
    group: GeometryGroup | null,
    local: THREE.Sphere | null,
    culled: boolean,
    listed: boolean,
  ): void {
    let item = state.items[state.count];
    if (item === undefined) {
      item = {
        object,
        geometry,
        material,
        groupOrder,
        group,
        sphere: new THREE.Sphere(),
        culled,
        listed,
      };
      state.items[state.count] = item;
    } else {
      item.object = object;
      item.geometry = geometry;
      item.material = material;
      item.groupOrder = groupOrder;
      item.group = group;
      item.culled = culled;
      item.listed = listed;
    }
    state.count++;
    if (local === null) {
      item.sphere.center.setFromMatrixPosition(object.matrixWorld);
      item.sphere.radius = 0;
    } else item.sphere.copy(local).applyMatrix4(object.matrixWorld);
  }

  private track(buffer: Versioned, state: GroupState): void {
    if (this.seen.has(buffer)) return;
    this.seen.add(buffer);
    state.buffers.push(buffer);
  }

  /** A kept list ends with whatever it lists: a disposed geometry has no buffers to draw. */
  private watch(target: THREE.EventDispatcher<{ dispose: object }>, state: GroupState): void {
    let states = this.watchers.get(target);
    if (states === undefined) {
      states = new Set();
      this.watchers.set(target, states);
      // One function for every target, and a target outlives its lists: it stays on until the
      // target is disposed or the renderer is, whichever is first.
      listenForRenderer(this.renderer, target, this.onDispose as never);
    }
    states.add(state);
  }
}
