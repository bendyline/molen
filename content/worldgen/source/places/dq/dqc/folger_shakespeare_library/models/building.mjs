/**
 * The Folger Shakespeare Library on Capitol Hill (Paul Philippe Cret, 1932): a long, low block of white Georgia marble, 69 by 34 m
 * and 14 m high, whose front on East Capitol Street is a classical colonnade stripped to fluted piers without base or capital, nine
 * tall windows behind metal screens between them, and a door in a stepped recess at each end under a flat hood.
 *
 * Frame (footprint.json): +X east, +Z south; the front looks north. The front half is drawn about the axis x = CX. Plan and heights
 * are read off the 2014 airborne laser survey, bays and mouldings off photographs. The nine reliefs under the windows (John Gregory,
 * 1932) are left as plain panels. One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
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

const range = (n) => Array.from({ length: n }, (_, i) => i);
const UP = [0, 1, 0];
const DOWN = [0, -1, 0];
const out3 = (F, k = 1) => [F.normal[0] * k, 0, F.normal[1] * k];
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
/** Draws through a rotation about Y (`turn` degrees, +Z toward +X) and a shift; `flip` mirrors x first. */
function placed(out, { x = 0, y = 0, z = 0, turn = 0, flip = false } = {}) {
  const a = (turn * Math.PI) / 180,
    c = Math.cos(a),
    s = Math.sin(a),
    k = flip ? -1 : 1;
  const n = (v) => [k * v[0] * c + v[2] * s, v[1], -k * v[0] * s + v[2] * c],
    m = (p) => {
      const q = n(p);
      return [q[0] + x, q[1] + y, q[2] + z];
    };
  const q = (p) => (flip ? [m(p[0]), ...p.slice(1).reverse().map(m)] : p.map(m));
  const t = (uv) => (flip && Array.isArray(uv) ? [uv[0], ...uv.slice(1).reverse()] : uv);
  return {
    addQuad: (slot, ref, p, v, uv, color) => out.addQuad(slot, ref, q(p), n(v), t(uv), color),
    addTriangle: (slot, ref, p, v, uv, color) => out.addTriangle(slot, ref, q(p), n(v), t(uv), color),
    addConvexPolygon: (slot, ref, p, v, uv, color) => out.addConvexPolygon(slot, ref, q(p), n(v), uv, color),
    addCap: (slot, ref, outer, holes, height, v, uv, color) => {
      const plan = (r) => {
        const w = r.map((p) => m([p[0], 0, p[1]])).map((p) => [p[0], p[2]]);
        return flip ? w.reverse() : w;
      };
      return out.addCap(slot, ref, plan(outer), holes.map(plan), (p) => height(p) + y, v, uv, color);
    },
  };
}
/** Stairs climbing toward -d in front of a wall: `n` steps between two heights. */
function stairs(out, slot, F, a, b, y, Y, d0, d1, n, color) {
  for (const i of range(n)) {
    const lo = y + ((Y - y) * i) / n,
      hi = y + ((Y - y) * (i + 1)) / n,
      dA = d1 + ((d0 - d1) * i) / n,
      dB = d1 + ((d0 - d1) * (i + 1)) / n;
    flat(out, slot, F, a, b, i ? lo : lo - 1.2, hi, dA, color);
    quad4(out, slot, F.P(a, hi, dA), F.P(b, hi, dA), F.P(b, hi, dB), F.P(a, hi, dB), color);
    face(out, slot, [F.P(a, y - 1.2, dA), F.P(a, hi, dA), F.P(a, hi, dB), F.P(a, y - 1.2, dB)], [-F.along[0], 0, -F.along[1]], color);
    face(out, slot, [F.P(b, y - 1.2, dA), F.P(b, hi, dA), F.P(b, hi, dB), F.P(b, y - 1.2, dB)], [F.along[0], 0, F.along[1]], color);
  }
}
export const surfaces = {
  marble: { slot: 'wall', graph: 'stone_marble', roughness: 0.7 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.92 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.55 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.35 },
};

const MARBLE = rgb('dfdacf'),
  PALE = rgb('e9e5dc'),
  SHADE = rgb('bfb9ad'),
  VEIN = rgb('cfcabf');
