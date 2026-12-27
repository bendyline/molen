/**
 * Aliʻiōlani Hale, Honolulu (Thomas Rowe and Robert Stirling, 1874): built as a palace for Kamehameha V, first the seat of
 * the kingdom's government, now of the Hawaiʻi Supreme Court. Two stories of rusticated concrete block: end pavilions with
 * three round-headed windows a floor, Ionic loggias on both floors between them, and in the middle the clock tower, four
 * stories with paired columns, a balustrade and urns. Behind the front block a neck with two lean-to roofs and a second
 * block. Before the door stands Thomas Gould's gilded bronze of Kamehameha I (1883) on its white pedestal.
 *
 * Frame (footprint.json): +Z the front to King Street (north-east), +X along it to the north-west, Y = 0 the ground, z = 0
 * the front of the pavilions. `floors` draws one wall with its courses, windows and balustrade; `order` a column.
 * Levels: 0 skyline … 3 closeup.
 */
export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.95 },
  trim: { slot: 'trim', graph: 'stone_limestone', roughness: 0.9 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.85 },
  glass: { slot: 'window', localRef: 'palette:#2e3438', roughness: 0.25 },
};

import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  facade,
  fan,
  fbox,
  lathe,
  pointedArch,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

const STONE = rgb('c0b196'),
  PALE = rgb('c2b7a1'),
  SOILED = rgb('8f8672'),
  SHADED = rgb('8d816b'),
  ROOF = rgb('6b665f'),
  FLAT = rgb('8d8a84'),
  GLASS = rgb('39424a'),
  SASH = rgb('dcdcd6'),
  SHADE = rgb('26292c'),
  GILT = rgb('e6e4dc'),
  WHITE = rgb('e9e8e4'),
  STEPS = rgb('77736c'),
  BRONZE = rgb('3f3026'),
  GOLD = rgb('c39a3c');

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

/** A window or door: flat- or round-headed, framed, with a sash of glazing bars and an optional cornice or pediment over it. */
function light(out, F, { u, low, half, top, round, frame = 0.24, bars = [1, 2], head, glass = GLASS, trim = PALE, bar = SASH, sill = true, d = 0.05, key }, detail) {
  const steps = [1, 2, 3, 6][detail];
  const at = (h, extra, foot = 0) => (round ? arch({ u, half: h, low: low - foot, spring: top - half, round }, steps) : [[u - h, low - foot], [u - h, top + extra], [u + h, top + extra], [u + h, low - foot]]);
  const o = at(half, 0);
  pane(out, 'glass', F, o, d, glass);
  if (detail < 2) return;
  if (frame) {
    const w = at(half + frame, frame);
    band(out, 'trim', F, o, w, d + 0.14, trim);
    if (detail === 3) {
      reveal(out, 'trim', F, w, w, 0, d + 0.14, trim);
      reveal(out, 'trim', F, o, o, d + 0.14, d, trim);
    }
  }
  if (sill) course(out, F, u - half - frame - 0.06, u + half + frame + 0.06, low - 0.24, low, d + 0.24, trim);
  const [nx, ny] = bars,
    t = detail === 3 ? 0.07 : 0.09;
  const crown = round ? top - half : top;
  for (let i = 1; i <= nx; i++) {
    const m = u - half + (2 * half * i) / (nx + 1);
    const rise = round ? Math.sqrt(Math.max(0, half * half - (m - u) * (m - u))) : 0;
    flat(out, 'trim', F, m - t / 2, m + t / 2, low, crown + rise * 0.97, d + 0.04, bar);
  }
  for (let i = 1; i <= ny; i++) {
    const y = low + ((crown - low) * i) / (ny + (round ? 0 : 1));
    flat(out, 'trim', F, u - half, u + half, y - t / 2, y + t / 2, d + 0.06, bar);
  }
  if (key) fbox(out, 'trim', F, u - 0.17, u + 0.17, top - 0.05, top + frame + 0.22, 0, d + 0.28, trim, { bottom: true });
  if (!head) return;
  const w = half + frame + 0.18,
    y = top + frame + 0.12;
  course(out, F, u - w, u + w, y, y + 0.2, 0.42, trim);
  if (head === 'pediment') gable(out, F, u, w, y + 0.2, w * 0.42, 0.42, trim);
  if (head === 'curve') {
    const p = Array.from({ length: 7 }, (_, i) => [u - w + (2 * w * i) / 6, y + 0.2 + w * 0.36 * Math.sin((i / 6) * Math.PI)]);
    for (let i = 0; i < 6; i++) {
      quad4(out, 'trim', F.P(p[i][0], y + 0.19, 0.36), F.P(p[i + 1][0], y + 0.19, 0.36), F.P(...p[i + 1], 0.36), F.P(...p[i], 0.36), trim);
      quad4(out, 'trim', F.P(...p[i], 0.36), F.P(...p[i + 1], 0.36), F.P(...p[i + 1], 0), F.P(...p[i], 0), trim);
    }
  }
}

/** A solid gable prism on a wall (a small pediment). */
function gable(out, F, u, w, y, rise, d, color = PALE, slot = 'trim', back = -0.05) {
  const a = [u - w, y],
    b = [u + w, y],
    c = [u, y + rise];
  tri(out, slot, F.P(...a, d), F.P(...b, d), F.P(...c, d), color);
  quad4(out, slot, F.P(...b, d), F.P(...b, back), F.P(...c, back), F.P(...c, d), color);
  quad4(out, slot, F.P(...a, back), F.P(...a, d), F.P(...c, d), F.P(...c, back), color);
  quad4(out, slot, F.P(...a, back), F.P(...b, back), F.P(...b, d), F.P(...a, d), color);
}

