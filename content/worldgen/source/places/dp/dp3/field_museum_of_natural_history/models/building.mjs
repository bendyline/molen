/**
 * The Field Museum of Natural History in Chicago (Graham, Anderson, Probst and White, opened 1921), at the south end of Grant Park:
 * a Georgia marble temple 214 m long. A high gabled nave with an Ionic portico at both ends crosses four wings behind giant
 * colonnades; lower blocks with caryatid windows stand beside the porticoes and a small temple front closes each corner. The model
 * includes the terrace round it with its broad steps, the planters on the south side and the low east entrance.
 *
 * Frame (footprint.json): +X east, +Z south, the nave runs along Z at x = 2.8. Y = 0 is the lawn outside the terrace. Plan from the
 * map, heights and roofs from the 2017 airborne laser survey, fronts from photographs. One recipe draws four levels.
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
/** The strip between two outlines of one arch: front at dA, back at dB (a reveal, or an archivolt). */
function reveal(out, slot, F, a, b, dA, dB, color) {
  for (let i = 0; i + 1 < a.length; i++)
    quad4(out, slot, F.P(...a[i], dA), F.P(...b[i], dB), F.P(...b[i + 1], dB), F.P(...a[i + 1], dA), color);
}
/** An outline filled in: glass, a door's darkness, a niche. */
const pane = (out, slot, F, outline, d, color) =>
  fan(out, slot, outline.slice().reverse().map(([u, y]) => F.P(u, y, d)), color);
/** Points of an ellipse on a wall, turned so `pane` and `reveal` take it. */
const ring = (u, y, r, h, n) =>
  range(n).map((i) => [u - r * Math.cos((i / n) * 2 * Math.PI), y + h * Math.sin((i / n) * 2 * Math.PI)]);
