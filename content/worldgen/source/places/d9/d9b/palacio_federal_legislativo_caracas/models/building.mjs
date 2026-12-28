/**
 * Palacio Federal Legislativo, Caracas (Luciano Urdaneta, 1872-1877): the seat of Venezuela's parliament, a block of white
 * and cream halls round a garden court. North side: the Federal Palace with its bowed colonnade under a gilded, ribbed
 * elliptical dome and lantern, porticoes of six columns and gabled end pavilions. South side: the Legislative Palace, one
 * long hall with a portico of six columns under a tall pediment, pedimented arched windows and a balustrade. Two-storey
 * wings with gabled gateways join them, and concave quarter rounds fill the southern corners.
 *
 * Frame (footprint.json, heading -11.04): +X along the halls to the east, +Z to the south, origin at the fountain in the
 * court, Y = 0 the court. The street falls to the south-east, so walls run three metres below Y = 0. The model is
 * symmetrical about x = 0. Levels: 0 skyline … 3 closeup.
 */
export const surfaces = {
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.92 },
  trim: { slot: 'trim', graph: 'plaster_lime', roughness: 0.9 },
  gold: { slot: 'roof', localRef: 'palette:#ffffff', roughness: 0.38, metalness: 0.45 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.6 },
  base: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 0.95 },
};
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  extrude,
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
const CREAM = rgb('eee3c4'),
  PALE = rgb('f1eee5'),
  RELIEF = rgb('d9d3c4'),
  PLINTH = rgb('7b5844'),
  BRONZE = rgb('7d5c34'),
  GOLD = rgb('d8a437'),
  RIB = rgb('b98426'),
  LOUVRE = rgb('8f9298'),
  ROOF = rgb('a59d8c'),
  RED = rgb('b9442f'),
  MAROON = rgb('7d4d49'),
  PAVE = rgb('b9b4a8'),
  SHADE = rgb('2b2624'),
  GLASS = rgb('2f2b2b'),
  SASH = rgb('4a4038'),
  HAZE = rgb('8d8373'), // a row of windows seen from afar
  WATER = rgb('54706c'),
  FLAG = ['f2c51d', '1f3f9a', 'c81f2b'].map((c) => rgb(c));

const LOW = -3; // walls run down into the falling street
const CAPITAL = 7.2; // top of the northern columns
const CORNICE = 9.9;
const range = (n) => Array.from({ length: n }, (_, i) => i);

// ------------------------------------------------------------------------------------ vocabulary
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

