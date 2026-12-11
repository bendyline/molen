/**
 * Tower setbacks and finished tower tops: what keeps a generated skyline from reading as a field
 * of straight extrusions with bare lids.
 *
 * **Setbacks.** A style's `massing.setbacks` step a flat-roofed building in where it is tall
 * enough: each stage stands on the one below, its outline moved in by the step's inset with
 * `insetSoundly` (roofs.ts), so any outline steps, not just rectangles. A step whose inset would
 * fold the outline, leave too little of it, or a tower too thin to stand is skipped, and so is
 * every step above it. `planSetbacks` chooses the stages from the outline alone; `setbackHeights`
 * snaps each to a floor line of the building's final storey grid, so a step never cuts a row of
 * windows. The total height stays the mapped or recipe height: only the plan narrows.
 *
 * **Tops.** A flat-roofed building at least {@link TOWER_TOP_MIN_HEIGHT} tall gets a top inside
 * its parapet: a screened plant enclosure, a mechanical penthouse with plant on it, a stepped
 * crown of insets, or a penthouse under a spire stub. `planTowerTop` draws the form and sizes from
 * the building's seed, footprint and height alone, so every detail tier plans the same top and a
 * tower keeps its silhouette at every distance. `buildTowerTop` emits it: boxes and tiers in the
 * wall and roof slots at every tier (they survive the far levels' structural keep-list), louvres
 * and copings in trim only at full detail, and the spire, a thin part, only at tiers 0 and 1.
 *
 * Usage: `generateBuilding` (building.ts) plans both before the roof, reserves the top's `body`
 * inside a mapped height, so the top of the plant room is the mapped top (a spire may stand above
 * it, as an antenna would), then builds stages, ledges and the top at the final eave. Roof props
 * keep clear of the top through `TowerTopPlan.keepOut`.
 *
 * Related files: building.ts (integration), roofs.ts (`insetSoundly`, `buildFlatRoof`),
 * walls.ts (`buildWalls`), props.ts (`PropContext.keepOut`), facade.ts (`FacadeInput.from`).
 *
 * Gotchas: setbacks skip courtyards, cut pieces, building parts and party walls (an inset there
 * would open a gap against the neighbour or the other piece). Rings are world X/Z; boxes are
 * planned in the footprint frame, so they stand square to the building.
 */

import { type Frame, toLocal, toWorld } from './footprint';
import {
  distancePointToRing,
  ensureOrientation,
  pointInRing,
  ringBounds,
  ringCentroid,
  ringSignedArea,
} from './geometry2d';
import type { MeshBufferBuilder } from './mesh-buffers';
import { insetSoundly, type RoofSurface } from './roofs';
import { pickWeighted, sampleRange, unit01 } from './seed';
import type { RGB, Vec2, Vec3 } from './types';
import { buildWalls, type WallSurface, type WallUv } from './walls';

/** Lowest wall height (meters above the wall base) whose flat roof gets a finished top. */
export const TOWER_TOP_MIN_HEIGHT = 28;
/** Narrowest an upper stage may be after its setbacks, meters across the footprint frame. */
const MIN_STAGE_WIDTH = 6;
/** Least share of the footprint's area an upper stage keeps. */
const MIN_STAGE_AREA_SHARE = 0.25;
/** Floors a stage must keep above its step, and a podium below its first step. */
const MIN_STAGE_FLOORS = 2;
/** Most of the wall height a top's body takes, so short towers keep most of their floors. */
const MAX_BODY_SHARE = 0.22;

/** One of a style's `massing.setbacks`. */
export interface SetbackSpec {
  aboveHeight: number;
  inset: number;
}

/** The stages of a stepped building: the footprint first, then each inset stage above it. */
export interface SetbackPlan {
  /** World rings, `rings[0]` the footprint; each is inside the one before. */
  rings: Vec2[][];
  /** Requested step heights above the wall base, meters; `above[0]` is 0. */
  above: number[];
}

/** The footprint frame's width and depth of a world ring. */
function frameExtent(ring: readonly Vec2[], frame: Frame): [number, number] {
  const bounds = ringBounds(ring.map((point) => toLocal(frame, point)));
  return [bounds[2] - bounds[0], bounds[3] - bounds[1]];
}

