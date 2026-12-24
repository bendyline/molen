/**
 * Roof builders. Wing roofs work in a wing frame where `a` runs along the ridge and `b` across
 * it; every face is emitted with an analytic normal. The eave plane passes through the wall top,
 * so roofs are watertight against walls and overhangs extend past them. Flat and skillion roofs
 * cover the whole outline with one triangulated cap.
 */

import { directionToWorld, type Frame, toLocal, toWorld } from './footprint';
import {
  distancePointToRing,
  isSimpleRing,
  offsetRing,
  pointInRing,
  ringCentroid,
  ringSignedArea,
  ringStrictlyInside,
  ringsOverlap,
} from './geometry2d';
import { type MeshBufferBuilder, normalize3 } from './mesh-buffers';
import type { Wing } from './rectangles';
import type { MaterialSlot, RGB, Vec2, Vec3 } from './types';

export interface RoofSurface {
  slot: MaterialSlot;
  ref: string;
  color: RGB;
}

export interface RoofSurfaces {
  roof: RoofSurface;
  trim: RoofSurface;
  wall: RoofSurface;
}

export type WingRoofKind =
  | 'gable'
  | 'hip'
  | 'half-hip'
  | 'gablet'
  | 'pyramid'
  | 'shed'
  | 'mansard'
  | 'gambrel';

/** Share of a half-hip's height its gable wall keeps; the rest is clipped back to a small hip. */
const HALF_HIP_WALL = 0.62;
/** Share of a gablet roof's height its hipped ends reach, under the little gable. */
const GABLET_HIP = 0.58;

/**
 * How far in from each end of a wing its ridge stops, for a wing `length` long and `half` deep
 * to its ridge, or undefined when the form has no ridge there (a hip on a near-square plan is a
 * pyramid).
 */
export function ridgeInset(kind: WingRoofKind, length: number, half: number): number | undefined {
  switch (kind) {
    case 'gable':
      return 0;
    case 'half-hip': {
      const clip = (1 - HALF_HIP_WALL) * half;
      return length > 2 * clip + 1 ? clip : 0;
    }
    case 'hip':
      return length <= 2 * half * 1.15 ? undefined : half;
    case 'gablet':
      return length <= 2 * half * 1.15 ? undefined : GABLET_HIP * half;
    default:
      return undefined;
  }
}

export interface WingRoofInput {
  wing: Wing;
  frame: Frame;
  /** Wall top height. */
  eave: number;
  /** Rise per meter of run (tan of the pitch). */
  rise: number;
  /** Lower slope rise for mansard and gambrel. */
  lowerRise: number;
  overhang: number;
  /** 0 full detail, 1 no soffits, 2 no overhang. */
  tier: number;
  surfaces: RoofSurfaces;
  /** +1 rises toward the wing far side, -1 toward the near side (shed only). */
  shedDirection: 1 | -1;
  /** Mansard only: the wing's axis along which its ends are party walls, and rise upright. */
  partyAxis?: 'u' | 'v';
}

const FASCIA_DEPTH = 0.15;

interface WingSpace {
  point(a: number, b: number, y: number): Vec3;
  normal(na: number, nb: number, ny: number): Vec3;
  a0: number;
  a1: number;
  b0: number;
  b1: number;
}

function wingSpace(wing: Wing, frame: Frame): WingSpace {
  const along = wing.longAxis === 'u';
  return {
    point: (a, b, y) => {
      const local: Vec2 = along ? [a, b] : [b, a];
      const world = toWorld(frame, local);
      return [world[0], y, world[1]];
    },
    normal: (na, nb, ny) => {
      const local: Vec2 = along ? [na, nb] : [nb, na];
      const direction = directionToWorld(frame, local);
      return normalize3([direction[0], ny, direction[1]]);
    },
    a0: along ? wing.u0 : wing.v0,
    a1: along ? wing.u1 : wing.v1,
    b0: along ? wing.v0 : wing.u0,
    b1: along ? wing.v1 : wing.u1,
  };
}

function metersUv(a: number, b: number): Vec2 {
  return [a, b];
}

function addEaveTrim(
  space: WingSpace,
  side: 'b0' | 'b1' | 'a0' | 'a1',
  eave: number,
  overhang: number,
  rise: number,
  input: WingRoofInput,
  out: MeshBufferBuilder,
): void {
  if (input.tier > 0 || overhang <= 0) return;
  const trim = input.surfaces.trim;
  const yE = eave - overhang * rise;
  const { a0, a1, b0, b1 } = space;
  // Soffit (underside) and fascia (vertical strip) along one eave.
  const corners: Record<typeof side, [Vec3, Vec3, Vec3, Vec3]> = {
    b0: [
      space.point(a0, b0 - overhang, yE),
      space.point(a1, b0 - overhang, yE),
      space.point(a1, b0, eave),
      space.point(a0, b0, eave),
    ],
    b1: [
      space.point(a0, b1 + overhang, yE),
      space.point(a1, b1 + overhang, yE),
      space.point(a1, b1, eave),
      space.point(a0, b1, eave),
    ],
    a0: [
      space.point(a0 - overhang, b0, yE),
      space.point(a0 - overhang, b1, yE),
      space.point(a0, b1, eave),
      space.point(a0, b0, eave),
    ],
    a1: [
      space.point(a1 + overhang, b0, yE),
      space.point(a1 + overhang, b1, yE),
      space.point(a1, b1, eave),
      space.point(a1, b0, eave),
    ],
  };
  const quad = corners[side];
  out.addQuad(
    trim.slot,
    trim.ref,
    quad,
    [0, -1, 0],
    [
      [0, 0],
      [1, 0],
      [1, 1],
      [0, 1],
    ],
    trim.color,
  );
  const outwardA = side === 'a0' ? -1 : side === 'a1' ? 1 : 0;
  const outwardB = side === 'b0' ? -1 : side === 'b1' ? 1 : 0;
  const fascia: [Vec3, Vec3, Vec3, Vec3] = [
    quad[0],
    quad[1],
    [quad[1][0], quad[1][1] - FASCIA_DEPTH, quad[1][2]],
    [quad[0][0], quad[0][1] - FASCIA_DEPTH, quad[0][2]],
  ];
  out.addQuad(
    trim.slot,
    trim.ref,
    fascia,
    space.normal(outwardA, outwardB, 0),
    [
      [0, 0],
      [1, 0],
      [1, 1],
      [0, 1],
    ],
    trim.color,
  );
}

