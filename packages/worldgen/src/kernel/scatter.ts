/**
 * World-anchored prop placement. Candidates live on a jittered grid in the request frame, so a
 * cell yields the same candidate for every caller that covers it (adjacent batches never
 * duplicate or miss a prop, coarser detail tiers show nested subsets). Rules pick species,
 * scale, heading, and tint from independent streams of the cell hash. The stepwise form yields
 * between chunks of cells so a host can stay responsive and abort.
 *
 * `crowns` rules stand apart: they put a plant on every shrub crown the ground paints, and those
 * plants come back as `ScatterSample.near`, outside every pool and cap but `maxNearInstances`, for
 * a host to draw around its camera only (the ground's paint carries them farther out). Capped
 * with the rest, they once kept a few thousand of a batch's tens of thousands of crowns, and every
 * other crown faded from a dark disc to bare ground as it was reached.
 *
 * `stand` rules do too: a closed wood comes back as patches of crowns (`ScatterSample.stands`), the
 * same crowns at every tier; `./stands.ts` says how.
 */

import { dmath } from '@bendyline/molen-kernel/determinism';
import { classMatches } from './classes';
import { type Bounds2, intersectBounds, pointInPolygon, ringBounds } from './geometry2d';
import { fbm2 } from './noise';
import { RasterGrid, rasterizePolygon, rasterizePolyline } from './raster';
import {
  SCATTER_HEIGHT_FIT,
  type ScatterAltitude,
  type ScatterDoc,
  type ScatterPopulation,
  type ScatterRule,
  type ScatterStand,
  SPACING_PER_CELL,
} from './scatter-types';
import {
  fmix32,
  hashCoord,
  type PackIdentity,
  pickWeighted,
  propSalt,
  sampleRange,
  unit01,
} from './seed';
import {
  STAND_REGIONS,
  STAND_STRIDE,
  STAND_TYPES,
  type StandCrown,
  type StandSet,
  standAcross,
  standBit,
  standCrownHash,
  standCrowns,
  standGround,
  standPatchAt,
  standTurned,
} from './stands';
import { sampleTurfCover } from './turf';
import {
  type HeightSampler,
  type NearPlacements,
  PLACEMENT_STRIDE,
  type PlacementSet,
  type ScatterExclusion,
  type ScatterPolygon,
  type ScatterRequest,
  type TurfCover,
  type WorldgenProgress,
} from './types';

/**
 * The shrub crowns a host's ground material paints, for `crowns` rules: one candidate crown per
 * pattern cell, in request-local meters.
 */
export interface ScatterGroundCrowns {
  /** Pattern cells whose crowns may fall in this request-local rectangle: [i0, j0, i1, j1]. */
  cells(bounds: Bounds2): [i0: number, j0: number, i1: number, j1: number];
  /**
   * Cell (i, j)'s crown: center, radius, the least brush (0..1) at which it is painted, and
   * optionally where in a host's thinning band its plant stops standing (0..1, carried to
   * `NearPlacements.reach`), when the ground hands the crown back to its paint there.
   */
  crown(
    i: number,
    j: number,
  ): { x: number; z: number; radius: number; brush: number; reach?: number };
  /**
   * Share of an appearance class's brush the ground keeps at (x, z), where built-up ground paves
   * over it; omitted means all of it.
   */
  open?(x: number, z: number, appearance: string): number;
}

export interface ScatterBudget {
  /** Instances one rule may emit. */
  maxInstancesPerRule: number;
  /**
   * Instances one rule may emit in each of the four batches the next finer tier covers this one's
   * ground with: how far those will be thinned and widened, for `PlacementSet.finer`.
   */
  finerInstancesPerRule?: number;
  /** Instances the whole batch may emit, thinned uniformly across rules; 0 disables scatter. */
  maxInstances: number;
  maxPropModels: number;
  /** Instances and model varieties for `groundcover` rules, separate from the canopy's. */
  maxGroundCoverInstances?: number;
  maxGroundCoverModels?: number;
  maxUnderstoryInstances?: number;
  maxUnderstoryModels?: number;
  maxAgricultureInstances?: number;
  maxAgricultureModels?: number;
  /** Instances and model varieties for `garden` rules: planted yards, parks and verges. */
  maxGardenInstances?: number;
  maxGardenModels?: number;
  /**
   * Plants `crowns` rules may stand for the near layer (`ScatterSample.near`), across all of them
   * (default: every one). Past it the lowest acceptance draws stay.
   */
  maxNearInstances?: number;
  /** Cells the request's turf cover may hold (`ScatterSample.turf`); omitted or zero, none. */
  maxTurfCells?: number;
  /** Patches of closed wood one `stand` rule may place; omitted or zero, it plants single trees. */
  maxStands?: number;
}

export interface ScatterSampleInput {
  request: ScatterRequest;
  doc: ScatterDoc;
  pack: PackIdentity;
  ground: HeightSampler;
  budget: ScatterBudget;
  /** Detail tier (0 = full); selects `keepByTier`. */
  tier: number;
  /** Optional spatial rule gate in request-local meters (e.g. ecological boundaries). */
  acceptsRule?: (rule: ScatterRule, x: number, z: number) => boolean;
  /** Appearance variant only (e.g. season); candidate seeds and positions remain unchanged. */
  modelAt?: (model: string, x: number, z: number) => string;
  /**
   * Tree line in request-local meters: the world height above which trees and brush (the canopy
   * and understory layers) do not grow. Stands thin out over the `TREELINE_FADE` meters below
   * it. Ground cover and crops are unaffected; undefined anywhere means no limit there.
   */
  treeline?: (x: number, z: number) => number | undefined;
  /** The ground's painted shrub crowns; `crowns` rules place nothing without them. */
  crowns?: ScatterGroundCrowns;
  /**
   * Observed share of the ground under trees (0..1) at a request-local point, which `canopy` rules
   * plant to; undefined where nothing was observed.
   */
  canopyAt?: (x: number, z: number) => number | undefined;
  /**
   * Observed height in meters of the taller trees round a request-local point, which rules with a
   * `standHeight` scale their plants to; undefined where none was measured.
   */
  canopyHeightAt?: (x: number, z: number) => number | undefined;
}

/** What a rule's plants scale by where trees `observed` meters tall stand (`standHeight`). */
export function scatterHeightFit(
  standHeight: number | undefined,
  observed: number | undefined,
): number {
  if (standHeight === undefined || observed === undefined) return 1;
  const [least, most] = SCATTER_HEIGHT_FIT;
  return Math.min(most, Math.max(least, observed / standHeight));
}

/**
 * The share of a `canopy` rule's density that covers `observed` of the ground: scattered crowns
 * overlap, so a stand of n crowns of area a covers 1 - exp(-na), and n follows from the cover.
 */
export function scatterCanopyShare(
  canopy: { full: number; unknown: number },
  observed: number | undefined,
): number {
  if (observed === undefined) return canopy.unknown;
  if (observed <= 0) return 0;
  if (observed >= canopy.full) return 1;
  return dmath.log(1 - observed) / dmath.log(1 - canopy.full);
}

/** Mean radius of the painted crowns a population without a `width` is scaled around, meters. */
const CROWN_MEAN_RADIUS = 1.8;

/**
 * Meters below a tree line over which stands thin from full density to none: closed forest
 * opens into parkland and scattered trees before it stops.
 */
export const TREELINE_FADE = 350;

interface Candidate {
  x: number;
  y: number;
  z: number;
  yaw: number;
  scale: number;
  widthScale: number;
  r: number;
  g: number;
  b: number;
  /** Acceptance draw; used for uniform thinning under caps. */
  u: number;
  cx: number;
  cz: number;
  /** Width at the next finer tier as a share of this one's, where less than 1 (`PlacementSet.finer`). */
  finer?: number;
}

const weightsOf = new WeakMap<object, number[]>();

/** A population's variant weights, read once per variant list. */
function variantWeights(variants: readonly { weight: number }[]): number[] {
  let weights = weightsOf.get(variants);
  if (weights === undefined) {
    weights = variants.map((variant) => variant.weight);
    weightsOf.set(variants, weights);
  }
  return weights;
}

interface RuleCandidate {
  candidate: Candidate;
  model: string;
  base: string;
  /** The draw a plant here had to be under: how dense the stand was before any cap. */
  limit?: number;
}

