/**
 * National Palace of Mexico (Palacio Nacional), the east side of the Zocalo, Mexico City.
 *
 * The seat of the presidency since the viceroys: a front 202 m long of pale quarry stone and dark red
 * tezontle in three storeys (the arcaded top one of 1926), with a tower at either end and three portals
 * under curved gables, the middle one with Hidalgo's bell and the flag. Behind it lie the arcaded Patio
 * Central with its fountain of Pegasus, the Patio de Honor, the courts of the Patios Marianos, the round
 * end of the old Chamber of Deputies, the Empress's chapel and the garden, all inside one block.
 *
 * Frame: the origin lies between the Patio Central and the garden, +X east (6.3 degrees south of it), +Z
 * south along the front; the front faces -X. Y = 0 is the level pavement of the Zocalo, 2,241 m in the
 * World. The plan is OpenStreetMap's; bays and heights are read from photographs of the front, fitted to
 * its mapped length.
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
  pointedArch,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.94 },
  red: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.96 },
  trim: { slot: 'trim', graph: 'stone_limestone', roughness: 0.92 },
  deck: { slot: 'roof', graph: 'concrete_plain', roughness: 0.95 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.4 },
  leaf: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.95 },
};

const STONE = rgb('b9ab92'),
  PALE = rgb('c4b79f'),
  SHADE = rgb('8d8371'),
  PLINTH = rgb('6b665f');
const TEZONTLE = rgb('7b443b'),
  ORANGE = rgb('b9603f'),
  OCHRE = rgb('d6bf82');
const ROOF = rgb('a4988a'),
  PAVE = rgb('8f8a82'),
  LINE = rgb('c9c3b6'),
  WALK = rgb('9c968c');
const GLASS = rgb('4a545a'),
  SASH = rgb('8a5b41'),
  DOOR = rgb('9a5a2c'),
  DARK = rgb('3a332e'),
  IRON = rgb('3b3a38'),
  GILT = rgb('b0924d'),
  BRONZE = rgb('4f5a4e'),
  CANOPY = rgb('b9c3c6');
const AWNING = rgb('8f2430'),
  LAWN = rgb('6d8a4a'),
  LEAF = rgb('5d7b3d'),
  PALM = rgb('6f8f4c'),
  TRUNK = rgb('75614c'),
  SAND = rgb('b7a582'),
  FLAG = [rgb('1c6b45'), rgb('eeeeea'), rgb('c0282f')];
const OVER = ['stone', 'red', 'deck', 'trim', 'glass', 'leaf'];

const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);

/** An arched opening's outline from its left foot over the head to its right foot, as [u, y]. */
function arch({ u = 0, half, low, spring, rise, round }, steps) {
  const head = round ? roundArch(half, steps * 2) : pointedArch(half, rise ?? half * 1.4, steps);
  const top = head.map(([a, y]) => [u + a, spring + y]);
  return spring - low < 1e-3 ? top : [[u - half, low], ...top, [u + half, low]];
}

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

