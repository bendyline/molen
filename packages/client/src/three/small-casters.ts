// Sun shadows of small things near the camera (WebGL): posts and lamps, signals, the backs of
// signs, shrubs and tall grass, bike racks, rooftop units.
//
// They are left out of the shadow maps as they stand in the scene. A tile's posts and lamps are
// one batch of up to 4,000 boxes, its shrubs a hundred batches across a kilometer, and WebGL draws
// a batch from its first instance on or not at all: every map would have drawn all of them for the
// few it can show. Yet close up a lamp post or a hedge without a shadow stands beside the ground,
// not on it.
//
// So their owners only mark them (`SMALL_CASTER`), and here those near the camera are copied, by
// model, into batches of their own that nothing but a shadow map draws. Two sets: a few tens of
// meters around for the near map (near-shadow.ts), a few hundred for the focused one while it is a
// street's width (shadow-focus.ts). Each thing is taken as far off as its shadow would show, and
// where it is wide enough for the map's texels. Within 160 m of a camera in a street that is 400 to
// 1,200 things and under 190,000 triangles, where the batches they stand in hold ten times that.
//
// The sets are made for a little more than the maps cover, and made again when the camera has
// moved past that, when something in them is gone, or a few times a second at most for a level of
// detail that changed or a tile that streamed in: 0.2 to 1.1 ms each time.
//
// Related: renderer.ts (`wrapShadowPass`, `applyShadowFocus`), terrain's pyramid-stream.ts (marks
// what stands lower than its caster height) and surface-client.ts (marks posts and signs).

import * as THREE from 'three';
import { InstanceBatch, isInstanceBatch } from './instance-batch';
import { lodFadeOriginal } from './lod-fade';
import { RENDER_BOUNDS } from './render-bounds';

/**
 * `userData` key, `true` on a mesh in a render group whose instances are too small to be drawn into
 * every shadow map: on WebGL those near the camera still cast into the maps that can show it. For
 * an instanced mesh, whose instances are chosen one by one, or a mesh of a few thousand triangles,
 * which is drawn whole. One whose `castShadow` is true is in the maps already, and left to them.
 * Nothing that moves: its copies are made again a few times a second at most.
 */
export const SMALL_CASTER: 'smallCaster' = 'smallCaster';

/** The coarsest texel, meters, of a map that takes small things: a street's on a 2048 map. */
const COARSEST_TEXEL = 0.16;
/** A thing casts from as far off as this many times its height: it is about 10 pixels tall there. */
const REACH = 80;
/** The least height of what casts, meters: a mat of moss or a drift of leaves lies on the ground. */
const LEAST_HEIGHT = 0.25;
/** The least it may measure across, in texels: a thinner post would show as a row of dashes. */
const LEAST_TEXELS = 1;
/** How far the camera may move before the near and the street's set are made again, meters. */
const NEAR_SLACK = 8;
const STREET_SLACK = 24;
/** How often a set may be made again for what changed in the scene, ms. */
const REBUILD_MS = 250;
/** How often a render group is searched again for marked meshes, ms. */
const SEARCH_MS = 500;
/** The sun has moved this far: what casts into a map has changed, radians. */
const SUN_TURN = 0.03;
/** Instances a set's batch has room for at first. */
const FIRST_ROOM = 32;

/** One of the sun's maps, in scene coordinates. */
export interface SmallCasterMap {
  center: THREE.Vector3;
  /** Half-width, meters. */
  radius: number;
  /** Texels across. */
  mapSize: number;
}

export interface SmallCastersView {
  /** Toward the sun, unit length. */
  direction: THREE.Vector3;
  /** The camera, scene coordinates. */
  eye: THREE.Vector3;
  near?: SmallCasterMap;
  street?: SmallCasterMap;
  worldOrigin: readonly [number, number, number];
}

export interface SmallCastersSetInfo {
  draws: number;
  instances: number;
  triangles: number;
}