/** A plant on a painted crown: its rule, and where its crown hands back to the paint. */
interface NearCandidate extends RuleCandidate {
  rule: number;
  reach?: number;
}

/** The order a rule over its cap keeps candidates by: lowest draw, then cell (unique per rule). */
function drawOrder(u: number, cz: number, cx: number, q: Candidate): number {
  return u - q.u || cz - q.cz || cx - q.cx;
}

/**
 * The `cap` candidates of one rule with the lowest draws: in arrival order while no more than
 * `cap` arrive, else in draw order. That is what keeping every candidate, then sorting and
 * truncating, gives, without holding them all: a dense rule over a large request once held millions
 * of candidates to keep a few thousand. Past the cap the kept ones are a max-heap (`heap`, indices
 * into `items`), so a candidate is compared with the worst one kept.
 */
class LowestDraws<T extends RuleCandidate = RuleCandidate> {
  private readonly items: T[] = [];
  private heap: number[] | undefined;
  constructor(private readonly cap: number) {}

  /** True when a candidate with this draw and cell would not be kept (only once past the cap). */
  rejects(u: number, cz: number, cx: number): boolean {
    const heap = this.heap;
    if (heap === undefined) return false;
    const worst = this.items[heap[0] as number];
    return worst === undefined || drawOrder(u, cz, cx, worst.candidate) > 0;
  }

  add(entry: T): void {
    if (this.heap === undefined) {
      if (this.items.length < this.cap) {
        this.items.push(entry);
        return;
      }
      this.heap = this.items.map((_, index) => index);
      for (let i = (this.heap.length >> 1) - 1; i >= 0; i--) this.siftDown(i);
    }
    const top = this.heap[0];
    if (top === undefined) return;
    const { u, cz, cx } = entry.candidate;
    if (drawOrder(u, cz, cx, (this.items[top] as RuleCandidate).candidate) >= 0) return;
    this.items[top] = entry;
    this.siftDown(0);
  }

  /** The highest draw still kept once the cap turned some away, else undefined. */
  cut(): number | undefined {
    if (this.heap === undefined) return undefined;
    return this.items[this.heap[0] as number]?.candidate.u ?? 0;
  }

  result(): T[] {
    if (this.heap !== undefined)
      this.items.sort((p, q) =>
        drawOrder(p.candidate.u, p.candidate.cz, p.candidate.cx, q.candidate),
      );
    return this.items;
  }

  /** Whether kept item `a` comes after `b` in draw order (worse). */
  private after(a: number, b: number): boolean {
    const p = (this.items[a] as RuleCandidate).candidate;
    return drawOrder(p.u, p.cz, p.cx, (this.items[b] as RuleCandidate).candidate) > 0;
  }

  private siftDown(start: number): void {
    const heap = this.heap as number[];
    let at = start;
    for (;;) {
      const left = at * 2 + 1;
      if (left >= heap.length) return;
      const right = left + 1;
      let worst = left;
      if (right < heap.length && this.after(heap[right] as number, heap[left] as number))
        worst = right;
      if (!this.after(heap[worst] as number, heap[at] as number)) return;
      const swap = heap[at] as number;
      heap[at] = heap[worst] as number;
      heap[worst] = swap;
      at = worst;
    }
  }
}

const JITTER = 1 - SPACING_PER_CELL;
/** Cells visited between cooperative yields. */
const CHUNK = 16_384;

function rasterCellFor(bounds: Bounds2): number {
  const extent = Math.max(bounds[2] - bounds[0], bounds[3] - bounds[1]);
  return Math.max(1, extent / 400);
}

function buildLabelRaster(request: ScatterRequest, cell: number): RasterGrid {
  const raster = new RasterGrid(request.emitBounds, cell);
  request.polygons.forEach((polygon, index) => {
    if (index + 1 > 65535) return;
    rasterizePolygon(raster, polygon.ring, polygon.holes ?? [], index + 1);
  });
  return raster;
}

function exclusionKey(avoid: { roads: number; buildings: number; water: number }): string {
  return `${avoid.roads}|${avoid.buildings}|${avoid.water}`;
}

/**
 * The most a plant keeps from a footpath's edge, meters: a trunk's room. What a tree keeps from a
 * road is for traffic and sight lines; a park's paths run under its crowns, and at a road's 5 m a
 * lawn crossed by paths lost most of the trees seen on it.
 */
export const SCATTER_PATH_CLEARANCE = 1.5;

/**
 * How many times a rule's distance from a building its plants keep from a landmark: a tree about
 * 15 m, so its crown stands off the walls, and ground cover a meter or so. A monument is kept in
 * the open to be seen, and a tree at a house's distance from it stood its crown against the
 * front, across the view.
 */
export const SCATTER_LANDMARK_CLEARANCE = 2.5;

function clearanceOf(
  { kind, radius }: ScatterExclusion,
  avoid: { roads: number; buildings: number; water: number },
): number {
  if (kind === undefined) return radius;
  if (kind === 'paths') return Math.min(avoid.roads, SCATTER_PATH_CLEARANCE);
  if (kind === 'landmarks') return avoid.buildings * SCATTER_LANDMARK_CLEARANCE;
  return avoid[kind];
}

/**
 * A tree this share of its full height or less may stand nearer a building or a road than its rule
 * says, at `LOW_TREE_CLEARANCE` of the distance: that distance is a grown crown's. In a town of low
 * yard trees and narrow lots, few points are a grown tree's distance from every wall.
 */
const LOW_TREE = 0.6;
const LOW_TREE_CLEARANCE = 0.45;
/** Roads are not approached nearer than this for it, meters: a walk and the strip it is planted in. */
const LOW_TREE_ROADS = 2;
/**
 * Where trees seen would cover more than this share of the ground left open at a rule's own
 * distances, they stand at the nearer ones whatever their height, no larger than `TIGHT_TREE` of
 * it: the trees of a block of narrow lots are in its side yards, against its fences and on its
 * verges. Kept a park tree's distance from every wall they had nowhere to stand, and Hollywood,
 * under trees for an eighth of its ground, was drawn with a fiftieth.
 */
const TIGHT_COVER = 0.6;
const TIGHT_TREE = 0.7;

/** Where some rules' plants may not stand, and the share of open ground there once one asks. */
interface Exclusion {
  raster: RasterGrid;
  open?: (x: number, z: number) => number;
}

/** Where a rule's plants may not stand; `near` lets them closer to roads and ordinary buildings. */
function buildExclusionRaster(
  exclusions: readonly ScatterExclusion[],
  bounds: Bounds2,
  cell: number,
  avoid: { roads: number; buildings: number; water: number },
  near = 1,
): RasterGrid {
  const raster = new RasterGrid(bounds, cell);
  for (const exclusion of exclusions) {
    const clearance = clearanceOf(exclusion, avoid);
    stampExclusion(
      raster,
      exclusion,
      exclusion.kind === 'buildings'
        ? clearance * near
        : exclusion.kind === 'roads'
          ? Math.max(Math.min(clearance, LOW_TREE_ROADS), clearance * near)
          : clearance,
    );
  }
  return raster;
}

/**
 * How far round a point its open ground is counted, meters: about a cell of a canopy map, which
 * is what an observed share was averaged over.
 */
const OPEN_REACH = 24;
/** Trees seen over a block with less open ground than this are not all found room. */
const LEAST_OPEN = 0.12;

/**
 * The share of the ground round a point that `excluded` leaves open. A canopy map's share is of
 * all the ground, roofs and streets with it, and the trees it saw there stand in what is between
 * them, their crowns over the rest: as many trees as the cover takes, in that share of the ground.
 */