const ROOF = rgb('b5b3ac'),
  STEEL = rgb('a9aba8'),
  GLASS = rgb('2f3a42'),
  DARK = rgb('26282a'),
  HEDGE = rgb('4d6a3a');

const CX = 19.3;
const [W, Z0, Z1] = [34.5, -27.6, 6.4]; // half width, front, back
const TOP = 14.25;
const F = facade([0, Z0], [-1, 0]); // the front, seen from the street: u runs west
const BAY = 4.44;

/** The main block's outline: a U open to the south, its corner parts standing out a little. */
const PLAN = [[-W, Z0], [-W, Z0 + 10], [-W + 0.35, Z0 + 10], [-W + 0.35, Z1], [-17.8, Z1], [-17.8, -8.8], [18.2, -8.8], [18.2, Z1], [W - 0.35, Z1], [W - 0.35, Z0 + 10], [W, Z0 + 10], [W, Z0]];

/** One of the nine tall windows: a deep opening between fluted piers. */
function bay(out, u, detail) {
  const P = F.P,
    h = 1.5,
    [lo, hi] = [0.95, 9.25];
  if (detail < 2) return flat(out, 'glass', F, u - 1, u + 1, 3.1, 8.6, detail ? 0.14 : 0.16, GLASS);
  // Reveals and the panel set back in them.
  const back = -0.75;
  for (const s of [-1, 1]) face(out, 'marble', [P(u + s * h, lo, 0), P(u + s * h, lo, back), P(u + s * h, hi, back), P(u + s * h, hi, 0)], [-s * F.along[0], 0, -s * F.along[1]], SHADE);
  face(out, 'marble', [P(u - h, lo, 0), P(u + h, lo, 0), P(u + h, lo, back), P(u - h, lo, back)], UP, PALE);
  face(out, 'marble', [P(u - h, hi, 0), P(u + h, hi, 0), P(u + h, hi, back), P(u - h, hi, back)], DOWN, SHADE);
  flat(out, 'marble', F, u - h, u + h, lo, hi, back, MARBLE);
  flat(out, 'glass', F, u - 0.9, u + 0.9, 3.2, 8.55, back + 0.07, GLASS);
  // The relief's place: a plain block.
  stud(out, 'marble', F, u - 0.95, u + 0.95, 1.12, 2.8, back, back + 0.35, VEIN);
  stud(out, 'marble', F, u - 1.05, u + 1.05, 2.95, 3.2, back, back + 0.2, PALE, { bottom: true });
  if (detail === 2) {
    for (const v of [-0.16, 0.16]) flat(out, 'metal', F, u + v - 0.05, u + v + 0.05, 3.2, 8.55, back + 0.18, STEEL);
    for (const y of [4.1, 5.4, 6.7, 7.9]) flat(out, 'metal', F, u - 0.55, u + 0.55, y - 0.08, y + 0.08, back + 0.18, STEEL);
    return;
  }
  const bar = (a, b, y, Y, d = 0.14) => flat(out, 'metal', F, u + a, u + b, y, Y, back + d, STEEL);
  for (const v of [-0.86, -0.7, -0.17, 0, 0.17, 0.7, 0.86]) bar(v - 0.025, v + 0.025, 3.25, 8.5);
  for (const y of [3.28, 3.7, 8.2, 8.48]) bar(-0.88, 0.88, y - 0.025, y + 0.025);
  // Four square frets.
  for (const y of [4.25, 5.5, 6.75, 7.85]) {
    for (const s of [-1, 1]) {
      for (const [q, r] of [[0.56, 0.36], [0.4, 0.2]]) {
        bar(Math.min(s * 0.17, s * q), Math.max(s * 0.17, s * q), y + r - 0.03, y + r + 0.03, 0.16);
        bar(Math.min(s * 0.17, s * q), Math.max(s * 0.17, s * q), y - r - 0.03, y - r + 0.03, 0.16);
        bar(s * q - 0.03, s * q + 0.03, y - r, y + r, 0.16);
      }
      bar(Math.min(s * 0.56, s * 0.86), Math.max(s * 0.56, s * 0.86), y - 0.03, y + 0.03, 0.16);
    }
  }
}

