/**
 * The ornament of an architectural style on a building's fronts: window surrounds and pediments,
 * arcades, channelled stone, quoins, a giant order, cornices and balustrades, shaped gables,
 * oriels, balconies, piers and sun screens. All of it is generated in each wall's own frame and
 * fitted to the bays and storeys the building already has, so the same style dresses a narrow
 * house and a block.
 *
 * A *front* is a free outer wall long enough to be seen as one. Running courses (rustication,
 * belts, the cornice) go round every free outer wall and mitre at its corners; the rest stands on
 * the fronts alone, never on a party wall or in a courtyard.
 *
 * Cost: windows are drawn as before (glass is never refused), and everything else comes out of one
 * vertex allowance per building (`ornamentBudget`), spent in order of how far it can be seen: the
 * cornice first, the guards at single windows last. An element that does not fit is left off
 * whole. Undersides and returns are drawn darker, the shade their relief would hold.
 *
 * Related: archstyle-types.ts (`ArchOrnament`), facade.ts (which calls this for each wall),
 * facade-kit.ts (the wall frame), building.ts (what the roof above each wall is).
 */

import { dmath } from '@bendyline/molen-kernel/determinism';
import type { ArchArchShape, ArchOrnament, ArchWindowHead } from './archstyle-types';
import type { FacadeInput, FacadeStats } from './facade';
import type { FacadeDetailWindow } from './facade-details';
import { roomInFront } from './facade-details';
import {
  bayUv,
  type Edge,
  floorsUnder,
  nightSeed,
  recessed,
  WINDOW_PROUD,
  windowSill,
} from './facade-kit';
import { type MeshBufferBuilder, normalize3 } from './mesh-buffers';
import { hashCoord, unit01 } from './seed';
import type { RGB, Vec2, Vec3 } from './types';
import type { WallSurface } from './walls';

/**
 * Vertices of ornament one building may spend, for `meters` of street front: a narrow house what
 * its one front needs, a palace standing free on four streets three times that.
 */
export function ornamentBudget(meters: number): number {
  return Math.round(Math.max(1200, Math.min(9000, 700 + 90 * meters)));
}
/** A front is at least this long, meters, and this share of the building's longest free wall. */
const MIN_FRONT = 4;
const FRONT_SHARE = 0.32;
/** The flat color reference (recipe.ts `WHITE_REF`): iron is a color, not a texture. */
const FLAT_REF = 'palette:#ffffff';
const IRON: RGB = [0.13, 0.13, 0.14];
const LATTICE: RGB = [0.34, 0.25, 0.17];

/** What of its style's ornament one building has: every choice drawn once, from its own salt. */
export interface OrnamentPicks {
  spec: ArchOrnament;
  principal: ArchWindowHead;
  upper: ArchWindowHead;
  pediment: boolean;
  portico: boolean;
  gable: boolean;
  oriels: boolean;
  turret: boolean;
}

function drawn(salt: number, slot: number): number {
  return unit01(hashCoord(slot, 53, salt ^ 0x0a7c17), 0);
}

function oneOf<T>(list: readonly T[] | undefined, pick: number, otherwise: T): T {
  if (list === undefined || list.length === 0) return otherwise;
  return list[Math.min(list.length - 1, Math.floor(pick * list.length))] as T;
}

export function pickOrnament(spec: ArchOrnament, salt: number): OrnamentPicks {
  const has = (feature: { probability: number } | undefined, slot: number): boolean =>
    feature !== undefined && drawn(salt, slot) < feature.probability;
  return {
    spec,
    principal: oneOf(spec.heads?.principal, drawn(salt, 1), 'none'),
    upper: oneOf(spec.heads?.upper, drawn(salt, 2), 'none'),
    pediment: has(spec.pediment, 3),
    portico: has(spec.portico, 4),
    gable: has(spec.gable, 5),
    oriels: has(spec.oriels, 6),
    turret: has(spec.turret, 7),
  };
}

/** Whether a free outer wall of `length` is a front, where the longest is `longest`. */
export function isFront(edge: Pick<Edge, 'length' | 'key'>, longest: number): boolean {
  return edge.key < 4096 && edge.length >= Math.max(MIN_FRONT, longest * FRONT_SHARE);
}

/** A point of a wall's frame: along it, up, and out from it. */
type P = readonly [s: number, y: number, d: number];

const FRONT = 1;
const SIDES = 2;
const TOP = 4;
const BOTTOM = 8;
const BACK = 16;

/** Draws in one wall's frame, from one allowance. */
class Carver {
  constructor(
    readonly edge: Edge,
    readonly out: MeshBufferBuilder,
    readonly budget: { remaining: number },
  ) {}

  has(vertices: number): boolean {
    return this.budget.remaining >= vertices;
  }

  /**
   * How far apart to set the members of a row so that all of it can be drawn: `every` bays, or
   * two or four times that, or undefined where even those do not fit. A row is never left
   * unfinished: a front whose columns stop half way reads as broken, and one without them as plain.
   */
  spread(every: number, count: (every: number) => number, each: number): number | undefined {
    for (const wider of [every, every * 2, every * 4])
      if (this.has(count(wider) * each)) return wider;
    return undefined;
  }

  at([s, y, d]: P): Vec3 {
    const { a, dir, normal } = this.edge;
    return [a[0] + dir[0] * s + normal[0] * d, y, a[1] + dir[1] * s + normal[2] * d];
  }

  private world([s, y, d]: P): Vec3 {
    const { dir, normal } = this.edge;
    return normalize3([dir[0] * s + normal[0] * d, y, dir[1] * s + normal[2] * d]);
  }

  /** Metric texture coordinates on the plane a normal faces. */
  private uv([s, y, d]: P, n: P): Vec2 {
    const as = Math.abs(n[0]),
      ay = Math.abs(n[1]),
      ad = Math.abs(n[2]);
    if (ad >= as && ad >= ay) return [s, y];
    return ay >= as ? [s, d] : [d, y];
  }

  polygon(points: readonly P[], n: P, surface: WallSurface, shade = 1): void {
    this.budget.remaining -= points.length;
    const uvs = points.map((point) => this.uv(point, n));
    let next = 0;
    this.out.addConvexPolygon(
      surface.slot,
      surface.ref,
      points.map((point) => this.at(point)),
      this.world(n),
      () => uvs[next++] as Vec2,
      shade === 1 ? surface.color : recessed(surface.color, shade),
    );
  }

  /** The visible faces of a box standing on the wall. */
  block(
    s0: number,
    s1: number,
    y0: number,
    y1: number,
    d0: number,
    d1: number,
    surface: WallSurface,
    faces: number = FRONT | SIDES | TOP,
  ): void {
    if (s1 - s0 < 1e-3 || y1 - y0 < 1e-3) return;
    if (faces & FRONT)
      this.polygon(
        [
          [s0, y0, d1],
          [s1, y0, d1],
          [s1, y1, d1],
          [s0, y1, d1],
        ],
        [0, 0, 1],
        surface,
      );
    if (faces & BACK)
      this.polygon(
        [
          [s0, y0, d0],
          [s1, y0, d0],
          [s1, y1, d0],
          [s0, y1, d0],
        ],
        [0, 0, -1],
        surface,
      );
    if (faces & SIDES)
      for (const [s, sign] of [
        [s0, -1],
        [s1, 1],
      ] as const)
        this.polygon(
          [
            [s, y0, d0],
            [s, y0, d1],
            [s, y1, d1],
            [s, y1, d0],
          ],
          [sign, 0, 0],
          surface,
          0.86,
        );
    if (faces & TOP)
      this.polygon(
        [
          [s0, y1, d0],
          [s1, y1, d0],
          [s1, y1, d1],
          [s0, y1, d1],
        ],
        [0, 1, 0],
        surface,
      );
    if (faces & BOTTOM)
      this.polygon(
        [
          [s0, y0, d0],
          [s1, y0, d0],
          [s1, y0, d1],
          [s0, y0, d1],
        ],
        [0, -1, 0],
        surface,
        0.55,
      );
  }

  /**
   * A moulding of any profile along the wall: points of height and depth from its foot up. Each
   * end runs on to the corner's mitre (`ends.k`, meters along per meter of depth) or is closed.
   */
  run(
    profile: readonly (readonly [y: number, d: number])[],
    s0: number,
    s1: number,
    surface: WallSurface,
    ends: RunEnds = SQUARE_ENDS,
  ): void {
    const along = (end: 0 | 1, d: number): number => {
      const a = s0 + ends.k[0] * d,
        b = s1 + ends.k[1] * d;
      // Two sharp inner corners on a short wall close to a point and never cross.
      if (a > b) return (s0 * ends.k[1] - s1 * ends.k[0]) / (ends.k[1] - ends.k[0]);
      return end === 0 ? a : b;
    };
    for (let index = 0; index + 1 < profile.length; index++) {
      const [ya, da] = profile[index] as readonly [number, number];
      const [yb, db] = profile[index + 1] as readonly [number, number];
      const rise = yb - ya,
        reach = db - da;
      const length = dmath.hypot(rise, reach);
      if (length < 1e-4) continue;
      const up = -reach / length;
      this.polygon(
        [
          [along(0, da), ya, da],
          [along(1, da), ya, da],
          [along(1, db), yb, db],
          [along(0, db), yb, db],
        ],
        [0, up, rise / length],
        surface,
        up < -0.05 ? 1 + 0.45 * up : 1,
      );
    }
    for (const end of [0, 1] as const)
      if (ends.closed[end])
        this.polygon(
          profile.map(([y, d]): P => [end === 0 ? s0 : s1, y, d]),
          [end === 0 ? -1 : 1, 0, 0],
          surface,
          0.86,
        );
  }
}

interface RunEnds {
  k: readonly [number, number];
  closed: readonly [boolean, boolean];
}
const SQUARE_ENDS: RunEnds = { k: [0, 0], closed: [true, true] };

/**
 * How far along `edge`, per meter of depth, a moulding runs past (positive at the end, negative
 * at the start) or stops short of the corner it shares with `other`, to meet its moulding there.
 */
function mitre(edge: Edge, other: Edge): number {
  const [dx, dz] = edge.dir;
  const [ox, oz] = other.dir;
  const det = ox * dz - dx * oz;
  if (Math.abs(det) < 0.05) return 0;
  const nx = other.normal[0] - edge.normal[0];
  const nz = other.normal[2] - edge.normal[2];
  return Math.max(-3, Math.min(3, (ox * nz - nx * oz) / det));
}

function runEnds(edge: Edge, before: Edge | undefined, after: Edge | undefined): RunEnds {
  return {
    k: [
      before !== undefined ? mitre(edge, before) : 0,
      after !== undefined ? mitre(edge, after) : 0,
    ],
    closed: [before === undefined, after === undefined],
  };
}

/** A point of an arch's curve and the way out from its centre there. */
interface ArchPoint {
  s: number;
  y: number;
  ns: number;
  ny: number;
}

/** Height of an arch over its springing, as a share of the opening's width. */
const ARCH_RISE: Readonly<Record<ArchArchShape, number>> = {
  round: 0.5,
  segmental: 0.18,
  pointed: Math.SQRT1_2,
  horseshoe: 0.8122,
};

