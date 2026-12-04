/**
 * Fitting a site: the largest rectangle for a map override, up to a preferred size, that stays
 * inside one block of the mapped city around a seed point. A host replacing "the block ahead" with
 * a park or a ride asks for it, previews it, and sets the override it describes.
 *
 * `fitSite(survey, request)` reads only a survey (survey.ts: ways, water, buildings, landmarks
 * and overrides in `[longitude, latitude]`), so it runs anywhere: a page, a worker, a test. It
 * works in meters about the seed (Web Mercator scaled to true meters there, the frame a map
 * override lays itself out in), in a frame turned to the site's heading: `u` along its front,
 * `w` from front to back.
 *
 * The algorithm:
 * 1. Orientation: square to the seed building (the sides of its minimum-area rectangle), or with
 *    no building to the nearest blocking way, choosing of the four the heading nearest
 *    `seed.heading`; with neither, `seed.heading` itself (default north).
 * 2. Hard obstacles: every blocking way as a capsule of its drawn half width plus the road or rail
 *    setback (footpaths only with `blocking.paths`, service roads unless `blocking.service` is
 *    false, tunnels never), water areas and waterways, landmarks (their extent, or a 15 m radius
 *    round the anchor) and other overrides, each grown by its setback.
 * 3. Growth: a small box at the seed building's middle (or the seed point) grows a step at a time
 *    on all four sides at once, so no side runs far down a narrow gap first, each side stopping
 *    where its sweep first touches an obstacle, toward the preferred size (the seed building's
 *    own extent when that is larger, never above `max`). Where one side of an axis stopped short,
 *    the other takes up what is left.
 * 4. Buildings: the rectangle may run over neighboring footprints, which the override clears. A
 *    footprint it covers by less than half is kept by the map edit, so the rectangle would stand
 *    in it: a side is pulled back until it leaves such a footprint alone (the side losing least
 *    area). Borderline shares (half, give or take two percent) count as kept.
 * 5. The answer: the rectangle as a `MapOverrideArea`, what it clears (`removes`, by the map
 *    edit's own rule, `mapOverrideClears`), the paths it would run over (`absorbs`), and every
 *    reason it cannot stand (`blockers`): an obstacle it touches, too small for `min`, ground
 *    steeper than `maxRelief`, or a survey not complete over it.
 *
 * Deterministic: the same survey and request give the same answer, with no randomness and no
 * clock. A block of a city (some 250 way segments and 400 footprints around the seed) takes about
 * a millisecond and a half, most of it the map edit's own clipping for `removes`.
 *
 * Related: survey.ts (the input), client/site-survey.ts (where a view's survey comes from),
 * client/earth-view.ts (`view.fitSite`), worldgen-earth's map-override-tile.ts
 * (`mapOverrideClears`, the rule `removes` follows) and map-overrides.ts (the override frame).
 *
 * Gotchas: a site never cuts a footprint it does not clear, but a footprint it clears may reach
 * past it: the map edit takes such a building whole. Building outlines are outer rings, so a
 * courtyard counts as covered. Islands inside a mapped water area count as water.
 */

import {
  mapOverrideClears,
  projectWgs84,
  resolveMapOverride,
  unprojectMercator,
} from '@bendyline/molen-worldgen-earth/kernel';
import type { EarthSurvey, EarthSurveyWayKind } from './survey';

/** Where a site starts: see {@link SiteFitRequest.seed}. */
export interface SiteFitSeed {
  /** The point the site grows from, `[longitude, latitude]`: where the player is pointing. */
  center: [longitude: number, latitude: number];
  /**
   * Compass heading the site's front (its -z side, as an override frame's) should face, radians:
   * toward the player, for one. The site squares itself to the block, taking the block's heading
   * nearest this one.
   */
  heading?: number;
  /**
   * A building id (from `survey.buildings` or `buildingAt`) to start from: the site starts as its
   * oriented box and is squared to it. Without it, the building holding `center`, if any.
   */
  building?: string;
}

/** Sizes in meters, `[width along the front, depth]`. */
export interface SiteFitSize {
  /** Smaller than this in either dimension, the site is refused (`small`). */
  min: [width: number, depth: number];
  /** What the site grows toward. */
  preferred: [width: number, depth: number];
  /** Never larger; at most 2000 m a side, as an override. */
  max: [width: number, depth: number];
}

/** Meters kept clear of each kind of obstacle: see {@link SITE_FIT_SETBACKS}. */
export interface SiteFitSetback {
  /** Beyond a road's or path's drawn edge. */
  road?: number;
  /** Beyond a railway's or runway's drawn edge. */
  rail?: number;
  /** From water's edge (an area's shore, a waterway's bank). */
  water?: number;
  /** From a landmark's extent. */
  landmark?: number;
  /** From another override's rectangle. */
  override?: number;
}

/** What to fit: see {@link fitSite}. */
export interface SiteFitRequest {
  seed: SiteFitSeed;
  size: SiteFitSize;
  /** Clearances, meters (defaults {@link SITE_FIT_SETBACKS}). */
  setback?: SiteFitSetback;
  /** Which ways a site may not run over, besides roads, railways and runways. */
  blocking?: {
    /** Footpaths, cycleways and steps (default false: a site may take them in; see `absorbs`). */
    paths?: boolean;
    /** Alleys, driveways and parking aisles (default true). */
    service?: boolean;
  };
  /** Most meters the ground may rise across the site; above it, `relief` refuses it. */
  maxRelief?: number;
  /** Ground height at a place, meters, for the relief check (`view.groundHeight` in a view). */
  groundHeight?: (latitude: number, longitude: number) => number | undefined;
  /** Meters `view.fitSite` surveys around the seed (default: enough for `size.max`, at most 500). */
  radius?: number;
}

