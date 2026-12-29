/**
 * Batch generation: many building requests and an optional scatter request under budgets, with
 * a deterministic priority order, tier degradation, box fallbacks, records, stats, and a content
 * hash. The stepwise generator lets a host yield between chunks and abort.
 */

import { hashBytes } from '@bendyline/molen-kernel/determinism';
import type { GlyphAtlasSet } from '@bendyline/molen-materials/text';
import type { ArchStyleDoc } from './archstyle-types';
import { buildBoardMesh } from './boards';
import { normalizeBudgets } from './budgets';
import { type BoxPlacement, type BuildingResult, generateBuilding } from './building';
import { type BuildingSolids, BuildingSolidsBuilder, boxSolid } from './building-solids';
import { analyzeFootprint, DEFAULT_FOOTPRINT_OPTIONS, type FootprintAnalysis } from './footprint';
import { distancePointToRing, pointInRing, ringBounds, ringCentroid } from './geometry2d';
import { GroundFootprintIndex } from './ground-footprints';
import { MeshBufferBuilder, materialKey } from './mesh-buffers';
import type { PropPlacement } from './props';
import { buildingMetrics, resolveBuildingRecipe, WHITE_REF } from './recipe';
import { type StyleRule, selectStyle } from './rules';
import { type ScatterSampleInput, sampleScatterSteps } from './scatter';
import { hashString } from './seed';
import {
  buildSignMesh,
  type SignMeshBuffers,
  type SignPlacement,
  signMeshTransferables,
} from './sign-mesh';
import type { StandSet } from './stands';
import { packIdentity, type ResolvedStylePack } from './stylepack';
import { turfCoverArea } from './turf';
import {
  type BoardRequest,
  type BuildingRecord,
  type BuildingRequest,
  countKey,
  emptyWorldgenStats,
  FLAT_GROUND,
  type HeightSampler,
  type MeshBuffers,
  type ModelPlacementRequest,
  type NearPlacements,
  PLACEMENT_STRIDE,
  type PlacementSet,
  type ScatterRequest,
  type TurfCover,
  type Vec2,
  type WorldgenBudgets,
  type WorldgenProgress,
  type WorldgenStats,
} from './types';

export interface WorldgenBatchInput {
  buildings: BuildingRequest[];
  /**
   * Buildings the caller has already reduced to stand-ins (see `standInPlacement`): drawn as
   * given with the batch's own, and counted in `buildingsIn` and `buildingsBoxed`. They have no
   * style, analysis or record, and no budget applies to them.
   */
  standIns?: readonly BoxPlacement[];
  /**
   * Hash the output (`WorldgenBatchOutput.hash`, default true). Streaming skips it, leaving the
   * hash empty: SHA-256 over every array was a fifth of a batch's generation, and nothing reads it
   * there. Compare outputs with `hashWorldgenOutput` instead.
   */
  hashOutput?: boolean;
  scatter?: ScatterRequest;
  /** Authored point placements, admitted before procedural scatter. */
  props?: ModelPlacementRequest[];
  /**
   * Free-standing signs, each standing on `ground`: built into `WorldgenBatchOutput.boards`
   * with the glyph atlas (`glyphs`); without one, none are built.
   */
  boards?: BoardRequest[];
  ground?: HeightSampler;
  pack: ResolvedStylePack;
  /** Rules evaluated before the pack defaults (e.g. from a world binding). */
  rules?: StyleRule[];
  fallbackStyle?: string;
  scatterId?: string;
  /** A composed scatter channel with its own identity and optional spatial rule gate. */
  scatterEnvironment?: Pick<
    ScatterSampleInput,
    | 'doc'
    | 'pack'
    | 'acceptsRule'
    | 'modelAt'
    | 'treeline'
    | 'crowns'
    | 'canopyAt'
    | 'canopyHeightAt'
  >;
  budgets?: Partial<WorldgenBudgets>;
  /** Detail tier for the batch (0 = full). */
  tier?: number;
  /** Real ground-floor openings and lazy interior descriptors; needs the pack's `interiors`. */
  interiors?: boolean;
  /**
   * Glyph atlas metrics for storefront names (`StorefrontRequest.sign`): with it, named
   * storefronts build `WorldgenBatchOutput.signs`; without it they show their sign models.
   */
  glyphs?: GlyphAtlasSet;
  /**
   * Where a viewer stands, in the buildings' own frame. Buildings within `radius` of it are
   * queued nearest first, ahead of every other, so the batch's detail budget (and with it real
   * entrances and interiors) goes to what the viewer can walk up to instead of to the largest
   * footprints. Omitted, the queue is by priority and area alone.
   */
  focus?: { x: number; z: number; radius: number };
}

export interface WorldgenBatchOutput {
  buildings?: MeshBuffers;
  placements: PlacementSet[];
  /**
   * The plants `crowns` rules stand on the ground's painted crowns, every one of them, for a host
   * to draw around its camera (`createNearPlacements`); absent when none were placed.
   */
  near?: NearPlacements;
  /**
   * Where the batch's ground grows grass, for a host to stand tufts on around its camera
   * (`createTurf`); absent without `ScatterRequest.turf` and a `maxTurfCells` budget, or where
   * none grows.
   */
  turf?: TurfCover;
  /**
   * The closed woods of `stand` rules, as patches of crowns (`createStands`); absent without a
   * `ScatterFrame.cell` and a `maxStands` budget, or where none stands.
   */
  stands?: StandSet[];
  /** Named storefront signs as one mesh; drawn with the glyph atlas's texture. */
  signs?: SignMeshBuffers;
  /** Free-standing signs as one mesh of their own, drawn the same way. */
  boards?: SignMeshBuffers;
  records: BuildingRecord[];
  /** The buildings' solid parts, for a renderer to leave out what they hide. */
  solids?: BuildingSolids;
  stats: WorldgenStats;
  /** sha256 over every output array; equal hashes mean byte-identical output. Empty when the
   * input set `hashOutput: false`. */
  hash: string;
}

export interface QueuedBuilding {
  request: BuildingRequest;
  analysis: FootprintAnalysis;
  styleId: string;
  order: number;
  /** Distance from the batch's focus to the footprint, when within the focus radius. */
  near?: number;
  /** Another part of the batch stands on this part's roof (see `coveredParts`). */
  roofCovered?: boolean;
}