function buildGable(input: WingRoofInput, out: MeshBufferBuilder): void {
  const space = wingSpace(input.wing, input.frame);
  const { a0, a1, b0, b1 } = space;
  const roof = input.surfaces.roof;
  const wall = input.surfaces.wall;
  const o = input.tier >= 2 ? 0 : input.overhang;
  const hd = (b1 - b0) / 2;
  const bc = (b0 + b1) / 2;
  const yR = input.eave + hd * input.rise;
  const yE = input.eave - o * input.rise;
  out.addQuad(
    roof.slot,
    roof.ref,
    [
      space.point(a0, b0 - o, yE),
      space.point(a1, b0 - o, yE),
      space.point(a1, bc, yR),
      space.point(a0, bc, yR),
    ],
    space.normal(0, -input.rise, 1),
    [metersUv(a0, hd + o), metersUv(a1, hd + o), metersUv(a1, 0), metersUv(a0, 0)],
    roof.color,
  );
  out.addQuad(
    roof.slot,
    roof.ref,
    [
      space.point(a0, b1 + o, yE),
      space.point(a1, b1 + o, yE),
      space.point(a1, bc, yR),
      space.point(a0, bc, yR),
    ],
    space.normal(0, input.rise, 1),
    [metersUv(a0, hd + o), metersUv(a1, hd + o), metersUv(a1, 0), metersUv(a0, 0)],
    roof.color,
  );
  if (input.wing.endOnOutline[0]) {
    out.addTriangle(
      wall.slot,
      wall.ref,
      [space.point(a0, b0, input.eave), space.point(a0, b1, input.eave), space.point(a0, bc, yR)],
      space.normal(-1, 0, 0),
      [
        [0, 0],
        [b1 - b0, 0],
        [hd, hd * input.rise],
      ],
      wall.color,
    );
  }
  if (input.wing.endOnOutline[1]) {
    out.addTriangle(
      wall.slot,
      wall.ref,
      [space.point(a1, b0, input.eave), space.point(a1, b1, input.eave), space.point(a1, bc, yR)],
      space.normal(1, 0, 0),
      [
        [0, 0],
        [b1 - b0, 0],
        [hd, hd * input.rise],
      ],
      wall.color,
    );
  }
  addEaveTrim(space, 'b0', input.eave, o, input.rise, input, out);
  addEaveTrim(space, 'b1', input.eave, o, input.rise, input, out);
}

function buildHip(input: WingRoofInput, out: MeshBufferBuilder): void {
  const space = wingSpace(input.wing, input.frame);
  const { a0, a1, b0, b1 } = space;
  const hd = (b1 - b0) / 2;
  if (a1 - a0 <= 2 * hd * 1.15) {
    buildPyramid(input, out);
    return;
  }
  const roof = input.surfaces.roof;
  const o = input.tier >= 2 ? 0 : input.overhang;
  const bc = (b0 + b1) / 2;
  const yR = input.eave + hd * input.rise;
  const yE = input.eave - o * input.rise;
  const r0 = a0 + hd;
  const r1 = a1 - hd;
  out.addQuad(
    roof.slot,
    roof.ref,
    [
      space.point(a0 - o, b0 - o, yE),
      space.point(a1 + o, b0 - o, yE),
      space.point(r1, bc, yR),
      space.point(r0, bc, yR),
    ],
    space.normal(0, -input.rise, 1),
    [metersUv(a0 - o, hd + o), metersUv(a1 + o, hd + o), metersUv(r1, 0), metersUv(r0, 0)],
    roof.color,
  );
  out.addQuad(
    roof.slot,
    roof.ref,
    [
      space.point(a0 - o, b1 + o, yE),
      space.point(a1 + o, b1 + o, yE),
      space.point(r1, bc, yR),
      space.point(r0, bc, yR),
    ],
    space.normal(0, input.rise, 1),
    [metersUv(a0 - o, hd + o), metersUv(a1 + o, hd + o), metersUv(r1, 0), metersUv(r0, 0)],
    roof.color,
  );
  out.addTriangle(
    roof.slot,
    roof.ref,
    [space.point(a0 - o, b0 - o, yE), space.point(a0 - o, b1 + o, yE), space.point(r0, bc, yR)],
    space.normal(-input.rise, 0, 1),
    [metersUv(b0 - o, hd + o), metersUv(b1 + o, hd + o), metersUv(bc, 0)],
    roof.color,
  );
  out.addTriangle(
    roof.slot,
    roof.ref,
    [space.point(a1 + o, b0 - o, yE), space.point(a1 + o, b1 + o, yE), space.point(r1, bc, yR)],
    space.normal(input.rise, 0, 1),
    [metersUv(b0 - o, hd + o), metersUv(b1 + o, hd + o), metersUv(bc, 0)],
    roof.color,
  );
  for (const side of ['b0', 'b1', 'a0', 'a1'] as const) {
    addEaveTrim(space, side, input.eave, o, input.rise, input, out);
  }
}