/** A fluted pier between two windows. */
function pier(out, u, detail, half = 0.72) {
  const [lo, hi] = [0.95, 9.25];
  if (detail < 3) return flat(out, 'marble', F, u - half, u + half, lo, hi, 0.12, PALE);
  const n = 7,
    w = (half * 2) / n;
  for (const i of range(n)) {
    const a = u - half + i * w;
    stud(out, 'marble', F, a + 0.02, a + w - 0.045, lo, hi, 0, 0.1, PALE, { top: false });
    flat(out, 'marble', F, a + w - 0.045, a + w + 0.02, lo, hi, 0.02, SHADE);
  }
}

/** A doorway: a stepped recess, tall metal doors, a flat hood with cut corners, steps between planters. */
function door(out, u, detail) {
  const P = F.P;
  if (detail < 2) {
    flat(out, 'glass', F, u - 1.05, u + 1.05, 0.9, 6.1, 0.16, DARK);
    stud(out, 'marble', F, u - 2.5, u + 2.5, 9.1, 9.8, 0, 1.4, PALE, { bottom: true });
    return;
  }
  // Three steps inward.
  const steps = [[2.3, 9.1, 0], [1.95, 9.1, -0.4], [1.6, 9.1, -0.8], [1.6, 9.1, -1.2]];
  for (const i of range(3)) {
    const [h, y, d] = steps[i],
      [h2, , d2] = steps[i + 1];
    for (const s of [-1, 1]) {
      face(out, 'marble', [P(u + s * h, 0.85, d), P(u + s * h, 0.85, d2), P(u + s * h, y, d2), P(u + s * h, y, d)], [-s * F.along[0], 0, -s * F.along[1]], i % 2 ? MARBLE : SHADE);
      if (h > h2) face(out, 'marble', [P(u + s * h, 0.85, d2), P(u + s * h2, 0.85, d2), P(u + s * h2, y, d2), P(u + s * h, y, d2)], out3(F), PALE);
    }
  }
  flat(out, 'marble', F, u - 1.6, u + 1.6, 0.85, 9.1, -1.2, MARBLE);
  face(out, 'marble', [P(u - 2.3, 9.1, 0), P(u + 2.3, 9.1, 0), P(u + 2.3, 9.1, -1.2), P(u - 2.3, 9.1, -1.2)], DOWN, SHADE);
  face(out, 'marble', [P(u - 2.3, 0.88, 0.05), P(u + 2.3, 0.88, 0.05), P(u + 2.3, 0.88, -1.2), P(u - 2.3, 0.88, -1.2)], UP, VEIN);
  flat(out, 'glass', F, u - 1, u + 1, 0.95, 6.05, -1.12, DARK);
  const bar = (a, b, y, Y) => flat(out, 'metal', F, u + a, u + b, y, Y, -1.03, STEEL);
  for (const v of detail > 2 ? [-0.95, -0.72, -0.12, 0, 0.12, 0.72, 0.95] : [-0.95, 0, 0.95]) bar(v - 0.035, v + 0.035, 0.95, 6.05);
  for (const y of detail > 2 ? [1, 2.7, 3.15, 3.35, 4.1, 5.2, 6] : [3.2, 6]) bar(-1, 1, y - 0.035, y + 0.035);
  // Hood.
  const hood = [[-2.45, 0], [-2.45, 0.9], [-1.95, 1.4], [1.95, 1.4], [2.45, 0.9], [2.45, 0]];
  for (let i = 0; i + 1 < hood.length; i++) {
    const [a, d] = hood[i],
      [b, e] = hood[i + 1];
    const n = [a + b === 0 ? 0 : Math.sign(a + b), a === b ? 0 : 1]; // which way this face of the hood looks
    face(out, 'marble', [P(u + a, 9.1, d), P(u + b, 9.1, e), P(u + b, 9.85, e), P(u + a, 9.85, d)], [F.along[0] * n[0] + F.normal[0] * n[1], 0, F.along[1] * n[0] + F.normal[1] * n[1]], PALE);
  }
  face(out, 'marble', hood.map(([a, d]) => P(u + a, 9.85, d)), UP, PALE);
  face(out, 'marble', hood.map(([a, d]) => P(u + a, 9.1, d)), DOWN, SHADE);
  // Steps and planters.
  stairs(out, 'marble', F, u - 2.2, u + 2.2, 0, 0.9, 0.05, 1.9, detail > 2 ? 6 : 3, PALE);
  for (const s of [-1, 1]) {
    const v = u + s * 4.2;
    stud(out, 'marble', F, v - 1.95, v + 1.95, -1.5, 1.35, 0, 2.6, PALE);
    if (detail > 2) {
      stud(out, 'metal', F, v - 1.7, v + 1.7, 1.35, 1.65, 0.4, 2.35, HEDGE);
      const [x, , z] = P(v, 0, 1.4);
      lathe(out, 'metal', [x, z], [[1.65, 0.45, 0.45], [2.05, 0.4, 0.4], [2.35, 0.08, 0.08]], 7, HEDGE);
    }
  }
}

