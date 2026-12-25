/** Spatial batches keep instancing while giving the camera useful culling and detail bounds. */
import {
  InstanceBatch,
  keepsViewLevels,
  lodFadeOriginal,
  SMALL_CASTER,
  setLodFadeMaterial,
} from '@bendyline/molen-client/instancing';
import * as THREE from 'three';
import { PLACEMENT_STRIDE, type PlacementSet } from '../kernel/types';
import { createInstancedPlacements } from './instanced-box';
import type { PreparedModel } from './instanced-models';
import { type MergeableBatch, MergedPlacements } from './merged-placements';
import { SCATTER_SOLID_UV, scatterDistantShadowTerm } from './scatter-material';
import { ScreenSpaceLod, type ScreenSpaceLodPolicy } from './screen-space-lod';

export interface InstancedPlacementLodOptions {
  /** Local meters per culling cell (default 512); `Infinity` keeps the whole set in one cell. */
  cellSize?: number;
  /**
   * Bounds the cells to a grid from the set's own lowest corner, `cellsPerAxis` cells each way:
   * placements past the grid join its edge cells, so a set never yields more than
   * `cellsPerAxis²` batches whatever frame its coordinates are in. Sets that stand on the same
   * ground may start their grids at one `corner` (x, z) instead, so that their cells line up.
   */
  cellGrid?: { cellsPerAxis: number; corner?: readonly [number, number] };
  /**
   * The point batches are placed at, their instances about it (default: each batch at the middle
   * of its own bounds). Sets given the same one can be drawn together from a distance
   * (`PlacementSetGroup.mergeDistant`). Choose it near them: instances are 32-bit offsets.
   */
  origin?: readonly [number, number, number];
  /** Distance from a cell's bounds before the medium/far model takes over. */
  distances?: [number, number];
  /** Projected-detail policy; when supplied it replaces fixed distance thresholds. */
  screenSpace?: ScreenSpaceLodPolicy;
  /** Spread projected handovers by up to this fraction across cells (default 0, max 0.1). */
  stagger?: number;
  /**
   * With `screenSpace`: hide a batch once its largest instance spans fewer pixels than this from
   * the batch's nearest point (default: drawn at every distance). For small props (signs, benches,
   * hydrants): from a few kilometers they are a pixel or less, yet each batch was still a draw.
   */
  vanishPixels?: number;
  /**
   * With `screenSpace`: cells this many meters across inside each batch, for a model whose near
   * levels draw leaf cards. A batch shows one level for all of its plants, measured from its
   * nearest point, so a camera at the edge of a batch a few hundred meters wide drew every crown
   * in it with cards, and in closed forest that is thousands of them (see
   * `DETAIL_CELLS_PER_AXIS`). With this, while the batch is at a level that draws cards its
   * plants are drawn as one batch per cell, each cell choosing its own level; from the first
   * level without cards outward it is the single batch again, so distant ground costs no more
   * draws. A batch of fewer than `minInstances` plants (default 48) stays whole, as does one no
   * wider than a cell.
   *
   * On WebGL ground cover (a model that is near detail only, of the scatter material) is drawn by
   * such cells too, while the camera is near the ground: see `GroundCells`.
   */
  detailCells?: { size: number; minInstances?: number };
  /**
   * With `screenSpace`: how near the host is to replacing these placements with a finer detail
   * tier's, read as the view moves (1 where the finer batch takes over; a host that streams its
   * ground in pieces measures it as it refines them). A set whose plants carry their size at the
   * finer tier (`PlacementSet.finer`) eases each toward it over the last stretch before the
   * handover (`HANDOVER_EASE`), so a crown the finer batch keeps changes hands at the size both
   * draw it, rather than shrinking as it does.
   */
  handover?: () => number;
}

/**
 * The span of a set's `handover` over which its widened plants ease to their size at the finer
 * tier: from its start (about 1.8 times the distance of the handover) to its end, at a selection's
 * usual hysteresis (15%), where a host that has refined goes back to the coarser batch. Narrow,
 * since a coarser batch next to finer ground holds there, its stand thinned to the coarser share,
 * for as long as the camera does.
 */
const HANDOVER_EASE: readonly [number, number] = [0.55, 0.85];
/**
 * Steps across that span, each rewriting the batch's instance matrices: under 5% of a crown's
 * width in one step for the widest growth (2.2), a few times a second per batch in fast flight.
 */
const HANDOVER_STEPS = 24;
/**
 * Steps a batch moves in one update once drawn: what refining needs can jump as a host's full
 * refinement budget frees or takes up room, and the plants then cross the few steps over a few
 * frames instead of in one. Its first update goes straight to its step, so a batch that appears already eased is not
 * seen shrinking.
 */
const HANDOVER_STEPS_PER_UPDATE = 2;

/**
 * Eases a batch's widened plants toward their size at the finer tier as its host nears the
 * handover (see `InstancedPlacementLodOptions.handover`), a step at a time: each step scales every
 * plant's crown about its own base from the matrices as placed, and the batch's parts (its
 * `detailCells`) with it. Widths ease by the plants' `finer` share and heights by its square root,
 * as the widening grew them. The bounds stay those of the plants as placed, the largest they are.
 */
class HandoverEase {
  /** The step last applied (0: as placed). */
  private step = 0;
  private updated = false;
  /** Each plant's turn-and-scale columns as placed, nine floats a plant. */
  private readonly placed: Float32Array;
  constructor(
    private readonly progress: () => number,
    private readonly batch: InstanceBatch,
    private readonly finer: Float32Array,
    private readonly parts: readonly DetailPart[] = [],
  ) {
    const matrices = batch.instanceMatrix.array as Float32Array;
    const count = batch.count;
    this.placed = new Float32Array(count * 9);
    for (let i = 0; i < count; i++)
      for (let k = 0; k < 9; k++)
        this.placed[i * 9 + k] = matrices[i * 16 + (LINEAR[k] as number)] as number;
  }

  update(): void {
    const [from, to] = HANDOVER_EASE;
    const t = Math.min(1, Math.max(0, (this.progress() - from) / (to - from)));
    const target = Math.round(t * t * (3 - 2 * t) * HANDOVER_STEPS);
    const reach = this.updated ? HANDOVER_STEPS_PER_UPDATE : HANDOVER_STEPS;
    this.updated = true;
    const step = this.step + Math.max(-reach, Math.min(reach, target - this.step));
    if (step === this.step) return;
    this.step = step;
    const share = step / HANDOVER_STEPS;
    const matrices = this.batch.instanceMatrix.array as Float32Array;
    const count = this.batch.count;
    for (let i = 0; i < count; i++) {
      // Sizes ease in proportion: each step changes a crown by the same share of itself.
      const width = (this.finer[i] as number) ** share;
      const height = Math.sqrt(width);
      for (let k = 0; k < 9; k++)
        matrices[i * 16 + (LINEAR[k] as number)] =
          (this.placed[i * 9 + k] as number) * (k >= 3 && k < 6 ? height : width);
    }
    this.batch.instanceMatrix.needsUpdate = true;
    for (const { batch, source } of this.parts) {
      const own = batch.instanceMatrix.array as Float32Array;
      for (let i = 0; i < source.length; i++) {
        const from = (source[i] as number) * 16;
        for (let k = 0; k < 9; k++)
          own[i * 16 + (LINEAR[k] as number)] = matrices[from + (LINEAR[k] as number)] as number;
      }
      batch.instanceMatrix.needsUpdate = true;
    }
  }
}
/** The elements of an instance matrix that hold its turn and scale: the first three columns. */
const LINEAR = [0, 1, 2, 4, 5, 6, 8, 9, 10] as const;

/** A batch's plants in one of its detail cells, and where each is in the batch. */
interface DetailPart {
  batch: InstanceBatch;
  source: Uint32Array;
}

const cardFree = new WeakMap<THREE.BufferGeometry, boolean>();
const opaqueTwins = new WeakMap<THREE.Material, THREE.Material>();

/** True when no vertex samples the leaf atlas: every face takes the solid block (or has no UV). */
function withoutCards(geometry: THREE.BufferGeometry): boolean {
  let free = cardFree.get(geometry);
  if (free === undefined) {
    const uv = geometry.getAttribute('uv');
    free = true;
    // Atlas cards sit left of the solid block, which every closed surface samples.
    const solid = SCATTER_SOLID_UV[0] - 0.02;
    if (uv !== undefined)
      for (let i = 0; i < uv.count; i++)
        if (uv.getX(i) < solid) {
          free = false;
          break;
        }
    cardFree.set(geometry, free);
  }
  return free;
}

/** Projected error (meters, at unit instance scale) at which the medium and far levels take over. */
const LEVEL_ERRORS = [0.45, 2] as const;
/**
 * A level drawn with leaf cards hands over at this share of that error. Its cards overlap several
 * deep in every crown and, alpha tested, each layer is shaded: near crowns kept out to 175 m from a
 * rooftop camera cost a residential view about a quarter of its frame time on an Apple M2. At a
 * quarter, near crowns reach about 45 m there and medium ones about 200 m.
 */
const CARD_HANDOVER = 0.25;

/**
 * Share of the first handover at which a near-detail-only model (ground cover, flower beds) stops
 * being drawn. Nothing replaces it, and a batch spans hundreds of meters: at the full distance
 * the tufts of up to nine batches were drawn, most of them a pixel or two tall, which is what
 * kept ground cover to a few thousand instances a region. Nearer, the same triangles go to what
 * a walker can see: about 165 m from a batch's edge at a 2 pixel budget on a 1080-line view.
 */
const NEAR_ONLY_REACH = 0.65;

