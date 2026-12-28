/**
 * The Eisenhower Executive Office Building in Washington (Alfred B. Mullett, 1871-1888), the State, War and Navy Building: a granite
 * Second Empire block of 154 by 88 m round two courts, every storey with its own order, centre pavilions with paired columns, porches,
 * pediments and tall mansards, corner pavilions, purple slate, white cast-iron cornices, curved crests and big chimneys.
 *
 * Frame (footprint.json): +X east, +Z south. The building is drawn as one quarter mirrored about its centre at (CX, CZ). Plan, storey and
 * roof heights are read off the 2014 airborne laser survey, bays and orders off photographs. One recipe draws four levels:
 * 0 skyline, 1 district, 2 street, 3 closeup.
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

const pick = (detail, ...values) => values[detail];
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
/** A shallow (segmental) arch head. */
function bowed(half, rise, steps) {
  const r = (half * half + rise * rise) / (2 * rise);
  return range(steps + 1).map((i) => {
    const u = -half + (2 * half * i) / steps;
    return [u, Math.sqrt(Math.max(0, r * r - u * u)) - (r - rise)];
  });
}
/** An outline filled in: glass, a door's darkness, a niche. */
const pane = (out, slot, F, outline, d, color) =>
  fan(out, slot, outline.slice().reverse().map(([u, y]) => F.P(u, y, d)), color);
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
/** A balustrade along a path: rails and piers round dark gaps with balusters in them. */
function balustrade(out, path, y, h, detail, { closed = false, color, dark, thick = 0.4, slot = 'trim', step = 0.45, every = 9 } = {}) {
  sweep(out, slot, path, [[0, y], [0, y + h], [-thick, y + h], [-thick, y]], color, { closed });
  if (detail < 2) return;
  const n = closed ? path.length : path.length - 1;
  for (const i of range(n)) {
    const F = wallFace(path[i], path[(i + 1) % path.length]);
    if (F.length < 0.9) continue;
    const bays = Math.max(1, Math.round(F.length / (step * every + 0.5)));
    for (const b of range(bays)) {
      const a0 = (F.length * b) / bays + 0.25,
        a1 = (F.length * (b + 1)) / bays - 0.25;
      if (a1 - a0 < 0.4) continue;
      flat(out, slot, F, a0, a1, y + h * 0.2, y + h * 0.8, 0.05, dark);
      if (detail < 3) continue;
      const m = Math.max(1, Math.round((a1 - a0) / step));
      for (const k of range(m)) {
        const u = a0 + ((a1 - a0) * (k + 0.5)) / m;
        pane(out, slot, F, [[u - step * 0.18, y + h * 0.2], [u - step * 0.3, y + h * 0.42], [u - step * 0.14, y + h * 0.8], [u + step * 0.14, y + h * 0.8], [u + step * 0.3, y + h * 0.42], [u + step * 0.18, y + h * 0.2]], 0.1, color);
      }
    }
  }
}
/** A hipped roof over a rectangle, closed below its eaves; `gables` leaves the short ends upright. */
function hipRoof(out, slot, x0, z0, x1, z1, y, Y, color, { over = 0.5, thick = 0.25, gables = false, endSlot = slot, endColor = color } = {}) {
  const [a, b, c, e] = [x0 - over, z0 - over, x1 + over, z1 + over];
  const long = c - a >= e - b,
    half = (long ? e - b : c - a) / 2,
    inset = gables ? 0 : half;
  const [mx, mz] = [(a + c) / 2, (b + e) / 2];
  const R = long ? [[a + inset, Y, mz], [c - inset, Y, mz]] : [[mx, Y, b + inset], [mx, Y, e - inset]];
  const [p, q, r, s] = [[a, y, b], [a, y, e], [c, y, e], [c, y, b]];
  if (thick > 0) sweep(out, slot, rect(a, b, c, e), [[0, y - thick], [0, y]], color);
  if (over > 0) quad4(out, slot, [a, y - thick, b], [c, y - thick, b], [c, y - thick, e], [a, y - thick, e], color);
  const put = (pts, dir, end = false) => face(out, end && gables ? endSlot : slot, pts, dir, end && gables ? endColor : color);
  const same = Math.hypot(R[0][0] - R[1][0], R[0][2] - R[1][2]) < 0.05;
  if (long) {
    put(same ? [q, r, R[0]] : [q, r, R[1], R[0]], [0, 1, 1]);
    put(same ? [p, s, R[0]] : [p, s, R[1], R[0]], [0, 1, -1]);
    put([p, q, R[0]], [-1, 0.2, 0], true);
    put([r, s, R[1]], [1, 0.2, 0], true);
  } else {
    put(same ? [p, q, R[0]] : [p, q, R[1], R[0]], [-1, 1, 0]);
    put(same ? [r, s, R[0]] : [s, r, R[1], R[0]], [1, 1, 0]);
    put([p, s, R[0]], [0, 0.2, -1], true);
    put([q, r, R[1]], [0, 0.2, 1], true);
  }
}
/** A pediment on a wall line: tympanum, raking cornice, and a gable roof running back `deep` meters. */
function pediment(out, F, u, half, y, rise, d, deep, detail, { stone, color, roof, roofSlot = 'roof', slot = 'trim', wallSlot = 'stone', t = rise * 0.2, set = 0.45 }) {
  const P = F.P,
    slope = rise / half;
  const [L, R, A] = [[u - half, y], [u + half, y], [u, y + rise]];
  for (const s of [-1, 1])
    face(out, roofSlot, [P(u + s * half, y, d), P(...A, d), P(...A, -deep), P(u + s * half, y, -deep)], UP, roof);
  if (detail < 2) return tri(out, wallSlot, P(...L, d), P(...R, d), P(...A, d), detail ? color : stone);
  tri(out, wallSlot, P(...L, d - set), P(...R, d - set), P(...A, d - set), stone);
  for (const s of [-1, 1]) {
    face(out, slot, [P(u + s * half, y, d), P(...A, d), P(u, y + rise - t, d), P(u + s * (half - t / slope), y, d)], out3(F), color);
    face(out, slot, [P(u + s * (half - t / slope), y, d - set), P(u + s * (half - t / slope), y, d), P(u, y + rise - t, d), P(u, y + rise - t, d - set)], DOWN, color);
  }
  face(out, slot, [P(...L, d - set), P(...L, d), P(...R, d), P(...R, d - set)], UP, color);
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
/** A light three-sided bar between two points, open at its hidden ends. */
function strut(out, slot, a, b, w, color) {
  const d = b.map((v, i) => v - a[i]),
    l = Math.hypot(...d),
    t = d.map((v) => v / l);
  const e = Math.abs(t[1]) > 0.8 ? [1, 0, 0] : [0, 1, 0];
  let u = [t[1] * e[2] - t[2] * e[1], t[2] * e[0] - t[0] * e[2], t[0] * e[1] - t[1] * e[0]];
  const m = Math.hypot(...u);
  u = u.map((v) => v / m);
  const v = [t[1] * u[2] - t[2] * u[1], t[2] * u[0] - t[0] * u[2], t[0] * u[1] - t[1] * u[0]];
  const at = (p, i) => {
    const c = Math.cos((i * 2 * Math.PI) / 3) * w * 0.6,
      s = Math.sin((i * 2 * Math.PI) / 3) * w * 0.6;
    return p.map((q, k) => q + u[k] * c + v[k] * s);
  };
  for (const i of range(3)) quad4(out, slot, at(a, i), at(a, i + 1), at(b, i + 1), at(b, i), color);
}
export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_granite', roughness: 0.9 },
  slate: { slot: 'roof', graph: 'slate', roughness: 0.8 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.75 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.35 },
};

