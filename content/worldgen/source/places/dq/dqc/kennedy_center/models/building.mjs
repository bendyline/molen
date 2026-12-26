/**
 * The John F. Kennedy Center for the Performing Arts on the Potomac in Washington (Edward Durell Stone, 1971): one long box of white
 * Carrara marble under two broad flat slabs, ringed by tall slim steel columns, on a platform that reaches out over the riverside
 * parkway; terraces with planting beds and fountains, the tan gravel roof with its light wells and plant room; and the white concrete
 * pavilions of the REACH (Steven Holl, 2019) on the slope south of it. The columns are white, as repainted in 2025.
 *
 * Frame (footprint.json): +X looks to the entrance drive, -X to the river, +Z south to the REACH. Y = 0 is the terrace at 12.1 m.
 * Heights come from the 2014 airborne laser survey, bays from photographs, the pavilions' heights from one photograph fitted to the
 * building. One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  extrude,
  facade,
  fan,
  lathe,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

// ------------------------------------------------------------------------------------- vocabulary

const pick = (detail, ...values) => values[detail];
const range = (n) => Array.from({ length: n }, (_, i) => i);
const UP = [0, 1, 0];
const DOWN = [0, -1, 0];
/** A flat patch on a wall. */
const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);
/** A planar convex polygon turned to look the way `dir` points. */
function face(out, slot, points, dir, color) {
  const [a, b, c] = points;
  const u = b.map((v, i) => v - a[i]),
    w = c.map((v, i) => v - a[i]);
  const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
  const p = n[0] * dir[0] + n[1] * dir[1] + n[2] * dir[2] < 0 ? points.slice().reverse() : points;
  if (p.length === 3) tri(out, slot, ...p, color);
  else if (p.length === 4) quad4(out, slot, ...p, color);
  else fan(out, slot, p, color);
}
/** A box growing out of a wall: front, ends and top, an underside when asked, no back. */
function stud(out, slot, F, a, b, y, Y, d0, d1, color, { bottom = false, top = true, ends = true } = {}) {
  const P = F.P;
  quad4(out, slot, P(a, y, d1), P(b, y, d1), P(b, Y, d1), P(a, Y, d1), color);
  if (ends) {
    quad4(out, slot, P(a, y, d0), P(a, y, d1), P(a, Y, d1), P(a, Y, d0), color);
    quad4(out, slot, P(b, y, d1), P(b, y, d0), P(b, Y, d0), P(b, Y, d1), color);
  }
  if (top) quad4(out, slot, P(a, Y, d1), P(b, Y, d1), P(b, Y, d0), P(a, Y, d0), color);
  if (bottom) quad4(out, slot, P(a, y, d0), P(b, y, d0), P(b, y, d1), P(a, y, d1), color);
}
/** A free-standing box; its underside only when it hangs over something. */
function block(out, slot, x0, z0, x1, z1, y, Y, color, { bottom = false, top = true, topSlot = slot, topColor = color } = {}) {
  const F = facade([x0, z1], [1, 0]);
  stud(out, slot, F, 0, x1 - x0, y, Y, z0 - z1, 0, color, { bottom, top: false });
  quad4(out, slot, [x1, y, z0], [x0, y, z0], [x0, Y, z0], [x1, Y, z0], color);
  if (top) quad4(out, topSlot, [x0, Y, z1], [x1, Y, z1], [x1, Y, z0], [x0, Y, z0], topColor);
}
/** The corners of a rectangle, in the order `sweep` and `extrude` want them. */
const rect = (x0, z0, x1, z1) => [[x0, z0], [x0, z1], [x1, z1], [x1, z0]];
/** Moves a path outward by `d` meters, mitring its corners (rings run counterclockwise from above). */
function offset(path, d, closed = true) {
  const n = path.length;
  const dir = (q, r) => {
    const l = Math.hypot(r[0] - q[0], r[1] - q[1]);
    return [(r[0] - q[0]) / l, (r[1] - q[1]) / l];
  };
  return path.map((p, i) => {
    const a = closed || i > 0 ? path[(i + n - 1) % n] : null,
      b = closed || i + 1 < n ? path[(i + 1) % n] : null;
    const u = a ? dir(a, p) : dir(p, b),
      v = b ? dir(p, b) : u;
    const n1 = [-u[1], u[0]],
      n2 = [-v[1], v[0]];
    const k = d / (1 + n1[0] * n2[0] + n1[1] * n2[1]);
    return [p[0] + (n1[0] + n2[0]) * k, p[1] + (n1[1] + n2[1]) * k];
  });
}
/** Sweeps a profile of [outward, y, color?, slot?] along a path, from its foot to its top. */
function sweep(out, slot, path, profile, color, { closed = true } = {}) {
  const rings = profile.map(([d]) => offset(path, d, closed));
  const n = closed ? path.length : path.length - 1;
  for (let k = 0; k + 1 < profile.length; k++) {
    const [, y] = profile[k],
      [, Y, tint = color, own = slot] = profile[k + 1];
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % path.length;
      const [a, b, c, e] = [rings[k][i], rings[k][j], rings[k + 1][j], rings[k + 1][i]];
      quad4(out, own, [a[0], y, a[1]], [b[0], y, b[1]], [c[0], Y, c[1]], [e[0], Y, e[1]], tint);
    }
  }
}
/** A horizontal cap over a closed plan ring, with courtyards. */
function cap(out, slot, outer, y, color, { holes = [], down = false } = {}) {
  const inner = holes.map((h) => outwardRing(h).reverse());
  if (!out.addCap(slot, 'palette:#ffffff', outwardRing(outer), inner, () => y, [0, down ? -1 : 1, 0], (p) => p, color))
    throw new Error('cap: triangulation failed');
}
export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_marble', roughness: 0.7 },
  roof: { slot: 'roof', graph: 'gravel', roughness: 0.95 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.35 },
};