/** A round column with base and leafy capital under a square abacus. */
function column(out, [x, z], r, y, Y, detail, { sides, cap: c = r * 2.2, base = r * 0.9, color, tip = color, slot = 'trim', capTop = false } = {}) {
  const n = sides ?? pick(detail, 4, 5, 8, 14);
  if (detail < 2) return lathe(out, slot, [x, z], [[y, r, r], [Y, r, r]], n, color, { capTop });
  if (detail < 3) {
    lathe(out, slot, [x, z], [[y, r * 1.1, r * 1.1], [Y - c, r * 0.88, r * 0.88]], n, color, { capTop: false });
    return lathe(out, slot, [x, z], [[Y - c, r * 0.9, r * 0.9], [Y, r * 1.4, r * 1.4]], n, tip, { capTop });
  }
  lathe(out, slot, [x, z], [[y, r * 1.38, r * 1.38], [y + base * 0.45, r * 1.38, r * 1.38], [y + base * 0.6, r * 1.15, r * 1.15], [y + base * 0.85, r * 1.2, r * 1.2], [y + base, r, r], [y + (Y - y) * 0.4, r, r], [Y - c, r * 0.86, r * 0.86]], n, color, { capTop: false });
  lathe(out, slot, [x, z], [[Y - c, r * 0.98, r * 0.98], [Y - c * 0.92, r * 0.9, r * 0.9], [Y - c * 0.55, r * 1.15, r * 1.15], [Y - c * 0.5, r * 0.98, r * 0.98], [Y - c * 0.14, r * 1.36, r * 1.36]], n, tip, { capTop: false });
  const h = r * 1.3;
  block(out, slot, x - h, z - h, x + h, z + h, Y - c * 0.14, Y, tip, { bottom: true, top: capTop });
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
/** A carved panel: a field in a frame with a row of small figures. */
function relief(out, F, a, b, y, Y, detail, { color, dark, light = color, slot = 'trim', step = 0.75, frame = dark } = {}) {
  flat(out, slot, F, a, b, y, Y, detail < 2 ? 0.12 : 0.05, color);
  if (detail < 3) return;
  for (const [p, q, r, s] of [[a - 0.1, b + 0.1, y - 0.1, y], [a - 0.1, b + 0.1, Y, Y + 0.1], [a - 0.1, a, y, Y], [b, b + 0.1, y, Y]]) flat(out, slot, F, p, q, r, s, 0.1, frame);
  const h = Y - y,
    n = Math.max(1, Math.round((b - a) / (step * h * 0.62)));
  for (const i of range(n)) {
    const u = a + ((b - a) * (i + 0.5 + (((i * 5) % 7) / 7 - 0.5) * 0.35)) / n,
      w = h * 0.13,
      t = Y - h * (0.08 + ((i * 3) % 5) * 0.015);
    pane(out, slot, F, [[u - w * 1.35, y + h * 0.05], [u - w * 0.8, t - h * 0.3], [u - w * 0.5, t - h * 0.17], [u + w * 0.5, t - h * 0.17], [u + w * 0.8, t - h * 0.3], [u + w * 1.35, y + h * 0.05]], 0.12, i % 2 ? light : dark);
    pane(out, slot, F, ring(u, t - h * 0.09, h * 0.065, h * 0.08, 5), 0.13, light);
    if (i % 2) flat(out, slot, F, u + w * 0.7, u + w * 2, t - h * 0.33, t - h * 0.27, 0.11, light);
  }
}
/** The four walls of a block round [x, z], each with u = 0 at its middle: south (+Z), east, north, west. */
const sides = (x, z, hx, hz = hx) => [facade([x, z + hz], [1, 0]), facade([x + hx, z], [0, -1]), facade([x, z - hz], [-1, 0]), facade([x - hx, z], [0, 1])];
/** A string course: a molding with its underside up close, a strip of its color from the street. */
const course = (out, F, a, b, y, Y, d, detail, color, slot = 'trim') =>
  detail > 2 ? stud(out, slot, F, a, b, y, Y, 0, d, color, { bottom: true }) : detail > 1 ? flat(out, slot, F, a, b, y, Y, 0.14, color) : null;
/** A prism standing on a wall, symmetric about `u`: `steps` is a list of [half width, y] from its foot to its top. */
function gablet2(out, slot, F, u, steps, d0, d1, color, { edge = color, back = true } = {}) {
  const P = F.P;
  for (let i = 0; i + 1 < steps.length; i++) {
    const [w, y] = steps[i],
      [W, Y] = steps[i + 1];
    if (Y - y > 1e-4) {
      face(out, slot, W < 1e-4 ? [P(u - w, y, d1), P(u + w, y, d1), P(u, Y, d1)] : w < 1e-4 ? [P(u, y, d1), P(u + W, Y, d1), P(u - W, Y, d1)] : [P(u - w, y, d1), P(u + w, y, d1), P(u + W, Y, d1), P(u - W, Y, d1)], out3(F), color);
      if (back) face(out, slot, W < 1e-4 ? [P(u - w, y, d0), P(u + w, y, d0), P(u, Y, d0)] : w < 1e-4 ? [P(u, y, d0), P(u + W, Y, d0), P(u - W, Y, d0)] : [P(u - w, y, d0), P(u + w, y, d0), P(u + W, Y, d0), P(u - W, Y, d0)], out3(F, -1), color);
    }
    if (Math.hypot(W - w, Y - y) < 1e-4) continue;
    quad4(out, slot, P(u + w, y, d1), P(u + w, y, d0), P(u + W, Y, d0), P(u + W, Y, d1), edge);
    quad4(out, slot, P(u - w, y, d0), P(u - w, y, d1), P(u - W, Y, d1), P(u - W, Y, d0), edge);
  }
  const [w, y] = steps.at(-1);
  if (w > 1e-4) quad4(out, slot, P(u - w, y, d1), P(u + w, y, d1), P(u + w, y, d0), P(u - w, y, d0), edge);
}
/** A solid of revolution from [y, radius] pairs. */
const turned = (out, slot, at, layers, n, color, o = {}) =>
  lathe(out, slot, at, layers.map(([y, r]) => [y, r, r]), n, color, { capTop: false, ...o });
export const surfaces = {
  stone: { slot: 'wall', graph: 'concrete_plain', roughness: 0.9 },
  roof: { slot: 'roof', graph: 'metal_painted', roughness: 0.7 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.3 },
};

const WALL = rgb('cdc4b6'),
  PALE = rgb('d9d1c4'),
  SHADE = rgb('a99f90'),
  DEEP = rgb('8d8477'),
  FLOOR = rgb('bdb6aa');
const ROOF = rgb('e2e2e0'),
  FLAT = rgb('cfcfcc'),
  SKY = rgb('717d83'),
  UNIT = rgb('b9bcbc'),
  BRICK = rgb('755d54'),
  BUFF = rgb('b9a68b');
const PANE = rgb('3d464c'),
  DARK = rgb('2c3236');
const GREEN = rgb('68764a');

const X = 2.8; // the nave's axis
const TERRACE = 2.3;
const [W0, W1, WZ] = [-104.8, 110, 47.4];
const [BASE, COL, ENT, CORN, EAVE] = [6.8, 17.2, 19, 19.5, 22.6];
const RECESS = 1.8;

/** One long front: a recessed wall with two tiers of windows behind columns. `F` is centred; the opening runs from a to b. */
function colonnade(out, F, a, b, bays, detail, attic) {
  const w = (b - a) / bays;
  const d = -RECESS + 0.02;
  if (detail === 0) return flat(out, 'glass', F, a, b, BASE + 0.4, COL - 0.4, d + 0.3, DEEP);
  if (detail === 1) {
    for (const i of range(bays)) flat(out, 'glass', F, a + i * w + w * 0.2, a + i * w + w * 0.8, BASE + 0.5, COL - 0.6, d + 0.12, DARK);
    for (const i of range(bays - 1)) stud(out, 'stone', F, a + (i + 1) * w - 0.5, a + (i + 1) * w + 0.5, BASE, COL, -1.2, -0.3, PALE, { top: false });
    return;
  }
  for (const i of range(bays)) {
    const u = a + (i + 0.5) * w;
    flat(out, 'glass', F, u - 1.15, u + 1.15, BASE + 0.35, 11.2, d + 0.06, DARK);
    flat(out, 'glass', F, u - 1.35, u + 1.35, 13.4, 16.6, d + 0.06, PANE);
    flat(out, 'glass', F, u - 0.95, u + 0.95, 3.6, 5.7, 0.06, DARK);
    if (detail > 2) {
      stud(out, 'stone', F, u - 1.45, u + 1.45, 11.2, 11.6, d, d + 0.25, PALE, { bottom: true });
      for (const v of [-0.42, 0.42]) stud(out, 'stone', F, u + v - 0.13, u + v + 0.13, 13.4, 16.6, d + 0.06, d + 0.3, PALE, { top: false });
      stud(out, 'stone', F, u - 1.6, u + 1.6, 13, 13.4, d, d + 0.3, PALE, { bottom: true });
      for (const v of [-0.38, 0.38]) flat(out, 'glass', F, u + v - 0.05, u + v + 0.05, BASE + 0.35, 11.2, d + 0.12, SHADE);
      stud(out, 'stone', F, u - 1.15, u + 1.15, 3.3, 3.6, 0, 0.18, PALE, { bottom: true });
    }
  }
  for (const i of range(bays - 1)) {
    const [x, , z] = F.P(a + (i + 1) * w, 0, -0.85);
    column(out, [x, z], 0.66, BASE, COL + 0.02, detail, { sides: detail > 2 ? 10 : 6, cap: 0.95, base: 0.55, color: PALE, slot: 'stone' });
    if (detail > 2) pane(out, 'stone', F, ring(a + (i + 1) * w, 18.2, 0.5, 0.5, 8), 0.05, SHADE);
  }
  if (attic === 'windows') {
    for (const i of range(bays * 2 + 6)) {
      const u = a + (i - 2.5) * (w / 2);
      flat(out, 'glass', F, u - 0.55, u + 0.55, 20.3, 21.5, 0.06, DARK);
    }
  } else if (detail > 2) {
    const n = Math.round((b - a) / 1.42);
    for (const i of range(n)) flat(out, 'stone', F, a + ((b - a) * (i + 0.5)) / n - 0.42, a + ((b - a) * (i + 0.5)) / n + 0.42, 20.3, 21.4, 0.05, rgb('b8ae9f'));
  } else flat(out, 'stone', F, a, b, 20.3, 21.4, 0.06, rgb('c0b6a8'));
}

/** The acroterion: an upright palmette. */
function palmette(out, F, u, y, d, h, detail, lean = 0) {
  if (detail < 1) return;
  const P = (a, b) => [u + a * h + lean * b * h * 0.25, y + b * h];
  const pts = detail > 2 ? [P(-0.42, 0), P(-0.46, 0.22), P(-0.28, 0.42), P(-0.24, 0.72), P(0, 1), P(0.24, 0.72), P(0.28, 0.42), P(0.46, 0.22), P(0.42, 0)] : [P(-0.42, 0), P(-0.26, 0.6), P(0, 1), P(0.26, 0.6), P(0.42, 0)];
  const t = h * 0.16;
  for (const s of [-1, 1]) face(out, 'stone', pts.map(([a, b]) => F.P(a, b, d + s * t)), out3(F, s), PALE);
  for (const i of range(pts.length - 1)) {
    const [a, b] = [pts[i], pts[i + 1]];
    const n = [b[1] - a[1], a[0] - b[0]]; // outward for a path that runs up the left side and down the right
    face(out, 'stone', [F.P(...a, d - t), F.P(...a, d + t), F.P(...b, d + t), F.P(...b, d - t)], [-F.along[0] * n[0], -n[1], -F.along[1] * n[0]], PALE);
  }
}

/** The high nave with its two porticoes. */
function nave(out, detail) {
  const [x0, x1] = [X - 18, X + 18],
    Z = 68,
    IN = 62.6;
  const [FL, CAP, C1, TOP] = [5.2, 20.3, 23.2, 28.2];
  block(out, 'stone', x0, -IN, x1, IN, -1.6, TOP, WALL, { top: false });
  for (const s of [1, -1]) {
    const F = facade([X, s * Z], [s, 0]);
    const at = (a, b, y, Y, color, o) => {
      const z = [s * (IN - 0.2), s * Z].sort((p, q) => p - q);
      block(out, 'stone', X + a, z[0], X + b, z[1], y, Y, color, o);
    };
    at(-18, 18, -1.6, FL, WALL, { topColor: FLOOR });
    at(-18, -11.6, FL, CAP, WALL, { top: false });
    at(11.6, 18, FL, CAP, WALL, { top: false });
    at(-18, 18, CAP, TOP, WALL, { bottom: true, top: false });
    // Doors and tall dark windows behind four Ionic columns.
    const G = facade([X, s * IN], [s, 0]);
    if (detail < 1) flat(out, 'glass', G, -11.6, 11.6, FL, CAP, 0.3, DARK);
    else {
      for (const i of range(5)) flat(out, 'glass', G, (i - 2) * 5.05 - 1.5, (i - 2) * 5.05 + 1.5, i === 2 ? FL : FL + 0.9, CAP - 1.2, detail > 1 ? 0.08 : 0.14, DARK);
      if (detail > 2) for (const i of range(5)) for (const y of [10, 14.6]) flat(out, 'stone', G, (i - 2) * 5.05 - 1.5, (i - 2) * 5.05 + 1.5, y, y + 0.5, 0.16, SHADE);
      for (const i of range(4)) {
        const [x, , z] = F.P((i - 1.5) * 5.05, 0, -1.25);
        column(out, [x, z], 0.92, FL, CAP + 0.02, detail, { sides: detail > 2 ? 16 : detail > 1 ? 8 : 5, cap: 1.35, base: 0.7, color: PALE, slot: 'stone' });
        if (detail > 2) for (const k of [-1, 1]) for (const e of [1, -1]) pane(out, 'stone', facade([x, z + e * 1.28], [e, 0]), ring(k * 0.98, CAP - 0.62, 0.44, 0.44, 8), 0.02, PALE);
      }
    }
    if (detail > 1) {
      // Panels of the attic, bands of the entablature.
      for (const i of range(7)) {
        const u = (i - 3) * 4.95,
          h = i % 2 ? 1.75 : 1.5;
        reveal(out, 'stone', F, [[u - h - 0.25, 24.2], [u - h - 0.25, 27.3], [u + h + 0.25, 27.3], [u + h + 0.25, 24.2]], [[u - h, 24.5], [u - h, 27], [u + h, 27], [u + h, 24.5]], 0.08, 0.08, SHADE);
      }
      course(out, F, -18, 18, 21.2, 21.6, 0.25, detail, PALE, 'stone');
    }
    pediment(out, F, 0, 19.1, 28.6, 3.9, 0.9, 69, detail, { stone: WALL, color: PALE, roof: ROOF, roofSlot: 'roof', slot: 'stone', wallSlot: 'stone', t: 0.75, set: 0.9 });
    if (detail > 2) {
      pane(out, 'stone', F, ring(0, 30.15, 0.8, 0.8, 14), 0.08, SHADE);
      pane(out, 'stone', F, ring(0, 30.15, 0.5, 0.5, 10), 0.13, PALE);
    }
    palmette(out, F, 0, 32.3, 0.3, 2.6, detail);
    for (const k of [-1, 1]) palmette(out, F, k * 18.2, 28.7, 0.3, 2.3, detail, k);
    // The great steps between their blocks, down to the terrace.
    const H = facade([X, s * Z], [s, 0]);
    stairs(out, 'stone', H, -14.4, 14.4, detail > 1 ? TERRACE : 0, FL, 0, 12, pick(detail, 1, 3, 6, 12), PALE);
    for (const k of [-1, 1]) {
      const [a, b] = [k * 14.4, k * 18].sort((p, q) => p - q);
      stud(out, 'stone', H, a, b, -1.6, 5, -0.1, 7.4, WALL);
      stud(out, 'stone', H, a, b, -1.6, 4.1, 7.3, 12.4, WALL);
      if (detail > 1) {
        const [x, , z] = H.P((a + b) / 2, 0, 10.6);
        turned(out, 'stone', [x, z], [[4.1, 0.75], [5.1, 0.7], [5.3, 0.5], [6.3, 0.22], [6.9, 0.45], [7.3, 0.5]], detail > 2 ? 8 : 5, rgb('5f7a70'));
      }
    }
  }
  // Cornices along the sides, over the lower roofs.
  const R = rect(x0, -Z, x1, Z);
  sweep(out, 'stone', R, detail > 1 ? [[0, 27.5], [0.45, 27.75], [1, 28.2], [1.1, 28.65], [0, 28.7]] : [[0, 27.6], [1.05, 28], [1.05, 28.6]], PALE);
  sweep(out, 'stone', R, detail > 1 ? [[0, 22.5], [0.55, 22.85], [0.65, 23.3], [0, 23.45]] : [[0, 22.6], [0.6, 23.3], [0, 23.4]], PALE);
  // The long skylight and the snow ribs of the metal roof.
  const y = (dx) => 32.5 - (3.9 / 19.1) * dx;
  for (const s of [-1, 1]) {
    face(out, 'glass', [[X, y(0) + 0.14, -44], [X + s * 7, y(7) + 0.14, -44], [X + s * 7, y(7) + 0.14, 44], [X, y(0) + 0.14, 44]], UP, SKY);
    if (detail > 2) for (const i of range(24)) {
      const z = -59.8 + i * 5.2;
      face(out, 'roof', [[X + s * 12.5, y(12.5) + 0.1, z - 1], [X + s * 17, y(17) + 0.1, z - 1], [X + s * 17, y(17) + 0.1, z + 1], [X + s * 12.5, y(12.5) + 0.1, z + 1]], UP, FLAT);
    }
  }
}

/** The lower blocks beside each portico. */
function shoulders(out, detail) {
  for (const [x0, x1] of [[-26.7, -14.8], [20.4, 30.7]]) for (const s of [1, -1]) {
    const z = [s * 40, s * 61.5].sort((a, b) => a - b);
    block(out, 'stone', x0, z[0], x1, z[1], -1.6, 23.2, WALL, { top: false });
    const e = 0.7,
      [a, b] = x0 < 0 ? [x0 - e, x1] : [x0, x1 + e];
    const o = s * (61.5 + e);
    const inner = x0 < 0 ? x1 : x0,
      outer = x0 < 0 ? a : b;
    face(out, 'roof', [[outer, 23.35, o], [inner, 24.4, o - s * 5], [inner, 24.4, s * 30], [outer, 23.35, s * 40]], UP, ROOF);
    face(out, 'roof', [[outer, 23.35, o], [inner, 23.35, o], [inner, 24.4, o - s * 5]], UP, ROOF);
    const path = x0 < 0 ? [[x0, s * 47], [x0, s * 61.5], [x1, s * 61.5]] : [[x0, s * 61.5], [x1, s * 61.5], [x1, s * 47]];
    sweep(out, 'stone', (x0 < 0) === s > 0 ? path : path.slice().reverse(), detail > 1 ? [[0, 22.6], [0.3, 22.8], [0.7, 23], [0.7, 23.35]] : [[0, 22.7], [0.7, 23], [0.7, 23.35]], PALE, { closed: false });
    const F = facade([(x0 + x1) / 2, s * 61.5], [s, 0]),
      G = facade([x0 < 0 ? x0 : x1, s * 54.6], [0, x0 < 0 ? 1 : -1]);
    if (detail < 1) continue;
    if (detail < 2) {
      flat(out, 'glass', F, -1.2, 1.2, 6.4, 10, 0.12, DARK);
      flat(out, 'glass', G, -4, 4, 15.2, 17, 0.12, SHADE);
      continue;
    }
    const q = x1 - x0 > 11 ? 4 : 4;
    for (const i of range(q)) flat(out, 'glass', F, (i - (q - 1) / 2) * 2.35 - 0.5, (i - (q - 1) / 2) * 2.35 + 0.5, 21.1, 22.1, 0.06, DARK);
    relief(out, F, -2.7, 2.7, 17, 18.7, detail > 2 ? 2 : 2, { color: rgb('bfb5a6'), slot: 'stone' });
    course(out, F, -(x1 - x0) / 2, (x1 - x0) / 2, 20, 20.35, 0.3, detail, PALE, 'stone');
    // The caryatid window: ledge, two figures, entablature and small pediment.
    stud(out, 'stone', F, -2.7, 2.7, -1.6, 6, 0, 0.9, PALE);
    flat(out, 'glass', F, -1.25, 1.25, 6.4, 10.2, 0.1, DARK);
    stud(out, 'stone', F, -2.9, 2.9, 10.8, 11.6, 0, 1.1, PALE, { bottom: true });
    pediment(out, F, 0, 3.1, 11.6, 1.15, 1.25, 0, detail, { stone: WALL, color: PALE, roof: PALE, roofSlot: 'stone', slot: 'stone', wallSlot: 'stone', t: 0.3, set: 0.25 });
    for (const k of [-1, 1]) {
      const [x, , z2] = F.P(k * 2.1, 0, 0.45);
      turned(out, 'stone', [x, z2], [[6, 0.36], [6.9, 0.32], [8.4, 0.34], [9.1, 0.42], [9.7, 0.2], [10.2, 0.26], [10.5, 0.2], [10.8, 0.42]], detail > 2 ? 8 : 4, PALE);
    }
    for (const i of range(3)) for (const [y, Y] of [[14.6, 17], [6.6, 9.4]]) {
      flat(out, 'glass', G, (i - 1) * 3.4 - 0.75, (i - 1) * 3.4 + 0.75, y, Y, 0.06, DARK);
      if (detail > 2) stud(out, 'stone', G, (i - 1) * 3.4 - 0.95, (i - 1) * 3.4 + 0.95, y - 0.3, y, 0, 0.2, PALE, { bottom: true });
    }
  }
}

/** The four wings: one long body with colonnades on both sides and at both ends. */
function wings(out, detail) {
  const [a, b, z] = [W0, W1, WZ];
  // Solid core, a base and an entablature that run round it, piers at the corners.
  block(out, 'stone', a + RECESS, -z + RECESS, b - RECESS, z - RECESS, -1.6, 22.4, WALL, { top: false });
  const R = rect(a, -z, b, z);
  const inner = rect(a + RECESS - 0.1, -z + RECESS - 0.1, b - RECESS + 0.1, z - RECESS + 0.1);
  sweep(out, 'stone', R, [[0, -1.6], [0, BASE]], WALL);
  cap(out, 'stone', R, BASE, PALE, { holes: [inner] });
  sweep(out, 'stone', R, detail > 1 ? [[0, COL], [0, ENT - 0.1], [0.5, ENT + 0.1], [0.65, CORN], [0, CORN + 0.1], [0, 22], [0.5, 22.2], [0.6, 22.65]] : [[0, COL], [0, 22], [0.6, 22.65]], WALL);
  cap(out, 'stone', R, COL, SHADE, { holes: [inner], down: true });
  if (detail > 1) sweep(out, 'stone', R, [[0, BASE - 0.4], [0.22, BASE - 0.3], [0.22, BASE], [0, BASE + 0.02]], PALE);
  const bay = 4.27,
    L = 13 * bay;
  const [lw, le] = [[-85.7 + 3.7, -26.7], [30.7, 91 - 3.6]];
  for (const s of [1, -1]) {
    const F = facade([0, s * z], [s, 0]);
    for (const [p, q] of [lw, le]) {
      const [u, v] = s > 0 ? [p, q] : [-q, -p];
      // Openings start against the shoulders and stop at a pier by the corner temple.
      colonnade(out, F, u, v, 13, detail, 'rosettes');
      const c = p < 0 ? [-86, p] : [q, 91.4];
      const zz = [s * (z - RECESS - 0.1), s * z].sort((m, n) => m - n);
      block(out, 'stone', c[0], zz[0], c[1], zz[1], BASE - 0.1, COL + 0.1, WALL, { top: false });
    }
  }
  for (const [x, k] of [[a, -1], [b, 1]]) {
    const F = facade([x, 0], [0, -k]),
      half = 10 * bay;
    colonnade(out, F, -half, half, 20, detail, 'windows');
  }
  void L;

  // Corner temples.
  for (const [p, q] of [[W0, -85.7], [91, W1]]) for (const s of [1, -1]) {
    const c = (p + q) / 2,
      Z = 50.6,
      h = (q - p) / 2,
      o = 4.9;
    const F = facade([c, s * Z], [s, 0]);
    const at = (u, v, d0, d1, y, Y, opt) => {
      const zs = [s * (Z + d0), s * (Z + d1)].sort((m, n) => m - n);
      block(out, 'stone', c + u, zs[0], c + v, zs[1], y, Y, WALL, opt);
    };
    at(-h, h, -4.5, 0, -1.6, BASE, { topColor: PALE });
    at(-h, -o, -7.5, 0, BASE, COL, { top: false });
    at(o, h, -7.5, 0, BASE, COL, { top: false });
    at(-h, h, -4.5, 0, COL, 22.62, { bottom: true, top: false });
    if (detail > 1) for (const [y, Y, d] of [[ENT - 0.05, CORN, 0.6]]) sweep(out, 'stone', rect(c - h, Math.min(s * Z, s * 46), c + h, Math.max(s * Z, s * 46)), [[0, y - 0.1], [d, y + 0.15], [d, Y], [0, Y + 0.05]], PALE);
    const G = facade([c, s * (Z - 4.5)], [s, 0]);
    if (detail < 1) flat(out, 'glass', F, -o, o, BASE, COL, -0.4, DEEP);
    else {
      flat(out, 'glass', G, -1.5, 1.5, BASE + 0.3, 11.2, detail > 1 ? 0.06 : 0.12, DARK);
      flat(out, 'glass', G, -2, 2, 13.4, 16.6, detail > 1 ? 0.06 : 0.12, PANE);
      for (const k of [-1, 1]) {
        const [x, , zc] = F.P(k * 2.55, 0, -0.95);
        column(out, [x, zc], 0.68, BASE, COL + 0.02, detail, { sides: detail > 2 ? 12 : 6, cap: 0.95, base: 0.55, color: PALE, slot: 'stone' });
        if (detail > 1) flat(out, 'glass', G, k * 3.6 - 0.45, k * 3.6 + 0.45, 13.4, 16.6, 0.06, PANE);
      }
    }
    // The low gable of the entablature, and the roof's own gable above it.
    if (detail > 1) gablet2(out, 'stone', F, 0, [[h - 0.4, CORN + 0.05], [h - 0.4, CORN + 0.25], [0, CORN + 1.8]], -0.1, 0.45, PALE, { back: false });
    if (detail > 1) gablet2(out, 'stone', F, 0, [[h - 2.4, CORN + 0.3], [0, CORN + 1.5]], 0, 0.52, SHADE, { back: false });
    pediment(out, F, 0, h + 0.6, 22.6, 2.1, 0.55, 51, detail, { stone: WALL, color: PALE, roof: ROOF, roofSlot: 'roof', slot: 'stone', wallSlot: 'stone', t: 0.4, set: 0.45 });
    palmette(out, F, 0, 24.6, 0.1, 1.5, detail);
    for (const k of [-1, 1]) palmette(out, F, k * h, 22.7, 0.1, 1.4, detail, k);
  }

  // Roofs of the long sides, and what stands in the courts.
  for (const s of [1, -1]) for (const [p, q] of [[-86.5, -14.8], [20.4, 92]]) {
    face(out, 'roof', [[p, 22.65, s * 48], [q, 22.65, s * 48], [q, 24.2, s * 40], [p, 24.2, s * 40]], UP, ROOF);
    face(out, 'roof', [[p, 24.2, s * 40], [q, 24.2, s * 40], [q, 22.7, s * 32], [p, 22.7, s * 32]], UP, ROOF);
  }
  for (const [p, q] of [[-86.5, -14.8], [20.4, 92]]) face(out, 'roof', [[p, 23, -33.4], [q, 23, -33.4], [q, 23, 33.4], [p, 23, 33.4]], UP, FLAT);
  const court = [
    [-80, 18.5, -28, 31, 26.2, BRICK, 1],
    [-58, -7.5, -27, 6, 28, BUFF, 1],
    [-83, -4, -59, 3, 28.2, UNIT, 0],
    [-88, -35, -80, -20, 28.4, UNIT, 0],
    [-63, -21, -43, -14, 26.2, UNIT, 0],
    [-33, -35, -25.5, -16, 26.6, UNIT, 0],
    [29, -7.5, 94, 6, 25.8, BRICK, 1],
    [36.5, 18.5, 68, 32, 25, BRICK, 0],
    [61, 6, 92, 18, 27.4, UNIT, 0],
    [68, 20, 85, 34, 27.6, UNIT, 0],
    [52, -14, 82, -8, 24.8, UNIT, 0],
    [36, 7, 58, 18, 24.3, SKY, 0],
  ];
  for (const [x0, z0, x1, z1, Y, color, windows] of court) {
    if (detail < 1 && Y < 26) continue;
    block(out, 'roof', x0, z0, x1, z1, 22.8, Y, color, { topColor: windows ? ROOF : color === SKY ? SKY : UNIT });
    if (windows && detail > 1) for (const [z, k] of [[z1, 1], [z0, -1]]) {
      const F = facade([(x0 + x1) / 2, z], [k, 0]),
        n = Math.round((x1 - x0) / 3);
      for (const i of range(n)) flat(out, 'glass', F, ((i + 0.5) / n - 0.5) * (x1 - x0) - 0.45, ((i + 0.5) / n - 0.5) * (x1 - x0) + 0.45, 23.9, Y - 0.7, 0.06, PALE);
    }
  }
}

/** Terrace, steps, planters and the low entrance on the east. */
function terrace(out, detail) {
  const P = [[-119, 8], [-119, 66], [-36, 66], [-36, 92], [124.5, 92], [124.5, -67], [48, -67], [48, -80], [40, -92], [-38, -92], [-38, -67], [-106.5, -67], [-106.5, 8]];
  sweep(out, 'stone', P, detail > 1 ? [[0, -1.6], [0, TERRACE + 0.7], [-0.45, TERRACE + 0.7], [-0.45, TERRACE]] : [[0, -1.6], [0, TERRACE + 0.5], [-0.6, TERRACE + 0.5], [-0.6, TERRACE]], WALL);
  cap(out, 'stone', P, TERRACE, FLOOR, { holes: [rect(-103, -46, 108.5, 46)] });
  if (detail < 1) return;
  // Broad flights on the axis, south and north.
  for (const [z, s, a, b] of [[92, 1, -30, 38], [-92, -1, -36, 38]]) {
    const F = facade([0, z], [s, 0]);
    const [u, v] = s > 0 ? [a, b] : [-b, -a];
    stairs(out, 'stone', F, u, v, 0, TERRACE, -0.7, 7, pick(detail, 1, 3, 6, 10), PALE);
    flat(out, 'stone', F, u, v, TERRACE - 0.2, TERRACE + 0.02, 0.02, PALE);
    face(out, 'stone', [F.P(u, TERRACE + 0.72, -0.6), F.P(v, TERRACE + 0.72, -0.6), F.P(v, TERRACE + 0.72, 0.05), F.P(u, TERRACE + 0.72, 0.05)], UP, PALE);
  }
  // Lawns.
  for (const [x0, z0, x1, z1] of [[-33, 64, -17, 82], [22, 64, 38, 82], [-33, -84, -17, -64], [22, -84, 38, -64], [-103, 53, -66, 63], [-100, -63, -42, -52]]) face(out, 'stone', [[x0, TERRACE + 0.12, z0], [x1, TERRACE + 0.12, z0], [x1, TERRACE + 0.12, z1], [x0, TERRACE + 0.12, z1]], UP, GREEN);
  // Walled planters along the south-east wing, two with skylights.
  for (const [x0, x1, sky] of [[33, 49.5, 0.72], [51.5, 74.5, 0.8], [77, 91, 0.5]]) {
    block(out, 'stone', x0, 48.5, x1, 57.6, 0, TERRACE + 1, PALE, { topColor: GREEN });
    if (detail > 1) {
      const m = x0 + (x1 - x0) * sky;
      block(out, 'glass', m - 3, 50.5, m + 3, 56, TERRACE + 0.9, TERRACE + 1.4, SKY);
      sweep(out, 'stone', rect(x0, 48.5, x1, 57.6), [[0.1, TERRACE + 1], [0.1, TERRACE + 1.35], [-0.4, TERRACE + 1.35], [-0.4, TERRACE + 0.9]], PALE);
    }
  }
  // East: the raised bed and the entrance pavilion.
  block(out, 'stone', 111.4, -50, 122.6, -13, 0, 5.2, WALL, { topColor: GREEN });
  block(out, 'stone', 109.5, -12.3, 134.2, 11.5, -1.6, 5.3, PALE);
  const F = facade([134.2, -0.4], [0, -1]);
  for (const u of [-6.6, 0, 6.6]) flat(out, 'glass', F, u - 1.9, u + 1.9, 0, 3.4, detail > 1 ? 0.06 : 0.12, DARK);
  if (detail > 1) {
    course(out, F, -11.9, 11.9, 4.9, 5.3, 0.3, detail, PALE, 'stone');
    block(out, 'glass', 116, -6, 128, 5, 5.2, 6.9, SKY, { topColor: SKY });
  }
}

function build(out, detail) {
  terrace(out, detail);
  wings(out, detail);
  shoulders(out, detail);
  nave(out, detail);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['glass'] });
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