/** A column with its base and capital: 'ionic', 'corinthian' or 'doric'. */
function column(out, [x, z], r, y0, y1, detail, { order = 'ionic', color = PALE, slot = 'trim', along = [1, 0], cap = color } = {}) {
  const sides = [6, 8, 12, 20][detail];
  const c = order === 'corinthian' ? r * 2.3 : r * 1.1;
  if (detail < 2) {
    lathe(out, slot, [x, z], [[y0, r, r], [y1, r * 0.88, r * 0.88]], sides, color);
    if (detail) abox(out, slot, [x - r * 1.25, y1 - c, z - r * 1.25], [x + r * 1.25, y1, z + r * 1.25], cap);
    return;
  }
  abox(out, slot, [x - r * 1.36, y0, z - r * 1.36], [x + r * 1.36, y0 + r * 0.4, z + r * 1.36], color, { bottom: false });
  lathe(out, slot, [x, z], [[y0 + r * 0.4, r * 1.3, r * 1.3], [y0 + r * 0.7, r * 1.3, r * 1.3], [y0 + r * 0.8, r * 1.04, r * 1.04], [y0 + (y1 - y0) * 0.35, r, r], [y1 - c, r * 0.86, r * 0.86]], sides, color, { capTop: false });
  if (order === 'corinthian') {
    lathe(out, slot, [x, z], [[y1 - c, r * 0.95, r * 0.95], [y1 - c * 0.62, r * 1.12, r * 1.12], [y1 - c * 0.6, r * 0.98, r * 0.98], [y1 - c * 0.3, r * 1.28, r * 1.28], [y1 - c * 0.14, r * 1.46, r * 1.46]], detail === 3 ? 12 : 8, cap, { capBottom: true });
    abox(out, slot, [x - r * 1.36, y1 - c * 0.14, z - r * 1.36], [x + r * 1.36, y1, z + r * 1.36], cap);
    if (detail === 3)
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) abox(out, slot, [x + sx * r * 1.08 - r * 0.2, y1 - c * 0.42, z + sz * r * 1.08 - r * 0.2], [x + sx * r * 1.08 + r * 0.2, y1 - c * 0.13, z + sz * r * 1.08 + r * 0.2], cap);
    return;
  }
  lathe(out, slot, [x, z], [[y1 - c, r * 0.86, r * 0.86], [y1 - c * 0.7, r * 1.2, r * 1.2], [y1 - c * 0.4, r * 1.2, r * 1.2]], sides, cap);
  abox(out, slot, [x - r * 1.22, y1 - c * 0.42, z - r * 1.22], [x + r * 1.22, y1, z + r * 1.22], cap);
  if (order !== 'ionic') return;
  // Volutes at the four corners, their scrolls seen from the front and the back.
  const [ax, az] = along;
  for (const s of [-1, 1]) {
    const cx = x + ax * s * r * 1.22,
      cz = z + az * s * r * 1.22;
    const f = facade([cx - az * r * 1.12, cz + ax * r * 1.12], [ax, az]);
    const n = detail === 3 ? 10 : 6,
      rr = r * 0.44,
      y = y1 - c * 0.62;
    const rim = (d) => Array.from({ length: n }, (_, i) => f.P(rr * Math.cos((i / n) * 6.28318), y + rr * Math.sin((i / n) * 6.28318), d));
    const a = rim(0),
      b = rim(-2.24 * r);
    fan(out, slot, a, cap);
    fan(out, slot, b.slice().reverse(), cap);
    for (let i = 0; i < n; i++) quad4(out, slot, b[i], b[(i + 1) % n], a[(i + 1) % n], a[i], cap);
  }
}