function openGroundShare(excluded: RasterGrid): (x: number, z: number) => number {
  const { cols, rows, cell, data } = excluded;
  const stride = cols + 1;
  const sums = new Uint32Array(stride * (rows + 1));
  for (let row = 0; row < rows; row++) {
    let line = 0;
    for (let col = 0; col < cols; col++) {
      if (data[row * cols + col] === 0) line++;
      sums[(row + 1) * stride + col + 1] = (sums[row * stride + col + 1] as number) + line;
    }
  }
  const reach = Math.max(1, Math.round(OPEN_REACH / cell));
  return (x, z) => {
    const col = Math.floor((x - excluded.originX) / cell);
    const row = Math.floor((z - excluded.originZ) / cell);
    const [c0, c1] = [Math.max(0, col - reach), Math.min(cols, col + reach + 1)];
    const [r0, r1] = [Math.max(0, row - reach), Math.min(rows, row + reach + 1)];
    if (c1 <= c0 || r1 <= r0) return 1;
    const at = (c: number, r: number): number => sums[r * stride + c] as number;
    const open = at(c1, r1) - at(c0, r1) - at(c1, r0) + at(c0, r0);
    return Math.max(LEAST_OPEN, open / ((c1 - c0) * (r1 - r0)));
  };
}

/** Buffer each feature independently: water's margin must not inflate a distant road's. */
function stampExclusion(raster: RasterGrid, exclusion: ScatterExclusion, radius: number): void {
  if (exclusion.ring !== undefined) {
    rasterizePolygon(raster, exclusion.ring, exclusion.holes ?? [], 1);
    if (radius > 0) {
      for (const ring of [exclusion.ring, ...(exclusion.holes ?? [])]) {
        const first = ring[0];
        if (first !== undefined) rasterizePolyline(raster, [...ring, first], radius, 1);
      }
    }
  } else if (exclusion.polyline !== undefined) {
    rasterizePolyline(raster, exclusion.polyline, (exclusion.width ?? 0) / 2 + radius, 1);
  }
}

/**
 * The share of a rule's density that covers what `share` of it would with plants at full size, of
 * plants at `fit` of it: such a plant covers `fit` of its ground (its crown narrows by the square
 * root), so a low stand is planted closer, up to the rule's density, and a tall one wider apart.
 */
function fitted(share: number, fit: number): number {
  return fit === 1 ? share : Math.min(Math.max(1, share), share / fit);
}

/** Share of a rule's density where it plants for `gather` times the cover (`ScatterRule.edges`). */
function coverShare(rule: ScatterRule, observed: number | undefined, gather: number): number {
  if (rule.canopy === undefined) return gather;
  if (observed === undefined) return rule.canopy.unknown * gather;
  return scatterCanopyShare(rule.canopy, Math.min(1, observed * gather));
}

/**
 * Whether a point is within `distance` of its polygon's own edge. Edges made by clipping to the
 * request's bounds are not the ground's; a source's buffered edges past them are.
 */
function nearEdge(
  polygon: ScatterPolygon,
  x: number,
  z: number,
  distance: number,
  bounds: Bounds2,
): boolean {
  const onX = (value: number): boolean =>
    Math.abs(value - bounds[0]) < 0.001 || Math.abs(value - bounds[2]) < 0.001;
  const onZ = (value: number): boolean =>
    Math.abs(value - bounds[1]) < 0.001 || Math.abs(value - bounds[3]) < 0.001;
  const holes = polygon.holes ?? [];
  for (let r = -1; r < holes.length; r++) {
    const ring = r < 0 ? polygon.ring : holes[r];
    if (ring === undefined) continue;
    for (let i = 0; i < ring.length; i++) {
      const a = ring[i],
        b = ring[(i + 1) % ring.length];
      if (!a || !b) continue;
      if (Math.abs(a[0] - b[0]) < 0.001 && onX(a[0])) continue;
      if (Math.abs(a[1] - b[1]) < 0.001 && onZ(a[1])) continue;
      const dx = b[0] - a[0],
        dz = b[1] - a[1],
        length = dx * dx + dz * dz;
      const t =
        length > 0 ? Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / length)) : 0;
      const ex = x - a[0] - t * dx,
        ez = z - a[1] - t * dz;
      if (ex * ex + ez * ez < distance * distance) return true;
    }
  }
  return false;
}

function keepFor(rule: ScatterRule, doc: ScatterDoc, tier: number): number {
  const tiers = rule.lod?.keepByTier ?? doc.defaults.lod.keepByTier;
  return tiers[Math.min(Math.max(0, tier), tiers.length - 1)] ?? 1;
}

/** Whether ground at `y` is outside a plant's heights, its own draw deciding across the fade. */
function outsideAltitude({ min, max, fade }: ScatterAltitude, y: number, hash: number): boolean {
  const height = fade === undefined ? y : y + (unit01(hash, 12) - 0.5) * fade;
  return (min !== undefined && height < min) || (max !== undefined && height > max);
}

function tintFor(population: ScatterPopulation, hash: number): [number, number, number] {
  const tint = population.tint;
  if (tint === undefined) return [1, 1, 1];
  const lightness = 1 - tint.lightness * unit01(hash, 6);
  const warmth = (unit01(hash, 7) - 0.5) * tint.saturation;
  const hueShift = (unit01(hash, 8) - 0.5) * tint.hue * 2;
  return [
    Math.max(0, Math.min(1, lightness * (1 + warmth + hueShift * 0.5))),
    Math.max(0, Math.min(1, lightness)),
    Math.max(0, Math.min(1, lightness * (1 - warmth - hueShift * 0.5))),
  ];
}

/** What a scatter document places over one request. */
export interface ScatterSample {
  /** Every rule's plants but the `crowns` rules', by model, within the budget's pools and caps. */
  placements: PlacementSet[];
  /**
   * The `crowns` rules' plants, one on each painted crown, for a host to draw near its camera
   * (see `NearPlacements`). Absent when no `crowns` rule placed one.
   */
  near?: NearPlacements;
  /**
   * Where the request's ground grows grass (`ScatterRequest.turf`), for a host to stand tufts on
   * round its camera (see `TurfCover`). Absent without a request for it, without room for it in
   * the budget (`maxTurfCells`), or where none grows. No rule places it and no pool bounds it.
   */
  turf?: TurfCover;
  /**
   * The closed woods of `stand` rules, as patches of crowns outside every pool (`./stands.ts`).
   * Absent when none stands here, or without a lattice (`ScatterFrame.cell`) or room (`maxStands`).
   */
  stands?: StandSet[];
}

/** Edge of a `NearPlacements` cell in local meters: a camera's reach spans a few dozen of them. */
const NEAR_CELL = 32;