const STONE = rgb('c6c1b6'),
  PALE = rgb('d3cec3'),
  SHADE = rgb('9f9a90'),
  BASE = rgb('c9bda8'),
  COURT = rgb('cbc6bb');
const SLATE = rgb('615862'),
  DECK = rgb('8b928e'),
  COPPER = rgb('7d978b'),
  IRON = rgb('e9e2cf'),
  IRON2 = rgb('d5cdb8');
const GLASS = rgb('414b50'),
  DARK = rgb('2b2f31'),
  DOOR = rgb('3d2f27');

const CX = -1.9,
  CZ = -1.2;
const [L1, L2, L3, MAIN, HIGH] = [4.3, 9.6, 14.6, 20.2, 25.2];
const PITCH = 2.61;

// One quarter of the outline, from the middle of the north front round the corner to the middle of the west front.
const EDGE = [[0, -76], [-6.6, -76], [-6.6, -74], [-9.9, -74], [-9.9, -72.2], [-12.9, -72.2], [-12.9, -70.3], [-28.5, -70.3], [-28.5, -71.3], [-39.9, -71.3], [-39.9, -51.5], [-35.7, -51.5], [-35.7, -25.3], [-39.2, -25.3], [-39.2, -17.5], [-34.8, -17.5], [-34.8, -9.4], [-39.2, -9.4], [-39.2, -6.1], [-40.3, -6.1], [-40.3, 0]];
/** The same outline for the skyline. */
const FAR = [[0, -75], [-9.9, -75], [-9.9, -70.8], [-39.9, -70.8], [-39.9, -51.5], [-35.7, -51.5], [-35.7, -25.3], [-39.2, -25.3], [-39.2, 0]];
const NORTH = EDGE.slice(0, 6).concat([[-12.9, -50.3]]);
const WEST = [[-22.5, -25.3], ...EDGE.slice(13)];
const N = (z) => facade([0, -z], [-1, 0]); // u = distance from the axis
/** The west wall as a proper facade: u runs south, so a distance north of the axis is -u. */
const WF = (x) => facade([-x, 0], [0, 1]);

/** A window with its hood. `hood`: 1 slab, 2 gable, 3 low bow, 0 none. */
function light(out, F, u, y, h, detail, { w = 1.3, hood = 1, tint = GLASS } = {}) {
  const a = u - w / 2,
    b = u + w / 2;
  flat(out, 'glass', F, a, b, y, y + h, detail > 1 ? 0.05 : 0.12, tint);
  if (detail < 2) return;
  if (detail < 3) return hood ? flat(out, 'stone', F, a - 0.25, b + 0.25, y + h + 0.05, y + h + 0.5, 0.18, PALE) : undefined;
  flat(out, 'glass', F, a, b, y + h * 0.5 - 0.06, y + h * 0.5 + 0.06, 0.1, IRON2);
  if (!hood) return stud(out, 'stone', F, a - 0.2, b + 0.2, y - 0.2, y, 0, 0.2, PALE);
  for (const s of [a - 0.24, b + 0.02]) stud(out, 'stone', F, s, s + 0.22, y, y + h, 0, 0.2, PALE, { top: false });
  stud(out, 'stone', F, a - 0.42, b + 0.42, y + h, y + h + 0.32, 0, 0.42, PALE, { top: hood === 1 });
  if (hood > 1) {
    const t = y + h + 0.32,
      pts = hood === 2 ? [[a - 0.42, t], [u, t + 0.5], [b + 0.42, t]] : [[a - 0.42, t], [a + 0.1, t + 0.33], [b - 0.1, t + 0.33], [b + 0.42, t]];
    face(out, 'stone', pts.map(([p, q]) => F.P(p, q, 0.42)), out3(F), PALE);
    for (let i = 0; i + 1 < pts.length; i++) face(out, 'stone', [F.P(...pts[i], 0), F.P(...pts[i], 0.42), F.P(...pts[i + 1], 0.42), F.P(...pts[i + 1], 0)], UP, PALE);
  }
}