/**
 * The stages a style's setbacks give a building of this footprint and wall height, or undefined
 * when none applies. Steps apply lowest first; the first that cannot (too high for two floors
 * above it, or an inset that does not leave a sound, wide enough stage) ends the stepping.
 */
export function planSetbacks(
  outline: readonly Vec2[],
  holes: readonly (readonly Vec2[])[],
  setbacks: readonly SetbackSpec[],
  frame: Frame,
  height: number,
  floorHeight: number,
): SetbackPlan | undefined {
  if (holes.length > 0 || setbacks.length === 0 || !(floorHeight > 0)) return undefined;
  const sorted = setbacks
    .filter((step) => step.inset >= 0.5)
    .sort((a, b) => a.aboveHeight - b.aboveHeight);
  const area = Math.abs(ringSignedArea(outline));
  const rings: Vec2[][] = [outline.map((point): Vec2 => [point[0], point[1]])];
  const above: number[] = [0];
  let inset = 0;
  for (const step of sorted) {
    const previous = above[above.length - 1] as number;
    if (step.aboveHeight < previous + MIN_STAGE_FLOORS * floorHeight) continue;
    if (height - step.aboveHeight < MIN_STAGE_FLOORS * floorHeight + 1) break;
    const next = inset + step.inset;
    const sound = insetSoundly(outline, [], next);
    if (sound === undefined) break;
    if (Math.abs(ringSignedArea(sound.outer)) < area * MIN_STAGE_AREA_SHARE) break;
    const [width, depth] = frameExtent(sound.outer, frame);
    if (Math.min(width, depth) < MIN_STAGE_WIDTH) break;
    rings.push(sound.outer);
    above.push(step.aboveHeight);
    inset = next;
  }
  return rings.length > 1 ? { rings, above } : undefined;
}

/**
 * Absolute heights of each stage above the first, snapped to floor lines of the storey grid that
 * starts at `wallBase` (a ground floor, then floors), each a floor above the step below and a
 * floor below the eave where the grid allows.
 */
export function setbackHeights(
  plan: SetbackPlan,
  wallBase: number,
  eave: number,
  groundFloorHeight: number,
  floorHeight: number,
): number[] {
  const heights: number[] = [];
  const fh = Math.max(0.5, floorHeight);
  for (let stage = 1; stage < plan.rings.length; stage++) {
    const wanted = plan.above[stage] as number;
    const line = Math.max(1, Math.round((wanted - groundFloorHeight) / fh) + 1);
    let y = wallBase + groundFloorHeight + (line - 1) * fh;
    const below = heights[heights.length - 1] ?? wallBase;
    const lowest = below + (heights.length === 0 ? groundFloorHeight : fh);
    if (y < lowest) y = lowest;
    if (y > eave - fh) y = eave - fh;
    // A squeezed grid (a mapped height that fits fewer floors than planned) still steps upward.
    y = Math.min(eave - 0.5, Math.max(y, below + 0.5));
    heights.push(y);
  }
  return heights;
}

/** A top's form; see {@link planTowerTop}. */
export type TowerTopForm = 'plant' | 'penthouse' | 'stepped' | 'spire';

/** A box of a top, in the footprint frame, heights above the eave. */
export interface TowerTopBox {
  at: Vec2;
  hu: number;
  hv: number;
  y0: number;
  y1: number;
  /** A plant screen (louvred, a shade darker than the walls), else a solid penthouse. */
  screen: boolean;
}

export interface TowerTopPlan {
  form: TowerTopForm;
  boxes: TowerTopBox[];
  /** A stepped crown's tiers: world rings, heights above the eave. */
  tiers: Array<{ ring: Vec2[]; y0: number; y1: number }>;
  /** A spire stub standing on the body, in the footprint frame. */
  spire?: { at: Vec2; radius: number; y0: number; height: number };
  /** Height of the body (boxes and tiers) above the eave: what a mapped height contains. */
  body: number;
  /** World rings roof props keep out of. */
  keepOut: Vec2[][];
}

export interface TowerTopRequest {
  /** The roof the top stands on (the top stage's outline), world X/Z. */
  roof: readonly Vec2[];
  frame: Frame;
  /**
   * Height of the roof above the ground, meters: the wall height, plus the minimum height of a
   * building part standing on another. It decides whether there is a top and which form.
   */
  height: number;
  floorHeight: number;
  /** Thickness of the roof's parapet, 0 without one. */
  parapet: number;
  salt: number;
  /**
   * Tallest body allowed, meters, on top of the share of `height`: a part raised on another has
   * a short wall of its own, and its top must leave it floors.
   */
  bodyLimit?: number;
}