/** Meters a part must rise past another's roof, or may start above it, to count as on it. */
const COVER_TOLERANCE = 1;
const COVER_FLOAT = 3;
/** How far inside another part's plan a point must lie to overlap it (shared edges do not). */
const COVER_INSIDE = 0.5;

/** A mapped part's top above the ground, meters, when the request says. */
function partTop(request: BuildingRequest): number | undefined {
  if (request.height !== undefined) return request.height;
  return request.levels !== undefined ? (request.minHeight ?? 0) + request.levels * 3 : undefined;
}

function wellInside(point: Vec2, ring: readonly Vec2[]): boolean {
  return pointInRing(point, ring) && distancePointToRing(point, ring) >= COVER_INSIDE;
}

/**
 * Indices of building parts (requests with a `groundOutline`) whose roof another part covers:
 * one that stands on it or rises through it (a tower part through its podium) and whose plan
 * overlaps it. Their roofs get no finished top (tower-tops.ts), which would stand inside or
 * under the other part; the part on top may have one. Parts sharing only an edge do not cover
 * each other.
 */
export function coveredParts(buildings: readonly BuildingRequest[]): Set<number> {
  const covered = new Set<number>();
  const parts = buildings
    .map((request, index) => ({
      request,
      index,
      top: partTop(request),
      bounds: ringBounds(request.outline),
    }))
    .filter(
      ({ request, top }) =>
        top !== undefined && (request.groundOutline !== undefined || (request.minHeight ?? 0) > 0),
    );
  if (parts.length < 2) return covered;
  for (const part of parts) {
    if (part.request.groundOutline === undefined) continue;
    const top = part.top as number;
    const [x0, z0, x1, z1] = part.bounds;
    for (const other of parts) {
      if (other.index === part.index) continue;
      if ((other.top as number) <= top + COVER_TOLERANCE) continue;
      if ((other.request.minHeight ?? 0) > top + COVER_FLOAT) continue;
      const [a0, b0, a1, b1] = other.bounds;
      if (a0 >= x1 - COVER_INSIDE || a1 <= x0 + COVER_INSIDE) continue;
      if (b0 >= z1 - COVER_INSIDE || b1 <= z0 + COVER_INSIDE) continue;
      const overlaps =
        other.request.outline.some((point) => wellInside(point, part.request.outline)) ||
        part.request.outline.some((point) => wellInside(point, other.request.outline)) ||
        wellInside(ringCentroid(other.request.outline), part.request.outline);
      if (overlaps) {
        covered.add(part.index);
        break;
      }
    }
  }
  return covered;
}

/** Named signs per batch when the budgets do not say: more than a dense downtown block holds. */
const MAX_SIGNS = 1000;
/** Free-standing signs a batch builds by default. */
const MAX_BOARDS = 64;

/**
 * Share of `maxBuildingVertices` that a batch with a `focus` keeps from the buildings outside it
 * while every building's walls, roof and simplified facade are reserved, so the focused ones
 * still have room for their detail. Without it a batch of thousands of buildings (one 3 km
 * square of a Spanish town held 11,558) spent the whole budget on everyone's coarsest tier, and
 * the houses beside a walker were as bare as those a kilometre off. Buildings outside the focus
 * that no longer fit their coarsest tier become stand-ins; what the focused buildings leave of
 * the share goes to the rest's detail as before.
 */
const FOCUS_DETAIL_SHARE = 0.5;

/**
 * Buildings in a row whose walls and roof did not fit what is left of the vertex budget, after
 * which the rest of the batch go straight to stand-ins. The queue runs largest first, so once
 * this many have failed the budget is spent, and trying each remaining building first built a
 * mesh only to drop it: on a 2.4 km square of central Bogotá (35,000 footprints, a 200,000-vertex
 * budget) that was 30,000 discarded meshes, most of the batch's five seconds and hundreds of
 * megabytes of garbage in a worker. A building small enough to slip into the last crumbs after
 * such a run now becomes a stand-in too.
 */
const BUDGET_SPENT_AFTER = 48;

/** A building held in reserve at a budget tier until the batch's detail is decided. */
interface Baseline {
  mesh: MeshBufferBuilder;
  result: BuildingResult;
  /** Drawn in its style's textures; otherwise some of its materials are vertex colors. */
  textured?: boolean;
}

/** The parts of a recipe that are each one material group. */
const RECIPE_SLOTS = ['wall', 'roof', 'trim', 'foundation', 'window'] as const;
/** Those a budget tier draws: its trim is the flat door leaf, and it has no separate foundation. */
const BUDGET_SLOTS = ['wall', 'roof', 'window'] as const;
/**
 * Fewest `maxMaterialGroups` for budget tiers to keep their textures: the flat groups, held in
 * reserve, and the walls, roofs and windows of two kinds of building beside them.
 */
const TEXTURED_TIER_GROUPS = 12;
/** A window group's weight beside its wall's: the glazed share of a facade, roughly. */
const WINDOW_SURFACE_SHARE = 0.5;
/** Height of the band of trim counted round a detailed building, meters. */
const TRIM_SURFACE_HEIGHT = 0.5;
/** How much more a surface counts on a building round a viewer on the ground. */
const NEAR_SURFACE_WEIGHT = 8;

/** The mesh groups a building's parts fall into once their materials collapse to vertex colors. */
const FLAT_MATERIAL_KEYS: readonly string[] = (
  ['wall', 'roof', 'trim', 'foundation', 'window', 'door'] as const
).map((slot) => materialKey(slot, WHITE_REF));

/** Every stand-in's box: the whole of a flat one, the walls of a pitched one. */
export const BOX_PLACEMENT_SET_ID: string = 'buildings:box';
/** The roofs of pitched stand-ins: the `builtin:roof.gable` model, one on each one's walls. */
export const GABLE_ROOF_PLACEMENT_SET_ID: string = 'buildings:roof.gable';
/**
 * The walls of flat-roofed stand-ins whose roof has a color of its own (`roofColor` without a
 * `roof`): the `builtin:box.walls` model, open at top and bottom, under a `builtin:roof.flat`
 * cap in the roof's color (`FLAT_ROOF_PLACEMENT_SET_ID`). A box without a roof color stays one
 * `builtin:box`, its top in its walls' color.
 */
export const BOX_WALLS_PLACEMENT_SET_ID: string = 'buildings:box.walls';
/** The roofs of flat stand-ins: one `builtin:roof.flat` cap on each one's walls. */
export const FLAT_ROOF_PLACEMENT_SET_ID: string = 'buildings:roof.flat';