/** An arch's curve from the left springing to the right, over an opening `s0`..`s1`. */
function archCurve(s0: number, s1: number, spring: number, shape: ArchArchShape): ArchPoint[] {
  const w = s1 - s0,
    middle = (s0 + s1) / 2;
  const points: ArchPoint[] = [];
  const arc = (cs: number, cy: number, r: number, from: number, to: number, steps: number) => {
    for (let step = points.length > 0 ? 1 : 0; step <= steps; step++) {
      const angle = from + ((to - from) * step) / steps;
      const ns = dmath.cos(angle),
        ny = dmath.sin(angle);
      points.push({ s: cs + r * ns, y: cy + r * ny, ns, ny });
    }
  };
  switch (shape) {
    case 'segmental': {
      const rise = ARCH_RISE.segmental * w;
      const r = (w * w) / 4 / (2 * rise) + rise / 2;
      const half = dmath.asin(w / 2 / r);
      arc(middle, spring + rise - r, r, dmath.PI / 2 + half, dmath.PI / 2 - half, 4);
      break;
    }
    case 'pointed': {
      // Two arcs of three quarters of the width, struck from the far side of the middle.
      const r = 0.75 * w;
      const apex = dmath.acos(1 / 3);
      arc(s0 + r, spring, r, dmath.PI, dmath.PI - apex, 3);
      arc(s1 - r, spring, r, apex, 0, 3);
      break;
    }
    case 'horseshoe': {
      const r = 0.56 * w;
      const under = dmath.acos(0.5 / 0.56);
      arc(middle, spring + dmath.sqrt(r * r - (w * w) / 4), r, dmath.PI + under, -under, 8);
      break;
    }
    default:
      arc(middle, spring, w / 2, dmath.PI, 0, 6);
  }
  return points;
}

/** An opening of a front, and what its head is. */
interface Opening {
  s0: number;
  s1: number;
  y0: number;
  y1: number;
  arch?: { shape: ArchArchShape; spring: number };
}

/** The arch a window can take: its own, a flatter one where it is too short for that, or none. */
function archFor(
  shape: ArchArchShape | undefined,
  opening: Opening,
  least = 0.55,
): Opening['arch'] {
  if (shape === undefined) return undefined;
  const w = opening.s1 - opening.s0,
    h = opening.y1 - opening.y0;
  for (const form of [shape, 'segmental'] as const) {
    const rise = ARCH_RISE[form] * w;
    if (h - rise >= least) return { shape: form, spring: opening.y1 - rise };
  }
  return undefined;
}

/** Glass filling an opening, lit as its bay's cell of its floor. */
function glaze(
  carver: Carver,
  input: FacadeInput,
  opening: Opening,
  bay: number,
  floor: number,
  tint: RGB,
): void {
  const { edge, out } = carver;
  const { s0, s1, y0, y1, arch } = opening;
  const [low, , high] = bayUv(bay);
  const paneUv = (s: number, y: number): Vec2 => [
    low[0] + ((s - s0) / (s1 - s0)) * (high[0] - low[0]),
    (y - y0) / (y1 - y0),
  ];
  const fill = (points: readonly (readonly [number, number])[]): void => {
    let next = 0;
    out.addConvexPolygon(
      input.window.slot,
      input.window.ref,
      points.map(([s, y]) => carver.at([s, y, WINDOW_PROUD])),
      edge.normal,
      () => paneUv(...(points[next++] as [number, number])),
      tint,
    );
  };
  out.setNightSeed(nightSeed(input.salt, edge.key, floor));
  if (arch === undefined)
    fill([
      [s0, y0],
      [s1, y0],
      [s1, y1],
      [s0, y1],
    ]);
  else {
    const curve = archCurve(s0, s1, arch.spring, arch.shape).map(({ s, y }): [number, number] => [
      s,
      y,
    ]);
    if (arch.shape === 'horseshoe') {
      fill([
        [s0, y0],
        [s1, y0],
        [s1, arch.spring],
        [s0, arch.spring],
      ]);
      fill(curve);
    } else fill([[s1, y0], [s0, y0], ...curve]);
  }
  out.setNightSeed(0);
}

/** Vertices `surround` may spend on one opening. */
const SURROUND_COST = 64;

/**
 * The frame of an opening: jambs, a lintel or an archivolt, returns to the glass where it stands
 * deep, and a sill. `thin` is a joiner's frame in a brick wall, without returns.
 */
function surround(
  carver: Carver,
  opening: Opening,
  stone: WallSurface,
  frame: { width: number; depth: number; returns: boolean; sill: boolean },
): void {
  const { s0, s1, y0, y1, arch } = opening;
  const { width: w, depth: d } = frame;
  const head = arch?.spring ?? y1;
  carver.block(s0 - w, s0, y0, head, 0, d, stone, FRONT);
  carver.block(s1, s1 + w, y0, head, 0, d, stone, FRONT);
  if (arch === undefined) carver.block(s0 - w, s1 + w, y1, y1 + w, 0, d, stone, FRONT);
  else {
    const curve = archCurve(s0, s1, arch.spring, arch.shape);
    for (let index = 0; index + 1 < curve.length; index++) {
      const p = curve[index] as ArchPoint,
        q = curve[index + 1] as ArchPoint;
      carver.polygon(
        [
          [p.s, p.y, d],
          [q.s, q.y, d],
          [q.s + q.ns * w, q.y + q.ny * w, d],
          [p.s + p.ns * w, p.y + p.ny * w, d],
        ],
        [0, 0, 1],
        stone,
      );
    }
  }
  if (frame.returns) {
    for (const [s, sign] of [
      [s0, 1],
      [s1, -1],
    ] as const)
      carver.polygon(
        [
          [s, y0, 0],
          [s, head, 0],
          [s, head, d],
          [s, y0, d],
        ],
        [sign, 0, 0],
        stone,
        0.6,
      );
    if (arch === undefined)
      carver.polygon(
        [
          [s0, y1, 0],
          [s1, y1, 0],
          [s1, y1, d],
          [s0, y1, d],
        ],
        [0, -1, 0],
        stone,
        0.5,
      );
  }
  if (frame.sill) {
    const reach = d + 0.07;
    carver.block(s0 - w - 0.04, s1 + w + 0.04, y0 - 0.12, y0, 0, reach, stone, FRONT | TOP);
  }
}

/** Two arcs of a low pediment's top, as points from left to right. */
function lowArc(
  s0: number,
  s1: number,
  y: number,
  rise: number,
  steps: number,
): [number, number][] {
  const points: [number, number][] = [];
  for (let step = 0; step <= steps; step++) {
    const t = (2 * step) / steps - 1;
    points.push([s0 + ((s1 - s0) * step) / steps, y + rise * (1 - t * t)]);
  }
  return points;
}

/**
 * A pediment on a wall: its bed mould from `s0` to `s1` with its foot at `y`, the field, and the
 * raking or curved cornice over it. `back` carries the top that far behind the wall's plane, for
 * one that stands clear of the roof.
 */
function pediment(
  carver: Carver,
  form: 'triangular' | 'segmental',
  s0: number,
  s1: number,
  y: number,
  bed: number,
  rise: number,
  depth: number,
  stone: WallSurface,
  back = 0,
): void {
  const foot = y + bed;
  carver.block(s0, s1, y, foot, 0, depth, stone, FRONT | SIDES | BOTTOM);
  const thick = Math.min(bed, rise * 0.4);
  const top =
    form === 'triangular'
      ? ([
          [s0, foot],
          [(s0 + s1) / 2, foot + rise],
          [s1, foot],
        ] as [number, number][])
      : lowArc(s0, s1, foot, rise, 4);
  const field = depth * 0.55;
  carver.polygon(
    top.map(([s, h]): P => [s, h, field]),
    [0, 0, 1],
    stone,
    0.9,
  );
  if (back > 0)
    carver.polygon(
      top.map(([s, h]): P => [s, h, -back]),
      [0, 0, -1],
      stone,
    );
  for (let index = 0; index + 1 < top.length; index++) {
    const [sa, ya] = top[index] as [number, number];
    const [sb, yb] = top[index + 1] as [number, number];
    const length = dmath.hypot(sb - sa, yb - ya) || 1;
    // The raking cornice's face hangs below its top edge, down to the bed at the ends.
    carver.polygon(
      [
        [sa, Math.max(foot, ya - thick), depth],
        [sb, Math.max(foot, yb - thick), depth],
        [sb, yb, depth],
        [sa, ya, depth],
      ],
      [0, 0, 1],
      stone,
    );
    carver.polygon(
      [
        [sa, ya, -back],
        [sb, yb, -back],
        [sb, yb, depth],
        [sa, ya, depth],
      ],
      [(ya - yb) / length, (sb - sa) / length, 0],
      stone,
    );
  }
}

/** Vertices each window head takes, its consoles apart. */
const HEAD_COSTS: Readonly<Record<Exclude<ArchWindowHead, 'none' | 'alternating'>, number>> = {
  jack: 4,
  lintel: 8,
  keystone: 12,
  cornice: 20,
  hood: 28,
  pediment: 36,
  segmental: 66,
};
const CONSOLES_COST = 24;

/** What stands over a window `s0`..`s1` (frame included) from height `y`, in `room` meters. */
function windowHead(
  carver: Carver,
  kind: Exclude<ArchWindowHead, 'none' | 'alternating'>,
  s0: number,
  s1: number,
  y: number,
  room: number,
  stone: WallSurface,
  brick: WallSurface,
  consoles: boolean,
): void {
  const width = s1 - s0;
  const mid = (s0 + s1) / 2;
  if (kind === 'lintel') {
    if (room < 0.2) return;
    carver.block(s0 - 0.08, s1 + 0.08, y, y + Math.min(0.24, room), 0, 0.05, stone, FRONT | BOTTOM);
    return;
  }
  if (kind === 'jack') {
    const h = Math.min(0.3, room);
    if (h < 0.15) return;
    carver.polygon(
      [
        [s0, y, 0.022],
        [s1, y, 0.022],
        [s1 + h * 0.4, y + h, 0.022],
        [s0 - h * 0.4, y + h, 0.022],
      ],
      [0, 0, 1],
      brick,
      0.84,
    );
    return;
  }
  if (kind === 'keystone') {
    const h = Math.min(0.42, room + 0.14);
    if (h < 0.2) return;
    carver.polygon(
      [
        [mid - 0.1, y - 0.14, 0.2],
        [mid + 0.1, y - 0.14, 0.2],
        [mid + 0.16, y - 0.14 + h, 0.2],
        [mid - 0.16, y - 0.14 + h, 0.2],
      ],
      [0, 0, 1],
      stone,
    );
    for (const sign of [-1, 1])
      carver.polygon(
        [
          [mid + sign * 0.1, y - 0.14, 0],
          [mid + sign * 0.1, y - 0.14, 0.2],
          [mid + sign * 0.16, y - 0.14 + h, 0.2],
          [mid + sign * 0.16, y - 0.14 + h, 0],
        ],
        [sign, 0, 0],
        stone,
        0.8,
      );
    return;
  }
  if (kind === 'hood') {
    if (room < 0.12) return;
    carver.block(s0 - 0.12, s1 + 0.12, y + 0.02, y + 0.14, 0, 0.16, stone, FRONT | BOTTOM | TOP);
    for (const s of [s0 - 0.12, s1])
      carver.block(s, s + 0.12, y - 0.42, y + 0.02, 0, 0.16, stone, FRONT | SIDES);
    return;
  }
  // A cornice, plain or under a pediment, on a pair of consoles at the principal floor.
  const gap = Math.min(0.12, room * 0.2);
  const foot = y + gap;
  const high = room - gap;
  if (high < 0.12) return;
  const depth = consoles ? 0.34 : 0.26;
  const a = s0 - 0.12,
    b = s1 + 0.12;
  if (consoles)
    for (const s of [s0 - 0.08, s1 - 0.08])
      carver.block(s, s + 0.16, foot - 0.38, foot, 0, depth * 0.72, stone, FRONT | SIDES);
  const rise = Math.min(high - 0.1, width * (kind === 'segmental' ? 0.2 : 0.26));
  if (kind === 'cornice' || rise < 0.16) {
    carver.block(a, b, foot, foot + Math.min(0.14, high), 0, depth, stone, 15);
    return;
  }
  pediment(
    carver,
    kind === 'segmental' ? 'segmental' : 'triangular',
    a,
    b,
    foot,
    0.1,
    rise,
    depth,
    stone,
  );
}