/**
 * How the reach of ground cover's cells (`GroundCells`) grows with the camera's height over them:
 * it is the batch's own up to a standing eye (or a car's or a truck's cab), and twice that
 * `GROUND_RISE` meters above, growing as the square. Along the ground the tufts past their reach
 * are behind nearer ones and what stands among them: leaving them out changed 0.03% of a view's
 * pixels at most up to 12 m up, in four parks and suburbs. From the air they are the texture of a
 * field: 60 m over a park in Rome the same cut took most of what could be seen of them, and a
 * flight would have seen the rest arrive cell by cell. So with height the cells reach out until
 * none is left out, and from there up the batch is drawn whole, as it is without them.
 */
const GROUND_EYE = 3;
const GROUND_RISE = 20;
/**
 * The shares of its cells' reach that the farthest corner of a ground cover batch must be within
 * for the batch to be drawn whole, and past for it to be drawn by cells. Both are under the share
 * at which a hidden cell comes back, so the two draw the same plants as one gives way to the other.
 */
const GROUND_WHOLE = 0.72;
const GROUND_APART = 0.84;
const GROUND_RETURN = 0.85;
/**
 * Triangles a batch of ground cover has at least for cells to be worth their draws: each is a few
 * microseconds of the main thread, which is about what the GPU takes for this many triangles.
 */
const GROUND_TRIANGLES = 20_000;
/** Batches of ground cover divide one at a time, this many milliseconds apart at least. */
const GROUND_DIVIDE_MS = 4;

/** The reach of a cell of ground cover, in reaches of its batch, seen from `above` meters over it. */
const groundReach = (above: number): number =>
  1 + (Math.max(0, above - GROUND_EYE) / GROUND_RISE) ** 2;

/**
 * Projected error at which the horizon level (a fourth model, where one is given) takes over:
 * about 930 m out at a 2.5 pixel budget on a 1080-line view. The far level's skirts are under a
 * pixel deep well before that; what they keep to this distance is the banded shading that tells
 * a fir from a cone. At 1.4 km a wooded view drew half its triangles as those skirts.
 */
const HORIZON_ERROR = 2.5;
/** Index of the horizon model in the models a placement LOD is built from. */
const HORIZON_MODEL = 3;

/**
 * Detail cells (`InstancedPlacementLodOptions.detailCells`) per batch and axis, at most: a batch
 * is up to 64 draws while the camera is within its card levels' reach.
 *
 * Measured over closed rainforest in batches 610 m across, at 2560 x 1330 on an NVIDIA laptop
 * GPU, from 100 m above the ground: the three batches of the commonest crown in reach drew 2,100
 * crowns with cards at near detail and four more drew 3,800 at medium, where a circle of the same
 * reach holds about 200 and 1,600. Those crowns and their shadows were 26 ms of a 45 ms frame;
 * every other plant in view, 60,000 of them without cards, was under 12 ms.
 */
const DETAIL_CELLS_PER_AXIS = 8;
/** A batch of fewer plants than this is not worth dividing (`detailCells.minInstances`). */
const DETAIL_CELL_MIN_INSTANCES = 48;

/**
 * Crown cover up to which a batch's card levels keep their whole reach: the area of its plants'
 * crowns (each an ellipse over the near model's footprint) as a share of the ground the batch
 * spans, a hectare at least, so a few street trees are never dense. Past it the reach shrinks in
 * proportion, to `CARD_REACH_MIN` of it at least.
 *
 * What a card level costs is the screen its cards cover, layer on layer, in the view and again in
 * the sun's shadow map: drawn with an unlit material the same crowns took the same time. In open
 * ground (a park, a street, savanna) that is a few crowns, each seen whole against the ground,
 * where cards are what make it a tree. In closed forest the crowns overlap (cover 0.9 to 2.3 by
 * this measure in 40 hectares of rainforest), every pixel below the horizon is card upon card,
 * and beyond the nearest trees a closed canopy reads the same drawn as solid crowns. In the view
 * described at `DETAIL_CELLS_PER_AXIS`, with detail cells on, this took the GPU's frame from
 * 28 ms to 18 ms; solid crowns throughout were 14 ms.
 */
const CARD_COVER = 0.5;
const CARD_REACH_MIN = 0.3;
/** Ground a batch's crown cover is measured over, at least, square meters. */
const CARD_COVER_MIN_AREA = 10_000;

/**
 * The share of their reach a batch's card levels keep, from its crown cover (see `CARD_COVER`).
 * `data` holds the batch's placements and `box` its bounds; `model` is the near model.
 */
function cardReach(
  data: Float32Array,
  count: number,
  box: THREE.Box3,
  model: THREE.BufferGeometry,
): number {
  if (model.boundingBox === null) model.computeBoundingBox();
  const shape = model.boundingBox as THREE.Box3;
  const footprint = (Math.PI * (shape.max.x - shape.min.x) * (shape.max.z - shape.min.z)) / 4;
  let crowns = 0;
  for (let i = 0; i < count; i++) {
    const offset = i * PLACEMENT_STRIDE;
    crowns += Math.abs((data[offset + 4] as number) * (data[offset + 6] as number));
  }
  const ground = Math.max(CARD_COVER_MIN_AREA, (box.max.x - box.min.x) * (box.max.z - box.min.z));
  const cover = (crowns * footprint) / ground;
  return cover > CARD_COVER ? Math.max(CARD_REACH_MIN, CARD_COVER / cover) : 1;
}

/** Whether a model's level is drawn with leaf cards: alpha tested, and sampling the leaf atlas. */
function drawsCards(model: PreparedModel): boolean {
  return (
    (model.material.alphaTest > 0 || model.material.alphaToCoverage) &&
    !withoutCards(model.geometry)
  );
}

/** `previous`: the error the level before this one took over at (unit instance scale). */
function handoverError(level: number, finer: PreparedModel, previous: number): number {
  if (level >= HORIZON_MODEL) return Math.max(HORIZON_ERROR, previous * 1.5);
  return (LEVEL_ERRORS[level - 1] ?? 2) * (drawsCards(finer) ? CARD_HANDOVER : 1);
}

/**
 * The material for a level: an alpha-tested material's opaque twin when the level has no cards.
 * A shader that can discard (alpha test, alpha to coverage) switches off hidden-surface removal
 * on GPUs that defer shading (Apple's among them), so a distant forest drawn with the card material shaded every layer of
 * crowns behind the first: on an Apple M2 that was half of a residential view's frame time.
 * The twin keeps the shader hooks and shares one program across batches.
 * @internal Shared with the near placements; not part of the package's surface.
 */
export function levelMaterial(
  material: THREE.Material,
  geometry: THREE.BufferGeometry,
): THREE.Material {
  if (!(material.alphaTest > 0 || material.alphaToCoverage) || !withoutCards(geometry))
    return material;
  let twin = opaqueTwins.get(material);
  if (twin === undefined) {
    const opaque = material.clone();
    opaque.onBeforeCompile = material.onBeforeCompile;
    opaque.customProgramCacheKey = material.customProgramCacheKey;
    opaque.alphaTest = 0;
    opaque.alphaToCoverage = false;
    // A node material cuts its cards with nodes instead (see the scatter material).
    const nodes = opaque as THREE.Material & { alphaTestNode?: unknown; maskShadowNode?: unknown };
    if (nodes.alphaTestNode !== undefined) nodes.alphaTestNode = null;
    if (nodes.maskShadowNode !== undefined) nodes.maskShadowNode = null;
    opaque.name = `${material.name}:opaque`;
    material.addEventListener('dispose', () => opaque.dispose());
    opaqueTwins.set(material, opaque);
    twin = opaque;
  }
  return twin;
}

const unshadowedTwins = new WeakMap<THREE.Material, THREE.Material>();

/**
 * The distant level's material when `source` (the models' shared material) offers its own shadow
 * term for it: a twin of `material` that never samples the sun's shadow map. The level used to
 * switch off `receiveShadow` instead, and three keys a mesh's shaders by that flag, so every batch
 * rebuilt its shaders, mid-frame, each time it crossed into the level or back out.
 */
function unshadowedMaterial(
  material: THREE.Material,
  source: THREE.Material,
): THREE.Material | undefined {
  const lit = scatterDistantShadowTerm(source);
  if (lit === undefined) return undefined;
  let twin = unshadowedTwins.get(material);
  if (twin === undefined) {
    const created = material.clone() as THREE.Material & { receivedShadowNode?: () => unknown };
    created.onBeforeCompile = material.onBeforeCompile;
    created.customProgramCacheKey = material.customProgramCacheKey;
    created.receivedShadowNode = () => lit;
    created.name = `${material.name}:unshadowed`;
    material.addEventListener('dispose', () => created.dispose());
    unshadowedTwins.set(material, created);
    twin = created;
  }
  return twin;
}

/**
 * One instanced mesh whose shared geometry follows a projected-error LOD choice. A set drawn as
 * three level meshes drew one of them and kept three meshes' worth of render state. Levels here
 * share the attribute layout, so swapping the geometry keeps the program; a level
 * without leaf cards swaps to the material's opaque twin (one more program, built when a batch
 * first draws that level); a level without geometry hides the mesh. The distant level never
 * casts shadows.
 * Distance is measured to the batch's bounds, not its bounding sphere: a kilometer-wide batch's
 * sphere reaches hundreds of meters above the canopy, so an aerial camera stayed inside it and drew
 * every plant in the batch at near detail.
 */