/** A balustrade: a solid band from afar; plinth, rail, piers and balusters from nearby. */
function balustrade(out, F, a, b, y, Y, d, detail, { pier = 5, color = PALE, slot = 'trim', step = 0.62, thick = 0.4 } = {}) {
  if (detail < 2) return fbox(out, slot, F, a, b, y, Y, d - thick, d, color);
  const h = Y - y;
  fbox(out, slot, F, a, b, y, y + h * 0.2, d - thick, d, color);
  fbox(out, slot, F, a, b, Y - h * 0.18, Y, d - thick, d + 0.06, color, { bottom: true });
  const n = Math.max(1, Math.round((b - a) / pier));
  for (let i = 0; i <= n; i++) {
    const u = a + 0.3 + ((b - a - 0.6) * i) / n;
    fbox(out, slot, F, u - 0.3, u + 0.3, y, Y + 0.06, d - thick - 0.04, d + 0.08, color);
    if (i === n) break;
    const run = (b - a - 0.6) / n - 0.6,
      m = detail === 3 ? Math.max(1, Math.round(run / step)) : Math.max(1, Math.round(run / 1.5));
    const w = (run / m) * (detail === 3 ? 0.27 : 0.3);
    for (let k = 0; k < m; k++) {
      const c = u + 0.3 + (run * (k + 0.5)) / m;
      flat(out, slot, F, c - w, c + w, y + h * 0.18, Y - h * 0.16, d - thick * 0.3, color);
      quad4(out, slot, F.P(c + w, y + h * 0.18, d - thick * 0.7), F.P(c - w, y + h * 0.18, d - thick * 0.7), F.P(c - w, Y - h * 0.16, d - thick * 0.7), F.P(c + w, Y - h * 0.16, d - thick * 0.7), color);
      if (detail === 3) {
        quad4(out, slot, F.P(c - w, y + h * 0.18, d - thick * 0.7), F.P(c - w, y + h * 0.18, d - thick * 0.3), F.P(c - w, Y - h * 0.16, d - thick * 0.3), F.P(c - w, Y - h * 0.16, d - thick * 0.7), color);
        quad4(out, slot, F.P(c + w, y + h * 0.18, d - thick * 0.3), F.P(c + w, y + h * 0.18, d - thick * 0.7), F.P(c + w, Y - h * 0.16, d - thick * 0.7), F.P(c + w, Y - h * 0.16, d - thick * 0.3), color);
      }
    }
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

/** A bar h high laid from a to b ([u, y] of its lower edge) on a wall, between depths d0 and d1: a raking cornice. */
function rake(out, slot, F, a, b, h, d0, d1, color) {
  const [p, q] = a[0] < b[0] ? [a, b] : [b, a];
  const v = (c, up, d) => F.P(c[0], c[1] + up, d);
  quad4(out, slot, v(p, 0, d1), v(q, 0, d1), v(q, h, d1), v(p, h, d1), color);
  quad4(out, slot, v(p, h, d1), v(q, h, d1), v(q, h, d0), v(p, h, d0), color);
  quad4(out, slot, v(p, 0, d0), v(q, 0, d0), v(q, 0, d1), v(p, 0, d1), color);
  quad4(out, slot, v(p, 0, d0), v(p, 0, d1), v(p, h, d1), v(p, h, d0), color);
  quad4(out, slot, v(q, 0, d1), v(q, 0, d0), v(q, h, d0), v(q, h, d1), color);
}

/** A pediment standing on a cornice: a tympanum set back and two raking cornices with blocks under them. */
function pediment(out, F, u, w, y, rise, { d = 0, out: o = 1, back = -1, h = 0.8, color = PALE, field = color, blocks = 0, slot = 'trim' }, detail) {
  gable(out, F, u, w - o * 0.4, y, rise * (1 - (o * 0.4) / w), d, field, slot, back);
  for (const s of [-1, 1]) {
    const k = rise / w;
    rake(out, slot, F, [u + s * w, y], [u, y + rise], h, back, d + o, color);
    if (detail > 1) rake(out, slot, F, [u + s * (w - h / k * 0.6), y], [u, y + rise - h * 0.6], h * 0.62, d - 0.05, d + o * 0.45, color);
    if (detail < 3 || !blocks) continue;
    const n = Math.round(w / blocks);
    for (let i = 1; i < n; i++) {
      const c = w - ((w - 0.2) * (i + 0.3)) / n;
      rake(out, slot, F, [u + s * (c + blocks * 0.2), y + rise - k * (c + blocks * 0.2) - 0.26], [u + s * (c - blocks * 0.2), y + rise - k * (c - blocks * 0.2) - 0.26], 0.3, d, d + o * 0.85, color);
    }
  }
}

/** A turned vase h high, r at its widest. */
function vase(out, slot, at, y, h, r, color, detail) {
  const n = [5, 6, 10, 16][detail];
  lathe(out, slot, at, [[y, r * 0.55, r * 0.55], [y + h * 0.08, r * 0.55, r * 0.55], [y + h * 0.16, r * 0.24, r * 0.24], [y + h * 0.3, r * 0.5, r * 0.5], [y + h * 0.5, r * 0.8, r * 0.8], [y + h * 0.88, r * 0.78, r * 0.78], [y + h, r, r]], n, color);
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
/** A man of bronze or stone, `at` a place made by `stand`, his joints moved by `pose`; a long coat, a cap, or neither. */
function man(out, slot, at, pose, color, detail, { coat = 0, hat = 0, robe = 0 } = {}) {
  const j = { ...POSE, ...pose },
    n = [3, 3, 4, 7][detail],
    h = Math.hypot(...at([0, 1, 0]).map((v, k) => v - at([0, 0, 0])[k]));
  const p = (a, b, ra, rb, caps = 3) => limb(out, slot, at(a), at(b), ra * h, rb * h, n, color, caps);
  const add = (a, b) => a.map((v, k) => v + b[k]);
  const chest = [0, 1, 2].map((k) => j.hip[k] + (j.neck[k] - j.hip[k]) * 0.72);
  if (robe) p([j.hip[0], 0, j.hip[2]], j.hip, 0.17, 0.12);
  else
    for (const [s, f, k] of [[-1, j.lf, j.lk], [1, j.rf, j.rk]]) {
      p(f, k, 0.042, 0.058);
      p(k, add(j.hip, [s * 0.045, 0, 0]), 0.058, 0.075);
      if (detail > 2) p(add(f, [0, 0.02, -0.03]), add(f, [0, 0.02, 0.09]), 0.032, 0.026);
    }
  if (coat) p(add(j.hip, [0, -coat, 0]), add(j.hip, [0, 0.02, 0]), 0.125, 0.095);
  p(add(j.hip, [0, -0.04, 0]), chest, 0.092, 0.115);
  p(chest, add(j.neck, [0, 0.01, 0]), 0.115, 0.05);
  for (const [s, e, w] of [[-1, j.le, j.lh], [1, j.re, j.rh]]) {
    const q = add(chest, [s * 0.115, 0.05, 0]);
    p(q, e, 0.045, 0.036);
    p(e, w, 0.036, 0.026);
  }
  const top = add(j.neck, [0, 0.1, 0.012]);
  ball(out, slot, at(top), [0.055 * h, 0.075 * h, 0.055 * h], detail > 2 ? 8 : 4, detail > 2 ? 6 : 4, color);
  if (hat) p(add(top, [0, 0.03, 0]), add(top, [0, 0.03 + hat, 0]), 0.062, 0.05);
}

const pick = (d, ...values) => values[d];
const minus = (a, b) => a.map((v, i) => v - b[i]);
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const mean = (points) => [0, 1, 2].map((i) => points.reduce((s, p) => s + p[i], 0) / points.length);

/** A convex polygon turned so that it faces `want`; a slightly bent one keeps a normal for each of its triangles. */
function face(out, slot, points, want, color) {
  let n = [0, 0, 0];
  for (let i = 1; i + 1 < points.length; i++) n = n.map((v, k) => v + cross(minus(points[i], points[0]), minus(points[i + 1], points[0]))[k]);
  const p = dot(n, want) < 0 ? points.toReversed() : points;
  for (let i = 1; i + 1 < p.length; i++) if (Math.hypot(...cross(minus(p[i], p[0]), minus(p[i + 1], p[0]))) > 1e-4) tri(out, slot, p[0], p[i], p[i + 1], color);
}

/** Rings of equal length joined into a convex tube whose faces look away from its axis. A function gives each side its color (-1 = the ends). */
function tube(out, slot, rings, color, { a = true, b = true } = {}) {
  const tint = typeof color === 'function' ? color : () => color;
  for (let j = 0; j + 1 < rings.length; j++) {
    const c = mean([...rings[j], ...rings[j + 1]]),
      axis = minus(mean(rings[j + 1]), mean(rings[j])),
      l = dot(axis, axis) || 1;
    rings[j].forEach((_, i) => {
      const k = (i + 1) % rings[j].length,
        q = [rings[j][i], rings[j][k], rings[j + 1][k], rings[j + 1][i]];
      const w = minus(mean(q), c),
        t = dot(w, axis) / l;
      face(out, slot, q, w.map((v, m) => v - axis[m] * t), tint(i));
    });
  }
  const along = minus(mean(rings.at(-1)), mean(rings[0]));
  if (a) face(out, slot, rings[0], along.map((v) => -v), tint(-1));
  if (b) face(out, slot, rings.at(-1), along, tint(-1));
}

/** A straight bar of square section between two points; its ends stay open unless asked for. */
function rod(out, slot, p, q, w, color, { h = w, caps = false } = {}) {
  const axis = minus(q, p),
    l = Math.hypot(...axis),
    e = axis.map((v) => v / l);
  let u = Math.abs(e[1]) > 0.95 ? [1, 0, 0] : cross(e, [0, 1, 0]);
  const m = Math.hypot(...u);
  u = u.map((v) => v / m);
  const v = cross(u, e);
  const ring = (c) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([s, t]) => c.map((x, i) => x + (u[i] * s * w) / 2 + (v[i] * t * h) / 2));
  tube(out, slot, [ring(p), ring(q)], color, { a: caps, b: caps });
}

const box = (out, slot, x0, x1, y0, y1, z0, z1, color, bottom = true) => abox(out, slot, [x0, y0, z0], [x1, y1, z1], color, { bottom });

/** Letters as strokes on a grid 4 wide and 6 high. */
const GLYPHS = {
  A: ['0,0 0,4 2,6 4,4 4,0', '0,2.6 4,2.6'], B: ['0,0 0,6 3,6 4,5 4,4 3,3.1 0,3.1', '3,3.1 4,2.2 4,1 3,0 0,0'], C: ['4,1 3,0 1,0 0,1 0,5 1,6 3,6 4,5'],
  D: ['0,0 0,6 2.6,6 4,4.6 4,1.4 2.6,0 0,0'], E: ['4,0 0,0 0,6 4,6', '0,3.1 3.2,3.1'], F: ['0,0 0,6 4,6', '0,3.1 3.2,3.1'], G: ['4,5 3,6 1,6 0,5 0,1 1,0 3,0 4,1 4,2.8 2.4,2.8'], H: ['0,0 0,6', '4,0 4,6', '0,3.1 4,3.1'],
  I: ['2,0 2,6'], J: ['0,1 1,0 3,0 4,1 4,6'], K: ['0,0 0,6', '4,6 0,2.4', '1.3,3.2 4,0'], P: ['0,0 0,6 3,6 4,5 4,4 3,3 0,3'], W: ['0,6 1,0 2,4 3,0 4,6'], X: ['0,0 4,6', '0,6 4,0'], L: ['0,6 0,0 4,0'], M: ['0,0 0,6 2,3 4,6 4,0'], N: ['0,0 0,6 4,0 4,6'], O: ['1,0 0,1 0,5 1,6 3,6 4,5 4,1 3,0 1,0'], R: ['0,0 0,6 3,6 4,5 4,4 3,3.1 0,3.1', '2,3.1 4,0'],
  S: ['0,1 1,0 3,0 4,1 4,2.2 3,3.1 1,3.1 0,4 0,5 1,6 3,6 4,5'], T: ['2,0 2,6', '0,6 4,6'], U: ['0,6 0,1 1,0 3,0 4,1 4,6'], V: ['0,6 2,0 4,6'], Y: ['0,6 2,3 4,6', '2,3 2,0'], Z: ['0,6 4,6 0,0 4,0'],
  4: ['3,0 3,6 0,1.6 4,1.6'],
  3: ['0,5 1,6 3,6 4,5 4,4 3,3.1 1.4,3.1', '3,3.1 4,2.2 4,1 3,0 1,0 0,1'], 6: ['4,5 3,6 1,6 0,5 0,1 1,0 3,0 4,1 4,2.4 3,3.3 0,3.3'], 9: ['0,1 1,0 3,0 4,1 4,5 3,6 1,6 0,5 0,3.7 1,2.8 4,2.8'],
};
/** A line of lettering h high whose middle stands at u on a wall. */
function letters(out, slot, F, text, u, y, h, d, color, { wide = 0.62, weight = 0.15, gap = 0.3 } = {}) {
  const w = h * wide,
    step = w + h * gap;
  let at = u - (text.length * step - h * gap) / 2;
  for (const c of text) {
    for (const line of GLYPHS[c] ?? []) {
      const p = line.split(' ').map((q) => q.split(',').map(Number)).map(([a, b]) => [at + (a / 4) * w, y + (b / 6) * h]);
      for (let i = 0; i + 1 < p.length; i++) strip(out, slot, F, p[i], p[i + 1], d, h * weight, color);
    }
    at += step;
  }
}

/** A flag of the United States flying from a pole towards `dir` ([x, z], length 1). */
function flag(out, slot, [x, y, z], w, h, dir, d) {
  const RED = rgb('9f3038'),
    WHITE = rgb('e4e2de'),
    BLUE = rgb('2e3a5c');
  const n = d > 2 ? 6 : 2,
    bend = (k) => 0.09 * w * Math.sin(k * 5.2) * k;
  const at = (k, v, off) => [x + dir[0] * w * k - dir[1] * (bend(k) + off), y - h * v - 0.05 * w * k, z + dir[1] * w * k + dir[0] * (bend(k) + off)];
  const rows = d > 2 ? 13 : 1;
  for (const s of [1, -1])
    for (let i = 0; i < n; i++)
      for (let r = 0; r < rows; r++) {
        const k0 = i / n,
          k1 = (i + 1) / n,
          canton = k1 < 0.42 && (r + 0.5) / rows < 0.54;
        const o = 0.012 * s;
        face(out, slot, [at(k0, r / rows, o), at(k1, r / rows, o), at(k1, (r + 1) / rows, o), at(k0, (r + 1) / rows, o)], [-dir[1] * s, 0, dir[0] * s], rows === 1 ? (k1 < 0.6 ? BLUE : RED) : canton ? BLUE : r % 2 ? WHITE : RED);
      }
}

const HALF = 26.55, // half the front
  IN = 14.6, // the pavilions' inner corners
  LOGGIA = -1.7, // the line of the loggia's columns
  WALL = -4.3, // and of the wall behind them
  DEEP = -36.5,
  TOP = 11.25;
const SCREW = [-24.1, -20.8, -17.5]; // middles of the pavilion's windows

/** One column with a lighter capital from afar. */
const order = (out, x, z, y0, y1, r, d, along) => {
  if (d !== 2) return column(out, [x, z], r, y0, y1, d, { order: 'ionic', color: PALE, along });
  lathe(out, 'trim', [x, z], [[y0, r, r], [y1 - r, r * 0.86, r * 0.86]], 8, PALE, { capTop: false });
  box(out, 'trim', x - r * 1.3, x + r * 1.3, y0, y0 + r * 0.6, z - r * 1.3, z + r * 1.3, PALE, false);
  box(out, 'trim', x - r * (1.25 + 0.4 * Math.abs(along[0])), x + r * (1.25 + 0.4 * Math.abs(along[0])), y1 - r * 1.1, y1, z - r * (1.25 + 0.4 * Math.abs(along[1])), z + r * (1.25 + 0.4 * Math.abs(along[1])), PALE);
};

/** A wall of length `l` on frame F: plinth, courses, cornice, balustrade and round-headed windows at `marks` on two floors. */
function floors(out, F, l, marks, d, { fine = d, balusters = true, ends = 0 } = {}) {
  if (d) for (const u of marks) for (const [low, top] of [[1.5, 4.55], [7, 9.95]]) {
    light(out, F, { u, low, half: 0.68, top, round: true, frame: low > 5 ? 0.24 : 0.2, bars: d > 2 ? [2, 3] : [1, 2], key: low < 5, d: 0.05 }, fine);
  }
  const run = (y, Y, e, color = PALE) => fbox(out, 'trim', F, -ends * e, l + ends * e, y, Y, -0.05, e, color, { bottom: true });
  if (d) run(TOP - 0.42, TOP, 0.55, SOILED);
  if (d > 1) {
    run(-0.6, 0.9, 0.14, STONE);
    run(TOP - 0.62, TOP - 0.4, 0.32);
    run(6.35, 6.65, 0.2);
    run(4.95, 5.12, 0.1);
    if (fine > 2) {
      const n = Math.round(l / 0.6);
      for (let i = 0; i < n; i++) flat(out, 'trim', F, ((i + 0.25) * l) / n, ((i + 0.75) * l) / n, TOP - 0.58, TOP - 0.44, 0.42, SOILED);
      run(3.42, 3.6, 0.09);
    }
  }
  if (balusters) balustrade(out, F, 0, l, TOP, 12.6, 0.02, fine, { pier: 3.4, color: PALE, step: 0.52, thick: 0.36 });
  else fbox(out, 'trim', F, 0, l, TOP, 12.6, -0.36, 0.02, PALE);
}

function front(out, d) {
  // pavilions and the body behind the loggia
  for (const s of [1, -1]) {
    const [a, b] = s > 0 ? [IN, HALF] : [-HALF, -IN];
    box(out, 'stone', a, b, -1.4, TOP, DEEP, 0, STONE, false);
    const F = wallFace([a, 0], [b, 0]);
    floors(out, F, b - a, SCREW.map((x) => (s > 0 ? -x : x) - a), d, { ends: 1 });
    const side = s > 0 ? wallFace([HALF, 0], [HALF, DEEP]) : wallFace([-HALF, DEEP], [-HALF, 0]);
    floors(out, side, -DEEP, pick(d, [], [3.4, 10.8, 18.2, 25.6, 33], [3.4, 7.1, 10.8, 14.5, 18.2, 21.9, 25.6, 29.3, 33], [3.4, 7.1, 10.8, 14.5, 18.2, 21.9, 25.6, 29.3, 33]), d);
    if (d) {
      const G = s > 0 ? wallFace([IN, WALL], [IN, 0]) : wallFace([-IN, 0], [-IN, WALL]);
      fbox(out, 'trim', G, 0, 4.3, TOP - 0.42, TOP, -0.05, 0.4, SOILED, { bottom: true });
      fbox(out, 'trim', G, 0, 4.3, TOP, 12.6, -0.36, 0.02, PALE);
    }
    if (d > 1) for (const x of [a + 0.35, b - 0.35]) urn(out, x, 12.6, -0.2, d);
    // the back of the front block, beside the neck
    const c = s > 0 ? [HALF, 12.85] : [-9.5, -HALF];
    const B = wallFace([c[0], DEEP], [c[1], DEEP]);
    floors(out, B, Math.abs(c[0] - c[1]), Math.abs(c[0] - c[1]) > 15 ? [2.4, 5.7, 9, 12.3, 15.4] : [2.4, 5.7, 9, 12], d, { fine: pick(d, 0, 1, 1, 2), balusters: false });
  }
  box(out, 'stone', -IN, IN, -1.4, TOP, -35.2, WALL, STONE, false);
  loggia(out, d);
  tower(out, d);
}
const urn = (out, x, y, z, d, k = 1) => {
  box(out, 'trim', x - 0.36 * k, x + 0.36 * k, y, y + 0.35 * k, z - 0.36 * k, z + 0.36 * k, PALE, false);
  vase(out, 'trim', [x, z], y + 0.35 * k, 1.05 * k, 0.32 * k, SOILED, d);
};
function loggia(out, d) {
  const F = wallFace([-IN, LOGGIA], [IN, LOGGIA]),
    W = wallFace([-IN, WALL], [IN, WALL]),
    u = (x) => x + IN;
  const beam = (y, Y, e, back, color = PALE) => {
    for (const [a, b] of [[-IN, -3.6], [3.6, IN]]) box(out, 'trim', a, b, y, Y, WALL - back, LOGGIA + e, color);
  };
  beam(-1.4, 0.7, 0.35, 0.1, STONE);
  beam(4.9, 5.7, 0.35, 0.1);
  beam(9.85, 10.75, 0.35, 0.1);
  beam(10.7, TOP, 0.85, 0.1, SOILED);
  if (!d) return;
  if (d > 1) beam(5.45, 5.72, 0.6, 0);
  if (d > 1) beam(10.55, 10.75, 0.6, 0);
  for (const s of [1, -1]) {
    const [a, b] = s > 0 ? [3.65, IN] : [-IN, -3.65];
    if (d > 1) {
      balustrade(out, F, u(a), u(b), TOP, 12.6, 0.3, d, { pier: 2.7, color: PALE, step: 0.52, thick: 0.36 });
      balustrade(out, F, u(a), u(b), 5.7, 6.75, 0.2, d, { pier: 2.2, color: PALE, step: 0.42, thick: 0.34 });
    } else {
      fbox(out, 'trim', F, u(a), u(b), TOP, 12.6, -0.1, 0.3, PALE);
      fbox(out, 'trim', F, u(a), u(b), 5.7, 6.75, -0.1, 0.2, PALE);
    }
    for (const x of [4.45, 6.5, 7.85, 10.15, 11.5, 13.65]) {
      order(out, s * x, LOGGIA - 0.1, 0.7, 4.9, 0.27, d, [1, 0]);
      if (d > 1) box(out, 'trim', s * x - 0.36, s * x + 0.36, 5.7, 6.9, LOGGIA - 0.44, LOGGIA + 0.26, PALE, false);
      order(out, s * x, LOGGIA - 0.1, d > 1 ? 6.9 : 6.7, 9.85, 0.24, d, [1, 0]);
    }
    for (const x of [5.5, 9, 12.55]) for (const [low, top] of [[1.2, 4.3], [6.3, 9.2]]) light(out, W, { u: u(s * x), low, half: 0.68, top, round: true, frame: 0.2, bars: [1, 2] }, Math.min(d, 2));
  }
}

const T = 3.65, // half the tower
  T0 = 0.12,
  T1 = -7.3;
/** The four faces of the tower as frames whose u runs from -3.65 to 3.65. */
const FACES = [[[0, T0], [1, 0]], [[T, (T0 + T1) / 2], [0, -1]], [[-T, (T0 + T1) / 2], [0, 1]], [[0, T1], [-1, 0]]].map(([c, a]) => facade(c, a));
function tower(out, d) {
  box(out, 'stone', -T, T, -1.4, 22.2, T1, T0, STONE, false);
  const ringAt = (y, Y, e, color) => box(out, 'trim', -T - e, T + e, y, Y, T1 - e, T0 + e, color);
  ringAt(16.95, 17.4, 0.6, SOILED);
  ringAt(21.85, 22.3, 0.65, SOILED);
  if (d > 1) {
    ringAt(16.75, 16.98, 0.35, PALE);
    ringAt(21.6, 21.88, 0.38, PALE);
    ringAt(12.55, 12.8, 0.14, PALE);
    ringAt(17.4, 17.55, 0.12, PALE);
    ringAt(18.05, 18.2, 0.1, PALE);
    box(out, 'trim', -T - 0.6, T + 0.6, TOP - 0.45, TOP, -1.9, T0 + 0.6, SOILED);
    box(out, 'trim', -T - 0.35, T + 0.35, TOP - 0.65, TOP - 0.42, -1.9, T0 + 0.35, PALE);
    box(out, 'trim', -T - 0.28, T + 0.28, 4.95, 5.2, -1.9, T0 + 0.28, PALE);
    box(out, 'trim', -T - 0.3, T + 0.3, 5.5, 5.75, -1.9, T0 + 0.35, SOILED);
    box(out, 'trim', -T - 0.12, T + 0.12, -1, 0.7, -1.9, T0 + 0.12, STONE);
  }
  FACES.forEach((F, side) => {
    if (d > 1) balustrade(out, F, -T, T, 22.3, 23.5, 0.02, d, { pier: 2.4, color: PALE, step: 0.44, thick: 0.34 });
    else fbox(out, 'trim', F, -T, T, 22.3, 23.5, -0.34, 0.02, PALE);
    if (!d) return;
    // the corners' rusticated piers
    const base = side ? 11.3 : -0.4;
    if (d > 1) for (const s of [1, -1]) {
      const [a, b] = s > 0 ? [2.85, T] : [-T, -2.85];
      for (const [y, Y] of [[base, 16.75], [17.55, 21.6]]) {
        if (d < 3) { rib(out, 'stone', F, a, b, Math.max(y, 0.7), Y, 0, 0.16, STONE); continue; }
        const n = Math.round((Y - y) / 0.5);
        for (let i = 0; i < n; i++) rib(out, 'stone', F, a, b, y + ((Y - y) * i) / n + 0.03, y + ((Y - y) * (i + 1)) / n - 0.03, 0, 0.17, STONE);
      }
    }
    // third floor: lattice panels, three pairs of columns, two windows, the king's name
    for (const u of [-1.09, 1.09]) light(out, F, { u, low: 13, half: 0.5, top: 15.5, round: true, frame: 0.14, bars: [1, 3] }, d);
    if (d > 1) {
      for (const s of [1, -1]) flat(out, 'glass', F, s > 0 ? 0.75 : -2.75, s > 0 ? 2.75 : -0.75, 11.75, 12.4, 0.07, GLASS);
      if (d > 2) for (const s of [1, -1]) for (let i = 0; i < 6; i++) for (const k of [0, 1]) strip(out, 'trim', F, [s * 0.75 + (s * (i + k)) / 3, 11.75], [s * 0.75 + (s * (i + 1 - k)) / 3, 12.4], 0.13, 0.08, PALE);
      for (const u of [-2.55, -1.95, -0.32, 0.32, 1.95, 2.55]) order(out, ...ground(F, u, 0.3), 12.8, 16, 0.19, d, along(F));
      fbox(out, 'trim', F, -2.85, 2.85, 16, 16.75, -0.05, 0.42, PALE, { bottom: true });
      if (!side) letters(out, 'trim', F, 'KAMEHAMEHA ELIMA KA MOI', 0, 16.25, 0.3, 0.48, SOILED, { wide: 0.5, weight: 0.2, gap: 0.22 });
    }
    // top floor: clock between two windows
    const y = 19.75;
    if (d < 2) fan(out, 'trim', Array.from({ length: 10 }, (_, i) => F.P(1.0 * Math.cos(i * 0.62832), y + Math.sin(i * 0.62832), 0.1)), SHADE);
    else {
      const n = d > 2 ? 28 : 16,
        at = (r, e) => Array.from({ length: n }, (_, i) => F.P(r * Math.cos((i / n) * 6.28318), y + r * Math.sin((i / n) * 6.28318), e));
      fan(out, 'trim', at(1.24, 0.12), PALE);
      fan(out, 'trim', at(1, 0.17), SHADE);
      ring(out, F, 0, y, 1.13, 0.24, n, 0.22, PALE);
      for (let i = 0; i < 12; i++) {
        const q = (i / 12) * 6.28318;
        strip(out, 'trim', F, [0.66 * Math.sin(q), y + 0.66 * Math.cos(q)], [0.92 * Math.sin(q), y + 0.92 * Math.cos(q)], 0.22, 0.1, GILT);
      }
      for (const [q, l] of [[2.1, 0.5], [1.05, 0.8]]) strip(out, 'trim', F, [0, y], [l * Math.sin(q), y + l * Math.cos(q)], 0.26, 0.07, GILT);
    }
    for (const u of [-2.05, 2.05]) light(out, F, { u, low: 18.4, half: 0.35, top: 20.75, round: true, frame: 0.16, bars: [1, 3] }, d);
    if (d > 2) {
      if (!side) letters(out, 'trim', F, 'UA MAU KE EA O KA AINA I KA PONO', 0, 21.18, 0.26, 0.08, SOILED, { wide: 0.5, weight: 0.2, gap: 0.2 });
      for (let i = 0; i < 16; i++) ring(out, F, -2.6 + i * 0.347, 17.8, 0.15, 0.07, 8, 0.06, SOILED);
    }
  });
  for (const x of [-T + 0.25, T - 0.25]) for (const z of [T1 + 0.25, T0 - 0.25]) if (d) urn(out, x, 23.5, z, d, 1.05);
  rod(out, 'trim', [0, 22.2, -3.6], [0, 30, -3.6], pick(d, 0.3, 0.22, 0.14, 0.12), SASH, { caps: true });
  if (d > 1) flag(out, 'trim', [0, 29.8, -3.6], 2.6, 1.45, [0.8, 0.6], d);
  // the front's two lower floors: columns in pairs, the arched door, two windows over it
  const F = FACES[0];
  if (!d) return;
  const door = arch({ u: 0, half: 1.35, low: -0.05, spring: 2.65, round: true }, pick(d, 0, 4, 8, 12));
  pane(out, 'glass', F, door, 0.06, SHADE);
  if (d > 1) {
    const rim = arch({ u: 0, half: 1.75, low: -0.05, spring: 2.65, round: true }, pick(d, 0, 4, 8, 12));
    band(out, 'trim', F, door, rim, 0.16, PALE);
    reveal(out, 'trim', F, rim, rim, 0, 0.16, PALE);
    if (d > 2) for (const u of [-0.45, 0.45]) flat(out, 'trim', F, u - 0.05, u + 0.05, 0, 3.9, 0.12, BRONZE);
  }
  for (const u of [-1.09, 1.09]) light(out, F, { u, low: 6.9, half: 0.5, top: 9.6, round: true, frame: 0.14, bars: [1, 3] }, d);
  if (d < 2) return;
  for (const u of [-2.55, -1.95, 1.95, 2.55]) order(out, u, T0 + 0.3, 0.7, 4.75, 0.2, d, [1, 0]);
  for (const u of [-2.55, -1.95, -0.32, 0.32, 1.95, 2.55]) order(out, u, T0 + 0.3, 6.85, 9.9, 0.19, d, [1, 0]);
  fbox(out, 'trim', F, -2.85, 2.85, 4.7, 5.0, -0.05, 0.48, PALE, { bottom: true });
  fbox(out, 'trim', F, -2.85, 2.85, 5.74, 6.85, -0.05, 0.5, PALE, { bottom: true });
  fbox(out, 'trim', F, -2.85, 2.85, 9.9, TOP - 0.6, -0.05, 0.48, PALE, { bottom: true });
}
const ground = (F, u, e) => { const p = F.P(u, 0, e); return [p[0], p[2]]; };
const along = (F) => { const v = minus(F.P(1, 0, 0), F.P(0, 0, 0)); return [v[0], v[2]]; };

function roofs(out, d) {
  // within the balustrades: hips over the pavilions, two more across the middle
  for (const s of [1, -1]) {
    const m = (a, b) => (s > 0 ? [a, b] : [-b, -a]);
    const [a, b] = m(15.2, 26.1),
      [r0, r1] = m(20.4, 20.9);
    box(out, 'roof', ...m(IN + 0.02, HALF - 0.4), TOP - 0.1, 12.25, DEEP + 0.4, -0.4, FLAT, false);
    hip(out, 'roof', [a, -35.9, b, -0.7], 12.25, [r0, -30.6, r1, -5.8], 14.35, ROOF);
    if (d > 1) for (const z of [-30.4, -6]) box(out, 'trim', s * 20.65 - 0.22, s * 20.65 + 0.22, 14.2, 14.9, z - 0.22, z + 0.22, SOILED, false);
  }
  box(out, 'roof', -IN - 0.1, IN + 0.1, TOP - 0.1, 11.8, -35, LOGGIA - 0.2, FLAT, false);
  hip(out, 'roof', [-15, -18.7, 15, -6], 11.8, [-10.4, -12.1, 10.4, -11.8], 14.4, ROOF);
  hip(out, 'roof', [-15, -30.6, 15, -19.2], 11.8, [-10.4, -25.1, 10.4, -24.8], 14.4, ROOF);
}
function rear(out, d) {
  const wall = (a, b, marks, o = {}) => floors(out, wallFace(a, b), Math.hypot(b[0] - a[0], b[1] - a[1]), marks, d, { fine: pick(d, 0, 1, 1, 2), balusters: false, ...o });
  // the neck
  box(out, 'stone', -9.5, 12.85, -1.4, TOP, -57.5, -35, STONE, false);
  wall([12.85, DEEP], [12.85, -57], [2.6, 6.3, 10, 13.7, 17.4]);
  wall([-9.5, -57.3], [-9.5, DEEP], [2.6, 6.3, 10, 13.7, 17.4]);
  box(out, 'roof', -9.1, 12.45, TOP - 0.1, 11.7, -57.6, -35.1, FLAT, false);
  const lean = (x0, x1, y0, y1, z0, z1) => {
    const p = [[x0, y0], [x1, y1]];
    face(out, 'roof', [[p[0][0], y0, z0], [p[1][0], y1, z0], [p[1][0], y1, z1], [p[0][0], y0, z1]], [Math.sign(x0 - x1) * 0.4, 1, 0], ROOF);
    for (const [z, w] of [[z0, -1], [z1, 1]]) face(out, 'roof', [[x0, y0, z], [x1, y1, z], [x1, TOP, z], [x0, TOP, z]], [0, 0, w], ROOF);
    face(out, 'roof', [[x1, y1, z0], [x1, y1, z1], [x1, TOP, z1], [x1, TOP, z0]], [Math.sign(x1 - x0), 0, 0], SHADED);
  };
  lean(-9, -3.3, 12, 14.3, -58, -34.9);
  lean(12.3, 6, 12, 14.2, -58, -34.9);
  if (d) for (const [x0, x1, z0, z1, h] of [[-1.8, 3.2, -48.5, -44.5, 13.75], [-1.2, 3, -40.5, -37.2, 13.9], [-1.6, 3, -55.5, -51, 13.2]]) box(out, 'roof', x0, x1, 11.6, h, z0, z1, FLAT, false);
  // the second block
  const [z0, z1] = [-75.3, -57.2];
  box(out, 'stone', -HALF, HALF, -1.4, TOP, z0, z1, STONE, false);
  wall([HALF, z1], [HALF, z0], [2.6, 6.8, 11.2, 15.4]);
  wall([-HALF, z0], [-HALF, z1], [2.6, 6.8, 11.2, 15.4]);
  wall([HALF, z0], [-HALF, z0], pick(d, [], [4, 11, 18, 35, 42, 49], [2.6, 6.2, 9.8, 13.4, 17, 20.6, 24.7, 28.4, 32.5, 36.1, 39.7, 43.3, 46.9, 50.5], [2.6, 6.2, 9.8, 13.4, 17, 20.6, 24.7, 28.4, 32.5, 36.1, 39.7, 43.3, 46.9, 50.5]));
  wall([-HALF, z1], [-9.5, z1], [2.4, 5.7, 9, 12.3, 15.4]);
  wall([12.85, z1], [HALF, z1], [2.4, 5.7, 9, 12]);
  box(out, 'roof', -HALF + 0.4, HALF - 0.4, TOP - 0.1, 11.9, z0 + 0.4, z1 - 0.4, FLAT, false);
  for (const s of [1, -1]) {
    const m = (a, b) => (s > 0 ? [a, b] : [-b, -a]);
    const [a, b] = m(15.2, 26.1),
      [r0, r1] = m(20.4, 20.9);
    hip(out, 'roof', [a, z0 + 0.7, b, z1 - 0.7], 12, [r0, -69.8, r1, -62.8], 14.2, ROOF);
    const [e, f] = m(7.1, 15.1),
      [q0, q1] = m(8.4, 9);
    hip(out, 'roof', [e, z0 + 0.7, f, z1 - 0.7], 12, [q0, -69.8, q1, -62.8], 14.2, ROOF);
  }
}
/** Kamehameha I in gilded cloak, girdle and helmet, his right hand held out, a spear in the left. */
function statue(out, d) {
  if (d < 1) return box(out, 'trim', -0.9, 0.9, -0.8, 3.6, 23.3, 25.1, WHITE, false);
  const [X, Z, G] = [0.2, 24.2, 0.12];
  for (const [h, w] of [[0.1, 1.95], [0.22, 1.72], [0.34, 1.5]]) box(out, 'trim', X - w, X + w, -0.8, G + h, Z - w, Z + w, STEPS, false);
  const tier = (y, Y, w, v = w) => tube(out, 'trim', [[y, w], [Y, v]].map(([h, r]) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [X + a * r, G + h, Z + b * r])), WHITE, { a: false });
  tier(0.3, 0.75, 1.25);
  tier(0.75, 1.25, 1.12, 0.98);
  tier(1.25, 2.25, 0.86);
  tier(2.25, 2.42, 1.0);
  const n = pick(d, 4, 8, 14, 22);
  lathe(out, 'trim', [X, Z], [[G + 2.4, 0.68, 0.68], [G + 2.95, 0.64, 0.64], [G + 3.05, 0.74, 0.74], [G + 3.15, 0.7, 0.7]], n, WHITE);
  if (d > 1) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) flat(out, 'trim', facade([X + a * 0.86, Z + b * 0.86], [b, -a]), -0.55, 0.55, G + 1.4, G + 2.12, 0.05, GOLD);
  const at = stand([X, Z], G + 3.15, 2.5, 0);
  man(out, 'trim', at, { re: [0.24, 0.7, 0.1], rh: [0.3, 0.83, 0.24], le: [-0.2, 0.66, 0.02], lh: [-0.2, 0.62, 0.14] }, BRONZE, Math.max(d, 2), { hat: 0.05 });
  // the feather cloak hangs from both shoulders, the girdle in front, the crested helmet over all
  const cloak = [[0.95, 0.09, -0.02], [0.8, 0.17, -0.05], [0.5, 0.2, -0.09], [0.12, 0.22, -0.12]];
  for (const g of [1, -1]) for (let i = 0; i + 1 < cloak.length; i++) {
    const row = ([h, w, b]) => [[-w, h - (h > 0.9 ? 0.1 : 0), b + 0.12], [-w * 0.6, h - (h > 0.9 ? 0.1 : 0), b - 0.02], [w * 0.6, h - (h > 0.9 ? 0.1 : 0), b - 0.02], [w, h - (h > 0.9 ? 0.1 : 0), b + 0.12]].map(([p, q, r]) => at([p, q, r - (g > 0 ? 0 : 0.012)]));
    const [p, q] = [row(cloak[i]), row(cloak[i + 1])];
    for (let k = 0; k < 3; k++) face(out, 'trim', [p[k], p[k + 1], q[k + 1], q[k]], [(k - 1) * 0.6 * -g, 0, g], GOLD);
  }
  limb(out, 'trim', at([0, 0.44, 0.05]), at([0, 0.66, 0.04]), 0.28, 0.27, pick(d, 4, 5, 7, 10), GOLD);
  limb(out, 'trim', at([0, 0.98, 0.0]), at([0, 1.06, 0.03]), 0.15, 0.1, pick(d, 4, 5, 7, 10), GOLD);
  rod(out, 'trim', at([-0.2, 0.02, 0.15]), at([-0.2, 1.22, 0.15]), 0.06, BRONZE, { caps: true });
}

function build(out, d) {
  front(out, d);
  roofs(out, d);
  rear(out, d);
  statue(out, d);
}
const skyline = (out) => build(out, 0);
const OVER = undefined;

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