/** A planar roof face from its corners in wing space, each with its texture coordinate. */
function addFace(
  space: WingSpace,
  corners: ReadonlyArray<readonly [a: number, b: number, y: number, u: number, v: number]>,
  normal: Vec3,
  surface: RoofSurface,
  out: MeshBufferBuilder,
): void {
  const points = corners.map(([a, b, y]) => space.point(a, b, y));
  out.addConvexPolygon(
    surface.slot,
    surface.ref,
    points,
    normal,
    (point) => {
      const corner = corners[points.indexOf(point)];
      return corner === undefined ? [0, 0] : [corner[3], corner[4]];
    },
    surface.color,
  );
}

/**
 * A gable roof whose peak is clipped at each end by a small hip (a jerkinhead): the gable wall
 * rises `HALF_HIP_WALL` of the way and the ridge stops short above it. An end that meets another
 * wing stays a plain gable end, which that wing's roof covers.
 */
function buildHalfHip(input: WingRoofInput, out: MeshBufferBuilder): void {
  const space = wingSpace(input.wing, input.frame);
  const { a0, a1, b0, b1 } = space;
  const hd = (b1 - b0) / 2;
  const clip = ridgeInset('half-hip', a1 - a0, hd);
  if (clip === undefined || clip === 0) {
    buildGable(input, out);
    return;
  }
  const roof = input.surfaces.roof;
  const wall = input.surfaces.wall;
  const o = input.tier >= 2 ? 0 : input.overhang;
  const bc = (b0 + b1) / 2;
  const rise = input.rise;
  const yR = input.eave + hd * rise;
  const yE = input.eave - o * rise;
  const yH = input.eave + (hd - clip) * rise;
  const c0 = input.wing.endOnOutline[0] ? clip : 0;
  const c1 = input.wing.endOnOutline[1] ? clip : 0;
  for (const side of [-1, 1] as const) {
    const bE = side < 0 ? b0 - o : b1 + o;
    const bH = bc + side * clip;
    addFace(
      space,
      [
        [a0, bE, yE, a0, hd + o],
        [a1, bE, yE, a1, hd + o],
        ...(c1 > 0 ? ([[a1, bH, yH, a1, clip]] as const) : []),
        [a1 - c1, bc, yR, a1 - c1, 0],
        [a0 + c0, bc, yR, a0 + c0, 0],
        ...(c0 > 0 ? ([[a0, bH, yH, a0, clip]] as const) : []),
      ],
      space.normal(0, side * rise, 1),
      roof,
      out,
    );
  }
  for (const [end, a, sign, c] of [
    [0, a0, -1, c0],
    [1, a1, 1, c1],
  ] as const) {
    if (!input.wing.endOnOutline[end]) continue;
    // The gable wall up to the clip, then the small hip from there to the ridge.
    addFace(
      space,
      [
        [a, b0, input.eave, 0, 0],
        [a, b1, input.eave, b1 - b0, 0],
        [a, bc + c, yH, hd + c, (hd - c) * rise],
        [a, bc - c, yH, hd - c, (hd - c) * rise],
      ],
      space.normal(sign, 0, 0),
      wall,
      out,
    );
    out.addTriangle(
      roof.slot,
      roof.ref,
      [space.point(a, bc - c, yH), space.point(a, bc + c, yH), space.point(a - sign * c, bc, yR)],
      space.normal(sign * rise, 0, 1),
      [metersUv(bc - c, c), metersUv(bc + c, c), metersUv(bc, 0)],
      roof.color,
    );
  }
  addEaveTrim(space, 'b0', input.eave, o, rise, input, out);
  addEaveTrim(space, 'b1', input.eave, o, rise, input, out);
}

/**
 * A hip roof with a small gable under each end of its ridge (a Dutch gable, the hip-and-gable of
 * East Asia): the hipped ends rise `GABLET_HIP` of the way, and a triangle of wall closes the
 * roof above them. A near-square plan is a pyramid, as a hip's is.
 */