class InstancedDetailSwitch extends THREE.LOD {
  private selected = 0;
  /** Too small to see from the view camera; see `InstancedPlacementLodOptions.vanishPixels`. */
  private vanished = false;
  /** The level last applied to the mesh. */
  private shown = 0;
  private perspectiveAt = Number.NEGATIVE_INFINITY;
  /** The host's shadow decision for the batch, and the flag this switch last set from it. */
  private castsShadow = false;
  private appliedShadow: boolean | undefined;
  /** What the last view-camera choice saw; see `update`. */
  private readonly seen = new Float64Array(24).fill(Number.NaN);
  /**
   * How far that choice was from changing: the smallest relative gap between the distance it
   * measured and any distance it compared against (0: unknown, choose again). See `moved`.
   */
  private slack = 0;
  /** The distance that choice measured, and world meters of camera travel per unit of it. */
  private measured = 0;
  private stretch = 1;
  /**
   * The same plants as batches of their own in smaller cells, drawn in place of this batch while
   * it shows a level below `partsBelow` (see `InstancedPlacementLodOptions.detailCells`).
   */
  private parts: DetailCells | undefined;
  private partsBelow = 0;
  /** Which of the two the last update asked for; undefined for neither. */
  private asked: 'whole' | 'parts' | undefined;
  /** Eases the batch's widened plants as its host nears the handover (`handover`). */
  ease: HandoverEase | undefined;
  /** For a batch of ground cover: the cells it is drawn by near the ground. */
  ground: GroundCells | undefined;
  /** Whether the last choice was to draw it by them. */
  private apart = false;
  constructor(
    readonly policy: ScreenSpaceLodPolicy,
    readonly bounds: THREE.Box3,
    readonly mesh: InstanceBatch,
    private readonly geometries: readonly (THREE.BufferGeometry | undefined)[],
    private readonly errors: readonly number[],
    private readonly materials: readonly THREE.Material[] = [],
    /** The distant levels' material skips shadow lookups itself; see `unshadowedMaterial`. */
    private readonly shadowFreeDistant = false,
    /** Largest instance's diameter (local meters) and the pixels below which it hides; 0: never. */
    private readonly vanishSize = 0,
    private readonly vanishPixels = 0,
    /** The first distant level: from it on a batch neither casts nor receives shadows. */
    private readonly distantFrom: number = geometries.length - 1,
    /** The level chosen by the policy's `horizonPixelError`; -1 without one. */
    private readonly horizonLevel: number = -1,
  ) {
    super();
    this.add(mesh);
  }

  override getCurrentLevel(): number {
    return this.selected;
  }

  /**
   * Draw `parts` (detail switches over the same plants, in this batch's frame) in place of this
   * batch while it shows a level below `below`.
   */
  divide(parts: DetailCells, below: number): void {
    parts.visible = false;
    this.parts = parts;
    this.partsBelow = below;
    this.add(parts);
  }

  /** Whether the latest choice draws anything: the batch itself or its parts. */
  get draws(): boolean {
    return this.mesh.visible || this.parts?.visible === true;
  }

  /**
   * How far the batch draws anything, as a distance from its bounds in local meters per pixel of
   * focal length (`update` compares against it times the focal length and the camera's zoom):
   * where its largest instance is too small to see (`vanishPixels`), or where a model that is
   * near detail only gives way to nothing. Infinite for a batch drawn at every distance.
   */
  reach(error: number, horizonError: number): number {
    let reach = Number.POSITIVE_INFINITY;
    if (this.vanishPixels > 0) reach = this.vanishSize / this.vanishPixels;
    const last = this.geometries.length - 1;
    if (last > 0 && this.geometries[last] === undefined) {
      // The level without geometry is chosen once every handover up to it has been passed.
      let handover = 0;
      for (let i = 1; i <= last; i++)
        handover = Math.max(
          handover,
          (this.errors[i] ?? 0) / (i === this.horizonLevel ? horizonError : error),
        );
      reach = Math.min(reach, handover);
    }
    return reach;
  }

  /**
   * This batch for drawing together with others of its cell (`MergedPlacements`), or undefined
   * for one that is not at a distant level of the same material from some distance on.
   */
  mergeable(): MergeableBatch | undefined {
    const from = this.distantFrom,
      last = this.geometries.length - 1;
    const distant = this.geometries[from],
      horizon = this.geometries[last],
      material = this.materials[from];
    if (from < 1 || this.vanishPixels > 0) return undefined;
    if (distant === undefined || horizon === undefined || material === undefined) return undefined;
    if (this.materials[last] !== material) return undefined;
    const { ease } = this;
    return {
      batch: this.mesh,
      cell: this,
      bounds: this.bounds,
      material,
      distant,
      horizon,
      distantError: this.errors[from] ?? 0,
      horizonError: this.horizonLevel < 0 ? 0 : (this.errors[this.horizonLevel] ?? 0),
      draws: () => this.draws,
      choose: (camera) => this.update(camera),
      ease: ease && ((): void => ease.update()),
    };
  }

  override update(camera: THREE.Camera): void {
    // A camera beside the view (a reflection probe's faces) draws what the view chose.
    if (keepsViewLevels(camera)) return;
    const perspective = camera as THREE.PerspectiveCamera;
    // WebGPU renders sun shadows by projecting the scene again from the light's orthographic
    // camera, mid-frame. Selecting for it would swap the geometry the main pass then draws, so
    // only the view camera chooses: an orthographic camera counts only when it is the view.
    const now = performance.now();
    if (perspective.isPerspectiveCamera) {
      this.perspectiveAt = now;
      this.ease?.update();
    } else if (now - this.perspectiveAt < 250) return;
    const height = Math.max(1, this.policy.viewportHeight);
    const error = Math.max(0.1, this.policy.maxPixelError);
    const horizonError = Math.max(0.1, this.policy.horizonPixelError ?? this.policy.maxPixelError);
    const ready = this.mesh.userData.materialReady as
      | ((material: THREE.Material) => boolean)
      | undefined;
    if (!perspective.isPerspectiveCamera) {
      const ortho = camera as THREE.OrthographicCamera;
      const scale = this.matrixWorld.getMaxScaleOnAxis();
      const pixelsPerMeter =
        (height * ortho.zoom) / Math.max(0.001, (ortho.top ?? 1) - (ortho.bottom ?? -1));
      let level = 0;
      for (let i = 1; i < this.geometries.length; i++) {
        const budget = i === this.horizonLevel ? horizonError : error;
        const threshold = this.selected >= i ? budget * 1.15 : budget;
        if ((this.errors[i] ?? 0) * scale * pixelsPerMeter <= threshold) level = i;
      }
      this.selected = level;
      this.apart = false;
      this.seen[0] = Number.NaN;
    } else if (this.moved(perspective, height, error, horizonError)) {
      const own = this.matrixWorld.elements;
      const scale = this.matrixWorld.getMaxScaleOnAxis();
      // The smallest axis scale: camera travel shortens the measured distance by at most the
      // ratio of the two (1 for the uniform scales batches have).
      const least = Math.sqrt(
        Math.min(
          (own[0] as number) ** 2 + (own[1] as number) ** 2 + (own[2] as number) ** 2,
          (own[4] as number) ** 2 + (own[5] as number) ** 2 + (own[6] as number) ** 2,
          (own[8] as number) ** 2 + (own[9] as number) ** 2 + (own[10] as number) ** 2,
        ),
      );
      const focal = height / (2 * Math.tan((perspective.fov * Math.PI) / 360));
      // The world matrix is current here, as for THREE.LOD; worldToLocal would first recompose
      // every ancestor's, for each of a view's hundreds of batches every moving frame.
      const local = cameraPosition
        .setFromMatrixPosition(camera.matrixWorld)
        .applyMatrix4(inverseWorld.copy(this.matrixWorld).invert());
      const { bounds } = this;
      const distance = (bounds.distanceToPoint(local) * scale) / perspective.zoom;
      const handover = (i: number): number =>
        (scale * (this.errors[i] ?? 0) * focal) / (i === this.horizonLevel ? horizonError : error);
      let level = 0;
      for (let i = 1; i < this.geometries.length; i++) {
        const threshold = handover(i);
        // 15% hysteresis toward the level already shown, as THREE.LOD does.
        if (distance >= (this.selected >= i ? threshold * 0.85 : threshold)) level = i;
        else break;
      }
      this.selected = level;
      // Every distance this choice, or the next one from here, compares against: each handover
      // with and without its hysteresis, and the approach to it either way (see APPROACH).
      let slack = Number.POSITIVE_INFINITY;
      const gap = (threshold: number): void => {
        if (!(threshold > 0)) return;
        const relative = Math.abs(threshold - distance) / Math.max(threshold, distance);
        if (relative < slack) slack = relative;
      };
      for (let i = 1; i < this.geometries.length; i++) {
        const threshold = handover(i);
        gap(threshold);
        gap(threshold * 0.85);
        gap(threshold * APPROACH);
        gap(threshold / APPROACH);
      }
      if (this.ground !== undefined) {
        // Whole once every cell would be drawn: none is farther than the farthest corner, nor
        // seen from less height than the batch's highest ground is.
        const farthest =
          (Math.hypot(
            Math.max(local.x - bounds.min.x, bounds.max.x - local.x),
            Math.max(local.y - bounds.min.y, bounds.max.y - local.y),
            Math.max(local.z - bounds.min.z, bounds.max.z - local.z),
          ) *
            scale) /
          perspective.zoom;
        const every =
          handover(this.geometries.length - 1) * groundReach((local.y - bounds.max.y) * scale);
        this.apart = farthest > every * (this.apart ? GROUND_WHOLE : GROUND_APART);
        for (const share of [GROUND_WHOLE, GROUND_APART]) {
          const relative =
            Math.abs(every * share - farthest) / Math.max(every * share, farthest, 1e-6);
          if (relative < slack) slack = relative;
        }
      }
      if (this.vanishPixels > 0) {
        const vanishAt = (scale * this.vanishSize * focal) / this.vanishPixels;
        this.vanished = distance >= (this.vanished ? vanishAt * 0.85 : vanishAt);
        gap(vanishAt);
        gap(vanishAt * 0.85);
      }
      this.slack = least > 0 ? slack : 0;
      this.measured = distance;
      this.stretch = least > 0 ? scale / (least * perspective.zoom) : 1;
      // A camera within a quarter of a handover asks for the level across it now, so its material
      // is built by the time the batch gets there rather than started then (see below).
      if (ready !== undefined) {
        const near = level > 0 && distance < handover(level) * APPROACH ? level - 1 : -1;
        const far =
          level + 1 < this.geometries.length && distance * APPROACH >= handover(level + 1)
            ? level + 1
            : -1;
        for (const next of [near, far]) {
          const material = next >= 0 && this.geometries[next] ? this.materials[next] : undefined;
          if (material !== undefined && material !== lodFadeOriginal(this.mesh)) ready(material);
        }
      }
    }
    // Keep the level shown while the material the chosen one draws with is still being prepared,
    // as `userData.materialReady` (a preparing renderer sets it) reports: drawing it now would build
    // its shaders mid-frame. Asking moves its preparation ahead; the choice is made again next frame.
    const wanted = this.materials[this.selected];
    if (
      this.selected !== this.shown &&
      this.geometries[this.selected] !== undefined &&
      wanted !== undefined &&
      wanted !== lodFadeOriginal(this.mesh) &&
      ready?.(wanted) === false
    ) {
      this.selected = this.shown;
      this.seen[0] = Number.NaN;
    }
    const level = this.selected;
    this.shown = level;
    // The host marks the batch for shadows from its near geometry, possibly after a first update
    // (a renderer preparing the batch selects its level before the host publishes it): a flag
    // this switch did not set is the host's decision.
    if (this.mesh.castShadow !== this.appliedShadow) this.castsShadow = this.mesh.castShadow;
    const geometry = this.geometries[level];
    const visible = geometry !== undefined && !this.vanished;
    // At a level that draws leaf cards the parts stand in, each choosing its own level when three
    // comes to it after this (a level of detail is updated before its children are visited).
    if (this.parts === undefined) {
      this.mesh.visible = visible;
      if (this.ground?.draw(this, visible && this.apart, now) === true)
        this.ground.choose(
          cameraPosition
            .setFromMatrixPosition(camera.matrixWorld)
            .applyMatrix4(inverseWorld.copy(this.matrixWorld).invert()),
          this.matrixWorld.getMaxScaleOnAxis(),
          ((this.errors[this.geometries.length - 1] ?? 0) * focalLength(perspective.fov, height)) /
            error,
          perspective.zoom,
        );
    } else {
      this.drawAs(this.parts, !visible ? undefined : level < this.partsBelow ? 'parts' : 'whole');
      // Giving way to its parts, the batch stays as it was: every plant in it at their level is
      // what they are there to avoid.
      if (this.asked === 'parts' && this.mesh.visible) return;
    }
    if (geometry !== undefined && (this.mesh.sourceGeometry ?? this.mesh.geometry) !== geometry)
      this.mesh.geometry = geometry;
    // Through the fade the batch may be drawn by (a streamed layer dissolving in or out): its twin
    // of the level's material, and the level's own once the fade ends.
    const material = this.materials[level];
    if (material !== undefined && lodFadeOriginal(this.mesh) !== material)
      setLodFadeMaterial(this.mesh, material);
    this.mesh.castShadow =
      (level < this.distantFrom ||
        // Not the horizon level: its shadow is a texel or two, and it is most of the batches.
        (this.policy.distantShadows === true && level !== this.horizonLevel)) &&
      this.castsShadow;
    this.appliedShadow = this.mesh.castShadow;
    // Nor does it receive them: it stands mostly past the camera-following shadow map, yet each
    // of its fragments still paid for the map's soft lookups across a whole distant tree line. A
    // shadow-free material skips them itself and the host's flag stays, as shaders are built for it.
    if (!this.shadowFreeDistant) this.mesh.receiveShadow = level < this.distantFrom;
  }