/** What the maps are given of small things, and what making it took. */
export interface SmallCastersInfo {
  near: SmallCastersSetInfo;
  street: SmallCastersSetInfo;
  /** Times the sets were made, and the main-thread time of the last, ms. */
  builds: number;
  lastBuildMs: number;
}

/** A marked mesh, and what it was when the sets were last made. */
interface Source {
  mesh: THREE.Mesh;
  group: THREE.Object3D;
  /** Its placement in the group's parent, which holds still. */
  placement: THREE.Matrix4;
  shown: boolean;
  geometry: THREE.BufferGeometry | undefined;
  count: number;
  version: number;
  /** Around all its instances, in the mesh's own frame, and its tallest: as of `version`. */
  bounds: THREE.Sphere;
  tallest: number;
  /** Whether a set holds any of it. */
  used: boolean;
}

interface Found {
  sources: Source[];
  searchedAt: number;
}

/** What a map was last given: valid for any view of it that stays within `half` of `eye`. */
interface Window {
  half: number;
  texel: number;
}

const SHOWN = 0;
const HIDDEN = 1;
const GONE = 2;

const UP = new THREE.Vector3(0, 1, 0);
const ALONG_X = new THREE.Vector3(1, 0, 0);
const right = new THREE.Vector3();
const up = new THREE.Vector3();
const middle = new THREE.Vector3();
const size = new THREE.Vector3();
const modelCenter = new THREE.Vector3();
const world = new THREE.Matrix4();
const placed = new THREE.Matrix4();
const box = new THREE.Box3();
const sphere = new THREE.Sphere();

/** The geometry an instanced mesh was given to draw, whichever kind it is. */
const modelOf = (mesh: THREE.Mesh): THREE.BufferGeometry =>
  isInstanceBatch(mesh) ? mesh.sourceGeometry : mesh.geometry;

function stateOf(object: THREE.Object3D, group: THREE.Object3D): 0 | 1 | 2 {
  let state: 0 | 1 = SHOWN;
  for (let cursor: THREE.Object3D | null = object; cursor !== null; cursor = cursor.parent) {
    if (!cursor.visible) state = HIDDEN;
    if (cursor === group) return cursor.parent === null ? GONE : state;
  }
  return GONE;
}

/** Whether `mesh` is on show, and not already drawn into the maps as it stands. */
const isWanted = (mesh: THREE.Mesh, group: THREE.Object3D): boolean =>
  !mesh.castShadow && stateOf(mesh, group) === SHOWN;

/** Whether three's shadow pass has to read `material` to know the caster's shape. */
function shaped(material: THREE.Material): boolean {
  const { alphaMap, map } = material as THREE.MeshStandardMaterial;
  return (
    material.alphaToCoverage === true ||
    (material.alphaTest > 0 && (alphaMap != null || map != null)) ||
    (material as THREE.MeshStandardMaterial).displacementMap != null
  );
}

const plainMaterials = new Map<THREE.Side, THREE.Material>();
/** What a copy is drawn with: its own material where that gives it its shape, else its side alone. */
function materialOf(mesh: THREE.Mesh): THREE.Material | THREE.Material[] {
  const material = lodFadeOriginal(mesh);
  if (Array.isArray(material) || shaped(material) || material.shadowSide !== null) return material;
  let plain = plainMaterials.get(material.side);
  if (plain === undefined) {
    plain = new THREE.MeshBasicMaterial({ side: material.side });
    plainMaterials.set(material.side, plain);
  }
  return plain;
}

interface Batch {
  mesh: InstanceBatch;
  geometry: THREE.BufferGeometry;
  material: THREE.Material | THREE.Material[];
  depth: THREE.Material | undefined;
  room: number;
  count: number;
}