function front(out, detail) {
  const S0 = 4.5 * BAY; // half the row of windows, to the outer edges
  const edge = S0 - (BAY - 3) / 2;
  if (detail > 1) {
    // Wall panels round the openings: the sill course, the lintel, the plain ends.
    flat(out, 'marble', F, -edge, edge, -1.5, 0.95, 0, MARBLE);
    flat(out, 'marble', F, -edge, edge, 9.25, 12.4, 0, MARBLE);
    for (const i of range(8)) flat(out, 'marble', F, (i - 3.5) * BAY - 0.72, (i - 3.5) * BAY + 0.72, 0.95, 9.25, 0, SHADE);
    for (const s of [-1, 1]) {
      const [a, b, c, d] = [edge, 26.4 - 2.3, 26.4 + 2.3, W];
      for (const [p, q] of [[a, b], [c, d]]) flat(out, 'marble', F, Math.min(s * p, s * q), Math.max(s * p, s * q), -1.5, 12.4, 0, MARBLE);
      flat(out, 'marble', F, s * 26.4 - 2.3, s * 26.4 + 2.3, 9.1, 12.4, 0, MARBLE);
      flat(out, 'marble', F, s * 26.4 - 2.3, s * 26.4 + 2.3, -1.5, 0.85, 0, MARBLE);
    }
    stud(out, 'marble', F, -edge - 0.3, edge + 0.3, -1.5, 0.95, 0, 0.25, PALE);
    for (const s of [-1, 1]) stud(out, 'marble', F, Math.min(s * 28.7, s * (W + 0.25)), Math.max(s * 28.7, s * (W + 0.25)), -2, 0.95, 0, 0.25, PALE);
    stud(out, 'marble', F, -edge, edge, 9.3, 9.42, 0, 0.12, PALE, { bottom: true });
    stud(out, 'marble', F, -edge, edge, 9.9, 10.05, 0, 0.12, PALE, { bottom: true });
    for (const s of [-1, 1]) for (const [p, q] of [[edge, 26.4 - 2.45], [26.4 + 2.45, W]]) stud(out, 'marble', F, Math.min(s * p, s * q), Math.max(s * p, s * q), 9.3, 9.8, 0, 0.16, PALE, { bottom: true });
  } else if (detail === 1) flat(out, 'marble', F, -edge, edge, 9.3, 9.8, 0.14, PALE);
  for (const i of range(9)) bay(out, (i - 4) * BAY, detail);
  if (detail) for (const i of range(8)) pier(out, (i - 3.5) * BAY, detail);
  for (const s of [-1, 1]) door(out, s * 26.4, detail);
  if (detail < 3) return;
  // Three inscriptions high on the wall, and the name on the base.
  for (const u of [-13.4, 0, 13.4]) for (const [j, y] of [11.45, 11.02, 10.6].entries()) for (const i of range(18)) if ((i * 5 + j * 3) % 7) flat(out, 'marble', F, u - 3.1 + i * 0.35, u - 2.9 + i * 0.35, y, y + 0.22, 0.055, SHADE);
  for (const i of range(24)) if (i !== 6 && i !== 18) flat(out, 'marble', F, 5.2 - i * 0.44, 5.42 - i * 0.44, 0.35, 0.65, 0.31, SHADE);
  // Joints.
  for (const s of [-1, 1]) for (const y of [2.1, 3.3, 4.5, 5.7, 6.9, 8.1]) for (const [p, q] of [[edge + 0.05, 24.1], [28.7, W - 0.05]]) flat(out, 'marble', F, Math.min(s * p, s * q), Math.max(s * p, s * q), y - 0.02, y + 0.02, 0.05, VEIN);
}