  /**
   * Draw the batch whole or as its parts. One gives way to the other only once that has stayed
   * shown for a frame: a renderer still preparing it hides it again after this has shown it, and
   * the plants near a walker or a landing aircraft were gone until it was done, up to a second.
   */
  private drawAs(parts: DetailCells, wanted: 'whole' | 'parts' | undefined): void {
    const { mesh, asked } = this;
    const settled =
      wanted === undefined ||
      asked === undefined ||
      (asked === wanted && (wanted === 'parts' ? parts : mesh).visible);
    if (wanted !== 'whole' && settled) mesh.visible = false;
    if (wanted !== 'parts' && settled) parts.setDrawn(false);
    if (wanted === 'whole') mesh.visible = true;
    if (wanted === 'parts') parts.setDrawn(true);
    this.asked = wanted;
  }

  /**
   * Whether a view camera's choice could differ from the last one. Three's projection and the
   * WebGPU bundle walk both update every LOD each frame, and a still camera chooses the same level
   * frame after frame: with a few thousand batches the repeated matrix inverses were milliseconds
   * of main thread. The level's mesh state is still applied on every update, since the host may
   * set shadow flags or visibility on the batch in between. The camera's world matrix is current
   * here, as THREE.LOD itself assumes.
   *
   * A moving camera cannot change the choice either until it has covered the gap to the nearest
   * handover. The last choice kept that gap as a share of its distance (`slack`); the camera's
   * travel since and any change in the error budgets (a host relaxes them with height) are
   * weighed against it, each as an upper bound on its relative effect. In flight nearly every
   * batch is well short of its next handover, and choosing again for each of them every frame
   * was 2.6 ms of a 33 ms frame at High over Seattle.
   */
  private moved(
    camera: THREE.PerspectiveCamera,
    height: number,
    error: number,
    horizonError: number,
  ): boolean {
    const seen = this.seen,
      view = camera.matrixWorld.elements,
      own = this.matrixWorld.elements;
    let same = seen[3] === camera.fov && seen[4] === camera.zoom && seen[5] === height;
    for (let i = 0; same && i < 16; i++) same = seen[7 + i] === own[i];
    if (same) {
      const dx = (view[12] as number) - (seen[0] as number),
        dy = (view[13] as number) - (seen[1] as number),
        dz = (view[14] as number) - (seen[2] as number);
      const budgets = (seen[6] as number) === error && (seen[23] as number) === horizonError;
      if (dx === 0 && dy === 0 && dz === 0 && budgets) return false;
      const travel = Math.sqrt(dx * dx + dy * dy + dz * dz) * this.stretch;
      // NaN (a choice to make again) fails every comparison and falls through.
      if (this.slack > 0 && travel < this.measured) {
        // A batch of ground cover compares against its cells' reach, which follows the camera's
        // height (`groundReach`): its share of itself, by a `GROUND_RISE`th of the climb at most.
        const climb =
          this.ground !== undefined
            ? Math.abs(
                dx * (own[4] as number) + dy * (own[5] as number) + dz * (own[6] as number),
              ) /
              (Math.hypot(own[4] as number, own[5] as number, own[6] as number) * GROUND_RISE)
            : 0;
        const change =
          travel / (this.measured - travel) +
          climb +
          (budgets
            ? 0
            : relativeChange(error, seen[6] as number) +
              relativeChange(horizonError, seen[23] as number));
        if (change < this.slack) return false;
      }
    }
    seen[0] = view[12] as number;
    seen[1] = view[13] as number;
    seen[2] = view[14] as number;
    seen[3] = camera.fov;
    seen[4] = camera.zoom;
    seen[5] = height;
    seen[6] = error;
    seen.set(own, 7);
    seen[23] = horizonError;
    return true;
  }
}
/**
 * A stand at distance uses its one combined mesh. Leave its finer cells
 * out of ordinary matrix walks while hidden. A forced walk (including
 * floating-origin shifts) still updates everything. Catch up on any
 * intervening local edits before Three projects the first visible cell.
 */
class DetailCells extends THREE.Group {
  private initialized = false;
  override updateMatrixWorld(force?: boolean): void {
    if (
      this.initialized &&
      !this.visible &&
      !force &&
      !this.matrixAutoUpdate &&
      !this.matrixWorldNeedsUpdate
    )
      return;
    super.updateMatrixWorld(force);
    this.initialized = true;
  }
  setDrawn(drawn: boolean): void {
    if (this.visible === drawn) return;
    this.visible = drawn;
    if (drawn) this.updateMatrixWorld(true);
  }
}

/** When a batch of ground cover last made its cells, in any set. */
let groundDividedAt = Number.NEGATIVE_INFINITY;

/**
 * The cells a batch of ground cover is drawn by while the camera is near the ground (WebGL).
 *
 * A batch draws all of its plants from its nearest one's distance, and ground cover has one level
 * and then nothing: a walker at the edge of a batch a few hundred meters wide drew every tuft in
 * it, in every direction, most of them past the distance they stop at and behind the hedges and
 * houses between. In a Seattle suburb those were 2.0 million of a High frame's 10 million
 * triangles, and what stands within reach of the camera a sixth of that. By cells each chooses
 * for itself, and what is out of view is left out too. How far a cell reaches from above, and why
 * a flight draws what it did: see `GROUND_RISE`. On an M5 Max the triangles saved (0.6 to 1.6
 * million of 9 to 11 at High) were worth nothing that could be measured: all of the ground cover
 * together is 4 to 7% of a frame there.
 *
 * The cells hold no plants of their own. A batch is built with its plants in order of their cells
 * (`groundCells`), and each cell draws its run of the batch's buffers. They are made when a camera
 * first comes near enough to the batch and to the ground, one batch at a time, and until then the
 * batch is drawn whole: of the batches a view holds a few in a hundred ever need them.
 *
 * The batch stays on show while its cells are drawn, in no layer a camera sees: what copies its
 * plants for the sun's shadows near the camera (`SMALL_CASTER`) goes on copying them from there,
 * rather than losing them until it next looks for marked meshes.
 */