/** Weights of plant, penthouse, stepped and spire for a wall height. */
function formWeights(height: number): readonly number[] {
  if (height < 45) return [1, 0, 0, 0];
  if (height < 90) return [0.5, 0.27, 0.23, 0];
  return [0.3, 0.24, 0.3, 0.16];
}

/** The largest box near `centre` with these half extents (shrunk as needed) clear inside `local`. */
function fitBox(
  local: readonly Vec2[],
  centre: Vec2,
  hu: number,
  hv: number,
  margin: number,
): { at: Vec2; hu: number; hv: number } | undefined {
  let a = hu;
  let b = hv;
  for (let attempt = 0; attempt < 6; attempt++, a *= 0.8, b *= 0.8) {
    if (a < 1.4 || b < 1.4) return undefined;
    const corners: Vec2[] = [
      [centre[0] - a, centre[1] - b],
      [centre[0] + a, centre[1] - b],
      [centre[0] + a, centre[1] + b],
      [centre[0] - a, centre[1] + b],
    ];
    if (!corners.every((c) => pointInRing(c, local) && distancePointToRing(c, local) >= margin))
      continue;
    // A notch of a concave roof can reach in between the corners: none of its points may.
    const notch = local.some(
      (p) =>
        p[0] > centre[0] - a - margin &&
        p[0] < centre[0] + a + margin &&
        p[1] > centre[1] - b - margin &&
        p[1] < centre[1] + b + margin,
    );
    if (!notch) return { at: centre, hu: a, hv: b };
  }
  return undefined;
}

/** Grid steps across the plan when looking for its most interior point. */
const INTERIOR_GRID = 9;

/**
 * The point of a grid over the plan farthest inside it: on an L or a notched plan, the middle of
 * its thickest leg, where the middle of the bounds and the centroid sit by the inner corner.
 */
function deepestPoint(local: readonly Vec2[], bounds: readonly number[]): Vec2 | undefined {
  const [u0, v0, u1, v1] = bounds as [number, number, number, number];
  let best: Vec2 | undefined;
  let depth = 0;
  for (let i = 1; i < INTERIOR_GRID; i++) {
    for (let j = 1; j < INTERIOR_GRID; j++) {
      const point: Vec2 = [
        u0 + ((u1 - u0) * i) / INTERIOR_GRID,
        v0 + ((v1 - v0) * j) / INTERIOR_GRID,
      ];
      if (!pointInRing(point, local)) continue;
      const d = distancePointToRing(point, local);
      if (d > depth) {
        depth = d;
        best = point;
      }
    }
  }
  return best;
}

/**
 * A box fitted at the seeded spot, the plan's middle, its centroid or its most interior point,
 * whichever fits first.
 */
function placeBox(
  local: readonly Vec2[],
  hu: number,
  hv: number,
  margin: number,
  shift: number,
): { at: Vec2; hu: number; hv: number } | undefined {
  const bounds = ringBounds(local);
  const [u0, v0, u1, v1] = bounds;
  const middle: Vec2 = [(u0 + u1) / 2, (v0 + v1) / 2];
  const along = u1 - u0 >= v1 - v0;
  const room = Math.max(0, (along ? (u1 - u0) / 2 - hu : (v1 - v0) / 2 - hv) - margin);
  const shifted: Vec2 = along
    ? [middle[0] + shift * room * 0.6, middle[1]]
    : [middle[0], middle[1] + shift * room * 0.6];
  for (const centre of [shifted, middle, ringCentroid(local)]) {
    const box = fitBox(local, centre, hu, hv, margin);
    if (box !== undefined) return box;
  }
  const deepest = deepestPoint(local, bounds);
  return deepest !== undefined ? fitBox(local, deepest, hu, hv, margin) : undefined;
}

function boxRing(frame: Frame, box: { at: Vec2; hu: number; hv: number }, grow = 0): Vec2[] {
  const { at, hu, hv } = box;
  return (
    [
      [at[0] - hu - grow, at[1] - hv - grow],
      [at[0] + hu + grow, at[1] - hv - grow],
      [at[0] + hu + grow, at[1] + hv + grow],
      [at[0] - hu - grow, at[1] + hv + grow],
    ] as Vec2[]
  ).map((point) => toWorld(frame, point));
}