/** What one map is given: copies of instances, by model, and stand-ins for whole meshes. */
class CasterSet {
  /** Listed in the scene only while three's shadow pass walks it. */
  readonly root = new THREE.Group();
  private readonly batches = new Map<THREE.BufferGeometry, Batch[]>();
  private readonly name: string;

  constructor(name: string) {
    this.name = name;
    this.root.name = name;
    this.root.matrixAutoUpdate = false;
  }

  begin(): void {
    this.root.children.length = 0;
    for (const list of this.batches.values()) for (const batch of list) batch.count = 0;
  }

  addInstance(source: THREE.Mesh, geometry: THREE.BufferGeometry, matrix: THREE.Matrix4): void {
    const material = materialOf(source);
    const depth = source.customDepthMaterial;
    let list = this.batches.get(geometry);
    if (list === undefined) {
      list = [];
      this.batches.set(geometry, list);
    }
    let batch = list.find((each) => each.material === material && each.depth === depth);
    if (batch === undefined) {
      const mesh = this.make(geometry, material, depth, FIRST_ROOM);
      batch = { mesh, geometry, material, depth, room: FIRST_ROOM, count: 0 };
      list.push(batch);
    } else if (batch.count === batch.room) {
      const old = batch.mesh;
      batch.room *= 2;
      batch.mesh = this.make(geometry, material, depth, batch.room);
      (batch.mesh.instanceMatrix.array as Float32Array).set(
        old.instanceMatrix.array as Float32Array,
      );
      old.dispose();
    }
    matrix.toArray(batch.mesh.instanceMatrix.array, batch.count * 16);
    batch.count++;
  }

  addWhole(source: THREE.Mesh, matrix: THREE.Matrix4): void {
    const mesh = this.dress(new THREE.Mesh(source.geometry, materialOf(source)));
    if (source.customDepthMaterial !== undefined)
      mesh.customDepthMaterial = source.customDepthMaterial;
    mesh.matrixWorld.copy(matrix);
    this.root.children.push(mesh);
  }

  /** Everything is added: let go of what no longer has any, and hand the rest over. */
  end(): SmallCastersSetInfo {
    const info: SmallCastersSetInfo = { draws: 0, instances: 0, triangles: 0 };
    const add = (geometry: THREE.BufferGeometry, count: number): void => {
      const total = geometry.index?.count ?? geometry.attributes.position?.count ?? 0;
      info.draws++;
      info.instances += count;
      info.triangles += (Math.min(total, geometry.drawRange.count) / 3) * count;
    };
    for (const mesh of this.root.children) add((mesh as THREE.Mesh).geometry, 1);
    for (const [geometry, list] of this.batches) {
      const kept = list.filter(({ count }) => count > 0);
      for (const batch of list) if (batch.count === 0) batch.mesh.dispose();
      if (kept.length === 0) this.batches.delete(geometry);
      else this.batches.set(geometry, kept);
      for (const { mesh, count } of kept) {
        mesh.count = count;
        mesh.instanceMatrix.clearUpdateRanges();
        mesh.instanceMatrix.addUpdateRange(0, count * 16);
        mesh.instanceMatrix.needsUpdate = true;
        this.root.children.push(mesh);
        add(geometry, count);
      }
    }
    return info;
  }

  clear(): void {
    this.begin();
    this.end();
  }

  private make(
    geometry: THREE.BufferGeometry,
    material: THREE.Material | THREE.Material[],
    depth: THREE.Material | undefined,
    room: number,
  ): InstanceBatch {
    const mesh = this.dress(new InstanceBatch(geometry, material, room));
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    if (depth !== undefined) mesh.customDepthMaterial = depth;
    // Copied for this map's box alone.
    mesh.frustumCulled = false;
    return mesh;
  }

  private dress<T extends THREE.Mesh>(mesh: T): T {
    mesh.name = this.name;
    mesh.castShadow = true;
    mesh.matrixAutoUpdate = false;
    return mesh;
  }
}