/** What a front is built of: its dressed stone, its walling and its ironwork. */
interface Stuff {
  stone: WallSurface;
  brick: WallSurface;
  iron: WallSurface;
  timber: WallSurface;
}

function stuffOf(input: FacadeInput, spec: ArchOrnament): Stuff {
  const wall = input.wall ?? input.trim;
  const lighter = (color: RGB): RGB => [
    Math.min(1, color[0] * 1.07),
    Math.min(1, color[1] * 1.07),
    Math.min(1, color[2] * 1.07),
  ];
  return {
    stone: spec.material === 'wall' ? { ...wall, color: lighter(wall.color) } : input.trim,
    brick: wall,
    iron: { slot: 'trim', ref: FLAT_REF, color: IRON },
    timber: {
      slot: 'trim',
      ref: FLAT_REF,
      color: input.paint !== undefined ? [...input.paint] : LATTICE,
    },
  };
}

interface Bays {
  count: number;
  start: number;
  width: number;
}

function baysOf(edge: Edge, input: FacadeInput): Bays {
  const count = Math.max(
    0,
    Math.floor((edge.length - 2 * input.cornerMargin) / input.bayWidth + 1e-6),
  );
  return { count, start: (edge.length - count * input.bayWidth) / 2, width: input.bayWidth };
}

/** Bays that carry one feature to every `every`, the same from both ends of the front. */
function chosenBays(count: number, every: number): number[] {
  const bays: number[] = [];
  const chosen = Math.max(1, Math.floor((count + every - 1) / every));
  const first = Math.floor((count - 1 - (chosen - 1) * every) / 2);
  for (let index = 0; index < chosen; index++) bays.push(first + index * every);
  return bays.filter((bay) => bay >= 0 && bay < count);
}

/** Lines between bays, every `every` from both ends of a front, so that each end has one. */
function bothEnds(count: number, every: number): number[] {
  const lines = new Set<number>();
  for (let index = 0; index <= count / 2; index += every) lines.add(index).add(count - index);
  return [...lines].sort((a, b) => a - b);
}

/** Storeys a front dresses: [index, floor height above ground, storey height]. */
function storeysOf(edge: Edge, input: FacadeInput): [number, number, number][] {
  const from = input.from;
  return floorsUnder(edge, input)
    .map(([y, h], index): [number, number, number] => [index, y, h])
    .filter(([, y]) => from === undefined || y >= from - 0.01);
}

const onGround = (input: FacadeInput): boolean => input.from === undefined && input.raised !== true;

/** Where a front's oriels stand and the storeys they fill, or undefined for none. */
interface OrielPlan {
  bays: ReadonlySet<number>;
  first: number;
  last: number;
  depth: number;
}

/** The bays oriels stand in, before anything in their way is asked about. */
const orielBays = (count: number, every: number): number[] => chosenBays(count, Math.max(every, 2));

/**
 * Where a front's door stands along its wall, if not in the middle. With oriels from the ground it
 * is in the window bay nearest the middle that none of them has; in a front of two windows, as on
 * most of the world's row houses, it is in one bay and leaves the other its window. In the middle
 * it took both. A front made round its middle (a portico, a pediment, a shaped gable) keeps it.
 */
export function doorBesideWindows(
  edge: Edge,
  input: FacadeInput,
  picks: OrnamentPicks,
): number | undefined {
  const { count, start, width } = baysOf(edge, input);
  const oriels = picks.oriels ? picks.spec.oriels : undefined;
  const ground = oriels?.from === 'ground' ? orielBays(count, oriels.every) : [];
  const centred = picks.portico || picks.pediment || picks.gable;
  if (ground.length === 0 && (count !== 2 || centred)) return undefined;
  const taken = new Set(ground);
  let beside: number | undefined;
  for (let bay = 0; bay < count; bay++) {
    if (taken.has(bay)) continue;
    const center = start + (bay + 0.5) * width;
    const off = Math.abs(center - edge.length / 2);
    if (beside === undefined || off < Math.abs(beside - edge.length / 2) - 1e-6) beside = center;
  }
  return beside;
}

function planOriels(edge: Edge, input: FacadeInput, picks: OrnamentPicks): OrielPlan | undefined {
  const spec = picks.spec.oriels;
  if (spec === undefined || !picks.oriels || input.raised === true) return undefined;
  const depth = Math.min(spec.depth, roomInFront(input, edge.key) - 0.05);
  const bays = baysOf(edge, input);
  const storeys = storeysOf(edge, input);
  const last = storeys.length - 1;
  if (depth < 0.3 || bays.count < 1 || bays.width < 1.9) return undefined;
  const free = (first: number): number[] => {
    const [, y0] = storeys[first] as [number, number, number];
    return orielBays(bays.count, spec.every).filter((bay) => {
      const s0 = bays.start + bay * bays.width,
        s1 = s0 + bays.width;
      const door = input.entranceReservation;
      if (first === 0 && door?.edge === edge.key && s1 > door.start - 0.3 && s0 < door.end + 0.3)
        return false;
      if (first === 0 && behindShop(input, edge, s0, s1)) return false;
      return !input.structuralOpenings?.some(
        (o) =>
          o.edge === edge.key &&
          o.top > y0 - 0.5 &&
          s1 > (o.start ?? 0) - 0.3 &&
          s0 < (o.end ?? edge.length) + 0.3,
      );
    });
  };
  // Over a shop or a door that leaves no room beside it, those meant for the ground start above.
  for (let first = spec.from === 'ground' ? 0 : 1; first <= Math.min(1, last); first++) {
    const chosen = free(first);
    if (chosen.length > 0) return { bays: new Set(chosen), first, last, depth };
  }
  return undefined;
}

/** The head of a floor's windows, by which floor it is. */
function headAt(picks: OrnamentPicks, floor: number, bay: number): ArchWindowHead {
  const kind = floor <= 1 ? picks.principal : picks.upper;
  return kind === 'alternating' ? (bay % 2 === 0 ? 'pediment' : 'segmental') : kind;
}

/**
 * The windows of a front, each with its frame: one to a bay at every storey, arched where the
 * style arches them, large openings in an arcaded or shop ground floor. Bays an interior's real
 * openings stand in are left to those; the rest of that floor keeps its windows.
 */
export function buildOrnateWindows(
  edge: Edge,
  input: FacadeInput,
  picks: OrnamentPicks,
  /** False for the wall behind a street front: the same windows in plain frames. */
  street: boolean,
  out: MeshBufferBuilder,
  stats: FacadeStats,
  layout: FacadeDetailWindow[],
): void {
  const windows = input.windows;
  if (windows === undefined) return;
  const { spec } = picks;
  const bays = baysOf(edge, input);
  if (bays.count < 1) return;
  const storeys = storeysOf(edge, input);
  const top = storeys[storeys.length - 1]?.[0] ?? 0;
  const oriels = street ? planOriels(edge, input, picks) : undefined;
  // Glass and frames are the facade's own, not ornament: they are never refused.
  const carver = new Carver(edge, out, { remaining: Number.POSITIVE_INFINITY });
  const { stone } = stuffOf(input, spec);
  const door = input.entranceReservation;
  const ground = onGround(input);
  const shopfronts = street
    ? (spec.ground?.form ?? (windows.groundFloor === 'storefront' ? 'shops' : null))
    : null;
  for (const [floor, floorBase, floorHeight] of storeys) {
    const level = floor === 0 && ground;
    if (level && windows.groundFloor === 'none' && shopfronts === null) continue;
    const large = level ? shopfronts : null;
    let width: number, y0: number, y1: number;
    if (large === null) {
      width = Math.min(windows.width, bays.width - 0.5);
      y0 = floorBase + windows.sill;
      y1 = y0 + Math.min(windows.height, floorHeight - windows.sill - 0.3);
    } else if (large === 'arcade') {
      width = Math.min(3.4, bays.width - 0.8, bays.width * 0.74);
      y0 = floorBase + 0.14;
      y1 = floorBase + floorHeight - 0.42;
    } else {
      width = Math.min(bays.width - 0.5, bays.width * 0.84);
      y0 = floorBase + 0.42;
      y1 = floorBase + floorHeight - 0.72;
    }
    if (width < 0.4 || y1 - y0 < 0.4 || y1 > edge.top - 0.05) continue;
    const arched =
      large === 'arcade'
        ? (spec.ground?.shape ?? 'round')
        : large === null &&
            floor > 0 &&
            street &&
            spec.arches !== undefined &&
            (spec.arches.floors === 'all' ||
              (spec.arches.floors === 'principal' && floor === 1) ||
              (spec.arches.floors === 'top' && floor === top))
          ? spec.arches.shape
          : undefined;
    const lite = !street || floor > 3;
    for (let bay = 0; bay < bays.count; bay++) {
      if (oriels?.bays.has(bay) === true && floor >= oriels.first && floor <= oriels.last) continue;
      const middle = bays.start + (bay + 0.5) * bays.width;
      const opening: Opening = { s0: middle - width / 2, s1: middle + width / 2, y0, y1 };
      const clear = (s0: number, s1: number): boolean =>
        opening.s1 > s0 - 0.25 && opening.s0 < s1 + 0.25;
      if (level && door?.edge === edge.key && clear(door.start, door.end)) continue;
      if (
        input.structuralOpenings?.some(
          (o) =>
            o.edge === edge.key &&
            o.bottom < y1 + 0.15 &&
            o.top > y0 - 0.15 &&
            clear(o.start ?? 0, o.end ?? edge.length),
        )
      )
        continue;
      const arch = archFor(arched, opening, large === null ? 0.55 : 1.3);
      if (arch !== undefined) opening.arch = arch;
      const pick = unit01(hashCoord(edge.key, floor * 1024 + bay, input.salt), 37);
      glaze(
        carver,
        input,
        opening,
        bay,
        floor,
        floor === 0 ? windowSill(input.window.color, pick) : input.window.color,
      );
      const kind = headAt(picks, floor, bay);
      const joinery = kind === 'jack' || kind === 'lintel';
      surround(
        carver,
        opening,
        stone,
        large !== null
          ? { width: large === 'arcade' ? 0.24 : 0.16, depth: 0.16, returns: true, sill: false }
          : joinery || lite
            ? { width: joinery ? 0.07 : 0.12, depth: 0.05, returns: false, sill: true }
            : { width: 0.14, depth: 0.13, returns: true, sill: true },
      );
      if (large !== null) {
        // A transom and a middle bar in the shop's glass, and a stall board under it.
        const bar = arch?.spring ?? y1 - Math.min(0.6, (y1 - y0) * 0.24);
        carver.block(opening.s0, opening.s1, bar - 0.04, bar + 0.04, 0, 0.08, stone, FRONT);
        if (width > 1.7)
          carver.block(middle - 0.035, middle + 0.035, y0, bar - 0.04, 0, 0.08, stone, FRONT);
        carver.polygon(
          [
            [opening.s0, y0, 0.07],
            [opening.s1, y0, 0.07],
            [opening.s1, y0 + 0.34, 0.07],
            [opening.s0, y0 + 0.34, 0.07],
          ],
          [0, 0, 1],
          stone,
          0.5,
        );
        stats.storefronts++;
      } else stats.windows++;
      layout.push({
        s0: opening.s0,
        s1: opening.s1,
        y0,
        y1,
        floor,
        bay,
        ...(large !== null ? { storefront: true } : {}),
        ...(arch !== undefined ? { arched: true } : {}),
      });
    }
  }
}