class GroundCells {
  private holder: DetailCells | undefined;
  private parts: InstanceBatch[] = [];
  private layers = 1;
  constructor(
    /** Each cell's first plant, and the batch's count after the last. */
    private readonly starts: Uint32Array,
    /** How far a plant of the batch reaches from its root, at most (local meters). */
    private readonly plant: number,
  ) {}

  /** Draw `batch` by its cells, or whole; true where it is by its cells. */
  draw(batch: InstancedDetailSwitch, apart: boolean, now: number): boolean {
    if (this.holder === undefined) {
      if (!apart || now - groundDividedAt < GROUND_DIVIDE_MS) return false;
      this.holder = this.divide(batch);
      if (this.holder === undefined) return false;
      groundDividedAt = now;
    }
    const { holder } = this;
    if (holder.visible === apart) return apart;
    const { layers } = batch.mesh;
    if (apart) this.layers = layers.mask;
    layers.mask = apart ? 0 : this.layers;
    holder.setDrawn(apart);
    return apart;
  }

  /**
   * Show the cells within reach of `eye` (the batch's own frame, `scale` world meters to one of
   * its): `reach` is the batch's, in local meters at a zoom of one. A hidden cell comes back at
   * the 15% of hysteresis that levels keep.
   */
  choose(eye: THREE.Vector3, scale: number, reach: number, zoom: number): void {
    for (const part of this.parts) {
      const bounds = part.boundingBox as THREE.Box3;
      // Below a cell's ground as well as above it: a hillside across a valley shows its face as a
      // field does from the air.
      const above = Math.abs(eye.y - (bounds.min.y + bounds.max.y) / 2) * scale;
      part.visible =
        bounds.distanceToPoint(eye) <
        reach * zoom * groundReach(above) * (part.visible ? 1 : GROUND_RETURN);
    }
  }

  /** Whether the cells need no walk for their world matrices: they stand still in the batch. */
  still(child: THREE.Object3D | undefined): boolean {
    if (child !== this.holder || child === undefined || !standsStill(child)) return false;
    for (const part of this.parts) if (!standsStill(part)) return false;
    return child.children.length === this.parts.length;
  }

  /** Make the cells; undefined where it is not yet time. */
  private divide(batch: InstancedDetailSwitch): DetailCells | undefined {
    const { mesh } = batch;
    // Not while the batch fades in with its tile (the cells would stand there at once), nor
    // before it is in a scene: its host has yet to say whether it casts shadows.
    if (lodFadeOriginal(mesh) !== mesh.material) return undefined;
    let top: THREE.Object3D = batch;
    while (top.parent !== null) top = top.parent;
    if (!(top as THREE.Scene).isScene) return undefined;
    const holder = new DetailCells();
    holder.name = `${batch.name}:cells`;
    holder.visible = false;
    const buffer = (run: unknown): THREE.InstancedInterleavedBuffer =>
      (run as THREE.InterleavedBufferAttribute).data as THREE.InstancedInterleavedBuffer;
    const matrices = buffer(mesh.instanceMatrix);
    const colors = mesh.instanceColor && buffer(mesh.instanceColor);
    for (let i = 0; i + 1 < this.starts.length; i++) {
      const from = this.starts[i] as number,
        count = (this.starts[i + 1] as number) - from;
      const part = new InstanceBatch(mesh.sourceGeometry, mesh.material, 0);
      part.shareInstances(matrices, colors, from, count);
      const bounds = new THREE.Box3();
      const own = part.instanceMatrix.array;
      for (let k = 0; k < count; k++)
        bounds.expandByPoint(partCenter.fromArray(own as Float32Array, k * 16 + 12));
      bounds.expandByScalar(this.plant);
      part.boundingBox = bounds;
      part.boundingSphere = bounds.getBoundingSphere(new THREE.Sphere());
      part.name = `${batch.name}:${i}:near`;
      part.castShadow = mesh.castShadow;
      part.receiveShadow = mesh.receiveShadow;
      Object.assign(part.userData, mesh.userData);
      delete part.userData[SMALL_CASTER];
      part.matrixAutoUpdate = false;
      holder.add(part);
      this.parts.push(part);
    }
    holder.matrixAutoUpdate = false;
    batch.add(holder);
    return holder;
  }
}

/** Whether an object's place is settled: nothing about it asks for its matrices to be made again. */
const standsStill = (object: THREE.Object3D): boolean =>
  !object.matrixAutoUpdate && !object.matrixWorldNeedsUpdate && !object.userData.dynamicTransform;

/**
 * Put `indices` (a batch's plants in `data`, a set's placements) in order of the cells they stand
 * in, `size` meters across: where each cell starts, and the count after the last. Undefined, and
 * the order left alone, for a batch no wider than a cell.
 */
function groundCells(data: Float32Array, indices: number[], size: number): Uint32Array | undefined {
  if (!(size > 0)) return undefined;
  const at = (index: number, axis: 0 | 2): number =>
    data[index * PLACEMENT_STRIDE + axis] as number;
  let minX = Number.POSITIVE_INFINITY,
    minZ = Number.POSITIVE_INFINITY,
    maxX = Number.NEGATIVE_INFINITY,
    maxZ = Number.NEGATIVE_INFINITY;
  for (const index of indices) {
    minX = Math.min(minX, at(index, 0));
    maxX = Math.max(maxX, at(index, 0));
    minZ = Math.min(minZ, at(index, 2));
    maxZ = Math.max(maxZ, at(index, 2));
  }
  const columns = cellsAcross(maxX - minX, size),
    rows = cellsAcross(maxZ - minZ, size);
  if (columns * rows < 2) return undefined;
  const cells: number[][] = [];
  for (const index of indices) {
    const column = cellAt(at(index, 0) - minX, maxX - minX, columns);
    const cell = cellAt(at(index, 2) - minZ, maxZ - minZ, rows) * columns + column;
    const held = cells[cell];
    if (held === undefined) cells[cell] = [index];
    else held.push(index);
  }
  const starts: number[] = [];
  let next = 0;
  for (const cell of cells) {
    if (cell === undefined) continue;
    starts.push(next);
    for (const index of cell) indices[next++] = index;
  }
  return Uint32Array.from([...starts, next]);
}

/**
 * A set's batches, left out of the scene's walks while none of them can draw anything for the
 * view camera: each one too small to see (`vanishPixels`), or a model that is near detail only
 * and past its reach (ground cover, most of a garden's species). Such a batch hid its own mesh,
 * but three still visited it and the mesh every frame, to bring their world matrices up to date
 * and to choose the level that hid the mesh again. From 1,400 m over a suburb that was two thirds
 * of a view's 1,970 plant sets, 4,800 of the 11,600 objects in the walk, and 3.3 ms of a 17 ms
 * render.
 *
 * The set stays in the walk and decides before three reaches its batches. It measures to the
 * bounds of the whole set, never farther than to any one batch, against the longest reach among
 * them: hidden only once every batch would have hidden itself, and shown again (at the batches'
 * own 15% hysteresis) before any of them would draw. What is drawn is the same either way.
 */
class InstancedSetSwitch extends THREE.LOD {
  /** The batches, and the place in the set's grid each one is for. */
  readonly cells: InstancedDetailSwitch[] = [];
  readonly keys: string[] = [];
  /** Every batch's bounds, in the set's own frame. */
  private readonly bounds = new THREE.Box3();
  private pruned = false;
  /** What this switch hid (batches, and the set in a group); anything else is its owner's to show. */
  private readonly hidden: THREE.Object3D[] = [];
  /** The group that last settled the set (see `settle`). */
  private host: THREE.Object3D | null = null;
  /** A walk that moved the set (a floating-origin rebase) passed over its hidden batches. */
  private behind = false;
  private perspectiveAt = Number.NEGATIVE_INFINITY;
  /** The longest reach among the batches (see `InstancedDetailSwitch.reach`), and its budgets. */
  private reach = Number.POSITIVE_INFINITY;
  private error = Number.NaN;
  private horizonError = Number.NaN;
  /** The inverse of the world matrix it was last worked out for. */
  private readonly inverse = new THREE.Matrix4();
  private readonly inverseOf = new Float64Array(16).fill(Number.NaN);

  constructor(readonly policy: ScreenSpaceLodPolicy) {
    super();
  }

  /** Add a batch, already placed in the set's frame. */
  addCell(cell: InstancedDetailSwitch, key: string): void {
    this.add(cell);
    this.cells.push(cell);
    this.keys.push(key);
    this.bounds.union(setBox.copy(cell.bounds).translate(cell.position));
    this.error = Number.NaN;
  }

  override update(camera: THREE.Camera): void {
    // Settled already, before three came to it, by the group it is in (`PlacementSetGroup`).
    if (this.host !== null && this.host === this.parent) return;
    this.host = null;
    this.settle(camera);
  }