/**
 * The top a flat roof at least {@link TOWER_TOP_MIN_HEIGHT} up should have, or undefined when the
 * roof is too small for one. Depends on the roof, frame, height and seed only, never the tier.
 */
export function planTowerTop(request: TowerTopRequest): TowerTopPlan | undefined {
  const { frame, height, floorHeight, salt } = request;
  if (!(height >= TOWER_TOP_MIN_HEIGHT)) return undefined;
  const local = request.roof.map((point) => toLocal(frame, point));
  const [u0, v0, u1, v1] = ringBounds(local);
  const width = u1 - u0;
  const depth = v1 - v0;
  const margin = Math.max(1.4, request.parapet + 1.1);
  if (Math.min(width, depth) < 2 * margin + 3) return undefined;
  const fh = Math.max(2.8, Math.min(5, floorHeight));
  const maxBody = Math.min(height * MAX_BODY_SHARE, request.bodyLimit ?? Number.POSITIVE_INFINITY);
  if (maxBody < 2) return undefined;
  const shift = unit01(salt, 9) * 2 - 1;
  let form = (['plant', 'penthouse', 'stepped', 'spire'] as const)[
    pickWeighted(unit01(salt, 0), formWeights(height))
  ] as TowerTopForm;
  const plan: TowerTopPlan = { form, boxes: [], tiers: [], body: 0, keepOut: [] };

  if (form === 'stepped') {
    // Tiers of the roof's own outline, each inset a share of the plan: an Art Deco or
    // postmodern crown on any shape. Too thin a plan for a tier falls back to plant.
    const step = Math.max(
      1.5,
      Math.min(width, depth) * sampleRange({ min: 0.1, max: 0.15 }, unit01(salt, 1)),
    );
    const count = unit01(salt, 2) < 0.55 ? 2 : 3;
    const tierHeight = fh * sampleRange({ min: 0.9, max: 1.35 }, unit01(salt, 3));
    let y = 0;
    for (let tier = 0; tier < count; tier++) {
      if (y + tierHeight > maxBody) break;
      const inset = insetSoundly(request.roof, [], margin + tier * step);
      if (inset === undefined) break;
      const [w, d] = frameExtent(inset.outer, frame);
      if (Math.min(w, d) < 3) break;
      plan.tiers.push({ ring: inset.outer, y0: y, y1: y + tierHeight });
      y += tierHeight;
    }
    if (plan.tiers.length === 0) form = plan.form = 'plant';
    else {
      plan.body = y;
      plan.keepOut.push((plan.tiers[0] as { ring: Vec2[] }).ring);
      const last = plan.tiers[plan.tiers.length - 1] as { ring: Vec2[] };
      // The tallest stepped crowns end in a spire stub.
      if (height >= 120 && unit01(salt, 4) < 0.4) {
        const lastLocal = last.ring.map((point) => toLocal(frame, point));
        const [a0, b0, a1, b1] = ringBounds(lastLocal);
        const centre: Vec2 = [(a0 + a1) / 2, (b0 + b1) / 2];
        if (pointInRing(centre, lastLocal))
          plan.spire = {
            at: centre,
            radius: Math.min(1.1, Math.max(0.35, Math.min(a1 - a0, b1 - b0) * 0.06)),
            y0: y,
            height: Math.min(
              40,
              Math.max(6, height * sampleRange({ min: 0.08, max: 0.14 }, unit01(salt, 5))),
            ),
          };
      }
      return plan;
    }
  }

  const half = (extent: number): number => extent / 2 - margin;
  if (form === 'penthouse' || form === 'spire') {
    // A solid room on the roof, clad like the walls, with its plant on top.
    const share = form === 'spire' ? { min: 0.3, max: 0.42 } : { min: 0.42, max: 0.62 };
    const box = placeBox(
      local,
      Math.min(18, Math.max(2.4, half(width) * sampleRange(share, unit01(salt, 1)))),
      Math.min(18, Math.max(2.4, half(depth) * sampleRange(share, unit01(salt, 2)))),
      margin,
      form === 'spire' ? 0 : shift,
    );
    if (box !== undefined) {
      const tall = Math.min(
        maxBody * 0.65,
        fh * sampleRange({ min: 1.1, max: 1.8 }, unit01(salt, 3)),
      );
      plan.boxes.push({ ...box, y0: 0, y1: tall, screen: false });
      plan.body = tall;
      plan.keepOut.push(boxRing(frame, box, 0.6));
      const plant = Math.min(maxBody - tall, sampleRange({ min: 2.4, max: 3.4 }, unit01(salt, 6)));
      if (plant >= 2 && box.hu > 2.2 && box.hv > 2.2) {
        plan.boxes.push({
          at: box.at,
          hu: box.hu * 0.62,
          hv: box.hv * 0.62,
          y0: tall,
          y1: tall + plant,
          screen: true,
        });
        plan.body = tall + plant;
      }
      if (form === 'spire')
        plan.spire = {
          at: box.at,
          radius: Math.min(1.2, Math.max(0.4, Math.min(box.hu, box.hv) * 0.22)),
          y0: plan.body,
          height: Math.min(
            45,
            Math.max(8, height * sampleRange({ min: 0.1, max: 0.18 }, unit01(salt, 5))),
          ),
        };
      return plan;
    }
    plan.form = 'plant';
  }

  // A screened plant enclosure: louvred walls round the roof's chillers and fans.
  const box = placeBox(
    local,
    Math.min(
      14,
      Math.max(1.8, half(width) * sampleRange({ min: 0.32, max: 0.55 }, unit01(salt, 1))),
    ),
    Math.min(
      14,
      Math.max(1.8, half(depth) * sampleRange({ min: 0.32, max: 0.55 }, unit01(salt, 2))),
    ),
    margin,
    shift,
  );
  if (box === undefined) return undefined;
  const tall = Math.min(
    maxBody,
    sampleRange({ min: 3.2, max: 4.4 }, unit01(salt, 3)) + Math.min(1.2, (height - 28) * 0.015),
  );
  plan.boxes.push({ ...box, y0: 0, y1: tall, screen: true });
  plan.body = tall;
  plan.keepOut.push(boxRing(frame, box, 0.6));
  return plan;
}

