/**
 * Frauenkirche, Dresden (George Bähr, 1726-1743; destroyed 1945, rebuilt 1994-2005): the square church with cut
 * corners and giant pilasters, four belfries set diagonally, the stone skirt sweeping up from the square into the
 * bell-shaped stone dome, the open lantern with its dark hood and golden cross, and the round choir on the east.
 * The choir and the north-west corner are the ruin that stood until 1994, nearly black; blocks from the rubble
 * stand scattered as dark stones over the pale new walls.
 *
 * Frame (footprint.json): the dome's axis is the origin, +X is the choir (east), +Z the south front. Plan from the
 * map and Saxony's orthophoto; heights from a long-lens photograph from the town hall tower, tied to the 91.23 m of
 * the cross and the 67.06 m of the platform. One recipe draws four levels: 0 skyline, 1 district, 2 street,
 * 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  extrude,
  facade,
  fan,
  fbox,
  outwardRing,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_sandstone', roughness: 0.94 },
  trim: { slot: 'trim', graph: 'stone_sandstone_raw', roughness: 0.94 },
  lead: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.75 },
  hood: { slot: 'roof', localRef: 'palette:#ffffff', roughness: 0.7 },
  gold: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.32, metallic: 0.6 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.35 },
};

const STONE = rgb('c7b288'),
  PALE = rgb('d3c098'),
  SHADE = rgb('ab9870'),
  DOME = rgb('b9a67c'),
  OLD = rgb('574f43'),
  OLD_TRIM = rgb('6a604f'),
  BLACK = rgb('3b362f');
const LEAD = rgb('7f8992'),
  LEAD_DARK = rgb('4f555b'),
  HOOD = rgb('4c4641'),
  GOLD = rgb('dcab38');
const GLASS = rgb('4e5a62'),
  BAR = rgb('b9b7ab'),
  DOOR = rgb('7c4a28'),
  LOUVRE = rgb('4a3a2b');

const TAU = Math.PI * 2;
const SIDES = [-1, 1];
const pick = (detail, ...values) => values[detail];

// Storeys, metres above the square.
const PLINTH = 8.7,
  SILL = 10.3,
  SPRING = 20.3, // the arched heads of the tall windows
  CAPITAL = 23.4,
  CORNICE = 27.5,
  ATTIC = 29.9;

const at2 = (F, u, d) => {
  const p = F.P(u, 0, d);
  return [p[0], p[2]];
};
const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);

/** A profile [[r, y], …] turned round a vertical axis: up the outside, outward below, inward on top. */
function turn(out, slot, [x, z], profile, n, color, { from = 0, to = from + TAU } = {}) {
  const at = (a, r, y) => [x + r * Math.cos(a), y, z + r * Math.sin(a)];
  const point = (i) => from + ((to - from) * i) / n;
  for (let j = 0; j + 1 < profile.length; j++) {
    const [r, y] = profile[j],
      [R, Y] = profile[j + 1];
    for (let i = 0; i < n; i++) {
      const a = point(i),
        b = point(i + 1);
      if (r < 1e-6) tri(out, slot, at(a, r, y), at(a, R, Y), at(b, R, Y), color);
      else if (R < 1e-6) tri(out, slot, at(a, r, y), at(a, R, Y), at(b, r, y), color);
      else quad4(out, slot, at(a, r, y), at(a, R, Y), at(b, R, Y), at(b, r, y), color);
    }
  }
}

/** A ring moved outward by d (inward when negative), mitred at its corners. */
function grow(ring, d) {
  const r = outwardRing(ring);
  return r.map((p, i) => {
    const a = r[(i + r.length - 1) % r.length],
      b = r[(i + 1) % r.length];
    const unit = (u, v) => {
      const l = Math.hypot(v[0] - u[0], v[1] - u[1]);
      return [(v[0] - u[0]) / l, (v[1] - u[1]) / l];
    };
    const e = unit(a, p),
      f = unit(p, b);
    const n = [-e[1], e[0]],
      m = [-f[1], f[0]];
    const k = 1 + n[0] * m[0] + n[1] * m[1];
    return [p[0] + ((n[0] + m[0]) * d) / k, p[1] + ((n[1] + m[1]) * d) / k];
  });
}

/**
 * A moulding round a ring, coloured edge by edge: face, top and soffit. `gap` gives an edge the half-width of
 * the stretch it leaves free about its middle, where a gable breaks the cornice.
 */
function band(out, slot, ring, y, Y, d, color, { topSlot = slot, topColor, gap = () => 0, bottom = true } = {}) {
  const inner = outwardRing(ring),
    outer = grow(ring, d);
  const run = (a, b, A, B, c) => {
    quad4(out, slot, [A[0], y, A[1]], [B[0], y, B[1]], [B[0], Y, B[1]], [A[0], Y, A[1]], c);
    quad4(out, topSlot, [A[0], Y, A[1]], [B[0], Y, B[1]], [b[0], Y, b[1]], [a[0], Y, a[1]], topColor ?? c);
    if (bottom) quad4(out, slot, [a[0], y, a[1]], [b[0], y, b[1]], [B[0], y, B[1]], [A[0], y, A[1]], c);
  };
  inner.forEach((a, i) => {
    const k = (i + 1) % inner.length,
      b = inner[k],
      A = outer[i],
      B = outer[k],
      c = color(a, b),
      g = gap(a, b);
    if (!g) return run(a, b, A, B, c);
    const F = wallFace(a, b),
      u = F.length / 2 - g,
      v = F.length / 2 + g;
    run(a, at2(F, u, 0), A, at2(F, u, d), c);
    run(at2(F, v, 0), b, at2(F, v, d), B, c);
    quad4(out, slot, F.P(u, y, d), F.P(u, y, 0), F.P(u, Y, 0), F.P(u, Y, d), c);
    quad4(out, slot, F.P(v, y, 0), F.P(v, y, d), F.P(v, Y, d), F.P(v, Y, 0), c);
  });
}

/** A flat shape standing out of a wall: `points` counterclockwise seen from the front. */
function prism(out, slot, F, points, d0, d1, color) {
  fan(out, slot, points.map(([u, y]) => F.P(u, y, d1)), color);
  points.forEach((a, i) => {
    const b = points[(i + 1) % points.length];
    quad4(out, slot, F.P(...a, d0), F.P(...b, d0), F.P(...b, d1), F.P(...a, d1), color);
  });
}

/** A flat pier on a wall with foot and capital. */
function pilaster(out, F, u, w, detail, color, cap, d = 0.38) {
  const h = w / 2;
  if (detail < 2) return flat(out, 'trim', F, u - h, u + h, PLINTH + 1, CAPITAL, 0.18, color);
  const top = CAPITAL - 1.9;
  fbox(out, 'trim', F, u - h - 0.18, u + h + 0.18, PLINTH, SILL, 0, d + 0.2, color);
  fbox(out, 'trim', F, u - h, u + h, SILL, top, 0, d, color);
  if (detail === 2) return fbox(out, 'trim', F, u - h - 0.16, u + h + 0.16, top, CAPITAL, 0, d + 0.2, cap, { bottom: true });
  fbox(out, 'trim', F, u - h - 0.1, u + h + 0.1, SILL, SILL + 0.45, 0, d + 0.1, color);
  fbox(out, 'trim', F, u - h - 0.06, u + h + 0.06, top, CAPITAL - 0.75, 0, d + 0.09, cap, { bottom: true });
  fbox(out, 'trim', F, u - h - 0.24, u + h + 0.24, CAPITAL - 0.75, CAPITAL, 0, d + 0.3, cap, { bottom: true });
  for (const k of SIDES) prism(out, 'trim', F, ngon(u + k * (h + 0.02), CAPITAL - 0.62, 0.3, 6), d + 0.2, d + 0.42, cap);
}
const ngon = (u, y, r, n, R = r) => Array.from({ length: n }, (_, i) => [u + r * Math.cos(((i + 0.5) / n) * TAU), y + R * Math.sin(((i + 0.5) / n) * TAU)]);

/** An opening's outline from its left foot over the head to its right foot, round-headed or square. */
const outline = (u, half, low, top, steps) =>
  steps
    ? [[u - half, low], ...roundArch(half, steps).map(([a, y]) => [u + a, top + y]), [u + half, low]]
    : [[u - half, low], [u - half, top], [u + half, top], [u + half, low]];

/** A wall panel u0..u1, y0..y1 with one opening in it. */
function pierced(out, slot, F, [u0, u1], [y0, y1], hole, d, color) {
  const q = (...p) => quad4(out, slot, ...p.map(([u, y]) => F.P(u, y, d)), color);
  const inner = hole.slice(1, -1),
    [left, low] = hole[0],
    right = hole.at(-1)[0];
  q([u0, y0], [left, y0], [left, y1], [u0, y1]);
  q([right, y0], [u1, y0], [u1, y1], [right, y1]);
  if (low > y0 + 0.01) q([left, y0], [right, y0], [right, low], [left, low]);
  for (let i = 0; i + 1 < inner.length; i++) {
    const [a, y] = inner[i],
      [b, Y] = inner[i + 1];
    q([a, y], [b, Y], [b, y1], [a, y1]);
  }
}