function buildGablet(input: WingRoofInput, out: MeshBufferBuilder): void {
  const space = wingSpace(input.wing, input.frame);
  const { a0, a1, b0, b1 } = space;
  const hd = (b1 - b0) / 2;
  const g = ridgeInset('gablet', a1 - a0, hd);
  if (g === undefined) {
    buildPyramid(input, out);
    return;
  }
  const roof = input.surfaces.roof;
  const wall = input.surfaces.wall;
  const o = input.tier >= 2 ? 0 : input.overhang;
  const bc = (b0 + b1) / 2;
  const rise = input.rise;
  const yR = input.eave + hd * rise;
  const yE = input.eave - o * rise;
  const yG = input.eave + g * rise;
  const r0 = a0 + g;
  const r1 = a1 - g;
  // Half the gablet's width: the slopes have this far still to run to the ridge.
  const w = hd - g;
  for (const side of [-1, 1] as const) {
    const bE = side < 0 ? b0 - o : b1 + o;
    const bG = bc + side * w;
    // One plane in two convex pieces: the hipped part up to the gablets' feet, where the slope
    // narrows, and the strip between the gablets above it (the outline is concave where they meet).
    const normal = space.normal(0, side * rise, 1);
    addFace(
      space,
      [
        [a0 - o, bE, yE, a0 - o, hd + o],
        [a1 + o, bE, yE, a1 + o, hd + o],
        [r1, bG, yG, r1, w],
        [r0, bG, yG, r0, w],
      ],
      normal,
      roof,
      out,
    );
    addFace(
      space,
      [
        [r0, bG, yG, r0, w],
        [r1, bG, yG, r1, w],
        [r1, bc, yR, r1, 0],
        [r0, bc, yR, r0, 0],
      ],
      normal,
      roof,
      out,
    );
  }
  for (const [aE, aG, sign] of [
    [a0 - o, r0, -1],
    [a1 + o, r1, 1],
  ] as const) {
    addFace(
      space,
      [
        [aE, b0 - o, yE, b0 - o, g + o],
        [aE, b1 + o, yE, b1 + o, g + o],
        [aG, bc + w, yG, bc + w, 0],
        [aG, bc - w, yG, bc - w, 0],
      ],
      space.normal(sign * rise, 0, 1),
      roof,
      out,
    );
    out.addTriangle(
      wall.slot,
      wall.ref,
      [space.point(aG, bc - w, yG), space.point(aG, bc + w, yG), space.point(aG, bc, yR)],
      space.normal(sign, 0, 0),
      [
        [0, 0],
        [2 * w, 0],
        [w, w * rise],
      ],
      wall.color,
    );
  }
  for (const side of ['b0', 'b1', 'a0', 'a1'] as const) {
    addEaveTrim(space, side, input.eave, o, rise, input, out);
  }
}

function buildPyramid(input: WingRoofInput, out: MeshBufferBuilder): void {
  const space = wingSpace(input.wing, input.frame);
  const { a0, a1, b0, b1 } = space;
  const roof = input.surfaces.roof;
  const o = input.tier >= 2 ? 0 : input.overhang;
  const half = Math.min(a1 - a0, b1 - b0) / 2;
  const ac = (a0 + a1) / 2;
  const bc = (b0 + b1) / 2;
  const yA = input.eave + half * input.rise;
  const yE = input.eave - o * input.rise;
  const apex = space.point(ac, bc, yA);
  const riseA = (yA - yE) / ((a1 - a0) / 2 + o);
  const riseB = (yA - yE) / ((b1 - b0) / 2 + o);
  const faces: Array<[Vec3, Vec3, Vec3]> = [
    [space.point(a0 - o, b0 - o, yE), space.point(a1 + o, b0 - o, yE), apex],
    [space.point(a1 + o, b0 - o, yE), space.point(a1 + o, b1 + o, yE), apex],
    [space.point(a1 + o, b1 + o, yE), space.point(a0 - o, b1 + o, yE), apex],
    [space.point(a0 - o, b1 + o, yE), space.point(a0 - o, b0 - o, yE), apex],
  ];
  const normals: Vec3[] = [
    space.normal(0, -riseB, 1),
    space.normal(riseA, 0, 1),
    space.normal(0, riseB, 1),
    space.normal(-riseA, 0, 1),
  ];
  faces.forEach((face, index) => {
    out.addTriangle(
      roof.slot,
      roof.ref,
      face,
      normals[index] as Vec3,
      [
        [0, half + o],
        [a1 - a0 + 2 * o, half + o],
        [(a1 - a0) / 2 + o, 0],
      ],
      roof.color,
    );
  });
  for (const side of ['b0', 'b1', 'a0', 'a1'] as const) {
    addEaveTrim(space, side, input.eave, o, input.rise, input, out);
  }
}

function buildShed(input: WingRoofInput, out: MeshBufferBuilder): void {
  const space = wingSpace(input.wing, input.frame);
  const { a0, a1, b0, b1 } = space;
  const roof = input.surfaces.roof;
  const wall = input.surfaces.wall;
  const o = input.tier >= 2 ? 0 : input.overhang;
  const depth = b1 - b0;
  const yH = input.eave + depth * input.rise;
  const up = input.shedDirection;
  const low = up === 1 ? b0 : b1;
  const high = up === 1 ? b1 : b0;
  const lowEdge = up === 1 ? low - o : low + o;
  const yE = input.eave - o * input.rise;
  out.addQuad(
    roof.slot,
    roof.ref,
    [
      space.point(a0, lowEdge, yE),
      space.point(a1, lowEdge, yE),
      space.point(a1, high, yH),
      space.point(a0, high, yH),
    ],
    space.normal(0, -up * input.rise, 1),
    [metersUv(a0, depth + o), metersUv(a1, depth + o), metersUv(a1, 0), metersUv(a0, 0)],
    roof.color,
  );
  // High wall strip closes the gap above the eave on the high side.
  out.addQuad(
    wall.slot,
    wall.ref,
    [
      space.point(a0, high, input.eave),
      space.point(a1, high, input.eave),
      space.point(a1, high, yH),
      space.point(a0, high, yH),
    ],
    space.normal(0, up, 0),
    [
      [0, 0],
      [a1 - a0, 0],
      [a1 - a0, yH - input.eave],
      [0, yH - input.eave],
    ],
    wall.color,
  );
  if (input.wing.endOnOutline[0]) {
    out.addTriangle(
      wall.slot,
      wall.ref,
      [
        space.point(a0, low, input.eave),
        space.point(a0, high, input.eave),
        space.point(a0, high, yH),
      ],
      space.normal(-1, 0, 0),
      [
        [0, 0],
        [depth, 0],
        [depth, yH - input.eave],
      ],
      wall.color,
    );
  }
  if (input.wing.endOnOutline[1]) {
    out.addTriangle(
      wall.slot,
      wall.ref,
      [
        space.point(a1, low, input.eave),
        space.point(a1, high, input.eave),
        space.point(a1, high, yH),
      ],
      space.normal(1, 0, 0),
      [
        [0, 0],
        [depth, 0],
        [depth, yH - input.eave],
      ],
      wall.color,
    );
  }
  addEaveTrim(space, up === 1 ? 'b0' : 'b1', input.eave, o, input.rise, input, out);
}