/** Rusticated corner stones up one edge of a wall: alternating long and short. */
function quoins(out, F, u, dir, y, Y, detail, { step = 0.62, color = PALE, d = 0.08 } = {}) {
  if (detail < 2) return;
  const n = Math.round((Y - y) / step),
    h = (Y - y) / n;
  for (let i = 0; i < n; i++) {
    const w = i % 2 ? 0.55 : 0.95,
      [a, b] = dir > 0 ? [u, u + w] : [u - w, u];
    if (detail === 3) rib(out, 'trim', F, a, b, y + h * i + 0.04, y + h * (i + 1) - 0.04, 0, d, color);
    else flat(out, 'trim', F, a, b, y + h * i + 0.05, y + h * (i + 1) - 0.05, d, color);
  }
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

/** A wall seen from outside on the east half, or its mirror image on the west half (s = -1). */
const face = (s, a, b) => (s > 0 ? wallFace(a, b) : wallFace([-b[0], b[1]], [-a[0], a[1]]));
const mirror = (s, ring) => (s > 0 ? ring : ring.map(([x, z]) => [-x, z]).reverse());

/** A flat roof behind a parapet: the parapet's ring from y to Y and the roof inside it. */
function parapet(out, ring, inner, y, Y, roof) {
  extrude(out, 'trim', ring, y, Y, PALE, { holes: [inner] });
  extrude(out, 'base', inner, roof - 0.05, roof, ROOF);
}

/** The brown plinth along a wall. */
function plinth(out, F, a, b, y, d, detail) {
  if (detail < 2) flat(out, 'base', F, a, b, LOW, y, 0.04, PLINTH);
  else fbox(out, 'base', F, a, b, LOW, y, -0.05, d, PLINTH);
}
/** A cornice; two plain courses from the street, one from the district, none from afar. */
function crown(out, F, a, b, y, Y, d, detail, options = {}) {
  if (detail < 1) return;
  if (detail !== 2) return cornice(out, F, a, b, y, Y, d, detail, options);
  const h = Y - y,
    e = options.ends ?? 0;
  course(out, F, a - e * d * 0.4, b + e * d * 0.4, y + h * 0.1, y + h * 0.6, d * 0.4);
  course(out, F, a - e * d, b + e * d, y + h * 0.6, Y, d);
}
/** A window: a dark pane from afar, framed from the street, with bars, sill and keystone from close by. */
function win(out, F, o, detail) {
  if (detail < 1) flat(out, 'glass', F, o.u - o.half, o.u + o.half, o.low, o.top - (o.round ? 0.3 : 0), 0.05, GLASS);
  else light(out, F, detail === 2 ? { ...o, bars: [0, o.half > 0.9 ? 1 : 0], sill: false, key: false } : o, detail);
}

/** A pilaster with a brown-gold leaf capital. */
function pilaster(out, F, u, y0, y1, detail, { half = 0.42, d = 0.2, cap = BRONZE, c = 0.95 } = {}) {
  if (detail < 2) {
    flat(out, 'trim', F, u - half, u + half, y0, y1 - (cap === PALE ? 0 : c), 0.05, PALE);
    if (cap !== PALE) flat(out, 'trim', F, u - half, u + half, y1 - c, y1, 0.07, cap);
    return;
  }
  if (detail < 3) {
    if (cap === PALE) return fbox(out, 'trim', F, u - half, u + half, y0, y1, 0, d, PALE);
    fbox(out, 'trim', F, u - half, u + half, y0, y1 - c, 0, d, PALE);
    fbox(out, 'trim', F, u - half - 0.12, u + half + 0.12, y1 - c, y1, 0, d + 0.14, cap, { bottom: true });
    return;
  }
  fbox(out, 'trim', F, u - half, u + half, y0, y1 - c, 0, d, PALE);
  fbox(out, 'trim', F, u - half - 0.1, u + half + 0.1, y0, y0 + 0.4, 0, d + 0.1, PALE);
  fbox(out, 'trim', F, u - half - 0.06, u + half + 0.06, y1 - c, y1 - c * 0.45, 0, d + 0.1, cap, { bottom: true });
  fbox(out, 'trim', F, u - half - 0.18, u + half + 0.18, y1 - c * 0.45, y1, 0, d + 0.2, cap, { bottom: true });
}

/** A free-standing column; a flat strip from afar. */
function shaft(out, [x, z], r, y0, y1, detail, order, cap) {
  if (detail < 1) return flat(out, 'trim', z < 0 ? wallFace([x + r, z], [x - r, z]) : wallFace([x - r, z], [x + r, z]), 0, 2 * r, y0, y1, r, PALE);
  if (detail === 3) return column(out, [x, z], r, y0, y1, 3, { order, color: PALE, cap });
  const n = detail > 1 ? 8 : 4,
    c = order === 'corinthian' ? r * 2.3 : r * 1.1;
  lathe(out, 'trim', [x, z], detail > 1 ? [[y0, r * 1.3, r * 1.3], [y0 + r * 0.6, r * 1.3, r * 1.3], [y0 + r * 0.7, r, r], [y1 - c, r * 0.86, r * 0.86]] : [[y0, r, r], [y1 - c, r * 0.88, r * 0.88]], n, PALE, { capTop: detail < 2 });
  if (detail > 1) lathe(out, 'trim', [x, z], [[y1 - c, r * 0.95, r * 0.95], [y1 - c * 0.2, r * 1.35, r * 1.35]], 6, cap, { capTop: false, capBottom: true });
  abox(out, 'trim', [x - r * 1.3, detail > 1 ? y1 - c * 0.2 : y1 - c, z - r * 1.3], [x + r * 1.3, y1, z + r * 1.3], cap);
}

/** The entablature over the northern columns: architrave, frieze with its scrolls, cornice on blocks. */
function entablature(out, F, a, b, detail, { y = CAPITAL, Y = CORNICE, d = 0.1, ends = 0 } = {}) {
  const h = Y - y;
  if (detail < 1) return;
  if (detail > 2) course(out, F, a, b, y + h * 0.28, y + h * 0.34, d + 0.12);
  if (detail === 3) {
    const n = Math.max(1, Math.round((b - a) / 0.95));
    for (const i of range(n)) flat(out, 'trim', F, a + ((b - a) * (i + 0.18)) / n, a + ((b - a) * (i + 0.82)) / n, y + h * 0.4, y + h * 0.6, d + 0.03, RELIEF);
  }
  crown(out, F, a, b, y + h * 0.66, Y, d + 0.75, detail, { ends, blocks: 1 });
}

// ------------------------------------------------------------------------------------ the Federal Palace (north)
const BOW = 12.4;
/** The line of the bowed colonnade, from the east end to the west end. */
const bow = (detail, out = 0) => {
  const xs = detail > 1 ? [BOW, 10, 7.6, 5.3, 3, -3, -5.3, -7.6, -10, -BOW] : [BOW, 7.6, 3, -3, -7.6, -BOW];
  return xs.map((x) => [x * (1 + out / 14), -56.3 - out - 3.9 * (1 - (x / BOW) ** 2)]);
};
/** The wall behind it. */
const bowWall = (detail) => (detail > 0 ? [12.2, 6.7, 2.2, -2.2, -6.7, -12.2] : [12.2, 4, -4, -12.2]).map((x) => [x, -51.8 - 3.9 * (1 - (x / 12.2) ** 2)]);

/** The curved attic over the middle of the bow with the arms of the republic. */
function attic(out, z, detail) {
  const A = wallFace([3, z], [-3, z]);
  const crest = [[-0.1, CORNICE], [-0.1, 11.5], [0.7, 11.6], ...range([0, 4, 7, 11][detail]).map((i, _, all) => [3 - 2 * Math.cos((i / (all.length - 1)) * Math.PI), 11.7 + 1.5 * Math.sin((i / (all.length - 1)) * Math.PI)]), [5.3, 11.6], [6.1, 11.5], [6.1, CORNICE]];
  pane(out, 'trim', A, crest, 0.1, PALE);
  pane(out, 'trim', A, [...crest].reverse(), -0.5, PALE);
  for (let i = 0; i + 1 < crest.length; i++) quad4(out, 'trim', A.P(...crest[i], 0.1), A.P(...crest[i + 1], 0.1), A.P(...crest[i + 1], -0.5), A.P(...crest[i], -0.5), PALE);
  if (detail > 1) {
    // Shield, wreath and horse in one raised disc of bronze.
    const n = detail === 3 ? 16 : 8;
    const disc = (r, k) => range(n).map((i) => [3 + r * Math.cos((i / n) * 6.28318), 11.75 + r * k * Math.sin((i / n) * 6.28318)]);
    pane(out, 'gold', A, disc(0.95, 1.05), 0.2, BRONZE);
    if (detail === 3) pane(out, 'gold', A, disc(0.55, 1.1), 0.26, GOLD);
  } else flat(out, 'gold', A, 2.1, 3.9, 10.8, 12.7, 0.14, BRONZE);
}

function centre(out, detail) {
  const back = [[-24.6, -41.4], [-13, -41.4], [-7, -39], [7, -39], [13, -41.4], [24.6, -41.4]];
  const wall = bowWall(detail);
  extrude(out, 'plaster', [[24.6, -51.8], ...wall, [-24.6, -51.8], ...back], LOW, 10.6, CREAM, { topSlot: 'base', topColor: ROOF });
  const deck = bow(detail);
  // The bow's entablature and terrace, its balustrade and attic.
  extrude(out, 'trim', [...deck, [-BOW, -51.6], [BOW, -51.6]], CAPITAL, 10.4, PALE, { bottom: true, topSlot: 'base', topColor: ROOF });
  if (detail > 0) extrude(out, 'base', [...bow(detail, 0.9), [-13, -51.6], [13, -51.6]], LOW, 0.15, PAVE);
  for (let i = 0; i + 1 < deck.length; i++) {
    const F = wallFace(deck[i], deck[i + 1]);
    entablature(out, F, 0, F.length, detail);
    if (i === (deck.length - 2) / 2 || detail < 1) continue;
    if (detail > 0) fbox(out, 'trim', F, 0, F.length, CORNICE, 10.55, -0.5, 0.02, PALE);
    balustrade(out, F, 0, F.length, detail > 0 ? 10.55 : 10.3, 11.4, 0, detail, { pier: 9, thick: 0.34, step: 0.75 });
  }
  for (const s of [-1, 1]) {
    const F = face(s, [BOW, -51.8], [BOW, -56.3]);
    entablature(out, F, 0, F.length, detail);
    if (detail > 0) balustrade(out, F, 0, F.length, 10.4, 11.4, 0, detail, { pier: 5, thick: 0.34, step: 0.75 });
  }
  if (detail > 0) attic(out, deck[detail > 1 ? 4 : 2][1], detail);
  // Columns: two at the ends, two between, two in the middle with a caryatid on a scrolled pedestal before each.
  for (const x of detail > 0 ? [12, 7.8, 3.3, -3.3, -7.8, -12] : [12, 4, -4, -12]) {
    const z = -55.5 - 3.9 * (1 - (x / BOW) ** 2);
    shaft(out, [x, z], 0.47, 0.15, CAPITAL, detail, 'corinthian', BRONZE);
    if (Math.abs(x) > 4 || detail < 1) continue;
    abox(out, 'trim', [x - 0.8, 0, -61.6], [x + 0.8, 2.5, -60.1], PALE, { bottom: false });
    if (detail > 1) abox(out, 'trim', [x - 0.95, 2.5, -61.75], [x + 0.95, 2.75, -59.95], PALE);
    figure(out, 'trim', [x, -60.85], detail > 1 ? 2.75 : 2.5, 3.9, PALE, detail);
  }
  // The wall behind: arched doors between pairs of pilasters.
  for (let i = 0; i + 1 < wall.length; i++) {
    const F = wallFace(wall[i], wall[i + 1]),
      m = F.length / 2;
    if (detail < 1) {
      flat(out, 'glass', F, m - 1.1, m + 1.1, 0.4, 5, 0.04, GLASS);
      continue;
    }
    win(out, F, { u: m, low: 0.3, half: 1.15, top: 5.4, round: true, bars: [1, 3], sill: false, key: true }, detail);
    for (const u of [0.55, 1.5, F.length - 1.5, F.length - 0.55]) if (detail > 1 || u < 1 || u > F.length - 1) pilaster(out, F, u, 0.15, CAPITAL, detail, { half: 0.36, d: 0.12 });
  }
  for (const s of [-1, 1]) {
    // The straight walls between bow and portico.
    const F = face(s, [24.6, -51.8], [12.2, -51.8]);
    if (detail > 0) extrude(out, 'trim', mirror(s, [[24.6, -51.8], [12.2, -51.8], [12.2, -51.35], [24.6, -51.35]]), 10.5, 11.6, PALE);
    entablature(out, F, 0, 12.4, detail);
    plinth(out, F, 0, 12.4, 0.9, 0.12, detail);
    for (const u of detail > 0 ? [3.4, 8.8] : [6]) win(out, F, { u, low: 1.3, half: 1.05, top: 5.6, round: true, bars: [1, 3], key: true }, detail);
    if (detail > 0) for (const u of [0.8, 1.7, 5.6, 6.6, 11, 11.9]) pilaster(out, F, u, 0.9, CAPITAL, detail, { half: 0.38 });
  }
}

/** Portico and end pavilion of one side. */
function pavilion(out, s, detail) {
  const x0 = 24.6,
    x1 = 37.2,
    x2 = 48.5;
  extrude(out, 'plaster', mirror(s, [[x2, -38.8], [x2, -53.3], [x1, -53.3], [x1, -51.8], [x0, -51.8], [x0, -41.5], [x1, -41.5], [x1, -38.8]]), LOW, CAPITAL, CREAM, { top: false });
  const upper = [[x2, -38.8], [x2, -53.3], [x1, -53.3], [x1, -57.4], [x0, -57.4], [x0, -41.5], [x1, -41.5], [x1, -38.8]],
    k = 0.45,
    inner = [[x2 - k, -38.8 - k], [x2 - k, -53.3 + k], [x1 - k, -53.3 + k], [x1 - k, -57.4 + k], [x0 + k, -57.4 + k], [x0 + k, -41.5 - k], [x1 + k, -41.5 - k], [x1 + k, -38.8 - k]];
  extrude(out, 'trim', mirror(s, upper), CAPITAL, detail > 0 ? CORNICE : 12.5, PALE, { bottom: true, top: detail < 1, topSlot: 'base', topColor: ROOF });
  if (detail > 0) parapet(out, mirror(s, upper), mirror(s, inner), CORNICE, 12.5, 11.3);
  const faces = [[[x2, -38.8], [x2, -53.3]], [[x2, -53.3], [x1, -53.3]], [[x1, -53.3], [x1, -57.4]], [[x1, -57.4], [x0, -57.4]], [[x0, -57.4], [x0, -51.8]], [[x1, -38.8], [x2, -38.8]]].map(([a, b]) => face(s, a, b));
  faces.forEach((F, i) => {
    entablature(out, F, 0, F.length, detail, { ends: i < 2 || i === 3 ? 0.9 : 0 });
    if (detail > 1 && i) course(out, F, 0, F.length, 12.2, 12.5, 0.12);
  });
  // The gable over the end, its arched door between three pilasters on either side.
  const [E, N, , P, , S] = faces;
  if (detail < 1) gable(out, E, 7.25, 7.6, CORNICE, 4.9, 0.5, PALE, 'trim', -0.45);
  else pediment(out, E, 7.25, 7.9, CORNICE, 4.9, { d: 0.12, out: 0.75, back: -0.45, h: 0.5, color: PALE, blocks: 0.8 }, detail);
  for (const [F, w] of detail > 0 ? [[E, 14.5], [N, 11.3], [S, 11.3]] : [[E, 14.5], [N, 11.3]]) plinth(out, F, -0.14, w + 0.14, 1.9, 0.14, detail);
  win(out, E, { u: 7.25, low: 0.6, half: 1.5, top: 6.4, round: true, frame: 0.42, bars: [1, 4], sill: false, key: true }, detail);
  if (detail > 1) flat(out, 'trim', E, 6.2, 8.3, 7.4 - 0.1, 7.75, 0.14, RELIEF);
  for (const u of detail > 0 ? [0.55, 2.05, 3.55, 10.95, 12.45, 13.95] : []) pilaster(out, E, u, 1.9, CAPITAL, detail, { half: 0.5, d: 0.26 });
  for (const F of detail > 0 ? [N, S] : [N]) {
    for (const u of [3.3, 8]) win(out, F, { u, low: 1.95, half: 1.05, top: 6, round: true, bars: [1, 3], key: true }, detail);
    if (detail > 0) for (const u of [1.2, 5.65, 10.7]) pilaster(out, F, u, 1.9, CAPITAL, detail);
    if (detail > 2) quoins(out, F, F === N ? 0 : 11.3, F === N ? 1 : -1, 1.9, CAPITAL, detail);
  }
  // The portico: floor, back wall, six columns closer at the ends than in the middle.
  if (detail > 0) extrude(out, 'base', mirror(s, [[x1 + 0.3, -53], [x1 + 0.3, -58.1], [x0 - 0.3, -58.1], [x0 - 0.3, -51.6], [x1 + 0.3, -51.6]]), LOW, 0.15, PAVE);
  const B = face(s, [x1, -51.8], [x0, -51.8]);
  for (const u of detail > 0 ? [2.9, 6.3, 9.7] : [6.3]) win(out, B, { u, low: 0.4, half: 1.1, top: 5.4, round: true, bars: [1, 3], sill: false, key: true }, detail);
  if (detail > 1) for (const u of [1.1, 4.6, 8, 11.5]) pilaster(out, B, u, 0.15, CAPITAL, detail, { d: 0.12 });
  for (const u of detail > 0 ? [0.55, 2.8, 5.05, 7.55, 9.8, 12.05] : [0.6, 4.4, 8.2, 12]) {
    const [x, , z] = P.P(u, 0, -0.6);
    shaft(out, [x, z], 0.47, 0.15, CAPITAL, detail, 'corinthian', BRONZE);
  }
}

/** The one-storey gallery of the court behind the dome. */
function gallery(out, detail) {
  const line = detail > 0 ? [[-24, -35.6], [-11.8, -34], [-6, -33.6], [0, -33.2], [6, -33.6], [11.8, -34], [24, -35.6]] : [[-24, -35.6], [0, -33.2], [24, -35.6]];
  const back = line.map(([x, z]) => [x, z - 0.45]);
  extrude(out, 'plaster', [...line, [24, -41.5], [13, -41.5], [7, -39.1], [-7, -39.1], [-13, -41.5], [-24, -41.5]], LOW, 5.7, CREAM, { topSlot: 'base', topColor: ROOF });
  for (let i = 0; i + 1 < line.length; i++) {
    const F = wallFace(line[i], line[i + 1]);
    if (detail > 0) extrude(out, 'trim', [line[i], line[i + 1], back[i + 1], back[i]], 5.6, 6.2, PALE);
    crown(out, F, 0, F.length, 5.1, 5.75, 0.3, detail, { blocks: 0 });
    if (detail > 1) course(out, F, 0, F.length, LOW, 0.5, 0.1, PLINTH, 'base');
    if (detail < 2) {
      flat(out, 'glass', F, 1, F.length - 1, 0.4, 3.8, 0.05, HAZE);
      continue;
    }
    const n = Math.max(1, Math.round(F.length / 4));
    for (const k of range(n)) {
      win(out, F, { u: (F.length * (k + 0.5)) / n, low: 0.3, half: 0.85, top: 4, round: true, bars: [1, 2], sill: false }, detail);
      if (detail > 2) for (const u of [(F.length * k) / n + 0.35, (F.length * (k + 1)) / n - 0.35]) pilaster(out, F, u, 0.5, 5.1, detail, { half: 0.28, d: 0.12, cap: PALE, c: 0.45 });
    }
  }
}

/** The dome: a white elliptical drum, gilded sheets between ribs, and the louvred lantern with its own small dome. */
function dome(out, detail) {
  const at = [0, -47],
    n = [10, 16, 28, 48][detail];
  lathe(out, 'trim', at, [[10.4, 12.3, 9.4], [11.7, 12.2, 9.3], [11.75, 12.4, 9.5], [12.2, 12.4, 9.5]].filter((_, i) => detail > 1 || i % 3 === 0), n, PALE);
  // Radius shrinks from the rim to the lantern's foot along a quarter ellipse 9.1 m high.
  const m = [2, 4, 7, 11][detail],
    end = Math.acos(3.5 / 11.9);
  const curve = range(m + 1).map((i) => {
    const a = (end * i) / m;
    return [12.15 + 9.1 * Math.sin(a), 11.9 * Math.cos(a), 3.5 + (8.95 - 3.5) * ((Math.cos(a) - Math.cos(end)) / (1 - Math.cos(end)))];
  });
  lathe(out, 'gold', at, curve, n, GOLD, { capTop: detail < 2 });
  if (detail > 1) {
    const ribs = detail === 3 ? 32 : 12;
    for (const k of range(ribs)) {
      const a = (k / ribs) * 6.28318 + 0.02,
        w = 0.07;
      const p = ([y, rx, rz], q, up) => [at[0] + (rx + up) * Math.cos(q), y + up, at[1] + (rz + up) * Math.sin(q)];
      for (let i = 0; i < m; i++) {
        const d0 = w / curve[i][1],
          d1 = w / curve[i + 1][1];
        quad4(out, 'gold', p(curve[i], a + d0, 0.05), p(curve[i], a - d0, 0.05), p(curve[i + 1], a - d1, 0.05), p(curve[i + 1], a + d1, 0.05), RIB);
      }
    }
  }
  const c = [0, -47.4],
    r = [6, 8, 16, 24][detail];
  lathe(out, 'trim', c, [[20.3, 3.75, 3.75], [22.1, 3.65, 3.65], [22.15, 3.8, 3.8], [22.4, 3.8, 3.8]].filter((_, i) => detail > 1 || i % 3 === 0), r, PALE);
  lathe(out, 'trim', c, [[22.4, 3.35, 3.35], [26.5, 3.35, 3.35]], r, LOUVRE, { capTop: detail < 2 });
  if (detail > 0) for (const k of range(8)) {
    const a = (k / 8) * 6.28318 + 0.39;
    const F = facade([c[0] + 3.28 * Math.cos(a), c[1] + 3.28 * Math.sin(a)], [-Math.sin(a), Math.cos(a)].map((v) => -v));
    fbox(out, 'gold', F, -0.16, 0.16, 22.4, 26.6, 0, 0.22, GOLD);
    if (detail < 3) continue;
    // Louvres between the posts.
    const b = a + 0.3927;
    const L = facade([c[0] + 3.12 * Math.cos(b), c[1] + 3.12 * Math.sin(b)], [Math.sin(b), -Math.cos(b)]);
    for (const j of range(6)) fbox(out, 'trim', L, -1.12, 1.12, 22.9 + j * 0.62, 23 + j * 0.62, 0, 0.16, PALE);
  }
  lathe(out, 'gold', c, [[26.45, 3.55, 3.55], [26.8, 3.55, 3.55], [28.1, 3.3, 3.3], [29.4, 2.6, 2.6], [30.4, 1.6, 1.6], [31, 0.7, 0.7], [31.9, 0, 0]].filter((_, i) => detail > 1 || i % 2 === 0), r, GOLD, { capBottom: true });
  // The flag of Venezuela.
  if (detail < 2) abox(out, 'trim', [-0.08, 31.5, -47.48], [0.08, 39.2, -47.32], PALE, { bottom: false });
  else lathe(out, 'trim', c, [[31.5, 0.09, 0.09], [39.2, 0.05, 0.05]], 6, PALE);
  const N = [1, 2, 6, 10][detail];
  const wave = (u, v) => [0.1 + u * 3.9, 38.9 - v * 2.6 - u * 0.5, -47.4 + Math.sin(u * 6.5) * 0.3 * u];
  for (const b of range(3))
    for (const i of range(N)) {
      const q = [wave(i / N, (b + 1) / 3), wave((i + 1) / N, (b + 1) / 3), wave((i + 1) / N, b / 3), wave(i / N, b / 3)];
      quad4(out, 'base', ...q.map(([x, y, z]) => [x, y, z + 0.03]), FLAG[b]);
      quad4(out, 'base', ...[1, 0, 3, 2].map((k) => [q[k][0], q[k][1], q[k][2] - 0.03]), FLAG[b]);
    }
}

// ------------------------------------------------------------------------------------ the wings and gateways
/** One facade of a wing: two storeys of windows between pilasters. */
function storeys(out, F, n, top, detail, { court = false } = {}) {
  const w = F.length / n;
  crown(out, F, 0, F.length, top - 1.9, top - 1.25, 0.45, detail, { blocks: 0 });
  if (detail > 1) {
    course(out, F, 0, F.length, 4.75, 5, 0.16);
    course(out, F, 0, F.length, top - 0.25, top, 0.1);
  }
  plinth(out, F, 0, F.length, 0.5, 0.12, detail);
  if (detail < 1) {
    flat(out, 'glass', F, 1, F.length - 1, 1.3, 3.7, 0.05, HAZE);
    flat(out, 'glass', F, 1, F.length - 1, 5.8, 8, 0.05, HAZE);
    return;
  }
  for (const i of range(n)) {
    const u = w * (i + 0.5);
    win(out, F, court ? { u, low: 0.5, half: 0.75, top: 3.6, bars: [1, 2], sill: false } : { u, low: 1.1, half: 0.75, top: 3.9, bars: [1, 2] }, detail);
    win(out, F, { u, low: 5.7, half: 0.7, top: court ? 7.7 : 8.3, round: court, bars: [1, 1], sill: detail > 2 || !court }, detail);
    if (detail > 0 && i) pilaster(out, F, w * i, 0.5, top - 1.9, detail, { half: 0.36, d: 0.16, cap: PALE, c: 0.4 });
  }
}

function wing(out, s, detail) {
  const x0 = 23,
    x1 = 35.9,
    mid = 28.2;
  // North half to the pavilion, south half to the quarter round.
  for (const [a, b] of [[-38.9, -5.4], [5.4, 37.2]]) {
    extrude(out, 'plaster', mirror(s, [[x1, a], [mid, a], [mid, b], [x1, b]]), LOW, detail > 0 ? 10.6 : 11.4, CREAM, { topSlot: 'base', topColor: ROOF });
    extrude(out, 'plaster', mirror(s, [[mid, a], [x0, a], [x0, b], [mid, b]]), LOW, 8.8, CREAM, { topSlot: 'base', topColor: ROOF });
    if (detail > 0) {
      extrude(out, 'trim', mirror(s, [[x1, a], [x1 - 0.4, a], [x1 - 0.4, b], [x1, b]]), 10.5, 11.5, PALE);
      extrude(out, 'trim', mirror(s, [[mid + 0.4, a], [mid, a], [mid, b], [mid + 0.4, b]]), 10.5, 11.1, PALE);
      extrude(out, 'trim', mirror(s, [[x0 + 0.4, a], [x0, a], [x0, b], [x0 + 0.4, b]]), 8.7, 9.6, PALE);
    }
    storeys(out, face(s, [x1, Math.min(b, 30.8)], [x1, a]), a < 0 ? 7 : 5, 11.5, detail);
    const c1 = Math.min(b, 34);
    storeys(out, face(s, [x0, Math.max(a, -35.6)], [x0, c1]), 6, 9.6, detail, { court: true });
  }
  if (s > 0) {
    // The red barrel roof over the northern half of the east wing.
    const n = [3, 4, 6, 8][detail];
    const p = range(n + 1).map((i) => [28.7 + 6.7 * (i / n), 11.2 + 1.7 * Math.sin((i / n) * Math.PI)]);
    for (let i = 0; i < n; i++) quad4(out, 'base', [p[i][0], p[i][1], -32.6], [p[i][0], p[i][1], -6.8], [p[i + 1][0], p[i + 1][1], -6.8], [p[i + 1][0], p[i + 1][1], -32.6], RED);
    const end = (z, flip) => {
      const ring = [[28.7, 10.6], ...p, [35.4, 10.6]].map(([x, y]) => [x, y, z]);
      fan(out, 'trim', flip ? ring.reverse() : ring, PALE);
    };
    end(-6.8, true);
    end(-32.6, false);
  } else if (detail > 1) {
    // Plant on the west wing.
    for (const [z, d] of [[-26, 3.6], [-15, 2.4], [14, 4.4]]) abox(out, 'trim', [-34.4, 10.6, z], [-31.2, 12, z + d], RELIEF, { bottom: false });
  }
}

/** A gateway: piers, a wide basket arch right through the wing, a gable on either face. */
function gate(out, s, detail) {
  const X = 36.8,
    deep = 14.3;
  const F = face(s, [X, 7.2], [X, -7.2]);
  const steps = [2, 4, 10, 16][detail],
    top = 11.6;
  for (const [a, b] of [[0, 1.9], [12.5, 14.4]]) {
    fbox(out, 'plaster', F, a, b, LOW, top, -deep, 0, CREAM);
    fbox(out, 'base', F, a - 0.08, b + 0.08, LOW, 0.6, -deep - 0.08, 0.1, PLINTH);
    if (detail > 2) for (const [from, to] of [[0, 0.14], [-deep - 0.14, -deep]]) for (const i of range(11)) fbox(out, 'trim', F, a, b, 0.66 + i * 0.6, 1.14 + i * 0.6, from, to, PALE);
  }
  const arc = range(steps + 1).map((i) => [7.2 - 5.3 * Math.cos((i / steps) * Math.PI), 6.5 + 4 * Math.sin((i / steps) * Math.PI)]);
  for (let i = 0; i < steps; i++) {
    const [a, b] = [arc[i], arc[i + 1]];
    quad4(out, 'plaster', F.P(...a, 0), F.P(...b, 0), F.P(b[0], top, 0), F.P(a[0], top, 0), CREAM);
    quad4(out, 'plaster', F.P(...b, -deep), F.P(...a, -deep), F.P(a[0], top, -deep), F.P(b[0], top, -deep), CREAM);
    quad4(out, 'plaster', F.P(...a, 0), F.P(...a, -deep), F.P(...b, -deep), F.P(...b, 0), PALE);
  }
  quad4(out, 'base', F.P(1.9, top, 0), F.P(12.5, top, 0), F.P(12.5, top, -deep), F.P(1.9, top, -deep), ROOF);
  if (detail > 1) {
    const big = arc.map(([u, y]) => [7.2 + (u - 7.2) * 1.08, 6.5 + (y - 6.5) * 1.12]);
    band(out, 'trim', F, arc, big, 0.12, PALE);
    reveal(out, 'trim', F, big, big, 0, 0.12, PALE);
    reveal(out, 'trim', F, arc, arc, 0.12, 0, PALE);
  }
  if (detail < 1) return gable(out, F, 7.2, 7.4, top, 2.9, 0.05, PALE, 'trim', -deep);
  pediment(out, F, 7.2, 7.7, top - 0.1, 3, { d: 0.05, out: 0.6, back: -1.2, h: 0.5, color: PALE, blocks: 0.8 }, detail);
  const H = face(-s, [-(X - deep), -7.2], [-(X - deep), 7.2]);
  pediment(out, H, 7.2, 7.5, top - 0.1, 2.5, { d: 0.05, out: 0.5, back: -1.2, h: 0.45, color: PALE }, detail);
}

/** The concave quarter round between the wing and the southern hall, with its niche. */
function quarter(out, s, detail) {
  const n = [2, 3, 5, 9][detail],
    r = 6.3,
    cx = 42.2,
    cz = 30.8;
  const arc = range(n + 1).map((i) => [cx - r * Math.cos((i / n) * 1.5708), cz + r * Math.sin((i / n) * 1.5708)]);
  extrude(out, 'plaster', mirror(s, [...arc, [cx, 37.4], [35.5, 37.4], [35.5, cz]]), LOW, 10.9, CREAM, { topSlot: 'base', topColor: RED });
  for (let i = 0; i < n; i++) {
    const F = face(s, arc[i + 1], arc[i]);
    if (detail < 2) {
      if (detail > 0) flat(out, 'trim', F, 0, F.length, 9.8, 10.9, 0.1, PALE);
      continue;
    }
    fbox(out, 'trim', F, 0, F.length, 10.8, 11.5, -0.4, 0, PALE);
    crown(out, F, 0, F.length, 9.6, 10.25, 0.45, detail, { blocks: 0 });
    plinth(out, F, 0, F.length, 0.5, 0.12, detail);
    if (detail === 3) for (const k of range(9)) flat(out, 'trim', F, 0, F.length, 1.1 + k * 0.95, 1.9 + k * 0.95, 0.03, PALE);
  }
  if (detail < 2) return;
  const q = 0.785;
  const F = facade([cx - (r - 0.22) * Math.cos(q), cz + (r - 0.22) * Math.sin(q)], s > 0 ? [-Math.sin(q), -Math.cos(q)] : [-Math.sin(q), Math.cos(q)]);
  const M = s > 0 ? F : facade([-F.origin[0], F.origin[1]], [-Math.sin(q), Math.cos(q)]);
  pane(out, 'plaster', M, arch({ half: 0.95, low: 4, spring: 6.4, round: true }, 6), 0.05, RELIEF);
}

// ------------------------------------------------------------------------------------ the Legislative Palace (south)
function south(out, detail) {
  const x = 48.1,
    z0 = 34,
    z1 = 53.2,
    top = 14.5,
    line = 13.1,
    cap = 10.6;
  extrude(out, 'plaster', [[-35.9, z0], [35.9, z0], [35.9, 37.1], [x, 37.1], [x, z1], [-x, z1], [-x, 37.1], [-35.9, 37.1]], LOW, 9.7, CREAM, { top: false });
  // The long roof, falling to the court.
  const hall = [[-x, 37.1], [x, 37.1], [x, z1], [-x, z1]];
  extrude(out, 'plaster', hall, 9.7, line, CREAM, { top: false });
  quad4(out, 'base', [-x, 12.9, z1], [x, 12.9, z1], [x, 11.6, 37.1], [-x, 11.6, 37.1], MAROON);
  extrude(out, 'base', [[-35.9, z0], [35.9, z0], [35.9, 37.2], [-35.9, 37.2]], 9.6, 9.75, ROOF);
  if (detail > 0) extrude(out, 'trim', [[-x, 37.1], [x, 37.1], [x, 37.5], [-x, 37.5]], 11.4, 12.9, PALE);
  const S = wallFace([-x, z1], [x, z1]),
    mid = x;
  plinth(out, S, 0, 2 * x, 1, 0.2, detail);
  for (const [a, b] of [[0, mid - 13], [mid + 13, 2 * x]]) {
    if (detail > 0) course(out, S, a, b, cap, cap + 0.5, 0.2);
    crown(out, S, a, b, 12.2, line, 0.8, detail, { blocks: 0.9 });
    if (detail < 1) fbox(out, 'trim', S, a, b, line, top - 0.2, -0.3, 0.1, PALE);
    else balustrade(out, S, a, b, line, top, 0.1, detail, { pier: 5.84, thick: 0.4, step: 0.8 });
    for (const i of range(6)) {
      const u = a + ((b - a) * (i + 0.5)) / 6;
      win(out, S, { u, low: 1.5, half: 1, top: 6.3, round: true, frame: 0.3, bars: [2, 3], head: 'pediment' }, detail);
      if (detail > 0) pilaster(out, S, a + ((b - a) * (i + (a ? 1 : 0))) / 6 + (a ? -0.65 : 0.65), 1, cap, detail, { half: 0.5, d: 0.24, cap: PALE, c: 0.6 });
      if (detail === 3) vase(out, 'trim', [a + ((b - a) * i) / 6 + 0.3 - x, z1 - 0.1], top, 1.1, 0.24, PALE, 2);
    }
  }
  // The portico: six columns on the plinth, a frieze of round openings, the attic and the tall pediment.
  const P = wallFace([-13, z1 + 1.9], [13, z1 + 1.9]);
  extrude(out, 'base', [[-13.2, z1 - 0.1], [13.2, z1 - 0.1], [13.2, z1 + 2.2], [-13.2, z1 + 2.2]], LOW, 1, PLINTH);
  extrude(out, 'trim', [[-13, z1 - 0.6], [13, z1 - 0.6], [13, z1 + 1.9], [-13, z1 + 1.9]], cap, 14.7, PALE, { bottom: true });
  for (const F of [P, wallFace([13, z1 + 1.9], [13, z1]), wallFace([-13, z1], [-13, z1 + 1.9])]) {
    crown(out, F, 0, F.length, 12.3, line, 0.75, detail, { ends: F === P ? 1 : 0, blocks: 0.9 });
    if (detail > 1) course(out, F, 0, F.length, cap + 0.55, cap + 0.7, 0.12);
  }
  if (detail > 1) {
    const n = detail === 3 ? 10 : 6;
    for (const i of range(18)) if (i !== 8 && i !== 9) fan(out, 'glass', range(n).map((k) => P.P(1 + (24 * (i + 0.5)) / 18 + 0.34 * Math.cos((k / n) * 6.28318), 11.75 + 0.34 * Math.sin((k / n) * 6.28318), 0.05)), SHADE);
  }
  if (detail < 1) gable(out, P, 13, 13.8, 14.6, 6.2, 0.5, PALE, 'trim', -2.4);
  else pediment(out, P, 13, 14, 14.7, 6.2, { d: 0.05, out: 0.9, back: -2.4, h: 0.6, color: PALE, field: PALE, blocks: 0.9 }, detail);
  if (detail > 1) {
    // Tympanum: the arms in the middle, reclining figures to either side.
    const disc = (u, y, a, b) => range(10).map((k) => [u + a * Math.cos((k / 10) * 6.28318), y + b * Math.sin((k / 10) * 6.28318)]);
    for (const [u, y, a, b] of [[13, 17.2, 1.15, 1.5], [10.4, 16.5, 1.3, 0.9], [15.6, 16.5, 1.3, 0.9], [7.6, 16, 1.2, 0.55], [18.4, 16, 1.2, 0.55]]) pane(out, 'trim', P, disc(u, y, a, b), 0.16, RELIEF);
  }
  for (const i of range(6)) {
    const u = 1.1 + i * 4.76,
      [cx, , cz] = P.P(u, 0, -0.75);
    shaft(out, [cx, cz], 0.6, 1, cap, detail, 'ionic', PALE);
    if (i === 5) continue;
    const m = mid - 13 + u + 2.38;
    if (i === 2) {
      flat(out, 'glass', S, m - 1.35, m + 1.35, 1, 6.4, 0.06, SASH);
      if (detail > 1) for (const w of [-1.35, 0, 1.35]) fbox(out, 'trim', S, m + w - 0.14, m + w + 0.14, 1, 6.5, 0, 0.16, w ? PALE : SASH);
      if (detail > 1) course(out, S, m - 1.8, m + 1.8, 6.5, 6.9, 0.35);
      continue;
    }
    win(out, S, { u: m, low: 1.3, half: 1.1, top: 6.2, bars: [2, 3] }, detail);
    if (detail > 0) pane(out, 'glass', S, arch({ u: m, half: 1.35, low: 7.3, spring: 7.3, round: true }, [1, 3, 5, 8][detail]), 0.06, GLASS);
    if (detail > 1) course(out, S, m - 1.6, m + 1.6, 6.9, 7.25, 0.3);
  }
  // The ends: a low gable over a door between two windows.
  for (const s of [-1, 1]) {
    const E = face(s, [x, z1], [x, 37.1]),
      w = E.length;
    plinth(out, E, 0, w, 1, 0.2, detail);
    crown(out, E, 0, w, 12.2, line, 0.8, detail, { blocks: 0.9 });
    fbox(out, 'trim', E, 0, w, line - 0.3, 13.9, -0.45, 0.02, PALE);
    if (detail > 0) pediment(out, E, w / 2, w / 2, 13.8, 1.6, { d: 0.02, out: 0.2, back: -0.45, h: 0.35, color: PALE }, detail);
    if (detail > 0) course(out, E, 0, w, cap, cap + 0.5, 0.2);
    for (const u of [w * 0.2, w * 0.8]) win(out, E, { u, low: 1.5, half: 1, top: 6.3, round: true, frame: 0.3, bars: [2, 3], head: 'pediment' }, detail);
    win(out, E, { u: w / 2, low: 1, half: 1.2, top: 6.6, round: true, frame: 0.34, bars: [1, 3], head: 'pediment', sill: false }, detail);
    if (detail > 0) for (const u of [0.7, w * 0.35, w * 0.65, w - 0.7]) pilaster(out, E, u, 1, cap, detail, { half: 0.5, d: 0.24, cap: PALE, c: 0.6 });
    if (s > 0) win(out, wallFace([x, 37.1], [42.2, 37.1]), { u: 3, low: 1.5, half: 1, top: 5.6, round: true, bars: [2, 3], head: 'pediment' }, detail);
    else win(out, wallFace([-42.2, 37.1], [-x, 37.1]), { u: 2.9, low: 1.5, half: 1, top: 5.6, round: true, bars: [2, 3], head: 'pediment' }, detail);
  }
  // The gallery to the court: thin columns before the shadow, a white cornice.
  const C = wallFace([23, z0], [-23, z0]);
  extrude(out, 'trim', [[23, z0], [-23, z0], [-23, z0 + 0.4], [23, z0 + 0.4]], 9.4, 10.3, PALE);
  crown(out, C, 0, 46, 8.5, 9.3, 0.4, detail, { blocks: 0 });
  if (detail < 1) return flat(out, 'glass', C, 0.5, 45.5, 0.3, 7.9, 0.05, HAZE);
  for (const i of range(11)) {
    const u = (46 * (i + 0.5)) / 11;
    flat(out, 'glass', C, u - 1.65, u + 1.65, 0.3, 7.9, 0.05, SHADE);
    if (detail > 1 && i) lathe(out, 'trim', [23 - (46 * i) / 11, z0 - 0.35], [[0, 0.22, 0.22], [8.5, 0.18, 0.18]], 8, PALE, { capTop: false });
  }
}

/** The fountain in the middle of the court. */
function fountain(out, detail) {
  if (detail < 2) return;
  const n = detail === 3 ? 32 : 20;
  lathe(out, 'trim', [0, 0], [[-0.6, 5.2, 5.2], [0.45, 5.2, 5.2]], n, PALE, { capTop: false });
  lathe(out, 'base', [0, 0], [[0.3, 4.8, 4.8], [0.34, 4.8, 4.8]], n, WATER);
  for (const k of range(n)) {
    const p = (r, i) => [r * Math.cos((i / n) * 6.28318), 0.45, r * Math.sin((i / n) * 6.28318)];
    quad4(out, 'trim', p(4.75, k), p(4.75, k + 1), p(5.2, k + 1), p(5.2, k), PALE);
  }
  lathe(out, 'trim', [0, 0], [[0.3, 0.9, 0.9], [0.9, 0.7, 0.7], [1, 0.3, 0.3], [2, 0.25, 0.25], [2.1, 1.3, 1.3], [2.3, 1.4, 1.4], [2.35, 0.2, 0.2], [3.2, 0.12, 0.12]], 12, PALE);
}

const OVER = ['glass'],
  GROUND = [];
function build(out, detail) {
  centre(out, detail);
  gallery(out, detail);
  dome(out, detail);
  for (const s of [-1, 1]) {
    pavilion(out, s, detail);
    wing(out, s, detail);
    gate(out, s, detail);
    quarter(out, s, detail);
  }
  south(out, detail);
  fountain(out, detail);
}
const skyline = (out) => build(out, 0);

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles, ground: GROUND }), { over: OVER });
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