/** Sample every rule of a scatter document over one request, yielding between cell chunks. */
export function* sampleScatterSteps(
  input: ScatterSampleInput,
): Generator<WorldgenProgress, ScatterSample, void> {
  const { request, doc, ground } = input;
  // The ground's grass is no rule's and no pool's: a request whose pools are all closed has it too.
  const turf = sampleTurfCover(request, input.budget.maxTurfCells ?? 0, input.crowns?.open);
  const grown = turf !== undefined ? { turf } : {};
  if (request.polygons.length === 0) return { placements: [], ...grown };
  const groundCoverInstances = input.budget.maxGroundCoverInstances ?? 0;
  const groundCoverModels = input.budget.maxGroundCoverModels ?? 0;
  const canopyOpen = input.budget.maxInstances > 0 && input.budget.maxPropModels > 0;
  const groundOpen = groundCoverInstances > 0 && groundCoverModels > 0;
  const understoryInstances = input.budget.maxUnderstoryInstances ?? 0;
  const understoryModels = input.budget.maxUnderstoryModels ?? 0;
  const understoryOpen = understoryInstances > 0 && understoryModels > 0;
  const agricultureInstances = input.budget.maxAgricultureInstances ?? 0;
  const agricultureModels = input.budget.maxAgricultureModels ?? 0;
  const agricultureOpen = agricultureInstances > 0 && agricultureModels > 0;
  const gardenInstances = input.budget.maxGardenInstances ?? 0;
  const gardenModels = input.budget.maxGardenModels ?? 0;
  const gardenOpen = gardenInstances > 0 && gardenModels > 0;
  if (!canopyOpen && !groundOpen && !understoryOpen && !agricultureOpen && !gardenOpen)
    return { placements: [], ...grown };
  const bounds = request.emitBounds;
  const rasterCell = rasterCellFor(bounds);
  const labels = buildLabelRaster(request, rasterCell);
  const polygonBounds = request.polygons.map((polygon) => ringBounds(polygon.ring));
  const exclusionCache = new Map<string, Exclusion>();
  const proximityCache = new Map<string, RasterGrid>();
  const frame = request.frame;
  // What a rule's meters measure in the frame: the place's own, whatever the host's world is.
  const layoutUnits = frame.layoutUnitsPerMeter ?? frame.unitsPerMeter;
  const accepted: Array<{
    candidate: Candidate;
    model: string;
    base: string;
    rule: number;
    layer: 'canopy' | 'understory' | 'groundcover' | 'agriculture' | 'garden';
    /** The rule's kept share at this tier, and how far its crowns may widen to hold cover. */
    keep: number;
    growth: number;
    /** The rule's kept share at the next finer tier (`keep` at the finest). */
    finerKeep: number;
  }> = [];
  // The plants on the painted crowns, every `crowns` rule's together: kept whole (a crown left
  // without its plant fades to bare ground as it is reached), so only `maxNearInstances` bounds
  // them, never a layer's pool or a rule's cap.
  const nearCap = input.budget.maxNearInstances ?? Number.POSITIVE_INFINITY;
  const near = new LowestDraws<NearCandidate>(Math.max(0, nearCap));
  // Closed woods are patches of crowns where the host has a lattice and room for them: one cell
  // each where the request's fit, else four or sixteen.
  const stands: StandSet[] = [];
  const standSpan = spanOfStands(bounds, frame, input.budget.maxStands ?? 0);
  const scatterId = { id: doc.id, version: doc.version };
  let visited = 0;

  for (let ruleIndex = 0; ruleIndex < doc.rules.length; ruleIndex++) {
    const rule = doc.rules[ruleIndex] as ScatterRule;
    // A closed pool must not rasterize or visit candidates only to discard them at the end.
    // This matters especially for coarse requests, where dense understory covers a large area.
    const layer = rule.layer ?? 'canopy';
    if (
      layer === 'agriculture'
        ? !agricultureOpen
        : layer === 'garden'
          ? !gardenOpen
          : layer === 'groundcover'
            ? !groundOpen
            : layer === 'understory'
              ? !understoryOpen
              : !canopyOpen
    )
      continue;
    const crowns = rule.crowns !== undefined ? input.crowns : undefined;
    if (
      rule.crowns !== undefined
        ? crowns === undefined || !(nearCap > 0)
        : rule.densityPerHectare <= 0
    )
      continue;
    const matches = request.polygons.map(
      (polygon) =>
        classMatches(polygon.label, rule.classes) &&
        !(rule.notClasses !== undefined && classMatches(polygon.label, rule.notClasses)),
    );
    const edged =
      rule.edges?.classes === undefined
        ? undefined
        : request.polygons.map((polygon) =>
            classMatches(polygon.label, rule.edges?.classes as string[]),
          );
    // Only the area covered by matching polygons is worth visiting.
    let area: Bounds2 | undefined;
    matches.forEach((matched, index) => {
      if (!matched) return;
      const box = polygonBounds[index] as Bounds2;
      area =
        area === undefined
          ? [...box]
          : [
              Math.min(area[0], box[0]),
              Math.min(area[1], box[1]),
              Math.max(area[2], box[2]),
              Math.max(area[3], box[3]),
            ];
    });
    const visit = area !== undefined ? intersectBounds(area, bounds) : undefined;
    if (visit === undefined) continue;
    // Crowns are kept whole: a painted crown with no plant on it would vanish as it is reached.
    const keep =
      crowns !== undefined
        ? keepFor(rule, doc, input.tier) > 0
          ? 1
          : 0
        : keepFor(rule, doc, input.tier) * request.keep;
    if (keep <= 0) continue;
    const avoid = { ...doc.defaults.avoid, ...rule.avoid };
    const excluding = (near: number): Exclusion => {
      const key = `${exclusionKey(avoid)}|${near}`;
      let known = exclusionCache.get(key);
      if (known === undefined) {
        const raster = buildExclusionRaster(request.exclusions, bounds, rasterCell, avoid, near);
        known = { raster };
        exclusionCache.set(key, known);
      }
      return known;
    };
    const kept = excluding(1);
    const exclusion = kept.raster;
    // Where trees were seen: low ones, and any in a tightly built block, find room that a grown
    // one's crown would not.
    const seen = rule.canopy !== undefined && input.canopyAt !== undefined;
    const low = seen ? excluding(LOW_TREE_CLEARANCE) : undefined;
    const openAt = (mask: Exclusion, x: number, z: number): number => {
      mask.open ??= openGroundShare(mask.raster);
      return mask.open(x, z);
    };
    // Cells within a distance of mapped water (of some labels), shared by every rule asking.
    const waterWithin = (distance: number, classes: string[] | undefined): RasterGrid => {
      const proximityKey = JSON.stringify([distance, classes ?? null]);
      let grid = proximityCache.get(proximityKey);
      if (grid === undefined) {
        grid = new RasterGrid(bounds, rasterCell);
        for (const water of request.exclusions) {
          if (water.kind !== 'water') continue;
          if (classes !== undefined && !classMatches(water.label ?? '', classes)) continue;
          stampExclusion(grid, water, distance);
        }
        proximityCache.set(proximityKey, grid);
      }
      return grid;
    };
    const nearWater =
      rule.nearWater === undefined
        ? undefined
        : waterWithin(rule.nearWater.maxDistance, rule.nearWater.classes);
    const waterTooNear =
      rule.awayFromWater === undefined
        ? undefined
        : waterWithin(rule.awayFromWater.minDistance, rule.awayFromWater.classes);
    const salt = propSalt(input.pack, scatterId, rule.id);
    if (rule.stand !== undefined && rule.standHeight !== undefined && standSpan > 0) {
      const slopeLimit = rule.slopeMax ?? doc.defaults.slopeMax;
      const set = yield* sampleStand(input, rule, rule.stand, rule.standHeight, {
        // One lattice for all of a document's woods. Where one gives way to another (the valley's
        // broadleaves to the hill's conifers, over an altitude's `fade`) each place is asked by the
        // same draw, so it has a tree of the one or the other: never both, and never neither.
        salt: propSalt(input.pack, scatterId, 'stand'),
        span: standSpan,
        visit,
        // As the loop below decides, for a wood that is closed wherever it stands: no clustering,
        // and nothing thinned for the tier.
        accepts: (x, z, hash) => {
          const polygonIndex = labels.get(x, z) - 1;
          if (polygonIndex < 0 || matches[polygonIndex] !== true) return false;
          const polygon = request.polygons[polygonIndex];
          if (polygon === undefined) return false;
          if (polygon.seed !== undefined && !pointInPolygon([x, z], polygon.ring, polygon.holes))
            return false;
          if (exclusion.get(x, z) !== 0) return false;
          if (nearWater !== undefined && nearWater.get(x, z) === 0) return false;
          if (waterTooNear !== undefined && waterTooNear.get(x, z) !== 0) return false;
          const observed = rule.canopy !== undefined ? input.canopyAt?.(x, z) : undefined;
          const limit =
            (polygon.density ?? 1) * (polygon.layers?.[layer] ?? 1) * coverShare(rule, observed, 1);
          if (unit01(hash, 2) >= limit) return false;
          if (input.acceptsRule !== undefined && !input.acceptsRule(rule, x, z)) return false;
          if (ground.slopeAt(x, z) > slopeLimit) return false;
          if (rule.altitude === undefined && input.treeline === undefined) return true;
          const y = ground.sampleHeight(x, z);
          if (rule.altitude !== undefined && outsideAltitude(rule.altitude, y, hash)) return false;
          const line = input.treeline?.(x, z);
          return line === undefined || unit01(hash, 11) < (line - y) / TREELINE_FADE;
        },
      });
      if (set !== undefined) stands.push(set);
      yield { done: ruleIndex + 1, total: doc.rules.length };
      continue;
    }
    const cellMeters = Math.max(
      0.5,
      Math.sqrt(10_000 / rule.densityPerHectare),
      rule.minSpacing / SPACING_PER_CELL,
    );
    const cellFrame = cellMeters * layoutUnits;
    const row = rule.rows;
    const cellX = row === undefined ? cellFrame : row.interval * layoutUnits;
    const cellZ = row === undefined ? cellFrame : row.spacing * layoutUnits;
    const angle = ((row?.angle ?? 0) * dmath.PI) / 180;
    const cos = row === undefined ? 1 : dmath.cos(angle),
      sin = row === undefined ? 0 : dmath.sin(angle);
    const jitter = row?.jitter ?? JITTER;
    const weights = rule.populations.map((population) => population.weight);
    const ruleSlopeMax = rule.slopeMax ?? doc.defaults.slopeMax;
    const ruleCap = rule.lod?.maxInstancesPerBatch ?? doc.defaults.lod.maxInstancesPerBatch;
    const cap = Math.min(ruleCap, input.budget.maxInstancesPerRule);
    const clusterScale = rule.clustering !== undefined ? rule.clustering.scale * layoutUnits : 1;
    const clusterSalt =
      rule.clustering?.sharedSeed === undefined
        ? salt
        : propSalt(input.pack, scatterId, `density:${rule.clustering.sharedSeed}`);
    // Global (frame) coordinates of the visited bounds select the cell range.
    const corners = [
      [visit[0], visit[1]],
      [visit[2], visit[1]],
      [visit[2], visit[3]],
      [visit[0], visit[3]],
    ];
    const grid = corners.map(([x = 0, z = 0]) => {
      const gx = (x - frame.originX) * frame.unitsPerMeter,
        gz = (z - frame.originZ) * frame.unitsPerMeter;
      return [(gx * cos + gz * sin) / cellX, (-gx * sin + gz * cos) / cellZ];
    });
    const cellX0 = Math.floor(Math.min(...grid.map((p) => p[0] as number)));
    const cellX1 = Math.floor(Math.max(...grid.map((p) => p[0] as number)));
    const cellZ0 = Math.floor(Math.min(...grid.map((p) => p[1] as number)));
    const cellZ1 = Math.floor(Math.max(...grid.map((p) => p[1] as number)));
    const ruleCandidates = new LowestDraws(cap);
    if (crowns !== undefined) {
      const brushes = rule.crowns as Record<string, number>;
      const [i0, j0, i1, j1] = crowns.cells(visit);
      for (let cz = j0; cz <= j1; cz++) {
        for (let cx = i0; cx <= i1; cx++) {
          if (++visited % CHUNK === 0) yield { done: ruleIndex, total: doc.rules.length };
          const crown = crowns.crown(cx, cz);
          const { x, z } = crown;
          if (x < bounds[0] || x >= bounds[2] || z < bounds[1] || z >= bounds[3]) continue;
          let polygonIndex = labels.get(x, z) - 1;
          // The crown belongs to the ground's own polygon here, beneath any scatter-only one.
          if (request.polygons[polygonIndex]?.ground === false)
            for (polygonIndex--; polygonIndex >= 0; polygonIndex--) {
              const beneath = request.polygons[polygonIndex];
              if (beneath === undefined || beneath.ground === false) continue;
              if (pointInPolygon([x, z], beneath.ring, beneath.holes)) break;
            }
          if (polygonIndex < 0 || matches[polygonIndex] !== true) continue;
          const polygon = request.polygons[polygonIndex];
          if (polygon === undefined) continue;
          let hash = hashCoord(cx, cz, salt);
          if (polygon.seed !== undefined) {
            if (!pointInPolygon([x, z], polygon.ring, polygon.holes)) continue;
            hash = fmix32(hash ^ polygon.seed);
          }
          const appearance = polygon.appearance ?? polygon.label;
          const brush = (brushes[appearance] ?? 0) * (crowns.open?.(x, z, appearance) ?? 1);
          if (crown.brush > brush) continue;
          const u = unit01(hash, 2);
          if (near.rejects(u, cz, cx)) continue;
          if (exclusion.get(x, z) !== 0) continue;
          if (nearWater !== undefined && nearWater.get(x, z) === 0) continue;
          if (waterTooNear !== undefined && waterTooNear.get(x, z) !== 0) continue;
          if (input.acceptsRule !== undefined && !input.acceptsRule(rule, x, z)) continue;
          const population = rule.populations[pickWeighted(unit01(hash, 3), weights)];
          if (population === undefined) continue;
          if (ground.slopeAt(x, z) > (population.slopeMax ?? ruleSlopeMax)) continue;
          const y = ground.sampleHeight(x, z);
          const altitude = population.altitude ?? rule.altitude;
          if (altitude !== undefined && outsideAltitude(altitude, y, hash)) continue;
          if (input.treeline !== undefined) {
            const line = input.treeline(x, z);
            if (line !== undefined && y >= line) continue;
          }
          // Fitted to the crown across; a wider crown also stands taller, by its square root.
          const across =
            population.width !== undefined
              ? (2 * crown.radius) / population.width
              : (crown.radius / CROWN_MEAN_RADIUS) *
                (population.widthScale === undefined
                  ? 1
                  : sampleRange(population.widthScale, unit01(hash, 9)));
          const scale = sampleRange(population.scale, unit01(hash, 4)) * Math.sqrt(across);
          const variants = population.variants;
          const variant =
            variants?.[pickWeighted(unit01(hash, 10), variantWeights(variants))]?.model ??
            population.model;
          const [r, g, b] = tintFor(population, hash);
          near.add({
            model: input.modelAt?.(variant, x, z) ?? variant,
            base: input.modelAt?.(population.model, x, z) ?? population.model,
            rule: ruleIndex,
            ...(crown.reach !== undefined ? { reach: crown.reach } : {}),
            candidate: {
              x,
              y: y - 0.15,
              z,
              yaw: population.yaw === 'none' ? 0 : unit01(hash, 5) * dmath.TAU,
              scale,
              widthScale: across / scale,
              r,
              g,
              b,
              u,
              cx,
              cz,
            },
          });
        }
      }
      yield { done: ruleIndex + 1, total: doc.rules.length };
      continue;
    }
    for (let cz = cellZ0; cz <= cellZ1; cz++) {
      for (let cx = cellX0; cx <= cellX1; cx++) {
        if (++visited % CHUNK === 0) yield { done: ruleIndex, total: doc.rules.length };
        let hash = hashCoord(cx, cz, salt);
        const rx = (cx + 0.5 + (unit01(hash, 0) - 0.5) * jitter) * cellX;
        const rz = (cz + 0.5 + (unit01(hash, 1) - 0.5) * jitter) * cellZ;
        const gx = rx * cos - rz * sin;
        const gz = rx * sin + rz * cos;
        const x = gx / frame.unitsPerMeter + frame.originX;
        const z = gz / frame.unitsPerMeter + frame.originZ;
        if (x < bounds[0] || x >= bounds[2] || z < bounds[1] || z >= bounds[3]) continue;
        const polygonIndex = labels.get(x, z) - 1;
        if (polygonIndex < 0 || matches[polygonIndex] !== true) continue;
        const polygon = request.polygons[polygonIndex];
        if (
          row !== undefined &&
          polygon !== undefined &&
          !pointInPolygon([x, z], polygon.ring, polygon.holes)
        )
          continue;
        if (polygon?.seed !== undefined) {
          // Small owner patches need exact containment at land-use boundaries, beyond the mask.
          if (!pointInPolygon([x, z], polygon.ring, polygon.holes)) continue;
          hash = fmix32(hash ^ polygon.seed);
        }
        // Past the rule's cap, a draw that cannot make the cut skips the lookups below.
        if (ruleCandidates.rejects(unit01(hash, 2), cz, cx)) continue;
        if (row?.headland && polygon && nearEdge(polygon, x, z, row.headland, bounds)) continue;
        const crowded = exclusion.get(x, z) !== 0;
        if (crowded && (low === undefined || low.raster.get(x, z) !== 0)) continue;
        if (nearWater !== undefined && nearWater.get(x, z) === 0) continue;
        if (waterTooNear !== undefined && waterTooNear.get(x, z) !== 0) continue;
        const u = unit01(hash, 2);
        let factor = (polygon?.density ?? 1) * (polygon?.layers?.[layer] ?? 1);
        if (row !== undefined)
          factor *= Math.min(1, (rule.densityPerHectare * row.spacing * row.interval) / 10_000);
        if (rule.clustering !== undefined) {
          const noise = fbm2(
            gx / clusterScale,
            gz / clusterScale,
            clusterSalt + rule.clustering.seedOffset,
            3,
            2,
            0.5,
          );
          const ramp =
            ((noise - rule.clustering.threshold) * rule.clustering.contrast) /
            (1 - rule.clustering.threshold);
          factor *= ramp < 0 ? 0 : ramp > 1 ? 1 : ramp;
          if (rule.clustering.detailScale !== undefined) {
            const detailScale = rule.clustering.detailScale * layoutUnits;
            const detail = fbm2(gx / detailScale, gz / detailScale, clusterSalt + 193, 2, 2, 0.5);
            factor *= Math.max(0, Math.min(1, (detail - 0.2) * 2.2));
          }
        }
        const edges = edged === undefined || edged[polygonIndex] === true ? rule.edges : undefined;
        let fit =
          rule.standHeight === undefined
            ? 1
            : scatterHeightFit(rule.standHeight, input.canopyHeightAt?.(x, z));
        const observed = seen ? input.canopyAt?.(x, z) : undefined;
        let mask = kept;
        if (low !== undefined && observed !== undefined && observed > 0) {
          if (fit <= LOW_TREE) mask = low;
          else if (openAt(kept, x, z) * TIGHT_COVER < observed) {
            mask = low;
            fit = Math.min(fit, TIGHT_TREE);
          }
        }
        if (crowded && mask === kept) continue;
        // The trees seen over all the ground stand in the part of it left open, that much closer.
        if (observed !== undefined && observed > 0) factor /= openAt(mask, x, z);
        // The edge itself is looked up only for a draw it can still decide.
        const limit = keep * fitted(factor * coverShare(rule, observed, edges?.gain ?? 1), fit);
        if (u >= limit) continue;
        if (
          edges !== undefined &&
          u >= keep * fitted(factor * coverShare(rule, observed, edges.inside), fit) &&
          (polygon === undefined || !nearEdge(polygon, x, z, edges.within, bounds))
        )
          continue;
        // Geographic polygon lookup is more expensive than the local masks and thinning.
        if (input.acceptsRule !== undefined && !input.acceptsRule(rule, x, z)) continue;
        const population = rule.populations[pickWeighted(unit01(hash, 3), weights)];
        if (population === undefined) continue;
        if (ground.slopeAt(x, z) > (population.slopeMax ?? ruleSlopeMax)) continue;
        const y = ground.sampleHeight(x, z);
        const altitude = population.altitude ?? rule.altitude;
        if (altitude !== undefined && outsideAltitude(altitude, y, hash)) continue;
        if (
          input.treeline !== undefined &&
          rule.layer !== 'groundcover' &&
          rule.layer !== 'agriculture'
        ) {
          const line = input.treeline(x, z);
          if (line !== undefined) {
            const below = line - y;
            if (below <= 0) continue;
            if (below < TREELINE_FADE && unit01(hash, 11) >= below / TREELINE_FADE) continue;
          }
        }
        const scale = sampleRange(population.scale, unit01(hash, 4)) * fit;
        const widthScale =
          (population.widthScale === undefined
            ? 1
            : sampleRange(population.widthScale, unit01(hash, 9))) /
          (fit === 1 ? 1 : Math.sqrt(fit));
        const yaw =
          population.yaw === 'random'
            ? unit01(hash, 5) * dmath.TAU
            : population.yaw === 'rows'
              ? -angle
              : 0;
        const [r, g, b] = tintFor(population, hash);
        // No closure here: one capturing this cell's values made V8 allocate a scope, with its
        // numbers boxed, for every cell visited, rejected or not (gigabytes for a large request).
        const variants = population.variants;
        const variant =
          variants?.[pickWeighted(unit01(hash, 10), variantWeights(variants))]?.model ??
          population.model;
        ruleCandidates.add({
          model: input.modelAt?.(variant, x, z) ?? variant,
          base: input.modelAt?.(population.model, x, z) ?? population.model,
          candidate: { x, y: y - 0.15, z, yaw, scale, widthScale, r, g, b, u, cx, cz },
          limit: Math.min(1, limit),
        });
      }
    }
    // A cap keeps the lowest draws, so a stand is thinned to the last one kept: where it was
    // densest by the most, and where it was sparser than the cut not at all.
    const cut = ruleCandidates.cut();
    const growth = Math.max(1, rule.lod?.coverGrowth ?? doc.defaults.lod.coverGrowth ?? 1);
    const finerKeep = input.tier > 0 ? keepFor(rule, doc, input.tier - 1) * request.keep : keep;
    // Plants kept rise with the cut about evenly, so four finer batches of so many each cut there.
    const finerCut =
      input.tier > 0 && cut !== undefined && input.budget.finerInstancesPerRule !== undefined
        ? (cut * 4 * Math.min(ruleCap, input.budget.finerInstancesPerRule)) / Math.max(1, cap)
        : undefined;
    for (const { limit = 1, ...entry } of ruleCandidates.result()) {
      const finerLimit = (limit / keep) * finerKeep;
      accepted.push({
        ...entry,
        rule: ruleIndex,
        layer,
        keep: cut !== undefined && cut < limit ? (keep * cut) / limit : keep,
        growth,
        finerKeep:
          finerCut !== undefined && finerCut < finerLimit
            ? (finerKeep * finerCut) / finerLimit
            : finerKeep,
      });
    }
    yield { done: ruleIndex + 1, total: doc.rules.length };
  }

  // Cap each pool as a whole by the same acceptance draw, so thinning stays uniform across rules
  // and a tighter budget keeps a nested subset of a looser one. Ground cover has its own pool:
  // thousands of clumps must never thin the trees.
  const byDraw = (p: (typeof accepted)[number], q: (typeof accepted)[number]): number =>
    p.candidate.u - q.candidate.u ||
    p.rule - q.rule ||
    p.candidate.cz - q.candidate.cz ||
    p.candidate.cx - q.candidate.cx;
  const pool = (
    layer: 'canopy' | 'understory' | 'groundcover' | 'agriculture' | 'garden',
    maxInstances: number,
    maxModels: number,
  ) => {
    const entries = accepted.filter((entry) => entry.layer === layer);
    const sampled = entries.length;
    if (entries.length > maxInstances) {
      entries.sort(byDraw);
      entries.length = Math.max(0, maxInstances);
    }
    // Thinned crowns widen to hold the cover the full stand would show from above.
    const budgetShare = sampled > 0 ? entries.length / sampled : 1;
    if (layer === 'canopy' || layer === 'understory')
      for (let index = 0; index < entries.length; index++) {
        const entry = entries[index] as (typeof entries)[number];
        const grow = Math.min(
          entry.growth,
          1 / Math.sqrt(Math.max(1e-6, entry.keep * budgetShare)),
        );
        if (grow <= 1) continue;
        const lift = Math.sqrt(grow);
        // The finer tier keeps more of the stand and widens what it keeps less: how much, as
        // the rule's share there sets it (its instance budget is the finer request's own).
        const finer =
          input.tier > 0
            ? Math.max(1, Math.min(entry.growth, 1 / Math.sqrt(Math.max(1e-6, entry.finerKeep)))) /
              grow
            : 1;
        entries[index] = {
          ...entry,
          candidate: {
            ...entry.candidate,
            scale: entry.candidate.scale * lift,
            widthScale: entry.candidate.widthScale * lift,
            ...(finer < 1 ? { finer } : {}),
          },
        };
      }
    if (layer !== 'garden') return admit(entries, maxModels, false);
    // A host draws each model once per quarter of the batch, so planting chooses its models
    // quarter by quarter: the same draws, and a neighborhood that differs from the next one
    // instead of one handful of species for the whole batch.
    const midX = (bounds[0] + bounds[2]) / 2,
      midZ = (bounds[1] + bounds[3]) / 2;
    const quarters: (typeof entries)[] = [[], [], [], []];
    for (const entry of entries)
      (
        quarters[
          (entry.candidate.x >= midX ? 1 : 0) + (entry.candidate.z >= midZ ? 2 : 0)
        ] as typeof entries
      ).push(entry);
    return quarters.flatMap((quarter) => admit(quarter, maxModels, true));
  };
  /** The entries a model budget keeps, each with the model it is drawn as. */
  function admit(entries: typeof accepted, maxModels: number, byRole: boolean): typeof accepted {
    const counts = new Map<string, number>();
    for (const entry of entries) counts.set(entry.base, (counts.get(entry.base) ?? 0) + 1);
    // Reserve one fallback per species before spending spare draws on interchangeable forms.
    // Adding variants must not thin a forest or evict its less common species.
    const kept = new Set(
      [...counts.entries()]
        .sort((p, q) => q[1] - p[1] || (p[0] < q[0] ? -1 : 1))
        .slice(0, Math.max(0, byRole ? 0 : maxModels))
        .map(([model]) => model),
    );
    if (byRole) {
      // Planting is by role: a rule is the shrubs of a yard, its beds, its small trees. Counted
      // together the beds alone would take every slot, and a rule left with no species drops
      // out, so the few trees and hedges would vanish. Each rule's commonest species is kept
      // first, largest rule first, then each rule's second, until the slots are spent.
      const perRule = new Map<number, Map<string, number>>();
      for (const entry of entries) {
        let byBase = perRule.get(entry.rule);
        if (byBase === undefined) {
          byBase = new Map();
          perRule.set(entry.rule, byBase);
        }
        byBase.set(entry.base, (byBase.get(entry.base) ?? 0) + 1);
      }
      const ranked = [...perRule.entries()]
        .map(([rule, byBase]) => ({
          rule,
          total: [...byBase.values()].reduce((sum, count) => sum + count, 0),
          species: [...byBase.entries()].sort((p, q) => q[1] - p[1] || (p[0] < q[0] ? -1 : 1)),
        }))
        .sort((p, q) => q.total - p.total || p.rule - q.rule);
      for (let round = 0; kept.size < maxModels; round++) {
        let offered = false;
        for (const { species } of ranked) {
          const next = species[round];
          if (next === undefined) continue;
          offered = true;
          if (kept.size < maxModels) kept.add(next[0]);
        }
        if (!offered) break;
      }
    }
    // A species past the cap gives its places to its own rule's most common kept species, so a
    // tight budget simplifies a mixed stand rather than thinning it. A rule with no kept species
    // (a crop row, a lone riparian stand) still drops out.
    const ruleCounts = new Map<number, Map<string, number>>();
    for (const entry of entries) {
      if (!kept.has(entry.base)) continue;
      let byBase = ruleCounts.get(entry.rule);
      if (byBase === undefined) {
        byBase = new Map();
        ruleCounts.set(entry.rule, byBase);
      }
      byBase.set(entry.base, (byBase.get(entry.base) ?? 0) + 1);
    }
    const fallback = new Map<number, string>();
    for (const [rule, byBase] of ruleCounts)
      fallback.set(
        rule,
        [...byBase.entries()].sort((p, q) => q[1] - p[1] || (p[0] < q[0] ? -1 : 1))[0]?.[0] ?? '',
      );
    const retained = entries.flatMap((entry) => {
      if (kept.has(entry.base)) return [entry];
      const base = fallback.get(entry.rule);
      return base === undefined ? [] : [{ ...entry, base, model: base }];
    });
    const variantCounts = new Map<string, number>();
    for (const entry of retained)
      if (!kept.has(entry.model))
        variantCounts.set(entry.model, (variantCounts.get(entry.model) ?? 0) + 1);
    for (const [model] of [...variantCounts.entries()]
      .sort((p, q) => q[1] - p[1] || (p[0] < q[0] ? -1 : 1))
      .slice(0, Math.max(0, maxModels - kept.size)))
      kept.add(model);
    return retained.map((entry) =>
      kept.has(entry.model) ? entry : { ...entry, model: entry.base },
    );
  }
  const perModel = new Map<string, Candidate[]>();
  for (const entry of [
    ...pool('canopy', input.budget.maxInstances, input.budget.maxPropModels),
    ...pool('understory', understoryInstances, understoryModels),
    ...pool('groundcover', groundCoverInstances, groundCoverModels),
    ...pool('agriculture', agricultureInstances, agricultureModels),
    ...pool('garden', gardenInstances, gardenModels),
  ]) {
    let list = perModel.get(entry.model);
    if (list === undefined) {
      list = [];
      perModel.set(entry.model, list);
    }
    list.push(entry.candidate);
  }
  const models = [...perModel.entries()]
    .map(([model, candidates]) => ({ model, candidates }))
    .sort((p, q) => (p.model < q.model ? -1 : p.model > q.model ? 1 : 0));
  const sets: PlacementSet[] = [];
  for (const { model, candidates } of models) {
    candidates.sort((p, q) => p.cz - q.cz || p.cx - q.cx || p.u - q.u);
    const data = new Float32Array(candidates.length * PLACEMENT_STRIDE);
    let finer: Float32Array | undefined;
    for (let index = 0; index < candidates.length; index++) {
      const candidate = candidates[index] as Candidate;
      writePlacement(data, index * PLACEMENT_STRIDE, candidate);
      if (candidate.finer === undefined) continue;
      finer ??= new Float32Array(candidates.length).fill(1);
      finer[index] = candidate.finer;
    }
    sets.push({
      setId: `scatter:${model}`,
      modelRef: model,
      count: candidates.length,
      data,
      ...(finer !== undefined ? { finer } : {}),
    });
  }
  const crowned = near.result();
  return {
    placements: sets,
    ...(crowned.length > 0 ? { near: nearPlacements(crowned, bounds) } : {}),
    ...(stands.length > 0 ? { stands } : {}),
    ...grown,
  };
}

