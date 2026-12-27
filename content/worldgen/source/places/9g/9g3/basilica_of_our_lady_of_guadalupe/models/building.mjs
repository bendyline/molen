/**
 * Basilica of Our Lady of Guadalupe, Mexico City: the most visited Catholic shrine in the Americas.
 *
 * The round basilica of 1976 by Pedro Ramirez Vazquez, a drum of ribbed concrete 101 m across under a tent
 * of green copper that climbs to an off-centre lantern of cream fins, 42 m up, with a cross on it; beside
 * it the leaning old basilica of 1709 with its four towers and yellow dome, the church and convent of the
 * Capuchin nuns with its red dome, the baptistery, and the great paved Atrium of the Americas with the
 * cross-shaped carillon and its clipped hedge.
 *
 * Frame: the origin lies in the middle of the precinct, +X along the axis of the new basilica from its
 * lantern to the atrium (22.3 degrees south of east), +Z away from the hill of Tepeyac. Y = 0 is the
 * level paving. The plan is OpenStreetMap's; heights and the lantern's place come from one aerial
 * photograph whose camera was fitted to the mapped corners.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  extrude,
  facade,
  fan,
  fbox,
  lathe,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const surfaces = {
  stone: { slot: 'wall', graph: 'concrete_plain', roughness: 0.94 },
  red: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.96 },
  trim: { slot: 'trim', graph: 'stone_limestone', roughness: 0.92 },
  copper: { slot: 'roof', graph: 'metal_painted', roughness: 0.8 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.5 },
  paving: { slot: 'trim', graph: 'concrete_plain', roughness: 0.96 },
};

const CONC = rgb('a99c8b'),
  RIB = rgb('b8ab98'),
  GAP = rgb('4e473f'),
  CREAM = rgb('d9cda0'),
  CREAMY = rgb('b5a878'),
  CROWN = rgb('8f8375');
const COPPER = [rgb('8dbfa9'), rgb('86b9a2'), rgb('94c6af'), rgb('82b39d')],
  SEAM = rgb('a3d6bf'),
  GUTTER = rgb('74a88f'),
  DEEP = rgb('3f5f52'),
  SLIT = rgb('3b3a35');
const BRICK = rgb('795549'),
  RED = rgb('7b4a42'),
  PALE = rgb('b9aa93'),
  SHADE = rgb('978a78'),
  WHITE = rgb('d8d1c2'),
  ROOF = rgb('c4c0b8'),
  TILE = rgb('cba24c'),
  DOMED = rgb('a34f42'),
  REDROOF = rgb('8f5a4f'),
  OCHRE = rgb('d8b95a');
const GLASS = rgb('3f454a'),
  SASH = rgb('6b5a49'),
  DARK = rgb('332d29'),
  BRONZE = rgb('6d5236'),
  PANEL = [rgb('5b4836'), rgb('80633f'), rgb('46433c'), rgb('6f4a35'), rgb('4b5d55')],
  DOORS = [rgb('5d8079'), rgb('857350'), rgb('5a4f43'), rgb('6b6354')],
  GILT = rgb('b0924d'),
  CREAMED = rgb('c3b59c');
const PAVE = [rgb('a8a299'), rgb('a19b92'), rgb('aea89f')],
  BANDS = rgb('86817a'),
  LEAF = [rgb('72864e'), rgb('697d48'), rgb('7d8f56')],
  LAWN = [rgb('8a8c55'), rgb('828850'), rgb('91905a')],
  BED = rgb('835148'),
  PINE = rgb('55664b'),
  TRUNK = rgb('75614c');
const OVER = ['stone', 'red', 'trim', 'copper', 'glass'];

const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);

/** The outline filled in: glass, or a door's darkness. */
const pane = (out, slot, F, outline, d, color) =>
  fan(out, slot, outline.slice().reverse().map(([u, y]) => F.P(u, y, d)), color);

/** A bar standing out from a wall: its front and its two long sides. */
function rib(out, slot, F, u0, u1, y0, y1, d0, d1, color) {
  flat(out, slot, F, u0, u1, y0, y1, d1, color);
  quad4(out, slot, F.P(u0, y0, d0), F.P(u0, y0, d1), F.P(u0, y1, d1), F.P(u0, y1, d0), color);
  quad4(out, slot, F.P(u1, y0, d1), F.P(u1, y0, d0), F.P(u1, y1, d0), F.P(u1, y1, d1), color);
}

/** A flat strip from a to b ([u, y]) on a wall. */
function strip(out, slot, F, a, b, d, width, color) {
  const n = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const u = (-(b[1] - a[1]) / n) * (width / 2),
    y = ((b[0] - a[0]) / n) * (width / 2);
  quad4(out, slot, F.P(a[0] - u, a[1] - y, d), F.P(b[0] - u, b[1] - y, d), F.P(b[0] + u, b[1] + y, d), F.P(a[0] + u, a[1] + y, d), color);
}

/** The band between two outlines of one arch, in a plane d out from the wall. */
function band(out, slot, F, inner, outer, d, color) {
  for (let i = 0; i + 1 < inner.length; i++)
    quad4(out, slot, F.P(...outer[i], d), F.P(...inner[i], d), F.P(...inner[i + 1], d), F.P(...outer[i + 1], d), color);
}

/** The faces joining two outlines of one arch at depths dA and dB. */
function reveal(out, slot, F, a, b, dA, dB, color) {
  for (let i = 0; i + 1 < a.length; i++)
    quad4(out, slot, F.P(...a[i], dA), F.P(...b[i], dB), F.P(...b[i + 1], dB), F.P(...a[i + 1], dA), color);
}

function ring(out, F, u, y, r, d, n, width, color = PALE, slot = 'trim') {
  const at = (i, rad) => {
    const a = (i / n) * 2 * Math.PI;
    return F.P(u + rad * Math.cos(a), y + rad * Math.sin(a), d);
  };
  for (let i = 0; i < n; i++)
    quad4(out, slot, at(i, r - width / 2), at(i, r + width / 2), at(i + 1, r + width / 2), at(i + 1, r - width / 2), color);
}

/** A mouldings run along a wall: a box standing out from it, open where it meets the wall. */
const course = (out, F, a, b, y, Y, d, color = PALE, slot = 'trim') => fbox(out, slot, F, a, b, y, Y, -0.05, d, color, { bottom: true });

/** A cornice in two steps with blocks under it when seen from nearby. */
function cornice(out, F, a, b, y, Y, d, detail, { blocks = 1.1, color = PALE, slot = 'trim', ends = 0 } = {}) {
  const h = Y - y;
  if (detail < 2) return course(out, F, a - ends * d, b + ends * d, y + h * 0.3, Y, d * 0.8, color, slot);
  course(out, F, a - ends * d * 0.45, b + ends * d * 0.45, y, y + h * 0.4, d * 0.45, color, slot);
  course(out, F, a - ends * d, b + ends * d, y + h * 0.62, Y, d, color, slot);
  course(out, F, a - ends * d * 0.3, b + ends * d * 0.3, y + h * 0.38, y + h * 0.64, d * 0.3, color, slot);
  if (detail < 3 || !blocks) return;
  const n = Math.max(1, Math.round((b - a) / blocks));
  for (let i = 0; i < n; i++) {
    const u = a + ((b - a) * (i + 0.5)) / n;
    fbox(out, slot, F, u - blocks * 0.2, u + blocks * 0.2, y + h * 0.4, y + h * 0.63, d * 0.28, d * 0.85, color, { bottom: true });
  }
}

/** A clock face: dark dial, ring of hours and two hands. */
function dial(out, F, u, y, r, d, detail, { face = SHADE, gilt = GILT, slot = 'gilt', hour = 1.7 } = {}) {
  const n = [8, 10, 16, 28][detail];
  fan(out, 'glass', Array.from({ length: n }, (_, i) => F.P(u + r * Math.cos((i / n) * 6.28318), y + r * Math.sin((i / n) * 6.28318), d)), face);
  if (detail < 2) return;
  ring(out, F, u, y, r, d + 0.05, n, r * 0.1, gilt, slot);
  for (let i = 0; i < 12; i++) {
    const q = (i / 12) * 6.28318;
    strip(out, slot, F, [u + r * 0.66 * Math.sin(q), y + r * 0.66 * Math.cos(q)], [u + r * 0.88 * Math.sin(q), y + r * 0.88 * Math.cos(q)], d + 0.05, r * 0.08, gilt);
  }
  for (const [q, l] of [[hour, 0.5], [0.4, 0.8]]) strip(out, slot, F, [u, y], [u + r * l * Math.sin(q), y + r * l * Math.cos(q)], d + 0.08, r * 0.08, gilt);
}

/** A roof (or any hipped block) from one rectangle at y to a smaller one at Y; either may shrink to a ridge line. */
function hip(out, slot, [x0, z0, x1, z1], y, [a0, b0, a1, b1], Y, color, { top = true, topColor = color, sides = 'nesw' } = {}) {
  const lo = [[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]],
    hi = [[a0, Y, b0], [a1, Y, b0], [a1, Y, b1], [a0, Y, b1]];
  'nesw'.split('').forEach((s, i) => {
    if (!sides.includes(s)) return;
    const j = (i + 1) % 4,
      p = [lo[j], lo[i], hi[i]];
    if (Math.hypot(hi[i][0] - hi[j][0], hi[i][2] - hi[j][2]) > 1e-3) p.push(hi[j]);
    fan(out, slot, p, color);
  });
  if (top && a1 - a0 > 1e-3 && b1 - b0 > 1e-3) quad4(out, slot, hi[3], hi[2], hi[1], hi[0], topColor);
}

/** A standing figure of stone, h high. */
function figure(out, slot, [x, z], y, h, color, detail) {
  if (detail < 2) return lathe(out, slot, [x, z], [[y, h * 0.2, h * 0.2], [y + h * 0.78, h * 0.17, h * 0.17], [y + h, h * 0.06, h * 0.06]], 4, color);
  if (detail < 3) return lathe(out, slot, [x, z], [[y, h * 0.23, h * 0.2], [y + h * 0.5, h * 0.17, h * 0.15], [y + h * 0.74, h * 0.2, h * 0.15], [y + h * 0.84, h * 0.06, h * 0.06], [y + h * 0.92, h * 0.09, h * 0.09], [y + h, h * 0.04, h * 0.04]], 6, color);
  lathe(out, slot, [x, z], [[y, h * 0.24, h * 0.2], [y + h * 0.1, h * 0.22, h * 0.18], [y + h * 0.38, h * 0.18, h * 0.16], [y + h * 0.56, h * 0.15, h * 0.13], [y + h * 0.7, h * 0.2, h * 0.14], [y + h * 0.8, h * 0.18, h * 0.12], [y + h * 0.84, h * 0.06, h * 0.06]], 10, color);
  // A fold of the cloak and the bent arm.
  lathe(out, slot, [x + h * 0.08, z + h * 0.07], [[y + h * 0.05, h * 0.1, h * 0.1], [y + h * 0.62, h * 0.08, h * 0.08], [y + h * 0.7, h * 0.02, h * 0.02]], 6, color);
  lathe(out, slot, [x, z], [[y + h * 0.83, h * 0.045, h * 0.045], [y + h * 0.89, h * 0.08, h * 0.08], [y + h * 0.95, h * 0.08, h * 0.08], [y + h, h * 0.03, h * 0.03]], 8, color, { capBottom: true });
}