/** A glazed opening `deep` behind the wall: its reveal all round, the glass and its bars. */
function glazed(out, F, hole, deep, detail, bars = [0, 0]) {
  const n = hole.length;
  for (let i = 0; i < n; i++) {
    const a = hole[i],
      b = hole[(i + 1) % n];
    quad4(out, 'trim', F.P(...a, 0), F.P(...a, -deep), F.P(...b, -deep), F.P(...b, 0), SHADE);
  }
  fan(out, 'glass', hole.slice().reverse().map(([u, y]) => F.P(u, y, -deep)), GLASS);
  if (detail < 3) return;
  const [l, low] = hole[0],
    r = hole.at(-1)[0],
    top = Math.max(...hole.map((p) => p[1])),
    square = n === 4;
  const d = 0.07 - deep;
  for (let i = 1; i <= bars[0]; i++) {
    const u = l + ((r - l) * i) / (bars[0] + 1);
    flat(out, 'glass', F, u - 0.055, u + 0.055, low, square ? top : top - Math.abs(u - (l + r) / 2) * 0.55 - 0.05, d, BAR);
  }
  for (let i = 1; i <= bars[1]; i++) {
    const y = low + ((square ? top : top - (r - l) / 2) - low) * (i / (bars[1] + (square ? 1 : 0)));
    flat(out, 'glass', F, l, r, y - 0.045, y + 0.045, d + 0.02, BAR);
  }
}

/** A raised moulding following an opening's outline, `w` wide and `d` proud of the wall. */
function surround(out, F, inner, outer, d, color, detail) {
  for (let i = 0; i + 1 < inner.length; i++) {
    const a = inner[i],
      b = inner[i + 1],
      A = outer[i],
      B = outer[i + 1];
    quad4(out, 'trim', F.P(...A, d), F.P(...a, d), F.P(...b, d), F.P(...B, d), color);
    if (detail < 3) continue;
    quad4(out, 'trim', F.P(...A, 0), F.P(...A, d), F.P(...B, d), F.P(...B, 0), color);
    quad4(out, 'trim', F.P(...a, d), F.P(...a, 0), F.P(...b, 0), F.P(...b, d), color);
  }
}

/** An oval or round window in its ring, lying on a wall. */
function oculus(out, F, u, y, r, R, detail, color, ring = 0.34, d = 0.3) {
  const n = detail === 3 ? 14 : 8;
  const at = (i, k, e) => F.P(u + (r + k) * Math.cos((i / n) * TAU), y + (R + k) * Math.sin((i / n) * TAU), e);
  fan(out, 'glass', Array.from({ length: n }, (_, i) => at(i, 0, 0.09)), GLASS);
  if (detail < 2) return;
  for (let i = 0; i < n; i++) {
    quad4(out, 'trim', at(i, 0, d), at(i, ring, d), at(i + 1, ring, d), at(i + 1, 0, d), color);
    if (detail < 3) continue;
    quad4(out, 'trim', at(i, ring, d), at(i, ring, 0), at(i + 1, ring, 0), at(i + 1, ring, d), color);
    quad4(out, 'trim', at(i, 0, 0), at(i, 0, d), at(i + 1, 0, d), at(i + 1, 0, 0), color);
  }
  if (detail < 3) return;
  for (const k of [-0.33, 0.33]) {
    flat(out, 'glass', F, u + r * k - 0.05, u + r * k + 0.05, y - R * 0.92, y + R * 0.92, 0.15, BAR);
    flat(out, 'glass', F, u - r * 0.92, u + r * 0.92, y + R * k - 0.05, y + R * k + 0.05, 0.17, BAR);
  }
}

function vase(out, [x, z], y, r, h, detail, color = OLD) {
  if (detail < 2) return turn(out, 'trim', [x, z], [[r * 0.8, y], [r * 0.8, y + h * 0.6], [0, y + h]], 4, color);
  const p = [[r * 0.8, y], [r * 0.4, y + h * 0.18], [r, y + h * 0.42], [r * 0.45, y + h * 0.6], [r * 0.7, y + h * 0.75], [0, y + h]];
  turn(out, 'trim', [x, z], detail === 3 ? p : [p[0], p[2], p[5]], detail === 3 ? 7 : 4, color);
}

/** Blocks from the rubble set in the new wall: dark stones on a grid of courses, never two in one place. */
let seed = 1;
const random = () => {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
};
function stones(out, F, [u0, u1], [y0, y1], d, count, detail, color = OLD, slot = 'trim') {
  if (detail < 2 || u1 - u0 < 0.5) return;
  const used = new Set(),
    n = detail === 3 ? count : Math.ceil(count / 4),
    course = 0.52;
  const columns = Math.max(1, Math.floor((u1 - u0) / 0.75)),
    rows = Math.floor((y1 - y0) / course);
  for (let k = 0; k < n; k++) {
    // The dark blocks gather at the edges of a wall, where the quoins were saved.
    const t = random(),
      c = Math.min(columns - 1, Math.floor((t < 0.5 ? 2 * t * t : 1 - 2 * (1 - t) * (1 - t)) * columns)),
      row = Math.floor(random() * rows),
      key = `${c}/${row}`;
    if (used.has(key)) continue;
    used.add(key);
    const w = (u1 - u0) / columns,
      a = u0 + c * w,
      y = y0 + row * course;
    flat(out, slot, F, a + 0.03, a + w * (0.7 + 0.27 * random()), y + 0.03, y + course - 0.03, d + (detail === 3 ? 0.05 : 0.12), k % 4 === 3 ? OLD_TRIM : color);
  }
}

// ------------------------------------------------------------------------------------------ the plan

const CHOIR = { x: 20.4, r: 8.1 };
const arcPoint = (deg, r = CHOIR.r) => [CHOIR.x + r * Math.cos((deg / 360) * TAU), r * Math.sin((deg / 360) * TAU)];
/** From the middle of the south front round the choir's corner to the choir's own middle (z >= 0). */
const EAST_HALF = [[6.5, 21.15], [6.5, 19.9], [11.1, 19.9], [12.4, 20.7], [14.2, 21.65], [15, 21.5], [21.5, 15], [21.65, 14.2], [20.7, 12.4], [19.6, 11.1], [19.6, 8.1]];
const WEST_HALF = [[-6.5, 21.15], [-6.5, 19.9], [-11.1, 19.9], [-12.4, 20.7], [-14.2, 21.65], [-15, 21.5], [-21.5, 15], [-21.65, 14.2], [-20.7, 12.4], [-19.9, 11.1], [-19.9, 6.6], [-21.15, 6.6]];
function plan() {
  const arc = [54, 42, 30, 18].map((a) => arcPoint(a));
  const half = [...WEST_HALF.slice().reverse(), ...EAST_HALF, ...arc];
  return [...half, ...half.slice().reverse().map(([x, z]) => [x, -z])];
}

/** What stands on one stretch of the outer wall, told from where it lies. */
function kind(a, b) {
  const x = (a[0] + b[0]) / 2,
    z = (a[1] + b[1]) / 2,
    l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const choir = x > 20.1 && Math.abs(z) < 8.2,
    corner = Math.abs(x) > 11.2 && Math.abs(z) > 11.2;
  const old = choir || (corner && x < 0 && z < 0);
  if (choir) return { type: l > 4 ? 'choir' : l > 1.4 ? 'pier' : 'plain', old, choir };
  if (corner) return { type: l > 8 ? 'corner' : l > 1.5 ? 'strip' : 'plain', old, door: l > 8 };
  if (l > 12) return { type: 'front', old, door: true };
  if (l > 4) return { type: 'bay', old };
  if (l > 2.5) return { type: 'narrow', old };
  return { type: 'plain', old };
}
/** The horizontal cornice stops at the round windows, under the gables. */
const broken = (a, b) => ({ front: 2.1, corner: 3.3 })[kind(a, b).type] ?? 0;
const tone = (pale, old) => (a, b) => (kind(a, b).old ? old : pale);

// ------------------------------------------------------------------------------------------ the body