/** Cells across the patches a request's closed woods are placed in; 0 plants single trees. */
function spanOfStands(bounds: Bounds2, frame: ScatterRequest['frame'], room: number): number {
  if (frame.cell === undefined || !(frame.cell > 0) || !(room > 0)) return 0;
  const across = (from: number, to: number): number =>
    Math.max(1, Math.round(((to - from) * frame.unitsPerMeter) / (frame.cell as number)));
  const cells = across(bounds[0], bounds[2]) * across(bounds[1], bounds[3]);
  for (const span of [1, 2, 4]) if (cells / span ** 2 <= room) return span;
  return 0;
}

/** Trees of a block's or square's sixteenth asked whether they stand; most of them decide it. */
const STAND_WITNESSES = 5;
/** Meters over which a wood's height, and its tone, drift from one part of it to the next. */
const STAND_RISE = 210;
const STAND_DRIFT = 130;

/** The patches of one `stand` rule over a request. */
function* sampleStand(
  input: ScatterSampleInput,
  rule: ScatterRule,
  stand: ScatterStand,
  standHeight: number,
  {
    salt,
    span,
    visit,
    accepts,
  }: {
    salt: number;
    span: number;
    visit: Bounds2;
    accepts: (x: number, z: number, hash: number) => boolean;
  },
): Generator<WorldgenProgress, StandSet | undefined, void> {
  const { ground } = input;
  const { originX, originZ, unitsPerMeter, cell: edge = 1 } = input.request.frame;
  const bounds = input.request.emitBounds;
  const cell = edge / unitsPerMeter;
  const across = standAcross(stand, cell);
  const members = across * across;
  /** Each type's crowns by the bit they have, a few to a bit where a bit stands for many. */
  const witnesses = Array.from({ length: STAND_TYPES }, (_, type) => {
    const byBit: StandCrown[][] = Array.from(
      { length: span === 1 ? members : STAND_REGIONS ** 2 },
      () => [],
    );
    for (const crown of standCrowns(stand, across, type, span))
      byBit[standBit(crown, span)]?.push(crown);
    return byBit.map((crowns) => {
      const step = Math.max(1, crowns.length / STAND_WITNESSES);
      return Array.from(
        { length: Math.min(STAND_WITNESSES, crowns.length) },
        (_entry, i) => crowns[Math.floor(i * step)] as StandCrown,
      );
    });
  });
  const patch = cell * span;
  // Patches whose middle is in the request are its own: each belongs to one batch.
  const index = (at: number, origin: number): number => (at - origin) / patch;
  const from = [index(bounds[0], originX), index(bounds[1], originZ)] as const;
  const to = [index(bounds[2], originX), index(bounds[3], originZ)] as const;
  const seen = [
    Math.max(Math.ceil(from[0] - 0.5), Math.floor(index(visit[0], originX))),
    Math.max(Math.ceil(from[1] - 0.5), Math.floor(index(visit[1], originZ))),
    Math.min(Math.ceil(to[0] - 0.5) - 1, Math.floor(index(visit[2], originX))),
    Math.min(Math.ceil(to[1] - 0.5) - 1, Math.floor(index(visit[3], originZ))),
  ] as const;
  const data: number[] = [],
    masks: number[] = [],
    feet: number[] = [];
  const inside = (value: number, low: number, high: number): number =>
    Math.min(high - 1e-3, Math.max(low + 1e-3, value));
  for (let iz = seen[1]; iz <= seen[3]; iz++) {
    yield { done: 0, total: input.doc.rules.length };
    for (let ix = seen[0]; ix <= seen[2]; ix++) {
      const x = (ix + 0.5) * patch + originX,
        z = (iz + 0.5) * patch + originZ;
      const { type, turn } = standPatchAt(ix, iz, span, salt);
      const byBit = witnesses[type] as StandCrown[][];
      let mask = 0;
      const own = span === 1 ? new Float32Array(members) : undefined;
      for (let bit = 0; bit < byBit.length; bit++) {
        const crowns = byBit[bit] as StandCrown[];
        if (crowns.length === 0) continue;
        let standing = 0;
        for (const crown of crowns) {
          const [ox, oz] = standTurned(crown.x, crown.z, turn);
          const [cx, cz] = standTurned(
            crown.cellX + 0.5 - span / 2,
            crown.cellZ + 0.5 - span / 2,
            turn,
          );
          const at = inside(x + ox * cell, bounds[0], bounds[2]),
            down = inside(z + oz * cell, bounds[1], bounds[3]);
          const hash = standCrownHash(
            ix * span + Math.floor(cx + span / 2),
            iz * span + Math.floor(cz + span / 2),
            crown.member,
            salt,
          );
          if (!accepts(at, down, hash)) continue;
          standing++;
          if (own !== undefined) own[crown.member] = ground.sampleHeight(at, down);
        }
        if (standing * 2 >= crowns.length) mask |= 1 << bit;
      }
      if (mask === 0) continue;
      // Each cell's height and tone where the patch is several, so the tiers agree.
      let height = 0,
        light = 0,
        warm = 0;
      for (let v = 0; v < span; v++)
        for (let u = 0; u < span; u++) {
          const at = x + (u + 0.5 - span / 2) * cell,
            down = z + (v + 0.5 - span / 2) * cell;
          const gx = (at - originX) * unitsPerMeter,
            gz = (down - originZ) * unitsPerMeter;
          const rise = fbm2(gx / STAND_RISE, gz / STAND_RISE, salt + 31, 2, 2, 0.5) - 0.5;
          height +=
            scatterHeightFit(standHeight, input.canopyHeightAt?.(at, down)) * (1 + 0.4 * rise);
          light +=
            1 + 0.35 * (fbm2(gx / STAND_DRIFT, gz / STAND_DRIFT, salt + 37, 2, 2, 0.5) - 0.5);
          warm += 0.35 * (fbm2(gx / STAND_DRIFT, gz / STAND_DRIFT, salt + 41, 2, 2, 0.5) - 0.5);
        }
      const cells = span * span;
      data.push(
        x,
        z,
        type + turn * STAND_TYPES,
        ...standGround(ground.sampleHeight.bind(ground), x, z, patch),
        height / cells,
        light / cells,
        warm / cells,
      );
      masks.push(mask >>> 0);
      if (own !== undefined) feet.push(...own);
    }
  }
  if (masks.length === 0) return undefined;
  if (data.length !== masks.length * STAND_STRIDE) throw new Error('stand patch stride');
  return {
    setId: `stand:${rule.id}`,
    stand:
      input.modelAt === undefined
        ? stand
        : {
            ...stand,
            crowns: stand.crowns.map((crown) => ({
              ...crown,
              model:
                input.modelAt?.(
                  crown.model,
                  (bounds[0] + bounds[2]) / 2,
                  (bounds[1] + bounds[3]) / 2,
                ) ?? crown.model,
            })),
          },
    standHeight,
    across,
    span,
    cell,
    count: masks.length,
    data: Float32Array.from(data),
    masks: Uint32Array.from(masks),
    ...(span === 1 ? { ground: Float32Array.from(feet) } : {}),
  };
}

