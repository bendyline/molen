/** Dormers intersect the host roof analytically and stay below its original ridge envelope. */
import { directionToWorld, toWorld } from './footprint';
import { type MeshBufferBuilder, normalize3 } from './mesh-buffers';
import type { RecipeRoof } from './recipe';
import { type RoofSurface, ridgeInset, type WingRoofInput, type WingRoofKind } from './roofs';
import type { Vec3 } from './types';

export function buildRoofDormers(
  kind: WingRoofKind,
  input: WingRoofInput,
  spec: NonNullable<RecipeRoof['dormers']>,
  window: RoofSurface,
  out: MeshBufferBuilder,
  limit: number,
): number {
  if (
    input.tier > 1 ||
    !['gable', 'hip', 'half-hip', 'gablet', 'mansard', 'gambrel'].includes(kind)
  )
    return 0;
  const along = input.wing.longAxis === 'u';
  const a0 = along ? input.wing.u0 : input.wing.v0;
  const a1 = along ? input.wing.u1 : input.wing.v1;
  const b0 = along ? input.wing.v0 : input.wing.u0;
  const b1 = along ? input.wing.v1 : input.wing.u1;
  const half = (b1 - b0) / 2;
  const lower = kind === 'mansard' || kind === 'gambrel';
  const rise = lower ? Math.max(input.lowerRise, kind === 'mansard' ? 1 : input.rise) : input.rise;
  const run =
    kind === 'mansard'
      ? Math.min(2.2, ((0.6 * Math.min(a1 - a0, b1 - b0)) / 2) * rise) / rise
      : kind === 'gambrel'
        ? 0.55 * half
        : half;
  if (rise < 0.3 || run * rise < 0.8 || run < 0.4 || limit < 1) return 0;
  // Clear of a hip's end slopes, of a gablet's lower ones, and of a half-hip's clipped corner.
  const hipped = kind === 'hip' || kind === 'gablet' || kind === 'half-hip';
  const margin = hipped
    ? (ridgeInset(kind, a1 - a0, half) ?? half) + 0.4
    : kind === 'mansard'
      ? run + 0.3
      : 0.8;
  const length = a1 - a0 - 2 * margin;
  const count = Math.min(6, Math.floor(length / Math.max(2.2, spec.perRidgeMeters)));
  if (count < 1) return 0;
  const point = (a: number, b: number, y: number): Vec3 => {
    const world = toWorld(input.frame, along ? [a, b] : [b, a]);
    return [world[0], y, world[1]];
  };
  const normal = (a: number, b: number, y: number): Vec3 => {
    const direction = directionToWorld(input.frame, along ? [a, b] : [b, a]);
    return normalize3([direction[0], y, direction[1]]);
  };
  const quad = (
    points: [Vec3, Vec3, Vec3, Vec3],
    n: Vec3,
    surface: RoofSurface,
    width = 1,
    height = 1,
  ): void =>
    out.addQuad(
      surface.slot,
      surface.ref,
      points,
      n,
      [
        [0, 0],
        [width, 0],
        [width, height],
        [0, height],
      ],
      surface.color,
    );
  const triangle = (points: [Vec3, Vec3, Vec3], n: Vec3, surface: RoofSurface): void =>
    out.addTriangle(
      surface.slot,
      surface.ref,
      points,
      n,
      [
        [0, 0],
        [1, 0],
        [0.5, 1],
      ],
      surface.color,
    );
  const frontRun = Math.min(0.45, run * 0.18);
  const height = Math.min(1.5, (run - frontRun) * rise * 0.86);
  if (height < 0.65) return 0;
  const width = Math.min(1.65, (length / count) * 0.58, height * 1.5);
  let emitted = 0;
  for (const sign of [-1, 1]) {
    const edge = sign === -1 ? b0 : b1;
    const front = edge - sign * frontRun;
    const bottom = input.eave + frontRun * rise + 0.015;
    const peak = bottom + height;
    const back = front - (sign * height) / rise;
    const sill = bottom + height * 0.13;
    const lintel = bottom + height * 0.65;
    const frontPoint = (a: number, y: number, proud = 0): Vec3 => point(a, front + sign * proud, y);
    for (let i = 0; i < count && emitted < limit; i++) {
      const center = a0 + margin + (length * (i + 0.5)) / count;
      const left = center - width / 2,
        right = center + width / 2;
      const top = spec.style === 'gable' ? bottom + height * 0.74 : peak - height * 0.18;
      const sideBack = front - (sign * (top - bottom)) / rise;
      const outward = normal(0, sign, 0);
      quad(
        [
          frontPoint(left, bottom),
          frontPoint(right, bottom),
          frontPoint(right, top),
          frontPoint(left, top),
        ],
        outward,
        input.surfaces.wall,
        width,
        top - bottom,
      );
      for (const [a, side] of [
        [left, -1],
        [right, 1],
      ] as const)
        triangle(
          [
            frontPoint(a, bottom),
            frontPoint(a, top),
            point(a, spec.style === 'gable' ? sideBack : back, spec.style === 'gable' ? top : peak),
          ],
          normal(side, 0, 0),
          input.surfaces.wall,
        );
      if (spec.style === 'gable') {
        triangle(
          [frontPoint(left, top), frontPoint(right, top), frontPoint(center, peak)],
          outward,
          input.surfaces.wall,
        );
        const roofRise = (peak - top) / (width / 2);
        for (const [a, side] of [
          [left, -1],
          [right, 1],
        ] as const)
          quad(
            [
              frontPoint(a, top),
              frontPoint(center, peak),
              point(center, back, peak),
              point(a, sideBack, top),
            ],
            normal(side * roofRise, 0, 1),
            input.surfaces.roof,
            width / 2,
            height / rise,
          );
      } else {
        quad(
          [
            frontPoint(left, top),
            frontPoint(right, top),
            point(right, back, peak),
            point(left, back, peak),
          ],
          normal(0, (sign * (peak - top)) / (height / rise), 1),
          input.surfaces.roof,
          width,
          height / rise,
        );
      }
      const windowLeft = center - width * 0.29,
        windowRight = center + width * 0.29;
      quad(
        [
          frontPoint(windowLeft, sill, 0.02),
          frontPoint(windowRight, sill, 0.02),
          frontPoint(windowRight, lintel, 0.02),
          frontPoint(windowLeft, lintel, 0.02),
        ],
        outward,
        window,
      );
      const trim = Math.min(0.09, width * 0.08);
      const strips: Array<[number, number, number, number]> = [
        [windowLeft - trim, windowLeft, sill - trim, lintel + trim],
        [windowRight, windowRight + trim, sill - trim, lintel + trim],
        [windowLeft, windowRight, sill - trim, sill],
        [windowLeft, windowRight, lintel, lintel + trim],
        [center - trim / 3, center + trim / 3, sill, lintel],
      ];
      for (const [s0, s1, y0, y1] of strips)
        quad(
          [
            frontPoint(s0, y0, 0.055),
            frontPoint(s1, y0, 0.055),
            frontPoint(s1, y1, 0.055),
            frontPoint(s0, y1, 0.055),
          ],
          outward,
          input.surfaces.trim,
          s1 - s0,
          y1 - y0,
        );
      emitted++;
    }
  }
  return emitted;
}