export interface TowerTopSurfaces {
  wall: WallSurface;
  roof: RoofSurface;
  trim: RoofSurface;
}

export interface TowerTopBuild {
  frame: Frame;
  /** The final eave the top stands on. */
  eave: number;
  /** Wall UV anchor (the wall base) and mapping, so cladding continues the walls'. */
  uvBase: number;
  uv: WallUv;
  surfaces: TowerTopSurfaces;
  /** Whether rings run the outline's way (positive signed area). */
  positive: boolean;
  /** Louvres and copings (full detail). */
  detail: boolean;
  /** Thin parts: the spire stub (tiers 0 and 1). */
  thin: boolean;
}

/** A band of quads proud of a ring's walls, `y`..`y + h`, facing out. */
function band(
  ring: readonly Vec2[],
  y: number,
  h: number,
  proud: number,
  surface: RoofSurface,
  out: MeshBufferBuilder,
): void {
  for (let index = 0; index < ring.length; index++) {
    const a = ring[index] as Vec2;
    const b = ring[(index + 1) % ring.length] as Vec2;
    const dx = b[0] - a[0];
    const dz = b[1] - a[1];
    const length = Math.hypot(dx, dz);
    if (length < 0.3) continue;
    const nx = dz / length;
    const nz = -dx / length;
    const p = (point: Vec2, at: number): Vec3 => [point[0] + nx * proud, at, point[1] + nz * proud];
    out.addQuad(
      surface.slot,
      surface.ref,
      [p(a, y), p(b, y), p(b, y + h), p(a, y + h)],
      [nx, 0, nz],
      [
        [0, y],
        [length, y],
        [length, y + h],
        [0, y + h],
      ],
      surface.color,
    );
    // The band's top, so a louvre reads as a blade from above.
    out.addQuad(
      surface.slot,
      surface.ref,
      [[a[0], y + h, a[1]], [b[0], y + h, b[1]], p(b, y + h), p(a, y + h)],
      [0, 1, 0],
      [
        [0, 0],
        [length, 0],
        [length, proud],
        [0, proud],
      ],
      surface.color,
    );
  }
}