function buildMansard(input: WingRoofInput, out: MeshBufferBuilder): void {
  const space = wingSpace(input.wing, input.frame);
  const { a0, a1, b0, b1 } = space;
  const roof = input.surfaces.roof;
  const o = input.tier >= 2 ? 0 : input.overhang;
  const r2 = Math.max(input.lowerRise, 1);
  const halfMin = Math.min(a1 - a0, b1 - b0) / 2;
  const height = Math.min(2.2, 0.6 * halfMin * r2);
  const inset = height / r2;
  const yT = input.eave + height;
  const yE = input.eave - o * r2;
  // Between party walls the steep slopes face the street and the yard only: the roof runs on to
  // the neighbours' and ends there in upright walls.
  const party =
    input.partyAxis === undefined ? undefined : input.partyAxis === input.wing.longAxis ? 'a' : 'b';
  const ia = party === 'a' ? 0 : inset,
    ib = party === 'b' ? 0 : inset;
  const oa = party === 'a' ? 0 : o,
    ob = party === 'b' ? 0 : o;
  const outer = {
    a0: a0 - oa,
    a1: a1 + oa,
    b0: b0 - ob,
    b1: b1 + ob,
  };
  const inner = { a0: a0 + ia, a1: a1 - ia, b0: b0 + ib, b1: b1 - ib };
  const sides: Array<{ quad: [Vec3, Vec3, Vec3, Vec3]; normal: Vec3 }> = [
    {
      quad: [
        space.point(outer.a0, outer.b0, yE),
        space.point(outer.a1, outer.b0, yE),
        space.point(inner.a1, inner.b0, yT),
        space.point(inner.a0, inner.b0, yT),
      ],
      normal: space.normal(0, -r2, 1),
    },
    {
      quad: [
        space.point(outer.a1, outer.b0, yE),
        space.point(outer.a1, outer.b1, yE),
        space.point(inner.a1, inner.b1, yT),
        space.point(inner.a1, inner.b0, yT),
      ],
      normal: space.normal(r2, 0, 1),
    },
    {
      quad: [
        space.point(outer.a1, outer.b1, yE),
        space.point(outer.a0, outer.b1, yE),
        space.point(inner.a0, inner.b1, yT),
        space.point(inner.a1, inner.b1, yT),
      ],
      normal: space.normal(0, r2, 1),
    },
    {
      quad: [
        space.point(outer.a0, outer.b1, yE),
        space.point(outer.a0, outer.b0, yE),
        space.point(inner.a0, inner.b0, yT),
        space.point(inner.a0, inner.b1, yT),
      ],
      normal: space.normal(-r2, 0, 1),
    },
  ];
  const wall = input.surfaces.wall;
  sides.forEach((side, index) => {
    // The first and third run along the wing, the others across its ends.
    const upright = party === (index % 2 === 0 ? 'b' : 'a');
    const surface = upright ? wall : roof;
    out.addQuad(
      surface.slot,
      surface.ref,
      side.quad,
      upright
        ? index % 2 === 0
          ? space.normal(0, index === 0 ? -1 : 1, 0)
          : space.normal(index === 1 ? 1 : -1, 0, 0)
        : side.normal,
      [
        [0, height + o],
        [1, height + o],
        [1, 0],
        [0, 0],
      ],
      surface.color,
    );
  });
  out.addQuad(
    roof.slot,
    roof.ref,
    [
      space.point(inner.a0, inner.b0, yT),
      space.point(inner.a1, inner.b0, yT),
      space.point(inner.a1, inner.b1, yT),
      space.point(inner.a0, inner.b1, yT),
    ],
    [0, 1, 0],
    [
      metersUv(inner.a0, inner.b0),
      metersUv(inner.a1, inner.b0),
      metersUv(inner.a1, inner.b1),
      metersUv(inner.a0, inner.b1),
    ],
    roof.color,
  );
  for (const side of ['b0', 'b1', 'a0', 'a1'] as const) {
    if (side[0] !== party) addEaveTrim(space, side, input.eave, o, r2, input, out);
  }
}