/** The dressed height of a front under its cornice. */
function underCornice(edge: Edge, spec: ArchOrnament): number {
  return edge.flatTop && spec.cornice !== undefined ? edge.top - spec.cornice.height : edge.top;
}

/**
 * The courses that run round a building: channelled stone, belts and the cornice, on one of its
 * free outer walls. `before` and `after` are the walls they turn onto at its corners.
 */
export function buildOrnateCourses(
  edge: Edge,
  input: FacadeInput,
  picks: OrnamentPicks,
  /** False behind a street front: the cornice alone goes round, without its dentils. */
  street: boolean,
  before: Edge | undefined,
  after: Edge | undefined,
  out: MeshBufferBuilder,
  budget: { remaining: number },
): void {
  const { spec } = picks;
  const carver = new Carver(edge, out, budget);
  const { stone, brick } = stuffOf(input, spec);
  const ends = runEnds(edge, before, after);
  const storeys = storeysOf(edge, input);
  const room = roomInFront(input, edge.key);
  const gabled = picks.gable && input.gableEnds?.has(edge.key) === true;
  const cornice = spec.cornice;
  const foot = input.from ?? input.base;
  if (cornice !== undefined && edge.flatTop && !gabled && edge.top - foot > cornice.height + 1) {
    const h = cornice.height,
      y = edge.top - h;
    const depth = Math.max(0.12, Math.min(cornice.depth, room));
    const bed = depth * 0.24;
    const soffit = y + h * 0.42;
    if (carver.has(80))
      carver.run(
        [
          [y, 0],
          [y, 0.05],
          [y + h * 0.12, 0.05],
          [y + h * 0.16, bed * 0.6],
          [soffit, bed],
          [soffit, depth * 0.86],
          [soffit + h * 0.26, depth * 0.86],
          [edge.top, depth],
          [edge.top, 0],
        ],
        0,
        edge.length,
        stone,
        ends,
      );
    const form = cornice.form;
    if (street && form !== 'plain' && edge.length >= 2) {
      const [size, spacing, drop, reach, faces, cost] =
        form === 'dentil'
          ? [0.13, 0.27, h * 0.16, bed + 0.1, FRONT | BOTTOM, 8]
          : form === 'modillion'
            ? [0.2, 0.72, h * 0.16, depth * 0.76, FRONT | SIDES | BOTTOM, 16]
            : [0.18, Math.max(0.9, input.bayWidth / 2), h * 0.62, depth * 0.72, FRONT | SIDES, 12];
      const most = form === 'dentil' ? 60 : 34;
      const count = Math.min(most, Math.floor((edge.length - size) / (spacing as number)));
      const step = (edge.length - (size as number)) / Math.max(1, count);
      const whole = carver.has((count + 1) * (cost as number));
      for (let index = 0; whole && index <= count; index++) {
        const s = step * index;
        carver.block(
          s,
          s + (size as number),
          soffit - (drop as number),
          soffit,
          bed * 0.6,
          reach as number,
          stone,
          faces as number,
        );
      }
    }
  }
  if (!street) return;
  if (spec.belts !== undefined) {
    const last = storeys.length - 1;
    for (const [index, [floor, y]] of storeys.entries()) {
      if (floor === 0 || (index === 0 && input.from !== undefined)) continue;
      if (spec.belts === 'ground' && floor !== 1) continue;
      if (spec.belts === 'ends' && floor !== 1 && (index !== last || last < 3)) continue;
      if (!carver.has(26)) break;
      const reach = Math.min(floor === 1 ? 0.2 : 0.14, room);
      carver.run(
        [
          [y - 0.14, 0],
          [y - 0.1, reach * 0.6],
          [y + 0.02, reach],
          [y + 0.1, reach],
          [y + 0.1, 0],
        ],
        0,
        edge.length,
        stone,
        ends,
      );
    }
  }
  const channels = spec.rustication;
  if (channels !== undefined && onGround(input)) {
    const upTo = storeys[Math.min(channels.floors, storeys.length) - 1];
    if (upTo === undefined) return;
    const top = Math.min(upTo[1] + upTo[2] - 0.18, underCornice(edge, spec) - 0.05);
    const start = input.base + Math.max(input.bands?.baseHeight ?? 0, channels.course * 0.5);
    for (let y = start; y < top - 0.1; y += channels.course) {
      // A joint stops at the hole of a real door or window.
      let from = 0;
      const holes = (input.structuralOpenings ?? [])
        .filter((o) => o.edge === edge.key && o.bottom < y + 0.06 && o.top > y - 0.06)
        .map((o): [number, number] => [(o.start ?? 0) - 0.1, (o.end ?? edge.length) + 0.1])
        .sort((a, b) => a[0] - b[0]);
      for (const [a, b] of [...holes, [edge.length, edge.length]] as [number, number][]) {
        if (a - from > 0.1 && carver.has(4))
          carver.polygon(
            [
              [from, y - 0.022, 0.016],
              [a, y - 0.022, 0.016],
              [a, y + 0.022, 0.016],
              [from, y + 0.022, 0.016],
            ],
            [0, 0, 1],
            brick,
            0.62,
          );
        from = Math.max(from, b);
      }
    }
  }
}

/** Everything that stands on a front, in the order it is worth its vertices. */
export function buildOrnateFront(
  edge: Edge,
  input: FacadeInput,
  picks: OrnamentPicks,
  layout: readonly FacadeDetailWindow[],
  /** The building's principal front: it has the pediment, the portico and the centre gable. */
  principal: boolean,
  out: MeshBufferBuilder,
  budget: { remaining: number },
): void {
  const front: Front = {
    edge,
    input,
    picks,
    layout,
    carver: new Carver(edge, out, budget),
    stuff: stuffOf(input, picks.spec),
    bays: baysOf(edge, input),
    storeys: storeysOf(edge, input),
    room: roomInFront(input, edge.key),
    top: underCornice(edge, picks.spec),
  };
  if (front.storeys.length === 0) return;
  buildGable(front, principal);
  if (principal) buildPediment(front);
  buildPiers(front);
  buildOrder(front);
  buildOriels(front);
  buildPortal(front, principal);
  buildDormers(front);
  buildParapet(front);
  buildBalconyRuns(front);
  buildBalconyStacks(front);
  buildHeads(front, 1);
  buildShutters(front);
  buildScreens(front);
  buildQuoins(front);
  buildHeads(front, 2);
  buildGuards(front);
}

interface Front {
  edge: Edge;
  input: FacadeInput;
  picks: OrnamentPicks;
  layout: readonly FacadeDetailWindow[];
  carver: Carver;
  stuff: Stuff;
  bays: Bays;
  storeys: [number, number, number][];
  room: number;
  /** Where the cornice starts, or the wall's top. */
  top: number;
}

/** Whether a stretch of a wall's foot is behind a shopfront. */
function behindShop(input: FacadeInput, edge: Edge, s0: number, s1: number): boolean {
  return input.shopfronts?.some((o) => o.edge === edge.key && s0 < o.end && s1 > o.start) === true;
}

/** Whether a stretch of wall is taken by a window, a real opening, a shopfront or the door. */
function taken(front: Front, s0: number, s1: number, y0: number, y1: number): boolean {
  const { edge, input, layout } = front;
  const door = input.entranceReservation;
  return (
    layout.some((w) => s0 < w.s1 + 0.05 && s1 > w.s0 - 0.05 && y0 < w.y1 && y1 > w.y0) ||
    (door?.edge === edge.key &&
      s0 < door.end + 0.1 &&
      s1 > door.start - 0.1 &&
      y0 < input.base + (input.details?.entrance?.height ?? 2.2)) ||
    (y0 < input.base + 2 && behindShop(input, edge, s0, s1)) ||
    (input.structuralOpenings?.some(
      (o) =>
        o.edge === edge.key &&
        s0 < (o.end ?? edge.length) + 0.12 &&
        s1 > (o.start ?? 0) - 0.12 &&
        y0 < o.top + 0.12 &&
        y1 > o.bottom - 0.12,
    ) ??
      false)
  );
}

/**
 * Each floor's windows, lowest floor first. A row is dressed whole or left plain: a budget that ran
 * out halfway along one would show as a fault, a plainer top floor reads as built that way.
 */
function rows(layout: readonly FacadeDetailWindow[]): FacadeDetailWindow[][] {
  const floors = new Map<number, FacadeDetailWindow[]>();
  for (const window of layout) {
    const row = floors.get(window.floor);
    if (row === undefined) floors.set(window.floor, [window]);
    else row.push(window);
  }
  return [...floors.entries()].sort((p, q) => p[0] - q[0]).map(([, row]) => row);
}

function buildHeads(front: Front, floors: 1 | 2): void {
  const { layout, picks, carver, stuff, storeys } = front;
  if ((floors === 1 ? picks.principal : picks.upper) === 'none') return;
  for (const row of rows(layout)) {
    const floor = row[0]?.floor ?? 0;
    if (floors === 1 ? floor !== 1 : floor < 2) continue;
    const storey = storeys.find(([index]) => index === floor);
    if (storey === undefined) continue;
    const over = Math.min(storey[1] + storey[2] - 0.12, front.top - 0.04);
    const heads: {
      window: FacadeDetailWindow;
      kind: Exclude<ArchWindowHead, 'none' | 'alternating'>;
    }[] = [];
    let cost = 0;
    for (const window of row) {
      if (window.storefront) continue;
      const kind = headAt(picks, floor, window.bay);
      if (kind === 'none' || kind === 'alternating') continue;
      // An arched window's own archivolt is its head; a keystone still suits it.
      if (window.arched && kind !== 'keystone') continue;
      heads.push({ window, kind });
      cost += HEAD_COSTS[kind] + (floors === 1 ? CONSOLES_COST : 0);
    }
    if (!carver.has(cost)) continue;
    for (const { window, kind } of heads) {
      const thin = kind === 'jack' || kind === 'lintel' ? 0.07 : floor > 3 ? 0.12 : 0.14;
      const y = window.y1 + thin;
      windowHead(
        carver,
        kind,
        window.s0 - thin,
        window.s1 + thin,
        y,
        over - y,
        stuff.stone,
        stuff.brick,
        floors === 1,
      );
    }
  }
}

/** Vertices of one member of the giant order, base and capital included. */
const ORDER_COST = 64;