function walls(out, detail) {
  const ring = outwardRing(plan());
  const open = detail > 1;
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length],
      k = kind(a, b),
      F0 = wallFace(a, b),
      half = F0.length / 2;
    // Every stretch is measured from its own middle.
    const F = { P: (u, y, d) => F0.P(u + half, y, d) };
    const color = k.old ? OLD : STONE,
      trim = k.old ? OLD_TRIM : PALE;
    const window = ['front', 'corner', 'bay', 'choir'].includes(k.type) ? 1.25 : k.type === 'narrow' ? 0.8 : 0;
    if (!window) {
      flat(out, 'stone', F, -half, half, PLINTH - 0.6, CORNICE - 1, 0, color);
      if (detail && k.type === 'strip') {
        pilaster(out, F, 0, 1.25, detail, color === OLD ? OLD : STONE, trim);
        stones(out, F, [-0.62, 0.62], [SILL + 0.6, CAPITAL - 2], 0.38, k.old ? 8 : 11, detail, k.old ? STONE : OLD);
      }
      if (detail && k.type === 'pier') {
        pilaster(out, F, 0, 1.15, detail, OLD, trim);
        stones(out, F, [-0.57, 0.57], [SILL + 0.6, CAPITAL - 2], 0.38, 9, detail, SHADE);
      }
      return;
    }
    const steps = pick(detail, 1, 2, 4, 8),
      low = outline(0, window, SILL, 14.9, 0),
      high = outline(0, window, 15.9, SPRING, steps),
      attic = outline(0, window, 24.4, 25.6, 0);
    const round = k.type === 'front' || k.type === 'corner';
    if (!open) {
      flat(out, 'stone', F, -half, half, PLINTH - 0.6, CORNICE - 1, 0, color);
      fan(out, 'glass', [F.P(-window, SILL, 0.15), F.P(window, SILL, 0.15), ...high.slice(1, -1).reverse().map((p) => F.P(...p, 0.15))], GLASS);
      if (detail) for (const s of SIDES) if (k.type === 'front' || k.type === 'corner') pilaster(out, F, s * (half - 1.2), 1.5, detail, k.old ? OLD : PALE, trim);
      if (detail && k.type === 'front') for (const s of SIDES) pilaster(out, F, s * 3.4, 1.5, detail, PALE, trim);
      if (detail && round) oculus(out, F, 0, 25.6, 1.2, 1.5, detail, PALE);
      if (detail && k.door) flat(out, 'glass', F, -1.2, 1.2, 0.4, 6.5, 0.7, DOOR);
      return;
    }
    // The storeys, each pierced by its window.
    pierced(out, 'stone', F, [-half, half], [PLINTH - 0.2, 15.4], low, 0, color);
    pierced(out, 'stone', F, [-half, half], [15.4, CAPITAL], high, 0, color);
    glazed(out, F, low, 0.55, detail, [3, 6]);
    glazed(out, F, high, 0.55, detail, [3, 6]);
    if (round) flat(out, 'stone', F, -half, half, CAPITAL, CORNICE - 0.3, 0, color);
    else {
      pierced(out, 'stone', F, [-half, half], [CAPITAL, CORNICE - 0.3], attic, 0, color);
      glazed(out, F, attic, 0.4, detail, [2, 1]);
    }
    // The blind arch round the window springs from pilaster to pilaster.
    const wide = Math.min(half - 0.15, 2.35);
    if (k.type !== 'narrow')
      surround(out, F, outline(0, wide - 0.32, SILL, SPRING, steps), outline(0, wide, SILL, SPRING, steps), 0.2, trim, detail);
    if (detail === 3) {
      surround(out, F, low, outline(0, window + 0.2, SILL, 15.1, 0), 0.12, trim, 2);
      surround(out, F, high, outline(0, window + 0.2, 15.9, SPRING, steps), 0.12, trim, 2);
      fbox(out, 'trim', F, -window - 0.35, window + 0.35, SILL - 0.35, SILL, 0, 0.3, trim, { bottom: true });
      if (k.type !== 'narrow') prism(out, 'trim', F, [[-0.3, SPRING + wide - 0.5], [0.3, SPRING + wide - 0.5], [0.42, CAPITAL], [-0.42, CAPITAL]], 0, 0.36, trim);
    }
    if (k.type === 'front' || k.type === 'corner') {
      const piers = k.type === 'front' ? [3.4, 5.3] : [half - 0.85];
      for (const s of SIDES)
        for (const u of piers) {
          pilaster(out, F, s * u, 1.35, detail, k.old ? OLD : STONE, trim);
          stones(out, F, [s * u - 0.67, s * u + 0.67], [SILL + 0.6, CAPITAL - 2], 0.38, k.old ? 6 : k.type === 'corner' ? 12 : 7, detail, k.old ? STONE : OLD);
        }
    }
    const edge = k.type === 'front' ? [1.5, 1.95] : [wide + 0.05, half - (k.type === 'corner' ? 1.6 : 0.05)];
    for (const s of SIDES) stones(out, F, s > 0 ? edge : [-edge[1], -edge[0]], [SILL + 0.4, SPRING], 0, k.old ? 9 : 12, detail, k.old ? SHADE : OLD);
    if (round) {
      oculus(out, F, 0, k.type === 'front' ? 25.7 : 26, k.type === 'front' ? 1.25 : 1.35, k.type === 'front' ? 1.65 : 1.35, detail, trim);
      for (const s of SIDES) stones(out, F, s > 0 ? [2.1, half - 0.6] : [0.6 - half, -2.1], [CAPITAL + 0.3, CORNICE - 1.6], 0.1, k.old ? 3 : 7, detail, k.old ? STONE : OLD);
    }
    });
}

/** The rusticated ground storey a step in front of the walls, with its doors and low windows. */
function plinth(out, detail) {
  const ring = outwardRing(grow(plan(), 0.45));
  const upper = outwardRing(plan());
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length],
      k = kind(upper[i], upper[(i + 1) % upper.length]),
      F0 = wallFace(a, b),
      half = F0.length / 2;
    const F = { P: (u, y, d) => F0.P(u + half, y, d) };
    const north = a[1] < -19 && b[1] < -19;
    // Hardly any old block went into the ground storey of the south front and its two corners.
    const renewed = a[1] > 11 && b[1] > 11;
    // The west door kept its old frame and many blocks around it.
    const west = a[0] < -19 && b[0] < -19 && k.type === 'front';
    const color = k.old || north ? OLD : STONE,
      trim = k.old ? OLD_TRIM : PALE;
    const free = half > 1.9;
    if (!free || k.type === 'plain') {
      flat(out, 'stone', F, -half, half, -1.4, PLINTH, 0, color);
      if (half > 0.8) stones(out, F, [0.15 - half, half - 0.15], [0.4, PLINTH - 0.9], 0, k.old ? 7 : renewed ? 1 : 5, detail, color === OLD ? SHADE : OLD);
      return;
    }
    const hole = k.door ? outline(0, 1.15, 0.45, 6.6, 0) : k.type === 'narrow' ? outline(0, 0.7, 3.4, 6.3, 0) : outline(0, 1.3, 3.4, 6.3, 0);
    pierced(out, 'stone', F, [-half, half], [-1.4, PLINTH], hole, 0, color);
    if (k.door) {
      for (let j = 0; j < 4; j++) {
        const p = hole[j],
          q = hole[(j + 1) % 4];
        quad4(out, 'trim', F.P(...p, 0), F.P(...p, -0.7), F.P(...q, -0.7), F.P(...q, 0), SHADE);
      }
      flat(out, 'glass', F, -1.15, 1.15, 0.45, 4.8, -0.7, DOOR);
      flat(out, 'glass', F, -1.15, 1.15, 4.8, 6.6, -0.7, GLASS);
      if (detail === 3) {
        flat(out, 'glass', F, -0.05, 0.05, 0.45, 4.8, -0.62, LOUVRE);
        fbox(out, 'trim', F, -1.15, 1.15, 4.7, 4.95, -0.7, -0.5, trim, { bottom: true });
        for (const s of SIDES) for (const y of [0.9, 2.9]) flat(out, 'glass', F, s * 0.6 - 0.38, s * 0.6 + 0.38, y, y + 1.6, -0.63, LOUVRE);
        for (const u of [-0.55, 0, 0.55]) flat(out, 'glass', F, u - 0.04, u + 0.04, 4.95, 6.6, -0.62, BAR);
      }
      surround(out, F, hole, outline(0, 1.6, 0.45, 7.05, 0), 0.16, west ? OLD : trim, detail);
      // Two steps before the door, and a hood over it on the four fronts.
      fbox(out, 'trim', F, -2.3, 2.3, -1.2, 0.22, 0, 1.5, SHADE);
      fbox(out, 'trim', F, -1.9, 1.9, 0.22, 0.45, 0, 0.9, SHADE);
      if (k.type === 'front') {
        const arc = [0.8, 0.4, 0, -0.4, -0.8].map((t) => [2.3 * t, PLINTH - 0.25 + 1.15 * (1 - t * t)]);
        prism(out, 'trim', F, [[-2.3, PLINTH - 0.25], [2.3, PLINTH - 0.25], ...arc], -0.4, 0.75, west ? OLD_TRIM : PALE);
      }
    } else {
      glazed(out, F, hole, 0.5, detail, [3, 3]);
      surround(out, F, hole, outline(0, (k.type === 'narrow' ? 0.7 : 1.3) + 0.35, 3.4, 6.7, 0), 0.14, trim, detail);
    }
    for (const s of SIDES)
      stones(out, F, s > 0 ? [2.45, half - 0.1] : [0.1 - half, -2.45], [0.4, PLINTH - 0.9], 0, north || west ? 14 : k.old ? 5 : renewed ? 1 : 9, detail, color === OLD ? STONE : OLD);
  });
}

/** From afar: one block with cut corners and a round choir, tall windows drawn on it. */
function block(out) {
  const arc = [90, 45, 0, -45, -90].map((a) => arcPoint(a));
  const ring = [[-21.3, -15], [-21.3, 15], [-15, 21.3], [15, 21.3], [21.3, 15], [19.6, 8.1], ...arc, [19.6, -8.1], [21.3, -15], [15, -21.3], [-15, -21.3]];
  extrude(out, 'stone', ring, -1.4, CORNICE - 1, STONE, { top: false });
  extrude(out, 'trim', grow(ring, 1), CORNICE - 1, CORNICE, PALE, { bottom: true, topSlot: 'lead', topColor: LEAD_DARK });
  for (let i = 0; i < arc.length - 1; i++) {
    const F = wallFace(arc[i], arc[i + 1]);
    flat(out, 'stone', F, 0, F.length, -1.4, CORNICE - 1, 0.1, OLD);
    if (i % 3) flat(out, 'glass', F, F.length / 2 - 1.2, F.length / 2 + 1.2, SILL, 21, 0.25, GLASS);
  }
  const north = wallFace([-21.3, -15], [-15, -21.3]);
  flat(out, 'stone', north, 0, north.length, -1.4, CORNICE - 1, 0.1, OLD);
  for (const [F, at] of [
    [facade([0, 21.3], [1, 0]), [-8.8, 0, 8.8]],
    [facade([0, -21.3], [-1, 0]), [-8.8, 0, 8.8]],
    [facade([-21.3, 0], [0, 1]), [-8.8, 0, 8.8]],
    ...[[1, 1], [1, -1], [-1, 1]].map(([x, z]) => [facade([x * 18.15, z * 18.15], [z * Math.SQRT1_2, -x * Math.SQRT1_2]), [0]]),
  ])
    for (const u of at) flat(out, 'glass', F, u - 1.25, u + 1.25, SILL, 21, 0.15, GLASS);
}