/** What a blocker is: see {@link SiteFitBlocker}. */
export type SiteFitBlockerKind =
  | 'way'
  | 'water'
  | 'landmark'
  | 'override'
  | 'building'
  | 'relief'
  | 'incomplete'
  | 'small';

/**
 * A reason a site cannot stand: an obstacle it touches (`way`, `water`, `landmark`, `override`),
 * a mapped `building` it would cut without clearing, ground too steep (`relief`), a survey that is
 * not complete over it (`incomplete`), or too small for `size.min` (`small`, with `by` saying what
 * stopped it).
 */
export interface SiteFitBlocker {
  kind: SiteFitBlockerKind;
  /** The way's, building's, landmark's or override's id, when it has one. */
  id?: string;
  name?: string;
  /** A way's or water's map class. */
  class?: string;
  /** Meters from the seed's center to it (its drawn edge; 0 when the seed is on it). */
  distance?: number;
  /** For `small`: the kind of thing that stopped the site short. */
  by?: 'way' | 'water' | 'landmark' | 'override' | 'building';
}

/** A site's rectangle: exactly a map override's `area` (`MapOverrideArea`). */
export interface SiteFitArea {
  center: [longitude: number, latitude: number];
  /** Meters, `[width along the front, depth]`. */
  size: [width: number, depth: number];
  /** Compass heading the front faces, radians, 0 to 2π. */
  heading: number;
}

/** A way a site runs over without being blocked: see {@link SiteFit.absorbs}. */
export interface SiteFitAbsorbed {
  id?: string;
  kind: EarthSurveyWayKind;
  class: string;
  name?: string;
}

/** Ground heights sampled over a site, meters. */
export interface SiteFitRelief {
  min: number;
  max: number;
  mean: number;
  /** `max - min`. */
  range: number;
}

/** What {@link fitSite} found. */
export interface SiteFit {
  /** The site can stand: no blockers. */
  ok: boolean;
  /**
   * The rectangle fitted, also when it is blocked, so a host can draw it as such. Optional in the
   * type so later versions may leave it out where no rectangle can be placed at all.
   */
  area?: SiteFitArea;
  /**
   * Mapped buildings the override would clear, by the map edit's own rule (at least half inside
   * goes whole): "replaces 3 buildings". Ids as `survey.buildings` gives them.
   */
  removes: string[];
  /**
   * Footpaths (and service roads, with `blocking.service: false`) whose center line runs through
   * the site. Map overrides keep roads unless asked: give the override `clear: { roads: true }`
   * to take these away.
   */
  absorbs: SiteFitAbsorbed[];
  blockers: SiteFitBlocker[];
  /** The ground over the site, sampled on a 5 × 5 grid, with `groundHeight`. */
  relief?: SiteFitRelief;
}

/** Default clearances, meters: see {@link SiteFitSetback}. */
export const SITE_FIT_SETBACKS: {
  readonly road: number;
  readonly rail: number;
  readonly water: number;
  readonly landmark: number;
  readonly override: number;
} = { road: 2, rail: 6, water: 3, landmark: 10, override: 2 };

/** Largest side of a site, as of an override's rectangle. */
const MAX_SIDE = 2000;
/** Half the side of the box a site grows from, meters. */
const START = 0.25;
/** Meters a side stops short of what it touches. */
const GAP = 0.01;
/** Steps each half of the preferred size is grown in. */
const STEPS = 16;
/** A footprint covered by no more than this share is left alone; up to the rule's plus this, kept. */
const KEEP_SHARE = 0.01;
const BORDER_SHARE = 0.02;
/** The map edit's rule (mapOverrideClears), for choosing sides; `removes` asks the rule itself. */
const CLEAR_SHARE = 0.5;
/** Radius taken for a landmark the catalog gives no extent, meters. */
const LANDMARK_RADIUS = 15;
/** Meters from the seed a way is looked for to square the site to, without a seed building. */
const ALIGN_REACH = 60;
/** Tolerance of the final overlap test, meters. */
const TOUCH = 0.005;
const TAU = Math.PI * 2;

type P = [number, number];
type Box = [minU: number, minW: number, maxU: number, maxW: number];

interface Tag {
  kind: 'way' | 'water' | 'landmark' | 'override';
  id?: string;
  name?: string;
  class?: string;
}

/** A segment and the round-ended band `r` around it; `edge` is the drawn half width within it. */
interface Capsule {
  a: P;
  b: P;
  r: number;
  edge: number;
  tag: Tag;
  box: Box;
}

/** A solid area (water, a landmark's or an override's rectangle) as a ring. */
interface Solid {
  ring: P[];
  tag: Tag;
  box: Box;
}

interface Footprint {
  id: string;
  name?: string;
  /** Outer rings in the site's frame. */
  rings: P[][];
  area: number;
  box: Box;
  /** Outer rings as `[longitude, latitude]`, for the map edit's rule. */
  outlines: readonly (readonly [number, number])[][];
}

/** The site's rectangle in its frame, as each side's distance out from the start point. */
type Sides = [plusU: number, minusU: number, plusW: number, minusW: number];