const nothing = (): SmallCastersSetInfo => ({ draws: 0, instances: 0, triangles: 0 });

/** The small things one WebGL renderer's shadow maps are given. */
export class SmallCasters {
  private readonly near = new CasterSet('molen:small-casters-near');
  private readonly street = new CasterSet('molen:small-casters-street');
  private scene: THREE.Object3D | undefined;
  private found = new Map<THREE.Object3D, Found>();
  private nearWindow: Window | undefined;
  private streetWindow: Window | undefined;
  private readonly eye = new THREE.Vector3();
  private readonly direction = new THREE.Vector3();
  private readonly origin: [number, number, number] = [0, 0, 0];
  private builtAt = Number.NEGATIVE_INFINITY;
  private empty = true;
  private current: SmallCastersInfo = {
    near: nothing(),
    street: nothing(),
    builds: 0,
    lastBuildMs: 0,
  };
  private release: () => void = () => {};

  get info(): SmallCastersInfo {
    return this.current;
  }

  /**
   * Wrap `renderer`'s shadow pass, letting go of any pass wrapped before: a pass over the scene for
   * `nearLight` alone gets the near map's set, any other the street's.
   */
  install(renderer: THREE.WebGLRenderer, nearLight: THREE.Light): void {
    this.release();
    const shadowMap = renderer.shadowMap as unknown as {
      render(lights: THREE.Light[], scene: THREE.Object3D, camera: THREE.Camera): void;
    };
    const render = shadowMap.render;
    // A renderer without a shadow pass of its own (a test double) has nothing to add to.
    if (typeof render !== 'function') {
      this.release = (): void => {};
      return;
    }
    shadowMap.render = (lights, scene, camera): void => {
      const own = lights.length === 1 && lights[0] === nearLight;
      const { root } = own ? this.near : this.street;
      if (scene !== this.scene || root.children.length === 0) {
        render.call(shadowMap, lights, scene, camera);
        return;
      }
      // In the scene for this pass alone: nothing else that walks it meets the copies.
      const at = scene.children.push(root) - 1;
      try {
        render.call(shadowMap, lights, scene, camera);
      } finally {
        scene.children.splice(at, 1);
      }
    };
    this.release = (): void => {
      shadowMap.render = render;
    };
  }

  /**
   * Before each frame of `scene`: `view` while the sun casts shadows, `groups` the render groups
   * marked meshes are looked for in, as shown or hidden by their owners.
   */
  update(
    scene: THREE.Object3D,
    groups: Iterable<THREE.Object3D>,
    view: SmallCastersView | undefined,
    now: number = performance.now(),
  ): void {
    this.scene = scene;
    const near = view && mapFor(view.near);
    const street = view && mapFor(view.street);
    if (view === undefined || (near === undefined && street === undefined)) {
      this.clear();
      return;
    }
    const pressing =
      this.empty ||
      !covers(this.nearWindow, near, this.eye) ||
      !covers(this.streetWindow, street, this.eye) ||
      // What was copied is where it was before the scene's origin moved.
      this.origin.some((value, axis) => value !== view.worldOrigin[axis]) ||
      this.lost();
    if (!pressing) {
      if (now - this.builtAt < REBUILD_MS) return;
      if (!this.search(groups, view, now) && this.direction.angleTo(view.direction) < SUN_TURN) {
        this.builtAt = now;
        return;
      }
      this.aim(view, near, street);
    } else {
      this.aim(view, near, street);
      this.search(groups, view, now);
    }
    this.build(now);
  }

  clear(): void {
    if (this.empty) return;
    this.empty = true;
    this.near.clear();
    this.street.clear();
    this.found.clear();
    this.nearWindow = undefined;
    this.streetWindow = undefined;
    this.builtAt = Number.NEGATIVE_INFINITY;
    this.current = { ...this.current, near: nothing(), street: nothing() };
  }

  dispose(): void {
    this.release();
    this.clear();
  }