  /**
   * Decide for `camera` whether the set's batches are in the walk. With `host`, the group that
   * calls this for its sets before three visits them, the set leaves the walk too.
   */
  settle(camera: THREE.Camera, host?: THREE.Object3D): void {
    // A camera beside the view (a reflection probe's faces) draws what the view chose.
    if (keepsViewLevels(camera)) return;
    if (host !== undefined) this.host = host;
    const perspective = camera as THREE.PerspectiveCamera;
    if (!perspective.isPerspectiveCamera) {
      // An orthographic view hides nothing by distance, so its batches choose for themselves. A
      // sun-shadow projection between two frames of the view (WebGPU) is not the view.
      if (this.pruned && performance.now() - this.perspectiveAt >= 250) this.restore();
      return;
    }
    if (this.pruned) this.perspectiveAt = performance.now();
    const error = Math.max(0.1, this.policy.maxPixelError);
    const horizonError = Math.max(0.1, this.policy.horizonPixelError ?? this.policy.maxPixelError);
    if (error !== this.error || horizonError !== this.horizonError) {
      let reach = 0;
      for (const cell of this.cells) reach = Math.max(reach, cell.reach(error, horizonError));
      this.reach = this.cells.length > 0 ? reach : Number.POSITIVE_INFINITY;
      this.error = error;
      this.horizonError = horizonError;
    }
    // Trees and the like draw at every distance.
    if (this.reach === Number.POSITIVE_INFINITY) {
      if (this.pruned) this.restore();
      return;
    }
    const own = this.matrixWorld.elements,
      of = this.inverseOf;
    let same = true;
    for (let i = 0; same && i < 16; i++) same = of[i] === own[i];
    if (!same) {
      this.inverse.copy(this.matrixWorld).invert();
      of.set(own);
    }
    const view = camera.matrixWorld.elements;
    const distance = this.bounds.distanceToPoint(
      cameraPosition
        .set(view[12] as number, view[13] as number, view[14] as number)
        .applyMatrix4(this.inverse),
    );
    // The batches compare the same local distance, each to its own bounds, against their reach
    // times this: their world scale is on both sides of their comparison.
    const limit =
      this.reach *
      focalLength(perspective.fov, Math.max(1, this.policy.viewportHeight)) *
      perspective.zoom;
    // Shown a little before a batch's own hysteresis (15%) would let it draw again.
    if (this.pruned) {
      if (distance < limit * 0.86) this.restore();
    } else if (distance >= limit) this.prune(camera);
  }

  // The common generated shape has exactly one leaf per cell (and, for ground
  // cover near the camera, the cells that stand still in it). Use the
  // existing cell array, with no cache or mutation observers per tree.
  // Divided batches and host edits still get Three's ordinary walk.
  private settled = false;

  private current(): boolean {
    if (
      this.matrixAutoUpdate ||
      this.matrixWorldNeedsUpdate ||
      this.userData.dynamicTransform ||
      this.children.length !== this.cells.length
    )
      return false;
    for (let i = 0; i < this.cells.length; i++) {
      const cell = this.cells[i] as InstancedDetailSwitch;
      if (
        this.children[i] !== cell ||
        cell.matrixAutoUpdate ||
        cell.matrixWorldNeedsUpdate ||
        cell.userData.dynamicTransform ||
        (cell.children.length !== 1 &&
          !(cell.children.length === 2 && cell.ground?.still(cell.children[1]) === true))
      )
        return false;
      const leaf = cell.mesh;
      if (
        cell.children[0] !== leaf ||
        leaf.matrixAutoUpdate ||
        leaf.matrixWorldNeedsUpdate ||
        leaf.userData.dynamicTransform ||
        leaf.children.length !== 0
      )
        return false;
    }
    return true;
  }

  /** While its batches are hidden, the walk that brings world matrices up to date stops here. */
  override updateMatrixWorld(force?: boolean): void {
    if (!this.pruned) {
      if (this.settled && !force && !this.behind && this.current()) return;
      super.updateMatrixWorld(force);
      this.settled = true;
      return;
    }
    if (this.matrixAutoUpdate) this.updateMatrix();
    if (this.matrixWorldNeedsUpdate || force === true) {
      if (this.matrixWorldAutoUpdate) {
        if (this.parent === null) this.matrixWorld.copy(this.matrix);
        else this.matrixWorld.multiplyMatrices(this.parent.matrixWorld, this.matrix);
      }
      this.matrixWorldNeedsUpdate = false;
      this.behind = true;
    }
  }

  private prune(camera: THREE.Camera): void {
    // Each batch chooses once more from here, so that it comes back with the hysteresis it would
    // have had; and the set is hidden only if every one of them hid its mesh.
    for (const cell of this.cells) {
      cell.update(camera);
      if (cell.draws) return;
    }
    for (const cell of this.cells) {
      if (!cell.visible) continue;
      cell.visible = false;
      this.hidden.push(cell);
    }
    // In a group that settles it, the set itself: three then visits nothing of it.
    if (this.host !== null && this.visible) {
      this.visible = false;
      this.hidden.push(this);
    }
    this.pruned = true;
    this.perspectiveAt = performance.now();
  }

  private restore(): void {
    this.pruned = false;
    for (const object of this.hidden) object.visible = true;
    this.hidden.length = 0;
    // The set's own world matrix is current wherever a level of detail is updated, as for
    // THREE.LOD; a walk that moved the set while its batches were hidden did not reach them.
    for (const child of this.children) child.updateMatrixWorld(this.behind);
    this.behind = false;
  }
}

/**
 * A group for placement sets (`createInstancedPlacementLod` with `screenSpace`) and whatever else
 * stands with them. Each frame it settles its sets before three visits any of them, so a set that
 * can draw nothing for the view camera is hidden itself and is not in the scene's walk at all: a
 * set on its own stays in the walk to decide (see `InstancedSetSwitch`), which in the view
 * described there was still 1,250 objects visited a frame to find that out. Sets are found among
 * the group's own children.
 *
 * It also draws sets together from a distance, once its host has asked for that
 * (`mergeDistant`).
 */
export class PlacementSetGroup extends THREE.LOD {
  private merged: MergedPlacements[] = [];
  /** The sets some of whose batches a merged one may draw: hidden once it draws all of them. */
  private merging: InstancedSetSwitch[] = [];
  private perspectiveAt = Number.NEGATIVE_INFINITY;

  /**
   * Draw the group's sets together from a distance: the batches of a cell of whatever species, in
   * one draw, once the camera is far enough for each one's distant level
   * (`ScreenSpaceLodPolicy.mergeDistant`). Call it once, when the sets are in the group and before
   * it is first drawn; it adds one batch a cell to the group. For sets built with one `origin` (and
   * one `cellGrid`), on WebGL with the scatter material; any others stay as they are.
   */
  mergeDistant(name = `${this.name}:distant`): void {
    if (this.merged.length > 0) return;
    const cells = new Map<string, MergeableBatch[]>();
    const sets = new Set<InstancedSetSwitch>();
    for (const child of this.children) {
      if (!(child instanceof InstancedSetSwitch)) continue;
      child.cells.forEach((cell, index) => {
        const batch = cell.mergeable();
        if (batch === undefined) return;
        const key = child.keys[index] as string;
        const held = cells.get(key);
        if (held === undefined) cells.set(key, [batch]);
        else held.push(batch);
        sets.add(child);
      });
    }
    for (const [key, batches] of cells) {
      const merged = MergedPlacements.of(batches, `${name}:${key}`);
      if (merged === undefined) continue;
      this.merged.push(merged);
      this.add(merged.mesh);
    }
    if (this.merged.length > 0) this.merging = [...sets];
  }

  override update(camera: THREE.Camera): void {
    const children = this.children;
    for (let i = 0; i < children.length; i++) {
      const child = children[i];
      if (child instanceof InstancedSetSwitch) child.settle(camera, this);
    }
    if (this.merged.length > 0) this.drawTogether(camera);
  }

  private drawTogether(camera: THREE.Camera): void {
    if (keepsViewLevels(camera)) return;
    const policy = (this.merging[0] as InstancedSetSwitch).policy;
    const perspective = camera as THREE.PerspectiveCamera;
    const now = performance.now();
    if (perspective.isPerspectiveCamera) this.perspectiveAt = now;
    // A sun-shadow projection between two frames of the view is not the view.
    else if (now - this.perspectiveAt < 250) return;
    const apart = policy.mergeDistant === false || policy.distantShadows === true;
    const error = Math.max(0.1, policy.maxPixelError);
    const view = {
      camera,
      // An orthographic view chooses by scale, not distance: each set for itself.
      focal:
        perspective.isPerspectiveCamera && !apart
          ? focalLength(perspective.fov, Math.max(1, policy.viewportHeight)) * perspective.zoom
          : undefined,
      error,
      horizonError: Math.max(0.1, policy.horizonPixelError ?? policy.maxPixelError),
    };
    for (const merged of this.merged) merged.update(view);
    // A set all of whose batches are drawn that way leaves the walk with them.
    for (const set of this.merging) {
      let shown = false;
      for (const cell of set.cells) if (cell.visible) shown = true;
      set.visible = shown;
    }
  }
}
const setBox = new THREE.Box3();
let focalFov = Number.NaN,
  focalHeight = Number.NaN,
  focal = 0;
/** Pixels per unit of tangent for a vertical field of view (degrees) on a view `height` px tall. */
function focalLength(fov: number, height: number): number {
  if (fov !== focalFov || height !== focalHeight) {
    focalFov = fov;
    focalHeight = height;
    focal = height / (2 * Math.tan((fov * Math.PI) / 360));
  }
  return focal;
}

/** How far past a handover (as a factor of its distance) a batch asks for the level across it. */
const APPROACH = 1.25;
/** An upper bound on how far apart two positive values are, as the logarithm of their ratio. */
const relativeChange = (a: number, b: number): number => Math.abs(a - b) / Math.min(a, b);
const cameraPosition = new THREE.Vector3();
const inverseWorld = new THREE.Matrix4();

const partColor = new THREE.Color(1, 1, 1);
const partCenter = new THREE.Vector3();

/** Cells `size` meters across that an extent is divided in: `DETAIL_CELLS_PER_AXIS` at most. */
const cellsAcross = (extent: number, size: number): number =>
  Math.min(DETAIL_CELLS_PER_AXIS, Math.max(1, Math.ceil(extent / size)));