function finite(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

function pair(value: unknown, what: string): [number, number] {
  if (!Array.isArray(value) || value.length !== 2 || !value.every(finite))
    throw new RangeError(`fitSite: ${what} must be [width, depth] in meters`);
  return [value[0] as number, value[1] as number];
}

function angleBetween(a: number, b: number): number {
  const d = (((a - b) % TAU) + TAU) % TAU;
  return d > Math.PI ? TAU - d : d;
}

function normalizeHeading(heading: number): number {
  const h = ((heading % TAU) + TAU) % TAU;
  return h >= TAU ? 0 : h;
}

function boxOf(points: readonly P[], grow = 0): Box {
  let minU = Infinity;
  let minW = Infinity;
  let maxU = -Infinity;
  let maxW = -Infinity;
  for (const [u, w] of points) {
    if (u < minU) minU = u;
    if (w < minW) minW = w;
    if (u > maxU) maxU = u;
    if (w > maxW) maxW = w;
  }
  return [minU - grow, minW - grow, maxU + grow, maxW + grow];
}

function boxesMeet(a: Box, b: Box): boolean {
  return a[0] <= b[2] && a[2] >= b[0] && a[1] <= b[3] && a[3] >= b[1];
}

function ringArea(ring: readonly P[]): number {
  let area = 0;
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i] as P;
    const b = ring[(i + 1) % ring.length] as P;
    area += a[0] * b[1] - b[0] * a[1];
  }
  return Math.abs(area) / 2;
}

function inRing(ring: readonly P[], u: number, w: number): boolean {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [ui, wi] = ring[i] as P;
    const [uj, wj] = ring[j] as P;
    if (wi > w !== wj > w && u < ((uj - ui) * (w - wi)) / (wj - wi) + ui) inside = !inside;
  }
  return inside;
}

function segmentDistance(p: P, a: P, b: P): number {
  const du = b[0] - a[0];
  const dw = b[1] - a[1];
  const length = du * du + dw * dw;
  const t =
    length > 0 ? Math.max(0, Math.min(1, ((p[0] - a[0]) * du + (p[1] - a[1]) * dw) / length)) : 0;
  return Math.hypot(p[0] - a[0] - t * du, p[1] - a[1] - t * dw);
}

/** Whether a segment runs through a box, by clipping it to the box (Liang-Barsky). */
function segmentMeetsBox(a: P, b: P, box: Box): boolean {
  let t0 = 0;
  let t1 = 1;
  const du = b[0] - a[0];
  const dw = b[1] - a[1];
  const edges: [number, number][] = [
    [-du, a[0] - box[0]],
    [du, box[2] - a[0]],
    [-dw, a[1] - box[1]],
    [dw, box[3] - a[1]],
  ];
  for (const [p, q] of edges) {
    if (p === 0) {
      if (q < 0) return false;
      continue;
    }
    const t = q / p;
    if (p < 0) {
      if (t > t1) return false;
      if (t > t0) t0 = t;
    } else {
      if (t < t0) return false;
      if (t < t1) t1 = t;
    }
  }
  return t0 <= t1;
}

/** Meters from a segment to a box: 0 when it runs through it. */
function segmentBoxDistance(a: P, b: P, box: Box): number {
  if (segmentMeetsBox(a, b, box)) return 0;
  const pointBox = (p: P): number =>
    Math.hypot(
      Math.max(box[0] - p[0], 0, p[0] - box[2]),
      Math.max(box[1] - p[1], 0, p[1] - box[3]),
    );
  let distance = Math.min(pointBox(a), pointBox(b));
  for (const corner of [
    [box[0], box[1]],
    [box[2], box[1]],
    [box[2], box[3]],
    [box[0], box[3]],
  ] as P[])
    distance = Math.min(distance, segmentDistance(corner, a, b));
  return distance;
}

/** The part of a ring inside a box (Sutherland-Hodgman), as its area. */
function areaInBox(ring: readonly P[], box: Box): number {
  let points: P[] = ring as P[];
  const clip = (axis: 0 | 1, bound: number, above: boolean): void => {
    const out: P[] = [];
    const inside = (p: P): boolean => (above ? p[axis] >= bound : p[axis] <= bound);
    for (let i = 0; i < points.length; i++) {
      const current = points[i] as P;
      const previous = points[(i + points.length - 1) % points.length] as P;
      const isIn = inside(current);
      if (isIn !== inside(previous)) {
        const t = (bound - previous[axis]) / (current[axis] - previous[axis]);
        out.push([
          previous[0] + t * (current[0] - previous[0]),
          previous[1] + t * (current[1] - previous[1]),
        ]);
      }
      if (isIn) out.push(current);
    }
    points = out;
  };
  clip(0, box[0], true);
  if (points.length > 0) clip(0, box[2], false);
  if (points.length > 0) clip(1, box[1], true);
  if (points.length > 0) clip(1, box[3], false);
  return points.length >= 3 ? ringArea(points) : 0;
}