const MARBLE = rgb('dedcd6'),
  SLAB = rgb('e9e7e1'),
  SOFFIT = rgb('cfccc3'),
  POST = rgb('eceae6'),
  DEEP = rgb('8d8c87');
const PAVE = rgb('c9c1af'),
  PAVE2 = rgb('b7ad99'),
  DARKPAVE = rgb('77746c'),
  GRAVEL = rgb('ad946f'),
  HEDGE = rgb('4f6238'),
  BED = rgb('5d6a41');
const GLASS = rgb('3a4247'),
  BAR = rgb('6b5f4a'),
  WATER = rgb('27353b'),
  JET = rgb('dfe7ea'),
  PANEL = rgb('b9c6cb'),
  CONC = rgb('e6e6e3');

const [CX, CZ] = [50.4, 100.7]; // the column lines, 30-foot bays
const W = { x0: -45.8, x1: 42.1, z0: -96.1, z1: 96.1 }; // the marble box, set back behind them
const SOF = 18,
  EDGE = 19.95,
  DECK = 21.15;
const BAYZ = (2 * CZ) / 22,
  BAYX = (2 * CX) / 11;
const TALL = [1, 2, 5, 9, 10, 11, 12, 16, 19, 20]; // river-side bays with the foyers' windows

/** A ring of flat paving between two rectangles. */
function frame(out, slot, [a, b, c, e], [p, q, r, s], y, color, dir = UP) {
  for (const [x0, z0, x1, z1] of [[a, b, c, q], [a, s, c, e], [a, q, p, s], [r, q, c, s]]) if (x1 - x0 > 0.01 && z1 - z0 > 0.01) face(out, slot, [[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], dir, color);
}

/** Rows of dark squares on a pale floor, inside a rectangle. */
function squares(out, x0, z0, x1, z1, y, step, color, k = 0.52) {
  const n = Math.round((x1 - x0) / step),
    m = Math.round((z1 - z0) / step);
  for (const i of range(n))
    for (const j of range(m)) {
      const x = x0 + ((i + 0.5) * (x1 - x0)) / n,
        z = z0 + ((j + 0.5) * (z1 - z0)) / m,
        h = (step * k) / 2;
      face(out, 'stone', [[x - h, y, z - h], [x + h, y, z - h], [x + h, y, z + h], [x - h, y, z + h]], UP, color);
    }
}

/** A tall window of four lights between dark bars. */
function tall(out, F, u, half, y, Y, detail, lights = 4) {
  flat(out, 'glass', F, u - half, u + half, y, Y, detail > 1 ? 0.06 : 0.12, GLASS);
  if (detail < 3) return;
  for (const i of range(lights + 1)) {
    const x = u - half + (2 * half * i) / lights;
    stud(out, 'glass', F, x - 0.12, x + 0.12, y, Y, 0.05, 0.3, BAR, { top: false });
  }
  const n = Math.max(1, Math.round((Y - y) / 4.2));
  for (const i of range(n + 1)) flat(out, 'glass', F, u - half, u + half, y + ((Y - y) * i) / n - 0.12, y + ((Y - y) * i) / n + 0.12, 0.14, BAR);
}

/** One of the slim steel columns: a cross-shaped post, thickest at its middle. */
function post(out, x, z, detail) {
  if (detail < 2) return block(out, 'stone', x - 0.3, z - 0.3, x + 0.3, z + 0.3, 0, SOF, POST, { top: false });
  const n = detail > 2 ? 8 : 4;
  lathe(out, 'stone', [x, z], detail > 2 ? [[0, 0.3, 0.3], [5, 0.42, 0.42], [11, 0.44, 0.44], [SOF, 0.28, 0.28]] : [[0, 0.36, 0.36], [SOF, 0.36, 0.36]], n, POST, { capTop: false });
}

/** The marble box between terrace and lower slab. */
function hall(out, detail) {
  const { x0, x1, z0, z1 } = W;
  extrude(out, 'stone', rect(x0, z0, x1, z1), -0.4, SOF, MARBLE, { top: false });
  const west = facade([x0, 0], [0, 1]),
    east = facade([x1, 0], [0, -1]);
  if (detail === 0) {
    flat(out, 'glass', west, -18, 18, 0.4, 16.6, 0.15, GLASS);
    for (const s of [-1, 1]) flat(out, 'glass', west, s * 82.5 - 7, s * 82.5 + 7, 0.4, 16.6, 0.15, GLASS);
    for (const s of [-1, 1]) flat(out, 'glass', east, s * 50.3 - 5, s * 50.3 + 5, 0, 15.5, 0.15, GLASS);
    return;
  }
  for (const b of TALL) tall(out, west, -CZ + BAYZ * (b + 0.5), 2.6, 0.3, 16.6, detail);
  for (const s of [-1, 1]) {
    // The doors of the Hall of States and the Hall of Nations.
    tall(out, east, s * 50.3, 4.4, 0, 16.2, detail, 6);
    if (detail > 1) {
      stud(out, 'stone', east, s * 50.3 - 5.6, s * 50.3 - 4.4, -0.4, SOF, 0, 0.8, MARBLE, { top: false });
      stud(out, 'stone', east, s * 50.3 + 4.4, s * 50.3 + 5.6, -0.4, SOF, 0, 0.8, MARBLE, { top: false });
      for (const u of [s * 69 - 4.2, s * 69 - 2.8, s * 69 + 2.8, s * 69 + 4.2])
        for (const y of [9, 14]) for (const d of detail > 2 ? [-0.25, 0.25] : [0]) flat(out, 'glass', east, u + d - (detail > 2 ? 0.13 : 0.3), u + d + (detail > 2 ? 0.13 : 0.3), y, y + 1.9, 0.07, GLASS);
    }
  }
  if (detail < 2) return;
  for (const i of range(12)) for (const d of detail > 2 ? [-0.22, 0.22] : [0]) flat(out, 'glass', east, (i - 5.5) * 1.36 + d - (detail > 2 ? 0.13 : 0.26), (i - 5.5) * 1.36 + d + (detail > 2 ? 0.13 : 0.26), 13.8, 15.7, 0.07, GLASS);
  for (const u of [-4, 4]) flat(out, 'stone', east, u - 1.25, u + 1.25, 0, 3.6, 0.06, SOFFIT);
  // Joints of the marble slabs, one per bay.
  if (detail < 3) return;
  for (const F of [west, east]) for (const i of range(23)) if (Math.abs(-CZ + BAYZ * i) < 95) flat(out, 'stone', F, -CZ + BAYZ * i - 0.06, -CZ + BAYZ * i + 0.06, 0, SOF, 0.04, SOFFIT);
  for (const F of [facade([0, z1], [1, 0]), facade([0, z0], [-1, 0])]) for (const i of range(12)) if (Math.abs(-CX + BAYX * i) < 42) flat(out, 'stone', F, -CX + BAYX * i - 0.06, -CX + BAYX * i + 0.06, 0, SOF, 0.04, SOFFIT);
}

/** The lower slab with its roof terrace, the upper storey, its slab and the gravel roof. */
function roofs(out, detail) {
  const [X, Z] = [55.4, 105.7];
  const R = (x, z) => rect(-x, -z, x, z);
  sweep(out, 'stone', R(X, Z), [[0, SOF], [0, EDGE], [-4.5, EDGE]], SLAB);
  frame(out, 'stone', [-X, -Z, X, Z], [W.x0 + 0.1, W.z0 + 0.1, W.x1 - 0.1, W.z1 - 0.1], SOF, SOFFIT, DOWN);
  if (detail < 2) sweep(out, 'roof', R(X - 4.5, Z - 4.5), [[0, EDGE - 0.02], [0, 22.1], [-2.3, 22.1], [-2.4, DECK - 0.05]], HEDGE);
  else {
    sweep(out, 'stone', R(X - 4.5, Z - 4.5), [[0, EDGE - 0.02], [0, DECK], [-0.25, DECK]], SLAB);
    sweep(out, 'roof', R(X - 4.75, Z - 4.75), [[0, DECK - 0.05], [0.05, 22.1], [-1.8, 22.2], [-1.9, DECK - 0.05]], HEDGE);
  }
  const [ux, uz] = [34.8, 85.5];
  frame(out, 'stone', [-X + 6.6, -Z + 6.6, X - 6.6, Z - 6.6], [-ux + 0.1, -uz + 0.1, ux - 0.1, uz - 0.1], DECK, detail < 2 ? PAVE2 : PAVE);
  if (detail > 2) {
    const a = X - 7,
      b = Z - 7;
    for (const s of [-1, 1]) {
      squares(out, -a, s > 0 ? uz + 0.6 : -b, a, s > 0 ? b : -uz - 0.6, DECK + 0.06, 4.3, DARKPAVE);
      squares(out, s > 0 ? ux + 0.6 : -a, -uz, s > 0 ? a : -ux - 0.6, uz, DECK + 0.06, 4.3, DARKPAVE);
    }
  }
  extrude(out, 'stone', R(ux, uz), DECK - 0.1, 25.9, MARBLE, { top: false });
  // Windows of the roof storey.
  const long = [-78, -68, -40, -13.5, -4.5, 4.5, 13.5, 40, 68, 78],
    blind = [-54, -27, 27, 54];
  const F1 = facade([-ux, 0], [0, 1]),
    F2 = facade([ux, 0], [0, -1]),
    F3 = facade([0, uz], [1, 0]),
    F4 = facade([0, -uz], [-1, 0]);
  if (detail === 0) for (const F of [F1, F2]) flat(out, 'glass', F, -80, 80, 22.6, 24.8, 0.15, DEEP);
  else {
    for (const F of [F1, F2]) {
      for (const u of long) tall(out, F, u, 2.5, DECK + 0.3, 25.2, detail, 3);
      for (const u of blind) flat(out, 'stone', F, u - 3.4, u + 3.4, DECK + 0.3, 25.2, detail > 1 ? 0.06 : 0.12, SOFFIT);
    }
    for (const F of [F3, F4]) for (const u of [-27.5, -18.3, 18.3, 27.5]) tall(out, F, u, 2.8, DECK + 0.3, 25.2, detail, 5);
    for (const F of [F3, F4]) for (const u of [-9.15, 0, 9.15]) flat(out, 'stone', F, u - 2.9, u + 2.9, DECK + 0.3, 25.2, detail > 1 ? 0.06 : 0.12, SOFFIT);
    // Slim posts between the windows of the roof storey.
    if (detail > 1) {
      for (const F of [F1, F2]) for (const i of range(18)) stud(out, 'stone', F, (i - 8.5) * 9.15 - 0.15, (i - 8.5) * 9.15 + 0.15, DECK, 25.9, 0, 0.35, POST, { top: false });
      for (const F of [F3, F4]) for (const i of range(8)) stud(out, 'stone', F, (i - 3.5) * 9.15 - 0.15, (i - 3.5) * 9.15 + 0.15, DECK, 25.9, 0, 0.35, POST, { top: false });
    }
  }
  const [vx, vz] = [40.8, 91.5];
  frame(out, 'stone', [-vx, -vz, vx, vz], [-ux + 0.1, -uz + 0.1, ux - 0.1, uz - 0.1], 25.9, SOFFIT, DOWN);
  sweep(out, 'stone', R(vx, vz), [[0, 25.9], [0, 27.75], [-2.7, 27.75], [-2.7, 29.2], [-3.1, 29.2], [-3.1, 28.9]], SLAB);
  cap(out, 'roof', R(vx - 3.1, vz - 3.1), 28.9, GRAVEL);
  block(out, 'stone', 11.8, -18.9, 33.4, 18.9, 28.8, 31.3, SLAB, { topSlot: 'roof', topColor: GRAVEL });
  if (detail === 0) return;
  for (const s of [-1, 1]) {
    const z = s * 26.5;
    sweep(out, 'stone', rect(-4.5, z - 6.5, 4, z + 6.5), [[0, 28.85], [0, 29.5], [-0.6, 29.5], [-0.6, 28.95]], SLAB);
    face(out, 'stone', [[-3.9, 28.96, z - 5.9], [3.4, 28.96, z - 5.9], [3.4, 28.96, z + 5.9], [-3.9, 28.96, z + 5.9]], UP, DEEP);
  }
  if (detail < 2) return;
  const line = (x0, z0, x1, z1) => block(out, 'stone', x0, z0, x1, z1, 28.85, 29.15, SLAB);
  for (const z of [-45.5, 44]) line(-vx + 3.2, z - 0.25, vx - 3.2, z + 0.25);
  for (const [a, b, c, e] of [[-32, -19, -11, 14], [-30, -80, 12, -58]]) {
    line(a, b, c, b + 0.5);
    line(a, e - 0.5, c, e);
    line(a, b + 0.5, a + 0.5, e - 0.5);
    line(c - 0.5, b + 0.5, c, e - 0.5);
  }
  for (const [x, z] of [[-22, 62], [-17, 62], [-25, -72], [-20, -72]]) block(out, 'stone', x - 1.2, z - 1.2, x + 1.2, z + 1.2, 28.85, 30.4, SLAB);
  if (detail > 2) frame(out, 'stone', [12.4, -18.3, 32.8, 18.3], [12.9, -17.8, 32.3, 17.8], 31.36, DEEP);
}

/** The columns round the box. */
function posts(out, detail) {
  if (detail === 0) return;
  const step = detail === 1 ? 2 : 1;
  for (const s of [-1, 1]) {
    for (let i = 0; i <= 22; i += step) post(out, s * CX, -CZ + BAYZ * i, detail);
    for (let i = 1; i < 11; i += step) post(out, -CX + BAYX * i, s * CZ, detail);
  }
}

/** The platform: river terrace over the parkway, side plazas, planting beds and fountains. */
function platform(out, detail) {
  const [xw, xr, xe] = [-70.2, -55.6, 55.3];
  // The retaining wall behind the parkway and the ends down to the ground.
  extrude(out, 'stone', rect(xr, -105.9, xe, 105.9), -10.5, -0.02, SOFFIT, { top: false });
  face(out, 'stone', [[xr, 0, -106], [xe, 0, -106], [xe, 0, 106], [xr, 0, 106]], UP, PAVE);
  // The terrace over the road.
  block(out, 'stone', xw, -106, xr + 0.1, 106, -3, 1.05, SLAB, { bottom: true, top: false });
  face(out, 'stone', [[xw + 0.5, 0, -105.5], [xr + 0.2, 0, -105.5], [xr + 0.2, 0, 105.5], [xw + 0.5, 0, 105.5]], UP, PAVE);
  sweep(out, 'stone', [[xr + 0.1, -106], [xw, -106], [xw, 106], [xr + 0.1, 106]], [[0, 1.02], [0, 1.05], [-0.5, 1.05], [-0.5, -0.05]], SLAB, { closed: false });
  if (detail > 0) for (const i of range(detail > 1 ? 25 : 9)) {
    const z = -104 + (208 * i) / (detail > 1 ? 24 : 8);
    block(out, 'stone', -69.1, z - 0.4, -68.3, z + 0.4, -10.5, -2.95, DEEP, { top: false });
  }
  // The plazas at both ends.
  for (const [a, b, c, e] of [[-52.5, -148, 42.5, -105.95], [-54.4, 105.95, 50.6, 146]]) {
    block(out, 'stone', a, b, c, e, -10.5, 0.1, SLAB, { top: false });
    frame(out, 'stone', [a, b, c, e], [a + 0.5, b + 0.5, c - 0.5, e - 0.5], 0.1, SLAB);
    face(out, 'stone', [[a + 0.4, -0.55, b + 0.4], [c - 0.4, -0.55, b + 0.4], [c - 0.4, -0.55, e - 0.4], [a + 0.4, -0.55, e - 0.4]], UP, PAVE2);
    if (detail > 1) sweep(out, 'stone', [[a + 0.5, b + 0.5], [a + 0.5, e - 0.5], [c - 0.5, e - 0.5], [c - 0.5, b + 0.5]].reverse(), [[0, -0.55], [0, 0.1]], SLAB);
    if (detail > 2) squares(out, a + 2, b + 2, c - 2, e - 2, -0.49, 7, PAVE, 0.93);
  }
  if (detail === 0) return;
  const bed = (x0, z0, x1, z1, y = 0) => {
    block(out, 'stone', x0, z0, x1, z1, y - 0.3, y + 0.55, SLAB, { top: detail > 1 });
    block(out, 'roof', x0 + 0.4, z0 + 0.4, x1 - 0.4, z1 - 0.4, y + 0.3, y + 1.3, BED);
  };
  for (const [a, b] of [[-98, -56], [-29, 29], [56, 98]]) bed(-67.5, a, -58.5, b);
  for (const z of [110.5, -112])
    for (const [a, b] of [[-41, -25], [-21, 21], [25, 41]]) bed(a, z - 2, b, z + 2, -0.55);
  for (const s of [-1, 1]) {
    const [x, z] = [-63, s * 42.5];
    block(out, 'stone', x - 4.2, z - 4.2, x + 4.2, z + 4.2, -0.2, 0.35, DARKPAVE, { top: false });
    frame(out, 'stone', [x - 4.2, z - 4.2, x + 4.2, z + 4.2], [x - 3.6, z - 3.6, x + 3.6, z + 3.6], 0.35, DARKPAVE);
    face(out, 'glass', [[x - 3.7, 0.28, z - 3.7], [x + 3.7, 0.28, z - 3.7], [x + 3.7, 0.28, z + 3.7], [x - 3.7, 0.28, z + 3.7]], UP, WATER);
    if (detail > 1) lathe(out, 'glass', [x, z], [[0.25, 1.5, 1.5], [2.4, 0.8, 0.8], [4.4, 0.25, 0.25]], detail > 2 ? 8 : 5, JET);
  }
  if (detail < 3) return;
  squares(out, xw + 1, -105, -58, 105, 0.05, 4.4, DARKPAVE, 0.3);
}

/** A straight-sided solid from a plan ring with its own top height at every corner. */
function wedge(out, ringPts, y, tops, color, roof = color) {
  const n = ringPts.length;
  for (const i of range(n)) {
    const j = (i + 1) % n,
      [a, b] = [ringPts[i], ringPts[j]];
    quad4(out, 'stone', [a[0], y, a[1]], [b[0], y, b[1]], [b[0], tops[j], b[1]], [a[0], tops[i], a[1]], color);
  }
  for (const i of range(n - 2)) face(out, 'stone', [[ringPts[0][0], tops[0], ringPts[0][1]], [ringPts[i + 1][0], tops[i + 1], ringPts[i + 1][1]], [ringPts[i + 2][0], tops[i + 2], ringPts[i + 2][1]]], UP, roof);
}

/** A pavilion with one long wall sweeping out toward its foot: `a`-`b` is that wall's head, the plan widens by `out` below. */
function swept(o, { a, b, back0, back1, y, Y, flare, end = 0, glass }, detail) {
  const F = wallFace(a, b),
    n = pick(detail, 2, 3, 7, 12);
  const prof = range(n + 1).map((i) => {
    const k = i / n;
    return [flare * Math.pow(1 - k, 2.6), y + (Y - y) * k];
  });
  const P = (u, [d, h]) => F.P(u > 0 ? u + (end * d) / flare : u, h, d);
  for (const i of range(n)) quad4(o, 'stone', P(0, prof[i]), P(F.length, prof[i]), P(F.length, prof[i + 1]), P(0, prof[i + 1]), CONC);
  for (const [u, back, s] of [[0, back0, -1], [F.length, back1, 1]]) {
    const dir = [F.along[0] * s, 0, F.along[1] * s];
    for (const i of range(n)) face(o, 'stone', [[back[0], prof[i][1], back[1]], P(u, prof[i]), P(u, prof[i + 1]), [back[0], prof[i + 1][1], back[1]]], dir, CONC);
  }
  const B = wallFace(back1, back0);
  quad4(o, 'stone', B.P(0, y, 0), B.P(B.length, y, 0), B.P(B.length, Y, 0), B.P(0, Y, 0), CONC);
  face(o, 'stone', [P(0, [0, Y]), P(F.length, [0, Y]), [back1[0], Y, back1[1]], [back0[0], Y, back0[1]]], UP, CONC);
  if (!glass || detail < 1) return;
  const [u0, u1, lo, hi] = glass;
  const d = (h) => flare * Math.pow(1 - (h - y) / (Y - y), 2.6);
  stud(o, 'glass', F, u0, u1, lo, hi, 0, d(lo) + 0.12, GLASS, { top: true });
  if (detail > 2) for (let u = u0 + 1.6; u < u1 - 0.5; u += 1.6) flat(o, 'glass', F, u - 0.07, u + 0.07, lo, hi, d(lo) + 0.18, PANEL);
}

/** The REACH: three white pavilions and the long low wing along the parkway. */
function reach(out, detail) {
  // Welcome Pavilion: a wedge with a glazed west end and a tower at the east.
  wedge(out, [[14.6, 157.4], [19.2, 164.7], [43.4, 156.8], [47.5, 156.1], [47.5, 151.2], [14.9, 151.2]], -9, [6, 6, 7, 7.2, 7.2, 6], PANEL, CONC);
  const w = wallFace([14.6, 157.4], [19.2, 164.7]);
  block(out, 'stone', 43.4, 151.1, 47.6, 156.9, -9, 7.4, CONC);
  // Skylight Pavilion.
  swept(out, { a: [-21.5, 193], b: [13.6, 193.4], end: 8, back0: [-21.4, 181.2], back1: [11.1, 181.3], y: -9.4, Y: 5.4, flare: 4.2, glass: [6, 25, -6.2, -3.6] }, detail);
  // River Pavilion.
  swept(out, { a: [-3.2, 235.9], b: [10.4, 263.2], back0: [3.2, 232.9], back1: [19.6, 260], y: -9.6, Y: 0.6, flare: 2.4, glass: [13, 26, -6, -3.4] }, detail);
  // The studios' long wing.
  const run = [[-54.2, 107.5], [-41, 145.4], [-32, 173.8], [-31.6, 184.2]],
    inner = [[-31.6 + 5, 184.2], [-27, 173], [-36, 143.8], [-49.4, 105.8]];
  const ringPts = [...run, ...inner];
  wedge(out, ringPts, -10, [2.9, 2.2, 0.6, 0.2, 0.2, 0.6, 2.2, 2.9], PANEL, CONC);
  if (detail < 1) return;
  flat(out, 'glass', w, 1, w.length - 0.2, -3, 5, 0.1, GLASS);
  if (detail < 2) return;
  if (detail > 2) {
    for (const i of range(5)) flat(out, 'glass', w, 1 + i * 1.9 - 0.08, 1 + i * 1.9 + 0.08, -3, 5, 0.16, PANEL);
    flat(out, 'glass', w, 1, w.length - 0.2, 0.9, 1.06, 0.17, PANEL);
  }
  for (const [i, a, b, y] of [[0, 22, 38, -1.2], [1, 3, 27, -1.4]]) {
    const G = wallFace(run[i], run[i + 1]);
    flat(out, 'glass', G, a, b, y, y + 2, 0.08, GLASS);
    flat(out, 'stone', G, 0.3, G.length - 0.2, y + 2.3, y + 2.6, 0.12, CONC);
  }
  const S = facade([-21.45, 187.2], [0, 1]);
  flat(out, 'glass', S, -2.2, 6, -7.4, -2.6, 0.08, PANEL);
}

/** The four masts by the entrance drive. */
function masts(out, detail) {
  if (detail < 2) return;
  for (const z of [-21.5, -13.5, 13.5, 21.5]) lathe(out, 'stone', [80, z], [[-1.6, 0.9, 0.9], [0.1, 0.28, 0.28], [20, 0.12, 0.12]], detail > 2 ? 8 : 4, POST);
}

function build(out, detail) {
  platform(out, detail);
  hall(out, detail);
  posts(out, detail);
  roofs(out, detail);
  reach(out, detail);
  masts(out, detail);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['stone', 'roof', 'glass'] });
export const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