  /** Whether something a set was copied from has left the scene: its buffers go with it. */
  private lost(): boolean {
    for (const { sources } of this.found.values())
      for (const { used, mesh, group } of sources)
        if (used && stateOf(mesh, group) === GONE) return true;
    return false;
  }

  /** Look over the marked meshes near `eye`; whether any has changed since the sets were made. */
  private search(
    groups: Iterable<THREE.Object3D>,
    { eye, direction }: SmallCastersView,
    now: number,
  ): boolean {
    const before = this.found;
    const found = new Map<THREE.Object3D, Found>();
    let changed = false;
    const farthest = this.farthest(direction) + STREET_SLACK;
    for (const group of groups) {
      const parent = group.parent;
      if (parent === null || !group.visible) continue;
      const bounds = group.userData[RENDER_BOUNDS] as THREE.Box3 | undefined;
      if (bounds !== undefined && !bounds.isEmpty()) {
        box.copy(bounds).applyMatrix4(parent.matrixWorld);
        if (box.distanceToPoint(eye) > farthest) continue;
      }
      let known = before.get(group);
      if (known === undefined || now - known.searchedAt >= SEARCH_MS) {
        const last = known?.sources;
        const sources: Source[] = [];
        group.traverse((object) => {
          const mesh = object as THREE.Mesh;
          if (mesh.isMesh !== true || mesh.userData[SMALL_CASTER] !== true) return;
          sources.push(
            last?.find((source) => source.mesh === mesh) ?? {
              mesh,
              group,
              placement: placementOf(mesh, group),
              shown: false,
              geometry: undefined,
              count: 0,
              version: -1,
              bounds: new THREE.Sphere(),
              tallest: 0,
              used: false,
            },
          );
        });
        // Groups first seen together are not all searched again together.
        const searchedAt = known === undefined ? now - ((group.id * 37) % SEARCH_MS) : now;
        known = { sources, searchedAt };
      }
      found.set(group, known);
      for (const source of known.sources) {
        const { mesh } = source;
        const shown = isWanted(mesh, group);
        if (shown !== source.shown) changed = true;
        if (!shown) continue;
        const instances = mesh as THREE.InstancedMesh;
        if (modelOf(mesh) !== source.geometry) changed = true;
        else if (
          instances.isInstancedMesh &&
          (instances.count !== source.count || instances.instanceMatrix.version !== source.version)
        )
          changed = true;
      }
    }
    for (const [group, { sources }] of before)
      if (!found.has(group) && sources.some((source) => source.used)) changed = true;
    this.found = found;
    return changed;
  }

  /** Take the view the next sets are made for. */
  private aim(
    view: SmallCastersView,
    near: SmallCasterMap | undefined,
    street: SmallCasterMap | undefined,
  ): void {
    const eye = this.eye.copy(view.eye);
    this.direction.copy(view.direction);
    for (let axis = 0; axis < 3; axis++) this.origin[axis] = view.worldOrigin[axis] as number;
    this.nearWindow = windowFor(near, eye, NEAR_SLACK);
    this.streetWindow = windowFor(street, eye, STREET_SLACK);
  }

  private build(now: number): void {
    const started = performance.now();
    this.empty = false;
    this.builtAt = now;
    const { eye, direction } = this;
    // The map's own axes: what casts into it stands inside its sides, however far up the light.
    right.crossVectors(Math.abs(direction.y) > 0.999 ? ALONG_X : UP, direction).normalize();
    up.crossVectors(direction, right).normalize();
    this.near.begin();
    this.street.begin();
    const farthest = this.farthest(direction);
    for (const [group, { sources }] of this.found) {
      group.parent?.updateWorldMatrix(true, false);
      for (const source of sources) this.take(source, eye, farthest);
    }
    this.current = {
      near: this.near.end(),
      street: this.street.end(),
      builds: this.current.builds + 1,
      lastBuildMs: performance.now() - started,
    };
  }