function buildOrder(front: Front): void {
  const { picks, carver, stuff, bays, storeys, input, room } = front;
  const spec = picks.spec.order;
  if (spec === undefined || bays.count < 1 || storeys.length < 2) return;
  const width = input.windows?.width ?? 1;
  const pier = bays.width - Math.min(width, bays.width - 0.5) - 0.32;
  const w = Math.max(0.24, Math.min(0.95, pier * 0.8));
  const reach = spec.form === 'column' ? w * 0.62 : Math.min(0.2, w * 0.4);
  if (pier < 0.26 || room < reach + 0.1) return;
  const first = storeys[1] as [number, number, number];
  const y1 = front.top;
  const plinth = Math.min(0.5, w * 0.7),
    capital = Math.min(0.75, w * 0.95);
  const every = carver.spread(spec.every, (n) => bothEnds(bays.count, n).length, ORDER_COST);
  if (every === undefined) return;
  for (const index of bothEnds(bays.count, every)) {
    const s = Math.max(
      w / 2 + 0.08,
      Math.min(front.edge.length - w / 2 - 0.08, bays.start + index * bays.width),
    );
    let y0 = first[1] + 0.12;
    if (
      spec.from === 'ground' &&
      onGround(input) &&
      !taken(front, s - w * 0.6, s + w * 0.6, input.base, y0)
    )
      y0 = input.base;
    if (y1 - y0 < 2.4 || taken(front, s - w / 2, s + w / 2, y0, y1)) continue;
    carver.block(s - w * 0.62, s + w * 0.62, y0, y0 + plinth, 0, reach + w * 0.14, stuff.stone);
    const low = y0 + plinth,
      high = y1 - capital;
    if (spec.form === 'column') column(carver, s, w / 2, 0.06, low, high, stuff.stone, 5);
    else carver.block(s - w / 2, s + w / 2, low, high, 0, reach, stuff.stone, FRONT | SIDES);
    // A capital that flares from the shaft to a square abacus.
    const flare = w * 0.66,
      neck = w * 0.5;
    const out0 = spec.form === 'column' ? w * 0.56 : reach,
      out1 = reach + w * 0.2;
    const cap = high + capital * 0.72;
    carver.polygon(
      [
        [s - neck, high, out0],
        [s + neck, high, out0],
        [s + flare, cap, out1],
        [s - flare, cap, out1],
      ],
      [0, -0.35, 0.94],
      stuff.stone,
      0.92,
    );
    for (const sign of [-1, 1])
      carver.polygon(
        [
          [s + sign * neck, high, 0],
          [s + sign * neck, high, out0],
          [s + sign * flare, cap, out1],
          [s + sign * flare, cap, 0],
        ],
        [sign, -0.3, 0],
        stuff.stone,
        0.8,
      );
    carver.block(s - w * 0.7, s + w * 0.7, cap, y1, 0, out1 + 0.03, stuff.stone, 11);
  }
}

/** A shaft from `y0` to `y1`: `facets` faces of its outer half, or all round for a free one. */
function column(
  carver: Carver,
  s: number,
  r: number,
  d: number,
  y0: number,
  y1: number,
  stone: WallSurface,
  facets: number,
  round = false,
): void {
  const sweep = round ? 2 * dmath.PI : dmath.PI;
  // A shaft narrows a little toward its capital.
  const top = r * 0.88;
  for (let index = 0; index < facets; index++) {
    const a = (sweep * index) / facets,
      b = (sweep * (index + 1)) / facets,
      m = (a + b) / 2;
    const ca = dmath.cos(a),
      sa = dmath.sin(a),
      cb = dmath.cos(b),
      sb = dmath.sin(b);
    carver.polygon(
      [
        [s + r * ca, y0, d + r * sa],
        [s + r * cb, y0, d + r * sb],
        [s + top * cb, y1, d + top * sb],
        [s + top * ca, y1, d + top * sa],
      ],
      [dmath.cos(m), 0, dmath.sin(m)],
      stone,
    );
  }
}

function buildQuoins(front: Front): void {
  const { picks, carver, stuff, edge, input } = front;
  if (picks.spec.quoins !== true) return;
  const course = 0.42;
  const long = Math.min(0.62, input.cornerMargin + 0.2),
    short = long * 0.62;
  const foot = (input.from ?? input.base) + (input.bands?.baseHeight ?? 0);
  const count = Math.min(48, Math.floor((front.top - foot) / course));
  if (!carver.has(count * 8)) return;
  for (let index = 0; index < count; index++) {
    const y0 = foot + index * course + 0.02,
      y1 = y0 + course - 0.04;
    const width = index % 2 === 0 ? long : short;
    for (const [s0, s1] of [
      [0, width],
      [edge.length - width, edge.length],
    ] as const)
      if (!taken(front, s0, s1, y0, y1)) carver.block(s0, s1, y0, y1, 0, 0.035, stuff.stone, FRONT);
  }
}

function buildParapet(front: Front): void {
  const { picks, carver, stuff, edge, input, bays } = front;
  const height = input.parapet ?? 0;
  const form = picks.spec.parapet;
  if (form === undefined || height < 0.45 || !edge.flatTop) return;
  const foot = edge.top + 0.12,
    head = edge.top + height - 0.1;
  const posts: number[] = [0.22];
  for (let index = 1; index < bays.count; index++) {
    const s = bays.start + index * bays.width;
    if (index % 2 === 0 || bays.width > 2.6) posts.push(s);
  }
  posts.push(edge.length - 0.22);
  if (carver.has(24))
    carver.run(
      [
        [head, 0],
        [head, 0.07],
        [head + 0.1, 0.07],
        [head + 0.1, 0],
      ],
      0,
      edge.length,
      stuff.stone,
    );
  const gap = Math.max(0.3, edge.length / 70);
  if (!carver.has(posts.length * 12)) return;
  const between = form === 'panels' ? posts.length : Math.ceil(edge.length / gap);
  const filled = carver.has(posts.length * 12 + between * 4);
  for (let index = 0; index < posts.length; index++) {
    const s = posts[index] as number;
    carver.block(s - 0.2, s + 0.2, edge.top, head, 0, 0.06, stuff.stone, FRONT | SIDES);
    const next = posts[index + 1];
    if (next === undefined || !filled) continue;
    const a = s + 0.26,
      b = next - 0.26;
    if (b - a < 0.4) continue;
    if (form === 'panels') {
      carver.polygon(
        [
          [a, foot + 0.06, 0.012],
          [b, foot + 0.06, 0.012],
          [b, head - 0.08, 0.012],
          [a, head - 0.08, 0.012],
        ],
        [0, 0, 1],
        stuff.stone,
        0.8,
      );
      continue;
    }
    // Between balusters the shade behind them shows: the gaps are what is drawn.
    const slots = Math.max(1, Math.floor((b - a) / gap));
    const step = (b - a) / slots;
    for (let slot = 0; slot < slots; slot++) {
      const middle = a + (slot + 0.5) * step;
      carver.polygon(
        [
          [middle - step * 0.25, foot, 0.012],
          [middle + step * 0.25, foot, 0.012],
          [middle + step * 0.25, head - 0.04, 0.012],
          [middle - step * 0.25, head - 0.04, 0.012],
        ],
        [0, 0, 1],
        stuff.stone,
        0.42,
      );
    }
  }
}

function buildPediment(front: Front): void {
  const { picks, carver, stuff, edge, input, bays } = front;
  const spec = picks.spec.pediment;
  if (spec === undefined || !picks.pediment || !edge.flatTop || edge.length < 9) return;
  if (input.gableEnds?.has(edge.key) === true || bays.count < 3 || !carver.has(60)) return;
  // Over an odd number of middle bays where the front has an odd number, else an even one.
  let span = Math.max(1, Math.round(bays.count * 0.42));
  if ((span - bays.count) % 2 !== 0) span++;
  const width = Math.min(span * bays.width + 0.8, edge.length - 0.6);
  const depth = Math.max(0.2, Math.min(picks.spec.cornice?.depth ?? 0.3, front.room));
  const rise = Math.min(3, width * (spec.form === 'segmental' ? 0.17 : 0.2));
  const middle = edge.length / 2;
  pediment(
    carver,
    spec.form,
    middle - width / 2,
    middle + width / 2,
    edge.top - 0.02,
    0.28,
    rise,
    depth + 0.05,
    stuff.stone,
    0.9,
  );
}

function buildPiers(front: Front): void {
  const { picks, carver, stuff, edge, input, bays, storeys } = front;
  const spec = picks.spec.piers;
  if (spec === undefined || bays.count < 1) return;
  const depth = Math.min(spec.depth, front.room);
  if (depth < 0.05) return;
  const glass = input.windows?.style === 'grid' ? bays.width - 0.3 : (input.windows?.width ?? 1);
  const w = Math.max(0.26, Math.min(0.8, (bays.width - Math.min(glass, bays.width - 0.5)) * 0.7));
  const parapet = edge.flatTop ? (input.parapet ?? 0) : 0;
  const top = edge.top + (edge.flatTop ? parapet + spec.crown : 0);
  const every = carver.spread(
    Math.max(spec.every, Math.ceil(bays.count / 40)),
    (n) => bothEnds(bays.count, n).length,
    top > edge.top + 0.05 ? 32 : 12,
  );
  if (every === undefined) return;
  for (const index of bothEnds(bays.count, every)) {
    const s = Math.max(w / 2, Math.min(edge.length - w / 2, bays.start + index * bays.width));
    let y0 = input.from ?? input.base;
    if (taken(front, s - w / 2, s + w / 2, y0, edge.top)) {
      const first = storeys[1];
      if (input.windows?.style !== 'punched' || first === undefined) continue;
      y0 = first[1];
      if (taken(front, s - w / 2, s + w / 2, y0, edge.top)) continue;
    }
    carver.block(s - w / 2, s + w / 2, y0, edge.top, 0, depth, stuff.stone, FRONT | SIDES);
    if (top > edge.top + 0.05)
      carver.block(s - w / 2, s + w / 2, edge.top, top, -0.3, depth, stuff.stone, 23);
  }
  if (!spec.spandrels || input.windows?.style !== 'punched') return;
  if (!carver.has(front.layout.length * 4)) return;
  const panel: WallSurface = {
    slot: 'trim',
    ref: FLAT_REF,
    color: input.paint !== undefined ? [...input.paint] : recessed(stuff.stone.color, 0.62),
  };
  for (const window of front.layout) {
    if (window.storefront) continue;
    const under = window.y0 - 0.16;
    const above = front.layout.find((w) => w.bay === window.bay && w.floor === window.floor - 1);
    const y0 = above === undefined || above.storefront ? under - 0.5 : above.y1 + 0.18;
    if (under - y0 < 0.25) continue;
    carver.block(window.s0, window.s1, y0, under, 0, 0.045, panel, FRONT);
  }
}

function buildBalconyRuns(front: Front): void {
  const { picks, storeys, edge, bays } = front;
  const spec = picks.spec.balconies;
  if (spec === undefined || spec.runs === 'none' || bays.count < 1) return;
  const floors = [storeys[1]];
  if (spec.runs === 'ends' && storeys.length >= 4) floors.push(storeys[storeys.length - 1]);
  const s0 = Math.max(0.15, bays.start - 0.1),
    s1 = Math.min(edge.length - 0.15, edge.length - bays.start + 0.1);
  for (const storey of floors)
    if (storey !== undefined) balcony(front, s0, s1, storey[1], spec.form);
}