/** One vertical bay of windows, storey by storey; `top` adds the pavilions' fourth floor. */
function bay(out, F, u, detail, { top = false, low = true, from = 0, w = 1.3 } = {}) {
  if (low && detail > 1) flat(out, 'glass', F, u - 0.7, u + 0.7, 1.1, 2.9, detail > 1 ? 0.32 : 0.4, DARK);
  if (low && detail > 2) flat(out, 'stone', F, u - 0.95, u + 0.95, 2.9, 3.35, 0.36, PALE);
  if (from < 1) light(out, F, u, 5.3, 3, detail, { hood: 3, w });
  if (from < 2) light(out, F, u, 10.7, 2.7, detail, { hood: 2, w });
  if (from < 3) light(out, F, u, 15.7, 2.5, detail, { hood: 1, w });
  if (top) light(out, F, u, 21.2, 2.5, detail, { hood: 1, w });
}

/** A pair of pilasters or half columns on every storey of a pavilion. */
function pair(out, F, u, detail, { top = false, from = 0 } = {}) {
  const floors = [[L1 + 0.35, 9.2], [L2 + 0.45, 14.2], [L3 + 0.4, 18.7]].slice(from);
  if (top) floors.push([MAIN + 0.35, 24]);
  if (detail < 1) return;
  if (detail === 1) return flat(out, 'stone', F, u - 0.55, u + 0.55, floors[0][0], floors.at(-1)[1], 0.3, PALE);
  for (const [y, Y] of floors) {
    if (detail === 2) {
      stud(out, 'stone', F, u - 0.62, u + 0.62, y, Y, 0, 0.32, PALE, { top: false });
      continue;
    }
    stud(out, 'stone', F, u - 0.8, u + 0.8, y, y + 0.9, 0, 0.42, STONE);
    for (const s of [-0.42, 0.42]) {
      stud(out, 'stone', F, u + s - 0.27, u + s + 0.27, y, Y, 0, 0.32, PALE, { top: false });
      stud(out, 'stone', F, u + s - 0.36, u + s + 0.36, Y - 0.45, Y, 0, 0.44, PALE, { top: false });
    }
  }
}

/** The windows of a wing between two pavilions; strips with piers over them from farther off. */
function wing(out, F, a, b, n, detail) {
  const w = (b - a) / n;
  if (detail > 1) return range(n).forEach((i) => bay(out, F, a + w * (i + 0.5), detail));
  for (const [y, Y] of [[5.3, 8.3], [10.7, 13.4], [15.7, 18.2]]) flat(out, 'glass', F, a + w * 0.25, b - w * 0.25, y, Y, 0.1, GLASS);
  for (const i of range(n - 1)) flat(out, 'stone', F, a + w * (i + 0.75), a + w * (i + 1.25), L1 + 0.6, 18.8, 0.2, STONE);
}

/** A free-standing pair of columns on a porch. */
function posts(out, F, u, d, y, Y, detail, { one = false, across = false } = {}) {
  for (const s of one ? [0] : [-0.42, 0.42]) {
    const [x, , z] = across ? F.P(u, 0, d + s) : F.P(u + s, 0, d);
    if (detail < 2) {
      if (s <= 0) lathe(out, 'stone', across ? [F.P(u, 0, d)[0], F.P(u, 0, d)[2]] : [F.P(u, 0, d)[0], F.P(u, 0, d)[2]], [[y, 0.5, 0.5], [Y, 0.5, 0.5]], 3, PALE, { capTop: false });
      continue;
    }
    if (detail < 3) lathe(out, 'stone', [x, z], [[y, 0.34, 0.34], [Y, 0.29, 0.29]], 4, PALE, { capTop: false });
    else lathe(out, 'stone', [x, z], [[y, 0.44, 0.44], [y + 0.3, 0.44, 0.44], [y + 0.36, 0.32, 0.32], [Y - 0.4, 0.27, 0.27], [Y - 0.3, 0.42, 0.42], [Y, 0.42, 0.42]], 8, PALE, { capTop: false });
  }
}

/** A porch roof slab with its balustrade, over plan points of a half or whole outline in facade coordinates. */
function porchTop(out, F, a, b, back, d, y, detail) {
  const P = F.P;
  stud(out, 'stone', F, a, b, y - 0.75, y, back, d, PALE, { bottom: true });
  if (detail > 1) stud(out, 'stone', F, a - 0.25, b + 0.25, y - 0.3, y + 0.05, back, d + 0.25, PALE, { bottom: detail > 2 });
  if (detail === 0) return;
  const at = (u, e) => {
    const p = P(u, 0, e);
    return [p[0], p[2]];
  };
  const path = [at(a + 0.1, back), at(a + 0.1, d - 0.1), at(b - 0.1, d - 0.1), at(b - 0.1, back)];
  if (detail === 1) return stud(out, 'stone', F, a + 0.1, b - 0.1, y, y + 0.9, d - 0.4, d - 0.1, PALE);
  balustrade(out, path, y + 0.05, 0.95, detail, { color: PALE, dark: SHADE, thick: 0.3, slot: 'stone', step: detail > 2 ? 0.55 : 0.45, every: 6 });
}