/** A wall with round-headed openings through it: its face, the soffits, and nothing behind. */
function arcade(out, slot, F, u0, u1, y0, y1, arches, d, depth, steps, color, inside = color) {
  let at = u0;
  for (const { u, half, spring } of arches) {
    flat(out, slot, F, at, u - half, y0, y1, d, color);
    const p = arch({ u, half, low: y0, spring, round: true }, steps);
    for (let i = 0; i + 1 < p.length; i++) if (p[i + 1][0] - p[i][0] > 1e-6) quad4(out, slot, F.P(...p[i], d), F.P(...p[i + 1], d), F.P(p[i + 1][0], y1, d), F.P(p[i][0], y1, d), color);
    reveal(out, slot, F, p, p, d, d - depth, inside);
    at = u + half;
  }
  flat(out, slot, F, at, u1, y0, y1, d, color);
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

/** An ellipsoid: heads, haunches, balls. */
function ball(out, slot, [x, y, z], [rx, ry, rz], n, m, color) {
  const layers = Array.from({ length: m }, (_, i) => {
    const t = -Math.PI / 2 + (Math.PI * i) / (m - 1);
    return [y + ry * Math.sin(t), Math.max(0, rx * Math.cos(t)), Math.max(0, rz * Math.cos(t))];
  });
  layers[0][1] = layers[0][2] = layers[m - 1][1] = layers[m - 1][2] = 0;
  lathe(out, slot, [x, z], layers, n, color, { capTop: false });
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
const grow = ([x0, z0, x1, z1], g, h = g) => [x0 - g, z0 - h, x1 + g, z1 + h];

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

/** A place to model in: [right, up, ahead] in units of `h`, turned to `heading` (degrees, 0 = towards +Z, 90 = +X). */
const stand = ([x, z], y, h, heading = 0) => {
  const a = (heading * Math.PI) / 180,
    s = Math.sin(a),
    c = Math.cos(a);
  return (p) => [x + h * (-p[0] * c + p[2] * s), y + h * p[1], z + h * (p[0] * s + p[2] * c)];
};

const POSE = { lf: [-0.07, 0, 0.02], lk: [-0.065, 0.26, 0.02], rf: [0.07, 0, 0], rk: [0.065, 0.26, 0.03], hip: [0, 0.5, 0], neck: [0, 0.83, 0], le: [-0.17, 0.62, 0], lh: [-0.15, 0.46, 0.06], re: [0.17, 0.62, 0], rh: [0.15, 0.46, 0.06] };

/** A horse standing `h` at the withers, its body tilted up by `rear` degrees. */
function horse(out, slot, [x, z], y, h, heading, rear, color, detail) {
  const at0 = stand([x, z], y, h, heading),
    t = (rear * Math.PI) / 180,
    n = [3, 4, 5, 8][detail];
  // Everything but the hind legs turns about the hocks' line.
  const at = ([a, b, c]) => { const u = c + 0.42, v = b - 0.62; return at0([a, 0.62 + v * Math.cos(t) + u * Math.sin(t), -0.42 + u * Math.cos(t) - v * Math.sin(t)]); };
  const p = (a, b, ra, rb, f = at, g = at) => limb(out, slot, f(a), g(b), ra * h, rb * h, n, color);
  p([0, 0.78, -0.5], [0, 0.76, 0.05], 0.2, 0.19);
  p([0, 0.76, 0.05], [0, 0.8, 0.4], 0.19, 0.17);
  p([0, 0.82, 0.3], [0, 1.22, 0.62], 0.16, 0.09);
  p([0, 1.27, 0.54], rear > 5 ? [0, 0.92, 0.72] : [0, 1.02, 0.86], 0.09, 0.05);
  if (detail > 2) for (const s of [-0.05, 0.05]) p([s, 1.3, 0.5], [s * 1.2, 1.4, 0.5], 0.03, 0.01);
  if (detail > 1) p([0, 1.24, 0.5], [0, 0.96, 0.26], 0.05, 0.03);
  for (const s of [-0.1, 0.1]) {
    p([s, 0, -0.42], [s, 0.36, -0.52], 0.035, 0.05, at0, at0);
    p([s, 0.36, -0.52], [s, 0.72, -0.42], 0.05, 0.11, at0, at);
    const lift = rear > 5 ? 0.3 : 0;
    p([s, 0.7, 0.34], [s, 0.4, 0.34 + lift * 0.8], 0.08, 0.045);
    p([s, 0.4, 0.34 + lift * 0.8], [s, lift ? 0.16 : 0, 0.34 + lift * 0.3], 0.045, 0.035);
  }
  p([0, 0.88, -0.66], [0, 0.4, -0.78], 0.06, 0.03);
}

/** Heights of the front: balcony floor, string course, cornice, parapet and roof. */
const BALCONY = 7.2,
  STRING = 13.1,
  CORNICE = 17.8,
  TOP = 19,
  ROOFTOP = 17.6;

/** The four street fronts; on the Zocalo front u is z, on the others x or -z. */
const ZOCALO = facade([-66.9, 0], [0, 1]);
const SOUTH = facade([0, 90.3], [1, 0]);
const NORTH = facade([0, -104.9], [-1, 0]);
const EAST = facade([133.4, 0], [0, -1]);
/** From metres along the front, measured from its north corner, to z. */
const along = (u) => -108.6 + 1.005 * u;

/** The bays of the Zocalo front in those metres, read from the photographs. */
const PORTALS = [
  { u: 33.9, half: 4.8 },
  { u: 107, half: 5.2, middle: true },
  { u: 167.7, half: 4.9 },
];
const TOWERS = [4.9, 196.4];
const PAIRS = [
  ...[176.4, 180.4, 184, 187.6].map((u) => 201.3 - u),
  40.9, 44.3, 47.7, 51.2, 54.8, 58.4, 62, 65.7, 69.4, 73.1, 76.9, 80.7, 84.7, 88.6, 92.5, 96.5,
  ...Array.from({ length: 11 }, (_, k) => 117 + 4.02 * k),
  176.4, 180.4, 184, 187.6,
];
const DOORS = [
  12.4, 16.2, 21.8, 25.5, 41.3, 45.4, 48.8, 52.2, 55.7, 59.2, 62.8, 66.4, 70.1, 73.8, 77.4, 80.9, 84.5, 88.2, 91.9, 95.8, 99.7, 114.9, 120.8, 124,
  127.3, 133.2, 137.8, 141.7, 145.7, 149.7, 153.1, 156.4, 160.2, 175.8, 179.5, 185.1, 188.9,
];
const LOWS = [12.4, 16.2, 21.8, 25.5, 41.3, 45.4, 52.3, 59.2, 66.3, 73.8, 80.8, 88.3, 95.9, 117.9, 124.2, 130.7, 137.8, 145.6, 151, 156.3, 160.2, 175.7, 179.5, 185.1, 188.9];

/** A sloping awning over a balcony window. */
function awning(out, F, u, half, y, d, detail) {
  const lo = y - 1.75,
    D = d + 1.05;
  quad4(out, 'leaf', F.P(u - half, lo, D), F.P(u + half, lo, D), F.P(u + half, y, d), F.P(u - half, y, d), AWNING);
  if (detail < 3) return;
  tri(out, 'leaf', F.P(u - half, lo, d), F.P(u - half, lo, D), F.P(u - half, y, d), AWNING);
  tri(out, 'leaf', F.P(u + half, lo, D), F.P(u + half, lo, d), F.P(u + half, y, d), AWNING);
}

/** A balcony: its stone slab on a moulding and an iron rail. */
function balcony(out, F, a, b, y, d, detail, { color = IRON, depth = 0.95, slot = 'glass' } = {}) {
  fbox(out, 'trim', F, a, b, y - 0.28, y, d - 0.05, d + depth, SHADE, { bottom: true });
  if (detail < 3) return flat(out, slot, F, a, b, y, y + 0.95, d + depth - 0.04, color);
  const rail = (F2, u0, u1, e) => {
    for (const h of [0.08, 0.95]) fbox(out, slot, F2, u0, u1, y + h - 0.03, y + h + 0.03, e - 0.03, e + 0.03, color, { bottom: true });
    const n = Math.max(1, Math.round((u1 - u0) / 0.36));
    for (let i = 0; i <= n; i++) {
      const u = u0 + ((u1 - u0) * i) / n,
        w = i % 6 ? 0.018 : 0.04;
      flat(out, slot, F2, u - w, u + w, y + 0.05, y + 0.95, e, color);
    }
  };
  rail(F, a + 0.03, b - 0.03, d + depth - 0.06);
}

/** A tall window onto a balcony in its stone frame, with or without an awning. */
function balconied(out, F, u, detail, { shade = false, y = BALCONY, top = 3.5, d = 0, half = 0.8, w = 1.5 } = {}) {
  if (detail === 1) {
    flat(out, 'trim', F, u - w, u + w, y, y + top + 1.3, d + 0.08, PALE);
    return flat(out, shade ? 'leaf' : 'glass', F, u - half, u + half, y + (shade ? 1.6 : 0.1), y + top, d + 0.16, shade ? AWNING : GLASS);
  }
  if (detail === 3) course(out, F, u - w, u + w, y, y + top + 1.1, d + 0.1);
  else flat(out, 'trim', F, u - w, u + w, y, y + top + 1.1, d + 0.1, PALE);
  win(out, F, u, { low: y + 0.05, top: y + top, half, frame: 0.3, proud: 0.12, sill: false, bars: [1, 3] }, detail, d + 0.1);
  if (detail === 3) {
    course(out, F, u - w - 0.12, u + w + 0.12, y + top + 1.1, y + top + 1.32, d + 0.34);
    for (const s of [-1, 1]) rib(out, 'trim', F, u + s * (w - 0.18) - 0.16, u + s * (w - 0.18) + 0.16, y, y + top + 1.1, d + 0.1, d + 0.17, PALE);
  } else flat(out, 'trim', F, u - w - 0.12, u + w + 0.12, y + top + 1.05, y + top + 1.3, d + 0.24, SHADE);
  if (shade) awning(out, F, u, half + 0.12, y + top + 0.05, d + 0.26, detail);
}

/** The two storeys of small windows in the ground floor. */
function lower(out, F, u, detail, d = 0) {
  win(out, F, u, { low: 3.3, top: 5.5, half: 0.72, frame: detail > 1 ? 0.34 : 0, proud: 0.14, bars: [1, 2] }, detail, d);
  if (detail > 1) {
    win(out, F, u, { low: 1.05, top: 2.05, half: 0.46, frame: 0, sill: false, bars: [1, 1] }, detail, d);
    if (detail === 3) course(out, F, u - 1.35, u + 1.35, 2.72, 2.98, d + 0.34);
  }
}

/** A stone finial of the parapet. */
function finial(out, [x, z], y, h, detail, color = SHADE) {
  if (detail === 3) lathe(out, 'trim', [x, z], [[y, 0.26, 0.26], [y + h * 0.5, 0.19, 0.19], [y + h * 0.56, 0.3, 0.3], [y + h, 0, 0]], 4, color);
  else lathe(out, 'trim', [x, z], [[y, 0.34, 0.34], [y + h, 0, 0]], 4, color, { capTop: false });
}

/** String courses, cornice and parapet with its finials along a front from a to b. */
function mouldings(out, F, a, b, detail) {
  if (detail < 2) {
    flat(out, 'trim', F, a, b, CORNICE - 0.1, TOP, 0.12, PALE);
    if (detail) flat(out, 'trim', F, a, b, STRING, STRING + 1.2, 0.05, PALE);
    return;
  }
  const n = detail === 3 ? 3 : 1;
  cornice(out, F, a, b, STRING - 0.3, STRING + 0.25, 0.45, n, { blocks: 0 });
  flat(out, 'trim', F, a, b, STRING + 0.25, STRING + 1.35, 0.05, PALE);
  course(out, F, a, b, STRING + 1.35, STRING + 1.55, 0.2);
  course(out, F, a, b, BALCONY - 0.55, BALCONY - 0.28, 0.2);
  cornice(out, F, a, b, CORNICE - 0.35, CORNICE + 0.3, 0.55, n, { blocks: 0 });
  fbox(out, 'trim', F, a, b, CORNICE + 0.3, TOP, -0.45, 0.08, PALE);
  const k = Math.round((b - a) / (detail === 3 ? 1.75 : 3.5));
  for (let i = 0; i < k; i++) {
    const [x, , z] = F.P(a + ((b - a) * (i + 0.5)) / k, 0, -0.18);
    finial(out, [x, z], TOP, 1.35, detail);
  }
}

/** A portal of the Zocalo front: a tall bay of carved stone under a curved gable. */
function portal(out, F, { u: at, half: w, middle }, detail) {
  const u = along(at),
    d = 0.35;
  fbox(out, 'stone', F, u - w, u + w, -0.3, TOP, -1, d, STONE);
  // The gable, half its outline from the foot of its volute to the top.
  const HALF = middle
    ? [[w + 1.3, 19.2], [w + 0.6, 19.6], [w - 0.4, 20.6], [w - 0.9, 21.6], [3.9, 21.9], [3, 22.7], [2.2, 24], [1.65, 25], [1.65, 26.2], [2, 26.4], [2, 27], [1, 27.45], [0, 27.6]]
    : [[w + 1, 19.2], [w + 0.5, 19.5], [w - 0.6, 20.2], [3.9, 21], [2.9, 21.3], [2.5, 21.8], [1.6, 22.2], [1.1, 22.8], [0, 23]];
  const pts = detail > 1 ? HALF : HALF.filter((_, i) => i % 3 === 0 || i === HALF.length - 1);
  for (const s of [-1, 1])
    for (let i = 0; i + 1 < pts.length; i++) {
      const [a, y] = pts[i],
        [b, Y] = pts[i + 1];
      // Upright strips between the outline and the parapet; front and back, and the coping.
      for (const e of [d, -0.75]) quad4(out, 'trim', F.P(u + s * a, TOP - 0.3, e), F.P(u + s * b, TOP - 0.3, e), F.P(u + s * b, Y, e), F.P(u + s * a, y, e), STONE);
      if (detail) quad4(out, 'trim', F.P(u + s * a, y, d + (detail > 1 ? 0.16 : 0)), F.P(u + s * b, Y, d + (detail > 1 ? 0.16 : 0)), F.P(u + s * b, Y, -0.8), F.P(u + s * a, y, -0.8), SHADE);
      if (detail === 3) quad4(out, 'trim', F.P(u + s * a, y - 0.22, d + 0.16), F.P(u + s * b, Y - 0.22, d + 0.16), F.P(u + s * b, Y, d + 0.16), F.P(u + s * a, y, d + 0.16), SHADE);
    }
  const pole = F.P(u, 0, -0.3);
  if (middle) {
    lathe(out, 'glass', [pole[0], pole[2]], [[27.4, 0.13, 0.13], [40.4, 0.07, 0.07]], detail > 1 ? 5 : 3, IRON);
    const f = facade([pole[0], pole[2]], [0.45, 0.89]);
    FLAG.forEach((color, i) => {
      const k = detail > 1 ? 2 : 1;
      for (let j = 0; j < k; j++) {
        const t = (n) => 0.1 + (n * 1.75) / k,
          sag = (n) => 0.18 * Math.sin(n * 1.7);
        const a = t(i * k + j),
          b = t(i * k + j + 1);
        for (const q of [1, -1]) {
          const at0 = (v, y) => f.P(v, y - v * 0.16, sag(v) + q * 0.01);
          quad4(out, 'leaf', at0(a, 36.2), at0(b, 36.2), at0(b, 39.4), at0(a, 39.4), color);
        }
      }
    });
  }
  if (!detail) return;
  // The great door, its bays and the balcony over it.
  const door = middle ? DARK : DOOR;
  flat(out, 'glass', F, u - 1.35, u + 1.35, 0.1, 4.6, d + 0.08, door);
  flat(out, 'leaf', F, u - 0.85, u + 0.85, 9, 11, d + 0.3, AWNING);
  if (detail === 1) return;
  const box = (a, b, y, Y, o, color = PALE) => (detail === 3 ? fbox(out, 'trim', F, u + a, u + b, y, Y, d, d + o, color, { bottom: true }) : flat(out, 'trim', F, u + a, u + b, y, Y, d + o, color));
  if (detail === 3 && !middle) {
    for (const s of [-0.67, 0.67]) for (const [y, Y] of [[0.4, 1.7], [1.9, 3], [3.2, 4.4]]) flat(out, 'glass', F, u + s - 0.5, u + s + 0.5, y, Y, d + 0.1, rgb('84491f'));
  }
  for (const s of [-1, 1]) {
    box(s > 0 ? 1.35 : -2.3, s > 0 ? 2.3 : -1.35, 0, 5.2, 0.28);
    box(s > 0 ? w - 1.6 : -w + 0.1, s > 0 ? w - 0.1 : -w + 1.6, 5.4, BALCONY - 0.3, 0.16);
    box(s > 0 ? w - 1.5 : -w + 0.35, s > 0 ? w - 0.35 : -w + 1.5, 9.6, 11.9, 0.14, SHADE);
    if (detail === 3) {
      // Coat of arms, obelisks on the string course, consoles under the cornice.
      ring(out, F, u + s * (w - 0.95), 10.75, 0.72, d + 0.2, 10, 0.3, PALE);
      for (const v of [2.3, w - 0.5]) fbox(out, 'trim', F, u + s * v - 0.34, u + s * v + 0.34, CORNICE - 1.05, CORNICE - 0.3, d, d + 0.4, SHADE, { bottom: true });
      const [x, , z] = F.P(u + s * (w - 0.45), 0, d + 0.12);
      lathe(out, 'trim', [x, z], [[STRING + 1.5, 0.3, 0.3], [STRING + 2, 0.28, 0.28], [STRING + 3.6, 0, 0]], 4, SHADE);
    }
    win(out, F, u + s * 2.55, { low: 14.8, top: 16.5, half: 0.28, frame: 0.16, bars: [0, 1], sill: false }, detail, d);
    // Sentry boxes beside the door.
    const [x, , z] = F.P(u + s * (w - 0.9), 0, d + 0.5);
    lathe(out, 'stone', [x, z], detail === 3 ? [[-0.2, 0.75, 0.75], [2.25, 0.75, 0.75], [2.35, 0.92, 0.92], [2.9, 0.72, 0.72], [3.35, 0.25, 0.25], [3.7, 0, 0]] : [[-0.2, 0.75, 0.75], [2.3, 0.85, 0.85], [3.6, 0, 0]], detail === 3 ? 8 : 5, STONE);
    if (detail === 3) flat(out, 'glass', F, u + s * (w - 0.9) - 0.16, u + s * (w - 0.9) + 0.16, 1.1, 1.8, d + 1.21, DARK);
    // Finials on the shoulders of the gable.
    const g = F.P(u + s * (middle ? 3.95 : 3.85), 0, -0.2);
    finial(out, [g[0], g[2]], middle ? 21.8 : 20.9, 1.7, detail);
  }
  cornice(out, F, u - w - 0.1, u + w + 0.1, STRING - 0.3, STRING + 0.3, d + 0.5, detail, { blocks: 0 });
  cornice(out, F, u - w - 0.1, u + w + 0.1, CORNICE + 0.35, TOP + 0.15, d + 0.6, detail, { blocks: 0 });
  course(out, F, u - w, u + w, 5.15, 5.4, d + 0.3);
  balconied(out, F, u, detail, { shade: true, d, half: 0.95, w: 1.9, top: 3.7 });
  balcony(out, F, u - 3, u + 3, BALCONY, d, detail, { color: GILT });
  if (middle) {
    // The niche with the bell of Dolores.
    const n = detail === 3 ? 8 : 5,
      p = hole(u, 1.15, 14, 17.3, 1.15, n);
    pane(out, 'trim', F, p, d + 0.04, SHADE);
    band(out, 'trim', F, p, hole(u, 1.5, 14, 17.65, 1.5, n), d + 0.3, PALE);
    if (detail === 3) {
      reveal(out, 'trim', F, p, p, d + 0.3, d + 0.04, PALE);
      for (let i = 1; i < 6; i++) strip(out, 'trim', F, [u, 15.4], [u + 1.05 * Math.cos((i * Math.PI) / 6), 15.9 + 1.2 * Math.sin((i * Math.PI) / 6)], d + 0.07, 0.07, PALE);
    }
    fbox(out, 'trim', F, u - 1.7, u + 1.7, 13.5, 14, d, d + 0.75, PALE, { bottom: true });
    const [x, , z] = F.P(u, 0, d + 0.35);
    lathe(out, 'leaf', [x, z], [[14.35, 0.5, 0.42], [14.6, 0.42, 0.36], [15.3, 0.3, 0.26], [15.55, 0.1, 0.1]], detail === 3 ? 8 : 5, BRONZE);
    if (detail === 3) for (const s of [-1, 1]) figure(out, 'trim', F.P(u + s * 0.85, 0, d + 0.4).filter((_, i) => i !== 1), 14, 1.5, SHADE, 2);
  } else {
    const o = [[-0.45, 14.6], [-0.7, 15], [-0.7, 16], [-0.45, 16.4], [0.45, 16.4], [0.7, 16], [0.7, 15], [0.45, 14.6]];
    pane(out, 'glass', F, o.map(([a, y]) => [u + a, y]), d + 0.05, GLASS);
    const loop = [...o, o[0]],
      grown = loop.map(([a, y]) => [u + a * 1.6, 15.5 + (y - 15.5) * 1.55]);
    band(out, 'trim', F, loop.map(([a, y]) => [u + a, y]), grown, d + 0.22, PALE);
  }
  // Carving in the gable: the eagle's medallion, or a coat of arms.
  const cy = middle ? 22.6 : 20.7;
  if (detail === 3) {
    ring(out, F, u, cy, middle ? 1.15 : 0.95, d + 0.16, 12, 0.35, PALE);
    fbox(out, 'trim', F, u - (middle ? 1.35 : 0.75), u + (middle ? 1.35 : 0.75), middle ? 20.6 : 20, middle ? 24.4 : 21.4, d, d + 0.08, SHADE);
    if (middle) {
      for (const s of [-1, 1]) {
        figure(out, 'trim', F.P(u + s * 1.8, 0, d + 0.25).filter((_, i) => i !== 1), 21.3, 2.2, PALE, 2);
        ring(out, F, u + s * 2.75, 20.9, 0.55, d + 0.12, 9, 0.3, PALE);
      }
      ball(out, 'trim', F.P(u, 22.6, d + 0.16), [0.18, 0.75, 0.75], 8, 6, SHADE);
    } else for (const s of [-1, 1]) for (const v of [1.4, 1.85, 2.3, 2.75]) flat(out, 'glass', F, u + s * v - 0.1, u + s * v + 0.1, 19.75, 20.5, d + 0.02, DARK);
  } else flat(out, 'trim', F, u - 1.2, u + 1.2, cy - 1, cy + 1, d + 0.1, SHADE);
}

/** A corner tower of the front, a little higher than the wings. */
function cornerTower(out, F, u, w, rect, detail, { shade = true } = {}) {
  const [x0, z0, x1, z1] = rect;
  abox(out, 'stone', [x0, -0.3, z0], [x1, 20.2, z1], STONE, { bottom: false });
  if (!detail) return;
  const faces = [facade([x0, (z0 + z1) / 2], [0, 1]), facade([(x0 + x1) / 2, z1], [1, 0]), facade([x1, (z0 + z1) / 2], [0, -1]), facade([(x0 + x1) / 2, z0], [-1, 0])];
  for (const G of faces) {
    const h = Math.abs(G.along[0]) > 0.5 ? (x1 - x0) / 2 : (z1 - z0) / 2;
    if (detail < 2) {
      flat(out, 'trim', G, -h, h, 19.3, 20.2, 0.05, SHADE);
      continue;
    }
    cornice(out, G, -h, h, STRING - 0.3, STRING + 0.3, 0.5, detail, { blocks: 0, ends: 0.8 });
    cornice(out, G, -h, h, CORNICE - 0.3, CORNICE + 0.3, 0.5, detail, { blocks: 0, ends: 0.8 });
    fbox(out, 'trim', G, -h, h, 20.2, 20.7, -0.5, 0.06, PALE);
    // A crest over the middle and finials at the corners.
    fbox(out, 'trim', G, -1.4, 1.4, 20.6, 21.9, -0.5, 0.1, SHADE);
    for (const s of [-1, 0.45, -0.45]) {
      const [x, , z] = G.P(s * (h - 0.3), 0, -0.25);
      finial(out, [x, z], s < -0.9 ? 20.7 : 20.7, s < -0.9 ? 1.9 : 1.2, detail);
    }
    if (detail === 3) ring(out, G, 0, 21.3, 0.45, 0.14, 8, 0.2, PALE);
  }
  if (detail < 2) balconied(out, F, u, detail, { shade });
}

/** The two street faces of a corner tower: a balcony window, one above and the loopholes. */
function towerFace(out, F, u, half, detail, shade = true) {
  if (detail < 2) return;
  balconied(out, F, u, detail, { shade });
  balcony(out, F, u - half - 0.6, u + half + 0.6, BALCONY, 0, detail);
  win(out, F, u, { low: 14.6, top: 16.6, half: 0.75, rise: 0.5, frame: 0.4, bars: [1, 2] }, detail, 0);
  if (detail === 3)
    for (const s of [-1, 1]) for (const y of [1.6, 5]) {
      const o = Array.from({ length: 9 }, (_, i) => [u + s * 1.9 + 0.45 * Math.cos((i * Math.PI) / 4 + 0.39), y + 0.45 * Math.sin((i * Math.PI) / 4 + 0.39)]).reverse();
      pane(out, 'glass', F, o.slice(0, 8), 0.03, DARK);
      band(out, 'trim', F, o, o.map(([a, b]) => [u + s * 1.9 + (a - u - s * 1.9) * 1.7, y + (b - y) * 1.7]), 0.1, PALE);
    }
}

function zocalo(out, detail) {
  const F = ZOCALO;
  // Tezontle between the balcony and the string course, and behind the arcade.
  const spans = [[TOWERS[0] + 4.9, 33.9 - 4.8], [33.9 + 4.8, 107 - 5.2], [107 + 5.2, 167.7 - 4.9], [167.7 + 4.9, TOWERS[1] - 4.9]].map((s) => s.map(along));
  for (const [a, b] of spans) {
    flat(out, 'red', F, a, b, BALCONY, STRING - 0.2, 0.03, TEZONTLE);
    flat(out, 'red', F, a, b, STRING + 1.2, CORNICE, 0.03, TEZONTLE);
    if (!detail) {
      flat(out, 'trim', F, a, b, STRING - 0.2, STRING + 1.2, 0.03, PALE);
      flat(out, 'trim', F, a, b, CORNICE, TOP, 0.03, PALE);
      flat(out, 'glass', F, a + 1, b - 1, STRING + 2, CORNICE - 1.1, 0.08, rgb('75706a'));
      continue;
    }
    mouldings(out, F, a, b, detail);
    flat(out, 'stone', F, a, b, -0.3, 0.8, 0.12, PLINTH);
  }
  for (const p of PORTALS) portal(out, F, p, detail);
  if (!detail) return;
  for (const c of PAIRS) {
    const u = along(c);
    if (detail === 1) {
      flat(out, 'trim', F, u - 1.6, u + 1.6, STRING + 1.2, 16.4, 0.07, PALE);
      for (const s of [-0.87, 0.87]) flat(out, 'glass', F, u + s - 0.6, u + s + 0.6, 14.8, 16.5, 0.12, GLASS);
      continue;
    }
    flat(out, 'trim', F, u - 1.7, u + 1.7, STRING + 1.5, 16, 0.07, PALE);
    for (const s of [-0.87, 0.87]) win(out, F, u + s, { low: 14.75, top: 16.65, half: 0.6, rise: 0.6, frame: 0.27, bars: [1, 2] }, detail, 0.04);
  }
  DOORS.forEach((c, i) => {
    balconied(out, F, along(c), detail, { shade: i % 9 !== 6 });
  });
  // Balconies join two windows, sometimes three.
  if (detail > 1) for (let i = 0; i < DOORS.length; ) {
    let j = i;
    while (j + 1 < DOORS.length && j - i < 1 && DOORS[j + 1] - DOORS[j] < 5) j++;
    balcony(out, F, along(DOORS[i]) - 1.65, along(DOORS[j]) + 1.65, BALCONY, 0, detail);
    i = j + 1;
  }
  for (const c of LOWS) lower(out, F, along(c), detail);
}

/** One of the other street fronts: three storeys of framed windows, red walls between them. */
function street(out, F, a, b, detail, { step = 4.7, doors = [] } = {}) {
  flat(out, 'red', F, a, b, BALCONY, STRING - 0.2, 0.03, TEZONTLE);
  flat(out, 'red', F, a, b, STRING + 0.3, CORNICE, 0.03, TEZONTLE);
  if (!detail) {
    flat(out, 'trim', F, a, b, STRING - 0.2, STRING + 0.3, 0.03, PALE);
    return flat(out, 'trim', F, a, b, CORNICE, TOP, 0.03, PALE);
  }
  if (detail === 1) flat(out, 'trim', F, a, b, CORNICE - 0.1, TOP, 0.12, PALE);
  else {
    cornice(out, F, a, b, STRING - 0.3, STRING + 0.25, 0.4, detail - 1, { blocks: 0 });
    course(out, F, a, b, BALCONY - 0.45, BALCONY - 0.1, 0.2);
    cornice(out, F, a, b, CORNICE - 0.3, CORNICE + 0.3, 0.5, detail - 1, { blocks: 0 });
    fbox(out, 'trim', F, a, b, CORNICE + 0.3, TOP, -0.45, 0.08, PALE);
    const k = Math.round((b - a) / (detail === 3 ? step / 2 : step));
    for (let i = 0; i < k; i++) {
      const [x, , z] = F.P(a + ((b - a) * (i + 0.5)) / k, 0, -0.18);
      finial(out, [x, z], TOP, 1.2, 2);
    }
    flat(out, 'stone', F, a, b, -0.3, 0.8, 0.12, PLINTH);
  }
  const n = Math.round((b - a) / step);
  for (let i = 0; i < n; i++) {
    const u = a + ((b - a) * (i + 0.5)) / n;
    if (detail === 1) {
      flat(out, 'trim', F, u - 1.2, u + 1.2, BALCONY, 11.6, 0.07, PALE);
      flat(out, 'glass', F, u - 0.7, u + 0.7, BALCONY + 0.2, 10.5, 0.14, GLASS);
      flat(out, 'glass', F, u - 0.65, u + 0.65, 14, 16.4, 0.1, GLASS);
      if (i % 2 === 0) flat(out, 'glass', F, u - 0.65, u + 0.65, 3.2, 5.4, 0.1, GLASS);
      continue;
    }
    balconied(out, F, u, Math.min(detail, 2), { w: 1.3, half: 0.72, top: 3.2 });
    if (detail === 3) balcony(out, F, u - 1.3, u + 1.3, BALCONY, 0, 2, { depth: 0.7 });
    else flat(out, 'glass', F, u - 1.3, u + 1.3, BALCONY, BALCONY + 0.95, 0.4, IRON);
    win(out, F, u, { low: 13.9, top: 16.4, half: 0.65, frame: 0.34, bars: [1, 2] }, 2, 0.03);
    if (doors.includes(i)) {
      win(out, F, u, { low: 0, top: 4.4, half: 1.5, rise: detail === 3 ? 1.5 : 0, frame: 0.5, sill: false, bars: [1, 0], glass: DOOR, sash: DARK }, detail, 0);
    } else lower(out, F, u, detail);
  }
}

/** A side of a court in its frame: its facade facing the open, half its length. */
const sides = ([x0, z0, x1, z1]) => [
  [facade([(x0 + x1) / 2, z0], [1, 0]), (x1 - x0) / 2, 'x'],
  [facade([(x0 + x1) / 2, z1], [-1, 0]), (x1 - x0) / 2, 'x'],
  [facade([x0, (z0 + z1) / 2], [0, -1]), (z1 - z0) / 2, 'z'],
  [facade([x1, (z0 + z1) / 2], [0, 1]), (z1 - z0) / 2, 'z'],
];
const LEVELS = [
  [0.1, 7, 4.5],
  [7, 12.7, 10],
  [12.7, 17.6, 15.3],
];
const GALLERY = 4.2;
const PATIO = [-51, -25, -4.2, 21.4],
  HONOR = [-51.7, 42.7, -27.5, 75];
const MARIANOS = [[-48.6, -89.2, -34.4, -75.7], [-23.7, -89.1, -8.7, -75.7], [5.1, -88.8, 12.6, -75.8]];
const CANOPIES = [-50.7, -31.9, -13.1].map((x) => [x, -58.4, x + 18.8, -39.8]);
const SERVICE = [103.4, -2.3, 127.1, 60.8];

/** A court with an arcade on three floors all round, its galleries painted red behind the arches. */
function patio(out, rect, nx, nz, detail) {
  for (const [F, w, axis] of sides(rect)) {
    const n = axis === 'x' ? nx : nz,
      bay = (2 * w) / n,
      half = bay * 0.36;
    if (!detail) {
      for (const [y, , spring] of LEVELS) flat(out, 'leaf', F, -w + 1, w - 1, y + 0.8, spring + 1, 0.06, rgb('8a5644'));
      continue;
    }
    LEVELS.forEach(([y, Y, spring], k) => {
      const at = Array.from({ length: n }, (_, i) => -w + bay * (i + 0.5));
      if (detail < 3) {
        for (const u of at) {
          if (detail === 1) flat(out, 'leaf', F, u - half, u + half, y + 0.1, spring + half * 0.6, 0.06, k === 1 ? DARK : ORANGE);
          else {
            pane(out, 'leaf', F, arch({ u, half, low: y + 0.1, spring, round: true }, 2), 0.05, k === 1 ? rgb('7f4632') : ORANGE);
            flat(out, 'trim', F, u - half, u + half, y + 0.1, y + 1, 0.1, k ? IRON : SHADE);
          }
        }
        if (detail === 2) course(out, F, -w, w, Y - 0.35, Y, 0.3);
        return;
      }
      arcade(out, 'stone', F, -w, w, y, Y, at.map((u) => ({ u, half, spring })), 0, 0.85, 3, STONE, SHADE);
      for (const u of at) {
        const p = arch({ u, half, low: spring - 0.02, spring: spring, round: true }, 3);
        band(out, 'trim', F, p, arch({ u, half: half + 0.3, low: spring - 0.02, spring: spring, round: true }, 3), 0.07, PALE);
        // The rail of the upper floors.
        if (k) {
          for (const h of [0.12, 0.95]) flat(out, 'glass', F, u - half, u + half, y + h - 0.04, y + h + 0.04, -0.3, IRON);
          for (let i = 0; i < 6; i++) flat(out, 'glass', F, u - half + (half * (2 * i + 1)) / 6 - 0.03, u - half + (half * (2 * i + 1)) / 6 + 0.03, y + 0.1, y + 0.95, -0.3, IRON);
        }
      }
      // Half columns on the piers, and the mouldings of the floors.
      for (let i = 0; i <= n; i++) {
        const u = -w + bay * i,
          s = 0.3;
        if (i && i < n) rib(out, 'trim', F, u - s, u + s, y + (k ? 0 : 0.1), Y - 0.4, 0, 0.22, PALE);
        flat(out, 'trim', F, Math.max(-w, u - 0.72), Math.min(w, u + 0.72), spring - 0.22, spring, 0.08, PALE);
      }
      cornice(out, F, -w, w, Y - 0.45, Y + (k === 2 ? 0.1 : 0), 0.45, 2, { blocks: 0 });
      // The back wall of the gallery and its doors.
      const G = facade(F.P(0, 0, -GALLERY).filter((_, i) => i !== 1), F.along),
        W = w + GALLERY;
      flat(out, 'leaf', G, -W, W, y, Y, 0.05, ORANGE);
      for (const u of at) flat(out, 'glass', G, u - 0.8, u + 0.8, y + 0.05, y + 3.2, 0.1, DARK);
    });
    fbox(out, 'trim', F, -w, w, ROOFTOP, TOP + 0.2, -0.5, 0, PALE);
    if (detail > 1) for (let i = 0; i < n; i++) {
      const [x, , z] = F.P(-w + bay * (i + (detail === 3 ? 0 : 0.5)), 0, -0.25);
      finial(out, [x, z], TOP + 0.2, 1.1, 2);
    }
  }
  if (detail < 3) return;
  const back = grow(rect, GALLERY);
  for (const [y] of LEVELS.slice(1)) extrude(out, 'deck', box4(back), y - 0.3, y, WALK, { holes: [box4(rect)], bottom: true });
}

/** A plain court or garden wall: rows of windows, over an arcade where there is one. */
function courtWall(out, F, a, b, detail, { step = 4.4, arches = false, color = OCHRE, rows = arches ? [[8.3, 10.3], [11.4, 13.2], [14.5, 16]] : [[2, 4.4], [7.6, 10], [13.4, 15.6]] } = {}) {
  if (!detail) return flat(out, 'stone', F, a, b, arches ? 7 : 0, TOP, 0.03, color);
  flat(out, 'stone', F, a, b, 0, TOP - 0.4, 0.03, color);
  if (detail > 1) for (const y of [7.1, 17.6]) course(out, F, a, b, y, y + 0.35, 0.25, SHADE);
  const n = Math.max(1, Math.round((b - a) / step));
  for (let i = 0; i < n; i++) {
    const u = a + ((b - a) * (i + 0.5)) / n;
    if (arches) {
      if (detail > 1) {
        const o = { u, half: 1.6, low: 0.1, spring: 4.4, round: true };
        pane(out, 'glass', F, arch(o, detail === 3 ? 4 : 2), 0.06, DARK);
        if (detail === 3) band(out, 'trim', F, arch(o, 4), arch({ ...o, half: 2 }, 4), 0.14, SHADE);
        rib(out, 'trim', F, u + step / 2 - 0.28, u + step / 2 + 0.28, 0, 7.1, 0, 0.2, SHADE);
      } else flat(out, 'glass', F, u - 1.5, u + 1.5, 0.1, 5.6, 0.06, DARK);
    }
    for (const [low, top] of rows) win(out, F, u, { low, top, half: 0.6, frame: detail > 1 ? 0.26 : 0, trim: SHADE, bars: [detail - 2, 0], sill: detail === 3 }, Math.min(detail, 2), 0.03);
  }
}

/** A tree: a trunk and a few masses of leaves; or a fan palm. */
function tree(out, [x, z], h, r, detail, palm = false) {
  if (!detail) return;
  if (detail === 1) return lathe(out, 'leaf', [x, z], [[h * 0.3, 0, 0], [h * 0.65, r, r], [h, 0, 0]], 5, palm ? PALM : LEAF);
  lathe(out, 'leaf', [x, z], [[0, 0.24, 0.24], [h * 0.75, 0.13, 0.13]], 5, TRUNK, { capTop: false });
  if (palm) {
    const n = detail === 3 ? 9 : 6;
    for (let i = 0; i < n; i++) {
      const a = (i * 2 * Math.PI) / n,
        c = Math.cos(a),
        s = Math.sin(a),
        y = h * 0.75 + (i % 2) * 0.35;
      const p = (q, w, up) => [x + c * q * r - s * w, y + up, z + s * q * r + c * w];
      tri(out, 'leaf', p(0, 0, 0), p(0.65, 0.45, 0.55), p(1, 0, 0.05), PALM);
      tri(out, 'leaf', p(0, 0, 0), p(1, 0, 0.05), p(0.65, -0.45, 0.55), PALM);
    }
    return;
  }
  const B = [[0, 0.72, 0, 1], [0.55, 0.6, 0.35, 0.66], [-0.5, 0.64, -0.4, 0.62], [0.1, 0.55, -0.6, 0.5]].slice(0, detail === 3 ? 4 : 2);
  for (const [a, y, b, k] of B) ball(out, 'leaf', [x + a * r, h * y, z + b * r], [r * k, h * 0.27 * k + 0.4, r * k], detail === 3 ? 7 : 5, detail === 3 ? 6 : 4, LEAF);
}

const BLOCK = [[-66.9, -104.9], [63.8, -104.9], [63.8, -88], [20.2, -88], [20.2, 70.1], [88.8, 70.1], [88.8, -11.2], [95.2, -11.2], [95.2, -19.8], [133.4, -19.8], [133.4, 90.3], [-66.9, 90.3]];
const GARDEN = [[20.2, -11.2], [88.8, -11.2], [88.8, 70.1], [20.2, 70.1]];

/** The wings under their flat roofs, with every court cut out. */
function body(out, detail) {
  const cut = (g) => [grow(PATIO, g), grow(HONOR, g), ...MARIANOS, SERVICE, [-50.7, -58.4, 5.7, -39.8]].map((r) => box4(r));
  extrude(out, 'stone', BLOCK, -0.3, ROOFTOP, STONE, { holes: cut(detail === 3 ? GALLERY : 0), top: false });
  // The roof reaches over the galleries.
const lid = { addQuad() {}, addCap: (...cap) => out.addCap(...cap) };
  extrude(lid, 'deck', BLOCK, ROOFTOP - 0.1, ROOFTOP, ROOF, { holes: cut(0) });
}

/** The round end of the old Chamber of Deputies, the Empress's chapel, the low wing in the north. */
function inner(out, detail) {
  const n = [4, 6, 8, 14][detail],
    round = Array.from({ length: n + 1 }, (_, i) => [20.2 + 9 * Math.sin((i * Math.PI) / n), 0.25 - 14.2 * Math.cos((i * Math.PI) / n)]);
  extrude(out, 'stone', round, -0.3, 14.4, OCHRE, { topSlot: 'deck', topColor: ROOF });
  if (detail > 1)
    for (let i = 0; i < n; i++) {
      const [a, b] = [round[i], round[i + 1]],
        F = wallFace(b, a),
        m = F.length / 2;
      course(out, F, 0, F.length, 14, 14.6, 0.3, SHADE);
      course(out, F, 0, F.length, 6.6, 6.9, 0.2, SHADE);
      if (F.length > 2) for (const [low, top] of [[2, 4.6], [8.6, 11.4]]) win(out, F, m, { low, top, half: 0.55, frame: 0.22, trim: SHADE, bars: [1, 2] }, detail, 0);
    }
  const [x0, z0, x1, z1] = [43.8, -29, 87, -18];
  abox(out, 'stone', [x0, -0.3, z0], [x1, 11.5, z1], STONE, { bottom: false });
  hip(out, 'deck', [x0 - 0.3, z0 - 0.3, x1 + 0.3, z1 + 0.3], 11.5, [x0 + 2, -23.7, x1 - 2, -23.3], 13.6, ROOF);
  if (detail > 1)
    for (const F of [facade([65.4, z1], [1, 0]), facade([65.4, z0], [-1, 0])]) {
      course(out, F, -21.7, 21.7, 11.2, 11.7, 0.35, SHADE);
      for (let i = 0; i <= 7; i++) fbox(out, 'stone', F, -21.6 + 6.05 * i, -20.75 + 6.05 * i, -0.3, 9.5, 0, 0.9, STONE);
      for (let i = 0; i < 7; i++) win(out, F, -18.2 + 6.05 * i, { low: 5.4, top: 9.4, half: 0.7, rise: 0.7, frame: 0.26, trim: PALE, bars: [1, 3] }, detail, 0);
    }
  // Glass over the three courts behind the north portal.
  fan(out, 'deck', outwardRing(box4([-50.7, -58.4, 5.7, -39.8])).map(([x, z]) => [x, ROOFTOP - 0.05, z]), ROOF);
  for (const r of CANOPIES) {
    const [a, b, c, d] = grow(r, detail > 1 ? -0.5 : 0);
    hip(out, 'glass', [a, b, c, d], ROOFTOP + 0.4, [a + 7, b + 7, c - 7, d - 7], ROOFTOP + 2.4, CANOPY, { topColor: CANOPY });
    if (detail === 3)
      for (const s of [facade([(a + c) / 2, d], [1, 0]), facade([(a + c) / 2, b], [-1, 0]), facade([c, (b + d) / 2], [0, -1]), facade([a, (b + d) / 2], [0, 1])]) for (const u of [-6, -3, 0, 3, 6]) quad4(out, 'trim', s.P(u - 0.07, ROOFTOP + 0.45, 0), s.P(u + 0.07, ROOFTOP + 0.45, 0), s.P(u * 0.4 + 0.07, ROOFTOP + 2.46, -7), s.P(u * 0.4 - 0.07, ROOFTOP + 2.46, -7), LINE);
  }
  if (detail > 1) for (const [F, w] of sides([-50.7, -58.4, 5.7, -39.8])) fbox(out, 'trim', F, -w, w, ROOFTOP, ROOFTOP + 0.6, -0.4, 0.4, PALE);
}

/** Pavements, the paving of the courts and the garden. */
function grounds(out, detail) {
  const carpet = (slot, p, y, color) => fan(out, slot, outwardRing(p).map(([x, z]) => [x, y, z]), color);
  const slab = (r, y, color, slot = 'deck') => carpet(slot, box4(r), y, color);
  // The pavement round the block.
  const [a, b, c, d] = [-78, -107.4, 135.6, 96.8];
  for (const r of [[a, b - 1.4, -66.9, d], [-66.9, 90.3, c, d], [133.4, -19.8, c, 90.3], [-66.9, b, 63.8, -104.9]]) {
    if (detail) abox(out, 'deck', [r[0], -0.4, r[1]], [r[2], 0.1, r[3]], WALK, { bottom: false });
    else slab(r, 0.1, WALK);
  }
  for (const r of [PATIO, HONOR, ...MARIANOS, SERVICE]) slab(detail === 3 && (r === PATIO || r === HONOR) ? grow(r, GALLERY) : r, 0.08, PAVE);
  slab([20.2, -88, 57.2, -11.2], 0.05, WALK);
  slab([57.2, -40, 95.2, -11.2], 0.05, WALK);
  carpet('deck', GARDEN, 0.06, rgb('a7a092'));
  // Lawns either side of the walks.
  const beds = [[33, -8, 57, 14], [61, -8, 85.6, 14], [24, 29, 57, 48], [61, 18, 85.6, 48], [24, 52, 57, 66.8], [61, 52, 85.6, 66.8]];
  for (const r of beds) detail > 1 ? abox(out, 'leaf', [r[0], 0, r[1]], [r[2], 0.2, r[3]], LAWN, { bottom: false }) : slab(r, 0.1, LAWN, 'leaf');
  detail > 1 ? abox(out, 'leaf', [28, 0, -72], [53, 0.18, -42], SAND, { bottom: false }) : slab([28, -72, 53, -42], 0.1, SAND, 'leaf');
  const TREES = [[37, -3, 12, 4], [52, 9, 14, 4.6], [44, 3, 9, 3, 1], [66, -2, 13, 4.4], [80, 8, 15, 5], [73, 11, 8, 2.8, 1], [28, 33, 11, 3.8], [40, 42, 15, 5], [52, 33, 13, 4.2], [30, 45, 7, 2.6, 1], [66, 24, 14, 4.8], [81, 30, 12, 4], [75, 43, 15, 5], [64, 44, 7, 2.6, 1], [29, 58, 13, 4.2], [43, 61, 12, 4], [53, 56, 7, 2.6, 1], [67, 60, 14, 4.6], [81, 58, 12, 4]];
  for (const [x, z, h, r, palm] of TREES) tree(out, [x, z], h, r, detail, !!palm);
  if (detail < 2) return;
  // Cactuses in their sandy bed.
  const m = detail === 3 ? 18 : 8;
  for (let i = 0; i < m; i++) {
    const x = 31 + ((i * 7.3) % 19.5),
      z = -69 + ((i * 11.9) % 25),
      h = 1.4 + ((i * 1.7) % 3.4);
    lathe(out, 'leaf', [x, z], [[0.1, 0.2, 0.2], [h * 0.85, 0.22, 0.22], [h, 0, 0]], 5, i % 3 ? LEAF : PALM, { capTop: false });
  }
  // The Patio Central: pale lines running out from the fountain, and the fountain.
  const [fx, fz] = [-27.6, -1.8],
    [x0, z0, x1, z1] = PATIO;
  const line = (p, q, w) => {
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]),
      u = [(-(q[1] - p[1]) / l) * w, ((q[0] - p[0]) / l) * w];
    carpet('deck', [[p[0] - u[0], p[1] - u[1]], [q[0] - u[0], q[1] - u[1]], [q[0] + u[0], q[1] + u[1]], [p[0] + u[0], p[1] + u[1]]], 0.11, LINE);
  };
  for (const [x, z] of [[x0 + 13, z0], [x1 - 13, z0], [x1, z0 + 13], [x1, z1 - 13], [x1 - 13, z1], [x0 + 13, z1], [x0, z1 - 13], [x0, z0 + 13]]) line([fx, fz], [x, z], 0.45);
  for (const [F, w] of sides(PATIO)) quad4(out, 'deck', F.P(-w, 0.12, 0.2), F.P(w, 0.12, 0.2), F.P(w, 0.12, 0.9), F.P(-w, 0.12, 0.9), LINE);
  lathe(out, 'trim', [fx, fz], [[0, 5.4, 5.4], [0.25, 5.4, 5.4], [0.3, 4.3, 4.3], [1.1, 4.3, 4.3], [1.15, 3.8, 3.8], [0.8, 3.7, 3.7]], 8, LINE, { capTop: false });
  lathe(out, 'glass', [fx, fz], [[0.85, 3.8, 3.8], [0.86, 0, 0]], 8, rgb('6d8487'), { capTop: false });
  lathe(out, 'leaf', [fx, fz], [[0.8, 0.8, 0.8], [1.2, 0.35, 0.35], [2.1, 0.3, 0.3], [2.3, 1.5, 1.5], [2.45, 1.5, 1.5], [2.4, 0.3, 0.3], [3.4, 0.22, 0.22], [3.6, 0.9, 0.9], [3.7, 0.9, 0.9], [3.7, 0.2, 0.2], [4.1, 0.2, 0.2]], detail === 3 ? 10 : 6, IRON);
  if (detail === 3) {
    horse(out, 'leaf', [fx, fz], 4.1, 1, 200, 35, IRON, 2);
    // The Patio de Honor's lawn beds and the steps of the garden's round pool.
    for (const [x, z] of [[-46, 49], [-33, 49], [-46, 69], [-33, 69]]) lathe(out, 'leaf', [x, z], [[0.1, 0.6, 0.6], [0.7, 0.7, 0.7], [1.6, 0.55, 0.55], [2, 0, 0]], 6, LEAF, { capTop: false });
  }
  lathe(out, 'trim', [59, 16], [[0, 2.6, 2.6], [0.6, 2.6, 2.6], [0.62, 2.2, 2.2], [0.35, 2.2, 2.2]], detail === 3 ? 12 : 8, SHADE, { capTop: false });
  lathe(out, 'glass', [59, 16], [[0.45, 2.2, 2.2], [0.46, 0, 0]], detail === 3 ? 12 : 8, rgb('6d8487'), { capTop: false });
  lathe(out, 'trim', [59, 16], [[0.4, 0.3, 0.3], [1.6, 0.25, 0.25], [1.8, 0.9, 0.9], [1.95, 0.9, 0.9], [2.6, 0, 0]], 7, SHADE, { capTop: false });
}