function body(out, detail) {
  if (!detail) block(out);
  const ring = plan();
  if (detail > 1) plinth(out, detail);
  else if (detail) {
    const r = outwardRing(grow(ring, 0.45)),
      u = outwardRing(ring);
    r.forEach((a, i) => {
      const F = wallFace(a, r[(i + 1) % r.length]);
      flat(out, 'stone', F, 0, F.length, -1.4, PLINTH, 0, kind(u[i], u[(i + 1) % u.length]).old ? OLD : STONE);
    });
  }
  if (detail) walls(out, detail);
  if (detail) {
    // The plinth's weathering, the architrave and the main cornice.
    const lead = { topSlot: 'lead', topColor: LEAD_DARK },
      cornice = { ...lead, gap: broken };
    const [pale, plain] = [tone(PALE, OLD_TRIM), tone(STONE, OLD_TRIM)];
    if (detail > 1) {
      band(out, 'trim', ring, PLINTH - 0.55, PLINTH - 0.1, 0.8, pale, lead);
      band(out, 'trim', ring, CAPITAL, CAPITAL + 0.55, 0.42, pale, lead);
      band(out, 'trim', ring, CORNICE - 1.05, CORNICE - 0.5, 0.75, pale, { gap: broken });
    } else band(out, 'lead', ring, PLINTH - 0.5, PLINTH, 0.75, pale, { ...lead, bottom: false });
    if (detail > 2) {
      band(out, 'trim', ring, PLINTH - 0.1, PLINTH + 0.4, 0.3, plain);
      band(out, 'trim', ring, SILL - 0.8, SILL - 0.45, 0.22, pale);
      band(out, 'trim', ring, CORNICE - 1.5, CORNICE - 1.05, 0.4, plain, { gap: broken });
    }
    band(out, 'trim', ring, detail > 1 ? CORNICE - 0.5 : CORNICE - 1.05, CORNICE, 1.15, pale, cornice);
    extrude(out, 'trim', ring, CORNICE - 0.35, CORNICE, PALE, { topSlot: 'lead', topColor: LEAD_DARK });
  }
  if (detail === 3) {
    // Dentils under the cornice.
    const r = outwardRing(ring);
    r.forEach((a, i) => {
      const b = r[(i + 1) % r.length],
        F = wallFace(a, b),
        n = Math.floor(F.length / 1.05);
      for (let k = 0; k < n; k++) {
        const u = (F.length * (k + 0.5)) / n;
        if (Math.abs(u - F.length / 2) < broken(a, b) + 0.2) continue;
        fbox(out, 'trim', F, u - 0.17, u + 0.17, CORNICE - 0.85, CORNICE - 0.5, 0.75, 1.02, kind(a, b).old ? OLD_TRIM : PALE, { bottom: true });
      }
    });
  }
  // The blind balustrade over the cornice; the same block carries the skirt and the belfries.
  const top = [...EAST_HALF.slice(2, -1), [19.6, 9]].map(([x, z]) => [x, z]),
    west = WEST_HALF.slice(2, -2).concat([[-19.9, 9]]);
  const half = [...west.reverse(), ...top];
  const attic = detail ? [...half, ...half.slice().reverse().map(([x, z]) => [x, -z])] : [[-19.9, 11], [-15, 19.9], [15, 19.9], [19.6, 11], [19.6, -11], [15, -19.9], [-15, -19.9], [-19.9, -11]];
  const inner = grow(attic, -0.75);
  extrude(out, 'stone', inner, CORNICE, ATTIC, STONE, { topSlot: 'lead', topColor: LEAD });
  if (detail < 2) return;
  extrude(out, 'trim', grow(inner, 0.22), ATTIC - 0.4, ATTIC + 0.05, PALE, { bottom: true, topSlot: 'lead', topColor: LEAD });
  extrude(out, 'trim', grow(inner, 0.2), CORNICE, CORNICE + 0.5, PALE);
  outwardRing(inner).forEach((a, i, all) => {
    const b = all[(i + 1) % all.length],
      F = wallFace(a, b);
    if (F.length < 10) return;
    const n = detail === 3 ? 26 : 13;
    for (let k = 0; k < n; k++) {
      const u = (F.length * (k + 0.5)) / n;
      if (Math.abs(u - F.length / 2) < 3) continue;
      if (detail === 3) fbox(out, 'trim', F, u - 0.17, u + 0.17, CORNICE + 0.5, ATTIC - 0.4, 0, 0.16, PALE);
      else flat(out, 'trim', F, u - 0.2, u + 0.2, CORNICE + 0.5, ATTIC - 0.4, 0.14, SHADE);
    }
  });
}

/** The gables: straight over the three middle fronts, curved over the four corners. */
function gables(out, detail) {
  for (const [F, w] of [
    [facade([0, 21.15], [1, 0]), 7],
    [facade([0, -21.15], [-1, 0]), 7],
    [facade([-21.15, 0], [0, 1]), 7],
  ]) {
    const y = CORNICE - (detail > 1 ? 0.1 : 0.2);
    if (detail < 2) {
      prism(out, 'trim', F, [[-w, y], [w, y], [0, 29.9]], -1.6, 0.9, PALE);
      for (const s of detail ? SIDES : []) {
        const q = [F.P(s * w, y + 0.15, 0.95), F.P(s * w, y + 0.15, -1.6), F.P(0, 30.05, -1.6), F.P(0, 30.05, 0.95)];
        quad4(out, 'lead', ...(s > 0 ? q : q.reverse()), LEAD_DARK);
      }
      continue;
    }
    prism(out, 'stone', F, [[-w + 0.6, y], [w - 0.6, y], [0, 29.4]], -1.9, 0.03, STONE);
    // The raking cornices, dark lead on top, and the keystone at the apex.
    for (const s of SIDES) {
      const line = [[s * (w + 0.4), y], [s * (w + 0.4), y + 0.55], [0, 30.15], [0, 29.5]];
      prism(out, 'trim', F, s > 0 ? line : line.slice().reverse(), -0.05, 1.15, PALE);
      const p = (u, h, d) => F.P(s * u, h, d);
      const q = [p(w + 0.5, y + 0.6, 1.25), p(0, 30.25, 1.25), p(0, 30.25, -1.9), p(w + 0.5, y + 0.6, -1.9)];
      quad4(out, 'lead', ...(s > 0 ? q.slice().reverse() : q), LEAD_DARK);
      if (detail === 3) stones(out, F, s > 0 ? [2, 4.2] : [-4.2, -2], [y + 0.1, y + 0.7], 0.03, 3, detail);
    }
    if (detail === 3) {
      fbox(out, 'trim', F, -0.4, 0.4, 27.75, 29.3, 0, 0.75, PALE, { bottom: true });
      vase(out, at2(F, 0, -0.4), 30.1, 0.62, 2.5, detail, rgb('8d8061'));
      fbox(out, 'trim', F, -0.55, 0.55, 29.4, 30.2, -0.95, 0.15, PALE);
    } else vase(out, at2(F, 0, -0.4), 29.6, 0.7, 2.8, detail, SHADE);
  }
  for (const sx of SIDES)
    for (const sz of SIDES) {
      const F = facade([sx * 18.25, sz * 18.25], [sz * Math.SQRT1_2, -sx * Math.SQRT1_2]);
      const dark = sx < 0 && sz < 0;
      if (detail < 2) {
        prism(out, 'trim', F, [[-3.6, CORNICE], [3.6, CORNICE], [0, 29.1]], -1.4, 1, dark ? OLD_TRIM : PALE);
        continue;
      }
      const n = detail === 3 ? 10 : 6;
      const arc = (w, h) => Array.from({ length: n + 1 }, (_, i) => {
        const t = 1 - (2 * i) / n;
        return [w * t, CORNICE - 0.1 + h * Math.pow(Math.cos((t * Math.PI) / 2), 0.9)];
      });
      prism(out, 'stone', F, arc(3.3, 1.2), -1.6, 0.03, dark ? OLD : STONE);
      const a = arc(3.5, 1.2),
        b = arc(3.75, 1.75);
      for (let i = 0; i < n; i++) {
        const q = (p, d) => F.P(...p, d);
        quad4(out, 'trim', q(a[i], 1.15), q(b[i], 1.15), q(b[i + 1], 1.15), q(a[i + 1], 1.15), dark ? OLD_TRIM : PALE);
        quad4(out, 'lead', q(b[i], 1.15), q(b[i], -1.6), q(b[i + 1], -1.6), q(b[i + 1], 1.15), LEAD_DARK);
        quad4(out, 'trim', q(a[i], 0), q(a[i], 1.15), q(a[i + 1], 1.15), q(a[i + 1], 0), SHADE);
      }
    }
}

// ------------------------------------------------------------------------------- skirt, dome, lantern