/** A mansard on a rectangle: slate, cream iron cornice, low top. */
function mansard(out, r, y, y1, y2, y3, run, detail, { crest = [], ribs = true } = {}) {
  const [x0, z0, x1, z1] = r;
  const at = (o) => rect(x0 + o, z0 + o, x1 - o, z1 - o);
  if (detail < 2) {
    sweep(out, 'slate', at(0), [[0.1, y], [-run, y1]], SLATE);
    sweep(out, 'iron', at(run), [[0.3, y1 - 0.02], [0.3, y2]], IRON);
    return cap(out, 'iron', at(run - 0.3), y2, DECK);
  }
  if (detail < 2) sweep(out, 'slate', at(0), [[0.1, y], [-run, y1]], SLATE);
  else sweep(out, 'slate', at(0), [[0.1, y - 0.05], [0.1, y + 0.1], [-run * 0.55, y + (y1 - y) * 0.45], [-run, y1]], SLATE);
  sweep(out, 'iron', at(run), detail > 1 ? [[0, y1 - 0.02], [0.35, y1 + 0.1], [0.35, y1 + 0.35, IRON2], [0.2, y1 + 0.4, IRON2], [0.2, y2 - 0.5], [0.65, y2 - 0.3], [0.65, y2], [-0.4, y2 + 0.02]] : [[0, y1 - 0.02], [0.4, y1 + 0.3], [0.4, y2], [-0.4, y2]], IRON);
  hipRoof(out, 'iron', x0 + run + 0.3, z0 + run + 0.3, x1 - run - 0.3, z1 - run - 0.3, y2, y3, DECK, { over: 0, thick: 0 });
  // White iron ribs on the hips.
  if (detail > 1 && ribs)
    for (const [a, b, s, t] of [[x0, z0, 1, 1], [x1, z0, -1, 1], [x0, z1, 1, -1], [x1, z1, -1, -1]])
      strut(out, 'iron', [a, y + 0.1, b], [a + s * run, y1 + 0.2, b + t * run], detail > 2 ? 0.42 : 0.5, IRON);
}

/** The curved white crest over a mansard's cornice, `half` wide on a facade. */
function crest(out, F, u, half, y, rise, d, detail) {
  if (detail < 2) return;
  const n = pick(detail, 2, 2, 4, 8);
  const a = [[u - half, y - 0.02], ...bowed(half, rise, n).slice(1, -1).map(([p, q]) => [u + p, y + q]), [u + half, y - 0.02]];
  pane(out, 'iron', F, a, d, IRON);
  pane(out, 'iron', F, a.slice().reverse(), d - 2.2, IRON);
  for (let i = 0; i + 1 < a.length; i++) face(out, 'iron', [F.P(...a[i], d), F.P(...a[i + 1], d), F.P(...a[i + 1], d - 2.2), F.P(...a[i], d - 2.2)], UP, IRON);
  if (detail > 2) {
    const b = a.map(([p, q]) => [u + (p - u) * 0.8, y + 0.15 + (q - y) * 0.72]);
    pane(out, 'iron', F, b, d + 0.06, IRON2);
  }
}

/** A dormer in stone (or white iron) standing on a roof: window, side walls, small gable. */
function dormer(out, F, u, y, w, h, d, deep, detail, { slot = 'stone', color = STONE, round = false } = {}) {
  const P = F.P,
    a = u - w / 2,
    b = u + w / 2;
  if (detail === 1) {
    stud(out, slot, F, a, b, y, y + h, d - deep, d, color);
    return flat(out, 'glass', F, u - w * 0.25, u + w * 0.25, y + h * 0.2, y + h * 0.75, d + 0.1, GLASS);
  }
  stud(out, slot, F, a, b, y, y + h * 0.82, d - deep, d, color, { top: false });
  const t = round ? bowed(w / 2 + 0.12, h * 0.3, detail > 2 ? 4 : 2).map(([p, q]) => [u + p, y + h * 0.82 + q]) : [[a - 0.15, y + h * 0.82], [u, y + h * 1.06], [b + 0.15, y + h * 0.82]];
  pane(out, slot, F, t, d + 0.12, color);
  pane(out, slot, F, t.slice().reverse(), d - deep, color);
  for (let i = 0; i + 1 < t.length; i++) face(out, slot, [P(...t[i], d + 0.12), P(...t[i + 1], d + 0.12), P(...t[i + 1], d - deep), P(...t[i], d - deep)], UP, color);
  face(out, slot, [P(...t[0], d + 0.12), P(...t.at(-1), d + 0.12), P(...t.at(-1), d - deep), P(...t[0], d - deep)], DOWN, color);
  flat(out, 'glass', F, u - w * 0.26, u + w * 0.26, y + h * 0.14, y + h * 0.76, d + 0.05, GLASS);
  if (detail > 2) for (const s of [-1, 1]) stud(out, slot, F, u + s * w * 0.4 - w * 0.09, u + s * w * 0.4 + w * 0.09, y, y + h * 0.8, d, d + 0.14, PALE, { top: false });
}

/** One of the big white chimneys. */
function chimney(out, x, z, wx, wz, y, Y, detail) {
  if (detail < 2) return block(out, 'iron', x - wx, z - wz, x + wx, z + wz, y, Y, IRON);
  const r = (o) => rect(x - wx - o, z - wz - o, x + wx + o, z + wz + o);
  const p = detail > 2 ? [[0.15, y], [0.15, y + 1.2], [0, y + 1.3], [0, Y - 1.5], [0.15, Y - 1.4], [0.15, Y - 1], [0.55, Y - 0.6], [0.55, Y - 0.3], [0.1, Y - 0.2], [0.1, Y]] : [[0, y], [0, Y - 1.2], [0.5, Y - 0.6], [0.5, Y - 0.2], [0.1, Y]];
  sweep(out, 'iron', r(0), p, IRON);
  cap(out, 'iron', r(0.1), Y, IRON2);
}