function build(out, detail) {
  body(out, detail);
  zocalo(out, detail);
  const tw = [[-68.1, along(0), -59.5, along(9.8)], [-68.1, along(191.5), -59.5, 93.6]];
  const T = facade([-68.1, 0], [0, 1]);
  for (const r of tw) {
    cornerTower(out, T, (r[1] + r[3]) / 2, 4.4, r, detail);
    towerFace(out, T, (r[1] + r[3]) / 2, 4.3, detail);
  }
  towerFace(out, facade([0, tw[1][3]], [1, 0]), -63.8, 3.7, detail);
  towerFace(out, facade([0, tw[0][1]], [-1, 0]), 63.8, 3.7, detail);
  street(out, SOUTH, -59.4, 125, detail, { doors: [8, 24, 33] });
  const se = [125, 82, 134.2, 91.1];
  cornerTower(out, EAST, -86.5, 4, se, detail, { shade: false });
  towerFace(out, facade([134.2, 0], [0, -1]), -86.5, 4, detail, false);
  towerFace(out, facade([0, 91.1], [1, 0]), 129.6, 4, detail, false);
  street(out, EAST, -82, 19.7, detail, { doors: [10] });
  street(out, NORTH, -63.7, 59.4, detail, { doors: [6, 19] });
  patio(out, PATIO, 10, 10, detail);
  patio(out, HONOR, 5, 7, detail);
  for (const r of MARIANOS)
    for (const [F, w] of sides(r)) courtWall(out, F, -w, w, Math.max(0, detail - 1), { step: 4.6, arches: true, color: STONE, rows: [[8, 10.6], [13.6, 16]] });
  for (const [F, w] of sides(SERVICE)) courtWall(out, F, -w, w, Math.max(0, detail - 1), { step: 5 });
  // Round the garden and the yards behind the north wing.
  courtWall(out, facade([20.2, 0], [0, -1]), -70.1, -14.5, detail, { arches: true });
  courtWall(out, facade([20.2, 0], [0, -1]), 14, 88, Math.min(detail, 2));
  courtWall(out, facade([0, 70.1], [-1, 0]), -88.8, -20.2, detail, { arches: true });
  courtWall(out, facade([88.8, 0], [0, 1]), -11.2, 70.1, detail, { arches: true });
  courtWall(out, facade([0, -88], [1, 0]), 20.2, 63.8, Math.min(detail, 2));
  inner(out, detail);
  grounds(out, detail);
}

function skyline(out) {
  build(out, 0);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: OVER });
const raw = {
  skyline,
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export { raw };
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);