  /**
   * How far off the ground a map takes in can lie: under a low sun a map covers more of it along the
   * light than it is wide.
   */
  private farthest(direction: THREE.Vector3): number {
    const half = Math.max(this.nearWindow?.half ?? 0, this.streetWindow?.half ?? 0);
    return half / Math.max(0.2, direction.y);
  }

  /** Copy what `source` has within reach of the maps. */
  private take(source: Source, eye: THREE.Vector3, farthest: number): void {
    const { mesh, group } = source;
    const instances = mesh as THREE.InstancedMesh;
    source.shown = isWanted(mesh, group);
    source.used = false;
    if (!source.shown) return;
    const geometry = modelOf(mesh);
    world.multiplyMatrices((group.parent as THREE.Object3D).matrixWorld, source.placement);
    const { nearWindow, streetWindow } = this;
    if (!instances.isInstancedMesh) {
      source.geometry = geometry;
      if (geometry.boundingSphere === null) geometry.computeBoundingSphere();
      sphere.copy(geometry.boundingSphere as THREE.Sphere).applyMatrix4(world);
      const inNear = within(nearWindow, sphere.center, sphere.radius, eye);
      const inStreet = within(streetWindow, sphere.center, sphere.radius, eye);
      if (inNear) this.near.addWhole(mesh, world);
      if (inStreet) this.street.addWhole(mesh, world);
      source.used = inNear || inStreet;
      return;
    }
    if (geometry.boundingBox === null) geometry.computeBoundingBox();
    const bounds = geometry.boundingBox as THREE.Box3;
    bounds.getSize(size);
    bounds.getCenter(modelCenter);
    // A model that stands on its own origin is as tall as it is; a box placed by its middle may be
    // a lamp's arm or a wire, as long as it is.
    const standing = modelCenter.y > size.y * 0.4;
    const matrices = instances.instanceMatrix.array;
    const { count } = instances;
    const { version } = instances.instanceMatrix;
    if (source.geometry !== geometry || source.count !== count || source.version !== version) {
      source.geometry = geometry;
      source.count = count;
      source.version = version;
      measure(source, matrices, standing);
    }
    // The whole batch first: of a wood's undergrowth or a district's posts most is out of reach.
    sphere.copy(source.bounds).applyMatrix4(world);
    const reach = Math.min(farthest, source.tallest * REACH + STREET_SLACK);
    if (sphere.center.distanceTo(eye) - sphere.radius > reach) return;
    if (source.tallest < LEAST_HEIGHT) return;
    const e = world.elements;
    for (let i = 0; i < count; i++) {
      const at = i * 16;
      const x = matrices[at + 12] as number,
        y = matrices[at + 13] as number,
        z = matrices[at + 14] as number;
      const dx =
          (e[0] as number) * x +
          (e[4] as number) * y +
          (e[8] as number) * z +
          (e[12] as number) -
          eye.x,
        dz =
          (e[2] as number) * x +
          (e[6] as number) * y +
          (e[10] as number) * z +
          (e[14] as number) -
          eye.z;
      if (dx * dx + dz * dz > reach * reach) continue;
      placed.fromArray(matrices, at).premultiply(world);
      const m = placed.elements;
      const ex = size.x * Math.hypot(m[0] as number, m[1] as number, m[2] as number),
        ey = size.y * Math.hypot(m[4] as number, m[5] as number, m[6] as number),
        ez = size.z * Math.hypot(m[8] as number, m[9] as number, m[10] as number);
      const longest = Math.max(ex, ey, ez);
      const height = standing ? ey : longest;
      if (!(height >= LEAST_HEIGHT)) continue;
      // Across: the middle one of its three measures.
      const across = ex + ey + ez - longest - Math.min(ex, ey, ez);
      middle.copy(modelCenter).applyMatrix4(placed);
      const seen = height * REACH;
      const inNear = this.shows(nearWindow, middle, longest, across, seen, NEAR_SLACK, eye);
      const inStreet = this.shows(streetWindow, middle, longest, across, seen, STREET_SLACK, eye);
      if (inNear) this.near.addInstance(mesh, geometry, placed);
      if (inStreet) this.street.addInstance(mesh, geometry, placed);
      if (inNear || inStreet) source.used = true;
    }
  }