/** The outer walls of a quarter with string courses and cornices. */
function walls(out, detail) {
  const cornice = (y) => (detail > 2 ? [[0, y - 1.5], [0.12, y - 1.45], [0.12, y - 1], [0.3, y - 0.95, SHADE], [0.3, y - 0.7, SHADE], [0.9, y - 0.5, SHADE], [0.95, y, PALE], [-1.2, y + 0.03, PALE]] : [[0, y - 0.9], [0.9, y - 0.5, SHADE], [0.9, y, PALE], [-1.2, y + 0.03, PALE]]);
  if (detail === 0) return sweep(out, 'stone', FAR, [[0, -1.5], [0, MAIN - 0.5], [0.7, MAIN - 0.1]], STONE, { closed: false });
  if (detail === 1) sweep(out, 'stone', EDGE, [[0, -1.5], [0, L1, BASE], [0, MAIN - 0.9], [0.9, MAIN - 0.4, SHADE], [-1.2, MAIN + 0.03, PALE]], STONE, { closed: false });
  else {
    const band = (y) => [[0, y - 0.35], [0.38, y - 0.25, SHADE], [0.38, y + 0.05, PALE], [0.12, y + 0.1, PALE], [0.12, y + 0.4], [0, y + 0.45]];
    const m = detail > 2 ? band : (y) => [[0, y - 0.3], [0.35, y - 0.2, SHADE], [0.35, y + 0.1, PALE], [0, y + 0.2]];
    sweep(out, 'stone', EDGE, [[0.28, -1.5, BASE], [0.28, L1 - 0.4, BASE], [0.45, L1 - 0.3, BASE], [0.45, L1, PALE], [0.1, L1 + 0.1], [0, L1 + 0.15], ...m(L2), ...m(L3), ...cornice(MAIN)], STONE, { closed: false });
  }
  for (const run of [NORTH, WEST]) sweep(out, 'stone', run, detail === 1 ? [[0, MAIN], [0, HIGH - 0.9], [0.9, HIGH - 0.4, SHADE], [-1, HIGH + 0.03, PALE]] : [[0, MAIN], ...cornice(HIGH)], STONE, { closed: false });
  if (detail < 3) return;
  // Modillions under the cornices and joints of the rusticated ground floor.
  const all = [[EDGE, MAIN], [NORTH, HIGH], [WEST, HIGH]];
  for (const [run, y] of all)
    for (let i = 0; i + 1 < run.length; i++) {
      const F = wallFace(run[i], run[i + 1]);
      if (F.length < 2.9) continue;
      const n = Math.round(F.length / 1.3);
      for (const k of range(n)) flat(out, 'stone', F, (F.length * (k + 0.28)) / n, (F.length * (k + 0.72)) / n, y - 0.96, y - 0.62, 0.62, PALE);
    }
  for (let i = 0; i + 1 < EDGE.length; i++) {
    const F = wallFace(EDGE[i], EDGE[i + 1]);
    if (F.length < 2.9) continue;
    for (const y of [0.9, 1.75, 2.6, 3.4]) flat(out, 'stone', F, 0, F.length, y - 0.05, y + 0.05, 0.31, SHADE);
  }
}