function shade(color: RGB, factor: number): RGB {
  return [color[0] * factor, color[1] * factor, color[2] * factor];
}

function buildBlock(
  ring: Vec2[],
  y0: number,
  y1: number,
  wall: WallSurface,
  build: TowerTopBuild,
  out: MeshBufferBuilder,
): void {
  buildWalls([ring], build.uvBase, y1, build.uv, wall, undefined, out, y0);
  const roof = build.surfaces.roof;
  out.addCap(
    roof.slot,
    roof.ref,
    ring,
    [],
    () => y1,
    [0, 1, 0],
    (p) => [p[0], p[1]],
    roof.color,
  );
}

/** A tapered square shaft in the footprint frame, sides and a tiny cap. */
function spireShaft(
  frame: Frame,
  at: Vec2,
  r0: number,
  y0: number,
  r1: number,
  y1: number,
  surface: RoofSurface,
  out: MeshBufferBuilder,
): void {
  const corner = (r: number, i: number): Vec2 =>
    toWorld(frame, [at[0] + (i === 1 || i === 2 ? r : -r), at[1] + (i >= 2 ? r : -r)]);
  for (let i = 0; i < 4; i++) {
    const a0 = corner(r0, i);
    const b0 = corner(r0, (i + 1) % 4);
    const a1 = corner(r1, i);
    const b1 = corner(r1, (i + 1) % 4);
    const mx = (a0[0] + b0[0]) / 2;
    const mz = (a0[1] + b0[1]) / 2;
    const centre = toWorld(frame, at);
    const ox = mx - centre[0];
    const oz = mz - centre[1];
    const length = Math.hypot(ox, oz) || 1;
    const lean = (r0 - r1) / Math.max(0.01, y1 - y0);
    const n = Math.hypot(1, lean);
    out.addQuad(
      surface.slot,
      surface.ref,
      [
        [a0[0], y0, a0[1]],
        [b0[0], y0, b0[1]],
        [b1[0], y1, b1[1]],
        [a1[0], y1, a1[1]],
      ],
      [ox / length / n, lean / n, oz / length / n],
      [
        [0, y0],
        [2 * r0, y0],
        [2 * r1, y1],
        [0, y1],
      ],
      surface.color,
    );
  }
}

/** Emit a planned top on the roof at `build.eave`. */
export function buildTowerTop(
  plan: TowerTopPlan,
  build: TowerTopBuild,
  out: MeshBufferBuilder,
): void {
  const { eave, surfaces, frame } = build;
  const screen: WallSurface = { ...surfaces.wall, color: shade(surfaces.wall.color, 0.82) };
  for (const box of plan.boxes) {
    const ring = ensureOrientation(boxRing(frame, box), build.positive);
    const y0 = eave + box.y0;
    const y1 = eave + box.y1;
    buildBlock(ring, y0, y1, box.screen ? screen : surfaces.wall, build, out);
    if (!build.detail) continue;
    if (box.screen) {
      // Louvre blades about every 0.75 m, below a coping.
      const blades = Math.max(2, Math.floor((y1 - y0 - 0.4) / 0.75));
      for (let blade = 0; blade < blades; blade++)
        band(ring, y0 + 0.35 + blade * 0.75, 0.1, 0.07, surfaces.trim, out);
    }
    band(ring, y1 - 0.22, 0.22, 0.1, surfaces.trim, out);
  }
  for (const tier of plan.tiers) {
    const ring = ensureOrientation(tier.ring, build.positive);
    buildBlock(ring, eave + tier.y0, eave + tier.y1, surfaces.wall, build, out);
    if (build.detail) band(ring, eave + tier.y1 - 0.3, 0.3, 0.14, surfaces.trim, out);
  }
  const spire = plan.spire;
  if (spire !== undefined && build.thin) {
    const y0 = eave + spire.y0;
    // A plinth, then the shaft tapering to a needle.
    spireShaft(
      frame,
      spire.at,
      spire.radius * 1.6,
      y0,
      spire.radius * 1.6,
      y0 + 1.2,
      surfaces.trim,
      out,
    );
    spireShaft(
      frame,
      spire.at,
      spire.radius,
      y0 + 1.2,
      spire.radius * 0.18,
      y0 + spire.height,
      surfaces.trim,
      out,
    );
  }
}