/** A turned vase h high, r at its widest. */
function vase(out, slot, at, y, h, r, color, detail) {
  const n = [5, 6, 10, 16][detail];
  lathe(out, slot, at, [[y, r * 0.55, r * 0.55], [y + h * 0.08, r * 0.55, r * 0.55], [y + h * 0.16, r * 0.24, r * 0.24], [y + h * 0.3, r * 0.5, r * 0.5], [y + h * 0.5, r * 0.8, r * 0.8], [y + h * 0.88, r * 0.78, r * 0.78], [y + h, r, r]], n, color);
}

/** The outline of an opening from its left foot over the head to its right foot, as [u, y]; `rise` is the height of a segmental head, half a width makes it round. */
function hole(u, half, low, top, rise, n) {
  if (rise < 0.02 || n < 2) return [[u - half, low], [u - half, top], [u + half, top], [u + half, low]];
  const r = (half * half + rise * rise) / (2 * rise),
    a = Math.asin(Math.min(1, half / r));
  const over = Array.from({ length: n + 1 }, (_, i) => {
    const t = -a + (2 * a * i) / n;
    return [u + r * Math.sin(t), top - r + r * Math.cos(t)];
  });
  return [[u - half, low], ...over, [u + half, low]];
}

/**
 * A window or door in a wall: a dark pane from afar; nearby a frame round it, a sill and glazing bars.
 * `row` gives what the windows of one storey share.
 */
function win(out, F, u, { low, top, half, rise = 0, frame = 0.24, proud = 0.16, sill = true, bars = [1, 2], glass = GLASS, trim = PALE, sash = SASH, cap = 0, key = false }, detail, d = 0) {
  if (detail < 2) return flat(out, 'glass', F, u - half, u + half, low, top - rise * 0.35, d + 0.1, glass);
  const n = rise ? (detail === 3 ? (rise > half * 0.8 ? 8 : 4) : rise > half * 0.8 ? 3 : 0) : 0;
  const o = hole(u, half, low, top, rise, n);
  pane(out, 'glass', F, o, d + 0.04, glass);
  if (frame && detail === 2 && !rise) flat(out, 'trim', F, u - half - frame, u + half + frame, low, top + frame, d + 0.02, trim);
  else if (frame) {
    const w = hole(u, half + frame, low, top + frame, rise, n);
    band(out, 'trim', F, o, w, d + proud, trim);
    if (detail === 3) {
      reveal(out, 'trim', F, o, o, d + proud, d + 0.04, trim);
      reveal(out, 'trim', F, w, w, d, d + proud, trim);
    }
  }
  if (sill && detail === 3) course(out, F, u - half - frame - 0.08, u + half + frame + 0.08, low - 0.22, low, d + proud + 0.1, trim);
  else if (sill) flat(out, 'trim', F, u - half - frame - 0.08, u + half + frame + 0.08, low - 0.22, low, d + proud, trim);
  const t = detail === 3 ? 0.08 : 0.12,
    crown = top - rise;
  for (let i = 1; i <= bars[0]; i++) {
    const m = u - half + (2 * half * i) / (bars[0] + 1);
    flat(out, 'trim', F, m - t / 2, m + t / 2, low, crown + rise * (1 - ((m - u) / half) ** 2) * 0.96, d + 0.09, sash);
  }
  const rows = detail === 3 ? bars[1] : 0;
  for (let i = 1; i <= rows; i++) {
    const y = low + ((crown - low) * i) / (rows + (rise > 0.3 ? 0 : 1));
    flat(out, 'trim', F, u - half, u + half, y - t / 2, y + t / 2, d + 0.11, sash);
  }
  if (key && detail === 3) fbox(out, 'trim', F, u - 0.17, u + 0.17, top - 0.04, top + frame + 0.24, d, d + proud + 0.12, trim, { bottom: true });
  if (!cap) return;
  const w = half + frame + 0.2,
    y = top + frame + (key ? 0.24 : 0.1);
  if (detail === 3) course(out, F, u - w, u + w, y, y + cap, d + proud + 0.2, trim);
  else flat(out, 'trim', F, u - w, u + w, y, y + cap, d + proud + 0.04, trim);
}

const box4 = ([x0, z0, x1, z1], g = 0) => [[x0 - g, z0 - g], [x1 + g, z0 - g], [x1 + g, z1 + g], [x0 - g, z1 + g]];