/** Which of `cells` over `extent` a place `along` it is in. */
const cellAt = (along: number, extent: number, cells: number): number =>
  extent > 0 ? Math.min(cells - 1, Math.max(0, Math.floor((along * cells) / extent))) : 0;

/**
 * A batch's instances again as one batch per cell of a grid over its bounds, cells `size` meters
 * across and at most `DETAIL_CELLS_PER_AXIS` to an axis: the same matrices and colors, in the
 * batch's frame. Undefined when the batch holds fewer than `minInstances` or is no wider than a
 * cell. Each part has instance buffers of its own (76 bytes an instance), which a renderer
 * uploads when it first draws the part.
 */
function detailParts(
  batch: InstanceBatch,
  size: number,
  minInstances: number,
): DetailPart[] | undefined {
  const count = batch.count;
  const box = batch.boundingBox;
  if (!(size > 0) || count < Math.max(2, minInstances) || box === null) return undefined;
  const width = box.max.x - box.min.x,
    depth = box.max.z - box.min.z;
  const columns = cellsAcross(width, size),
    rows = cellsAcross(depth, size);
  if (columns * rows < 2) return undefined;
  const matrices = batch.instanceMatrix.array as Float32Array;
  const colors = batch.instanceColor?.array as Float32Array | undefined;
  const cellOf = new Uint16Array(count);
  const sizes = new Uint32Array(columns * rows);
  for (let i = 0; i < count; i++) {
    const column = cellAt((matrices[i * 16 + 12] as number) - box.min.x, width, columns);
    const row = cellAt((matrices[i * 16 + 14] as number) - box.min.z, depth, rows);
    const cell = row * columns + column;
    cellOf[i] = cell;
    sizes[cell] = (sizes[cell] as number) + 1;
  }
  const geometry = batch.sourceGeometry;
  if (geometry.boundingSphere === null) geometry.computeBoundingSphere();
  const model = geometry.boundingSphere as THREE.Sphere;
  const parts: (DetailPart | undefined)[] = [];
  const fill = new Uint32Array(columns * rows);
  // Each part's widest plant, for its bounds.
  const reach = new Float32Array(columns * rows);
  for (let i = 0; i < count; i++) {
    const cell = cellOf[i] as number;
    let held = parts[cell];
    if (held === undefined) {
      const made = new InstanceBatch(
        geometry,
        batch.material as THREE.Material,
        sizes[cell] as number,
      );
      // A batch drawn without colors keeps that build: give it colors before its first draw.
      if (colors !== undefined) made.setColorAt(0, partColor);
      made.boundingBox = new THREE.Box3();
      made.castShadow = batch.castShadow;
      made.receiveShadow = batch.receiveShadow;
      held = { batch: made, source: new Uint32Array(sizes[cell] as number) };
      parts[cell] = held;
    }
    const part = held.batch;
    const at = fill[cell] as number;
    fill[cell] = at + 1;
    held.source[at] = i;
    const from = i * 16;
    (part.instanceMatrix.array as Float32Array).set(matrices.subarray(from, from + 16), at * 16);
    if (colors !== undefined)
      (part.instanceColor?.array as Float32Array).set(colors.subarray(i * 3, i * 3 + 3), at * 3);
    // Bounds from the model's sphere under each instance's matrix: a little wide of the batch's
    // own box, which follows each plant's turn, and never short of it.
    const m = (k: number): number => matrices[from + k] as number;
    partCenter.set(
      m(0) * model.center.x + m(4) * model.center.y + m(8) * model.center.z + m(12),
      m(1) * model.center.x + m(5) * model.center.y + m(9) * model.center.z + m(13),
      m(2) * model.center.x + m(6) * model.center.y + m(10) * model.center.z + m(14),
    );
    (part.boundingBox as THREE.Box3).expandByPoint(partCenter);
    const scale = Math.max(
      Math.hypot(m(0), m(1), m(2)),
      Math.hypot(m(4), m(5), m(6)),
      Math.hypot(m(8), m(9), m(10)),
    );
    reach[cell] = Math.max(reach[cell] as number, model.radius * scale);
  }
  const made: DetailPart[] = [];
  parts.forEach((part, cell) => {
    if (part === undefined) return;
    const bounds = part.batch.boundingBox as THREE.Box3;
    bounds.expandByScalar(reach[cell] as number);
    part.batch.boundingSphere = bounds.getBoundingSphere(new THREE.Sphere());
    made.push(part);
  });
  return made;
}

/**
 * No per-frame instance uploads: LOD switches shared models, with 15% transition hysteresis.
 * `models` are the near, medium and far models and, optionally, a horizon model: see
 * `ScreenSpaceLodPolicy.horizonPixelError`. A near model that is near detail only (ground cover)
 * leaves its batches out of collision (`userData.walkIgnore`); a soft one (`PreparedModel.soft`)
 * marks them `userData.walkSoft`, which vehicle collision skips, and a tree's trunk
 * (`PreparedModel.trunk`) rides on them as `userData.walkTrunk`, which vehicle collision meets in
 * place of the whole tree.
 */
