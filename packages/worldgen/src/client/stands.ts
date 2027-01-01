/**
 * Closed woods drawn from their stands (`../kernel/stands.ts`): the same crowns at every distance.
 *
 * Under the trees each crown near the camera is its tree: the plant models the rest of scatter draws,
 * standing where the stand has it and as wide and as tall. Past some seventy meters, and at any
 * distance for a camera above the crowns, it is a tree of the patch's shared mesh
 * (`./stand-geometry.ts`: boughs, leaf cards and a trunk), and past a hundred the same boughs with
 * fewer cards and then none, one instance a patch, simpler with distance. Each crown changes over at a
 * distance of its own, about the level's, so a wood has no ring round the camera where its trees
 * change. A crown drawn as a tree has its bit cleared in its patch's mask, so each is drawn once.
 *
 * What draws a crown depends on its distance alone, not on which batch holds it: a coarse batch and the
 * finer ones that take over from it draw the same domes in the same places, so its handover shows
 * nothing. Only the finest set of patches (`span` 1) knows the ground under each crown and stands
 * trees; a coarse batch close to the camera, as one is until its finer ones arrive, draws domes.
 *
 * `StandObject` is a `THREE.LOD`: a renderer hands it the view camera every frame, and it chooses
 * again once the camera has moved a step, longer the farther away the stand is. It writes a batch for
 * each mesh and each plant level in use, and only when something changed.
 *
 * None of that is solid. The trunks round the camera are a batch of their own that is never drawn and
 * only met (`userData.walkCollisionOnly`): crowns are leaves, to a walker, a car and an aircraft alike.
 *
 * WebGL only (`standMaterial`): on WebGPU a host asks for no stands and the wood is single trees.
 *
 * Related: `./near-placements.ts` (plants round the camera on the ground's painted crowns, whose
 * pattern this follows), `./growing-batch.ts`, `./instanced-lod.ts` (`levelMaterial`),
 * `./instanced-models.ts` (`ModelLibrary.standGeometries`, where the meshes are kept).
 */
import { keepsViewLevels } from '@bendyline/molen-client/instancing';
import * as THREE from 'three';
import {
  STAND_STRIDE,
  STAND_TYPES,
  type StandCrown,
  type StandSet,
  standCrowns,
  standEdges,
  standTurned,
} from '../kernel/stands';
import type { GroundOpenings } from './ground-openings';
import { GrowingBatch, type InstanceField } from './growing-batch';
import { levelMaterial } from './instanced-lod';
import type { ModelLibrary, PreparedModel } from './instanced-models';
import type { ScreenSpaceLodPolicy } from './screen-space-lod';
import {
  STAND_LEVELS,
  STAND_PLANT_GAIN,
  STAND_RAGGED_LEVELS,
  type StandGeometries,
  standTone,
} from './stand-geometry';
import {
  STAND_BEND,
  STAND_EDGE,
  STAND_MASK,
  STAND_SLOPE,
  standDepthMaterial,
  standMaterial,
} from './stand-material';

const FIELDS: readonly InstanceField[] = [
  { name: STAND_MASK, size: 1, integer: true },
  { name: STAND_EDGE, size: 1, integer: true },
  { name: STAND_SLOPE, size: 2 },
  { name: STAND_BEND, size: 3 },
];

/** The levels of the tree a crown stands for: its leaf cards, and fewer of them. */
export type StandPlant = readonly [near: PreparedModel, medium: PreparedModel];

/** What a stand is drawn with. */
export interface StandParts {
  geometries: StandGeometries;
  /** By `ScatterStand.crowns`; a crown without a plant is drawn from the meshes at every distance. */
  plants: readonly (StandPlant | undefined)[];
  /** The scatter material; the domes are drawn with its `standMaterial`. */
  material: THREE.Material;
}