/** The skirt: sheets of stone sweeping from the cut square of the roof up to the round of the drum. */
function skirt(out, detail) {
  const n = pick(detail, 12, 20, 32, 64),
    rows = pick(
      detail,
      [[0, 1], [0.4, 0.3], [1, 0]],
      [[0, 1], [0.2, 0.52], [0.5, 0.17], [1, 0]],
      [[0, 1], [0.09, 0.72], [0.22, 0.46], [0.4, 0.24], [0.65, 0.07], [1, 0]],
      [[0, 1], [0.06, 0.8], [0.14, 0.6], [0.24, 0.42], [0.36, 0.27], [0.5, 0.15], [0.68, 0.06], [1, 0]],
    );
  const r0 = 12.45,
    y0 = ATTIC - 0.1,
    y1 = 38;
  const at = (i, [t, k]) => {
    const a = ((i + 0.5) / n) * TAU,
      c = Math.abs(Math.cos(a)),
      s = Math.abs(Math.sin(a));
    const wide = Math.min(18.2 / Math.max(c, s), 30.5 / (c + s)),
      r = r0 + (wide - r0) * k;
    return [r * Math.cos(a), y0 + (y1 - y0) * t, r * Math.sin(a)];
  };
  for (let j = 0; j + 1 < rows.length; j++)
    for (let i = 0; i < n; i++) quad4(out, 'stone', at(i, rows[j]), at(i, rows[j + 1]), at(i + 1, rows[j + 1]), at(i + 1, rows[j]), detail === 3 && i % 8 === 3 ? SHADE : DOME);
  if (detail < 1) return;
  // Three big gabled windows look out of it over the fronts.
  for (const F of [facade([0, 0], [1, 0]), facade([0, 0], [-1, 0]), facade([0, 0], [0, 1])]) {
    const w = 2.45,
      face = 16.3,
      eaves = 36.2,
      ridge = 37.9;
    prism(out, 'stone', F, [[-w, 30], [w, 30], [w, eaves], [0, ridge - 0.3], [-w, eaves]], 11.8, face, STONE);
    for (const s of SIDES) {
      const p = [F.P(s * (w + 0.45), eaves - 0.15, face + 0.4), F.P(0, ridge, face + 0.4), F.P(0, ridge, 11.8), F.P(s * (w + 0.45), eaves - 0.15, 11.8)];
      quad4(out, 'lead', ...(s > 0 ? p.slice().reverse() : p), LEAD);
      if (detail < 2) continue;
      const g = [[s * (w + 0.45), eaves - 0.6], [s * (w + 0.45), eaves - 0.18], [0, ridge - 0.05], [0, ridge - 0.6]];
      prism(out, 'trim', F, s > 0 ? g : g.slice().reverse(), face, face + 0.35, PALE);
    }
    const G = { P: (u, y, d) => F.P(u, y, d + face) };
    const o = outline(0, 1.25, 31.7, 34.2, detail === 3 ? 6 : 3);
    fan(out, 'glass', o.slice().reverse().map((p) => G.P(...p, 0.1)), GLASS);
    if (detail < 2) continue;
    surround(out, G, o, outline(0, 1.6, 31.7, 34.2, detail === 3 ? 6 : 3), 0.28, PALE, detail);
    fbox(out, 'trim', G, -1.9, 1.9, 31.25, 31.7, 0, 0.4, PALE, { bottom: true });
    vase(out, at2(F, 0, face - 0.3), ridge - 0.2, 0.42, 1.9, detail);
    if (detail < 3) continue;
    for (const u of [-0.62, 0, 0.62]) flat(out, 'glass', G, u - 0.05, u + 0.05, 31.7, 35.3 - Math.abs(u) * 0.35, 0.17, BAR);
    for (const y of [32.5, 33.35, 34.2]) flat(out, 'glass', G, -1.25, 1.25, y - 0.045, y + 0.045, 0.19, BAR);
  }
}

const CURVE = [[12.35, 44.8], [12.25, 47], [11.95, 50], [11.45, 53], [10.65, 56], [9.5, 58.4], [8.2, 60.1], [6.9, 61.2]];
const domeRadius = (y) => {
  const i = Math.max(1, CURVE.findIndex(([, h]) => h >= y)),
    [r, a] = CURVE[i - 1],
    [R, b] = CURVE[i];
  return r + ((R - r) * (y - a)) / (b - a);
};

function dome(out, detail) {
  const c = [0, 0],
    n = pick(detail, 10, 16, 28, 56);
  if (!detail) {
    turn(out, 'stone', c, [[12.45, 38], [13.8, 40.4]], n, STONE);
    turn(out, 'lead', c, [[13.8, 40.4], [12.9, 41.5]], n, LEAD);
    turn(out, 'stone', c, [[12.9, 41.5], [12.3, 45], [11.9, 50], [10.6, 56], [6.9, 61.2], [4.9, 62.4]], n, DOME);
  } else if (detail < 2) {
    turn(out, 'stone', c, [[12.45, 38], [12.45, 40.2]], n, STONE);
    turn(out, 'lead', c, [[12.45, 40.2], [13.9, 40.4], [13.2, 41.4]], n, LEAD);
    turn(out, 'stone', c, [[13.1, 41.3], [12.85, 44.6], ...CURVE], n, DOME);
    turn(out, 'lead', c, [[6.9, 61.2], [5.4, 62.4]], n, LEAD_DARK);
  } else {
    turn(out, 'stone', c, [[12.45, 38], [12.45, 39.5]], n, STONE);
    turn(out, 'trim', c, [[12.45, 39.4], [12.8, 39.6], [13.1, 40], [13.9, 40.3], [13.9, 40.7]], n, PALE);
    turn(out, 'lead', c, [[13.9, 40.7], [13.2, 41.45], [13.15, 41.45]], n, LEAD);
    turn(out, 'trim', c, [[13.15, 41.4], [13.15, 42]], n, STONE);
    turn(out, 'stone', c, [[13.15, 42], [12.85, 42.05], [12.85, 44.2]], n, STONE);
    turn(out, 'trim', c, [[12.85, 44.2], [13.1, 44.35], [13.1, 44.65], [12.35, 44.85]], n, PALE);
    turn(out, 'stone', c, CURVE, n, DOME);
    // The low steps under the lantern.
    turn(out, 'lead', c, [[7, 61.1], [7, 61.5], [6.4, 61.55], [6.4, 61.95], [5.85, 62], [5.85, 62.4], [5, 62.45]], detail === 3 ? 40 : 20, LEAD_DARK);
  }
  if (detail < 1) return;
  // Eight broad strips climb the dome between eight files of windows.
  for (let i = 0; i < 8; i++) {
    const a = ((i + 0.5) / 8) * TAU,
      A = (i / 8) * TAU,
      C = Math.cos(a),
      S = Math.sin(a);
    const lift = detail === 3 ? 0.11 : 0.16;
    if (detail > 1)
      for (let j = 0; j + 1 < CURVE.length; j++) {
        const p = ([r, y], k, up = lift) => {
          const w = r * 0.105;
          return [C * (r + up) - S * w * k, y, S * (r + up) + C * w * k];
        };
        quad4(out, 'stone', p(CURVE[j], 1), p(CURVE[j + 1], 1), p(CURVE[j + 1], -1), p(CURVE[j], -1), STONE);
        for (const k of detail === 3 ? SIDES : []) {
          const q = [p(CURVE[j], k, -0.1), p(CURVE[j + 1], k, -0.1), p(CURVE[j + 1], k), p(CURVE[j], k)];
          quad4(out, 'stone', ...(k > 0 ? q : q.reverse()), OLD_TRIM);
        }
      }
    window(out, facade(c, [Math.sin(A), -Math.cos(A)]), detail, i);
  }
  if (detail < 2) return;
  // The ring of blind lights below the dome, and the scallops under the cornice.
  const m = detail === 3 ? 88 : 40;
  for (let i = 0; i < m; i++) {
    const a = ((i + 0.5) / m) * TAU,
      F = facade(c, [Math.sin(a), -Math.cos(a)]);
    if (detail === 3) {
      if (i % 11 === 5) {
        flat(out, 'trim', F, -0.42, 0.42, 42.1, 44.2, 13.0, PALE);
        continue;
      }
      fan(out, 'trim', ngon(0, 43.15, 0.24, 8, 0.72).map(([u, y]) => F.P(u, y, 12.98)), SHADE);
      if (i % 3 !== 1) stones(out, { P: (u, y, d) => F.P(u, y, d) }, [-0.42, 0.42], [41.42, 41.98], 13.2, 1, detail);
      prism(out, 'trim', F, [[-0.4, 38.35], [-0.2, 38.05], [0.2, 38.05], [0.4, 38.35], [0.4, 38.8], [-0.4, 38.8]], 12.3, 12.62, PALE);
      if (i % 5 === 2) flat(out, 'trim', F, -0.4, 0.4, 38.85, 39.35, 12.52, OLD);
    } else flat(out, 'trim', F, -0.3, 0.3, 42.4, 43.9, 13.02, SHADE);
  }
}