/** One candidate as `PLACEMENT_STRIDE` floats at `offset`. */
function writePlacement(data: Float32Array, offset: number, candidate: Candidate): void {
  data[offset] = candidate.x;
  data[offset + 1] = candidate.y;
  data[offset + 2] = candidate.z;
  data[offset + 3] = candidate.yaw;
  data[offset + 4] = candidate.scale * candidate.widthScale;
  data[offset + 5] = candidate.scale;
  data[offset + 6] = candidate.scale * candidate.widthScale;
  data[offset + 7] = candidate.r;
  data[offset + 8] = candidate.g;
  data[offset + 9] = candidate.b;
}

/**
 * The crowns' plants bucketed into `NEAR_CELL` squares over the request's bounds, cell by cell
 * and, within a cell, by crown (then rule), so the output depends on nothing but the plants.
 */
function nearPlacements(plants: readonly NearCandidate[], bounds: Bounds2): NearPlacements {
  const columns = Math.max(1, Math.ceil((bounds[2] - bounds[0]) / NEAR_CELL));
  const rows = Math.max(1, Math.ceil((bounds[3] - bounds[1]) / NEAR_CELL));
  const cellOf = (candidate: Candidate): number => {
    const column = Math.floor((candidate.x - bounds[0]) / NEAR_CELL);
    const row = Math.floor((candidate.z - bounds[1]) / NEAR_CELL);
    return (
      Math.min(rows - 1, Math.max(0, row)) * columns + Math.min(columns - 1, Math.max(0, column))
    );
  };
  const ordered = plants
    .map((plant) => ({ plant, cell: cellOf(plant.candidate) }))
    .sort(
      (p, q) =>
        p.cell - q.cell ||
        p.plant.candidate.cz - q.plant.candidate.cz ||
        p.plant.candidate.cx - q.plant.candidate.cx ||
        p.plant.rule - q.plant.rule,
    );
  const models = [...new Set(plants.map((plant) => plant.model))].sort((p, q) =>
    p < q ? -1 : p > q ? 1 : 0,
  );
  const indexOf = new Map(models.map((model, index) => [model, index]));
  const data = new Float32Array(ordered.length * PLACEMENT_STRIDE);
  const model = new Uint16Array(ordered.length);
  const start = new Uint32Array(columns * rows + 1);
  // The crowns' reach values are lattice bytes over 255: a byte holds each exactly.
  const reach = plants.some((plant) => plant.reach !== undefined)
    ? new Uint8Array(ordered.length)
    : undefined;
  ordered.forEach(({ plant, cell }, index) => {
    writePlacement(data, index * PLACEMENT_STRIDE, plant.candidate);
    model[index] = indexOf.get(plant.model) ?? 0;
    if (reach !== undefined)
      reach[index] = Math.round(Math.min(1, Math.max(0, plant.reach ?? 1)) * 255);
    start[cell + 1] = (start[cell + 1] as number) + 1;
  });
  for (let cell = 0; cell < columns * rows; cell++)
    start[cell + 1] = (start[cell + 1] as number) + (start[cell] as number);
  return {
    models,
    count: ordered.length,
    data,
    model,
    ...(reach !== undefined ? { reach } : {}),
    cell: NEAR_CELL,
    originX: bounds[0],
    originZ: bounds[1],
    columns,
    rows,
    start,
  };
}

/** Run the stepwise sampler to completion. */
export function sampleScatter(input: ScatterSampleInput): ScatterSample {
  const generator = sampleScatterSteps(input);
  for (;;) {
    const next = generator.next();
    if (next.done === true) return next.value;
  }
}

/**
 * `sampleScatterSteps`' placements alone: what every rule but a `crowns` rule places (those
 * plants are its `near`).
 */
export function* samplePlacementsSteps(
  input: ScatterSampleInput,
): Generator<WorldgenProgress, PlacementSet[], void> {
  return (yield* sampleScatterSteps(input)).placements;
}

/** `sampleScatter`'s placements alone; the `crowns` rules' plants are its `near`. */
export function samplePlacements(input: ScatterSampleInput): PlacementSet[] {
  return sampleScatter(input).placements;
}