export interface StandOptions {
  /** The host's budget of error on screen; default 2 pixels on 1080 lines. */
  policy?: ScreenSpaceLodPolicy;
  /**
   * How far each level is drawn, as a share of where the policy's budget has it (default 1). A wood has
   * the same crowns at any quality, so a lower one saves by drawing them more simply sooner.
   */
  reach?: number;
  /** Ground the host opens (a tunnel's mouth): no tree stands on it. */
  open?: GroundOpenings;
}

/**
 * Error in meters each handover shows, which the host's budget turns into its distance. At 2 pixels
 * on 1080 lines a mesh's tree with all its leaves is drawn to 95 m (`LEAF_ERROR`). Then come the
 * patches: crowns with fewer, larger cards to about 420 m, and domes to 790, 1,400, 2,900, 5,100 and
 * 8,900 m and on. Every crown is there to 5,100 m.
 *
 * Leaf cards are drawn no farther than scatter draws them in closed wood (`cardReach` in
 * ./instanced-lod.ts): every pixel of it below the horizon is card upon card.
 */
const LEAF_ERROR = 0.2;
const DOME_ERRORS = [0.9, 1.7, 3, 6.2, 11, 19] as const;
/**
 * The same for a crown's plant, seen from under the crowns, where the meshes' trees show that they
 * are shells: its near level to about 17 m and its medium one to 75. From above it is the other way
 * round. A plant is a few fans of leaves with the forest floor between them, about half as bright as the
 * full crown that takes over from it, and that handover was the plainest of all to a camera flying
 * low (measured over the Amazon). So a plant's reach shrinks to nothing as the camera rises from the
 * crown's top to `OVER` meters above it. A crown the meshes have no tree for (a palm) is its plant
 * from anywhere, as far as they have leaves.
 */
const PLANT_ERRORS = [0.036, 0.16] as const;
const OVER = 8;
/** How far a crown's own distance, or a patch's, lies from a level's either way, as a share of it. */
const SPREAD = 0.16;
/** The meshes' level of whole trees, and their first of crowns alone. */
const TREES = 0;
const DOMES = 1;
/** The finest dome a patch of each span draws, whatever its distance. */
const FINEST: Readonly<Record<number, number>> = { 1: DOMES, 2: DOMES + 1, 4: DOMES + 2 };
/** Meters a camera moves before a stand is looked at again: at least, and as a share of its distance. */
const STEP = 2;
const STEP_SHARE = 0.04;
/** What a tree's foot goes into the ground, so none stands clear of a slope. */
const SINK = 0.15;
/**
 * How far from the camera trunks are there to walk and drive into, and how far it moves before they
 * are written again, meters: whoever it follows, and all that a body near them may meet, lie within.
 */
const SOLID_REACH = 110;
const SOLID_STEP = 24;

/** How far from a camera under the crowns each level of a plant reaches, and trees with leaves; meters. */
interface Reach {
  plants: readonly number[];
  leaves: number;
}

const cameraPosition = new THREE.Vector3();
const inverseWorld = new THREE.Matrix4();
const place = new THREE.Vector3();
const tone = new THREE.Color();
const WHITE = new THREE.Color(1, 1, 1);