/** Roofs a cross gable stands on: one ridge, with a plain slope down to each long wall. */
const CROSS_GABLE_ROOFS: readonly WingRoofKind[] = ['gable', 'hip', 'half-hip', 'gablet'];
/** Narrowest and widest cross gable, meters, and how much lower than the main ridge it peaks. */
const CROSS_GABLE_WIDTH = { min: 2.6, max: 6.5 };
const CROSS_GABLE_BELOW_RIDGE = 0.35;

/** A gable at least this high above the eave has room for a window, meters. */
const GABLE_WINDOW_MIN_RISE = 1.7;

/**
 * A cross gable: a gable standing on one long wall, flush with it, whose ridge runs level back
 * into the main slope. Its two slopes have the main roof's pitch, so each meets the slope behind
 * it along a valley from the eave, and nothing of the main roof needs cutting: the gable simply
 * covers it. Two quads and a triangle, and with `window` a pane in the gable where it is high
 * enough to light a room. Returns whether one was built: a wall too short for the style's
 * narrowest gable, or a roof too low to carry one, gets none.
 */
export function buildCrossGable(
  kind: WingRoofKind,
  input: WingRoofInput,
  spec: { width: number; at: number; side: 1 | -1 },
  out: MeshBufferBuilder,
  window?: RoofSurface,
): boolean {
  if (!CROSS_GABLE_ROOFS.includes(kind) || !(input.rise > 0.2)) return false;
  const along = input.wing.longAxis === 'u';
  const a0 = along ? input.wing.u0 : input.wing.v0;
  const a1 = along ? input.wing.u1 : input.wing.v1;
  const b0 = along ? input.wing.v0 : input.wing.u0;
  const b1 = along ? input.wing.v1 : input.wing.u1;
  const half = (b1 - b0) / 2;
  const length = a1 - a0;
  // Clear of the ends: of a hip's end slopes, and a little of a gable's own end.
  const margin = (kind === 'gable' ? 0 : (ridgeInset(kind, length, half) ?? half)) + 0.6;
  const room = length - 2 * margin;
  // Its peak stays under the main ridge, so its half-width is less than the roof is deep.
  const width = Math.min(
    CROSS_GABLE_WIDTH.max,
    spec.width * length,
    room,
    2 * (half - CROSS_GABLE_BELOW_RIDGE / input.rise),
  );
  if (!(width >= CROSS_GABLE_WIDTH.min)) return false;
  const w = width / 2;
  const centre = a0 + margin + w + (room - width) * spec.at;
  const o = input.tier >= 2 ? 0 : Math.min(input.overhang, 0.45);
  const edge = spec.side < 0 ? b0 : b1;
  // Toward the outside of the wall, and back into the roof.
  const outward = spec.side;
  const front = edge + outward * o;
  const back = edge - outward * w;
  const peak = input.eave + w * input.rise;
  const point = (a: number, b: number, y: number): Vec3 => {
    const world = toWorld(input.frame, along ? [a, b] : [b, a]);
    return [world[0], y, world[1]];
  };
  const normal = (a: number, b: number, y: number): Vec3 => {
    const direction = directionToWorld(input.frame, along ? [a, b] : [b, a]);
    return normalize3([direction[0], y, direction[1]]);
  };
  const { roof, wall } = input.surfaces;
  for (const side of [-1, 1] as const) {
    const foot = centre + side * w;
    // Eave corner at the front, the ridge front and back, and the foot of the valley.
    out.addQuad(
      roof.slot,
      roof.ref,
      [
        point(foot, front, input.eave),
        point(centre, front, peak),
        point(centre, back, peak),
        point(foot, edge, input.eave),
      ],
      normal(side * input.rise, 0, 1),
      [
        [0, w],
        [0, 0],
        [w + o, 0],
        [o, w],
      ],
      roof.color,
    );
  }
  out.addTriangle(
    wall.slot,
    wall.ref,
    [
      point(centre - w, edge, input.eave),
      point(centre + w, edge, input.eave),
      point(centre, edge, peak),
    ],
    normal(0, outward, 0),
    [
      [0, 0],
      [width, 0],
      [w, w * input.rise],
    ],
    wall.color,
  );
  const gableRise = peak - input.eave;
  if (window !== undefined && gableRise >= GABLE_WINDOW_MIN_RISE) {
    // Low in the gable, where it is still wide: a pane a third of its height, no wider than the
    // gable leaves at the pane's head.
    const sill = input.eave + gableRise * 0.16;
    const head = sill + Math.min(1.15, gableRise * 0.38);
    const room = w * (1 - (head - input.eave) / gableRise);
    const halfPane = Math.min(0.5, room - 0.25);
    if (halfPane >= 0.28) {
      const proud = edge + outward * 0.03;
      out.addQuad(
        window.slot,
        window.ref,
        [
          point(centre - halfPane, proud, sill),
          point(centre + halfPane, proud, sill),
          point(centre + halfPane, proud, head),
          point(centre - halfPane, proud, head),
        ],
        normal(0, outward, 0),
        [
          [0, 0],
          [1, 0],
          [1, 1],
          [0, 1],
        ],
        window.color,
      );
    }
  }
  return true;
}