/** Convex hull, counterclockwise (monotone chain). */
function hull(points: readonly P[]): P[] {
  const sorted = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  if (sorted.length < 3) return sorted;
  const cross = (o: P, a: P, b: P): number =>
    (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lower: P[] = [];
  for (const p of sorted) {
    while (
      lower.length >= 2 &&
      cross(lower[lower.length - 2] as P, lower[lower.length - 1] as P, p) <= 0
    )
      lower.pop();
    lower.push(p);
  }
  const upper: P[] = [];
  for (let i = sorted.length - 1; i >= 0; i--) {
    const p = sorted[i] as P;
    while (
      upper.length >= 2 &&
      cross(upper[upper.length - 2] as P, upper[upper.length - 1] as P, p) <= 0
    )
      upper.pop();
    upper.push(p);
  }
  return [...lower.slice(0, -1), ...upper.slice(0, -1)];
}

/**
 * The direction (radians, in the east/south plane) of the longer side of the smallest rectangle
 * around `points`, or undefined for fewer than two distinct points.
 */
function longSideAngle(points: readonly P[]): number | undefined {
  const outline = hull(points);
  if (outline.length < 2) return undefined;
  let best: { area: number; angle: number } | undefined;
  for (let i = 0; i < outline.length; i++) {
    const a = outline[i] as P;
    const b = outline[(i + 1) % outline.length] as P;
    const angle = Math.atan2(b[1] - a[1], b[0] - a[0]);
    if (!(Math.hypot(b[0] - a[0], b[1] - a[1]) > 1e-9)) continue;
    const c = Math.cos(angle);
    const s = Math.sin(angle);
    let minA = Infinity;
    let maxA = -Infinity;
    let minB = Infinity;
    let maxB = -Infinity;
    for (const [x, z] of outline) {
      const along = x * c + z * s;
      const across = -x * s + z * c;
      if (along < minA) minA = along;
      if (along > maxA) maxA = along;
      if (across < minB) minB = across;
      if (across > maxB) maxB = across;
    }
    const area = (maxA - minA) * (maxB - minB);
    if (best === undefined || area < best.area - 1e-9)
      best = { area, angle: maxA - minA >= maxB - minB ? angle : angle + Math.PI / 2 };
  }
  return best?.angle;
}

/** The heading of the four square to `angle` nearest `wanted`; with no wish, the one nearest north. */
function squareTo(angle: number, wanted: number | undefined): number {
  const candidates = [0, 1, 2, 3].map((quarter) =>
    normalizeHeading(angle + (quarter * Math.PI) / 2),
  );
  // With no wish, the front runs along the long side (two candidates), facing nearest north.
  const pool =
    wanted === undefined ? [candidates[0] as number, candidates[2] as number] : candidates;
  const target = wanted ?? 0;
  let best = pool[0] as number;
  for (const candidate of pool)
    if (angleBetween(candidate, target) < angleBetween(best, target) - 1e-12) best = candidate;
  return best;
}

/**
 * Fit a site for a map override inside one block around `request.seed`, from `survey` alone: see
 * the module comment for how. Deterministic. Throws a `RangeError` for sizes that are not
 * positive meters with `min` ≤ `max` ≤ 2000.
 */
export function fitSite(survey: EarthSurvey, request: SiteFitRequest): SiteFit {
  const min = pair(request.size?.min, 'size.min');
  const max = pair(request.size?.max, 'size.max');
  const preferredIn = pair(request.size?.preferred, 'size.preferred');
  for (const axis of [0, 1] as const) {
    if (!((min[axis] as number) > 0) || (min[axis] as number) > (max[axis] as number))
      throw new RangeError('fitSite: size.min must be positive and no larger than size.max');
    if ((max[axis] as number) > MAX_SIDE)
      throw new RangeError(`fitSite: size.max is at most ${MAX_SIDE} m a side`);
  }
  const preferred: [number, number] = [
    Math.min(max[0], Math.max(min[0], preferredIn[0])),
    Math.min(max[1], Math.max(min[1], preferredIn[1])),
  ];
  const setback = { ...SITE_FIT_SETBACKS };
  for (const key of Object.keys(setback) as (keyof typeof setback)[]) {
    const value = request.setback?.[key];
    if (value !== undefined) {
      if (!finite(value) || value < 0)
        throw new RangeError(`fitSite: setback.${key} must be meters, 0 or more`);
      setback[key] = value;
    }
  }
  const blocksPaths = request.blocking?.paths ?? false;
  const blocksService = request.blocking?.service ?? true;
  const [seedLongitude, seedLatitude] = request.seed.center;
  if (!finite(seedLongitude) || !finite(seedLatitude))
    throw new RangeError('fitSite: seed.center must be [longitude, latitude]');

  // Meters about the seed: Web Mercator scaled to true meters there, +x east, +z south.
  const [ox, oz] = projectWgs84(seedLongitude, seedLatitude);
  const k = 1 / Math.cos((seedLatitude * Math.PI) / 180);
  const local = ([longitude, latitude]: readonly [number, number]): P => {
    const [mx, mz] = projectWgs84(longitude, latitude);
    return [(mx - ox) / k, (mz - oz) / k];
  };
  const geographic = ([x, z]: P): [number, number] => {
    const [longitude, latitude] = unprojectMercator(ox + x * k, oz + z * k);
    return [longitude, latitude];
  };
  const seedPoint: P = [0, 0];

  // Footprints a site may take in: mapped buildings (an override's own stand in its rectangle).
  const footprints = survey.buildings
    .filter((hit) => hit.kind === 'building' && hit.override === undefined)
    .map((hit) => ({
      hit,
      rings: hit.outlines.filter((ring) => ring.length >= 3).map((ring) => ring.map(local)),
    }))
    .filter((entry) => entry.rings.length > 0);
  const seedBuilding =
    (request.seed.building !== undefined
      ? footprints.find((entry) => entry.hit.id === request.seed.building)
      : undefined) ??
    footprints
      .filter((entry) => entry.rings.some((ring) => inRing(ring, 0, 0)))
      .sort(
        (a, b) =>
          a.rings.reduce((sum, ring) => sum + ringArea(ring), 0) -
          b.rings.reduce((sum, ring) => sum + ringArea(ring), 0),
      )[0];

  // Ways in local meters, blocking or not.
  interface LocalWay {
    way: EarthSurvey['ways'][number];
    lines: P[][];
    blocks: boolean;
  }
  const ways: LocalWay[] = survey.ways.map((way) => ({
    way,
    lines: way.lines.map((line) => line.map(local)),
    blocks:
      way.tunnel !== true &&
      (way.kind !== 'path' || blocksPaths) &&
      (way.kind !== 'service' || blocksService),
  }));

  // 1. Orientation.
  let heading = request.seed.heading !== undefined ? normalizeHeading(request.seed.heading) : 0;
  if (seedBuilding !== undefined) {
    const angle = longSideAngle(seedBuilding.rings.flat());
    if (angle !== undefined) heading = squareTo(angle, request.seed.heading);
  } else {
    let nearest: { distance: number; angle: number } | undefined;
    for (const { lines, blocks } of ways) {
      if (!blocks) continue;
      for (const line of lines)
        for (let i = 1; i < line.length; i++) {
          const a = line[i - 1] as P;
          const b = line[i] as P;
          if (!(Math.hypot(b[0] - a[0], b[1] - a[1]) > 1e-6)) continue;
          const distance = segmentDistance(seedPoint, a, b);
          if (distance <= ALIGN_REACH && (nearest === undefined || distance < nearest.distance))
            nearest = { distance, angle: Math.atan2(b[1] - a[1], b[0] - a[0]) };
        }
    }
    if (nearest !== undefined) heading = squareTo(nearest.angle, request.seed.heading);
  }
  const axisU: P = [Math.cos(heading), Math.sin(heading)];
  const axisW: P = [-Math.sin(heading), Math.cos(heading)];

  // The start: the seed building's oriented box, or the seed point.
  let start: P = seedPoint;
  let extent: [number, number] = [0, 0];
  if (seedBuilding !== undefined) {
    const projected = seedBuilding.rings
      .flat()
      .map((p): P => [p[0] * axisU[0] + p[1] * axisU[1], p[0] * axisW[0] + p[1] * axisW[1]]);
    const box = boxOf(projected);
    const cu = (box[0] + box[2]) / 2;
    const cw = (box[1] + box[3]) / 2;
    start = [cu * axisU[0] + cw * axisW[0], cu * axisU[1] + cw * axisW[1]];
    extent = [box[2] - box[0], box[3] - box[1]];
  }
  const frame = (p: P): P => {
    const x = p[0] - start[0];
    const z = p[1] - start[1];
    return [x * axisU[0] + z * axisU[1], x * axisW[0] + z * axisW[1]];
  };
  const unframe = ([u, w]: P): P => [
    start[0] + u * axisU[0] + w * axisW[0],
    start[1] + u * axisU[1] + w * axisW[1],
  ];
  const seed = frame(seedPoint);
  const target: [number, number] = [
    Math.min(max[0], Math.max(preferred[0], extent[0])),
    Math.min(max[1], Math.max(preferred[1], extent[1])),
  ];

  // 2. Hard obstacles, in the site's frame.
  const capsules: Capsule[] = [];
  const solids: Solid[] = [];
  const tagParts = new Map<Tag, { capsules: Capsule[]; solids: Solid[] }>();
  const partsOf = (tag: Tag): { capsules: Capsule[]; solids: Solid[] } => {
    let parts = tagParts.get(tag);
    if (parts === undefined) {
      parts = { capsules: [], solids: [] };
      tagParts.set(tag, parts);
    }
    return parts;
  };
  const addCapsule = (a: P, b: P, r: number, edge: number, tag: Tag): void => {
    const capsule: Capsule = { a, b, r, edge, tag, box: boxOf([a, b], r) };
    capsules.push(capsule);
    partsOf(tag).capsules.push(capsule);
  };
  const addLine = (line: readonly P[], r: number, edge: number, tag: Tag): void => {
    const framed = line.map(frame);
    if (framed.length === 1) addCapsule(framed[0] as P, framed[0] as P, r, edge, tag);
    for (let i = 1; i < framed.length; i++)
      addCapsule(framed[i - 1] as P, framed[i] as P, r, edge, tag);
  };
  const addSolid = (ringLocal: readonly P[], margin: number, tag: Tag): void => {
    const ring = ringLocal.map(frame);
    if (ring.length < 3) return;
    const solid: Solid = { ring, tag, box: boxOf(ring) };
    solids.push(solid);
    partsOf(tag).solids.push(solid);
    // The margin round it: its edges as bands of that width.
    if (margin > 0)
      for (let i = 0; i < ring.length; i++)
        addCapsule(ring[i] as P, ring[(i + 1) % ring.length] as P, margin, 0, tag);
  };
  for (const { way, lines, blocks } of ways) {
    if (!blocks) continue;
    const tag: Tag = {
      kind: 'way',
      ...(way.id !== undefined ? { id: way.id } : {}),
      ...(way.name !== undefined ? { name: way.name } : {}),
      class: way.subclass ?? way.class,
    };
    const edge = Math.max(0, way.width) / 2;
    const clear = way.kind === 'rail' || way.kind === 'runway' ? setback.rail : setback.road;
    for (const line of lines) addLine(line, edge + clear, edge, tag);
  }
  for (const water of survey.water) {
    const tag: Tag = {
      kind: 'water',
      ...(water.class !== undefined ? { class: water.class } : {}),
    };
    for (const outline of water.outlines ?? []) addSolid(outline.map(local), setback.water, tag);
    const edge = Math.max(0, water.width ?? 0) / 2;
    for (const line of water.lines ?? []) addLine(line.map(local), edge + setback.water, edge, tag);
  }
  for (const landmark of survey.landmarks) {
    const tag: Tag = {
      kind: 'landmark',
      id: landmark.id,
      ...(landmark.title !== undefined ? { name: landmark.title } : {}),
    };
    if (landmark.bounds !== undefined) {
      const [west, south, east, north] = landmark.bounds;
      addSolid(
        [local([west, north]), local([east, north]), local([east, south]), local([west, south])],
        setback.landmark,
        tag,
      );
    } else {
      const anchor = frame(local(landmark.anchor));
      addCapsule(anchor, anchor, LANDMARK_RADIUS + setback.landmark, LANDMARK_RADIUS, tag);
    }
  }
  for (const override of survey.overrides) {
    const tag: Tag = { kind: 'override', id: override.id };
    addSolid(override.ring.map(local), setback.override, tag);
  }

  // Footprints in the site's frame.
  const buildings: Footprint[] = footprints.map(({ hit, rings }) => {
    const framed = rings.map((ring) => ring.map(frame));
    return {
      id: hit.id,
      ...(hit.name !== undefined ? { name: hit.name } : {}),
      rings: framed,
      area: framed.reduce((sum, ring) => sum + ringArea(ring), 0),
      box: boxOf(framed.flat()),
      outlines: hit.outlines.filter((ring) => ring.length >= 3),
    };
  });

  // 3. Growth. Sides are distances out from the start point: +u, -u, +w, -w.
  const sides: Sides = [START, START, START, START];
  const rectOf = (s: Sides): Box => [-s[1], -s[3], s[0], s[2]];
  /** The sweep of one side: along its outward direction, across the rectangle's other axis. */
  const sweep = (side: number, from: number, to: number): { at: number; tag?: Tag } => {
    const swap = side >= 2;
    const sign = side % 2 === 0 ? 1 : -1;
    const band: [number, number] = swap ? [-sides[1], sides[0]] : [-sides[3], sides[2]];
    const along = (p: P): number => sign * (swap ? p[1] : p[0]);
    const across = (p: P): number => (swap ? p[0] : p[1]);
    let best = Infinity;
    let tag: Tag | undefined;
    const reach = (box: Box): boolean => {
      const a0 = swap ? (sign > 0 ? box[1] : -box[3]) : sign > 0 ? box[0] : -box[2];
      const a1 = swap ? (sign > 0 ? box[3] : -box[1]) : sign > 0 ? box[2] : -box[0];
      const c0 = swap ? box[0] : box[1];
      const c1 = swap ? box[2] : box[3];
      return c1 >= band[0] && c0 <= band[1] && a1 >= from && a0 <= Math.min(to, best);
    };
    const edge = (p: P, q: P, owner: Tag): void => {
      let ta = 0;
      let tb = 1;
      const pa = across(p);
      const qa = across(q);
      if (pa === qa) {
        if (pa < band[0] || pa > band[1]) return;
      } else {
        const t0 = (band[0] - pa) / (qa - pa);
        const t1 = (band[1] - pa) / (qa - pa);
        ta = Math.max(0, Math.min(t0, t1));
        tb = Math.min(1, Math.max(t0, t1));
        if (ta > tb) return;
      }
      const pl = along(p);
      const ql = along(q);
      const la = pl + ta * (ql - pl);
      const lb = pl + tb * (ql - pl);
      if (Math.max(la, lb) < from) return;
      const hit = Math.min(la, lb) >= from ? Math.min(la, lb) : from;
      if (hit < best) {
        best = hit;
        tag = owner;
      }
    };
    const disk = (center: P, r: number, owner: Tag): void => {
      const cc = across(center);
      const d = cc < band[0] ? band[0] - cc : cc > band[1] ? cc - band[1] : 0;
      if (d > r) return;
      const half = Math.sqrt(r * r - d * d);
      const cl = along(center);
      if (cl + half < from) return;
      const hit = Math.max(from, cl - half);
      if (hit < best) {
        best = hit;
        tag = owner;
      }
    };
    for (const capsule of capsules) {
      if (!reach(capsule.box)) continue;
      const { a, b, r } = capsule;
      disk(a, r, capsule.tag);
      disk(b, r, capsule.tag);
      const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (length > 1e-9) {
        const nu = (-(b[1] - a[1]) / length) * r;
        const nw = ((b[0] - a[0]) / length) * r;
        const quad: P[] = [
          [a[0] + nu, a[1] + nw],
          [b[0] + nu, b[1] + nw],
          [b[0] - nu, b[1] - nw],
          [a[0] - nu, a[1] - nw],
        ];
        for (let i = 0; i < 4; i++) edge(quad[i] as P, quad[(i + 1) % 4] as P, capsule.tag);
      }
    }
    for (const solid of solids) {
      if (!reach(solid.box)) continue;
      const { ring } = solid;
      for (let i = 0; i < ring.length; i++)
        edge(ring[i] as P, ring[(i + 1) % ring.length] as P, solid.tag);
    }
    return best <= to ? { at: best, ...(tag !== undefined ? { tag } : {}) } : { at: Infinity };
  };

  const stops: (Tag | { kind: 'building'; id: string; name?: string } | undefined)[] = [
    undefined,
    undefined,
    undefined,
    undefined,
  ];
  const touching = (rect: Box): Tag[] => {
    const found = new Set<Tag>();
    const inner: Box = [rect[0] + TOUCH, rect[1] + TOUCH, rect[2] - TOUCH, rect[3] - TOUCH];
    if (!(inner[0] < inner[2] && inner[1] < inner[3])) return [];
    for (const capsule of capsules)
      if (
        !found.has(capsule.tag) &&
        boxesMeet(capsule.box, inner) &&
        segmentBoxDistance(capsule.a, capsule.b, inner) < capsule.r
      )
        found.add(capsule.tag);
    for (const solid of solids) {
      if (found.has(solid.tag) || !boxesMeet(solid.box, inner)) continue;
      const { ring } = solid;
      let meets = inRing(ring, (inner[0] + inner[2]) / 2, (inner[1] + inner[3]) / 2);
      for (let i = 0; !meets && i < ring.length; i++)
        meets = segmentMeetsBox(ring[i] as P, ring[(i + 1) % ring.length] as P, inner);
      if (meets) found.add(solid.tag);
    }
    return [...found];
  };

  const half: [number, number, number, number] = [
    target[0] / 2,
    target[0] / 2,
    target[1] / 2,
    target[1] / 2,
  ];
  if (touching(rectOf(sides)).length === 0) {
    const done = [false, false, false, false];
    const step = (side: number): number => Math.max(0.5, (half[side] as number) / STEPS);
    // Front first, then round: right, back, left.
    const order = [3, 0, 2, 1];
    for (let round = 0; round < STEPS * 4 + 8; round++) {
      let moved = false;
      for (const side of order) {
        if (done[side]) continue;
        const position = sides[side] as number;
        const want = Math.min(half[side] as number, position + step(side));
        if (!(want > position + 1e-9)) {
          done[side] = true;
          continue;
        }
        const hit = sweep(side, position, want);
        if (hit.at < want) {
          sides[side] = Math.max(position, hit.at - GAP);
          stops[side] = hit.tag;
          done[side] = true;
        } else {
          sides[side] = want;
          if (want >= (half[side] as number) - 1e-9) done[side] = true;
        }
        moved = true;
      }
      if (!moved) break;
    }
    // Where one side of an axis stopped short, the other takes up the rest.
    for (const [first, second, total] of [
      [0, 1, target[0]],
      [3, 2, target[1]],
    ] as const) {
      for (const side of [first, second]) {
        const length = (sides[first] as number) + (sides[second] as number);
        if (length >= total - 1e-6 || stops[side] !== undefined) continue;
        const position = sides[side] as number;
        const want = position + (total - length);
        const hit = sweep(side, position, want);
        if (hit.at < want) {
          sides[side] = Math.max(position, hit.at - GAP);
          stops[side] = hit.tag;
        } else sides[side] = want;
      }
    }
  }

  // 4. Footprints the rectangle would cut without clearing: a side comes back off each.
  const shareOf = (building: Footprint, s: Sides): number => {
    const rect = rectOf(s);
    if (!boxesMeet(building.box, rect) || !(building.area > 0)) return 0;
    let inside = 0;
    for (const ring of building.rings) inside += areaInBox(ring, rect);
    return inside / building.area;
  };
  const kept = (share: number): boolean => share > KEEP_SHARE && share < CLEAR_SHARE + BORDER_SHARE;
  const uncleared: Footprint[] = [];
  const settled = new Set<Footprint>();
  for (let round = 0; round < 4 * buildings.length + 4; round++) {
    const cut = buildings.find((b) => !settled.has(b) && kept(shareOf(b, sides)));
    if (cut === undefined) break;
    let best: { side: number; position: number; loss: number } | undefined;
    for (let side = 0; side < 4; side++) {
      const position = sides[side] as number;
      const trial: Sides = [...sides];
      trial[side] = START;
      if (shareOf(cut, trial) > KEEP_SHARE) continue;
      let low = START;
      let high = position;
      for (let i = 0; i < 24; i++) {
        const middle = (low + high) / 2;
        trial[side] = middle;
        if (shareOf(cut, trial) <= KEEP_SHARE) low = middle;
        else high = middle;
      }
      const across =
        side < 2
          ? (sides[2] as number) + (sides[3] as number)
          : (sides[0] as number) + (sides[1] as number);
      const loss = (position - low) * across;
      if (best === undefined || loss < best.loss - 1e-9) best = { side, position: low, loss };
    }
    if (best === undefined) {
      settled.add(cut);
      uncleared.push(cut);
      continue;
    }
    sides[best.side] = best.position;
    stops[best.side] = {
      kind: 'building',
      id: cut.id,
      ...(cut.name !== undefined ? { name: cut.name } : {}),
    };
  }

  // 5. The answer.
  const rect = rectOf(sides);
  const size: [number, number] = [sides[0] + sides[1], sides[2] + sides[3]];
  const middle = unframe([(sides[0] - sides[1]) / 2, (sides[2] - sides[3]) / 2]);
  const area: SiteFitArea = { center: geographic(middle), size, heading };
  const blockers: SiteFitBlocker[] = [];
  const distanceTo = (tag: Tag): number => {
    const parts = tagParts.get(tag);
    let distance = Infinity;
    for (const capsule of parts?.capsules ?? [])
      distance = Math.min(distance, segmentDistance(seed, capsule.a, capsule.b) - capsule.edge);
    for (const solid of parts?.solids ?? []) {
      if (inRing(solid.ring, seed[0], seed[1])) return 0;
      for (let i = 0; i < solid.ring.length; i++)
        distance = Math.min(
          distance,
          segmentDistance(seed, solid.ring[i] as P, solid.ring[(i + 1) % solid.ring.length] as P),
        );
    }
    return Math.max(0, distance);
  };
  const describe = (tag: Tag): Omit<SiteFitBlocker, 'kind'> => ({
    ...(tag.id !== undefined ? { id: tag.id } : {}),
    ...(tag.name !== undefined ? { name: tag.name } : {}),
    ...(tag.class !== undefined ? { class: tag.class } : {}),
    distance: distanceTo(tag),
  });
  for (const tag of touching(rect)) blockers.push({ kind: tag.kind, ...describe(tag) });
  for (const building of uncleared)
    blockers.push({
      kind: 'building',
      id: building.id,
      ...(building.name !== undefined ? { name: building.name } : {}),
    });
  for (const [axis, pairOfSides] of [
    [0, [0, 1]],
    [1, [2, 3]],
  ] as const) {
    if (size[axis] >= min[axis] - 1e-6) continue;
    // The nearer stop of the two sides is what kept the site small.
    const stop = pairOfSides
      .filter((side) => stops[side] !== undefined)
      .sort((a, b) => (sides[a] as number) - (sides[b] as number))
      .map((side) => stops[side])[0];
    blockers.push({
      kind: 'small',
      ...(stop === undefined
        ? {}
        : stop.kind === 'building'
          ? {
              by: 'building' as const,
              id: stop.id,
              ...(stop.name !== undefined ? { name: stop.name } : {}),
            }
          : { by: stop.kind, ...describe(stop) }),
    });
  }
  // The survey must reach over the site and hold everything there.
  const surveyCenter = local(survey.center);
  const corners = [
    [rect[0], rect[1]],
    [rect[2], rect[1]],
    [rect[2], rect[3]],
    [rect[0], rect[3]],
  ].map((corner) => unframe(corner as P));
  const beyond = corners.some(
    ([x, z]) =>
      Math.abs(x - surveyCenter[0]) > survey.radius ||
      Math.abs(z - surveyCenter[1]) > survey.radius,
  );
  let incomplete = !survey.complete || beyond;

  let relief: SiteFitRelief | undefined;
  if (request.groundHeight !== undefined) {
    const heights: number[] = [];
    let missing = false;
    for (let i = 0; i <= 4; i++)
      for (let j = 0; j <= 4; j++) {
        const u = rect[0] + ((rect[2] - rect[0]) * i) / 4;
        const w = rect[1] + ((rect[3] - rect[1]) * j) / 4;
        const [longitude, latitude] = geographic(unframe([u, w]));
        const height = request.groundHeight(latitude, longitude);
        if (finite(height)) heights.push(height);
        else missing = true;
      }
    if (heights.length > 0) {
      const low = Math.min(...heights);
      const high = Math.max(...heights);
      relief = {
        min: low,
        max: high,
        mean: heights.reduce((sum, height) => sum + height, 0) / heights.length,
        range: high - low,
      };
    }
    if (request.maxRelief !== undefined) {
      if (missing) incomplete = true;
      else if (relief !== undefined && relief.range > request.maxRelief)
        blockers.push({ kind: 'relief' });
    }
  }
  if (incomplete) blockers.push({ kind: 'incomplete' });

  // What it clears, by the map edit's own rule, in Web Mercator meters about the seed.
  const removes: string[] = [];
  let ring: (readonly [number, number])[] | undefined;
  try {
    ring = resolveMapOverride({ id: 'site', area }).ring.map(([x, z]): [number, number] => [
      x - ox,
      z - oz,
    ]);
  } catch {
    // A degenerate rectangle (smaller than a meter) clears nothing.
  }
  if (ring !== undefined)
    for (const building of buildings) {
      if (!boxesMeet(building.box, rect)) continue;
      const polygons = building.outlines.map((outline) => ({
        outer: outline.map(([longitude, latitude]): [number, number] => {
          const [mx, mz] = projectWgs84(longitude, latitude);
          return [mx - ox, mz - oz];
        }),
      }));
      if (mapOverrideClears(polygons, [ring])) removes.push(building.id);
    }

  const absorbs: SiteFitAbsorbed[] = [];
  for (const { way, lines, blocks } of ways) {
    if (blocks || way.tunnel === true) continue;
    const through = lines.some((line) => {
      const framed = line.map(frame);
      for (let i = 1; i < framed.length; i++)
        if (segmentMeetsBox(framed[i - 1] as P, framed[i] as P, rect)) return true;
      return false;
    });
    if (through)
      absorbs.push({
        ...(way.id !== undefined ? { id: way.id } : {}),
        kind: way.kind,
        class: way.subclass ?? way.class,
        ...(way.name !== undefined ? { name: way.name } : {}),
      });
  }

  return {
    ok: blockers.length === 0,
    area,
    removes,
    absorbs,
    blockers,
    ...(relief !== undefined ? { relief } : {}),
  };
}