/** A number of a patch's or crown's own, in [-1, 1), from where it stands. */
function spread(x: number, z: number): number {
  let h =
    Math.imul(Math.round(x * 16) | 0, 0x27d4eb2d) ^ Math.imul(Math.round(z * 16) | 0, 0x165667b1);
  h = Math.imul(h ^ (h >>> 15), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return ((h ^ (h >>> 16)) >>> 0) / 2147483648 - 1;
}

/** A plant level as a crown is drawn with it: what scales it to a crown one meter wide and tall. */
interface PlantSlot {
  batch: GrowingBatch;
  perWidth: number;
  perHeight: number;
}

/** What scales a plant to a crown one meter wide and tall. */
function crownScale({ bounds }: PreparedModel): Pick<PlantSlot, 'perWidth' | 'perHeight'> {
  return {
    perWidth: 2 / Math.max(0.1, bounds.max.x - bounds.min.x + (bounds.max.z - bounds.min.z)),
    perHeight: 1 / Math.max(0.1, bounds.max.y),
  };
}

/** One stand of a batch (a `StandSet`), drawn for the view camera; see the module comment. */
export class StandObject extends THREE.LOD {
  /** What the latest choice drew: whole trees, and patches of domes. */
  trees = 0;
  patches = 0;
  /** Trunks a host's collision finds round the camera. */
  solid = 0;
  private readonly chosenAt = new THREE.Vector3(Number.NaN, Number.NaN, Number.NaN);
  private chosenScale = 0;
  private step = 0;
  private readonly origin = new THREE.Vector3();
  private readonly bounds = new THREE.Box3();
  /** Each type's crowns, as `standCrowns` lists them (span 1 alone stands trees). */
  private readonly crowns: readonly (readonly StandCrown[])[];
  /** Meshes, by type of patch and level; plants, by crown and level. */
  private readonly meshes = new Map<number, GrowingBatch>();
  private readonly plants = new Map<number, PlantSlot>();
  /** The trunks round the camera, by crown: never drawn, only met. */
  private readonly trunks = new Map<number, PlantSlot>();
  private readonly solidAt = new THREE.Vector3(Number.NaN, Number.NaN, Number.NaN);
  /** Each patch's domes' level, and the crowns in them and in its trees, as last written. */
  private readonly drawnLevels: Uint8Array;
  private readonly masks: Uint32Array;
  private readonly treeMasks: Uint32Array;
  /** The crowns of each patch at the wood's edge. */
  private readonly edges: Uint32Array;
  /** The plants' own sum of what was last written. */
  private written = Number.NaN;
  /** The widest crown's radius and the tallest's height, meters. */
  private readonly crownRadius: number;
  private readonly crownHeight: number;

  constructor(
    readonly set: StandSet,
    private readonly parts: StandParts,
    private readonly options: StandOptions = {},
    name = `worldgen:${set.setId}`,
  ) {
    super();
    this.name = name;
    const { data, count, stand, across, span, cell, standHeight } = set;
    this.drawnLevels = new Uint8Array(count).fill(255);
    this.masks = new Uint32Array(count);
    this.treeMasks = new Uint32Array(count);
    this.edges = standEdges(set);
    this.crowns =
      span === 1
        ? Array.from({ length: STAND_TYPES }, (_, type) => standCrowns(stand, across, type))
        : [];
    this.crownRadius =
      (Math.max(...stand.crowns.map((crown) => crown.width[1])) / 2 / parts.geometries.nominal) *
      cell;
    let share = 0;
    for (let i = 0; i < count; i++) {
      const at = i * STAND_STRIDE;
      share = Math.max(share, data[at + 9] as number);
      this.bounds.expandByPoint(
        cameraPosition.set(data[at] as number, data[at + 3] as number, data[at + 1] as number),
      );
    }
    this.crownHeight =
      share * standHeight * Math.max(...stand.crowns.map((crown) => crown.height[1]));
    this.bounds.getCenter(this.origin);
    const reach = (cell * span) / 2 + this.crownRadius;
    this.bounds.min.x -= reach;
    this.bounds.min.z -= reach;
    this.bounds.max.x += reach;
    this.bounds.max.z += reach;
    this.bounds.max.y += this.crownHeight;
    // What may cast a shadow exists before a host looks through the object for it: a wood's trees
    // are few models. Its domes do not, and are made as each level is first seen (`mesh`).
    if (span === 1) {
      for (let type = 0; type < STAND_TYPES; type++) this.mesh(type, TREES);
      parts.plants.forEach((plant, kind) => {
        plant?.forEach((model, level) => {
          this.plants.set(kind * PLANT_ERRORS.length + level, this.plantSlot(model, kind, level));
        });
        const model = plant?.[0];
        if (model?.trunk !== undefined && model.soft !== true)
          this.trunks.set(kind, this.trunkSlot(model, model.trunk, kind));
      });
    }
  }

  /** The batch of a type of patch at a level of the meshes. */
  private mesh(type: number, level: number): GrowingBatch {
    const key = type * STAND_LEVELS + level;
    let batch = this.meshes.get(key);
    if (batch === undefined) {
      batch = this.meshBatch(type, level);
      this.meshes.set(key, batch);
    }
    return batch;
  }

  private meshBatch(type: number, level: number): GrowingBatch {
    const geometry = this.parts.geometries.get(type, this.set.span, level);
    return new GrowingBatch(
      this,
      geometry,
      // Only the nearest levels part into leaves along their outline, which takes the cut material.
      standMaterial(
        level < STAND_RAGGED_LEVELS
          ? this.parts.material
          : levelMaterial(this.parts.material, geometry),
      ),
      this.origin,
      `${this.name}:${type}:${level}`,
      (mesh) => {
        // As the trees' distant levels: they neither cast nor receive (`scatterStandShade`). Those
        // near enough to look in under do cast, on the ground and the plants round the camera.
        const casts = level === TREES;
        if (casts) mesh.customDepthMaterial = standDepthMaterial();
        mesh.castShadow = casts;
        mesh.receiveShadow = false;
        mesh.userData.shadowCaster = casts;
        mesh.userData.shadowReceiver = false;
        // Its vertices are not where its instances' crowns stand, nor are all of those there.
        mesh.raycast = (): void => {};
      },
      FIELDS,
    );
  }

  private plantSlot(model: PreparedModel, kind: number, level: number): PlantSlot {
    return {
      batch: new GrowingBatch(
        this,
        model.geometry,
        levelMaterial(model.material, model.geometry),
        this.origin,
        `${this.name}:${model.ref}:${kind}:${level}`,
        (mesh) => {
          mesh.castShadow = true;
          mesh.receiveShadow = true;
          mesh.userData.shadowCaster = true;
        },
      ),
      ...crownScale(model),
    };
  }

  private trunkSlot(model: PreparedModel, trunk: THREE.BufferGeometry, kind: number): PlantSlot {
    return {
      batch: new GrowingBatch(
        this,
        trunk,
        model.material,
        this.origin,
        `${this.name}:${model.ref}:${kind}:trunk`,
        (mesh) => {
          mesh.castShadow = false;
          mesh.receiveShadow = false;
          mesh.layers.mask = 0;
          mesh.raycast = (): void => {};
          mesh.userData.walkIgnore = false;
          mesh.userData.walkCollisionOnly = true;
        },
      ),
      ...crownScale(model),
    };
  }

  override update(camera: THREE.Camera): void {
    // Not for a camera beside the view (a reflection probe's faces): it draws what the view chose.
    if (!(camera as THREE.PerspectiveCamera).isPerspectiveCamera || keepsViewLevels(camera)) return;
    const policy = this.options.policy;
    const focal =
      ((policy?.viewportHeight ?? 1080) / 2) *
      (camera.projectionMatrix.elements[5] as number) *
      (this.options.reach ?? 1);
    // Leaf cards at the host's budget of the moment, solid crowns at its base one (see
    // `ScreenSpaceLodPolicy.horizonPixelError`).
    const cards = focal / (policy?.maxPixelError ?? 2);
    const solids = focal / (policy?.horizonPixelError ?? policy?.maxPixelError ?? 2);
    const local = cameraPosition
      .setFromMatrixPosition(camera.matrixWorld)
      .applyMatrix4(inverseWorld.copy(this.matrixWorld).invert());
    const scale = cards + solids;
    if (
      Math.abs(scale - this.chosenScale) < scale * 0.01 &&
      local.distanceToSquared(this.chosenAt) < this.step * this.step
    )
      return;
    this.chosenAt.copy(local);
    this.chosenScale = scale;
    this.step = Math.max(STEP, STEP_SHARE * this.bounds.distanceToPoint(local));
    this.choose(local, cards, solids);
    if (this.trunks.size > 0 && !(local.distanceToSquared(this.solidAt) < SOLID_STEP * SOLID_STEP))
      this.standTrunks(local);
  }

  /** Write the trunks round `camera` (this object's frame), for a host's collision to find. */
  private standTrunks(camera: THREE.Vector3): void {
    this.solidAt.copy(camera);
    if (this.bounds.distanceToPoint(camera) < SOLID_REACH || this.solid > 0) {
      for (const { batch } of this.trunks.values()) batch.begin();
      for (let i = 0; i < this.set.count; i++)
        for (const crown of this.crownsOf(i)) {
          const slot = this.trunks.get(crown.kind);
          if (slot === undefined || !this.stand(i, crown)) continue;
          const { x, y, z } = place;
          if (Math.hypot(x - camera.x, y - camera.y, z - camera.z) < SOLID_REACH)
            this.writePlant(slot, i, crown, x, y, z);
        }
      this.solid = 0;
      for (const { batch } of this.trunks.values()) {
        batch.publish();
        this.solid += batch.fill;
      }
    }
  }

  /**
   * Choose and write what `camera` (this object's frame) sees each crown as, `cards` and `solids`
   * meters a meter of error for leaf cards and for solid crowns.
   */
  choose(camera: THREE.Vector3, cards: number, solids: number): void {
    const { data, count, span, cell, masks, standHeight } = this.set;
    const finest = FINEST[span] ?? DOMES;
    const reach: Reach = {
      plants: PLANT_ERRORS.map((error) => error * cards),
      leaves: LEAF_ERROR * cards,
    };
    const domes = DOME_ERRORS.map((error) => error * solids);
    const trees = reach.leaves * (1 + SPREAD);
    const half = (cell * span) / 2;
    const near: number[] = [];
    const left: [domes: number, trees: number] = [0, 0];
    let changed = false;
    for (let i = 0; i < count; i++) {
      const at = i * STAND_STRIDE;
      const x = data[at] as number,
        z = data[at + 1] as number;
      const y = (data[at + 3] as number) + (data[at + 9] as number) * standHeight * 0.8;
      const distance = Math.hypot(x - camera.x, y - camera.y, z - camera.z);
      const own = distance / (1 + SPREAD * spread(x, z));
      let level = finest;
      while (level < STAND_LEVELS - 1 && own >= (domes[level - DOMES] as number)) level++;
      left[0] = masks[i] as number;
      left[1] = 0;
      if (span === 1 && distance - half * 1.42 - this.crownRadius < trees) {
        near.push(i);
        this.chooseTrees(i, camera, reach, left);
      }
      if (
        this.drawnLevels[i] !== level ||
        this.masks[i] !== left[0] ||
        this.treeMasks[i] !== left[1]
      ) {
        this.drawnLevels[i] = level;
        this.masks[i] = left[0];
        this.treeMasks[i] = left[1];
        changed = true;
      }
    }
    // A plant changing its own level changes no mask: what they are is summed as well.
    let sum = 1;
    for (const i of near)
      this.chooseTrees(i, camera, reach, left, (patch, crown, level) => {
        sum = (Math.imul(sum, 31) + patch * 32 + crown.member * 4 + level) | 0;
      });
    if (!changed && sum === this.written) return;
    this.written = sum;
    for (const batch of this.meshes.values()) batch.begin();
    for (const { batch } of this.plants.values()) batch.begin();
    this.patches = 0;
    for (let i = 0; i < count; i++) {
      this.writePatch(i, this.drawnLevels[i] as number, this.masks[i] as number);
      this.writePatch(i, TREES, this.treeMasks[i] as number);
    }
    this.trees = 0;
    for (const i of near)
      this.chooseTrees(i, camera, reach, left, (patch, crown, level) => {
        const slot = this.plants.get(crown.kind * PLANT_ERRORS.length + level);
        if (slot === undefined) return;
        this.writePlant(slot, patch, crown, place.x, place.y, place.z);
        this.trees++;
      });
    for (const batch of this.meshes.values()) batch.publish();
    for (const { batch } of this.plants.values()) batch.publish();
  }

  /** The crowns patch `i` has, one in the set's `masks`. */
  private *crownsOf(i: number): Generator<StandCrown> {
    const mask = this.set.masks[i] as number;
    const type = (this.set.data[i * STAND_STRIDE + 2] as number) % STAND_TYPES;
    for (const crown of this.crowns[type] as readonly StandCrown[])
      if ((mask & (1 << crown.member)) !== 0) yield crown;
  }

  /** Where the foot of patch `i`'s `crown` stands, into `place`: false where the host has opened the ground. */
  private stand(i: number, crown: StandCrown): boolean {
    const { data, cell, across, ground } = this.set;
    const at = i * STAND_STRIDE;
    const [ox, oz] = standTurned(
      crown.x,
      crown.z,
      Math.floor((data[at + 2] as number) / STAND_TYPES),
    );
    place.set(
      (data[at] as number) + ox * cell,
      ground !== undefined
        ? (ground[i * across * across + crown.member] as number)
        : (data[at + 3] as number),
      (data[at + 1] as number) + oz * cell,
    );
    const open = this.options.open;
    const { x, y, z } = place;
    return open?.near(x, z, x, z) !== true || !open.at(x, y, z);
  }

  /**
   * What each crown of patch `i` is drawn as: the bits it leaves to its domes and gives its trees
   * into `left`, and each that is a whole plant handed to `write` with its level.
   */
  private chooseTrees(
    i: number,
    camera: THREE.Vector3,
    reach: Reach,
    left: [domes: number, trees: number],
    write?: (i: number, crown: StandCrown, level: number) => void,
  ): void {
    const { data, standHeight, masks } = this.set;
    let domes = masks[i] as number,
      trees = 0;
    for (const crown of this.crownsOf(i)) {
      const bit = 1 << crown.member;
      if (!this.stand(i, crown)) {
        domes &= ~bit;
        continue;
      }
      const { x, y, z } = place;
      const top = y + crown.height * (data[i * STAND_STRIDE + 9] as number) * standHeight * 0.8;
      const own =
        Math.hypot(x - camera.x, top - camera.y, z - camera.z) / (1 + SPREAD * spread(x, z));
      if (own >= reach.leaves) continue;
      const tree = this.parts.geometries.hasTree(crown.kind);
      const over =
        tree && !this.parts.geometries.hasPlant(crown.kind)
          ? Math.min(1, Math.max(0, (camera.y - top) / OVER))
          : 0;
      let level = 0;
      while (level < reach.plants.length && own >= (reach.plants[level] as number) * (1 - over))
        level++;
      if (this.plants.has(crown.kind * PLANT_ERRORS.length)) {
        if (!tree) level = Math.min(level, reach.plants.length - 1);
      } else if (tree) level = reach.plants.length;
      else continue;
      domes &= ~bit;
      if (level === reach.plants.length) trees |= bit;
      else write?.(i, crown, level);
    }
    left[0] = domes >>> 0;
    left[1] = trees >>> 0;
  }

  /** The crowns of patch `i` in `mask`, as `level` of its meshes. */
  private writePatch(i: number, level: number, mask: number): void {
    if (mask === 0) return;
    const { data, cell } = this.set;
    const at = i * STAND_STRIDE;
    const kind = data[at + 2] as number;
    const type = kind % STAND_TYPES,
      turn = Math.floor(kind / STAND_TYPES);
    const batch = this.mesh(type, level);
    const x = (data[at] as number) - this.origin.x,
      y = (data[at + 3] as number) - this.origin.y,
      z = (data[at + 1] as number) - this.origin.z;
    const rise = data[at + 9] as number;
    const slot = batch.take(x, y, z, cell * this.set.span + this.crownRadius + this.crownHeight);
    const wide = cell / this.parts.geometries.nominal;
    const [cos, sin] = standTurned(1, 0, turn).map((value) => value * wide) as [number, number];
    // A quarter turn takes (x, z) to (z, -x), as `standTurned` does.
    batch.matrices.set([cos, 0, sin, 0, 0, rise, 0, 0, -sin, 0, cos, 0, x, y, z, 1], slot * 16);
    standTone(WHITE, data[at + 10] as number, data[at + 11] as number, tone).toArray(
      batch.colors,
      slot * 3,
    );
    batch.values(STAND_MASK)[slot] = mask;
    batch.values(STAND_EDGE)[slot] = this.edges[i] as number;
    batch.values(STAND_SLOPE).set(data.subarray(at + 4, at + 6), slot * 2);
    batch.values(STAND_BEND).set(data.subarray(at + 6, at + 9), slot * 3);
    this.patches++;
  }

  /** Patch `i`'s `crown` as an instance of `slot`'s model, its foot at (x, y, z). */
  private writePlant(
    slot: PlantSlot,
    i: number,
    crown: StandCrown,
    x: number,
    y: number,
    z: number,
  ): void {
    const { data, cell, standHeight } = this.set;
    const at = i * STAND_STRIDE;
    const turn = Math.floor((data[at + 2] as number) / STAND_TYPES);
    const width = crown.radius * 2 * cell * slot.perWidth;
    const height = crown.height * standHeight * (data[at + 9] as number) * slot.perHeight;
    // The turn about +Y three.js gives an angle a takes (1, 0, 0) to (cos a, 0, -sin a); a quarter
    // of the patch's adds one such quarter, and the crown's own turn runs the other way.
    const angle = (turn * Math.PI) / 2 - crown.turn;
    const cos = Math.cos(angle) * width,
      sin = Math.sin(angle) * width;
    const px = x - this.origin.x,
      py = y - SINK - this.origin.y,
      pz = z - this.origin.z;
    const index = slot.batch.take(px, py, pz, this.crownRadius * 1.3 + this.crownHeight);
    slot.batch.matrices.set(
      [cos, 0, -sin, 0, 0, height, 0, 0, sin, 0, cos, 0, px, py, pz, 1],
      index * 16,
    );
    standTone(
      WHITE,
      crown.light *
        (data[at + 10] as number) *
        (this.parts.geometries.hasPlant(crown.kind) ? STAND_PLANT_GAIN : 1),
      crown.warm + (data[at + 11] as number),
      tone,
    ).toArray(slot.batch.colors, index * 3);
  }

  /** Release the batches; models, meshes and materials are the library's and stay. */
  dispose(): void {
    for (const batch of this.meshes.values()) batch.dispose();
    for (const { batch } of this.plants.values()) batch.dispose();
    for (const { batch } of this.trunks.values()) batch.dispose();
    this.meshes.clear();
    this.plants.clear();
    this.trunks.clear();
  }
}

/**
 * What `library` draws `set` with: its crowns' meshes, and where the set knows the ground under each
 * crown, the levels of their trees. A tree that fails to load is reported to `failed` and stays a
 * dome. Undefined where stands cannot be drawn.
 */
export async function prepareStand(
  library: ModelLibrary,
  set: StandSet,
  failed: (ref: string, error: Error) => void = () => {},
): Promise<StandParts | undefined> {
  if (!library.drawsStands) return undefined;
  const plants = await Promise.all(
    set.stand.crowns.map(async ({ model }): Promise<StandPlant | undefined> => {
      if (set.ground === undefined) return undefined;
      try {
        return [await library.prepare(model, false), await library.prepare(model, true)];
      } catch (error) {
        failed(model, error as Error);
        return undefined;
      }
    }),
  );
  const geometries = library.standGeometries(set);
  await geometries.prepare(set.span);
  return { geometries, plants, material: library.sharedMaterial };
}

/** Draw a batch's stand round the view camera; add it where the batch's placements go. */
export function createStand(
  set: StandSet,
  parts: StandParts,
  options: StandOptions = {},
  name?: string,
): StandObject {
  return new StandObject(set, parts, options, name);
}

/** Whether `object` draws a stand. */
export function isStandObject(object: THREE.Object3D): object is StandObject {
  return object instanceof StandObject;
}