/** One file of the dome's windows: a gabled one below, a round one above. */
function window(out, F, detail) {
  const face = 12.75;
  const o = outline(0, 0.68, 45.5, 48.9, detail === 3 ? 4 : 2);
  if (detail < 2) {
    flat(out, 'glass', F, -0.8, 0.8, 45.5, 49.4, domeRadius(45.5) + 0.12, GLASS);
    flat(out, 'glass', F, -0.75, 0.75, 56.1, 57.7, domeRadius(56.1) + 0.12, GLASS);
    return;
  }
  const back = 11.4,
    w = 1.12;
  prism(out, 'stone', F, [[-w, 44.95], [w, 44.95], [w, 49.6], [0, 50.35], [-w, 49.6]], back, face, STONE);
  const G = { P: (u, y, d) => F.P(u, y, d + face) };
  fan(out, 'glass', o.slice().reverse().map((p) => G.P(...p, 0.07)), GLASS);
  for (const s of SIDES) {
    const p = [F.P(s * (w + 0.3), 49.55, face + 0.32), F.P(0, 50.6, face + 0.32), F.P(0, 50.6, back - 0.6), F.P(s * (w + 0.3), 49.55, back - 0.6)];
    quad4(out, 'lead', ...(s > 0 ? p.slice().reverse() : p), LEAD);
  }
  surround(out, G, o, outline(0, 0.92, 45.5, 48.9, detail === 3 ? 4 : 2), 0.16, PALE, detail);
  // The round one in its hood.
  const R = 11.35,
    y = 57.1;
  const hood = [[-1.05, 55.7], [1.05, 55.7], [1.05, 57.3], ...[0.7, 0, -0.7].map((t) => [1.05 * t, 57.3 + 1.05 * Math.sqrt(1 - t * t)]), [-1.05, 57.3]];
  prism(out, 'stone', F, hood, R - 2, R, STONE);
  const H = { P: (u, h, d) => F.P(u, h, d + R) };
  oculus(out, H, 0, y, 0.62, 0.72, detail, PALE, 0.22, 0.16);
  const top = [[1.25, 57.2], [0.9, 58.15], [0, 58.6], [-0.9, 58.15], [-1.25, 57.2]];
  for (let i = 0; i < 4; i++) quad4(out, 'lead', F.P(...top[i], R + 0.22), F.P(...top[i], R - 2.6), F.P(...top[i + 1], R - 2.6), F.P(...top[i + 1], R + 0.22), LEAD);
  if (detail < 3) return;
  fbox(out, 'trim', G, -1.3, 1.3, 44.8, 45.35, -0.8, 0.22, PALE, { bottom: true });
  flat(out, 'glass', G, -0.045, 0.045, 45.5, 49.5, 0.14, BAR);
  for (const h of [46.4, 47.25, 48.1, 48.95]) flat(out, 'glass', G, -0.68, 0.68, h - 0.04, h + 0.04, 0.16, BAR);
  fbox(out, 'trim', H, -1.2, 1.2, 55.35, 55.75, -1.4, 0.2, PALE, { bottom: true });
  for (const [d, h] of [[face, 50.45], [R - 0.1, 58.45]]) vase(out, at2(F, 0, d), h, 0.24, 1.15, detail, SHADE);
}

/** The lantern: a drum, the platform behind its balustrade, four tall arches open to the sky, the hood. */
function lantern(out, detail) {
  const c = [0, 0],
    n = pick(detail, 8, 8, 16, 32),
    from = TAU / 16;
  const FLOOR = 67.06,
    HEAD = 73.3,
    TOP = 76.3;
  turn(out, 'stone', c, [[4.95, 62.3], [4.9, detail < 2 ? 66 : 65.3]], n, STONE, { from });
  if (detail === 1) turn(out, 'trim', c, [[4.9, 65.6], [5.4, 65.8], [5.2, 67.9], [3.5, 67.9]], n, PALE, { from });
  // Plan of the four piers: an eight-sided body with an arch on each axis.
  const A = 3.9,
    B = 2.99,
    gap = 1.8,
    inner = 2.8;
  const body = [[A, -B], [A, B], [B, A], [-B, A], [-A, B], [-A, -B], [-B, -A], [B, -A]];
  if (detail < 2) {
    extrude(out, 'stone', body, 65.9, TOP, STONE, { bottom: true });
    for (let i = 0; i < 4; i++) {
      const F = facade(c, [[1, 0], [0, 1], [-1, 0], [0, -1]][i]);
      flat(out, 'glass', F, -gap, gap, 68, 74.6, A + 0.15, rgb('6d7076'));
    }
    if (detail) extrude(out, 'trim', grow(body, 0.6), 76, 77, PALE, { bottom: true });
  } else {
    turn(out, 'trim', c, [[4.9, 65.2], [5.15, 65.35], [5.15, 65.6], [5.55, 65.75], [5.55, 66.05], [5.3, 66.1], [5.3, 66.3], [0, 66.32]], n, PALE, { from });
    // Consoles and small windows round the drum.
    const m = detail === 3 ? 16 : 8;
    for (let i = 0; i < m; i++) {
      const a = ((i + 0.5) / m) * TAU,
        F = facade(c, [Math.sin(a), -Math.cos(a)]);
      fbox(out, 'trim', F, -0.3, 0.3, 64, 65.25, 4.7, 5.3, PALE, { bottom: true });
      if (detail === 3) fbox(out, 'trim', F, -0.36, 0.36, 62.4, 63.9, 4.6, 5.02, STONE);
    }
    for (let i = 0; i < 4; i++) {
      const F = facade(c, [[1, 0], [0, 1], [-1, 0], [0, -1]][i]);
      flat(out, 'glass', F, -0.65, 0.65, 63, 64.7, 5.02, GLASS);
      if (detail === 3) fbox(out, 'trim', F, -0.85, 0.85, 64.7, 64.95, 4.8, 5.15, PALE, { bottom: true });
      // The bowed balustrade of the platform.
      const steps = detail === 3 ? 6 : 3,
        rail = (k, r, y) => {
          const a = Math.atan2(F.along[1], F.along[0]) + Math.PI / 2 + (0.5 - k / steps) * 0.82;
          return [r * Math.cos(a), y, r * Math.sin(a)];
        };
      for (let k = 0; k < steps; k++) {
        for (const [y, Y] of detail === 3 ? [[66.3, 66.75], [67.75, 68.05]] : [[66.3, 68.05]]) {
          quad4(out, 'trim', rail(k, 5.2, y), rail(k + 1, 5.2, y), rail(k + 1, 5.2, Y), rail(k, 5.2, Y), PALE);
          quad4(out, 'trim', rail(k + 1, 4.95, y), rail(k, 4.95, y), rail(k, 4.95, Y), rail(k + 1, 4.95, Y), SHADE);
          quad4(out, 'trim', rail(k, 5.2, Y), rail(k + 1, 5.2, Y), rail(k + 1, 4.95, Y), rail(k, 4.95, Y), PALE);
          if (y > 67) quad4(out, 'trim', rail(k, 4.95, y), rail(k + 1, 4.95, y), rail(k + 1, 5.2, y), rail(k, 5.2, y), SHADE);
        }
        if (detail === 3)
          for (const t of [0.25, 0.75]) {
            const p = rail(k + t, 5.07, 0);
            turn(out, 'trim', [p[0], p[2]], [[0.09, 66.7], [0.13, 67.1], [0.09, 67.8]], 4, PALE);
          }
      }
    }
    extrude(out, 'trim', grow(body, -0.4), 66.3, FLOOR, SHADE);
    // One pier turned round the four corners.
    const pier = [[gap, A], [B, A], [A, B], [A, gap], [inner, gap], [gap, inner]];
    for (let q = 0; q < 4; q++) {
      const at = (p) => p.map(([x, z]) => [[x, z], [-z, x], [-x, -z], [z, -x]][q]);
      extrude(out, 'stone', at(pier), 66.3, HEAD, STONE, { top: false });
      extrude(out, 'trim', grow(at(pier), 0.2), 66.3, 68, PALE);
      if (detail === 3) extrude(out, 'trim', grow(at(pier), 0.13), HEAD - 0.35, HEAD, PALE, { bottom: true });
      const G = facade(c, [Math.SQRT1_2 * [1, 1, -1, -1][q], Math.SQRT1_2 * [-1, 1, 1, -1][q]]);
      if (detail === 3) {
        fbox(out, 'trim', G, -0.42, 0.42, 68, 74.9, 4.7, 5.05, STONE);
        fbox(out, 'trim', G, -0.52, 0.52, 74.9, 75.9, 4.7, 5.25, PALE, { bottom: true });
      }
    }
    const steps = detail === 3 ? 12 : 6;
    for (let i = 0; i < 4; i++) {
      const F = facade(c, [[1, 0], [0, 1], [-1, 0], [0, -1]][i]);
      const arc = roundArch(gap, steps).map(([u, y]) => [u, HEAD + y]);
      for (let k = 0; k < steps; k++) {
        const [a, y] = arc[k],
          [b, Y] = arc[k + 1];
        quad4(out, 'stone', F.P(a, y, A), F.P(b, Y, A), F.P(b, TOP, A), F.P(a, TOP, A), STONE);
        quad4(out, 'stone', F.P(b, Y, inner), F.P(a, y, inner), F.P(a, TOP, inner), F.P(b, TOP, inner), SHADE);
        quad4(out, 'trim', F.P(a, y, A), F.P(a, y, inner), F.P(b, Y, inner), F.P(b, Y, A), SHADE);
        if (detail === 3) {
          const g = (p) => [p[0] * 1.24, HEAD + (p[1] - HEAD) * 1.24];
          quad4(out, 'trim', F.P(...g(arc[k]), A + 0.15), F.P(a, y, A + 0.15), F.P(b, Y, A + 0.15), F.P(...g(arc[k + 1]), A + 0.15), PALE);
        }
      }
      for (const s of SIDES) {
        const lo = Math.min(s * gap, s * B),
          hi = Math.max(s * gap, s * B);
        flat(out, 'stone', F, lo, hi, HEAD, TOP, A, STONE);
      }
      const D = facade(c, [[1, -1], [1, 1], [-1, 1], [-1, -1]][i].map((v) => v * Math.SQRT1_2));
      const e = (A - B) * Math.SQRT1_2,
        depth = (A + B) * Math.SQRT1_2,
        t = (inner - gap) * Math.SQRT1_2;
      flat(out, 'stone', D, -e, e, HEAD, TOP, depth, STONE);
      quad4(out, 'stone', D.P(t, HEAD, (inner + gap) * Math.SQRT1_2), D.P(-t, HEAD, (inner + gap) * Math.SQRT1_2), D.P(-t, TOP, (inner + gap) * Math.SQRT1_2), D.P(t, TOP, (inner + gap) * Math.SQRT1_2), SHADE);
      // The cornice bows up over the arch.
      const w = 3.3,
        m2 = detail === 3 ? 8 : 4;
      const bow = (d) => Array.from({ length: m2 + 1 }, (_, k) => [w * (1 - (2 * k) / m2), 76.9 + d + 0.75 * Math.cos(((1 - (2 * k) / m2) * Math.PI) / 2)]);
      prism(out, 'trim', F, [[-w, TOP - 0.1], [w, TOP - 0.1], ...bow(0)], A - 0.6, A + 0.55, PALE);
    }
    extrude(out, 'trim', body, TOP - 0.35, TOP + 0.05, SHADE, { bottom: true });
    extrude(out, 'trim', grow(body, 0.3), TOP, TOP + 0.35, STONE, { bottom: true });
    extrude(out, 'trim', grow(body, 0.75), TOP + 0.35, 76.95, PALE, { bottom: true });
  }
  if (!detail) {
    turn(out, 'hood', c, [[4.4, 76.3], [3.4, 78.6], [3.3, 81], [1.5, 83.2], [0.45, 85.5], [0.4, 87.4]], 6, HOOD);
    turn(out, 'gold', c, [[0.5, 87.4], [0.6, 88.3], [0.12, 89.2], [0.1, 91.23]], 4, GOLD);
    return;
  }
  // The hood, dark with age, its waist, ball and cross.
  const h = pick(detail, 8, 8, 16, 32);
  turn(out, 'hood', c, [[4.6, 76.9], [3.45, 78.3], ...(detail < 2 ? [[3.35, 81]] : [[3.3, 78.8], [3.42, 79.6], [3.4, 80.6], [3.1, 81.6], [2.5, 82.4]]), [1.5, 83]], h, HOOD, { from: TAU / 16 });
  turn(out, 'hood', c, detail < 2 ? [[1.7, 82.9], [1.4, 84], [0.5, 85.4], [0.45, 87]] : [[1.4, 82.9], [1.8, 83.2], [1.8, 83.6], [1.45, 83.8], [0.95, 84.3], [0.62, 85.1], [0.55, 86.1], [0.72, 86.2], [0.62, 86.5], [0.3, 87.3]], pick(detail, 4, 6, 10, 16), HOOD);
  turn(out, 'gold', c, [[0.2, 87.2], [0.55, 87.7], [0.55, 88.3], [0.12, 88.9]], pick(detail, 4, 4, 8, 14), GOLD);
  const F = facade(c, [1, 0]);
  fbox(out, 'gold', F, -0.1, 0.1, 88.7, 91.23, -0.1, 0.1, GOLD);
  fbox(out, 'gold', F, -0.72, 0.72, 90.1, 90.32, -0.09, 0.09, GOLD, { bottom: true });
  if (detail < 3) return;
  prism(out, 'gold', F, ngon(0, 90.2, 0.42, 10), 0.09, 0.16, GOLD);
  prism(out, 'gold', facade(c, [-1, 0]), ngon(0, 90.2, 0.42, 10), 0.09, 0.16, GOLD);
  for (let k = 0; k < 4; k++) {
    const a = TAU / 8 + (k * TAU) / 4,
      p = (r, w) => [r * Math.cos(a) - w * Math.sin(a), 90.2 + r * Math.sin(a) + w * Math.cos(a)];
    prism(out, 'gold', F, [p(0.3, -0.09), p(0.8, 0), p(0.3, 0.09)], -0.05, 0.05, GOLD);
    prism(out, 'gold', facade(c, [-1, 0]), [p(0.3, -0.09), p(0.8, 0), p(0.3, 0.09)], 0.04, 0.06, GOLD);
  }
}