/**
 * Hash every typed array of an output (positions, normals, uvs, colors, indices, placements,
 * and named signs, near placements and turf cover when there are any).
 */
export function hashWorldgenOutput(
  buildings: MeshBuffers | undefined,
  placements: readonly PlacementSet[],
  signs?: SignMeshBuffers,
  near?: NearPlacements,
  turf?: TurfCover,
  boards?: SignMeshBuffers,
  stands?: readonly StandSet[],
): string {
  const parts: Uint8Array[] = [];
  if (buildings !== undefined) {
    for (const array of [
      buildings.positions,
      buildings.normals,
      buildings.uvs,
      buildings.colors,
      buildings.indices,
    ]) {
      parts.push(new Uint8Array(array.buffer, array.byteOffset, array.byteLength));
    }
  }
  for (const set of placements) {
    parts.push(new TextEncoder().encode(`${set.setId}|${set.modelRef}|${set.count}`));
    parts.push(new Uint8Array(set.data.buffer, set.data.byteOffset, set.data.byteLength));
    if (set.finer !== undefined)
      parts.push(new Uint8Array(set.finer.buffer, set.finer.byteOffset, set.finer.byteLength));
  }
  for (const [label, mesh] of [
    ['signs', signs],
    ['boards', boards],
  ] as const)
    if (mesh !== undefined) {
      parts.push(new TextEncoder().encode(`${label}|${mesh.count}|${mesh.plateIndexCount}`));
      for (const array of [
        mesh.positions,
        mesh.normals,
        mesh.uvs,
        mesh.plate,
        mesh.ink,
        mesh.indices,
      ])
        parts.push(new Uint8Array(array.buffer, array.byteOffset, array.byteLength));
    }
  if (near !== undefined) {
    parts.push(
      new TextEncoder().encode(
        `near|${near.count}|${near.cell}|${near.originX}|${near.originZ}|${near.columns}|${near.rows}|${near.models.join(',')}`,
      ),
    );
    for (const array of [near.data, near.model, near.start, ...(near.reach ? [near.reach] : [])])
      parts.push(new Uint8Array(array.buffer, array.byteOffset, array.byteLength));
  }
  if (turf !== undefined) {
    parts.push(
      new TextEncoder().encode(
        `turf|${turf.cell}|${turf.originX}|${turf.originZ}|${turf.columns}|${turf.rows}|${turf.swards
          .map((sward) => `${sward.label}:${sward.height}:${sward.density}`)
          .join(',')}`,
      ),
    );
    for (const array of [turf.rowStart, turf.runSward, turf.runEnd])
      parts.push(new Uint8Array(array.buffer, array.byteOffset, array.byteLength));
  }
  for (const set of stands ?? []) {
    parts.push(
      new TextEncoder().encode(
        `${set.setId}|${set.count}|${set.span}|${set.across}|${set.cell}|${set.standHeight}|${JSON.stringify(set.stand)}`,
      ),
    );
    for (const array of [set.data, set.masks, ...(set.ground ? [set.ground] : [])])
      parts.push(new Uint8Array(array.buffer, array.byteOffset, array.byteLength));
  }
  let total = 0;
  for (const part of parts) total += part.byteLength;
  const bytes = new Uint8Array(total);
  let offset = 0;
  for (const part of parts) {
    bytes.set(part, offset);
    offset += part.byteLength;
  }
  return hashBytes(bytes);
}

/** One placement set per prop model, models in name order, instances in emission order. */
export function placementSetsFromProps(
  props: ReadonlyMap<string, PropPlacement[]>,
): PlacementSet[] {
  const sets: PlacementSet[] = [];
  for (const model of [...props.keys()].sort()) {
    const list = props.get(model) as PropPlacement[];
    if (list.length === 0) continue;
    const data = new Float32Array(list.length * PLACEMENT_STRIDE);
    list.forEach((prop, index) => {
      const offset = index * PLACEMENT_STRIDE;
      data[offset] = prop.x;
      data[offset + 1] = prop.y;
      data[offset + 2] = prop.z;
      data[offset + 3] = prop.yaw;
      data[offset + 4] = prop.scale;
      data[offset + 5] = prop.scale;
      data[offset + 6] = prop.scale;
      data[offset + 7] = prop.color[0];
      data[offset + 8] = prop.color[1];
      data[offset + 9] = prop.color[2];
    });
    sets.push({ setId: `props:${model}`, modelRef: model, count: list.length, data });
  }
  return sets;
}

/**
 * Stand-ins as two sets: every box, and a roof for each pitched one, standing on its walls with
 * the same turn and plan, as high as its `roofHeight` and in its roof's color. A roof is its own
 * instance because its height follows the style's slope and the plan's depth, not the walls'
 * height: one shape scaled to the building cannot hold both.
 */
function placementSetsFromBoxes(boxes: readonly BoxPlacement[]): PlacementSet[] {
  const whole: BoxPlacement[] = [];
  const walls: BoxPlacement[] = [];
  const roofs: BoxPlacement[] = [];
  const caps: BoxPlacement[] = [];
  for (const box of boxes) {
    const top = box.y + box.sy;
    if (box.roof === 'gable' && (box.roofHeight ?? 0) > 0) {
      whole.push(box);
      roofs.push({
        x: box.x,
        y: top,
        z: box.z,
        yaw: box.yaw,
        sx: box.sx,
        sy: box.roofHeight as number,
        sz: box.sz,
        color: box.roofColor ?? box.color,
      });
    } else if (box.roof === undefined && box.roofColor !== undefined) {
      // A flat roof in its own color: from above, roofs are what a district shows.
      walls.push(box);
      caps.push({
        x: box.x,
        y: top,
        z: box.z,
        yaw: box.yaw,
        sx: box.sx,
        sy: 1,
        sz: box.sz,
        color: box.roofColor,
      });
    } else whole.push(box);
  }
  return [
    placementSetFromBoxes(whole, BOX_PLACEMENT_SET_ID, 'builtin:box'),
    placementSetFromBoxes(walls, BOX_WALLS_PLACEMENT_SET_ID, 'builtin:box.walls'),
    placementSetFromBoxes(roofs, GABLE_ROOF_PLACEMENT_SET_ID, 'builtin:roof.gable'),
    placementSetFromBoxes(caps, FLAT_ROOF_PLACEMENT_SET_ID, 'builtin:roof.flat'),
  ].filter((set): set is PlacementSet => set !== undefined);
}