/** Windows, orders and roofs of a quarter. */
function quarter(out, detail) {
  walls(out, detail);
  if (detail === 0) {
    for (const [i, a, b] of [[0, 0, 9], [2, 0.8, 29.2], [3, 0.8, 18.5], [5, 0.6, 25.6], [7, 0.8, 25.3]]) {
      const F = wallFace(FAR[i], FAR[i + 1]);
      for (const y of [5.3, 10.7, 15.7]) flat(out, 'glass', F, a, b, y + 0.4, y + 2, 0.14, SHADE);
    }
    return;
  }
  // North front: centre pavilion.
  const [f1, f2, f3] = [N(76), N(74), N(72.2)];
  for (const u of [0, 3.9]) {
    if (u === 0) {
      // half of the middle bay on this side of the axis
      const half = (y, h, w) => flat(out, 'glass', f1, 0, w / 2, y, y + h, detail > 1 ? 0.05 : 0.12, y < 6 ? DOOR : GLASS);
      half(4.4, 4.2, 1.8);
      half(10.7, 2.7, 1.3);
      half(15.7, 2.5, 1.3);
      half(21.2, 2.5, 1.3);
      if (detail > 1) for (const y of [13.5, 18.3, 23.8]) flat(out, 'stone', f1, 0, 0.9, y, y + 0.4, 0.2, PALE);
    } else {
      flat(out, 'glass', f1, u - 0.9, u + 0.9, 4.4, 8.6, detail > 1 ? 0.05 : 0.12, DOOR);
      bay(out, f1, u, detail, { top: true, low: false, from: 1 });
    }
  }
  for (const u of [1.95, 5.85]) {
    pair(out, f1, u, detail, { top: true, from: detail > 1 ? 2 : 0 });
    posts(out, f1, u, 2.7, L1 + 1.2, 8.95, detail);
    posts(out, f1, u, 2.7, L2 + 1, 13.9, detail);
  }
  bay(out, f2, 8.2, detail, { top: true });
  pair(out, f2, 9.25, detail, { top: true });
  posts(out, f1, 9.6, 1.1, L1 + 1.2, 8.95, detail);
  bay(out, f3, 11.1, detail, { top: true });
  pair(out, f3, 12.3, detail, { top: true });
  // North wing and corner pavilion.
  wing(out, N(70.3), 12.95, 28.45, 6, detail);
  const c1 = N(71.3),
    c2 = WF(39.9);
  for (const u of [31, 34.2, 37.4]) bay(out, c1, u, detail);
  for (const u of [29.35, 32.6, 35.8, 39.05]) pair(out, c1, u, detail);
  for (const u of [54.4, 58.1, 61.4, 64.7, 68.4]) bay(out, c2, -u, detail);
  for (const u of [52.5, 56.3, 59.75, 63.05, 66.5, 70.3]) pair(out, c2, -u, detail);
  // West side: wing, flanking pavilion, loggia, centre.
  wing(out, WF(35.7), -51.4, -25.4, 10, detail);
  const p1 = WF(39.2),
    p2 = WF(34.8),
    p3 = WF(40.3);
  for (const u of [19.9, 22.9]) bay(out, p1, -u, detail, { top: true });
  for (const u of [18.3, 21.4, 24.5]) pair(out, p1, -u, detail, { top: true });
  bay(out, wallFace([-35.7, -25.3], [-39.2, -25.3]), 1.6, detail, { top: true });
  for (const u of [11.6, 15.2]) bay(out, p2, -u, detail, { top: true });
  bay(out, p1, -7.7, detail, { top: true });
  pair(out, p1, -8.85, detail, { top: true });
  for (const u of [1.65, 5.2]) {
    pair(out, p3, -u, detail, { top: true, from: detail > 1 ? 2 : 0 });
    posts(out, p3, -u, 2.9, L1 + 1.2, 8.95, detail);
    posts(out, p3, -u, 2.9, L2 + 1, 13.9, detail);
  }
  bay(out, p3, -3.4, detail, { top: true, low: false });
  {
    const half = (y, h, w) => flat(out, 'glass', p3, -w / 2, 0, y, y + h, detail > 1 ? 0.05 : 0.12, y < 6 ? DOOR : GLASS);
    half(4.4, 4.2, 1.8);
    for (const [y, h] of [[10.7, 2.7], [15.7, 2.5], [21.2, 2.5]]) half(y, h, 1.3);
  }
  // Two-storey loggia between flank and centre.
  for (const y of [L1, L2]) {
    porchTop(out, p2, -17.4, -9.5, 0, 3.6, y + 5.1, detail);
    if (detail > 1) for (const u of [10.3, 13.4, 16.5]) posts(out, p2, -u, 3.15, y + 1.1, y + 4.4, detail, { one: true });
  }
  stud(out, 'stone', p2, -17.4, -9.5, -1.5, L1 + 0.2, 0, 3.7, BASE);
  if (detail > 1) stud(out, 'stone', p2, -17.4, -9.5, L1 + 0.2, L1 + 1.15, 3.2, 3.6, PALE);
  // Porch on the corner pavilion's long side: one storey.
  stud(out, 'stone', c2, -68.6, -54.4, -1.5, L1 + 0.2, 0, 3.6, BASE);
  porchTop(out, c2, -68.4, -54.6, 0, 3.4, L2 + 0.1, detail);
  for (const u of [55.3, 59.4, 63.6, 67.7]) posts(out, c2, -u, 2.85, L1 + 1.1, 8.95, detail);
  if (detail > 1) {
    stud(out, 'stone', c2, -68.4, -54.6, L1 + 0.2, L1 + 1.1, 3, 3.4, PALE);
    for (const u of [57.4, 61.5, 65.6]) flat(out, 'glass', c2, -u - 0.75, -u + 0.75, 1.1, 3.1, 3.66, DARK);
  }
  // Dormers on the wings.
  const g1 = N(70.3),
    g2 = WF(35.7);
  for (const i of range(3)) {
    const u = 15.45 + PITCH * 2 * i;
    dormer(out, g1, u, MAIN + 0.05, 1.75, 3.2, -0.15, 2, detail);
    if (detail > 1) dormer(out, g1, u, 25.15, 1.35, 2, -1.7, 2.6, detail, { slot: 'iron', color: IRON, round: true });
  }
  for (const i of range(5)) {
    const u = 28 + PITCH * 2 * i;
    dormer(out, g2, -u, MAIN + 0.05, 1.75, 3.2, -0.15, 2, detail);
    if (detail > 1) dormer(out, g2, -u, 25.15, 1.35, 2, -1.7, 2.6, detail, { slot: 'iron', color: IRON, round: true });
  }
  // Pediments, crests, tall and round dormers of the pavilions.
  const ped = (F, u, half, y, rise) => pediment(out, F, u, half, y, rise, 0.95, 1.5, detail, { stone: STONE, color: PALE, roof: SHADE, roofSlot: 'stone', slot: 'stone', wallSlot: 'stone', t: 0.6 });
  ped(c1, 34.2, 5.1, MAIN, 2);
  ped(c2, -61.4, 5.4, MAIN, 2.1);
  dormer(out, c1, 34.2, MAIN + 2, 2.1, 3.6, -0.5, 2, detail);
  dormer(out, c2, -61.4, MAIN + 2, 2.1, 3.6, -0.5, 2, detail);
  dormer(out, p1, -21.4, HIGH + 0.1, 2, 3.6, -0.2, 2.2, detail);
  if (detail > 1) {
    dormer(out, f2, 8.6, HIGH + 0.1, 1.5, 2.2, -0.5, 1.8, detail, { round: true });
    dormer(out, wallFace([-35.7, -25.3], [-39.2, -25.3]), 0.4, HIGH + 0.1, 1.5, 2.2, -0.4, 1.8, detail, { round: true });
    dormer(out, p1, -7.8, HIGH + 0.1, 1.5, 2.2, 0.2, 1.8, detail, { round: true });
  }
  crest(out, c1, 34.2, 2.8, 26.7, 1.5, -0.95, detail);
  crest(out, c2, -61.4, 3.4, 26.7, 1.6, -0.95, detail);
  crest(out, p1, -21.4, 2.5, 31.1, 1.6, -0.75, detail);
}