/** A slab and its guard from `s0` to `s1` at floor height `y`. */
function balcony(front: Front, s0: number, s1: number, y: number, form: 'iron' | 'stone'): void {
  const { carver, stuff, room } = front;
  const depth = Math.min(form === 'iron' ? 0.62 : 0.8, room - 0.05);
  if (depth < 0.35 || s1 - s0 < 0.8) return;
  const spacing = Math.max(form === 'iron' ? 0.24 : 0.32, (s1 - s0) / 56);
  const count = Math.max(2, Math.floor((s1 - s0) / spacing));
  if (!carver.has(60 + count * 4)) return;
  const rail = form === 'iron' ? stuff.iron : stuff.stone;
  carver.run(
    [
      [y - 0.2, 0],
      [y - 0.16, depth - 0.08],
      [y - 0.02, depth],
      [y - 0.02, 0],
    ],
    s0,
    s1,
    stuff.stone,
  );
  const thick = form === 'iron' ? 0.05 : 0.14;
  const face = depth - 0.04;
  const high = y + 0.95;
  carver.block(s0, s1, high - thick, high, face - thick, face, rail, FRONT | SIDES | TOP | BOTTOM);
  if (form === 'stone') carver.block(s0, s1, y - 0.02, y + 0.12, 0, face, rail, FRONT | SIDES);
  for (const s of [s0, s1 - thick])
    carver.block(s, s + thick, high - thick, high, 0, face - thick, rail, SIDES | TOP);
  const w = form === 'iron' ? 0.028 : 0.14;
  for (let index = 0; index <= count; index++) {
    const s = s0 + w / 2 + ((s1 - s0 - w) * index) / count;
    carver.block(s - w / 2, s + w / 2, y, high - thick, 0, face - thick / 2, rail, FRONT);
  }
}

/** Vertices of a flat's balcony with a solid parapet, and of the blind over one. */
const PARAPET_BALCONY_COST = 36;
const BLIND_COST = 12;
/** Bars of a flat's railed balcony, and the vertices of all of it. */
const STACK_BARS = 9;
const RAILED_BALCONY_COST = 44 + STACK_BARS * 4;

/** Balconies of single flats: every floor of a front has them, at a wider spacing if it must. */
function buildBalconyStacks(front: Front): void {
  const { picks, layout, carver, stuff, storeys, edge, input } = front;
  const spec = picks.spec.balconies?.stacks;
  if (spec === undefined) return;
  const depth = Math.min(spec.depth, front.room - 0.05);
  if (depth < 0.4) return;
  const solid = spec.railing === 'solid';
  const each =
    (solid ? PARAPET_BALCONY_COST : RAILED_BALCONY_COST) + (spec.awnings ? BLIND_COST : 0);
  let every = spec.every;
  const standing = (window: FacadeDetailWindow): boolean =>
    window.floor > 0 && !window.storefront && window.bay % every === 0;
  while (every <= 8 && !carver.has(layout.filter(standing).length * each)) every *= 2;
  if (every > 8) return;
  const blind: WallSurface = {
    slot: 'trim',
    ref: FLAT_REF,
    color: input.paint !== undefined ? [...input.paint] : stuff.stone.color,
  };
  for (const window of layout) {
    if (!standing(window)) continue;
    const y = storeys.find(([floor]) => floor === window.floor)?.[1];
    if (y === undefined) continue;
    const s0 = Math.max(0.1, window.s0 - 0.24),
      s1 = Math.min(edge.length - 0.1, window.s1 + 0.24);
    const high = y + 0.95;
    if (high + 0.2 > edge.top) continue;
    if (solid) {
      // One shell: outside, foot and rim, then the floor and what is seen of the inside.
      carver.block(s0, s1, y - 0.14, high, 0, depth, stuff.stone, FRONT | SIDES | BOTTOM);
      carver.block(s0, s1, high - 0.01, high, depth - 0.09, depth, stuff.stone, TOP);
      carver.block(s0, s1, y - 0.14, y, 0, depth, stuff.stone, TOP);
      carver.block(s0, s1, y, high, depth - 0.09, depth, stuff.stone, BACK);
      for (const [s, sign] of [
        [s0 + 0.01, 1],
        [s1 - 0.01, -1],
      ] as const)
        carver.polygon(
          [
            [s, y, 0],
            [s, y, depth],
            [s, high, depth],
            [s, high, 0],
          ],
          [sign, 0, 0],
          stuff.stone,
          0.8,
        );
    } else {
      carver.block(s0, s1, y - 0.14, y, 0, depth, stuff.stone, FRONT | SIDES | TOP | BOTTOM);
      carver.block(s0, s1, high - 0.05, high, depth - 0.05, depth, stuff.iron, FRONT | TOP);
      for (const s of [s0, s1 - 0.05])
        carver.block(s, s + 0.05, high - 0.05, high, 0, depth, stuff.iron, SIDES);
      for (let index = 0; index < STACK_BARS; index++) {
        const s = s0 + ((s1 - s0 - 0.03) * index) / (STACK_BARS - 1);
        carver.block(s, s + 0.03, y, high - 0.05, 0, depth - 0.02, stuff.iron, FRONT);
      }
    }
    const slot = hashCoord(window.bay, window.floor, input.salt ^ 0x51);
    if (spec.awnings === undefined || unit01(slot, 0) >= spec.awnings) continue;
    const top = Math.min(window.y1 + 0.22, edge.top - 0.1),
      reach = Math.min(depth, 1.2);
    const foot = top - 0.42 * reach;
    const slope: P = [0, reach, 0.42 * reach];
    const cloth: P[] = [
      [s0, top, 0.02],
      [s1, top, 0.02],
      [s1, foot, reach],
      [s0, foot, reach],
    ];
    carver.polygon(cloth, slope, blind);
    carver.polygon(cloth, [0, -reach, -0.42 * reach], blind, 0.6);
    carver.block(s0, s1, foot - 0.2, foot, 0, reach, blind, FRONT);
  }
}

/** Vertices of a window's pair of shutters, with their edges and louvres, and as flat leaves. */
const SHUTTER_COST = 32;
const FLAT_SHUTTER_COST = 8;

/** Leaves folded back against the wall at every window of a front, or at none. */
function buildShutters(front: Front): void {
  const { layout, carver, stuff, edge, input } = front;
  if (input.details?.shutters !== true || input.windows?.style !== 'punched') return;
  const paint: WallSurface = {
    slot: 'trim',
    ref: FLAT_REF,
    color: input.paint !== undefined ? [...input.paint] : recessed(stuff.stone.color, 0.42),
  };
  const hung = layout.filter((window) => !window.storefront);
  const boards = carver.has(hung.length * SHUTTER_COST);
  if (!boards && !carver.has(hung.length * FLAT_SHUTTER_COST)) return;
  for (const { s0, s1, y0, y1 } of hung) {
    const width = Math.min((s1 - s0) * 0.42, (input.bayWidth - (s1 - s0)) * 0.36, 0.55);
    if (width < 0.13) continue;
    for (const [a, b] of [
      [s0 - width - 0.08, s0 - 0.08],
      [s1 + 0.08, s1 + width + 0.08],
    ] as const) {
      if (a < 0.1 || b > edge.length - 0.1 || taken(front, a, b, y0, y1)) continue;
      carver.block(a, b, y0, y1, 0, 0.05, paint, boards ? FRONT | SIDES : FRONT);
      if (!boards) continue;
      // The louvred panel inside the frame of the leaf.
      const panel = { ...paint, color: recessed(paint.color, 0.72) };
      carver.block(a + 0.06, b - 0.06, y0 + 0.1, y1 - 0.1, 0, 0.056, panel, FRONT);
    }
  }
}

/** Vertices of one window's guard at its most bars. */
const GUARD_COST = 40;

/** A guard across the foot of each window that has no running balcony. */
function buildGuards(front: Front): void {
  const { picks, layout, carver, stuff, storeys } = front;
  const spec = picks.spec.balconies;
  if (spec?.windows !== true) return;
  const last = storeys[storeys.length - 1]?.[0];
  const rail = spec.form === 'iron' ? stuff.iron : stuff.stone;
  for (const row of rows(layout)) {
    const floor = row[0]?.floor ?? 0;
    if (floor === 0 || (spec.runs !== 'none' && floor === 1)) continue;
    if (spec.runs === 'ends' && floor === last && storeys.length >= 4) continue;
    const guarded = row.filter((window) => !window.storefront);
    if (!carver.has(guarded.length * GUARD_COST)) return;
    for (const window of guarded) {
      const s0 = window.s0 - 0.06,
        s1 = window.s1 + 0.06;
      const y0 = window.y0 + 0.06,
        y1 = y0 + 0.62;
      carver.block(s0, s1, y1 - 0.05, y1, 0.16, 0.21, rail, FRONT | TOP);
      carver.block(s0, s1, y0, y0 + 0.04, 0.16, 0.21, rail, FRONT);
      const bars = Math.max(3, Math.min(6, Math.round((s1 - s0) / 0.2)));
      for (let index = 0; index <= bars; index++) {
        const s = s0 + ((s1 - s0 - 0.026) * index) / bars;
        carver.block(s, s + 0.026, y0, y1, 0.16, 0.2, rail, FRONT);
      }
    }
  }
}

function buildScreens(front: Front): void {
  const { picks, carver, stuff, edge, bays, storeys, layout, input } = front;
  const spec = picks.spec.screens;
  if (spec === undefined || bays.count < 1) return;
  const depth = Math.min(spec.depth, front.room);
  if (depth < 0.12) return;
  const s0 = bays.start,
    s1 = edge.length - bays.start;
  if (spec.form === 'lattice') {
    const screened = (window: FacadeDetailWindow, every: number): boolean =>
      window.floor > 0 && !window.storefront && (window.bay + window.floor) % every === 0;
    const every = carver.spread(2, (n) => layout.filter((w) => screened(w, n)).length, 44);
    if (every === undefined) return;
    for (const window of layout) {
      if (!screened(window, every)) continue;
      const a = window.s0 - 0.14,
        b = window.s1 + 0.14;
      const y0 = window.y0 - 0.2,
        y1 = window.y1 + 0.16;
      carver.block(a, b, y0, y1, 0, depth, stuff.timber, 15);
      const rows = 5;
      for (let row = 0; row < rows; row++) {
        const y = y0 + 0.12 + ((y1 - y0 - 0.2) * row) / rows;
        carver.polygon(
          [
            [a + 0.08, y, depth + 0.01],
            [b - 0.08, y, depth + 0.01],
            [b - 0.08, y + ((y1 - y0) / rows) * 0.5, depth + 0.01],
            [a + 0.08, y + ((y1 - y0) / rows) * 0.5, depth + 0.01],
          ],
          [0, 0, 1],
          stuff.timber,
          0.45,
        );
      }
    }
    return;
  }
  const shaded = storeys.filter(([floor]) => floor > 0);
  if (shaded.length === 0) return;
  if (spec.form !== 'fins')
    for (const [, y, h] of shaded) {
      if (!carver.has(20) || y + h > edge.top + 0.05) break;
      carver.block(s0, s1, y + h - 0.2, y + h - 0.08, 0, depth, stuff.stone, 15);
    }
  if (spec.form !== 'shelves') {
    const low = (shaded[0] as [number, number, number])[1] - 0.05;
    // On the lines between bays, and down the middle of a glazed one, never across a window.
    const perBay = bays.width > 2.6 && input.windows?.style !== 'punched' ? 2 : 1;
    const count = bays.count * perBay;
    const every = carver.spread(
      Math.max(1, Math.ceil(count / 44)),
      (n) => Math.floor(count / n) + 1,
      16,
    );
    if (every === undefined) return;
    for (let index = 0; index <= count; index += every) {
      const s = s0 + ((s1 - s0) * index) / count;
      carver.block(s - 0.05, s + 0.05, low, edge.top - 0.05, 0, depth * 0.9, stuff.stone, 11);
    }
  }
}