function placementSetFromBoxes(
  boxes: readonly BoxPlacement[],
  setId: string,
  modelRef: string,
): PlacementSet | undefined {
  if (boxes.length === 0) return undefined;
  const data = new Float32Array(boxes.length * PLACEMENT_STRIDE);
  boxes.forEach((box, index) => {
    const offset = index * PLACEMENT_STRIDE;
    data[offset] = box.x;
    data[offset + 1] = box.y;
    data[offset + 2] = box.z;
    data[offset + 3] = box.yaw;
    data[offset + 4] = box.sx;
    data[offset + 5] = box.sy;
    data[offset + 6] = box.sz;
    data[offset + 7] = box.color[0];
    data[offset + 8] = box.color[1];
    data[offset + 9] = box.color[2];
  });
  return { setId, modelRef, count: boxes.length, data };
}

/** Buildings sorted by explicit priority, area descending, then identity hash, with styles chosen. */
export function queueBuildings(input: WorldgenBatchInput, stats: WorldgenStats): QueuedBuilding[] {
  const pack = input.pack;
  const rules = [...(input.rules ?? []), ...pack.root.defaults.rules];
  const fallback = input.fallbackStyle ?? pack.root.defaults.style;
  const queue: QueuedBuilding[] = [];
  const covered = coveredParts(input.buildings);
  input.buildings.forEach((request, index) => {
    const analysis = analyzeFootprint(
      request.outline,
      request.holes ?? [],
      DEFAULT_FOOTPRINT_OPTIONS,
    );
    if (analysis.kind === 'degenerate') {
      stats.buildingsSkipped++;
      return;
    }
    let styleId =
      request.style ??
      selectStyle(rules, buildingMetrics(request, analysis), fallback, request.identity).style;
    if (pack.archstyles[styleId] === undefined) {
      stats.capFailures++;
      styleId =
        pack.archstyles[fallback] !== undefined
          ? fallback
          : (Object.keys(pack.archstyles)[0] ?? fallback);
    }
    const focus = input.focus;
    let near: number | undefined;
    if (focus !== undefined) {
      const at: [number, number] = [focus.x, focus.z];
      const distance = pointInRing(at, request.outline)
        ? 0
        : distancePointToRing(at, request.outline);
      if (distance <= focus.radius) near = distance;
    }
    queue.push({
      request,
      analysis,
      styleId,
      order: index,
      ...(near !== undefined ? { near } : {}),
      ...(covered.has(index) ? { roofCovered: true } : {}),
    });
  });
  queue.sort(
    (a, b) =>
      // Focused buildings first, nearest first; the rest keep their order among themselves.
      (a.near === undefined ? 1 : 0) - (b.near === undefined ? 1 : 0) ||
      (a.near ?? 0) - (b.near ?? 0) ||
      (b.request.priority ?? 0) - (a.request.priority ?? 0) ||
      b.analysis.area - a.analysis.area ||
      hashString(a.request.identity) - hashString(b.request.identity) ||
      a.order - b.order,
  );
  return queue;
}