/** A round bar tapering from a to b (3D points): a limb, a pole, a barrel. */
function limb(out, slot, a, b, ra, rb, n, color, caps = 3) {
  const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]],
    l = Math.hypot(...d),
    t = d.map((v) => v / l);
  const s = Math.abs(t[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
  const cr = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
  const u0 = cr(t, s),
    m = Math.hypot(...u0),
    u = u0.map((v) => v / m),
    w = cr(t, u);
  const at = (c, r, i) => { const q = (i / n) * 2 * Math.PI; return c.map((v, k) => v + r * (Math.cos(q) * u[k] + Math.sin(q) * w[k])); };
  for (let i = 0; i < n; i++) {
    const p = [at(a, ra, i), at(a, ra, i + 1), at(b, rb, i + 1), at(b, rb, i)];
    if (rb < 1e-4) tri(out, slot, p[0], p[1], b, color);
    else quad4(out, slot, ...p, color);
  }
  const ring = (c, r) => Array.from({ length: n }, (_, i) => at(c, r, i));
  if (caps & 1 && ra > 1e-4) fan(out, slot, ring(a, ra).reverse(), color);
  if (caps & 2 && rb > 1e-4) fan(out, slot, ring(b, rb), color);
}

const POSE = { lf: [-0.07, 0, 0.02], lk: [-0.065, 0.26, 0.02], rf: [0.07, 0, 0], rk: [0.065, 0.26, 0.03], hip: [0, 0.5, 0], neck: [0, 0.83, 0], le: [-0.17, 0.62, 0], lh: [-0.15, 0.46, 0.06], re: [0.17, 0.62, 0], rh: [0.15, 0.46, 0.06] };

const TURN = Math.PI / 180;
/** Middle of the new basilica, the radius of its wall, and the 20 bays its roof ribs divide it into. */
const C = [-79.6, 26.6],
  R = 50.6,
  BAYS = 20,
  STEP = 360 / BAYS;
/** The lantern: the ring its cream fins stand on and the concrete collar they carry, behind the middle. */
const RING = { x: -104.6, r: 11, y: 30 },
  COLLAR = { x: -108.6, r: 5.5, y: 39.3 };
/** A point on a circle about the basilica's axis; angle 0 looks to the atrium. */
const round = (r, deg, x = C[0]) => [x + r * Math.cos(deg * TURN), C[1] + r * Math.sin(deg * TURN)];
const at = (r, deg, y, x) => {
  const [a, b] = round(r, deg, x);
  return [a, y, b];
};
/** How far a bearing is from the back of the basilica, 0 to 180. */
const fromBack = (deg) => 180 - Math.abs(((((deg + 180) % 360) + 360) % 360) - 180);
/** A wall facing out of the drum at a bearing. */
const outside = (deg, r = R) => facade(round(r, deg), [-Math.sin(deg * TURN), Math.cos(deg * TURN)].map((v) => -v));

/** The copper tent: s runs from the rim (0) to the lantern's ring (1). */
function tent(deg, s, lift = 0) {
  const front = Math.max(0, Math.cos(deg * TURN)),
    r0 = 47.6 - 5.6 * Math.min(1, front * 1.6);
  const a = round(r0, deg),
    b = round(RING.r, deg, RING.x);
  const p = 1.55 + 0.45 * front;
  return [a[0] + (b[0] - a[0]) * s, 14 + (RING.y - 1.2 - 14) * s ** p + lift, a[1] + (b[1] - a[1]) * s];
}

function roofTent(out, detail) {
  const rows = [5, 6, 9, 14][detail],
    cols = detail === 3 ? 2 : 1,
    bays = detail ? BAYS : BAYS / 2,
    step = 360 / bays;
  for (let k = 0; k < bays; k++)
    for (let c = 0; c < cols; c++) {
      const a = step * (k - 0.5 + c / cols),
        b = step * (k - 0.5 + (c + 1) / cols);
      for (let j = 0; j < rows; j++) {
        const s = j / rows,
          S = (j + 1) / rows,
          tint = detail > 1 ? COPPER[(k * 7 + j * 5 + c * 3 + ((k * j) % 3)) % 4] : COPPER[0];
        const p = [tent(a, s), tent(b, s), tent(b, S), tent(a, S)];
        tri(out, 'copper', p[0], p[2], p[1], tint);
        tri(out, 'copper', p[0], p[3], p[2], tint);
      }
    }
}

/** A rib over the seam between two bays: its top and two sides, following the tent. */
function seam(out, deg, detail) {
  const n = detail === 3 ? 10 : 5,
    w = 0.42,
    side = [-Math.sin(deg * TURN) * w, Math.cos(deg * TURN) * w];
  const p = (s, q, lift) => {
    const [x, y, z] = tent(deg, s, lift);
    return [x + side[0] * q, y, z + side[1] * q];
  };
  for (let i = 0; i < n; i++) {
    const s = i / n,
      S = (i + 1) / n,
      h = 0.55;
    quad4(out, 'copper', p(s, -1, h), p(S, -1, h), p(S, 1, h), p(s, 1, h), SEAM);
    if (detail < 3) continue;
    for (const q of [-1, 1]) quad4(out, 'copper', p(s, q, -0.1), p(S, q, -0.1), p(S, q, h), p(s, q, h), GUTTER);
  }
}

/** The stepped windows in the steep bays at the back: a dark slit under a copper lip. */
function slits(out, k, detail) {
  const mid = k * STEP,
    off = fromBack(mid);
  if (off > 112 || off < 1) return;
  const [f, t] = [tent(mid, 0), tent(mid, 1)],
    long = Math.hypot(...f.map((v, i) => v - t[i])),
    d = (detail > 2 ? 0.95 : 1.7) / long;
  // Groups of slits: where each begins, going down, and how many.
  const groups = [[0.955, off < 95 ? 3 : 2]];
  if (off < 100) groups.push([[0.69, 3], [0.75, 3], [0.65, 2], [0.58, 3]][k % 4]);
  if (off < 80) groups.push([[0.44, 2], [0.42, 2], [0.36, 3], [0.33, 1]][k % 4], [0.16 + 0.02 * (k % 3), 1]);
  const all = groups.flatMap(([from, n]) => Array.from({ length: detail > 2 ? n : 1 }, (_, i) => from - (i * 1.55) / long));
  for (const s of all) {
    const half = STEP / 2 - 1.1 / (1.25 - s);
    const lift = 0.2 + 0.45 * s,
      p = (q, v, up = lift) => tent(mid + q * Math.max(half, 5), v, up);
    for (const q of [-1, 0]) {
      quad4(out, 'glass', p(q, s - d), p(q, s), p(q + 1, s), p(q + 1, s - d), SLIT);
      // The lip over it, standing out from the slope.
      if (detail === 3) quad4(out, 'copper', p(q, s, lift - 0.3), p(q + 1, s, lift - 0.3), p(q + 1, s - 0.012, lift + 0.45), p(q, s - 0.012, lift + 0.45), SEAM);
    }
  }
}

/** The lantern: a cream ring, slanting fins over dark openings, the concrete collar and the cross. */
function lantern(out, detail) {
  const n = [10, 14, 28, 28][detail],
    ring = (k, r, y, x, m = n) => at(r, (360 * k) / m, y, x);
  const between = (r, y, x, R2, Y, X, color, slot, m = n) => {
    for (let k = 0; k < m; k++) {
      const p = [ring(k, r, y, x, m), ring(k + 1, r, y, x, m), ring(k + 1, R2, Y, X, m), ring(k, R2, Y, X, m)];
      tri(out, slot, p[0], p[2], p[1], color);
      tri(out, slot, p[0], p[3], p[2], color);
    }
  };
  const mix = (t, inset = 0) => [RING.r + (COLLAR.r - RING.r) * t - inset, RING.y + (COLLAR.y - RING.y) * t, RING.x + (COLLAR.x - RING.x) * t];
  between(RING.r + 0.5, RING.y - 2.1, RING.x + 0.1, ...mix(0.12), CREAM, 'stone');
  if (detail < 2) between(...mix(0.12), ...mix(1), CREAMY, 'stone');
  else {
    between(...mix(0.1, 0.9), ...mix(1, 0.5), CREAMY, 'stone');
    for (let k = 0; k < n; k++) {
      const deg = (360 * (k + 0.5)) / n;
      const f = (t, w, i) => {
        const [r, y, x] = mix(t, i);
        return at(r, deg + (w / r) / TURN, y, x);
      };
      // A fin: its outer edge and both sides, and the dark opening at its foot.
      quad4(out, 'stone', f(0.08, 0.36, -0.1), f(0.08, -0.36, -0.1), f(1, -0.3, -0.1), f(1, 0.3, -0.1), CREAM);
      for (const w of [-1, 1]) quad4(out, 'stone', f(0.08, 0.36 * w, -0.1), f(0.08, 0.36 * w, 1), f(1, 0.3 * w, 0.6), f(1, 0.3 * w, -0.1), CREAM);
      if (detail === 3) quad4(out, 'glass', f(0.13, 1.9, 0.84), f(0.13, 0.5, 0.84), f(0.3, 0.45, 0.8), f(0.3, 1.5, 0.8), DARK);
    }
  }
  // The collar, higher towards the atrium.
  const top = (deg) => 42.2 + 1.1 * Math.cos(deg * TURN),
    m = [10, 14, 20, 32][detail];
  for (let k = 0; k < m; k++) {
    const a = (360 * k) / m,
      b = (360 * (k + 1)) / m,
      r = COLLAR.r + 0.55;
    quad4(out, 'stone', at(r, b, COLLAR.y - 0.1, COLLAR.x), at(r, a, COLLAR.y - 0.1, COLLAR.x), at(r, a, top(a), COLLAR.x), at(r, b, top(b), COLLAR.x), CROWN);
    if (detail < 2) continue;
    quad4(out, 'stone', at(r, a, top(a), COLLAR.x), at(r - 0.5, a, top(a), COLLAR.x), at(r - 0.5, b, top(b), COLLAR.x), at(r, b, top(b), COLLAR.x), CONC);
    quad4(out, 'stone', at(r - 0.5, a, 40.4, COLLAR.x), at(r - 0.5, b, 40.4, COLLAR.x), at(r - 0.5, b, top(b), COLLAR.x), at(r - 0.5, a, top(a), COLLAR.x), CROWN);
  }
  fan(out, 'stone', Array.from({ length: m }, (_, k) => at(COLLAR.r + (detail < 2 ? 0.5 : 0.1), (-360 * k) / m, detail < 2 ? 41.6 : 40.4, COLLAR.x)), CONC);
  if (detail === 3) for (const [x, z, r] of [[-111, 25.2, 1.7], [-107.6, 24.6, 1.5]]) lathe(out, 'stone', [x, z], [[40.4, r, r], [41.1, r, r], [41.6, r * 0.6, r * 0.6], [41.8, 0, 0]], 12, WHITE);
  // Two pairs of leaning blades and the cross between them.
  const x = COLLAR.x + 3.6;
  if (detail > 1)
    for (const s of [-1, 1])
      for (const [a, b] of [[4.2, 2], [0.5, 2]]) limb(out, 'stone', [x, 41.6, C[1] + s * a], [x, 45.9, C[1] + s * b], 0.6, 0.42, 4, CONC);
  else for (const s of [-1, 1]) tri(out, 'stone', [x, 42, C[1] - s * 3.8], [x, 42, C[1] + s * 3.8], [x, 46.4, C[1]], CONC);
  abox(out, 'stone', [x - 0.3, 42, C[1] - 0.32], [x + 0.3, 49.5, C[1] + 0.32], CROWN);
  if (detail) abox(out, 'stone', [x - 0.28, 47.3, C[1] - 1.35], [x + 0.28, 47.9, C[1] + 1.35], CROWN);
}

/** The slot of concrete steps that runs down the back of the roof. */
function backSlot(out, detail) {
  const n = detail === 3 ? 10 : 5;
  const line = (s, q, lift) => {
    const p = tent(180, s, lift);
    return [p[0], p[1], p[2] + q];
  };
  for (let i = 0; i < n; i++) {
    const s = 0.05 + (0.95 * i) / n,
      S = 0.05 + (0.95 * (i + 1)) / n;
    quad4(out, 'glass', line(s, 0.75, 0.3), line(S, 0.75, 0.3), line(S, -0.75, 0.3), line(s, -0.75, 0.3), SLIT);
    if (detail === 3) for (const q of [-0.9, 0.9]) quad4(out, 'copper', line(s, q, 0), line(S, q, 0), line(S, q, 0.75), line(s, q, 0.75), GUTTER);
  }
  const a = RING.x - RING.r - 0.75,
    b = COLLAR.x - COLLAR.r - 0.7;
  quad4(out, 'glass', [a, 28.4, C[1] - 0.7], [a, 28.4, C[1] + 0.7], [b, 41, C[1] + 0.7], [b, 41, C[1] - 0.7], SLIT);
}

/** The copper gallery round the foot of the tent, with the sunk gutter on the atrium side. */
function gallery(out, detail) {
  const n = detail ? BAYS : BAYS / 2,
    step = 360 / n;
  const flatRing = (r, y, Q, Y, a, b, color) => quad4(out, 'copper', at(r, b, y), at(r, a, y), at(Q, a, Y), at(Q, b, Y), color);
  for (let k = 0; k < n; k++) {
    const a = step * (k - 0.5),
      b = a + step,
      front = Math.cos(k * step * TURN) > 0.5;
    if (detail > 1) {
      flatRing(R - 0.4, 12.6, 48.9, 12.7, a, b, GUTTER);
      quad4(out, 'copper', at(48.9, b, 12.7), at(48.9, a, 12.7), at(48.4, a, 14.3), at(48.4, b, 14.3), COPPER[k % 2]);
    } else quad4(out, 'copper', at(R - 0.4, b, 12.6), at(R - 0.4, a, 12.6), at(48.4, a, 14.3), at(48.4, b, 14.3), GUTTER);
    // The lid from the fascia back to the tent.
    const s = (d) => {
      const p = tent(d, 0);
      return p;
    };
    if (front && detail > 1) {
      flatRing(48.4, 14.3, 44.9, 14.5, a, b, GUTTER);
      const p = [at(44.9, b, 14.5), at(44.9, a, 14.5), s(a), s(b)];
      quad4(out, 'glass', p[0], p[1], p[2], p[3], DEEP);
    } else {
      const p = [at(48.4, b, 14.3), at(48.4, a, 14.3), s(a), s(b)];
      tri(out, 'copper', p[0], p[1], p[2], GUTTER);
      tri(out, 'copper', p[0], p[2], p[3], GUTTER);
    }
    if (front && detail > 1) {
      const F = outside(a, 48.6);
      fbox(out, 'copper', F, -0.42, 0.42, 14.1, 15, -7.2, 0, SEAM);
    }
    if (detail === 3 && fromBack(k * step) < 120 && k % 10 !== 0)
      for (const q of [-5, 0, 5]) {
        const p = tent(k * step + q, 0.09);
        lathe(out, 'copper', [p[0], p[2]], [[p[1] - 0.2, 0.75, 0.75], [p[1] + 0.35, 0.7, 0.7], [p[1] + 0.6, 0, 0]], 8, CROWN);
      }
  }
}

/** One bay of the drum: ribbed concrete round the back, bronze and glass panels over open doors in front. */
function drumBay(out, k, detail) {
  const mid = k * STEP,
    off = fromBack(mid),
    n = detail === 3 ? 4 : 2;
  const seg = (r, y, Y, color, slot = 'stone', a = -0.5, b = 0.5) => {
    for (let i = 0; i < n; i++) {
      const p = mid + STEP * (a + ((b - a) * i) / n),
        q = mid + STEP * (a + ((b - a) * (i + 1)) / n);
      quad4(out, slot, at(r, q, y), at(r, p, y), at(r, p, Y), at(r, q, Y), color);
    }
  };
  const ledge = (r, Q, y, color, up) => {
    for (let i = 0; i < n; i++) {
      const p = mid + STEP * (i / n - 0.5),
        q = mid + STEP * ((i + 1) / n - 0.5);
      if (up) quad4(out, 'stone', at(r, q, y), at(r, p, y), at(Q, p, y), at(Q, q, y), color);
      else quad4(out, 'stone', at(r, p, y), at(r, q, y), at(Q, q, y), at(Q, p, y), color);
    }
  };
  // The parapet over everything.
  seg(R, 11.2, 13.1, CONC);
  ledge(R, R - 0.45, 13.1, CONC, true);
  if (detail === 3) seg(R - 0.45, 12.5, 13.1, CONC);
  seg(R, 5.4, 7.2, CONC);
  const ribbed = off < 72,
    fins = (y, Y) => {
      seg(R - 0.35, y, Y, GAP);
      const m = detail === 3 ? 14 : 6;
      for (let i = 0; i < m; i++) {
        const F = outside(mid + STEP * ((i + 0.5) / m - 0.5)),
          w = detail === 3 ? 0.3 : 0.65;
        if (detail === 3) fbox(out, 'stone', F, -w, w, y, Y, -0.36, 0.02, RIB);
        else flat(out, 'stone', F, -w, w, y, Y, 0, RIB);
      }
    };
  if (ribbed) {
    seg(R, -0.2, 1.3, CONC);
    fins(1.3, 5.4);
    fins(7.2, 11.2);
    if (k === BAYS / 2) fbox(out, 'stone', outside(mid), -3.4, 3.4, -0.2, 13.2, -0.4, 0.55, RIB);
    return;
  }
  // Panels of the upper gallery between paired piers.
  const F = outside(mid, R * Math.cos((STEP / 2) * TURN) + 0.1),
    w = 6.1;
  seg(R - 0.95, 7.2, 11.2, GAP);
  if (detail === 3)
    for (let i = 0; i < 10; i++)
      for (let j = 0; j < 4; j++) flat(out, 'glass', F, -w + (2 * w * i) / 10 + 0.07, -w + (2 * w * (i + 1)) / 10 - 0.07, 7.3 + j * 0.96, 8.18 + j * 0.96, 0.02, PANEL[(i * 3 + j * 7 + k * 5 + ((i * j) % 4)) % 5]);
  else flat(out, 'glass', F, -w, w, 7.3, 11.1, 0.1, PANEL[0]);
  for (const s of [-1, 1]) {
    const G = outside(mid + s * (STEP / 2 - 1.5));
    fbox(out, 'stone', G, -0.55, 0.55, 5.5, 11.9, -0.5, 0.35, RIB);
  }
  if (off < 108) return seg(R, -0.2, 5.4, CONC);
  // Open below: a deep porch, bronze and coloured glass doors at its back.
  if (detail === 3) ledge(R, 46.6, 5.4, CROWN, false);
  seg(46.6, 0, 5.45, detail === 3 ? BRONZE : DARK, 'glass');
  const post = outside(mid + STEP / 2, R - 0.1);
  fbox(out, 'stone', post, -1.1, 1.1, -0.2, 5.5, -1.8, 0, CONC);
  if (detail === 3)
    for (let i = 0; i < 9; i++) {
      const G = outside(mid + STEP * ((i + 0.5) / 9 - 0.5), 46.6);
      flat(out, 'glass', G, -0.62, 0.62, 0.1, 3, 0.06, DOORS[(i + k) % 4]);
      flat(out, 'glass', G, -0.62, 0.62, 3.2, 5.1, 0.06, DOORS[(i * 2 + k + 1) % 4]);
    }
}

/** The concrete cross on the rim over the atrium and the balcony of the open chapel under it. */
function prow(out, detail) {
  const x = C[0] + R + 0.3,
    z = C[1];
  const F = facade([x, z], [0, -1]);
  const side = [[2.7, 11.8], [1.7, 13.5], [1, 16], [0.8, 18.3]];
  const slab = detail > 1 ? side : [side[0], side[3]];
  for (const s of [-1, 1])
    for (let i = 0; i + 1 < slab.length; i++) {
      const [a, y] = slab[i],
        [b, Y] = slab[i + 1];
      for (const d of [0.7, -0.9]) quad4(out, 'stone', F.P(0, y, d), F.P(s * a, y, d), F.P(s * b, Y, d), F.P(0, Y, d), CONC);
      quad4(out, 'stone', F.P(s * a, y, 0.7), F.P(s * a, y, -0.9), F.P(s * b, Y, -0.9), F.P(s * b, Y, 0.7), CROWN);
    }
  fbox(out, 'stone', F, -2.5, 2.5, 18.3, 19.7, -0.9, 0.7, CONC, { bottom: true });
  fbox(out, 'stone', F, -0.8, 0.8, 19.7, 21.6, -0.9, 0.7, CONC);
  if (detail < 2) return;
  fbox(out, 'stone', F, -4.6, 4.6, 5.2, 7.7, -0.6, 2.6, RIB, { bottom: true });
  if (detail === 3) {
    fbox(out, 'stone', F, -1.8, 1.8, 5.7, 7.4, 2.6, 3.4, WHITE, { bottom: true });
    for (const s of [-1, 1]) fbox(out, 'stone', F, s * 3.4 - 0.5, s * 3.4 + 0.5, -0.1, 5.2, -0.2, 1.6, CONC);
  }
}

function newBasilica(out, detail) {
  roofTent(out, detail);
  lantern(out, detail);
  gallery(out, detail);
  if (detail < 2) {
    const n = detail ? 20 : 12;
    for (let k = 0; k < n; k++) {
      const a = (360 * (k - 0.5)) / n,
        b = a + 360 / n,
        w = (y, Y, color, slot = 'stone') => quad4(out, slot, at(R, b, y), at(R, a, y), at(R, a, Y), at(R, b, Y), color),
        off = fromBack((360 * k) / n);
      if (!detail) w(-0.2, 13, off < 108 ? RIB : CROWN);
      else {
        w(11.2, 13, CONC);
        w(7.2, 11.2, off < 72 ? SHADE : PANEL[0], off < 72 ? 'stone' : 'glass');
        w(5.4, 7.2, CONC);
        w(-0.2, 5.4, off < 72 ? SHADE : off < 108 ? CONC : DARK, off < 108 ? 'stone' : 'glass');
      }
    }
    prow(out, detail);
    if (detail) backSlot(out, 1);
    return;
  }
  for (let k = 0; k < BAYS; k++) {
    seam(out, STEP * (k - 0.5), detail);
    slits(out, k, detail);
    drumBay(out, k, detail);
  }
  backSlot(out, detail);
  prow(out, detail);
}

/** A regular prism standing on a point: a shaft, a drum, a stage. */
const eight = (out, c, r, y, Y, color, slot, { n = 8, top = false } = {}) => lathe(out, slot, c, [[y, r, r], [Y, r, r]], n, color, { capTop: top, rotation: Math.PI / n });

/** A tiled cupola on eight ribs with its lantern. */
function cupola(out, c, r, y, h, { tile = TILE, rib = WHITE, lamp = 0.24, lampHeight = 3.4, slot = 'copper' }, detail) {
  const n = detail > 1 ? [0, 0, 8, 16][detail] : 6,
    m = [2, 3, 3, 5][detail];
  const prof = Array.from({ length: m + 1 }, (_, i) => {
    const q = (i / m) * (Math.PI / 2 - lamp);
    return [y + h * Math.sin(q), r * Math.cos(q), r * Math.cos(q)];
  });
  lathe(out, slot, c, prof, n, tile, { capTop: true, rotation: Math.PI / 8 });
  if (detail === 3)
    for (let k = 0; k < 8; k++) {
      const a = ((k + 0.5) / 8) * 2 * Math.PI;
      for (let i = 0; i < m; i++) {
        const p = ([Y, q], s) => [c[0] + (q + 0.14) * Math.cos(a) - s * 0.2 * Math.sin(a), Y + 0.05, c[1] + (q + 0.14) * Math.sin(a) + s * 0.2 * Math.cos(a)];
        quad4(out, 'stone', p(prof[i], 1), p(prof[i + 1], 1), p(prof[i + 1], -1), p(prof[i], -1), rib);
      }
    }
  const top = prof.at(-1)[0] - 0.1,
    q = r * lamp * 1.05;
  lathe(out, 'stone', c, [[top, q, q], [top + lampHeight * 0.55, q * 0.9, q * 0.9]], detail > 1 ? 8 : 4, rib, { capTop: false });
  if (detail === 3)
    for (let k = 0; k < 4; k++) {
      const a = (k / 4) * 2 * Math.PI,
        F = facade([c[0] + q * 0.9 * Math.cos(a), c[1] + q * 0.9 * Math.sin(a)], [Math.sin(a), -Math.cos(a)]);
      flat(out, 'glass', F, -q * 0.22, q * 0.22, top + lampHeight * 0.12, top + lampHeight * 0.46, 0.06, DARK);
    }
  lathe(out, slot, c, [[top + lampHeight * 0.55, q * 1.15, q * 1.15], [top + lampHeight * 0.75, q * 0.8, q * 0.8], [top + lampHeight * 0.85, q * 0.14, q * 0.14], [top + lampHeight, 0, 0]], detail > 1 ? 8 : 4, tile, { capTop: false });
  if (detail > 1) abox(out, 'glass', [c[0] - 0.05, top + lampHeight * 0.9, c[1] - 0.05], [c[0] + 0.05, top + lampHeight + 1.3, c[1] + 0.05], DARK);
}

/** The four towers of the old basilica: a brick shaft with stone corners, two white belfry stages, a yellow cupola. */
function oldTower(out, c, detail) {
  const n = detail > 1 ? 8 : 6;
  eight(out, c, 3.45, -0.3, 16.9, BRICK, 'red', { n });
  if (detail > 1) {
    for (const [y, Y, r] of [[-0.3, 1.5, 3.75], [5.2, 5.55, 3.65], [10.9, 11.25, 3.65], [16.2, 17, 3.85]]) eight(out, c, r, y, Y, PALE, 'trim', { top: true });
    for (let k = 0; k < 8; k++) {
      const a = (k + 0.5) * (Math.PI / 4),
        [ca, sa] = [Math.cos(a), Math.sin(a)];
      // Stone up every corner.
      const p = (s, r, y) => [c[0] + r * ca - s * sa, y, c[1] + r * sa + s * ca];
      if (detail === 3) for (const s of [-1, 1]) quad4(out, 'trim', p(0, 3.52, 1.5), p(s * 0.45, 3.32, 1.5), p(s * 0.45, 3.32, 16.2), p(0, 3.52, 16.2), PALE);
    }
  }
  const stage = (r, y, Y) => {
    eight(out, c, r, y, Y, WHITE, 'stone', { n });
    if (detail < 2) return;
    eight(out, c, r + 0.4, Y - 0.35, Y, WHITE, 'stone', { top: true });
    for (let k = 0; k < 8; k++) {
      const a = k * (Math.PI / 4),
        d = r * Math.cos(Math.PI / 8);
      const F = facade([c[0] + d * Math.cos(a), c[1] + d * Math.sin(a)], [Math.sin(a), -Math.cos(a)]);
      if (k % 2 === 0) win(out, F, 0, { low: y + 0.9, top: Y - 0.9, half: 0.48, rise: 0.48, frame: detail === 3 ? 0.2 : 0, proud: 0.12, sill: false, bars: [0, 0], glass: DARK, trim: WHITE }, detail);
      else if (detail === 3) flat(out, 'trim', F, -0.4, 0.4, y + 1.1, Y - 1.1, 0.04, PALE);
      if (detail === 3) {
        const G = facade([c[0] + r * Math.cos(a + Math.PI / 8), c[1] + r * Math.sin(a + Math.PI / 8)], [Math.sin(a + Math.PI / 8), -Math.cos(a + Math.PI / 8)]);
        fbox(out, 'stone', G, -0.2, 0.2, y, Y - 0.35, -0.2, 0.16, WHITE);
      }
    }
  };
  stage(2.95, 17, 22.4);
  stage(2.5, 22.4, 27.2);
  cupola(out, c, 2.3, 27.2, 2.6, { lampHeight: 2.9, lamp: 0.36 }, detail);
}

/** A carved stone front between buttresses, rising to a curved gable: the portals of the old basilica. */
function carved(out, F, half, base, HALF, detail, { clock = 0 } = {}) {
  const d = 0.9;
  fbox(out, 'trim', F, -half, half, -0.3, base, -1.2, d, PALE);
  for (const s of [-1, 1])
    for (let i = 0; i + 1 < HALF.length; i++) {
      const [a, y] = HALF[i],
        [b, Y] = HALF[i + 1];
      for (const e of [d, -1]) quad4(out, 'trim', F.P(s * a, base - 0.2, e), F.P(s * b, base - 0.2, e), F.P(s * b, Y, e), F.P(s * a, y, e), PALE);
      quad4(out, 'trim', F.P(s * a, y, d + 0.15), F.P(s * b, Y, d + 0.15), F.P(s * b, Y, -1), F.P(s * a, y, -1), SHADE);
    }
  if (detail < 2) return void flat(out, 'glass', F, -1.6, 1.6, 0, 5, d + 0.1, DARK);
  win(out, F, 0, { low: 0, top: 5.3, half: 1.65, rise: 1.65, frame: 0.5, proud: 0.35, sill: false, bars: [0, 0], glass: DARK }, detail, d);
  for (const [y, p] of [[6.6, 0.6], [13, 0.6], [16.6, 0.5]]) cornice(out, F, -half, half, y - 0.35, y + 0.2, d + p, detail === 3 ? 2 : 1, { blocks: 0 });
  // Coupled columns with niches between them, tier over tier.
  const cols = half > 6 ? [2.5, 4.4, 6.4] : [2.4, 3.6, 5];
  for (const s of [-1, 1])
    for (const [y, Y] of [[0.9, 6.2], [6.9, 12.6], [13.3, 16.2]]) {
      for (const u of cols) {
        if (detail === 3) lathe(out, 'trim', [F.P(s * u, 0, d + 0.3)[0], F.P(s * u, 0, d + 0.3)[2]], [[y, 0.42, 0.42], [y + 0.5, 0.3, 0.3], [Y - 0.5, 0.26, 0.26], [Y, 0.42, 0.42]], 7, PALE, { capTop: false });
        else flat(out, 'trim', F, s * u - 0.3, s * u + 0.3, y, Y, d + 0.25, WHITE);
      }
      if (detail === 3) {
        const u = (s * (cols[1] + cols[2])) / 2;
        pane(out, 'trim', F, hole(u, 0.42, y + 1.2, Y - 0.9, 0.42, 4), d + 0.03, SHADE);
        figure(out, 'trim', [F.P(u, 0, d + 0.2)[0], F.P(u, 0, d + 0.2)[2]], y + 1.2, Math.min(1.9, Y - y - 2.2), WHITE, 1);
      }
    }
  // The relief over the door, the window or the clock over that.
  flat(out, 'trim', F, -1.7, 1.7, 7.6, 12, d + 0.12, WHITE);
  if (detail === 3) {
    flat(out, 'trim', F, -1.35, 1.35, 7.95, 11.65, d + 0.16, SHADE);
    for (const [u, y, h] of [[0, 8.6, 2.6], [-0.8, 8.2, 1.5], [0.8, 8.2, 1.5], [-0.7, 10.2, 1.1], [0.7, 10.2, 1.1]]) figure(out, 'trim', [F.P(u, 0, d + 0.22)[0], F.P(u, 0, d + 0.22)[2]], y, h, PALE, 1);
  }
  if (clock) {
    win(out, F, 0, { low: 13.6, top: 16, half: 0.95, frame: 0.3, proud: 0.14, sill: false, bars: [1, 2] }, detail, d);
    dial(out, F, 0, clock, 1.05, d + 0.08, detail, { face: WHITE, gilt: DARK, slot: 'glass' });
  } else fan(out, 'glass', Array.from({ length: 8 }, (_, i) => F.P(1.35 * Math.cos((i / 8) * 6.2832), 19 + 1.7 * Math.sin((i / 8) * 6.2832), d + 0.08)), GLASS);
}

const FRONT_GABLE = [[8, 17], [7.4, 18.6], [6.6, 19.3], [5.2, 20.4], [4.6, 21.8], [3.2, 22.2], [2.4, 23.4], [1.1, 24.2], [0, 24.6]];
const SIDE_GABLE = [[6.8, 21.4], [6.2, 22.4], [4.4, 22.8], [3.4, 24], [1.6, 24.4], [0, 25.4]];

function oldBasilica(out, detail) {
  const [x0, x1, z0, z1, mx] = [-15.6, 18.8, -82.6, -22.2, 1.7];
  const front = facade([mx, z1], [1, 0]),
    west = facade([x0, -46.6], [0, 1]),
    east = facade([x1, -46.6], [0, -1]),
    back = facade([mx, z0], [-1, 0]);
  if (detail === 0) {
    abox(out, 'red', [x0, -0.3, z0], [x1, 17, z1], BRICK, { bottom: false });
    abox(out, 'stone', [-6, 17, z0 + 4], [9.4, 22, z1 + 0.5], ROOF, { bottom: false });
    for (const x of [-13.9, 17.1]) for (const z of [-24.3, -73]) {
      lathe(out, 'red', [x, z], [[-0.3, 3.4, 3.4], [17, 3.4, 3.4]], 4, BRICK, { capTop: false, rotation: Math.PI / 4 });
      lathe(out, 'stone', [x, z], [[17, 2.8, 2.8], [27.2, 2.5, 2.5]], 4, WHITE, { capTop: false, rotation: Math.PI / 4 });
      lathe(out, 'copper', [x, z], [[27.2, 2.6, 2.6], [32, 0, 0]], 4, TILE, { rotation: Math.PI / 4 });
    }
    lathe(out, 'red', [mx, -46.6], [[21, 7.2, 7.2], [29.5, 7.2, 7.2]], 6, BRICK, { capTop: false });
    return lathe(out, 'copper', [mx, -46.6], [[29.5, 7.2, 7.2], [34, 5, 5], [37, 1.6, 1.6], [42.5, 0, 0]], 6, TILE);
  }
  // Aisles, nave and transept.
  extrude(out, 'red', box4([x0, z0, x1, z1]), -0.3, 17, BRICK, { topSlot: 'stone', topColor: ROOF });
  abox(out, 'red', [-5.9, 17, z0 + 2], [9.3, 21.4, z1 + 0.4], BRICK, { bottom: false });
  abox(out, 'red', [x0 - 0.3, 17, -53.4], [x1 + 0.3, 21.4, -39.8], BRICK, { bottom: false });
  abox(out, 'stone', [-6.2, 21.4, z0 + 1.7], [9.6, 21.9, z1 + 0.4], ROOF);
  abox(out, 'stone', [x0 - 0.3, 21.41, -53.7], [x1 + 0.3, 21.92, -39.5], ROOF);
  for (const c of [[-13.9, -24.3], [17.1, -24.3], [-13.9, -73], [17.1, -73]]) oldTower(out, c, detail);
  // The dome on its eight-sided drum.
  const D = [mx, -46.6],
    r = 7.3;
  eight(out, D, r, 21.5, 28.6, BRICK, 'red');
  eight(out, D, r + 0.5, 28.4, 29.5, PALE, 'trim', { top: true });
  if (detail > 1) {
    eight(out, D, r + 0.3, 21.9, 23.2, PALE, 'trim', { top: true });
    for (let k = 0; k < 8; k++) {
      const a = k * (Math.PI / 4),
        d = r * Math.cos(Math.PI / 8);
      const F = facade([D[0] + d * Math.cos(a), D[1] + d * Math.sin(a)], [Math.sin(a), -Math.cos(a)]);
      win(out, F, 0, { low: 24, top: 27.4, half: 1.1, rise: 0.4, frame: 0.35, bars: [2, 3] }, detail);
      if (detail === 3) for (const s of [-1, 1]) fbox(out, 'trim', F, s * 2.6 - 0.3, s * 2.6 + 0.3, 23.2, 28.4, -0.2, 0.22, PALE);
    }
  }
  cupola(out, D, r - 0.1, 29.5, 7.4, { lampHeight: 6.2, lamp: 0.24 }, detail);
  // Small white domes over the corner chapels, and the lunettes of the nave.
  if (detail > 1)
    for (const x of [-10.8, 14.2])
      for (const z of [-32.6, -61.5]) {
        lathe(out, 'stone', [x, z], [[17, 3.6, 3.6], [18.6, 3, 3], [19.7, 1.6, 1.6], [20.2, 0, 0]], detail === 3 ? 14 : 8, ROOF);
      }
  const clear = [facade([-5.9, 0], [0, 1]), facade([9.3, 0], [0, -1])];
  clear.forEach((F, i) => {
    for (const z of [-32.6, -61.5]) win(out, F, i ? -z : z, { low: 17.6, top: 20.8, half: 1.3, rise: 1.3, frame: 0.35, bars: [2, 2] }, detail);
  });
  carved(out, front, 7.9, 17, detail > 1 ? FRONT_GABLE : FRONT_GABLE.filter((_, i) => i % 2 === 0), detail, { clock: 19.4 });
  for (const F of [west, east]) carved(out, F, 7.1, 21.4, detail > 1 ? SIDE_GABLE : [SIDE_GABLE[0], SIDE_GABLE[2], SIDE_GABLE[5]], detail);
  // The swags between the front's gable and its towers, plastered ochre.
  const m = detail === 3 ? 6 : 3;
  for (const s of [-1, 1])
    for (let i = 0; i < m; i++) {
      const y = (t) => 17.4 + 2.6 * (2 * t - 1) ** 2,
        u = (t) => s * (7.8 + 4.6 * t);
      for (const e of [0.1, -0.7]) quad4(out, 'stone', front.P(u(i / m), 16.8, e), front.P(u((i + 1) / m), 16.8, e), front.P(u((i + 1) / m), y((i + 1) / m), e), front.P(u(i / m), y(i / m), e), OCHRE);
      if (detail > 1) quad4(out, 'stone', front.P(u(i / m), y(i / m), 0.2), front.P(u((i + 1) / m), y((i + 1) / m), 0.2), front.P(u((i + 1) / m), y((i + 1) / m), -0.7), front.P(u(i / m), y(i / m), -0.7), PALE);
    }
  // Side doors and windows of the front.
  for (const s of [-1, 1]) {
    win(out, front, s * 10.2, { low: 0.2, top: 5, half: 1.25, rise: 1.25, frame: 0.5, proud: 0.2, sill: false, bars: [0, 0], glass: DARK }, detail);
    win(out, front, s * 10.2, { low: 9, top: 13.6, half: 1.1, frame: 0.5, proud: 0.2, bars: [2, 4] }, detail);
    if (detail > 1) for (const y of [6.4, 15.9]) course(out, front, s * 10.2 - 2.4, s * 10.2 + 2.4, y, y + 0.4, 0.3);
  }
  // Buttresses and windows along the sides.
  [west, east].forEach((F, i) => {
    const u = (z) => (i ? -1 : 1) * (z + 46.6);
    for (const z of [-31.2, -61.6]) {
      fbox(out, 'trim', F, u(z) - 1.1, u(z) + 1.1, -0.3, 18.4, -0.6, 1.5, SHADE);
      if (detail === 3) {
        for (const y of [6.5, 12.6, 17.6]) course(out, F, u(z) - 1.35, u(z) + 1.35, y, y + 0.45, 1.8, PALE);
        const p = F.P(u(z), 0, 0.5);
        vase(out, 'trim', [p[0], p[2]], 18.4, 1.7, 0.6, PALE, detail);
      }
    }
    for (const z of [-28, -35.6, -57.6, -66]) {
      win(out, F, u(z), { low: 12, top: 15.2, half: 0.85, rise: 0.2, frame: 0.4, bars: [1, 2] }, detail);
      if (detail === 3) flat(out, 'trim', F, u(z) - 0.75, u(z) + 0.75, 4.8, 8.4, 0.05, SHADE);
    }
    if (detail > 1) {
      course(out, F, -21, 21, -0.3, 1.4, 0.25, SHADE);
      course(out, F, -21, 21, 16.3, 17.3, 0.35);
    }
  });
  if (detail > 1) {
    course(out, back, -17, 17, 16.3, 17.3, 0.35);
    for (const u of [-11, -5.5, 0, 5.5, 11]) win(out, back, u, { low: 11.6, top: 14.6, half: 0.8, frame: 0.35, bars: [1, 2] }, detail);
    course(out, front, -13, 13, -0.3, 1.1, 0.25, SHADE);
  }
}

/** The museum behind the old basilica, with the glazed arch of its red vault. */
function museum(out, detail) {
  extrude(out, 'red', [[-14.6, -106.4], [20.6, -105.8], [20.6, -82], [-14.6, -82]], -0.3, 10.4, BRICK, { topSlot: 'copper', topColor: REDROOF });
  if (!detail) return;
  const F = facade([-14.6, -94.4], [0, 1]),
    n = [0, 4, 6, 12][detail];
  for (let i = 0; i < n; i++) {
    const p = (k, r = 6.2) => [r * Math.cos((k / n) * Math.PI), 10.2 + r * Math.sin((k / n) * Math.PI)];
    const [a, b] = [p(i), p(i + 1)],
      [c, d] = [p(i, 5.3), p(i + 1, 5.3)];
    quad4(out, 'copper', F.P(...a, 0.3), F.P(...a, -24), F.P(...b, -24), F.P(...b, 0.3), REDROOF);
    quad4(out, 'red', F.P(...a, 0.3), F.P(...b, 0.3), F.P(...d, 0.3), F.P(...c, 0.3), rgb('9a4b38'));
    tri(out, 'glass', F.P(0, 10.2, 0.12), F.P(...c, 0.12), F.P(...d, 0.12), GLASS);
    tri(out, 'red', F.P(0, 10.2, -24), F.P(...b, -24), F.P(...a, -24), BRICK);
  }
  const m = detail === 3 ? 6 : 3;
  for (let k = 0; k < m; k++) for (const y of [2, 6.2]) win(out, F, -10 + (20 * k) / (m - 1), { low: y, top: y + 2.6, half: 0.75, frame: 0.3, bars: [1, 2] }, detail);
  course(out, F, -12, 12, 9.9, 10.7, 0.3);
}

/** The church and front of the Capuchin nuns: red tezontle between pale pilasters, a curved gable, a red dome. */
function parish(out, detail) {
  const [a, b, z] = [28.6, 77, -22.4],
    door = 62.6,
    top = 11.3;
  const F = facade([0, z], [1, 0]);
  if (!detail) {
    abox(out, 'red', [a, -0.3, -42], [b, top, z], RED, { bottom: false });
    lathe(out, 'red', [door, -33], [[top, 5.9, 5.9], [17.6, 5.9, 5.9]], 6, PALE, { capTop: false });
    return lathe(out, 'copper', [door, -33], [[17.6, 6, 6], [22, 4, 4], [28, 0, 0]], 6, DOMED);
  }
  extrude(out, 'red', box4([a, -42.8, b, z]), -0.3, top, RED, { topSlot: 'copper', topColor: REDROOF });
  // The church's red vault either side of the dome.
  const n = detail === 3 ? 8 : 4;
  for (const [u0, u1] of [[50.6, 57], [68.2, 74.6]])
    for (let i = 0; i < n; i++) {
      const p = (k, u) => [u, top + 3.4 * Math.sin((k / n) * Math.PI), -33 - 5 * Math.cos((k / n) * Math.PI)];
      quad4(out, 'copper', p(i, u0), p(i, u1), p(i + 1, u1), p(i + 1, u0), REDROOF);
      for (const u of [u0, u1]) tri(out, 'red', [u, top, -33], p(i, u), p(i + 1, u), RED);
    }
  const D = [door, -33];
  eight(out, D, 6, top, 16.6, RED, 'red');
  eight(out, D, 6.4, 16.5, 17.5, PALE, 'trim', { top: true });
  if (detail > 1) {
    eight(out, D, 6.3, top, 12.5, PALE, 'trim', { top: true });
    for (let k = 0; k < 8; k++) {
      const q = k * (Math.PI / 4),
        d = 6 * Math.cos(Math.PI / 8);
      const G = facade([D[0] + d * Math.cos(q), D[1] + d * Math.sin(q)], [Math.sin(q), -Math.cos(q)]);
      win(out, G, 0, { low: 13, top: 15.8, half: 0.85, frame: 0.4, bars: [1, 2] }, detail);
      if (detail === 3) for (const s of [-1, 1]) flat(out, 'trim', G, s * 2 - 0.3, s * 2 + 0.3, 12.5, 16.5, 0.06, PALE);
    }
  }
  cupola(out, D, 5.8, 17.5, 6, { tile: DOMED, rib: PALE, lampHeight: 4.8, lamp: 0.22 }, detail);
  // The gable over the church's door.
  const half = [[5.6, 11.3], [5.6, 12.2], [4, 12.6], [2.6, 14.4], [0, 15.6]];
  for (const s of [-1, 1])
    for (let i = 0; i + 1 < half.length; i++) {
      const [u, y] = half[i],
        [v, Y] = half[i + 1];
      if (u === v) continue;
      for (const e of [0.7, -0.5]) quad4(out, 'trim', F.P(door + s * u, 11, e), F.P(door + s * v, 11, e), F.P(door + s * v, Y, e), F.P(door + s * u, y, e), PALE);
      quad4(out, 'trim', F.P(door + s * u, y, 0.95), F.P(door + s * v, Y, 0.95), F.P(door + s * v, Y, -0.5), F.P(door + s * u, y, -0.5), SHADE);
    }
  fbox(out, 'trim', F, door - 3.4, door + 3.4, -0.3, 11.3, -0.4, 0.7, PALE);
  if (detail < 2) {
    flat(out, 'glass', F, door - 1.5, door + 1.5, 0, 4.4, 0.8, DARK);
    for (let u = a + 3; u < b - 1; u += 4) if (Math.abs(u - door) > 4) flat(out, 'glass', F, u - 0.8, u + 0.8, 1.4, 8.6, 0.06, GLASS);
    return;
  }
  win(out, F, door, { low: 0.2, top: 4.7, half: 1.35, rise: 1.35, frame: 0.5, proud: 0.3, sill: false, bars: [0, 0], glass: DARK }, detail, 0.7);
  win(out, F, door, { low: 7, top: 9.4, half: 1.1, frame: 0.35, proud: 0.14, bars: [2, 2] }, detail, 0.7);
  cornice(out, F, door - 3.4, door + 3.4, 5.6, 6.2, 1.3, detail === 3 ? 2 : 1, { blocks: 0 });
  course(out, F, a, b, -0.3, 1.2, 0.35, SHADE);
  cornice(out, F, a, b, 10.5, 11.5, 0.6, detail === 3 ? 3 : 1, { blocks: 0 });
  const west = facade([a, -32.2], [0, 1]);
  course(out, west, -9.8, 9.8, 10.5, 11.5, 0.5);
  course(out, west, -9.8, 9.8, -0.3, 1.2, 0.3, SHADE);
  const posts = [29.2, 34.2, 39.2, 44.2, 49.2, 54.4, 57.4, 67.8, 70.8, 76.3];
  for (const u of posts) {
    fbox(out, 'trim', F, u - 0.55, u + 0.55, 1.2, 10.6, -0.1, u > 54 && u < 71 ? 0.75 : 0.35, PALE);
    if (detail === 3) {
      const p = F.P(u, 0, 0);
      vase(out, 'trim', [p[0], p[2]], 11.5, u > 54 && u < 71 ? 2.8 : 1.5, 0.45, PALE, detail);
    }
  }
  posts.slice(0, -1).forEach((u, i) => {
    const m = (u + posts[i + 1]) / 2;
    if (Math.abs(m - door) < 4 || posts[i + 1] - u < 3.5) return;
    const doorway = i < 2;
    win(out, F, m, { low: doorway ? 0.2 : 1.9, top: doorway ? 3.9 : 3.7, half: doorway ? 1.05 : 0.7, frame: 0.4, proud: 0.2, bars: [1, 2], glass: doorway ? BRONZE : GLASS }, detail);
    win(out, F, m, { low: 5.8, top: 8.7, half: 0.95, frame: 0.42, proud: 0.2, bars: [1, 3] }, detail);
  });
  for (const u of [-6, 0, 6]) for (const y of [2, 5.9]) win(out, west, u, { low: y, top: y + 2.6, half: 0.85, frame: 0.4, bars: [1, 2] }, detail);
  const east = facade([b, -32.6], [0, -1]);
  course(out, east, -10.2, 10.2, 10.5, 11.5, 0.5);
  course(out, east, -10.2, 10.2, -0.3, 1.2, 0.3, SHADE);
  for (const u of [-9.6, -3.2, 3.2, 9.6]) fbox(out, 'trim', east, u - 0.55, u + 0.55, 1.2, 10.6, -0.1, 0.35, PALE);
  for (const u of [-6.4, 0, 6.4]) for (const y of [2, 5.9]) win(out, east, u, { low: y, top: y + 2.6, half: 0.85, frame: 0.4, bars: [1, 2] }, detail);
  if (detail === 3) fbox(out, 'stone', F, a - 1, b + 1, -0.1, 0.5, 0.3, 3.4, CONC);
}

/** The former convent: two-storey ranges round courts, roofed in red. */
function convent(out, detail) {
  const court = [[[42, -58], [57, -58], [57, -88], [42, -88]], [[68, -56], [83, -56], [83, -90], [68, -90]]];
  const ring = [[21.6, -84], [21.6, -101.4], [93, -101.4], [94.6, -42.6], [29, -42.6], [29, -54], [21.6, -54]];
  extrude(out, 'red', ring, -0.3, 9.6, detail ? RED : BRICK, { holes: detail ? court : [], topSlot: 'copper', topColor: REDROOF });
  if (detail < 2) return;
  const r = outwardRing(ring);
  const sides = [...r.map((p, i) => [p, r[(i + 1) % r.length], true]), ...court.flatMap((c) => outwardRing(c).reverse().map((p, i, all) => [p, all[(i + 1) % 4], false]))];
  for (const [p, q, out0] of sides) {
    const F = wallFace(p, q);
    if (F.length < 9) continue;
    fbox(out, 'trim', F, 0, F.length, 9, 9.9, -0.4, 0.3, PALE);
    const n = Math.floor(F.length / (detail === 3 ? 5.5 : 9));
    for (let i = 0; i < n; i++) for (const y of [1.6, 5.4]) win(out, F, ((i + 0.5) * F.length) / n, { low: y, top: y + 2.3, half: 0.75, frame: out0 ? 0.35 : 0, bars: [1, 2] }, detail);
  }
  // Skylights and a stair head on the roofs.
  for (const [x, z] of [[36, -66], [36, -78], [62, -64], [62, -80], [88, -70]]) abox(out, 'stone', [x - 1.6, 9.6, z - 2.2], [x + 1.6, 10.7, z + 2.2], ROOF, { bottom: false });
}

/** The baptistery: a star-like plan of brown brick, its red roofs stepping up to a drum. */
function baptistery(out, detail) {
  const plan = [[-53, -97], [-58, -99], [-57, -92], [-61, -88], [-67, -86], [-74, -88], [-80, -92], [-83, -99], [-82, -106], [-77, -112], [-69, -115], [-61, -112], [-54, -107], [-56, -103]];
  extrude(out, 'red', detail ? plan : plan.filter((_, i) => i % 2 === 0), -0.3, 5.4, BRICK, { topSlot: 'copper', topColor: REDROOF });
  if (!detail) return;
  const c = [-68.6, -100.4],
    n = detail === 3 ? 20 : 10;
  lathe(out, 'red', c, [[5.4, 8.2, 8.2], [8.4, 8.2, 8.2]], n, BRICK, { capTop: false });
  lathe(out, 'copper', c, [[8.4, 8.7, 8.7], [9.4, 0.4, 0.4]], n, REDROOF);
  if (detail < 2) return;
  for (let k = 0; k < n; k += 2) {
    const a = ((k + 0.5) / n) * 2 * Math.PI,
      d = 8.2 * Math.cos(Math.PI / n);
    flat(out, 'glass', facade([c[0] + d * Math.cos(a), c[1] + d * Math.sin(a)], [Math.sin(a), -Math.cos(a)]), -0.9, 0.9, 6.2, 7.9, 0.06, GLASS);
  }
}

/** The carillon: a cross of concrete on two legs with its bells, clock and calendar wheels over a tiled drum. */
function carillon(out, detail) {
  const [x, z] = [98.4, 29.6];
  const F = facade([x, z], [0, 1]); // u runs along z; +d looks back to the basilica
  const half = 2.5;
  const box = (u0, u1, y0, y1, d = half, color = CREAMED) => fbox(out, 'stone', F, u0, u1, y0, y1, -d, d, color, { bottom: true });
  for (const s of [-1, 1]) box(s < 0 ? -9.2 : 5.8, s < 0 ? -5.8 : 9.2, -0.3, 11.5, 2.1);
  if (detail < 2) {
    box(-11.2, 11.2, 11.4, 18);
    box(-4.6, 4.6, 18, 24);
    lathe(out, 'red', [x, z], [[5.6, 4.8, 4.8], [9.6, 4.8, 4.8]], detail ? 8 : 5, BRICK, { capBottom: detail > 0 });
    if (!detail) return;
    box(-2, 2, -0.3, 5.6, 1.8);
    box(-1.6, 1.6, 9.6, 11.4, 1.5);
    for (const d of [half + 0.06, -half - 0.06]) for (const [a, b, y, Y] of [[-1.7, 1.7, 12.6, 21.4], [-8.4, -5, 12.8, 16.6], [5.4, 7.8, 12.8, 16.4]]) flat(out, 'glass', F, a, b, y, Y, d, DARK);
    return;
  }
  // The cross, built round its three openings.
  for (const [a, b, y, Y] of [
    [-11.2, 11.2, 11.4, 12.6], [-11.2, -8.6, 12.6, 18], [-4.6, -1.8, 12.6, 24], [1.8, 4.6, 12.6, 24], [-1.8, 1.8, 21.4, 24],
    [-8.6, -4.6, 16.8, 18], [4.6, 11.2, 16.6, 18], [8, 11.2, 12.6, 16.6],
  ]) box(a, b, y, Y);
  if (detail === 3) {
    for (const s of [-1, 1]) for (const y of [2.4, 4.9, 7.4, 9.9]) box(s * 7.5 - 1.76, s * 7.5 + 1.76, y, y + 0.14, 2.16, SHADE);
    for (const y of [15.3, 18]) for (const s of [-1, 1]) fbox(out, 'glass', F, s * 1.75 - 0.1, s * 1.75 + 0.1, y, y + 0.2, -half, half, DARK);
  }
  // The carillon's bells on their racks.
  const rows = detail === 3 ? 5 : 3;
  for (let j = 0; j < rows; j++) {
    const y = 13 + (j * 8) / rows;
    fbox(out, 'glass', F, -1.8, 1.8, y + 8 / rows - 0.35, y + 8 / rows - 0.15, -0.3, 0.3, DARK, { bottom: true });
    for (const u of [-1.1, 0, 1.1]) {
      const p = F.P(u, 0, 0),
        h = 8 / rows - 0.5;
      lathe(out, 'glass', [p[0], p[2]], [[y, 0.46, 0.46], [y + h * 0.3, 0.32, 0.32], [y + h * 0.85, 0.24, 0.24], [y + h, 0.05, 0.05]], detail === 3 ? 8 : 5, BRONZE, { capBottom: true });
    }
  }
  // The clock hung in the north opening, a face to either side; the astronomical wheel in the south one.
  for (const [G, k] of [[F, 1], [facade([x, z], [0, -1]), -1]]) {
    const n = detail === 3 ? 20 : 10;
    const c = G.P(-6.6 * k, 14.7, half + 0.3);
    for (let i = 0; i < n; i++) {
      const p = (q, d) => G.P(-6.6 * k + 1.85 * Math.cos((q / n) * 6.28318), 14.7 + 1.85 * Math.sin((q / n) * 6.28318), d);
      quad4(out, 'stone', p(i, 0), p(i + 1, 0), p(i + 1, half + 0.28), p(i, half + 0.28), OCHRE);
    }
    if (c) dial(out, G, -6.6 * k, 14.7, 1.8, half + 0.3, detail, { face: WHITE, gilt: DARK, slot: 'glass' });
    ring(out, G, 6.3 * k, 14.6, 1.5, 0.1, detail === 3 ? 18 : 8, 0.22, BRONZE, 'glass');
    if (detail === 3)
      for (let i = 0; i < 6; i++) {
        const q = (i / 6) * Math.PI;
        strip(out, 'glass', G, [6.3 * k - 1.45 * Math.cos(q), 14.6 - 1.45 * Math.sin(q)], [6.3 * k + 1.45 * Math.cos(q), 14.6 + 1.45 * Math.sin(q)], 0.12, 0.12, BRONZE);
      }
  }
  // The sundial and calendar slabs leaning off either arm.
  for (const s of [-1, 1]) {
    const a = s * 11.2,
      b = s * 12.4;
    const q = (u, y, d) => F.P(u + (s * (y - 14)) / 5, y, d);
    quad4(out, 'stone', q(b, 12.2, -2.2), q(b, 12.2, 2.2), q(b, 17.6, 2.2), q(b, 17.6, -2.2), WHITE);
    quad4(out, 'stone', q(b - s * 0.5, 12.2, -2.2), q(b - s * 0.5, 12.2, 2.2), q(b - s * 0.5, 17.6, 2.2), q(b - s * 0.5, 17.6, -2.2), CREAMED);
    for (const d of [-2.2, 2.2]) quad4(out, 'stone', q(b, 12.2, d), q(b - s * 0.5, 12.2, d), q(b - s * 0.5, 17.6, d), q(b, 17.6, d), CREAMED);
    for (const y of [12.2, 17.6]) quad4(out, 'stone', q(b, y, -2.2), q(b - s * 0.5, y, -2.2), q(b - s * 0.5, y, 2.2), q(b, y, 2.2), CREAMED);
    fbox(out, 'stone', F, Math.min(a, b), Math.max(a, b), 13.4, 15.4, -0.6, 0.6, CREAMED, { bottom: true });
  }
  // The round stage with the figures of the apparitions, its pillar and the relief under it.
  const n = detail === 3 ? 28 : 14;
  lathe(out, 'stone', [x, z], [[5.4, 4.5, 4.5], [5.7, 5, 5], [6.4, 5, 5]], n, CREAMED, { capBottom: true });
  lathe(out, 'red', [x, z], [[6.4, 4.7, 4.7], [8.9, 4.7, 4.7]], n, BRICK);
  lathe(out, 'stone', [x, z], [[8.9, 5, 5], [9.7, 5, 5]], n, CREAMED, { capBottom: true });
  box(-1.7, 1.7, 9.7, 11.4, 1.6);
  box(-2.1, 2.1, -0.3, 5.4, 1.9);
  for (const d of [1.95, -1.95]) {
    flat(out, 'trim', F, -1.75, 1.75, 0.9, 4.6, d, SHADE);
    if (detail === 3) ring(out, F, 0, 2.75, 1.5, d + Math.sign(d) * 0.05, 14, 0.3, PALE, 'trim');
  }
  // The dark basin round its foot.
  for (const [a, b, c, d] of [[-17, 12.2, 9.4, 10], [-17, 12.2, -10, -9.4], [-17, -16.4, -9.4, 9.4], [11.6, 12.2, -9.4, 9.4]]) fbox(out, 'stone', F, a, b, 0, 0.7, c, d, CROWN);
  quad4(out, 'glass', F.P(-16.4, 0.45, 9.4), F.P(11.6, 0.45, 9.4), F.P(11.6, 0.45, -9.4), F.P(-16.4, 0.45, -9.4), rgb('4a5a5c'));
}

/** A Norfolk pine: tiers of drooping branches. */
function pine(out, [x, z], h, detail) {
  const m = [2, 3, 5, 9][detail],
    n = [4, 5, 6, 8][detail];
  lathe(out, 'trim', [x, z], [[-0.1, 0.35, 0.35], [h * 0.16, 0.3, 0.3]], detail > 1 ? 5 : 3, TRUNK, { capTop: false });
  for (let j = 0; j < m; j++) {
    const t = j / m,
      y = h * (0.1 + 0.86 * t),
      r = h * 0.17 * (1 - t) ** 0.8 + 0.25;
    lathe(out, 'trim', [x, z], [[y, r, r], [y + (h * 1.5) / m, 0, 0]], n, j % 2 ? PINE : LEAF[1], { capBottom: detail > 1, rotation: j * 0.5 });
  }
}

/** A round-headed tree. */
function shade(out, [x, z], h, r, detail, k = 0) {
  if (detail > 1) lathe(out, 'trim', [x, z], [[-0.1, 0.22, 0.22], [h * 0.45, 0.16, 0.16]], 5, TRUNK, { capTop: false });
  const n = [4, 5, 7, 9][detail];
  lathe(out, 'trim', [x, z], [[h * 0.32, r * 0.55, r * 0.55], [h * 0.55, r, r], [h * 0.82, r * 0.72, r * 0.72], [h, r * 0.12, r * 0.12]], n, LEAF[k % 3], { capBottom: detail > 1, rotation: k });
}

/** The double row of clipped laurels along the avenue: a loaf of leaves on trunks. */
function hedge(out, a, b, detail) {
  const z = 104.8,
    w = 5.2,
    n = Math.max(1, Math.round((b - a) / [90, 40, 9, 4.6][detail]));
  const prof = detail > 1 ? [[-w, 2.6], [-w - 0.5, 5], [-w + 0.6, 7.4], [-1.8, 8.5], [1.8, 8.5], [w - 0.6, 7.4], [w + 0.5, 5], [w, 2.6]] : [[-w, detail ? 2.2 : 0], [-w, 7.4], [w, 7.4], [w, detail ? 2.2 : 0]];
  const wob = (i, j) => (detail > 1 && i > 0 && i < n ? 0.42 * Math.sin(i * 2.4 + j * 1.7) : 0);
  const p = (i, j) => [a + ((b - a) * i) / n, prof[j][1] + wob(i, j + 3), z + prof[j][0] + wob(i, j)];
  for (let i = 0; i < n; i++)
    for (let j = 0; j + 1 < prof.length; j++) {
      tri(out, 'trim', p(i, j), p(i + 1, j), p(i + 1, j + 1), LEAF[(i + j) % 3]);
      tri(out, 'trim', p(i, j), p(i + 1, j + 1), p(i, j + 1), LEAF[(i + j) % 3]);
    }
  for (const i of [0, n]) fan(out, 'trim', prof.map((_, j) => p(i, j)), LEAF[1]);
  if (detail < 2) return;
  for (let i = 0; i < n; i++) quad4(out, 'trim', p(i, 0), p(i, prof.length - 1), p(i + 1, prof.length - 1), p(i + 1, 0), PINE);
  const m = Math.round((b - a) / (detail === 3 ? 7 : 14));
  for (let i = 0; i < m; i++) for (const s of [-2.9, 2.9]) lathe(out, 'trim', [a + ((i + 0.5) * (b - a)) / m, z + s], [[-0.1, 0.2, 0.2], [2.9, 0.16, 0.16]], detail === 3 ? 5 : 3, TRUNK, { capTop: false });
}

/** The paving of the precinct: pale squares ruled by darker bands. */
function paving(out, detail) {
  if (detail < 2) {
    const [x0, z0, x1, z1] = [-140, -22, 141, 127];
    quad4(out, 'paving', [x0, 0.05, z1], [x1, 0.05, z1], [x1, 0.05, z0], [x0, 0.05, z0], PAVE[1]);
    quad4(out, 'paving', [x0, 0.05, z0], [-15.5, 0.05, z0], [-15.5, 0.05, -74], [x0, 0.05, -74], PAVE[1]);
    return;
  }
  const lay = (x0, z0, x1, z1) => {
    const nx = Math.max(1, Math.round((x1 - x0) / (detail === 3 ? 14 : 40))),
      nz = Math.max(1, Math.round((z1 - z0) / (detail === 3 ? 14 : 40)));
    for (let i = 0; i < nx; i++)
      for (let j = 0; j < nz; j++) {
        const a = x0 + ((x1 - x0) * i) / nx,
          b = x0 + ((x1 - x0) * (i + 1)) / nx,
          c = z0 + ((z1 - z0) * j) / nz,
          d = z0 + ((z1 - z0) * (j + 1)) / nz;
        quad4(out, 'paving', [a, 0.05, d], [b, 0.05, d], [b, 0.05, c], [a, 0.05, c], PAVE[(i * 2 + j * 3 + ((i * j) % 3)) % 3]);
      }
    for (let i = 1; i < nx; i++) {
      const x = x0 + ((x1 - x0) * i) / nx;
      quad4(out, 'paving', [x - 0.7, 0.09, z1], [x + 0.7, 0.09, z1], [x + 0.7, 0.09, z0], [x - 0.7, 0.09, z0], BANDS);
    }
    for (let j = 1; j < nz; j++) {
      const z = z0 + ((z1 - z0) * j) / nz;
      quad4(out, 'paving', [x0, 0.12, z + 0.7], [x1, 0.12, z + 0.7], [x1, 0.12, z - 0.7], [x0, 0.12, z - 0.7], BANDS);
    }
  };
  lay(-140, -22, 141, 127);
  lay(-140, -74, -15.8, -22);
  for (const [x0, z0, x1, z1] of [[18.8, -54, 28.8, -22], [42, -88, 57, -58], [68, -90, 83, -56]]) quad4(out, 'paving', [x0, 0.05, z1], [x1, 0.05, z1], [x1, 0.05, z0], [x0, 0.05, z0], PAVE[0]);
}

const PINES = [[-125.9, 62.6, 22], [-122.6, 76.3, 24], [-131, 40, 13], [-96.3, -42.7, 21], [-41, -31, 23], [-29, -33.5, 17], [-111, 87, 17]];
const SHADES = [[-128, 88, 9, 4.2], [-117, 97, 8, 4], [-134, 74, 7, 3.4], [-104, 104, 9, 4], [-134, 102, 9, 4.4], [-121, 106, 8, 3.8], [-134, 8, 8, 3.8], [-131, -8, 7, 3.4], [-36, -36.5, 8, 3.6], [-24, -28, 7, 3.2], [-23, -60, 6, 2.8], [-22, -68, 7, 3]];

/** The two rows of little trees between the hedge and the planted buildings. */
const STREET = [-116, -97, -81, -61, -39, 32, 51, 70, 89, 108, 128];

/**
 * One of the two low buildings along the avenue: a white strip six metres deep whose planted roof slopes from
 * 3.1 m on the atrium's side to a white parapet over the street, with a bed of red leaves at the end by the
 * gate and a grass verge behind a dark red wall at the foot. Its walls go down to the lower street.
 */
function terrace(out, a, b, q, detail) {
  const [z0, z1, h, k, low] = [121, 127, 3.1, 2.35, -2.6];
  const top = (x, z, up = 0) => [x, h + ((k - h) * (z - z0)) / (z1 - z0) + up, z];
  const wall = (p, r, y, Y, color = WHITE) => quad4(out, 'stone', [p[0], y, p[1]], [r[0], y, r[1]], [r[0], Y[1], r[1]], [p[0], Y[0], p[1]], color);
  wall([b, z0], [a, z0], low, [h, h]);
  wall([a, z1], [b, z1], low, [k, k]);
  wall([a, z0], [a, z1], low, [h, k]);
  wall([b, z1], [b, z0], low, [k, h]);
  // The planted roof between its copings: grass, and the bed of red leaves at the gate's end.
  const e = q > 0 ? b : a,
    m = e - q * 14;
  const slope = (x0, x1, c, d, up, color, slot = 'trim') => quad4(out, slot, top(x0, d, up), top(x1, d, up), top(x1, c, up), top(x0, c, up), color);
  if (detail < 2) {
    slope(Math.min(m, q > 0 ? a : b), Math.max(m, q > 0 ? a : b), z0, z1, 0.02, LAWN[0]);
    slope(Math.min(m, e), Math.max(m, e), z0, z1, 0.02, BED);
    return;
  }
  const n = detail === 3 ? 12 : 5,
    far = q > 0 ? a : b;
  for (let i = 0; i < n; i++) {
    const [u, v] = [far + ((m - far) * i) / n, far + ((m - far) * (i + 1)) / n];
    slope(Math.min(u, v), Math.max(u, v), z0, z1, 0.02, LAWN[(i * 2) % 3]);
  }
  slope(Math.min(m, e), Math.max(m, e), z0, z1, 0.02, BED);
  for (const [c, d, y, color] of [[z0 - 0.12, z0 + 0.18, 0.1, GAP], [z1 - 0.3, z1 + 0.1, 0.45, WHITE]]) {
    const [y0, y1] = [top(0, c)[1], top(0, d)[1]];
    abox(out, 'stone', [a - 0.1, Math.min(y0, y1) - 0.25, c], [b + 0.1, Math.max(y0, y1) + y, d], color, { bottom: true });
  }
  if (detail === 3)
    // Low green rows in the red bed, where letters are planted.
    for (let i = 0; i < 4; i++) for (const [c, d] of [[z0 + 1.2, z0 + 1.7], [z0 + 3.6, z0 + 4.1]]) {
      const x = e - q * (2.4 + i * 2.7);
      slope(x - 0.9, x + 0.9, c, d, 0.1, LEAF[i % 3]);
    }
  // Shutters towards the atrium.
  const F = facade([(a + b) / 2, z0], [-1, 0]),
    w = (b - a) / 2,
    doors = Math.round((b - a) / 9);
  for (let i = 0; i < doors; i++) {
    const u = -w + ((i + 0.5) * 2 * w) / doors;
    flat(out, 'glass', F, u - 1.5, u + 1.5, 0.06, 2.35, 0.03, i % 3 ? SASH : GAP);
    if (detail === 3) fbox(out, 'stone', F, u - 1.7, u + 1.7, 2.35, 2.6, 0, 0.3, SHADE, { bottom: true });
  }
  // The verge and its dark red wall over the street.
  quad4(out, 'trim', [a, 0.14, 128.7], [b, 0.14, 128.7], [b, 0.4, z1], [a, 0.4, z1], LAWN[1]);
  abox(out, 'red', [a, low, 128.7], [b, 0.55, 129], RED, { bottom: false });
}

/** The way in from the avenue: beds of red leaves with rails on either side of a widening ramp, trees and lamps. */
function gate(out, detail) {
  for (const [ring, a, b] of [
    [[[-12.6, 127], [-6.9 - 4.1, 127], [-5.5, 102.2], [-12.1, 102.2]], [-5.5, 102.2], [-11, 127]],
    [[[13, 127], [15.9, 127], [14.9, 102.2], [8.4, 102.2]], [8.4, 102.2], [13, 127]],
  ]) {
    extrude(out, 'stone', ring, 0, 0.4, SHADE, { top: false, bottom: false });
    fan(out, 'trim', ring.map(([x, z]) => [x, 0.4, z]), BED);
    const n = detail === 3 ? 9 : 3;
    const at = (i) => [a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n];
    for (let i = 0; i <= n; i++) limb(out, 'glass', [at(i)[0], 0.4, at(i)[1]], [at(i)[0], 1.35, at(i)[1]], 0.05, 0.05, 3, GAP);
    for (const y of [0.85, 1.35]) limb(out, 'glass', [a[0], y, a[1]], [b[0], y, b[1]], 0.045, 0.045, 3, GAP);
  }
  for (const [i, x] of STREET.entries()) {
    shade(out, [x, 116.8], 5.6 + (i % 3) * 0.5, 2.9 + (i % 2) * 0.4, detail, i);
    if (detail < 3) continue;
    limb(out, 'glass', [x + 7, 0, 118], [x + 7, 6, 118], 0.09, 0.07, 4, GAP);
    for (const s of [-1, 1]) fbox(out, 'glass', facade([x + 7, 118], [1, 0]), s * 0.9 - 0.45, s * 0.9 + 0.45, 5.9, 6.05, -0.15, 0.15, ROOF, { bottom: true });
  }
}

/** The stations of the cross along the hedge: grey blocks with a cross on each. */
function stations(out, detail) {
  for (let i = 0; i < 14; i++) {
    const x = i < 7 ? -100 + i * 13 : 32 + (i - 7) * 15,
      z = 97.2;
    abox(out, 'stone', [x - 0.8, 0, z - 0.45], [x + 0.8, 2.1, z + 0.45], ROOF, { bottom: false });
    const F = facade([x, z], [-1, 0]);
    fbox(out, 'stone', F, -0.12, 0.12, 2.1, 4, -0.12, 0.12, CONC);
    fbox(out, 'stone', F, -0.6, 0.6, 3.1, 3.34, -0.12, 0.12, CONC, { bottom: true });
    if (detail === 3) flat(out, 'glass', F, -0.55, 0.55, 0.7, 1.7, 0.47, BRONZE);
  }
}

function garden(out, detail) {
  hedge(out, -107, -13, detail);
  hedge(out, 23, 141, detail);
  for (const [x, z, h] of PINES) pine(out, [x, z], h, detail);
  if (detail) for (const [i, [x, z, h, r]] of SHADES.entries()) shade(out, [x, z], h, r, detail, i);
  if (detail < 2) return;
  // Lamp masts, flagpoles by the hedge and the small gate house.
  for (const [x, z] of [[-60, 97], [16, 40], [70, 82], [70, 4], [128, 60], [-98, -58]]) {
    limb(out, 'glass', [x, 0, z], [x, 17, z], 0.17, 0.1, detail === 3 ? 6 : 3, GAP);
    lathe(out, 'glass', [x, z], [[16.8, 0.3, 0.3], [17.3, 1.1, 1.1], [17.6, 1.1, 1.1]], detail === 3 ? 8 : 4, ROOF, { capBottom: true });
  }
  for (let i = 0; i < (detail === 3 ? 9 : 4); i++) limb(out, 'glass', [-84 + i * (detail === 3 ? 7 : 16), 0, 96.5], [-84 + i * (detail === 3 ? 7 : 16), 11, 96.5], 0.08, 0.05, 4, ROOF);
  stations(out, detail);
  gate(out, detail);
  abox(out, 'stone', [-119, -0.1, 82], [-112.6, 3.2, 87], OCHRE, { bottom: false });
  hip(out, 'copper', [-119.3, 81.7, -112.3, 87.3], 3.2, [-117, 84.4, -114.6, 84.6], 4.4, REDROOF);
  // The sacristy's low wing against the back of the drum.
  abox(out, 'red', [-139, -0.1, 18], [-129.4, 4, 38], BRICK, { bottom: false });
  abox(out, 'copper', [-139.4, 4, 17.6], [-129, 4.3, 38.4], REDROOF);
  // Lawn and rocks between the old basilica and the open ground west of it.
  quad4(out, 'paving', [-31, 0.16, -26], [-20, 0.16, -26], [-20, 0.16, -72], [-31, 0.16, -72], LEAF[0]);
}

function build(out, detail) {
  paving(out, detail);
  for (const [a, b, q] of [[-121, -19.5, 1], [22, 126, -1]]) terrace(out, a, b, q, detail);
  newBasilica(out, detail);
  oldBasilica(out, detail);
  parish(out, detail);
  convent(out, detail);
  museum(out, detail);
  baptistery(out, detail);
  carillon(out, detail);
  garden(out, detail);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles, ground: ['paving'] }), { over: OVER });
const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export { raw };
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