function buildGambrel(input: WingRoofInput, out: MeshBufferBuilder): void {
  const space = wingSpace(input.wing, input.frame);
  const { a0, a1, b0, b1 } = space;
  const roof = input.surfaces.roof;
  const wall = input.surfaces.wall;
  const o = input.tier >= 2 ? 0 : input.overhang;
  const r2 = Math.max(input.lowerRise, input.rise);
  const hd = (b1 - b0) / 2;
  const bc = (b0 + b1) / 2;
  const knee = 0.55 * hd;
  const y1 = input.eave + knee * r2;
  const yR = y1 + (hd - knee) * input.rise;
  const yE = input.eave - o * r2;
  const sides: Array<{ sign: 1 | -1; edge: number }> = [
    { sign: -1, edge: b0 },
    { sign: 1, edge: b1 },
  ];
  for (const { sign, edge } of sides) {
    const eaveB = edge + sign * o;
    const kneeB = edge - sign * knee;
    out.addQuad(
      roof.slot,
      roof.ref,
      [
        space.point(a0, eaveB, yE),
        space.point(a1, eaveB, yE),
        space.point(a1, kneeB, y1),
        space.point(a0, kneeB, y1),
      ],
      space.normal(0, sign * r2, 1),
      [metersUv(a0, knee + o), metersUv(a1, knee + o), metersUv(a1, 0), metersUv(a0, 0)],
      roof.color,
    );
    out.addQuad(
      roof.slot,
      roof.ref,
      [
        space.point(a0, kneeB, y1),
        space.point(a1, kneeB, y1),
        space.point(a1, bc, yR),
        space.point(a0, bc, yR),
      ],
      space.normal(0, sign * input.rise, 1),
      [metersUv(a0, hd - knee), metersUv(a1, hd - knee), metersUv(a1, 0), metersUv(a0, 0)],
      roof.color,
    );
  }
  const ends: Array<{ a: number; sign: 1 | -1; visible: boolean }> = [
    { a: a0, sign: -1, visible: input.wing.endOnOutline[0] },
    { a: a1, sign: 1, visible: input.wing.endOnOutline[1] },
  ];
  for (const end of ends) {
    if (!end.visible) continue;
    out.addConvexPolygon(
      wall.slot,
      wall.ref,
      [
        space.point(end.a, b0, input.eave),
        space.point(end.a, b0 + knee, y1),
        space.point(end.a, bc, yR),
        space.point(end.a, b1 - knee, y1),
        space.point(end.a, b1, input.eave),
      ],
      space.normal(end.sign, 0, 0),
      (p) => [p[0] + p[2], p[1] - input.eave],
      wall.color,
    );
  }
  addEaveTrim(space, 'b0', input.eave, o, r2, input, out);
  addEaveTrim(space, 'b1', input.eave, o, r2, input, out);
}

const BUILDERS: Readonly<
  Record<WingRoofKind, (input: WingRoofInput, out: MeshBufferBuilder) => void>
> = {
  gable: buildGable,
  hip: buildHip,
  'half-hip': buildHalfHip,
  gablet: buildGablet,
  pyramid: buildPyramid,
  shed: buildShed,
  mansard: buildMansard,
  gambrel: buildGambrel,
};

export function buildWingRoof(
  kind: WingRoofKind,
  input: WingRoofInput,
  out: MeshBufferBuilder,
): void {
  BUILDERS[kind](input, out);
}

export interface ParapetSpec {
  height: number;
  thickness: number;
  /** What its faces are made of (default `trim`); its coping is always trim. */
  of?: 'trim' | 'wall';
}

/** Flat cap over the whole outline at `eave`, with an optional parapet ring. */
export function buildFlatRoof(
  outline: readonly Vec2[],
  holes: readonly (readonly Vec2[])[],
  eave: number,
  parapet: ParapetSpec | undefined,
  surfaces: RoofSurfaces,
  tier: number,
  out: MeshBufferBuilder,
): boolean {
  const roof = surfaces.roof;
  const ok = out.addCap(
    roof.slot,
    roof.ref,
    outline,
    holes,
    () => eave,
    [0, 1, 0],
    (p) => [p[0], p[1]],
    roof.color,
  );
  if (!ok) return false;
  if (parapet === undefined || tier >= 2) return true;
  const trim = surfaces.trim;
  const face = parapet.of === 'wall' ? surfaces.wall : trim;
  const top = eave + parapet.height;
  const inner = offsetRing(outline, -parapet.thickness);
  for (let index = 0; index < outline.length; index++) {
    const a = outline[index] as Vec2;
    const b = outline[(index + 1) % outline.length] as Vec2;
    const ia = inner[index] as Vec2;
    const ib = inner[(index + 1) % inner.length] as Vec2;
    const dx = b[0] - a[0];
    const dz = b[1] - a[1];
    const length = Math.hypot(dx, dz) || 1;
    const outward: Vec3 = [dz / length, 0, -dx / length];
    out.addQuad(
      face.slot,
      face.ref,
      [
        [a[0], eave, a[1]],
        [b[0], eave, b[1]],
        [b[0], top, b[1]],
        [a[0], top, a[1]],
      ],
      outward,
      [
        [0, 0],
        [length, 0],
        [length, parapet.height],
        [0, parapet.height],
      ],
      face.color,
    );
    out.addQuad(
      face.slot,
      face.ref,
      [
        [ia[0], eave, ia[1]],
        [ib[0], eave, ib[1]],
        [ib[0], top, ib[1]],
        [ia[0], top, ia[1]],
      ],
      [-outward[0], 0, -outward[2]],
      [
        [0, 0],
        [length, 0],
        [length, parapet.height],
        [0, parapet.height],
      ],
      face.color,
    );
    out.addQuad(
      trim.slot,
      trim.ref,
      [
        [a[0], top, a[1]],
        [b[0], top, b[1]],
        [ib[0], top, ib[1]],
        [ia[0], top, ia[1]],
      ],
      [0, 1, 0],
      [
        [0, 0],
        [length, 0],
        [length, parapet.thickness],
        [0, parapet.thickness],
      ],
      trim.color,
    );
  }
  return true;
}

export interface DeckRoofSpec {
  eave: number;
  /** Rise per meter of run on the slopes. */
  rise: number;
  /** Tallest the slopes climb above the eave, meters. */
  maxHeight: number;
  /** Eave projection past the outer walls, meters; none at tier 2 and beyond. */
  overhang: number;
  /** Narrowest dimension of the footprint, meters: bounds how far the slopes can run. */
  span: number;
  tier: number;
}