export function* generateWorldgenBatchSteps(
  input: WorldgenBatchInput,
  step = 64,
): Generator<WorldgenProgress, WorldgenBatchOutput, void> {
  const budgets = normalizeBudgets(input.budgets);
  const baseTier = input.tier ?? 0;
  const ground = input.ground ?? FLAT_GROUND;
  const pack = input.pack;
  const identity = packIdentity(pack);
  if (input.interiors === true && pack.interiors === undefined) {
    throw new Error(
      `interiors need an interior catalog, and style pack "${pack.id}" has none ("interiors" in stylepack.json)`,
    );
  }
  const catalog = input.interiors === true ? pack.interiors : undefined;
  const interiors = catalog !== undefined ? { interiors: catalog } : {};
  // With a glyph atlas, storefronts that carry a name come back as sign placements.
  const named = input.glyphs !== undefined ? { namedSigns: true } : {};
  // What a building sets out on the ground keeps off the other footprints (ground-footprints.ts),
  // filed when the first one asks. A raised part (a skyway, a tower's upper stage) leaves the
  // ground under it open.
  let footprints: GroundFootprintIndex | undefined;
  const groundBlocked =
    (own: BuildingRequest) =>
    (x: number, z: number, clearance: number): boolean => {
      footprints ??= new GroundFootprintIndex(
        input.buildings.filter((request) => !((request.minHeight ?? 0) > 0)),
      );
      return footprints.blocks(x, z, clearance, own);
    };
  const signPlacements: SignPlacement[] = [];
  const stats = emptyWorldgenStats();
  stats.buildingsIn = input.buildings.length + (input.standIns?.length ?? 0);
  const queue = queueBuildings(input, stats);
  const out = new MeshBufferBuilder();
  const boxes: BoxPlacement[] = [];
  const records: BuildingRecord[] = [];
  const solids = new BuildingSolidsBuilder();
  const props = new Map<string, PropPlacement[]>();
  // Reserve inexpensive architecture for the whole admitted batch before allowing large
  // footprints to spend the remaining budget on facade bands, openings and roof furniture:
  // first walls and roof for every building (the style's coarsest tier, a box only when even
  // that does not fit), then a simplified facade for as many as fit, largest first. Interior
  // openings come with full detail: cut into every budget facade they would cost a crowded
  // neighbourhood its windows.
  const baselines: Array<Baseline | undefined> = [];
  const remainingMaterials = new Map<string, number>();
  let reservedVertices = 0;
  const total = queue.length * 3;
  const hold = (keys: readonly string[], sign: 1 | -1): void => {
    for (const key of keys) {
      const count = (remainingMaterials.get(key) ?? 0) + sign;
      if (count <= 0) remainingMaterials.delete(key);
      else remainingMaterials.set(key, count);
    }
  };
  const reserve = (baseline: Baseline, sign: 1 | -1): void => {
    reservedVertices += sign * baseline.mesh.vertexCount();
    hold(baseline.mesh.materialKeys(), sign);
  };
  /**
   * Hold `baseline` as building `index`'s form until the last pass, in typed arrays: every
   * building's is held at once, and as plain arrays a dense batch's outlived the young generation
   * to become old-generation garbage (see MeshBufferBuilder.compact).
   */
  const keep = (index: number, baseline: Baseline): void => {
    baseline.mesh.compact();
    baselines[index] = baseline;
  };
  /** The material groups reserved so far, without those only `remove` holds. */
  const groupsWithout = (remove?: Baseline): Set<string> => {
    const keys = new Set(remainingMaterials.keys());
    if (remove !== undefined)
      for (const key of remove.mesh.materialKeys())
        if ((remainingMaterials.get(key) ?? 0) <= 1) keys.delete(key);
    return keys;
  };
  // Kept from the buildings outside a focus while baselines and simplified facades are reserved.
  const focusReserve = queue.some((item) => item.near !== undefined)
    ? Math.floor(budgets.maxBuildingVertices * FOCUS_DETAIL_SHARE)
    : 0;
  const vertexLimit = (item: QueuedBuilding): number =>
    budgets.maxBuildingVertices - (item.near === undefined ? focusReserve : 0);
  const fitsWith = (
    add: MeshBufferBuilder,
    remove?: Baseline,
    limit = budgets.maxBuildingVertices,
  ): boolean => {
    if (reservedVertices - (remove?.mesh.vertexCount() ?? 0) + add.vertexCount() > limit)
      return false;
    const keys = groupsWithout(remove);
    for (const key of add.materialKeys()) keys.add(key);
    return keys.size <= budgets.maxMaterialGroups;
  };
  // A budget tier keeps its building's textures: they cost no vertex, and walls drawn in their
  // flat palette color beside textured neighbours were a street of painted boxes (brighter than
  // the neighbours too: a tint multiplies its texture's mean). Each textured surface is a mesh
  // group, and the batch has `maxMaterialGroups` of them. Six stay for the flat colors (every
  // palette surface, and whatever does not get a texture), and the rest go to the textured
  // surfaces that cover the most of the batch: each building's walls and windows counted by its
  // wall area and its roof by its plan (with the foundation and trim of the buildings that will
  // be detailed, the first `detailedCount` of the queue), a building round a viewer on the
  // ground counting several times over. A building draws each of its surfaces in its texture
  // where that is one of the chosen groups and in its vertex color where it is not. So what goes
  // flat in a crowded district is its rarest roof covering, and not, as when groups were handed
  // out to whole buildings first come first served, every house after the first few kinds (a
  // quarter of central Honolulu, two fifths of Los Angeles), nor every window once the shells'
  // walls and roofs had taken the groups.
  //
  // A batch with too few groups for that (an economy tier's eight: the flat ones and two more)
  // keeps the older order instead: every budget tier flat, and textures for the detailed
  // buildings alone, first come first served.
  const texturedTiers = budgets.maxMaterialGroups >= TEXTURED_TIER_GROUPS;
  const groupsWith = (keys: Set<string>): boolean => keys.size <= budgets.maxMaterialGroups;
  /** Each queued building's material group for each of `RECIPE_SLOTS` (textured batches). */
  const surfaceKeys: Array<readonly string[] | undefined> = [];
  /** The textured groups this batch draws; undefined for a batch that keeps the older order. */
  let drawn: ReadonlySet<string> | undefined;
  if (texturedTiers) {
    const weights = new Map<string, number>();
    const admitted = Math.min(queue.length, budgets.maxBuildings);
    for (let index = 0; index < admitted; index++) {
      const item = queue[index] as QueuedBuilding;
      const style = pack.archstyles[item.styleId];
      if (style === undefined) continue;
      const recipe = resolveBuildingRecipe(style, identity, item.request, item.analysis, baseTier);
      const keys = RECIPE_SLOTS.map((slot) => materialKey(slot, recipe.parts[slot].ref));
      surfaceKeys[index] = keys;
      const near = item.near !== undefined ? NEAR_SURFACE_WEIGHT : 1;
      const walls = item.analysis.perimeter * recipe.totalHeight;
      const detailed = index < budgets.detailedCount;
      const areas = [
        walls,
        item.analysis.area,
        detailed ? item.analysis.perimeter * TRIM_SURFACE_HEIGHT : 0,
        detailed ? item.analysis.perimeter * recipe.foundationHeight : 0,
        walls * WINDOW_SURFACE_SHARE,
      ];
      RECIPE_SLOTS.forEach((slot, at) => {
        const area = areas[at] as number;
        if (area <= 0 || recipe.parts[slot].ref === WHITE_REF) return;
        const key = keys[at] as string;
        weights.set(key, (weights.get(key) ?? 0) + area * near);
      });
    }
    drawn = new Set(
      [...weights]
        .sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0))
        .slice(0, budgets.maxMaterialGroups - FLAT_MATERIAL_KEYS.length)
        .map(([key]) => key),
    );
  }
  const flatKeys = new Set(FLAT_MATERIAL_KEYS);
  /** Whether a building draws every one of `slots` as its recipe has it: none collapsed. */
  const whollyTextured = (
    index: number,
    slots: readonly (typeof RECIPE_SLOTS)[number][],
  ): boolean => {
    const keys = surfaceKeys[index];
    if (keys === undefined || drawn === undefined) return false;
    return slots.every((slot) => {
      const key = keys[RECIPE_SLOTS.indexOf(slot)] as string;
      return flatKeys.has(key) || drawn?.has(key) === true;
    });
  };
  /**
   * One building at a budget tier, each surface in its texture where the batch draws that group
   * and in its vertex color otherwise (in a batch with too few groups for textured tiers, every
   * surface in its vertex color). The caller checks the result against the vertex budget.
   */
  const simplifiedBuilding = (
    item: QueuedBuilding,
    style: ArchStyleDoc,
    tier: number,
    index: number,
  ): Baseline => {
    const mesh = new MeshBufferBuilder();
    const result = generateBuilding(
      {
        request: item.request,
        ...(item.roofCovered === true ? { roofCovered: true } : {}),
        style,
        pack: identity,
        ...named,
        ground,
        tier,
        analysis: item.analysis,
        simplified: true,
        collapseMaterials: true,
        ...(drawn !== undefined ? { keepMaterials: drawn } : {}),
      },
      mesh,
    );
    return whollyTextured(index, BUDGET_SLOTS)
      ? { mesh, result, textured: true }
      : { mesh, result };
  };
  const simplifiedTiers: number[] = [];
  // Stand-ins carry no mesh: they share one empty builder instead of allocating one each.
  const noMesh = new MeshBufferBuilder();
  const maxStandIns = budgets.maxStandIns ?? 0;
  let standIns = 0;
  let misses = 0;
  const standIn = (item: QueuedBuilding, style: ArchStyleDoc): Baseline => {
    const mesh = new MeshBufferBuilder();
    const result = generateBuilding(
      {
        request: item.request,
        ...(item.roofCovered === true ? { roofCovered: true } : {}),
        style,
        pack: identity,
        ...named,
        ground,
        tier: 99,
        analysis: item.analysis,
      },
      mesh,
    );
    return { mesh: mesh.isEmpty() ? noMesh : mesh, result };
  };
  for (let index = 0; index < queue.length; index++) {
    const item = queue[index] as QueuedBuilding;
    const style = pack.archstyles[item.styleId];
    const pastCount = index >= budgets.maxBuildings;
    if (style === undefined || (pastCount && standIns >= maxStandIns)) {
      stats.buildingsDropped++;
    } else if (pastCount || misses >= BUDGET_SPENT_AFTER) {
      // A stand-in outright: past the count budget, or the vertex budget is spent.
      if (pastCount) standIns++;
      simplifiedTiers[index] = 99;
      const baseline = standIn(item, style);
      reserve(baseline, 1);
      keep(index, baseline);
    } else {
      const structuralTier = Math.max(baseTier, style.lod.tiers.at(-1)?.minTier ?? 0);
      simplifiedTiers[index] = structuralTier;
      let baseline = simplifiedBuilding(item, style, structuralTier, index);
      if (baseline.result.skipped !== undefined) {
        baseline = { mesh: new MeshBufferBuilder(), result: baseline.result };
      } else if (
        baseline.result.box !== undefined ||
        fitsWith(baseline.mesh, undefined, vertexLimit(item))
      ) {
        misses = 0;
      } else {
        misses++;
        baseline = standIn(item, style);
      }
      reserve(baseline, 1);
      keep(index, baseline);
    }
    if ((index + 1) % step === 0) yield { done: index + 1, total };
  }
  for (let index = 0; index < queue.length; index++) {
    const item = queue[index] as QueuedBuilding;
    const baseline = baselines[index];
    const style = pack.archstyles[item.styleId];
    if (
      baseline !== undefined &&
      style !== undefined &&
      (simplifiedTiers[index] as number) > baseTier &&
      baseline.result.box === undefined &&
      baseline.result.skipped === undefined &&
      reservedVertices < vertexLimit(item)
    ) {
      const facade = simplifiedBuilding(item, style, baseTier, index);
      if (
        facade.result.skipped === undefined &&
        facade.result.box === undefined &&
        fitsWith(facade.mesh, baseline, vertexLimit(item))
      ) {
        reserve(baseline, -1);
        reserve(facade, 1);
        keep(index, facade);
      }
    }
    if ((index + 1) % step === 0) yield { done: queue.length + index + 1, total };
  }
  for (let index = 0; index < queue.length; index++) {
    const item = queue[index] as QueuedBuilding;
    const baseline = baselines[index];
    const style = pack.archstyles[item.styleId];
    if (baseline === undefined || style === undefined) continue;
    reserve(baseline, -1);
    let { mesh, result } = baseline;
    let collapsed =
      baseline.textured !== true && result.box === undefined && result.skipped === undefined;
    const availableVertices = budgets.maxBuildingVertices - out.vertexCount() - reservedVertices;
    // Avoid repeatedly generating and discarding elaborate facades once only crumbs remain.
    const detailHeadroom = availableVertices - mesh.vertexCount();
    if (
      index < budgets.detailedCount &&
      detailHeadroom >= 64 &&
      result.box === undefined &&
      result.skipped === undefined
    ) {
      const reservedKeys = [...out.materialKeys(), ...remainingMaterials.keys()];
      // Tier 1 still has windows in the default styles. Do not spend spare vertices on a
      // tier that removes the facade when the simplified version already preserves it.
      const lastDetailTier = baseTier === 0 ? 1 : baseTier;
      for (let tier = baseTier; tier <= lastDetailTier; tier++) {
        let candidate = new MeshBufferBuilder();
        // Its detailed form draws the batch's chosen groups like any other of its buildings.
        let detail = generateBuilding(
          {
            request: item.request,
            ...(item.roofCovered === true ? { roofCovered: true } : {}),
            style,
            pack: identity,
            ...named,
            ground,
            tier,
            analysis: item.analysis,
            ...(drawn !== undefined ? { collapseMaterials: true, keepMaterials: drawn } : {}),
            ...interiors,
            groundBlocked: groundBlocked(item.request),
          },
          candidate,
        );
        if (detail.skipped !== undefined || detail.box !== undefined) continue;
        if (candidate.vertexCount() > availableVertices) continue;
        let collapse = drawn !== undefined && !whollyTextured(index, RECIPE_SLOTS);
        // The older order: textured while its groups fit, first come first served.
        if (
          drawn === undefined &&
          !groupsWith(new Set([...reservedKeys, ...candidate.materialKeys()]))
        ) {
          candidate = new MeshBufferBuilder();
          detail = generateBuilding(
            {
              request: item.request,
              ...(item.roofCovered === true ? { roofCovered: true } : {}),
              style,
              pack: identity,
              ...named,
              ground,
              tier,
              analysis: item.analysis,
              collapseMaterials: true,
              ...interiors,
              groundBlocked: groundBlocked(item.request),
            },
            candidate,
          );
          collapse = true;
        }
        if (
          detail.skipped !== undefined ||
          detail.box !== undefined ||
          candidate.vertexCount() > availableVertices ||
          new Set([...reservedKeys, ...candidate.materialKeys()]).size > budgets.maxMaterialGroups
        )
          continue;
        mesh = candidate;
        result = detail;
        collapsed = collapse;
        break;
      }
    }
    // Textures do not need additional vertices. Even after geometric detail runs out, a
    // simplified building can still use the shared material library if its groups fit (in the
    // older order; a textured batch's budget tiers have their textures already).
    if (
      drawn === undefined &&
      collapsed &&
      mesh === baseline.mesh &&
      index < budgets.detailedCount &&
      !result.box &&
      !result.skipped
    ) {
      const textured = new MeshBufferBuilder();
      const texturedResult = generateBuilding(
        {
          request: item.request,
          ...(item.roofCovered === true ? { roofCovered: true } : {}),
          style,
          pack: identity,
          ...named,
          ground,
          tier: baseTier,
          analysis: item.analysis,
          simplified: true,
          collapseMaterials: false,
        },
        textured,
      );
      if (
        textured.vertexCount() <= availableVertices &&
        groupsWith(
          new Set([
            ...out.materialKeys(),
            ...remainingMaterials.keys(),
            ...textured.materialKeys(),
          ]),
        )
      ) {
        mesh = textured;
        result = texturedResult;
        collapsed = false;
      }
    }
    out.append(mesh);
    if (result.skipped === undefined) {
      const record = result.record === undefined ? -1 : records.length;
      for (const solid of result.solids ?? []) solids.add(solid, record);
      if (result.box !== undefined) solids.add(boxSolid(result.box), -1);
    }
    // Release baseline geometry as each building is consumed; only the final merged mesh survives.
    baselines[index] = undefined;
    if (collapsed) stats.materialsCollapsed++;
    if (result.skipped !== undefined) {
      stats.buildingsSkipped++;
      continue;
    }
    if (result.record !== undefined) {
      records.push(result.record);
      countKey(stats.styles, result.record.styleId);
      countKey(stats.footprintKinds, result.record.footprintKind);
      countKey(stats.roofs, result.record.roof);
    }
    if (result.box !== undefined) {
      boxes.push(result.box);
      stats.buildingsBoxed++;
    } else {
      stats.buildingsRendered++;
    }
    for (const prop of result.props ?? []) {
      let list = props.get(prop.model);
      if (list === undefined) {
        list = [];
        props.set(prop.model, list);
      }
      list.push(prop);
    }
    if (result.signs !== undefined) signPlacements.push(...result.signs);
    if ((index + 1) % step === 0) yield { done: 2 * queue.length + index + 1, total };
  }
  // Named signs in building priority order; a name the atlas cannot set shows its model instead.
  // They come first out of the instance budget, as sign models do, so naming them never admits
  // more of anything else.
  let signs: SignMeshBuffers | undefined;
  if (input.glyphs !== undefined && signPlacements.length > 0) {
    const built = buildSignMesh(
      signPlacements,
      input.glyphs,
      Math.min(budgets.maxSigns ?? MAX_SIGNS, Math.floor(budgets.maxInstances)),
    );
    signs = built.mesh;
    for (const prop of built.fallbacks) {
      const list = props.get(prop.model) ?? [];
      list.push(prop);
      props.set(prop.model, list);
    }
  }
  if (input.standIns !== undefined) {
    for (const box of input.standIns) {
      boxes.push(box);
      solids.add(boxSolid(box), -1);
    }
    stats.buildingsBoxed += input.standIns.length;
  }
  // Free-standing signs come out of the instance budget after the storefronts' names.
  const boards =
    input.glyphs !== undefined && input.boards !== undefined && input.boards.length > 0
      ? buildBoardMesh(
          input.boards,
          input.glyphs,
          ground,
          Math.min(
            budgets.maxBoards ?? MAX_BOARDS,
            Math.floor(budgets.maxInstances) - (signs?.count ?? 0),
          ),
        )
      : undefined;
  const buildings = out.isEmpty() ? undefined : out.finalize();
  const placements: PlacementSet[] = [];
  placements.push(...placementSetsFromBoxes(boxes));
  let usedInstances = (signs?.count ?? 0) + (boards?.count ?? 0);
  const buildingProps = placementSetsFromProps(props);
  const admit = (set: PlacementSet): void => {
    const count = Math.min(set.count, Math.floor(budgets.maxInstances - usedInstances));
    if (count <= 0) return;
    placements.push(
      count === set.count
        ? set
        : { ...set, count, data: set.data.slice(0, count * PLACEMENT_STRIDE) },
    );
    usedInstances += count;
  };
  // Identity signs have priority over roof decoration when the instance budget is tight.
  const signModels = new Set(
    input.buildings.flatMap((b) => (b.storefronts ?? []).map((s) => s.signModel)),
  );
  for (const set of buildingProps) if (signModels.has(set.modelRef)) admit(set);
  // Point placements are deterministic, ground-fitted, deduplicated and share the instance budget.
  const fixed = new Map<string, number[]>();
  const seen = new Set<string>();
  for (const prop of [...(input.props ?? [])].sort((a, b) =>
    a.identity < b.identity ? -1 : a.identity > b.identity ? 1 : 0,
  )) {
    if (usedInstances >= Math.floor(budgets.maxInstances) || seen.has(prop.identity)) continue;
    seen.add(prop.identity);
    const list = fixed.get(prop.model) ?? [];
    list.push(
      prop.at[0],
      ground.sampleHeight(...prop.at) + (prop.lift ?? 0),
      prop.at[1],
      prop.yaw ?? 0,
      ...(prop.scale ?? [1, 1, 1]),
      ...(prop.color ?? [1, 1, 1]),
    );
    fixed.set(prop.model, list);
    usedInstances++;
  }
  for (const [modelRef, values] of [...fixed.entries()].sort((a, b) => (a[0] < b[0] ? -1 : 1)))
    placements.push({
      setId: `mapped:${modelRef}`,
      modelRef,
      count: values.length / PLACEMENT_STRIDE,
      data: new Float32Array(values),
    });
  for (const set of buildingProps) if (!signModels.has(set.modelRef)) admit(set);
  const scatterId = input.scatterId ?? pack.root.defaults.scatter;
  const scatterDoc =
    input.scatterEnvironment?.doc ??
    (scatterId !== undefined ? pack.scatters[scatterId] : undefined);
  let near: NearPlacements | undefined;
  let turf: TurfCover | undefined;
  let stands: StandSet[] | undefined;
  if (input.scatter !== undefined && scatterDoc !== undefined) {
    const scattered = yield* sampleScatterSteps({
      request: input.scatter,
      doc: scatterDoc,
      pack: input.scatterEnvironment?.pack ?? identity,
      ...(input.scatterEnvironment?.acceptsRule !== undefined
        ? { acceptsRule: input.scatterEnvironment.acceptsRule }
        : {}),
      ...(input.scatterEnvironment?.modelAt !== undefined
        ? { modelAt: input.scatterEnvironment.modelAt }
        : {}),
      ...(input.scatterEnvironment?.treeline !== undefined
        ? { treeline: input.scatterEnvironment.treeline }
        : {}),
      ...(input.scatterEnvironment?.crowns !== undefined
        ? { crowns: input.scatterEnvironment.crowns }
        : {}),
      ...(input.scatterEnvironment?.canopyAt !== undefined
        ? { canopyAt: input.scatterEnvironment.canopyAt }
        : {}),
      ...(input.scatterEnvironment?.canopyHeightAt !== undefined
        ? { canopyHeightAt: input.scatterEnvironment.canopyHeightAt }
        : {}),
      ground,
      budget: {
        maxInstancesPerRule: budgets.maxInstancesPerRule,
        ...(budgets.finerInstancesPerRule !== undefined
          ? { finerInstancesPerRule: budgets.finerInstancesPerRule }
          : {}),
        maxInstances: Math.max(0, budgets.maxInstances - usedInstances),
        maxPropModels: budgets.maxPropModels,
        maxGroundCoverInstances: budgets.maxGroundCoverInstances,
        maxGroundCoverModels: budgets.maxGroundCoverModels,
        maxUnderstoryInstances: budgets.maxUnderstoryInstances ?? 0,
        maxUnderstoryModels: budgets.maxUnderstoryModels ?? 0,
        maxAgricultureInstances: budgets.maxAgricultureInstances ?? 0,
        maxAgricultureModels: budgets.maxAgricultureModels ?? 0,
        maxGardenInstances: budgets.maxGardenInstances ?? 0,
        maxGardenModels: budgets.maxGardenModels ?? 0,
        ...(budgets.maxNearInstances !== undefined
          ? { maxNearInstances: budgets.maxNearInstances }
          : {}),
        ...(budgets.maxTurfCells !== undefined ? { maxTurfCells: budgets.maxTurfCells } : {}),
        ...(budgets.maxStands !== undefined ? { maxStands: budgets.maxStands } : {}),
      },
      tier: baseTier,
    });
    // A point placement of a model the scatter also plants here (a mapped tree, a street tree of a
    // species the yards grow) joins the scatter's set: each set is an instanced batch of its own,
    // and within reach of its leaf cards a plant's batch divides into up to 64 draws.
    for (const set of scattered.placements) {
      const at = placements.findIndex((entry) => entry.setId === `mapped:${set.modelRef}`);
      const mapped = placements[at];
      if (mapped === undefined) {
        placements.push(set);
        continue;
      }
      const data = new Float32Array(set.data.length + mapped.data.length);
      data.set(set.data);
      data.set(mapped.data, set.data.length);
      placements.splice(at, 1);
      // A mapped plant is never widened: it keeps its size at every tier.
      let finer: Float32Array | undefined;
      if (set.finer !== undefined) {
        finer = new Float32Array(set.count + mapped.count).fill(1);
        finer.set(set.finer);
      }
      placements.push({
        ...set,
        count: set.count + mapped.count,
        data,
        ...(finer !== undefined ? { finer } : {}),
      });
    }
    near = scattered.near;
    turf = scattered.turf;
    stands = scattered.stands;
  }
  if (buildings !== undefined) {
    stats.vertices = buildings.vertexCount;
    stats.triangles = buildings.triangleCount;
    stats.meshBytes = buildings.bytes;
  }
  for (const set of placements) {
    stats.instanceBytes += set.data.byteLength + (set.finer?.byteLength ?? 0);
    stats.placementsByModel[set.modelRef] =
      (stats.placementsByModel[set.modelRef] ?? 0) + set.count;
  }
  if (near !== undefined) {
    stats.instanceBytes +=
      near.data.byteLength +
      near.model.byteLength +
      near.start.byteLength +
      (near.reach?.byteLength ?? 0);
    stats.nearPlacements = near.count;
  }
  if (turf !== undefined) {
    stats.instanceBytes +=
      turf.rowStart.byteLength + turf.runSward.byteLength + turf.runEnd.byteLength;
    stats.turfArea = turfCoverArea(turf);
  }
  for (const set of stands ?? [])
    stats.instanceBytes +=
      set.data.byteLength + set.masks.byteLength + (set.ground?.byteLength ?? 0);
  const packedSolids = solids.finalize();
  return {
    ...(buildings !== undefined ? { buildings } : {}),
    ...(packedSolids !== undefined ? { solids: packedSolids } : {}),
    placements,
    ...(near !== undefined ? { near } : {}),
    ...(turf !== undefined ? { turf } : {}),
    ...(stands !== undefined ? { stands } : {}),
    ...(signs !== undefined ? { signs } : {}),
    ...(boards !== undefined ? { boards } : {}),
    records,
    stats,
    hash:
      input.hashOutput === false
        ? ''
        : hashWorldgenOutput(buildings, placements, signs, near, turf, boards, stands),
  };
}