const R0 = [35.7, 70.3];
/** Roofs, chimneys and courts, drawn whole; mirrored in pairs. */
function roofs(out, detail) {
  // The mansard of the ranges, running round the block, and the slopes down to the courts.
  const ringAt = (o) => rect(-R0[0] + o, -R0[1] + o, R0[0] - o, R0[1] - o);
  sweep(out, 'slate', ringAt(0), detail > 1 ? [[0.1, MAIN - 0.05], [0.1, MAIN + 0.1], [-0.9, 22.3], [-1.5, 24.3]] : [[0.1, MAIN - 0.05], [-1.5, 24.3]], SLATE);
  sweep(out, 'iron', ringAt(1.5), detail > 1 ? [[0, 24.28], [0.35, 24.45], [0.35, 24.7, IRON2], [0.2, 24.72], [0.2, 25.3], [-0.1, 25.3], [-0.1, 25.1]] : [[0.1, 24.28], [0.3, 25.2], [-0.1, 25.2]], IRON);
  sweep(out, 'iron', ringAt(1.6), detail === 0 ? [[0, 25.05], [-6.2, 27.6, DECK]] : [[0, 25.05], [-2, 26.8, COPPER], [-6.2, 27.6, DECK]], COPPER);
  const [ix, iz] = [13.8, 50.3];
  const [a, b] = [ringAt(7.8), rect(-ix, -iz, ix, iz)];
  for (const i of range(4)) {
    const j = (i + 1) % 4;
    quad4(out, 'iron', [a[i][0], 27.6, a[i][1]], [a[j][0], 27.6, a[j][1]], [b[j][0], 25.2, b[j][1]], [b[i][0], 25.2, b[i][1]], DECK);
  }
  // Courts and the range between them.
  for (const s of [-1, 1]) {
    const q = s < 0 ? [-iz, -9.3] : [9.3, iz];
    const court = rect(-ix, q[0], ix, q[1]).slice().reverse();
    for (const i of range(4)) {
      const [p, r] = [court[i], court[(i + 1) % 4]];
      const F = wallFace(p, r),
        mid = Math.abs(p[1] - r[1]) < 0.1 && Math.abs(p[1]) < 10;
      flat(out, 'stone', F, 0, F.length, -1.5, mid ? 29.2 : 25.2, 0, COURT);
      if (detail < 1) continue;
      const n = Math.round(F.length / (detail === 1 ? 5.4 : 2.9));
      for (const k of range(n)) {
        const u = (F.length * (k + 0.5)) / n;
        if (detail === 1) flat(out, 'glass', F, u - 1.1, u + 1.1, 5, 24, 0.12, rgb('8d8e8b'));
        else for (const y of [1, 5.3, 10.6, 15.6, 20.8, ...(mid ? [26] : [])]) flat(out, 'glass', F, u - 0.6, u + 0.6, y, y + 2.5, 0.06, GLASS);
      }
      if (detail > 1) stud(out, 'stone', F, 0, F.length, mid ? 28.9 : 24.8, mid ? 29.28 : 25.19, 0, 0.35, PALE, { bottom: true });
    }
  }
  block(out, 'iron', -20, -9.3, 20, 9.3, 24.6, 29.3, DECK, {});
  if (detail) block(out, 'glass', -5, -2, 5, 2, 29.2, 30, rgb('8fa1a5'));
  block(out, 'stone', -9.5, -29.5, 9.8, -12, -1.5, 12, COURT, { topSlot: 'iron', topColor: DECK });
  block(out, 'stone', -9.5, 12, 9.8, 28.6, -1.5, 11.8, COURT, { topSlot: 'iron', topColor: DECK });
  block(out, 'stone', -13.7, 28.5, 13.7, 50.2, -1.5, 8.3, COURT, { topSlot: 'iron', topColor: DECK });
  for (const e of [-1, 1]) {
    // Corner pavilions.
    for (const k of [-1, 1]) {
      const box = [e * 28.5, e * 39.9, k * 51.5, k * 71.3];
      mansard(out, [Math.min(box[0], box[1]), Math.min(box[2], box[3]), Math.max(box[0], box[1]), Math.max(box[2], box[3])], MAIN, 25.5, 26.7, 27.7, 1.5, detail);
      if (detail === 0) chimney(out, e * 29.4, k * 61, 1.2, 4, 26.5, 34.7, 0);
      else for (const z of [57.9, 63.8]) chimney(out, e * 29.4, k * z, 1.25, 1.7, 26.5, 34.7, detail);
      // Flanking pavilions of the long fronts and the low roofs beside the end pavilions.
      const F = [e * 22.5, e * 39.2].sort((p, q) => p - q),
        Z = [k * 16.8, k * 25.3].sort((p, q) => p - q);
      if (!detail) block(out, 'stone', F[0], Z[0], F[1], Z[1], MAIN - 1, HIGH, STONE, { top: false });
      else block(out, 'stone', e < 0 ? -34.8 : 22.5, Math.min(k * 9, k * 25.3), e < 0 ? -22.5 : 34.8, Math.max(k * 9, k * 25.3), 24, HIGH, STONE, { topSlot: 'iron', topColor: DECK });
      mansard(out, [F[0], Z[0], F[1], Z[1]], HIGH, 29.9, 31.1, 32, 1.4, detail);
      const G = [e * 22.5, e * 34.8].sort((p, q) => p - q),
        Y = [k * 9, k * 17.4].sort((p, q) => p - q);
      if (detail > 1) mansard(out, [G[0], Y[0], G[1], Y[1]], HIGH, 28.8, 29.8, 30.6, 1.2, detail, { ribs: false });
      const H = [e * 9.6, e * 12.9].sort((p, q) => p - q),
        X = [k * 53.5, k * 72.2].sort((p, q) => p - q);
      if (detail > 1) {
        sweep(out, 'slate', rect(H[0], X[0], H[1], X[1]), [[0.1, HIGH - 0.05], [-1.3, 28.2]], SLATE);
        sweep(out, 'iron', rect(H[0] + 1.3, X[0] + 1.3, H[1] - 1.3, X[1] - 1.3), [[0, 28.15], [0.3, 28.3], [0.3, 28.9], [-0.1, 28.9]], IRON);
        cap(out, 'iron', rect(H[0] + 1.2, X[0] + 1.2, H[1] - 1.2, X[1] - 1.2), 28.88, IRON2);
      }
      chimney(out, e * 11.7, k * 68.4, 1.1, 1.4, 25, 34.8, detail);
      if (detail > 1) chimney(out, e * 9.1, k * 61.5, 1, 1.4, 25, 34.8, detail);
      if (detail > 1) chimney(out, e * 16.4, k * 7.9, 0.9, 1.3, 25, 37.6, detail);
    }
    // Centre pavilions of the long fronts.
    const V = [e * 15.6, e * 39.8].sort((p, q) => p - q);
    block(out, 'stone', V[0], -9.2, V[1], 9.2, MAIN - 1, HIGH, STONE, { topSlot: 'iron', topColor: DECK });
    mansard(out, [V[0], -9.2, V[1], 9.2], HIGH, 36.2, 37.6, 39.6, 2.4, detail);
    const F = facade([e * 40.3, 0], [0, -e]);
    if (detail) pedCentre(out, F, 5.9, detail);
    if (detail) dormer(out, F, 0, HIGH + 2.7, 2.5, 4.6, -0.9, 2.6, detail);
    crest(out, F, 0, 3.9, 37.6, 1.9, -2.6, detail);
    porches(out, F, 5.9, 3.4, 8.9, detail);
    // End pavilions.
    const T = facade([0, e * 76], [e, 0]);
    block(out, 'stone', detail ? -12.9 : -9.9, Math.min(e * 50.3, e * (detail ? 72 : 74.8)), detail ? 12.9 : 9.9, Math.max(e * 50.3, e * (detail ? 72 : 74.8)), detail ? 24 : MAIN - 1, HIGH, STONE, { topSlot: 'iron', topColor: DECK });
    if (detail) block(out, 'stone', -9.9, Math.min(e * 50.35, e * 73.9), 9.9, Math.max(e * 50.35, e * 73.9), 24, HIGH + 0.02, STONE, { topSlot: 'iron', topColor: DECK });
    const q = [e * 53, e * 75.4].sort((r, t) => r - t);
    mansard(out, [-9.6, q[0], 9.6, q[1]], HIGH, 31.8, 33.1, 34.3, 2.1, detail);
    if (detail) pedCentre(out, T, 6.9, detail);
    if (detail) dormer(out, T, 0, HIGH + 2.7, 2.3, 4, -1.4, 2.2, detail);
    crest(out, T, 0, 3.6, 33.1, 1.6, -2.8, detail);
    porches(out, T, 6.75, 3.2, 10.4, detail);
    for (const at of [[0, e * 64], [e * 27.5, 0]]) {
      const y = at[0] ? 38.6 : 33.8;
      lathe(out, 'iron', at, [[y, detail > 1 ? 0.16 : 0.22, detail > 1 ? 0.16 : 0.22], [at[0] ? 49.5 : 46, 0.08, 0.08]], detail > 1 ? 6 : 3, IRON, { capTop: false });
    }
  }
}
const pedCentre = (out, F, half, detail) =>
  pediment(out, F, 0, half, HIGH, 2.6, 0.95, 2.2, detail, { stone: STONE, color: PALE, roof: SHADE, roofSlot: 'stone', slot: 'stone', wallSlot: 'stone', t: 0.7 });