export function createInstancedPlacementLod(
  set: PlacementSet,
  models:
    | readonly [PreparedModel, PreparedModel, PreparedModel]
    | readonly [PreparedModel, PreparedModel, PreparedModel, PreparedModel],
  options: InstancedPlacementLodOptions = {},
  name = `worldgen:${set.setId}`,
): THREE.Object3D {
  const size = options.cellSize ?? 512;
  const distances = options.distances ?? [180, 650];
  if (
    !(size > 0) ||
    !distances.every(Number.isFinite) ||
    distances[0] < 0 ||
    distances[1] <= distances[0]
  ) {
    throw new Error('instance LOD needs a positive cell size and increasing nonnegative distances');
  }
  const cells = new Map<string, number[]>();
  const grid = options.cellGrid;
  const corner = [...(grid?.corner ?? [Number.POSITIVE_INFINITY, Number.POSITIVE_INFINITY])];
  if (grid !== undefined && grid.corner === undefined)
    for (let i = 0; i < set.count; i++) {
      const offset = i * PLACEMENT_STRIDE;
      corner[0] = Math.min(corner[0] as number, set.data[offset] as number);
      corner[1] = Math.min(corner[1] as number, set.data[offset + 2] as number);
    }
  const cellOf = (value: number, axis: 0 | 1): number => {
    if (grid === undefined) return Math.floor(value / size);
    const index = Math.floor((value - (corner[axis] as number)) / size);
    return Math.min(grid.cellsPerAxis - 1, Math.max(0, index));
  };
  for (let i = 0; i < set.count; i++) {
    const offset = i * PLACEMENT_STRIDE;
    const key = `${cellOf(set.data[offset] as number, 0)}/${cellOf(set.data[offset + 2] as number, 1)}`;
    const cell = cells.get(key) ?? [];
    cell.push(i);
    cells.set(key, cell);
  }
  // With a projected-detail policy the set itself leaves its batches out of the scene's walks
  // while none of them can draw (see `InstancedSetSwitch`).
  const switched = options.screenSpace ? new InstancedSetSwitch(options.screenSpace) : undefined;
  const group: THREE.Object3D = switched ?? new THREE.Group();
  group.name = name;
  // A model that is near detail only (ground cover) draws nothing at its later levels.
  const drawn = (model: PreparedModel): boolean =>
    model.geometry.getAttribute('position').count > 0;
  if (!drawn(models[0])) return group;
  // Ground cover on WebGL is drawn by cells near the ground (see `GroundCells`): its plants stand
  // in the batch in order of them.
  const detail = options.detailCells;
  const scatter = models[0].material as THREE.Material & { isNodeMaterial?: boolean };
  const nearTriangles =
    (models[0].geometry.index ?? models[0].geometry.getAttribute('position')).count / 3;
  const groundCover =
    detail !== undefined &&
    options.screenSpace !== undefined &&
    !drawn(models[1]) &&
    scatter.userData.worldgenMergeable === true &&
    scatter.isNodeMaterial !== true;
  for (const [key, indices] of cells) {
    const starts =
      groundCover &&
      indices.length >= (detail.minInstances ?? DETAIL_CELL_MIN_INSTANCES) &&
      indices.length * nearTriangles >= GROUND_TRIANGLES
        ? groundCells(set.data, indices, detail.size)
        : undefined;
    const data = new Float32Array(indices.length * PLACEMENT_STRIDE);
    indices.forEach((index, i) => {
      data.set(
        set.data.subarray(index * PLACEMENT_STRIDE, (index + 1) * PLACEMENT_STRIDE),
        i * PLACEMENT_STRIDE,
      );
    });
    // The cell's plants' sizes at the finer tier, where any of them is widened.
    let finer: Float32Array | undefined;
    if (set.finer !== undefined)
      for (let i = 0; i < indices.length; i++) {
        const share = set.finer[indices[i] as number] as number;
        if (share >= 1) continue;
        finer ??= new Float32Array(indices.length).fill(1);
        finer[i] = share;
      }
    const { finer: _finer, ...whole } = set;
    const subset = { ...whole, count: indices.length, data };
    const first = createInstancedPlacements(
      subset,
      models[0].geometry,
      models[0].material,
      `${name}:${key}:near`,
    );
    const middle = (first.boundingBox as THREE.Box3).getCenter(new THREE.Vector3());
    const center =
      options.origin === undefined ? middle : new THREE.Vector3().fromArray(options.origin);
    // Localize the instances around the LOD origin so floating-origin rebasing is automatic.
    for (let i = 0; i < indices.length; i++) {
      const offset = i * 16;
      first.instanceMatrix.array[offset + 12] =
        (first.instanceMatrix.array[offset + 12] as number) - center.x;
      first.instanceMatrix.array[offset + 13] =
        (first.instanceMatrix.array[offset + 13] as number) - center.y;
      first.instanceMatrix.array[offset + 14] =
        (first.instanceMatrix.array[offset + 14] as number) - center.z;
    }
    // The shift moves the bounds with the instances: no need to walk them all again.
    (first.boundingBox as THREE.Box3).translate(center.clone().negate());
    first.boundingSphere = (first.boundingBox as THREE.Box3).getBoundingSphere(new THREE.Sphere());
    // Ground cover (a near-detail-only model) is walked through and flown over, not collided
    // with: over a forest floor its ferns and shrubs were most of the 170k triangles an aircraft's
    // collision neighborhood rebuilt every 24 m of a takeoff roll.
    if (!drawn(models[1])) first.userData.walkIgnore = true;
    const radius = first.boundingSphere?.radius ?? 0;
    let largestScale = 0;
    for (let i = 0; i < indices.length; i++) {
      const offset = i * PLACEMENT_STRIDE;
      largestScale = Math.max(
        largestScale,
        Math.abs(data[offset + 4] as number),
        Math.abs(data[offset + 5] as number),
        Math.abs(data[offset + 6] as number),
      );
    }
    if (options.screenSpace) {
      // Hash the unrebased position once. The same factor applies to all
      // levels of a cell, including its hysteresis and conservative reach.
      const seed =
        Math.imul(Math.floor(middle.x * 8), 73856093) ^
        Math.imul(Math.floor(middle.z * 8), 19349663);
      const stagger =
        1 +
        Math.min(0.1, Math.max(0, options.stagger ?? 0)) *
          ((Math.imul(seed ^ (seed >>> 16), 0x45d9f3b) | 0) / 2147483648);
      const geometries: (THREE.BufferGeometry | undefined)[] = [models[0].geometry];
      const materials = [levelMaterial(models[0].material, models[0].geometry)];
      const errors = [0];
      // The first level built from the far model or one past it, and the horizon model's level.
      let distantFrom = -1,
        horizonLevel = -1,
        unit = 0;
      // The first level from which none draws leaf cards (see `detailCells`).
      let cardFreeFrom = drawsCards(models[0]) ? 1 : 0;
      // A dense batch's card levels hand over sooner (see `CARD_COVER`).
      let dense: number | undefined;
      for (let level = 1; level < models.length; level++) {
        const model = models[level] as PreparedModel;
        const finer = models[level - 1] as PreparedModel;
        if (model.geometry === finer.geometry) continue;
        unit = handoverError(level, finer, unit);
        if (drawn(model) && drawsCards(model)) cardFreeFrom = geometries.length + 1;
        let reach = drawn(model) ? 1 : NEAR_ONLY_REACH;
        if (level < HORIZON_MODEL && drawsCards(finer)) {
          dense ??= cardReach(
            data,
            indices.length,
            first.boundingBox as THREE.Box3,
            models[0].geometry,
          );
          reach *= dense;
        }
        geometries.push(drawn(model) ? model.geometry : undefined);
        materials.push(levelMaterial(model.material, model.geometry));
        // Never sooner than the level before it: a level's handover is past its finer one's.
        errors.push(
          Math.max(unit * largestScale * reach * stagger, errors[errors.length - 1] as number),
        );
        if (level >= 2 && distantFrom < 0) distantFrom = geometries.length - 1;
        if (level >= HORIZON_MODEL) horizonLevel = geometries.length - 1;
        if (!drawn(model)) break;
      }
      const last = geometries.length - 1;
      if (distantFrom < 0) distantFrom = last;
      let shadowFree = false;
      for (let level = Math.max(1, distantFrom); level <= last; level++) {
        if (geometries[level] === undefined) continue;
        const twin = unshadowedMaterial(materials[level] as THREE.Material, models[0].material);
        if (twin === undefined) continue;
        materials[level] = twin;
        shadowFree = true;
      }
      first.material = materials[0] as THREE.Material;
      // The renderer prepares the materials a level swaps in (the opaque and shadow-free twins)
      // ahead of the frame that first shows them, which would otherwise build them mid-frame.
      const variants = [...new Set(materials.filter((_, level) => geometries[level]))];
      if (variants.length > 1) first.userData.materialVariants = variants;
      const bounds = (first.boundingBox as THREE.Box3).clone();
      const model = models[0].geometry;
      if (model.boundingSphere === null) model.computeBoundingSphere();
      const lod = new InstancedDetailSwitch(
        options.screenSpace,
        bounds,
        first,
        geometries,
        errors,
        materials,
        shadowFree,
        2 * (model.boundingSphere?.radius ?? 0) * largestScale,
        options.vanishPixels ?? 0,
        distantFrom,
        horizonLevel,
      );
      lod.name = `${name}:${key}`;
      lod.position.copy(center);
      if (starts !== undefined && geometries.length === 2) {
        // The cells draw runs of the batch's own buffers, so its colors are laid out to share.
        first.shareInstances(
          (first.instanceMatrix as unknown as THREE.InterleavedBufferAttribute)
            .data as THREE.InstancedInterleavedBuffer,
          first.instanceColor &&
            new THREE.InstancedInterleavedBuffer(first.instanceColor.array, 3, 1),
          0,
          indices.length,
        );
        const sphere = model.boundingSphere as THREE.Sphere;
        lod.ground = new GroundCells(
          starts,
          (sphere.center.length() + sphere.radius) * largestScale,
        );
      }
      const parts =
        detail !== undefined && cardFreeFrom > 0 && cardFreeFrom < geometries.length
          ? detailParts(first, detail.size, detail.minInstances ?? DETAIL_CELL_MIN_INSTANCES)
          : undefined;
      if (parts !== undefined) {
        const holder = new DetailCells();
        holder.name = `${name}:${key}:parts`;
        parts.forEach(({ batch: part }, index) => {
          part.name = `${name}:${key}:${index}:near`;
          part.material = materials[0] as THREE.Material;
          Object.assign(part.userData, first.userData);
          const cell = new InstancedDetailSwitch(
            options.screenSpace as ScreenSpaceLodPolicy,
            (part.boundingBox as THREE.Box3).clone(),
            part,
            geometries,
            errors,
            materials,
            shadowFree,
            2 * (model.boundingSphere?.radius ?? 0) * largestScale,
            options.vanishPixels ?? 0,
            distantFrom,
            horizonLevel,
          );
          cell.name = `${name}:${key}:${index}`;
          holder.add(cell);
        });
        lod.divide(holder, cardFreeFrom);
      }
      if (options.handover !== undefined && finer !== undefined)
        lod.ease = new HandoverEase(options.handover, first, finer, parts);
      if (switched !== undefined) switched.addCell(lod, key);
      else group.add(lod);
      lod.traverse((object) => {
        object.updateMatrix();
        object.matrixAutoUpdate = false;
      });
      continue;
    }
    const lod = options.screenSpace
      ? new ScreenSpaceLod(options.screenSpace, radius)
      : new THREE.LOD();
    lod.name = `${name}:${key}`;
    lod.position.copy(center);
    lod.updateMatrix();
    lod.matrixAutoUpdate = false;
    if (lod instanceof ScreenSpaceLod) lod.addDetail(first, 0);
    else lod.addLevel(first, 0);
    let unit = 0;
    for (let level = 1; level < models.length; level++) {
      const model = models[level] as PreparedModel;
      if (model.geometry === models[level - 1]?.geometry) continue;
      unit = handoverError(level, models[level - 1] as PreparedModel, unit);
      // Fixed distances name two handovers; a horizon model takes over at three times the second.
      const distance = (distances[level - 1] ?? distances[1] * 3) + radius;
      if (!drawn(model)) {
        const nothing = new THREE.Group();
        nothing.name = `${name}:${key}:lod${level}`;
        nothing.visible = false;
        if (lod instanceof ScreenSpaceLod) lod.addDetail(nothing, unit * largestScale);
        else lod.addLevel(nothing, distance, 0.15);
        break;
      }
      const mesh = new InstanceBatch(
        model.geometry,
        levelMaterial(model.material, model.geometry),
        0,
      );
      mesh.count = first.count;
      mesh.instanceMatrix = first.instanceMatrix;
      mesh.instanceColor = first.instanceColor;
      mesh.name = `${name}:${key}:lod${level}`;
      mesh.receiveShadow = true;
      mesh.castShadow = false;
      // The distant level stands kilometers out, past the camera-following shadow map, yet a
      // batch kilometers across still overlaps the shadow frustum; keep it out of the shadow pass.
      if (level >= 2) mesh.userData.shadowCaster = false;
      mesh.computeBoundingBox();
      mesh.computeBoundingSphere();
      if (lod instanceof ScreenSpaceLod) lod.addDetail(mesh, unit * largestScale);
      else lod.addLevel(mesh, distance, 0.15);
      mesh.visible = false;
    }
    group.add(lod);
    lod.traverse((object) => {
      object.updateMatrix();
      object.matrixAutoUpdate = false;
    });
  }
  // Shrubs, hedges and saplings (`PreparedModel.soft`): a walker stops at them, but a car drove
  // into a kerbside bush as into a wall. Collision that asks for it (`ignoreSoft`) skips them.
  // A tree's batches carry its trunk (`PreparedModel.trunk`): a car stopped dead under a branch
  // over the kerb, and collision that asks for it (`ignoreBranches`) meets the trunk alone.
  const { soft, trunk } = models[0];
  if (soft === true || trunk !== undefined)
    group.traverse((object) => {
      if (!(object as THREE.Mesh).isMesh) return;
      if (soft === true) object.userData.walkSoft = true;
      if (trunk !== undefined) object.userData.walkTrunk = trunk;
    });
  return group;
}