/** Run the stepwise generator to completion. */
export function generateWorldgenBatch(input: WorldgenBatchInput): WorldgenBatchOutput {
  const generator = generateWorldgenBatchSteps(input, Number.MAX_SAFE_INTEGER);
  for (;;) {
    const next = generator.next();
    if (next.done === true) return next.value;
  }
}

/** ArrayBuffers to transfer when posting an output across a worker boundary. */
export function worldgenTransferables(output: WorldgenBatchOutput): ArrayBuffer[] {
  const buffers: ArrayBuffer[] = [];
  if (output.buildings !== undefined) {
    for (const array of [
      output.buildings.positions,
      output.buildings.normals,
      output.buildings.uvs,
      output.buildings.colors,
      ...(output.buildings.rows !== undefined ? [output.buildings.rows] : []),
      ...(output.buildings.nightSeeds !== undefined ? [output.buildings.nightSeeds] : []),
      output.buildings.indices,
    ]) {
      if (array.buffer instanceof ArrayBuffer) buffers.push(array.buffer);
    }
  }
  if (output.solids !== undefined)
    for (const array of [output.solids.data, output.solids.starts, output.solids.records])
      if (array.buffer instanceof ArrayBuffer) buffers.push(array.buffer);
  for (const set of output.placements) {
    if (set.data.buffer instanceof ArrayBuffer) buffers.push(set.data.buffer);
    if (set.finer?.buffer instanceof ArrayBuffer) buffers.push(set.finer.buffer);
  }
  if (output.near !== undefined)
    for (const array of [
      output.near.data,
      output.near.model,
      output.near.start,
      ...(output.near.reach ? [output.near.reach] : []),
    ])
      if (array.buffer instanceof ArrayBuffer) buffers.push(array.buffer);
  if (output.turf !== undefined)
    for (const array of [output.turf.rowStart, output.turf.runSward, output.turf.runEnd])
      if (array.buffer instanceof ArrayBuffer) buffers.push(array.buffer);
  for (const set of output.stands ?? [])
    for (const array of [set.data, set.masks, ...(set.ground ? [set.ground] : [])])
      if (array.buffer instanceof ArrayBuffer) buffers.push(array.buffer);
  buffers.push(...signMeshTransferables(output.signs), ...signMeshTransferables(output.boards));
  return buffers;
}