/** Where the way in is on this front, if it is on it: a real door, or the facade's own. */
function doorOf(front: Front): { start: number; end: number; top: number } | undefined {
  const { edge, input } = front;
  const real = input.structuralOpenings?.find(
    (o) =>
      o.edge === edge.key &&
      o.kind === 'door' &&
      o.start !== undefined &&
      o.end !== undefined &&
      o.bottom < input.base + 0.5,
  );
  if (real?.start !== undefined && real.end !== undefined)
    return { start: real.start, end: real.end, top: real.top };
  const own = input.entranceReservation;
  const height = input.details?.entrance?.height;
  if (own?.edge !== edge.key || height === undefined) return undefined;
  return { start: own.start, end: own.end, top: input.base + 0.035 + height };
}

function buildPortal(front: Front, principal: boolean): void {
  const { picks, carver, stuff, input, storeys, edge } = front;
  const door = doorOf(front);
  if (door === undefined || !onGround(input)) return;
  // The shop's own front frames its door.
  if (behindShop(input, edge, door.start, door.end)) return;
  if (picks.portico && buildPortico(front, door)) return;
  const form = picks.spec.portal;
  if (form === undefined || !carver.has(110)) return;
  const storey = storeys[0] as [number, number, number];
  const over = storey[1] + storey[2] - 0.16;
  const jamb = principal ? 0.26 : 0.2;
  const s0 = door.start - 0.12,
    s1 = door.end + 0.12;
  if (s0 - jamb < 0.02 || s1 + jamb > edge.length - 0.02) return;
  // Windows and real openings stay clear of the jambs: a tight bay keeps its plain door.
  if (front.layout.some((w) => w.floor === 0 && w.s1 > s0 - jamb - 0.05 && w.s0 < s1 + jamb + 0.05))
    return;
  const jambs = (y1: number): void => {
    for (const [a, b] of [
      [s0 - jamb, s0],
      [s1, s1 + jamb],
    ] as const)
      carver.block(a, b, input.base, y1, 0, 0.24, stuff.stone, FRONT | SIDES);
  };
  const width = s1 - s0;
  const spring = door.top + 0.14;
  if (form === 'arch') {
    const shape = spring + width / 2 + 0.2 <= over ? 'round' : 'segmental';
    if (spring + ARCH_RISE[shape] * width + 0.2 <= over) {
      const opening: Opening = {
        s0,
        s1,
        y0: spring - 0.02,
        y1: spring + ARCH_RISE[shape] * width,
        arch: { shape, spring },
      };
      glaze(carver, input, opening, 0, -7, input.window.color);
      jambs(spring);
      const curve = archCurve(s0, s1, spring, shape);
      for (let index = 0; index + 1 < curve.length; index++) {
        const p = curve[index] as ArchPoint,
          q = curve[index + 1] as ArchPoint;
        carver.polygon(
          [
            [p.s, p.y, 0.24],
            [q.s, q.y, 0.24],
            [q.s + q.ns * jamb, q.y + q.ny * jamb, 0.24],
            [p.s + p.ns * jamb, p.y + p.ny * jamb, 0.24],
          ],
          [0, 0, 1],
          stuff.stone,
        );
      }
      return;
    }
  }
  const y = door.top + 0.14;
  const room = over - y;
  if (room < 0.16) return;
  jambs(y);
  const a = s0 - jamb - 0.08,
    b = s1 + jamb + 0.08;
  const rise = Math.min(room - 0.16, (b - a) * (form === 'segmental' ? 0.16 : 0.22));
  if (form === 'cornice' || form === 'arch' || rise < 0.2)
    carver.block(a, b, y, y + Math.min(0.24, room), 0, 0.4, stuff.stone, 15);
  else
    pediment(
      carver,
      form === 'segmental' ? 'segmental' : 'triangular',
      a,
      b,
      y,
      0.16,
      rise,
      0.4,
      stuff.stone,
    );
}

/** A columned porch in front of the door; false where the front has no room for one. */
function buildPortico(front: Front, door: { start: number; end: number }): boolean {
  const { picks, carver, stuff, edge, input, storeys, room } = front;
  const spec = picks.spec.portico;
  if (spec === undefined || edge.length < 9 || room < spec.depth + 0.3) return false;
  const rises = Math.min(spec.storeys, storeys.length);
  const last = storeys[rises - 1] as [number, number, number];
  const head = Math.min(last[1] + last[2] + 0.1, front.top);
  const height = head - input.base;
  const r = Math.max(0.16, Math.min(0.55, height * 0.052));
  // The way in is between the middle two: an even number of them, a door's width apart.
  const gap = Math.max(1.7, door.end - door.start + 2.5 * r, Math.min(3.2, height * 0.3));
  const fits = Math.min(spec.columns, 1 + Math.floor((edge.length - 1.4) / gap));
  const count = Math.max(2, fits - (fits % 2));
  if (height < 2.8 || !carver.has(count * 72 + 110)) return false;
  const width = (count - 1) * gap;
  const middle = Math.max(
    width / 2 + r + 0.4,
    Math.min(edge.length - width / 2 - r - 0.4, (door.start + door.end) / 2),
  );
  const a = middle - width / 2 - r - 0.25,
    b = middle + width / 2 + r + 0.25;
  const depth = spec.depth;
  const beam = Math.min(0.9, height * 0.11);
  // The floor it stands on runs into the ground, so it meets a pavement that falls away.
  carver.block(a, b, input.base - 0.6, input.base + 0.02, 0, depth + 0.25, stuff.stone);
  carver.block(a, b, input.base - 0.6, input.base - 0.13, 0, depth + 0.6, stuff.stone);
  const d = depth - r - 0.05;
  for (let index = 0; index < count; index++) {
    const s = middle - width / 2 + index * gap;
    const foot = input.base + 0.02,
      neck = head - beam;
    carver.block(
      s - r * 1.25,
      s + r * 1.25,
      foot,
      foot + r * 0.7,
      d - r * 1.25,
      d + r * 1.25,
      stuff.stone,
      23,
    );
    column(carver, s, r, d, foot + r * 0.7, neck - r * 0.8, stuff.stone, 8, true);
    carver.block(
      s - r * 1.2,
      s + r * 1.2,
      neck - r * 0.8,
      neck,
      d - r * 1.2,
      d + r * 1.2,
      stuff.stone,
      27,
    );
  }
  carver.run(
    [
      [head - beam, 0],
      [head - beam, depth],
      [head, depth],
      [head, 0],
    ],
    a,
    b,
    stuff.stone,
  );
  const rise = Math.min(3.2, (b - a) * 0.2, edge.top + 1.8 - head);
  if (rise > 0.4)
    pediment(carver, 'triangular', a - 0.2, b + 0.2, head, 0.2, rise, depth + 0.25, stuff.stone);
  return true;
}

function buildOriels(front: Front): void {
  const { picks, carver, stuff, edge, input, storeys, bays } = front;
  const spec = picks.spec.oriels;
  const plan = planOriels(edge, input, picks);
  if (spec === undefined || plan === undefined) return;
  const first = storeys[plan.first] as [number, number, number];
  const y0 = plan.first === 0 ? input.base - 0.4 : first[1] - 0.12;
  const y1 = front.top - 0.06;
  const w = Math.min(bays.width - 0.24, 3.2);
  const depth = plan.depth;
  const cost = 40 + (plan.last - plan.first + 1) * 40;
  for (const bay of plan.bays) {
    const middle = bays.start + (bay + 0.5) * bays.width;
    const a = middle - w / 2,
      b = middle + w / 2;
    const slant = spec.form === 'canted' ? Math.min(depth * 0.8, w * 0.28) : 0;
    const plane: [number, number][] = [
      [a, 0],
      [a + slant, depth],
      [b - slant, depth],
      [b, 0],
    ];
    // The bay's windows were left out for it, so it is drawn whatever is left of the allowance.
    for (let side = 0; side < 3; side++) {
      const [sa, da] = plane[side] as [number, number],
        [sb, db] = plane[side + 1] as [number, number];
      const length = dmath.hypot(sb - sa, db - da);
      const n: P = [-(db - da) / length, 0, (sb - sa) / length];
      carver.polygon(
        [
          [sa, y0, da],
          [sb, y0, db],
          [sb, y1, db],
          [sa, y1, da],
        ],
        n,
        spec.form === 'box' && picks.spec.material !== 'wall' ? stuff.stone : stuff.brick,
        side === 1 ? 1 : 0.92,
      );
      const pa = carver.at([sa, 0, da]),
        pb = carver.at([sb, 0, db]);
      const face: Edge = {
        a: [pa[0], pa[2]],
        dir: [(pb[0] - pa[0]) / length, (pb[2] - pa[2]) / length],
        normal: [(pb[2] - pa[2]) / length, 0, -(pb[0] - pa[0]) / length],
        length,
        top: y1,
        flatTop: true,
        key: edge.key,
      };
      const on = new Carver(face, carver.out, carver.budget);
      const margin = side === 1 ? 0.2 : Math.min(0.12, length * 0.16);
      if (length - 2 * margin < 0.2) continue;
      for (const [floor, base, tall] of storeys) {
        if (floor < plan.first || floor > plan.last) continue;
        const sill = base + Math.min(0.75, (input.windows?.sill ?? 0.8) * 0.9);
        const head = Math.min(base + tall - 0.42, y1 - 0.24);
        if (head - sill < 0.6) continue;
        glaze(
          on,
          input,
          { s0: margin, s1: length - margin, y0: sill, y1: head },
          bay,
          floor,
          input.window.color,
        );
        if (side === 1) {
          on.block(length / 2 - 0.05, length / 2 + 0.05, sill, head, 0, 0.07, stuff.stone, FRONT);
          on.block(0, length, sill - 0.1, sill, 0, 0.08, stuff.stone, FRONT | TOP);
          on.block(0, length, head, head + 0.12, 0, 0.08, stuff.stone, FRONT | TOP);
        }
      }
    }
    const lid = (y: number, up: 1 | -1, surface: WallSurface): void =>
      carver.polygon(
        plane.map(([s, d]): P => [s, y, d]),
        [0, up, 0],
        surface,
        up > 0 ? 1 : 0.55,
      );
    lid(y1, 1, stuff.stone);
    if (plan.first > 0) lid(y0, -1, stuff.stone);
    if (carver.has(cost))
      carver.block(
        a + slant - 0.05,
        b - slant + 0.05,
        y1 - 0.16,
        y1 + 0.02,
        0,
        depth + 0.1,
        stuff.stone,
        15,
      );
  }
}