/** Fractions of the widest safe run tried in turn; a thin or pinched plan takes a later one. */
const DECK_RUNS: readonly number[] = [0.42, 0.33, 0.24, 0.16, 0.09];
/** Slopes shorter than this are not worth their vertices. */
const MIN_DECK_RUN = 0.5;

/**
 * Every ring edge moved `distance` into the solid, when that leaves a sound ring; else undefined.
 * Sound means simple, the same way round, at least 4% of the area, every point inside the outline
 * and at least 0.7 `distance` from it, and every hole grown clear of the rest. Deck roofs, tower
 * setbacks and stepped tower tops inset with it.
 */
export function insetSoundly(
  outline: readonly Vec2[],
  holes: readonly (readonly Vec2[])[],
  distance: number,
): { outer: Vec2[]; holes: Vec2[][] } | undefined {
  const outer = offsetRing(outline, -distance);
  if (!isSimpleRing(outer)) return undefined;
  const area = ringSignedArea(outline);
  const insetArea = ringSignedArea(outer);
  // A ring that turned inside out, or shrank to a sliver, has run past the middle of the plan.
  if (insetArea * area <= 0 || Math.abs(insetArea) < Math.abs(area) * 0.04) return undefined;
  for (const point of outer) {
    if (!pointInRing(point, outline)) return undefined;
    if (distancePointToRing(point, outline) < distance * 0.7) return undefined;
  }
  const insetHoles: Vec2[][] = [];
  for (const hole of holes) {
    const grown = offsetRing(hole, -distance);
    if (!isSimpleRing(grown) || !ringStrictlyInside(grown, outer)) return undefined;
    for (const point of grown)
      if (distancePointToRing(point, hole) < distance * 0.7) return undefined;
    for (const other of insetHoles) if (ringsOverlap(grown, other)) return undefined;
    insetHoles.push(grown);
  }
  return { outer, holes: insetHoles };
}

/**
 * A hipped roof for any simple outline: slopes rise from every wall, courtyard walls included, to
 * a level deck. Footprints no ridge fits (irregular plans, blocks round a courtyard, very wide
 * plans) take it in place of a flat roof, and with a steep `rise` and a low `maxHeight` it is a
 * mansard. Returns the deck height, or undefined (nothing emitted) when the plan is too thin or
 * too pinched to inset.
 */
export function buildDeckRoof(
  outline: readonly Vec2[],
  holes: readonly (readonly Vec2[])[],
  spec: DeckRoofSpec,
  surfaces: RoofSurfaces,
  out: MeshBufferBuilder,
  /** Receives the slopes' rise per meter of run, which a broad or thin plan makes gentler. */
  measured?: { slope: number },
): number | undefined {
  let area = Math.abs(ringSignedArea(outline));
  let perimeter = ringLength(outline);
  for (const hole of holes) {
    area -= Math.abs(ringSignedArea(hole));
    perimeter += ringLength(hole);
  }
  if (area <= 0 || perimeter <= 0 || spec.rise <= 0) return undefined;
  // Four times area over perimeter is a square's side and twice a long strip's width: half of it
  // is as far as slopes from opposite walls can run before they meet.
  const reach = Math.min(spec.span, (4 * area) / perimeter);
  let inset: { outer: Vec2[]; holes: Vec2[][] } | undefined;
  let run = 0;
  for (const fraction of DECK_RUNS) {
    run = reach * fraction;
    if (run < MIN_DECK_RUN) return undefined;
    inset = insetSoundly(outline, holes, run);
    if (inset !== undefined) break;
  }
  if (inset === undefined) return undefined;
  // A broad plan would climb past `maxHeight`: it keeps at least half its pitch and a wider deck.
  const steepest = (spec.maxHeight / spec.rise) * 2;
  if (run > steepest && steepest >= MIN_DECK_RUN) {
    const shorter = insetSoundly(outline, holes, steepest);
    if (shorter !== undefined) {
      inset = shorter;
      run = steepest;
    }
  }
  const height = Math.min(spec.maxHeight, run * spec.rise);
  const slope = height / run;
  if (measured !== undefined) measured.slope = slope;
  const deck = spec.eave + height;
  const roof = surfaces.roof;
  const capped = out.addCap(
    roof.slot,
    roof.ref,
    inset.outer,
    inset.holes,
    () => deck,
    [0, 1, 0],
    (p) => [p[0], p[1]],
    roof.color,
  );
  if (!capped) return undefined;
  const overhang = spec.tier >= 2 ? 0 : Math.max(0, spec.overhang);
  const rings: Array<{ low: readonly Vec2[]; high: readonly Vec2[]; lowY: number }> = [
    {
      low: overhang > 0 ? offsetRing(outline, overhang) : outline,
      high: inset.outer,
      lowY: spec.eave - overhang * slope,
    },
    ...holes.map((hole, index) => ({
      low: hole,
      high: inset.holes[index] as Vec2[],
      lowY: spec.eave,
    })),
  ];
  for (const ring of rings) {
    const count = ring.low.length;
    for (let index = 0; index < count; index++) {
      const a = ring.low[index] as Vec2;
      const b = ring.low[(index + 1) % count] as Vec2;
      const ia = ring.high[index] as Vec2;
      const ib = ring.high[(index + 1) % count] as Vec2;
      const dx = b[0] - a[0];
      const dz = b[1] - a[1];
      const length = Math.hypot(dx, dz);
      if (length < 1e-6) continue;
      const tx = dx / length;
      const tz = dz / length;
      // Outward of the solid, as for walls: the slope faces out and up.
      const normal = normalize3([tz * slope, 1, -tx * slope]);
      const across = Math.hypot(run + overhang, deck - ring.lowY);
      out.addQuad(
        roof.slot,
        roof.ref,
        [
          [a[0], ring.lowY, a[1]],
          [b[0], ring.lowY, b[1]],
          [ib[0], deck, ib[1]],
          [ia[0], deck, ia[1]],
        ],
        normal,
        [
          [0, across],
          [length, across],
          [(ib[0] - a[0]) * tx + (ib[1] - a[1]) * tz, 0],
          [(ia[0] - a[0]) * tx + (ia[1] - a[1]) * tz, 0],
        ],
        roof.color,
      );
    }
  }
  return deck;
}