// -------------------------------------------------------------------------------- belfries and choir

/** A corner belfry, set diagonally: a flaring foot with four louvred windows, clock storey, bell-shaped cap. */
function belfry(out, sx, sz, detail) {
  const c = [sx * 15.1, sz * 15.1],
    q = Math.SQRT1_2;
  const faces = [[q, q], [-q, q], [-q, -q], [q, -q]].map((along) => facade(c, along));
  /** A square of half-width h turned to the belfry, swept through [h, y] rows. */
  const sweep = (rows, color, slot = 'stone') => {
    for (const F of faces)
      for (let i = 0; i + 1 < rows.length; i++) {
        const [h, y] = rows[i],
          [H, Y] = rows[i + 1];
        quad4(out, slot, F.P(-h, y, h), F.P(h, y, h), F.P(H, Y, H), F.P(-H, Y, H), color);
      }
  };
  const base = faces.flatMap((F) => [at2(F, -3.9, 3.9)]);
  extrude(out, 'stone', base, CORNICE, 30.6, STONE, { topSlot: 'lead', topColor: LEAD });
  if (detail < 2) {
    if (!detail) {
      sweep([[3.7, 30.5], [2.2, 35], [2.3, 40.8]], STONE);
      sweep([[2.3, 40.8], [0.6, 46.8]], SHADE);
      return turn(out, 'trim', c, [[0.5, 46.8], [0, 51.4]], 4, OLD);
    }
    sweep(detail ? [[3.7, 30.5], [2.6, 32.8], [2.2, 36], [2.2, 40.2]] : [[3.7, 30.5], [2.2, 35], [2.2, 40.2]], STONE);
    sweep([[2.7, 40.1], [1.4, 42.2]], LEAD, 'lead');
    sweep([[1.5, 41.8], [1.75, 44.3], [0.7, 46.8]], SHADE);
    turn(out, 'trim', c, [[0.6, 46.6], [0.35, 49], [0, 51.4]], 4, OLD);
    if (detail)
      for (const F of faces) {
        fbox(out, 'stone', F, -1.5, 1.5, 30.5, 35.2, 2, 4, STONE);
        flat(out, 'glass', F, -0.9, 0.9, 31.4, 34.7, 4.12, LOUVRE);
        flat(out, 'glass', F, -0.9, 0.9, 36.7, 38.5, 2.32, GLASS);
      }
    return;
  }
  const rows = detail === 3 ? [[4.1, 30.5], [3.35, 31.4], [2.85, 32.6], [2.5, 34], [2.28, 35.4], [2.2, 36.6], [2.2, 39.8]] : [[4.1, 30.5], [2.9, 32.5], [2.3, 35.2], [2.2, 39.8]];
  sweep(rows, STONE);
  const clock = sx < 0 && sz > 0;
  for (const F of faces) {
    // The louvred window under its lead hood, with a little balcony on the outer face.
    fbox(out, 'stone', F, -1.5, 1.5, 30.5, 33.9, 2.1, 4, STONE);
    const n = detail === 3 ? 8 : 4;
    const hood = roundArch(1.7, n).map(([u, y]) => [u, 33.8 + y * 1.05]);
    prism(out, 'trim', F, roundArch(1.5, n).map(([u, y]) => [u, 33.85 + y]).reverse(), 2.1, 4, PALE);
    for (let i = 0; i < n; i++) quad4(out, 'lead', F.P(...hood[i], 4.2), F.P(...hood[i + 1], 4.2), F.P(...hood[i + 1], 2), F.P(...hood[i], 2), LEAD);
    const G = { P: (u, y, d) => F.P(u, y, d + 4) };
    const o = outline(0, 0.88, 31.1, 33.7, detail === 3 ? 6 : 3);
    fan(out, 'glass', o.slice().reverse().map((p) => G.P(...p, 0.07)), LOUVRE);
    surround(out, G, o, outline(0, 1.2, 31.1, 33.7, detail === 3 ? 6 : 3), 0.16, PALE, detail);
    if (detail === 3) {
      for (let y = 31.5; y < 34; y += 0.5) flat(out, 'glass', G, -0.86, 0.86, y, y + 0.16, 0.13, rgb('6d563f'));
      vase(out, at2(F, 0, 3.8), 35.5, 0.2, 0.95, detail, SHADE);
      fbox(out, 'trim', F, -1.75, 1.75, 30.5, 30.8, 4, 4.75, PALE, { bottom: true });
      fbox(out, 'trim', F, -1.75, 1.75, 31.4, 31.6, 4.5, 4.75, PALE, { bottom: true });
      for (let i = 0; i <= 6; i++) fbox(out, 'trim', F, -1.65 + i * 0.55 - 0.08, -1.65 + i * 0.55 + 0.08, 30.8, 31.4, 4.54, 4.7, PALE);
    }
    // The clock on the south-west tower, round windows on the others.
    const H = { P: (u, y, d) => F.P(u, y, d + 2.2) };
    if (clock) {
      const m = detail === 3 ? 20 : 10;
      prism(out, 'trim', H, ngon(0, 37.6, 1.12, m), 0, 0.2, BLACK);
      fan(out, 'glass', ngon(0, 37.6, 0.86, m).map((p) => H.P(...p, 0.27)), rgb('ece8dc'));
      if (detail === 3) {
        for (let k = 0; k < 12; k++) {
          const a = (k / 12) * TAU,
            p = (r, w) => H.P(r * Math.cos(a) - w * Math.sin(a), 37.6 + r * Math.sin(a) + w * Math.cos(a), 0.32);
          quad4(out, 'glass', p(0.62, -0.03), p(0.8, -0.03), p(0.8, 0.03), p(0.62, 0.03), BLACK);
        }
        for (const [a, l] of [[1.2, 0.62], [-0.5, 0.42]]) {
          const p = (r, w) => H.P(r * Math.cos(a) - w * Math.sin(a), 37.6 + r * Math.sin(a) + w * Math.cos(a), 0.35);
          quad4(out, 'glass', p(-0.1, -0.05), p(l, -0.03), p(l, 0.03), p(-0.1, 0.05), BLACK);
        }
      }
    } else oculus(out, H, 0, 37.6, 0.74, 0.82, detail, OLD, 0.3, 0.2);
    for (const s of SIDES) stones(out, H, s > 0 ? [1.28, 2.1] : [-2.1, -1.28], [36.4, 39.6], 0, 5, detail);
    // The cornice curls up into a small gable on every face.
    const k = detail === 3 ? 8 : 4;
    const ogee = (d) => Array.from({ length: k + 1 }, (_, i) => {
      const t = 1 - (2 * i) / k;
      return [(2.2 + d) * t, 39.9 + 1.25 * Math.cos((t * Math.PI) / 2) ** 2];
    });
    prism(out, 'stone', F, [[-2.2, 39.7], [2.2, 39.7], ...ogee(0)], 1.2, 2.2, STONE);
    const a = ogee(0.45);
    for (let i = 0; i < k; i++) {
      const up = (p, h) => [p[0], p[1] + h];
      quad4(out, 'trim', F.P(...a[i], 2.65), F.P(...up(a[i], 0.32), 2.65), F.P(...up(a[i + 1], 0.32), 2.65), F.P(...a[i + 1], 2.65), PALE);
      quad4(out, 'lead', F.P(...up(a[i], 0.32), 2.65), F.P(up(a[i], 0)[0] * 0.55, 41.75, 1.45), F.P(up(a[i + 1], 0)[0] * 0.55, 41.75, 1.45), F.P(...up(a[i + 1], 0.32), 2.65), LEAD);
      quad4(out, 'trim', F.P(...a[i], 2.1), F.P(...a[i], 2.65), F.P(...a[i + 1], 2.65), F.P(...a[i + 1], 2.1), SHADE);
    }
  }
  // The cap: a neck, a roll, a bell with four round lights, and a burnt-dark urn on top.
  sweep([[1.55, 41.5], [1.2, 42.6], [1.2, 42.9]], STONE);
  turn(out, 'trim', c, [[1.3, 42.8], [1.75, 43], [1.75, 43.35], [1.4, 43.5]], detail === 3 ? 12 : 6, SHADE);
  turn(out, 'stone', c, [[1.4, 43.4], [1.55, 44.3], [1.3, 45.2], [0.8, 46], [0.62, 46.8]], detail === 3 ? 12 : 6, STONE);
  turn(out, 'trim', c, [[0.65, 46.7], [0.95, 46.95], [0.95, 47.15], [0.5, 47.7]], detail === 3 ? 10 : 6, SHADE);
  turn(out, 'trim', c, detail === 3 ? [[0.45, 47.6], [0.36, 48], [0.72, 48.35], [0.4, 48.6], [0.28, 49.6], [0.5, 49.9], [0.26, 50.2], [0.6, 50.7], [0, 51.4]] : [[0.4, 47.6], [0.6, 48.4], [0.3, 49.4], [0.5, 50.4], [0, 51.4]], detail === 3 ? 8 : 4, BLACK);
  for (const F of faces) {
    const R = 0.95,
      y = 44.35,
      m = detail === 3 ? 12 : 6,
      disc = ngon(0, y, R, m);
    prism(out, 'trim', F, disc, 1, 1.85, PALE);
    fan(out, 'glass', ngon(0, y, 0.6, m).map((p) => F.P(...p, 1.92)), GLASS);
    if (detail < 3) continue;
    for (let i = 0; i < 4; i++) {
      const a = (i * TAU) / 8,
        p = (r, w) => F.P(r * Math.cos(a) - w * Math.sin(a), y + r * Math.sin(a) + w * Math.cos(a), 1.98);
      quad4(out, 'glass', p(-0.58, -0.05), p(0.58, -0.05), p(0.58, 0.05), p(-0.58, 0.05), PALE);
    }
    vase(out, at2(F, 0, 1.55), 45.2, 0.17, 0.8, detail);
  }
  if (detail === 3) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) vase(out, [c[0] + a * 2.15, c[1] + b * 2.15], 41.4, 0.3, 1.7, detail);
}