  private shows(
    window: Window | undefined,
    at: THREE.Vector3,
    longest: number,
    across: number,
    reach: number,
    slack: number,
    eye: THREE.Vector3,
  ): boolean {
    return (
      window !== undefined &&
      across >= window.texel * LEAST_TEXELS &&
      at.distanceToSquared(eye) <= (reach + slack) ** 2 &&
      within(window, at, longest, eye)
    );
  }
}

/** Where `mesh` stands in the parent of `group`: a render group's content does not move in it. */
function placementOf(mesh: THREE.Mesh, group: THREE.Object3D): THREE.Matrix4 {
  const placement = new THREE.Matrix4();
  for (
    let cursor: THREE.Object3D | null = mesh;
    cursor !== null && cursor !== group.parent;
    cursor = cursor.parent
  ) {
    if (cursor.matrixAutoUpdate) cursor.updateMatrix();
    placement.premultiply(cursor.matrix);
  }
  return placement;
}

/** Work out the bounds and the tallest of a batch's instances, of the model measured in `size`. */
function measure(source: Source, matrices: ArrayLike<number>, standing: boolean): void {
  box.makeEmpty();
  let tallest = 0;
  for (let at = 0; at < source.count * 16; at += 16) {
    middle.set(
      matrices[at + 12] as number,
      matrices[at + 13] as number,
      matrices[at + 14] as number,
    );
    box.expandByPoint(middle);
    const along = (axis: number): number =>
      Math.hypot(
        matrices[at + axis] as number,
        matrices[at + axis + 1] as number,
        matrices[at + axis + 2] as number,
      );
    const y = size.y * along(4);
    tallest = Math.max(tallest, standing ? y : Math.max(y, size.x * along(0), size.z * along(8)));
  }
  source.tallest = tallest;
  if (box.isEmpty()) source.bounds.makeEmpty();
  else box.getBoundingSphere(source.bounds);
}

/** `map`, where its texels are fine enough for small things. */
function mapFor(map: SmallCasterMap | undefined): SmallCasterMap | undefined {
  return map !== undefined && (2 * map.radius) / map.mapSize <= COARSEST_TEXEL ? map : undefined;
}

/** A square around `eye` that holds `map` whichever way the camera turns, and `slack` more. */
function windowFor(
  map: SmallCasterMap | undefined,
  eye: THREE.Vector3,
  slack: number,
): Window | undefined {
  if (map === undefined) return undefined;
  return {
    half: map.radius + map.center.distanceTo(eye) + slack,
    texel: (2 * map.radius) / map.mapSize,
  };
}

/** Whether what was gathered in `window` around `eye` is still all that `map` can show. */
function covers(
  window: Window | undefined,
  map: SmallCasterMap | undefined,
  eye: THREE.Vector3,
): boolean {
  if (map === undefined) return window === undefined;
  return window !== undefined && map.radius + map.center.distanceTo(eye) <= window.half;
}

/** Whether a thing `reach` around `at` stands in `window`, as seen along the light. */
function within(
  window: Window | undefined,
  at: THREE.Vector3,
  reach: number,
  eye: THREE.Vector3,
): boolean {
  if (window === undefined) return false;
  const x = at.x - eye.x,
    y = at.y - eye.y,
    z = at.z - eye.z;
  const half = window.half + reach;
  return (
    Math.abs(x * right.x + y * right.y + z * right.z) <= half &&
    Math.abs(x * up.x + y * up.y + z * up.z) <= half
  );
}