export interface SpireRoofSpec {
  /** Wall top the spire stands on. */
  eave: number;
  /** Tip above the eave, meters. */
  height: number;
  /** Drip edge past the walls, meters. */
  overhang: number;
  /** Detail tier: from 2 the spire stands flush on its walls. */
  tier: number;
}

/**
 * A spire over a whole outline: one face from each wall up to a tip over the plan's middle, so a
 * square tower takes a four-sided spire and an octagonal one an eight-sided spire. Meant for the
 * compact plan of a tower's stage. Returns the tip's height, or undefined for a plan with no
 * area or a spire of no height.
 */
export function buildSpireRoof(
  outline: readonly Vec2[],
  spec: SpireRoofSpec,
  surfaces: RoofSurfaces,
  out: MeshBufferBuilder,
): number | undefined {
  const area = Math.abs(ringSignedArea(outline));
  const perimeter = ringLength(outline);
  if (area <= 0 || perimeter <= 0 || spec.height <= 0) return undefined;
  const [cx, cz] = ringCentroid(outline);
  const tip: Vec3 = [cx, spec.eave + spec.height, cz];
  // Twice the area over the perimeter is how far a square's walls stand from its middle.
  const slope = spec.height / ((2 * area) / perimeter);
  const overhang = spec.tier >= 2 ? 0 : Math.max(0, spec.overhang);
  const low = overhang > 0 ? offsetRing(outline, overhang) : outline;
  const lowY = spec.eave - overhang * slope;
  const roof = surfaces.roof;
  for (let index = 0; index < low.length; index++) {
    const a = low[index] as Vec2;
    const b = low[(index + 1) % low.length] as Vec2;
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (length < 1e-6) continue;
    const pa: Vec3 = [a[0], lowY, a[1]];
    const pb: Vec3 = [b[0], lowY, b[1]];
    const ab: Vec3 = [pb[0] - pa[0], 0, pb[2] - pa[2]];
    const at: Vec3 = [tip[0] - pa[0], tip[1] - pa[1], tip[2] - pa[2]];
    const cross: Vec3 = [
      ab[1] * at[2] - ab[2] * at[1],
      ab[2] * at[0] - ab[0] * at[2],
      ab[0] * at[1] - ab[1] * at[0],
    ];
    // Every face looks up and out, whichever way the outline winds.
    const normal = normalize3(cross[1] < 0 ? [-cross[0], -cross[1], -cross[2]] : cross);
    const tx = ab[0] / length;
    const tz = ab[2] / length;
    const along = at[0] * tx + at[2] * tz;
    const slant = Math.hypot(at[0] - along * tx, at[1], at[2] - along * tz);
    out.addTriangle(
      roof.slot,
      roof.ref,
      [pa, pb, tip],
      normal,
      [
        [0, slant],
        [length, slant],
        [along, 0],
      ],
      roof.color,
    );
  }
  return tip[1];
}

function ringLength(ring: readonly Vec2[]): number {
  let length = 0;
  for (let index = 0; index < ring.length; index++) {
    const a = ring[index] as Vec2;
    const b = ring[(index + 1) % ring.length] as Vec2;
    length += Math.hypot(b[0] - a[0], b[1] - a[1]);
  }
  return length;
}

export interface SkillionPlane {
  eave: number;
  rise: number;
  /** +1 rises toward +v of the frame, -1 toward -v. */
  direction: 1 | -1;
}

/** Single sloped cap over the whole outline; returns the top height function for the walls. */
export function buildSkillionRoof(
  outline: readonly Vec2[],
  holes: readonly (readonly Vec2[])[],
  frame: Frame,
  plane: SkillionPlane,
  surfaces: RoofSurfaces,
  out: MeshBufferBuilder,
): ((p: Vec2) => number) | undefined {
  let minV = Number.POSITIVE_INFINITY;
  let maxV = Number.NEGATIVE_INFINITY;
  for (const point of outline) {
    const v = toLocal(frame, point)[1];
    minV = Math.min(minV, v);
    maxV = Math.max(maxV, v);
  }
  const topAt = (p: Vec2): number => {
    const v = toLocal(frame, p)[1];
    const run = plane.direction === 1 ? v - minV : maxV - v;
    return plane.eave + plane.rise * run;
  };
  const direction = directionToWorld(frame, [0, -plane.direction * plane.rise]);
  const normal = normalize3([direction[0], 1, direction[1]]);
  const roof = surfaces.roof;
  const ok = out.addCap(
    roof.slot,
    roof.ref,
    outline,
    holes,
    topAt,
    normal,
    (p) => [p[0], p[1]],
    roof.color,
  );
  return ok ? topAt : undefined;
}