/** The two-storey middle porch, the lower porch beside it and the steps between their cheeks. */
function porches(out, F, half, deep, wide, detail) {
  stud(out, 'stone', F, -half - 0.3, half + 0.3, -1.5, L1 + 0.15, 0, deep + 0.2, BASE);
  if (detail > 0) stud(out, 'stone', F, -wide, wide, -1.5, L1 + 0.12, -2, deep - 1.6, BASE);
  if (detail > 0) porchTop(out, F, -half, half, 0, deep, L2 + 0.1, detail);
  if (detail > 0) porchTop(out, F, -wide, wide, -2, deep - 1.7, L2 + 0.05, detail);
  if (detail === 0) return;
  porchTop(out, F, -half, half, 0, deep, L3 + 0.1, detail);
  if (detail > 1)
    for (const s of [-1, 1]) {
      const [a, b] = [s * half, s * (half * 0.38)].sort((p, q) => p - q);
      stud(out, 'stone', F, a, b, L1 + 0.15, L1 + 1.15, deep - 0.5, deep, PALE);
      stud(out, 'stone', F, a, b, L2 + 0.1, L2 + 1, deep - 0.5, deep, PALE);
    }
  stairs(out, 'stone', F, -3.7, 3.7, 0.1, L1 + 0.15, deep + 0.15, deep + 6.6, pick(detail, 1, 2, 7, 14), PALE);
  for (const s of [-1, 1]) {
    const [a, b] = [s * 3.65, s * 5.6].sort((p, q) => p - q);
    stud(out, 'stone', F, a, b, -1.5, L1 - 0.2, deep + 0.1, deep + 3.2, BASE);
    if (detail > 1) stud(out, 'stone', F, a, b, -1.5, 2.1, deep + 3.1, deep + 6.4, BASE);
  }
}

function build(out, detail) {
  const at = (o) => placed(out, { x: CX, z: CZ, ...o });
  quarter(at({}), detail);
  quarter(at({ flip: true }), detail);
  quarter(at({ turn: 180 }), detail);
  quarter(at({ turn: 180, flip: true }), detail);
  roofs(at({}), detail);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['stone', 'slate', 'iron', 'glass'] });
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