/** The choir's roof: a dark step above the cornice, then a trumpet of stone running up to a ridge by the drum. */
function choir(out, detail) {
  const { x, r } = CHOIR;
  const n = pick(detail, 4, 6, 12, 24);
  const ring = (R, from) => [...Array.from({ length: n + 1 }, (_, i) => {
    const a = TAU / 4 - (i / n) * (TAU / 2);
    return [x + R * Math.cos(a), R * Math.sin(a)];
  }), [from, -R], [from, R]];
  extrude(out, 'stone', ring(r - 0.7, 17), CORNICE, 29.6, OLD, { topSlot: 'lead', topColor: LEAD_DARK });
  if (detail > 1) extrude(out, 'trim', ring(r - 0.45, 17), 29.3, 29.75, OLD_TRIM, { bottom: true, topSlot: 'lead', topColor: LEAD_DARK });
  const rows = pick(
    detail,
    [[7, 29.6], [2.2, 33], [0.35, 40]],
    [[7, 29.6], [3.6, 31.4], [1.5, 34], [0.35, 40]],
    [[7.05, 29.7], [5.1, 30.4], [3.2, 31.8], [1.9, 33.4], [1.1, 35.2], [0.6, 37.4], [0.35, 40]],
    [[7.05, 29.7], [6, 30], [4.9, 30.6], [3.8, 31.4], [2.8, 32.4], [2, 33.5], [1.4, 34.8], [0.95, 36.2], [0.6, 38], [0.35, 40]],
  );
  for (let j = 0; j + 1 < rows.length; j++) {
    const [a, y] = rows[j],
      [b, Y] = rows[j + 1];
    const P = (R, h, i) => {
      const t = TAU / 4 - (i / n) * (TAU / 2);
      return [x + R * Math.cos(t), h, R * Math.sin(t)];
    };
    for (let i = 0; i < n; i++) quad4(out, 'stone', P(a, y, i), P(a, y, i + 1), P(b, Y, i + 1), P(b, Y, i), DOME);
    quad4(out, 'stone', [10.5, y, a], [x, y, a], [x, Y, b], [10.5, Y, b], DOME);
    quad4(out, 'stone', [x, y, -a], [10.5, y, -a], [10.5, Y, -b], [x, Y, -b], DOME);
  }
  extrude(out, 'lead', [[10.5, -0.5], [x + 0.35, -0.5], [x + 0.35, 0.5], [10.5, 0.5]], 39.8, 40.15, LEAD, { bottom: true });
  if (detail < 1) return;
  vase(out, [x, 0], 40.1, 0.45, 2.5, detail);
  // A hooded window low on the round, and one on each flank of the ridge.
  const F = facade([0, 0], [0, -1]);
  const face = 27.2;
  prism(out, 'stone', F, [[-1.2, 29.5], [1.2, 29.5], [1.2, 31.9], [0.75, 32.6], [0, 32.9], [-0.75, 32.6], [-1.2, 31.9]], 22.5, face, STONE);
  flat(out, 'glass', F, -0.75, 0.75, 30.2, 32.2, face + 0.1, GLASS);
  if (detail > 1) {
    const top = [[1.45, 31.85], [0.85, 32.8], [0, 33.15], [-0.85, 32.8], [-1.45, 31.85]];
    for (let i = 0; i < 4; i++) quad4(out, 'lead', F.P(...top[i], face + 0.25), F.P(...top[i], 21.8), F.P(...top[i + 1], 21.8), F.P(...top[i + 1], face + 0.25), LEAD);
    for (const s of SIDES) {
      const G = facade([14.9, 0], [s, 0]);
      fbox(out, 'stone', G, -1.7, 1.7, 32.2, 36.4, 0, 2.9, DOME);
      const p = [G.P(-1.95, 36.35, 3.2), G.P(1.95, 36.35, 3.2), G.P(1.95, 37.3, 0.4), G.P(-1.95, 37.3, 0.4)];
      quad4(out, 'lead', ...p, LEAD);
      flat(out, 'glass', G, -0.6, 0.6, 34.2, 35.8, 2.98, GLASS);
      for (const k of SIDES) {
        const e = [G.P(k * 1.7, 36.3, 0.4), G.P(k * 1.7, 36.3, 2.9), G.P(k * 1.7, 37.2, 0.4)];
        tri(out, 'stone', ...(k > 0 ? e : e.reverse()), DOME);
      }
    }
  }
}

function build(out, detail) {
  seed = 7;
  body(out, detail);
  gables(out, detail);
  skirt(out, detail);
  dome(out, detail);
  lantern(out, detail);
  choir(out, detail);
  for (const sx of SIDES) for (const sz of SIDES) belfry(out, sx, sz, detail);
}

export const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
const OVER = { over: ['wall', 'trim', 'roof', 'window'] };
export const buildSkyline = layered(outward(raw.skyline, { maxTriangles: 1000 }), OVER);
export const buildDistrict = layered(outward(raw.district, { maxTriangles: 4000 }), OVER);
export const buildStreet = layered(outward(raw.street, { maxTriangles: 16000 }), OVER);
export const buildCloseup = layered(outward(raw.closeup, { maxTriangles: 64000 }), OVER);