function build(raw3, detail) {
  const out = placed(raw3, { x: CX });
  const S = (d, y, c = MARBLE) => [d, y, c, 'marble'];
  // Walls of the other sides, then the cornice all round.
  const profile = detail > 1
    ? [S(0.25, -2), S(0.25, 0.9, PALE), S(0, 0.95, PALE), S(0, 9.3), S(0.16, 9.32, PALE), S(0.16, 9.8, PALE), S(0, 9.82, PALE), S(0, 12.4)]
    : [S(0, -2), S(0, 12.4)];
  sweep(out, 'marble', PLAN, profile, MARBLE, { closed: detail < 2 });
  sweep(out, 'marble', PLAN, detail > 1 ? [S(0, 12.4), S(0.14, 12.42, PALE), S(0.14, 12.85, PALE), S(0.02, 12.9), S(0.02, 13.15, SHADE), S(-0.35, 13.2, PALE), S(-0.35, TOP, PALE), S(-0.95, TOP + 0.02, PALE), S(-0.95, 13.6, SHADE)] : [S(0, 12.4), S(0, 13.1, PALE), S(-0.4, 13.15, PALE), S(-0.4, TOP, PALE)], PALE);
  // Roof, with the well beside the west stair house.
  const roofLine = offset(PLAN, detail > 1 ? -0.95 : -0.4),
    ry = detail > 1 ? 13.6 : TOP;
  const well = rect(-24.4, -16.4, -19.8, -12);
  cap(out, 'roof', roofLine, ry, ROOF, detail > 1 ? { holes: [well] } : {});
  if (detail > 1) {
    well.forEach((a, i) => {
      const b = well[(i + 1) % 4];
      const G = wallFace(a, b);
      face(out, 'marble', [G.P(0, 6, 0), G.P(G.length, 6, 0), G.P(G.length, ry, 0), G.P(0, ry, 0)], out3(G, -1), SHADE);
    });
    face(out, 'roof', well.map(([x, z]) => [x, 6, z]), UP, SHADE);
    if (detail > 2) {
      // The row of dentils below the parapet, and joints.
      PLAN.forEach((a, i) => {
        const b = PLAN[(i + 1) % PLAN.length],
          G = wallFace(a, b);
        if (G.length < 5) return;
        const n = Math.round(G.length / 0.62);
        for (const k of range(n)) flat(out, 'marble', G, ((k + 0.2) * G.length) / n, ((k + 0.8) * G.length) / n, 12.92, 13.13, 0.08, PALE);
      });
    }
  }
  if (detail) {
    block(out, 'roof', -25.8, -20.4, -19.5, -16.6, ry - 0.1, 15.9, SHADE);
    block(out, 'roof', -28.7, -11.7, -19.4, -8.4, ry - 0.1, 15.6, SHADE);
    block(out, 'roof', -4.5, -16.6, -3, -14, ry - 0.1, 15.9, SHADE);
  }
  front(out, detail);
  // The reading room of 1982 filling the south court, lower than the wings.
  block(out, 'marble', -17.8, -8.8, 18.2, 6.9, -2, 9.2, MARBLE, { topSlot: 'roof', topColor: ROOF });
  if (detail) {
    block(out, 'roof', -15.6, 0.4, 16.6, 3.2, 9.1, 10.4, ROOF);
    const G = facade([0.2, 6.9], [1, 0]);
    stud(out, 'marble', G, -17.9, 17.9, 9.2, 10.1, -0.5, detail > 1 ? 0.12 : 0, PALE, { bottom: true });
    for (const x of [-9.2, 0.2, 9.4]) block(out, 'marble', x - 2.3, -8.8, x + 2.3, -5, 9, 13, PALE, { topSlot: 'roof', topColor: ROOF });
    if (detail > 1) for (const s of [-1, 1]) for (const x of [-26, 26]) flat(out, 'glass', facade([x, Z1], [1, 0]), s * 3 - 0.6, s * 3 + 0.6, 3.4, 6.6, 0.07, GLASS);
  }
}
const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['marble', 'roof', 'metal', 'glass'] });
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