function buildDormers(front: Front): void {
  const { picks, carver, stuff, edge, input, bays } = front;
  const spec = picks.spec.dormers;
  const attic = input.attic;
  if (spec === undefined || attic === undefined || !edge.flatTop || bays.count < 1) return;
  const height = Math.min(1.9, attic.height - 0.2);
  if (height < 1 || attic.slope < 0.7) return;
  const w = Math.min(1.5, bays.width - 0.7);
  if (w < 0.8) return;
  const y0 = edge.top + 0.06,
    y1 = y0 + height * 0.8;
  // Just behind the wall's face: the slope's foot is at the eave, and it runs back from there.
  const face = -0.1;
  const behind = (y: number): number => -(y - edge.top) / attic.slope - 0.05;
  const roof = input.roof ?? stuff.stone;
  const every = carver.spread(spec.every, (n) => chosenBays(bays.count, n).length, 60);
  if (every === undefined) return;
  for (const bay of chosenBays(bays.count, every)) {
    const middle = bays.start + (bay + 0.5) * bays.width;
    const a = middle - w / 2,
      b = middle + w / 2;
    carver.block(a, b, y0 - 0.1, y1, face, face, stuff.stone, FRONT);
    glaze(
      carver,
      input,
      { s0: a + 0.17, s1: b - 0.17, y0: y0 + 0.16, y1: y1 - 0.12 },
      bay,
      900,
      input.window.color,
    );
    for (const [s, sign] of [
      [a, -1],
      [b, 1],
    ] as const)
      carver.polygon(
        [
          [s, y0 - 0.1, face],
          [s, y1, face],
          [s, y1, Math.min(face - 0.05, behind(y1))],
        ],
        [sign, 0, 0],
        roof,
        0.85,
      );
    const back = -Math.min(face - 0.05, behind(y1 + height * 0.2));
    if (spec.head === 'flat')
      carver.block(
        a - 0.08,
        b + 0.08,
        y1,
        y1 + 0.12,
        -back,
        face + 0.12,
        stuff.stone,
        FRONT | SIDES | TOP,
      );
    else
      pediment(
        carver,
        spec.head === 'segmental' ? 'segmental' : 'triangular',
        a - 0.1,
        b + 0.1,
        y1,
        0.08,
        height * 0.2,
        face + 0.16,
        stuff.stone,
        back,
      );
  }
}

/** Half a shaped gable's outline: points of half-width and height, from its foot to its top. */
const GABLES: Readonly<Record<'bell' | 'mission', readonly (readonly [number, number])[]>> = {
  bell: [
    [1, 0],
    [0.99, 0.12],
    [0.82, 0.27],
    [0.63, 0.46],
    [0.5, 0.64],
    [0.42, 0.84],
    [0.42, 1.04],
    [0.24, 1.16],
    [0, 1.2],
  ],
  mission: [
    [1, 0],
    [1, 0.3],
    [0.78, 0.36],
    [0.74, 0.6],
    [0.52, 0.76],
    [0.46, 1],
    [0.24, 1.14],
    [0, 1.18],
  ],
};

function gableOutline(form: 'stepped' | 'bell' | 'mission', steps: number): [number, number][] {
  if (form !== 'stepped') return GABLES[form].map(([x, y]) => [x, y]);
  // Each step stands over the slope behind it: its foot is where the roof is as wide as it.
  const points: [number, number][] = [];
  for (let step = 0; step < steps; step++) {
    const half = 1 - step / (steps + 0.35);
    points.push([half, step === 0 ? 0 : step / steps + 0.1], [half, (step + 1) / steps + 0.1]);
  }
  points.push([0, 1.1]);
  return points;
}

/**
 * A shaped gable: a wall's thickness of masonry standing over the front, its outline drawn on both
 * faces, with a coping along the top. At the `end` of a gabled roof it hides the slopes behind it.
 */
function buildGable(front: Front, principal: boolean): void {
  const { picks, carver, stuff, edge, input, bays } = front;
  const spec = picks.spec.gable;
  if (spec === undefined || !picks.gable) return;
  let half: number, middle: number, peak: number;
  if (spec.at === 'end') {
    const end = input.gableEnds?.get(edge.key);
    if (end === undefined) return;
    half = edge.length / 2;
    middle = half;
    peak = end;
  } else {
    if (!principal || !edge.flatTop || edge.length < 8 || input.gableEnds?.has(edge.key) === true)
      return;
    half = Math.max(1.6, Math.min(3.4, edge.length * 0.17));
    middle = edge.length / 2;
    peak = half * 1.05;
  }
  const steps = Math.max(3, Math.min(6, Math.round(half / 0.7)));
  const outline = gableOutline(spec.form, steps);
  if (peak < 1 || !carver.has(outline.length * 28)) return;
  const face = 0.04,
    back = -0.34;
  const point = (index: number): [number, number] => {
    const [x, y] = outline[index] as [number, number];
    return [x * half, edge.top + y * peak];
  };
  for (let index = 0; index + 1 < outline.length; index++) {
    const [xa, ya] = point(index),
      [xb, yb] = point(index + 1);
    if (yb - ya > 1e-4)
      for (const [d, sign] of [
        [face, 1],
        [back, -1],
      ] as const)
        carver.polygon(
          [
            [middle - xa, ya, d],
            [middle + xa, ya, d],
            [middle + xb, yb, d],
            [middle - xb, yb, d],
          ],
          [0, 0, sign],
          stuff.brick,
        );
    const length = dmath.hypot(xa - xb, yb - ya);
    if (length < 1e-4) continue;
    for (const side of [-1, 1])
      carver.polygon(
        [
          [middle + side * xa, ya, back - 0.03],
          [middle + side * xb, yb, back - 0.03],
          [middle + side * xb, yb, face + 0.05],
          [middle + side * xa, ya, face + 0.05],
        ],
        [(side * (yb - ya)) / length, (xa - xb) / length, 0],
        stuff.stone,
      );
  }
  // A window in the middle of it, over the front's own.
  const w = Math.min(1.1, half * 0.4);
  const sill = edge.top + peak * 0.16,
    head = sill + Math.min(1.5, peak * 0.42);
  if (w < 0.5 || head - sill < 0.5 || input.windows === undefined) return;
  const opening: Opening = { s0: middle - w / 2, s1: middle + w / 2, y0: sill, y1: head };
  const ahead = new Carver(shifted(edge, face), carver.out, carver.budget);
  glaze(ahead, input, opening, Math.floor(bays.count / 2), 901, input.window.color);
  if (carver.has(SURROUND_COST))
    surround(ahead, opening, stuff.stone, { width: 0.1, depth: 0.06, returns: false, sill: true });
}

/** The same wall's frame moved `d` out from it. */
function shifted(edge: Edge, d: number): Edge {
  return { ...edge, a: [edge.a[0] + edge.normal[0] * d, edge.a[1] + edge.normal[2] * d] };
}

/**
 * A domed turret on the corner two fronts share: an eight-sided lantern with a dome and a
 * finial, standing on the roof just inside the corner.
 */
export function buildTurret(
  first: Edge,
  second: Edge,
  input: FacadeInput,
  picks: OrnamentPicks,
  out: MeshBufferBuilder,
  budget: { remaining: number },
): boolean {
  if (!picks.turret || budget.remaining < 220 || !first.flatTop || !second.flatTop) return false;
  // Convex corners near a right angle only: the turret stands inside both walls.
  const turn = first.dir[0] * second.dir[0] + first.dir[1] * second.dir[1];
  const outward = first.normal[0] * second.dir[0] + first.normal[2] * second.dir[1];
  if (Math.abs(turn) > 0.5 || outward > -0.5) return false;
  if (Math.min(first.length, second.length) < 7) return false;
  const r = 1.75;
  const { stone } = stuffOf(input, picks.spec);
  const roof = input.roof ?? stone;
  const corner: Vec2 = [
    first.a[0] + first.dir[0] * first.length,
    first.a[1] + first.dir[1] * first.length,
  ];
  const cx = corner[0] - (first.normal[0] + second.normal[0]) * (r * 0.95),
    cz = corner[1] - (first.normal[2] + second.normal[2]) * (r * 0.95);
  const foot = Math.min(first.top, second.top) - 0.3;
  const eave = foot + 2.9;
  // Dome rings: share of the radius and height over the eave.
  const rings: readonly (readonly [number, number])[] = [
    [1.12, 0],
    [0.98, 0.75],
    [0.62, 1.55],
    [0.12, 2.05],
  ];
  const sides = 8;
  const at = (index: number, radius: number, y: number): Vec3 => {
    const angle = (2 * dmath.PI * (index + 0.5)) / sides;
    return [cx + radius * dmath.cos(angle), y, cz + radius * dmath.sin(angle)];
  };
  const quad = (
    points: [Vec3, Vec3, Vec3, Vec3],
    n: Vec3,
    surface: WallSurface,
    color: RGB,
    unit = false,
  ): void => {
    budget.remaining -= 4;
    const [p, q, s] = points;
    const wide = dmath.hypot(q[0] - p[0], q[2] - p[2]),
      tall = unit ? 1 : dmath.hypot(s[0] - q[0], s[1] - q[1], s[2] - q[2]);
    const u = unit ? 1 : wide;
    out.addQuad(
      surface.slot,
      surface.ref,
      points,
      n,
      [
        [0, 0],
        [u, 0],
        [u, tall],
        [0, tall],
      ],
      color,
    );
  };
  for (let index = 0; index < sides; index++) {
    const angle = (2 * dmath.PI * (index + 1)) / sides;
    const nx = dmath.cos(angle),
      nz = dmath.sin(angle);
    const flat: Vec3 = [nx, 0, nz];
    quad(
      [at(index, r, foot), at(index + 1, r, foot), at(index + 1, r, eave), at(index, r, eave)],
      flat,
      stone,
      stone.color,
    );
    const lean = (p: Vec3, share: number, y: number): Vec3 => [
      cx + (p[0] - cx) * share + nx * 0.03,
      y,
      cz + (p[2] - cz) * share + nz * 0.03,
    ];
    // A light in each face, narrowed about its middle.
    const pa = at(index, r, 0),
      pb = at(index + 1, r, 0);
    const mid: Vec3 = [(pa[0] + pb[0]) / 2, 0, (pa[2] + pb[2]) / 2];
    const side = (p: Vec3, y: number): Vec3 => {
      const q: Vec3 = [mid[0] + (p[0] - mid[0]) * 0.55, 0, mid[2] + (p[2] - mid[2]) * 0.55];
      return lean(q, 1, y);
    };
    out.setNightSeed(nightSeed(input.salt, first.key, 902, index));
    quad(
      [side(pa, foot + 0.95), side(pb, foot + 0.95), side(pb, eave - 0.4), side(pa, eave - 0.4)],
      flat,
      input.window,
      input.window.color,
      true,
    );
    out.setNightSeed(0);
    for (let ring = 0; ring + 1 < rings.length; ring++) {
      const [ra, ya] = rings[ring] as readonly [number, number];
      const [rb, yb] = rings[ring + 1] as readonly [number, number];
      const rise = yb - ya,
        run = (ra - rb) * r;
      const length = dmath.hypot(rise, run) || 1;
      quad(
        [
          at(index, ra * r, eave + ya),
          at(index + 1, ra * r, eave + ya),
          at(index + 1, rb * r, eave + yb),
          at(index, rb * r, eave + yb),
        ],
        [(nx * rise) / length, run / length, (nz * rise) / length],
        roof,
        roof.color,
      );
    }
  }
  for (let index = 0; index < sides; index += 2) {
    const angle = (2 * dmath.PI * (index + 1)) / sides;
    budget.remaining -= 3;
    out.addTriangle(
      roof.slot,
      roof.ref,
      [at(index, 0.24, eave + 1.95), at(index + 2, 0.24, eave + 1.95), [cx, eave + 3.2, cz]],
      normalize3([dmath.cos(angle), 0.2, dmath.sin(angle)]),
      [
        [0, 0],
        [1, 0],
        [0.5, 1],
      ],
      roof.color,
    );
  }
  return true;
}
