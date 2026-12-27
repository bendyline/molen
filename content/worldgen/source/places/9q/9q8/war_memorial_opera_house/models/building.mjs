/**
 * War Memorial Opera House, San Francisco (Arthur Brown Jr., 1932): a granite block with a colonnade of paired
 * Doric columns before a deep loggia on Van Ness Avenue, corner pavilions joined to the front by hollow curves,
 * nine tall arches on each flank, lead mansard roofs behind a scroll-carved parapet, and the stage house.
 *
 * Frame: +Z is the front on Van Ness Avenue, +X north toward the memorial court, -X south to Grove Street with
 * the carriage drive under its long marquee. Y = 0 is 20.3 m above sea level, half a metre below the floor of
 * the front terrace. Plan and heights from USGS lidar (2023) and OpenStreetMap; bays and windows from
 * photographs.
 */
export const surfaces = {
  wall: { slot: 'wall', graph: 'concrete_plain', roughness: 0.92 },
  trim: { slot: 'trim', graph: 'concrete_plain', roughness: 0.88 },
  metal: { slot: 'roof', graph: 'metal_painted', roughness: 0.6 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.18 },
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
const OVER = ['glass'];

const WALL = rgb('bdbab2'),
  PALE = rgb('c9c6be'),
  RECESS = rgb('aeaba3'),
  JOINT = rgb('9b9890'),
  GLASS = rgb('3a434a'),
  SASH = rgb('5d5a52'),
  DARK = rgb('2a2826'),
  LEAD = rgb('4d4f54'),
  SEAM = rgb('6a6b6d'),
  CURB = rgb('3b3d41'),
  IRON = rgb('39423e'),
  DECK = rgb('a5a39d'),
  PAVE = rgb('9a9892'),
  FASCIA = rgb('6d5c4d'),
  SOLAR = rgb('3b4252'),
  LAWN = rgb('66774a'),
  KERB = rgb('b3b0a7'),
  HEDGE = rgb('475a33'),
  TRUNK = rgb('6b6052');

const south = (z) => facade([0, z], [1, 0]),
  north = (z) => facade([0, z], [-1, 0]),
  east = (x) => facade([x, 0], [0, -1]),
  west = (x) => facade([x, 0], [0, 1]);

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

/** A flight of steps in front of a wall: from depth d0 (height y1) out to d1 (height y0). */
function flight(out, slot, F, u0, u1, y0, y1, d0, d1, n, color, foot = y0) {
  for (let i = 0; i < n; i++) {
    const y = y1 - ((y1 - y0) * (i + 1)) / (n + 1),
      a = d0 + ((d1 - d0) * i) / n,
      b = d0 + ((d1 - d0) * (i + 1)) / n;
    fbox(out, slot, F, u0, u1, foot, y, a, b, color);
  }
}

const spread = (a, b, n) => Array.from({ length: n }, (_, i) => a + ((b - a) * (i + 0.5)) / n);
const xz = ([x, , z]) => [x, z];
/** The same facade moved out by d. */
const shift = (F, d) => facade(xz(F.P(0, 0, d)), F.along);

// The north half of the plan, from the corner of the front round the pavilion to the back.
const HALF = [
  [24.4, 51.9], [24.4, 50.4], [26.1, 50.4], [26.1, 48.7], [28.2, 48.7], [28.5, 47.2], [29.3, 45.9], [30.6, 45],
  [34.6, 45], [36.8, 41.8], [36.8, 31.2], [34.9, 28], [30.7, 28], [29.4, 27.2], [28.4, 26.2], [28, 25],
  [28, -34.5], [23.5, -34.5], [23.5, -37], [24.3, -37], [24.3, -51.9],
];
const RING = [...HALF, ...HALF.slice().reverse().map(([x, z]) => [-x, z])];
const N = RING.length;
/** Walls that are built bay by bay: the front, the two flanks and the ends of the pavilions; the corner steps. */
const FRONT = [N - 1],
  FLANK = [15, N - 17],
  END = [9, N - 11],
  STEP = [0, 1, 2, N - 2, N - 3, N - 4];

/** The plan grown by o, corner for corner. */
function plan(o) {
  const normal = RING.map((a, i) => {
    const b = RING[(i + 1) % N],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
  });
  return RING.map(([x, z], i) => {
    const p = normal[(i + N - 1) % N],
      q = normal[i],
      k = o / (1 + p[0] * q[0] + p[1] * q[1]);
    return [x + (p[0] + q[0]) * k, z + (p[1] + q[1]) * k];
  });
}
/** A moulding carried round the building: its profile as [distance out, height], bottom to top. */
function sweep(out, slot, profile, color, skip = []) {
  for (let k = 0; k + 1 < profile.length; k++) {
    const [o0, y0] = profile[k],
      [o1, y1] = profile[k + 1];
    const a = plan(o0),
      b = plan(o1);
    for (let i = 0; i < N; i++) {
      if (skip.includes(i)) continue;
      const j = (i + 1) % N;
      quad4(out, slot, [a[i][0], y0, a[i][1]], [a[j][0], y0, a[j][1]], [b[j][0], y1, b[j][1]], [b[i][0], y1, b[i][1]], color);
    }
  }
}
/** Every wall of the plan grown by o as a facade with its length. */
const walls = (o) => {
  const p = plan(o);
  return p.map((a, i) => wallFace(a, p[(i + 1) % N]));
};

// Levels: terrace, plinth, ledge over the rusticated storey, foot and head of the order, cornice, attic.
const LV = { floor: 0.5, plinth: 1.6, ledge: 7.2, sill: 7.6, order: 8.9, cap: 17, corn: 19.2, block: 20.5, attic: 23.1 };
const BAYS = [-19, -12.75, -6.4, 0, 6.4, 12.75, 19];
const PAIRS = [3.2, 9.6, 15.9, 22.15];
const FLANKS = spread(25, -31, 9);

/** A Doric column on its plinth. */
function pillar(out, [x, z], r, y0, y1, detail) {
  if (detail < 2) return lathe(out, 'trim', [x, z], [[y0, r, r], [y1, r * 0.88, r * 0.88]], 4, PALE, { capTop: false, rotation: Math.PI / 4 });
  const n = detail === 3 ? 18 : 7;
  if (detail === 3) abox(out, 'trim', [x - r * 1.22, y0, z - r * 1.22], [x + r * 1.22, y0 + r * 0.36, z + r * 1.22], PALE, { bottom: false });
  const shaft = detail === 3 ? [[y0 + r * 0.36, r * 1.18, r * 1.18], [y0 + r * 0.72, r, r], [y0 + 3, r, r], [y1 - r * 0.8, r * 0.85, r * 0.85], [y1 - r * 0.42, r * 1.16, r * 1.16]] : [[y0, r, r], [y1 - r * 0.42, r * 0.86, r * 0.86]];
  lathe(out, 'trim', [x, z], shaft, n, PALE, { capTop: false });
  abox(out, 'trim', [x - r * 1.2, y1 - r * 0.42, z - r * 1.2], [x + r * 1.2, y1, z + r * 1.2], PALE);
}
/** A flat pilaster with a base and a cap. */
function pilaster(out, F, u, w, y, Y, d, detail) {
  fbox(out, 'trim', F, u - w, u + w, y, Y, d - 0.3, d + 0.22, PALE);
  if (detail < 3) return;
  fbox(out, 'trim', F, u - w - 0.08, u + w + 0.08, y, y + 0.34, d, d + 0.32, PALE);
  fbox(out, 'trim', F, u - w - 0.08, u + w + 0.08, Y - 0.55, Y - 0.1, d, d + 0.34, PALE, { bottom: true });
}
/** The joints of the rusticated storey along a wall from u0 to u1, stopping at its round-arched openings. */
function rustic(out, F, u0, u1, arches, detail) {
  if (detail < 3) return;
  for (const y of [2.55, 3.6, 4.65, 5.7, 6.6]) {
    let at = u0;
    for (const { u, half, spring } of arches) {
      const edge = y < spring ? half + 0.1 : y < spring + half + 0.45 ? Math.sqrt((half + 0.5) ** 2 - (y - spring) ** 2) : 0;
      if (!edge) continue;
      if (u - edge - at > 0.15) flat(out, 'wall', F, at, u - edge, y, y + 0.12, 0.05, JOINT);
      at = u + edge;
    }
    if (u1 - at > 0.15) flat(out, 'wall', F, at, u1, y, y + 0.12, 0.05, JOINT);
  }
}
/** The wedge-shaped joints over an arch, and its carved keystone. */
function voussoirs(out, F, { u, half, spring }, detail) {
  if (detail < 2) return;
  fbox(out, 'trim', F, u - 0.3, u + 0.3, spring + half - 0.1, LV.ledge - 0.15, 0, 0.34, PALE, { bottom: true });
  if (detail < 3) return;
  for (const s of [-1, 1])
    for (const t of [0.42, 0.82, 1.2]) {
      const [c, q] = [Math.sin(t) * s, Math.cos(t)];
      const r1 = Math.min(half + 1.25, (LV.ledge - 0.1 - spring) / q);
      strip(out, 'wall', F, [u + c * (half + 0.04), spring + q * (half + 0.04)], [u + c * r1, spring + q * r1], 0.07, 0.11, JOINT);
    }
}
/** Glass and bars at the back of an arched opening. */
function glazing(out, F, { u, half, low, spring }, back, bars, detail) {
  light(out, shift(F, back), { u, low, half: half - 0.02, top: spring + half - 0.02, round: true, frame: 0, bars, sill: false, glass: GLASS, d: 0.03 }, detail);
}
/** A run of little balusters drawn on the blocking course, with the attic windows behind it. */
function openwork(out, F, u, half, d, windows, detail) {
  if (detail < 2) return;
  flat(out, 'trim', F, u - half, u + half, 19.55, 20.25, d + 0.04, JOINT);
  if (detail < 3) return;
  const n = Math.max(3, Math.round((2 * half) / 0.52));
  for (const c of spread(u - half, u + half, n)) flat(out, 'trim', F, c - 0.13, c + 0.13, 19.55, 20.25, d + 0.09, PALE);
  for (const c of windows) flat(out, 'glass', F, u + c - 0.5, u + c + 0.5, 20.75, 21.4, -1.3 + 0.06, GLASS);
}
/** A console under a balcony. */
const console_ = (out, F, u, d, detail) => {
  fbox(out, 'trim', F, u - 0.36, u + 0.36, 6.3, LV.ledge, 0, d, PALE, { bottom: true });
  if (detail > 2) fbox(out, 'trim', F, u - 0.3, u + 0.3, 5.5, 6.35, 0, d * 0.45, PALE, { bottom: true });
};
/** A balcony before a bay: slab, consoles, balustrade. */
function balcony(out, F, u, w, detail) {
  fbox(out, 'trim', F, u - w, u + w, LV.ledge - 0.05, LV.sill, 0, 1.15, PALE, { bottom: true });
  for (const s of [-1, 1]) {
    console_(out, F, u + s * (w - 0.75), 0.9, detail);
    fbox(out, 'trim', F, u + s * (w - 0.42) - 0.38, u + s * (w - 0.42) + 0.38, LV.sill, LV.order, 0, 1.02, PALE);
  }
  balustrade(out, F, u - w + 0.7, u + w - 0.7, LV.sill, LV.order, 0.95, detail, { pier: 9, thick: 0.36 });
}
/** A lantern on a wrought bracket. */
function lamp(out, F, u, detail) {
  if (detail < 2) return;
  const at = xz(F.P(u, 0, 0.62));
  fbox(out, 'metal', F, u - 0.07, u + 0.07, 2.7, 3.7, 0, 0.62, IRON, { bottom: true });
  lathe(out, 'metal', at, [[3.35, 0.06, 0.06], [3.75, 0.24, 0.24]], 6, IRON, { capTop: false, capBottom: true });
  lathe(out, 'glass', at, [[3.75, 0.24, 0.24], [4.55, 0.38, 0.38]], 6, SASH, { capTop: false });
  lathe(out, 'metal', at, [[4.55, 0.46, 0.46], [4.85, 0.22, 0.22], [5.25, 0, 0]], 6, IRON, { capBottom: true });
}

/** What closes an arched opening: a dark wall behind it and the floor of the porch. */
function closed(out, F, o, depth, detail) {
  if (detail < 2) return;
  fbox(out, 'wall', F, o.u - o.half - 0.12, o.u + o.half + 0.12, o.low - 0.3, o.spring + o.half + 0.12, depth - 0.3, depth - 0.02, DARK);
  fbox(out, 'trim', F, o.u - o.half - 0.06, o.u + o.half + 0.06, o.low - 0.3, o.low + 0.01, depth - 0.02, 0.02, PAVE);
}

/** The front: seven arched doorways, and over them the loggia behind its paired columns. */
function front(out, detail) {
  const F = south(51.9),
    W = 24.4,
    steps = [1, 2, 4, 8][detail];
  const doors = BAYS.map((u) => ({ u, half: 1.52, low: LV.floor, spring: 4.5 }));
  arcade(out, 'wall', F, -W, W, LV.floor, LV.ledge, doors, 0, 1.4, steps, WALL, RECESS);
  for (const o of doors) {
    glazing(out, F, o, -1.4, [2, 2], detail);
    closed(out, F, o, -1.4, detail);
    voussoirs(out, F, o, detail);
    if (detail > 2) for (const k of [-0.5, 0.5]) flat(out, 'glass', shift(F, -1.4), o.u + k - 0.46, o.u + k + 0.46, LV.floor, 2.75, 0.12, DARK);
  }
  rustic(out, F, -W, W, doors, detail);
  if (detail > 1) {
    let at = -W;
    for (const { u } of [...doors, { u: W + 1.62 }]) {
      fbox(out, 'trim', F, at, u - 1.62, LV.floor, LV.plinth, -0.3, 0.14, PALE);
      at = u + 1.62;
    }
  }
  for (const c of [...PAIRS, ...PAIRS.map((q) => -q)]) lamp(out, F, c * (Math.abs(c) > 20 ? 0.985 : 1), detail);
  // The ledge, the pedestals and the balustrades between them.
  fbox(out, 'trim', F, -W - 0.2, W + 0.2, LV.ledge - 0.02, LV.sill, -5, 0.3, PALE, { bottom: true });
  for (const [i, u] of BAYS.entries()) {
    if (i % 3 === 0 && detail > 0) balcony(out, F, u, 2.75, detail);
    else balustrade(out, F, u - 1.75, u + 1.75, LV.sill, LV.order, -0.05, detail, { pier: 9, thick: 0.36 });
  }
  const back = -2.1;
  for (const s of [-1, 1])
    for (const [k, c] of PAIRS.entries()) {
      const [a, b] = k === 3 ? [20.75, W] : [c - 1.45, c + 1.45];
      fbox(out, 'trim', F, s > 0 ? a : -b, s > 0 ? b : -a, LV.sill - 0.05, LV.order, back - 0.1, 0.06, PALE);
      for (const q of [-0.76, 0.76]) pillar(out, xz(F.P(s * (c + q), 0, -0.68)), 0.6, LV.order, LV.cap, detail);
    }
  // The loggia: a wall of deep arches, the windows of the foyer at their back.
  const L = shift(F, back);
  const arches = BAYS.map((u) => ({ u, half: 1.78, low: LV.sill, spring: 13.85 }));
  arcade(out, 'wall', L, -W + 0.2, W - 0.2, LV.sill, LV.cap, arches, 0, 2.6, steps, WALL, RECESS);
  for (const { u, half, spring } of arches) {
    const B = shift(L, -2.6);
    flat(out, 'wall', B, u - half, u + half, LV.sill, spring + half, 0.02, RECESS);
    light(out, B, { u, low: LV.sill + 0.05, half: 1.28, top: 13.7, round: true, frame: 0.22, bars: [2, 4], sill: false, glass: GLASS, d: 0.06 }, detail);
    if (detail < 2) continue;
    band(out, 'trim', L, arch({ u, half, low: spring, spring, round: true }, steps), arch({ u, half: half + 0.42, low: spring, spring, round: true }, steps), 0.12, PALE);
    fbox(out, 'trim', L, u - 0.26, u + 0.26, spring + half - 0.05, LV.cap - 0.3, 0, 0.34, PALE, { bottom: true });
    if (detail < 3) continue;
    for (const s of [-1, 1]) {
      const [a, b] = s > 0 ? [half, half + 0.72] : [-half - 0.72, -half];
      fbox(out, 'trim', L, u + a, u + b, spring - 0.3, spring, 0, 0.2, PALE, { bottom: true });
      // Swags beside the keystone.
      const swag = Array.from({ length: 5 }, (_, i) => [u + s * (0.45 + i * 0.32), 16.45 - 0.42 * Math.sin((i / 4) * Math.PI)]);
      for (let i = 0; i < 4; i++) strip(out, 'trim', L, swag[i], swag[i + 1], 0.16, 0.26, PALE);
    }
  }
  // The ceiling over the columns, and the ends of the loggia.
  fbox(out, 'trim', F, -W, W, LV.cap, LV.cap + 0.6, back - 0.1, 0, PALE, { bottom: true });
  for (const s of [-1, 1]) {
    // The single column that stands back in the corner step.
    const x = s * 25.22;
    abox(out, 'trim', [s > 0 ? 23.9 : -26.1, LV.order - 0.4, 48.5], [s > 0 ? 26.1 : -23.9, LV.order, 50.4], PALE);
    pillar(out, [x, 49.72], 0.6, LV.order, LV.cap, detail);
    const G = south(48.75);
    flat(out, 'wall', G, s > 0 ? 24.1 : -26.2, s > 0 ? 26.2 : -24.1, LV.order, LV.cap, 0, WALL);
    const R = s > 0 ? east(24.2) : west(-24.2);
    const [a, b] = s > 0 ? [-49.85, -48.7] : [48.7, 49.85];
    flat(out, 'wall', R, a, b, LV.order - 0.2, LV.cap, 0, WALL);
    abox(out, 'trim', [s > 0 ? 24 : -26.1, LV.cap, 48.6], [s > 0 ? 26.1 : -24, LV.cap + 0.6, 50.4], PALE);
  }
  for (const [i, u] of BAYS.entries()) openwork(out, F, u, 1.8, -0.1, i % 6 ? [-0.95, 0.95] : [0], detail);
  // The terrace and its steps down to Van Ness Avenue.
  fbox(out, 'trim', F, -24.6, 24.6, -3, LV.floor, -0.5, 3.6, PAVE);
  const n = [1, 3, 5, 9][detail];
  flight(out, 'trim', F, -24.6, 24.6, -1.15, LV.floor, 3.6, 8, n, PALE, -3);
  for (const s of [-1, 1]) fbox(out, 'trim', F, s * 25.3 - 0.75, s * 25.3 + 0.75, -3, 1.05, -1.4, 6.2, PALE);
  if (detail > 0) lathe(out, 'metal', [0, 51.2], [[LV.block, 0.14, 0.14], [34, 0.08, 0.08]], detail > 2 ? 7 : 4, PALE);
}

/** A flank: nine tall arched windows over nine openings. */
function flank(out, s, detail) {
  const F = s > 0 ? east(28) : west(-28);
  const at = FLANKS.map((z) => (s > 0 ? -z : z)).sort((a, b) => a - b);
  const [u0, u1] = s > 0 ? [-25, 34.5] : [-34.5, 25];
  const steps = [1, 1, 3, 7][detail];
  const lower = at.map((u) => ({ u, half: 1.45, low: 0, spring: 4.4 })),
    upper = at.map((u) => ({ u, half: 1.85, low: LV.sill, spring: 13.75 }));
  flat(out, 'wall', F, u0, u1, -3, 0, 0, WALL);
  arcade(out, 'wall', F, u0, u1, 0, LV.ledge, lower, 0, 1.2, steps, WALL, RECESS);
  arcade(out, 'wall', F, u0, u1, LV.sill, LV.cap, upper, -0.2, 1, steps, WALL, RECESS);
  for (const o of lower) {
    if (detail < 2) flat(out, 'glass', F, o.u - 1.45, o.u + 1.45, 0, 5.85, -1.18, DARK);
    else {
      const B = shift(F, -1.2);
      pane(out, 'glass', B, arch({ ...o, round: true }, steps), 0.03, DARK);
      flat(out, 'wall', B, o.u - 1.45, o.u + 1.45, 2.9, 3.2, 0.12, FASCIA);
      if (detail > 2) for (const k of [-0.7, 0.7]) flat(out, 'glass', B, o.u + k - 0.6, o.u + k + 0.6, 0.1, 2.75, 0.12, GLASS);
    }
    voussoirs(out, F, o, detail);
    closed(out, F, o, -1.2, detail);
  }
  rustic(out, F, u0, u1, lower, detail);
  for (const o of upper) {
    glazing(out, F, o, -1.2, [2, 4], detail);
    closed(out, F, o, -1.2, detail);
    balustrade(out, F, o.u - 1.6, o.u + 1.6, LV.sill, 8.75, -0.3, detail, { pier: 9, thick: 0.36 });
    openwork(out, F, o.u, 1.25, -0.1, [0], detail);
    if (detail < 2) continue;
    const E = shift(F, -0.2);
    band(out, 'trim', E, arch({ u: o.u, half: 1.85, low: o.spring, spring: o.spring, round: true }, steps), arch({ u: o.u, half: 2.25, low: o.spring, spring: o.spring, round: true }, steps), 0.12, PALE);
  }
  // Imposts and plinths of the piers.
  if (detail < 2) return;
  const E = shift(F, -0.2);
  const edges = [u0, ...at.flatMap((u) => [u - 1.85, u + 1.85]), u1];
  for (let i = 0; i < edges.length; i += 2) {
    const [a, b] = [edges[i], edges[i + 1]];
    fbox(out, 'trim', E, a, b, 13.45, 13.75, 0, 0.18, PALE, { bottom: true });
    fbox(out, 'trim', E, a, b, LV.sill, 8.75, 0, 0.16, PALE);
  }
}

/** The end of a corner pavilion: a tall niche between paired pilasters, a balcony and an arched window. */
function pavilion(out, s, detail) {
  const F = s > 0 ? east(36.8) : west(-36.8);
  const c = s > 0 ? -36.5 : 36.5;
  const steps = [1, 2, 4, 8][detail];
  const low = { u: c, half: 1.6, low: 1.6, spring: 4 };
  const tall = { u: c, half: 1.95, low: LV.order, spring: 13.9 };
  flat(out, 'wall', F, c - 5.3, c + 5.3, -3, 1.6, 0, WALL);
  arcade(out, 'wall', F, c - 5.3, c + 5.3, 1.6, LV.ledge, [low], 0, 0.9, steps, WALL, RECESS);
  glazing(out, F, low, -0.9, [1, 2], detail);
  closed(out, F, low, -0.9, detail);
  voussoirs(out, F, low, detail);
  rustic(out, F, c - 5.3, c + 5.3, [low], detail);
  const E = shift(F, -0.2);
  flat(out, 'wall', E, c - 5.4, c + 5.4, LV.sill - 0.1, LV.order, 0, WALL);
  arcade(out, 'wall', E, c - 5.4, c + 5.4, LV.order, LV.cap, [tall], 0, 0.4, steps, WALL, RECESS);
  niche(out, shift(E, -0.4), tall, detail);
  if (detail > 0) balcony(out, F, c, 2.9, detail);
  for (const k of detail > 0 ? [-4.4, -2.95, 2.95, 4.4] : []) pilaster(out, E, c + k, 0.52, LV.order, LV.cap, 0, detail);
  openwork(out, F, c, 1.9, -0.1, [], detail);
  if (detail < 2) return;
  band(out, 'trim', E, arch({ ...tall, low: tall.spring, round: true }, steps), arch({ ...tall, half: 2.3, low: tall.spring, round: true }, steps), 0.12, PALE);
  fbox(out, 'trim', E, c - 0.5, c + 0.5, 15.7, 16.8, 0, 0.42, PALE, { bottom: true });
  for (const q of [-1, 1]) fbox(out, 'trim', E, c + q * 1.45 - 0.75, c + q * 1.45 + 0.75, 16.2, 16.75, 0, 0.26, PALE, { bottom: true });
}
/** A half-round niche with a domed head. */
function niche(out, F, { u, half, low, spring }, detail) {
  const n = [2, 4, 6, 10][detail],
    m = [1, 2, 3, 5][detail];
  const at = (i, j) => {
    const [a, b] = [(i / n) * Math.PI, (j / m) * (Math.PI / 2)];
    return F.P(u - half * Math.cos(a) * Math.cos(b), spring + half * Math.sin(b), -half * 0.75 * Math.sin(a) * Math.cos(b));
  };
  for (let i = 0; i < n; i++) {
    const down = ([x, , z]) => [x, low, z];
    quad4(out, 'wall', down(at(i, 0)), down(at(i + 1, 0)), at(i + 1, 0), at(i, 0), RECESS);
    for (let j = 0; j < m - 1; j++) quad4(out, 'wall', at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1), RECESS);
    fan(out, 'wall', [at(i, m - 1), at(i + 1, m - 1), at(0, m)], RECESS);
  }
  fan(out, 'wall', [F.P(u - half, low + 0.02, 0.1), F.P(u + half, low + 0.02, 0.1), F.P(u + half, low + 0.02, -half), F.P(u - half, low + 0.02, -half)], RECESS);
}

/** Seams, a dark curb and the lead of one mansard roof from the rectangle at its foot to the one at its head. */
function mansard(out, lo, hi, y, Y, detail, { sides = 'nesw', top = false } = {}) {
  hip(out, 'metal', lo, y, hi, Y, LEAD, { top, topColor: DECK, sides });
  if (detail < 2) return;
  const [x0, z0, x1, z1] = lo,
    [a0, b0, a1, b1] = hi;
  const rows = { s: [south(z1), a0, a1, z1 - b1], n: [north(z0), -a1, -a0, b0 - z0], e: [east(x1), -b1, -b0, x1 - a1], w: [west(x0), b0, b1, a0 - x0] };
  for (const [side, [F, u0, u1, run]] of Object.entries(rows)) {
    if (!sides.includes(side)) continue;
    fbox(out, 'metal', F, u0 - 0.2, u1 + 0.2, Y - 0.15, Y + 0.32, -run - 0.35, -run + 0.2, CURB, { bottom: true });
    if (detail < 3) continue;
    for (const u of spread(u0, u1, Math.max(1, Math.round((u1 - u0) / 1.25))))
      quad4(out, 'metal', F.P(u - 0.08, y + 0.1, 0), F.P(u + 0.08, y + 0.1, 0), F.P(u + 0.08, Y + 0.08, -run), F.P(u - 0.08, Y + 0.08, -run), SEAM);
  }
}
/** The roofs over the front, the pavilions, the auditorium and the back. */
function roofs(out, detail) {
  const y = 22.75,
    Y = 28.3;
  mansard(out, [-25.7, -4.7, 25.7, 47.6], [-21.6, -0.6, 21.6, 43.5], y, Y, detail);
  mansard(out, [-22.2, 30, 22.2, 50.1], [-17.7, 34, 17.7, 46], y, Y, detail, { sides: 'esw' });
  mansard(out, [-34.4, 32, 34.4, 43.5], [-29.8, 36, 29.8, 39.7], y, Y, detail);
  quad4(out, 'metal', [-29.8, Y, 39.7], [29.8, Y, 39.7], [29.8, Y, 36], [-29.8, Y, 36], DECK);
  hip(out, 'metal', [-21.6, -0.6, 21.6, 43.5], Y, [-18, 2, 18, 41], 29.5, LEAD, { topColor: DECK });
  hip(out, 'metal', [-17.7, 34, 17.7, 46], Y, [-16, 34, 16, 42.4], 29.45, LEAD, { topColor: DECK });
  mansard(out, [-22, -48.3, 22, -36.4], [-17, -43.6, 17, -40.4], y, 27.6, detail, { top: true });
  abox(out, 'metal', [-13, 22, -43.4], [13, 29.4, -28], DECK, { bottom: false });
  if (detail < 1) return;
  // The plant and the solar panels on the deck.
  abox(out, 'wall', [-5, 29.4, 3.5], [2.2, 32, 17], PALE, { bottom: false });
  if (detail < 2) return;
  for (const [a, b, c, d] of [[-16, 4, -7, 14], [-16, 17, -7, 38], [5, 4, 15.5, 11], [4.5, 14, 15.5, 31], [-4, 20, 2.5, 33]]) abox(out, 'metal', [a, 29.4, b], [c, 29.8, d], SOLAR, { bottom: false });
}

/** The stage house behind the auditorium. */
function stage(out, detail) {
  const [x, z0, z1] = [21.6, -29.2, -4.7];
  const box = (o) => [[-x - o, z0 - o], [x + o, z0 - o], [x + o, z1 + o], [-x - o, z1 + o]];
  extrude(out, 'wall', box(0), 22.5, 38.7, WALL, { top: false });
  extrude(out, 'trim', box(0.45), 38.6, 39.1, PALE, { bottom: true });
  extrude(out, 'trim', box(-0.65), 39, 40.4, PALE);
  if (detail > 1) extrude(out, 'trim', box(0.12), 26.2, 26.6, PALE, { bottom: true });
  const lo = [-x + 1.5, z0 + 1.7, x - 1.5, z1 - 1.5],
    hi = [-17.6, -24.3, 17.6, -9.9];
  mansard(out, lo, hi, 40.35, 45.1, detail);
  // The well between its slopes, with two ridged skylights.
  const [a0, b0, a1, b1] = hi;
  for (const [F, u0, u1] of [[south(b0), a0, a1], [north(b1), -a1, -a0], [east(a0), -b1, -b0], [west(a1), b0, b1]]) flat(out, 'metal', F, u0, u1, 43.2, 45.1, 0, LEAD);
  quad4(out, 'metal', [a0, 43.2, b1], [a1, 43.2, b1], [a1, 43.2, b0], [a0, 43.2, b0], DECK);
  for (const m of [-6.4, 5.6]) {
    abox(out, 'wall', [m - 3.9, 43.1, -23.8], [m + 3.9, 44.9, -10.4], PALE, { bottom: false, top: false });
    hip(out, 'metal', [m - 3.9, -23.8, m + 3.9, -10.4], 44.9, [m, -23.8, m, -10.4], 46.8, DECK, { top: false });
  }
  if (detail < 2) return;
  // Panels on its walls.
  for (const [F, c, fields] of [[east(x), 17, [[-8.6, -6.6], [-4.8, 4.8], [6.6, 8.6]]], [west(-x), -17, [[-8.6, -6.6], [-4.8, 4.8], [6.6, 8.6]]], [north(z0), 0, [[-18, -14], [-11, 11], [14, 18]]], [south(z1), 0, [[-18, -14], [-11, 11], [14, 18]]]])
    for (const [a, b] of fields) {
      if (detail < 3) flat(out, 'trim', F, c + a, c + b, 29.5, 37.2, 0.12, PALE);
      else fbox(out, 'trim', F, c + a, c + b, 29.5, 37.2, 0, 0.12, PALE, { bottom: true });
    }
}

/** The back: seven plain bays, two storeys of windows over a closed ground storey. */
function rear(out, detail) {
  if (detail < 1) return;
  for (const [F, us] of [[north(-51.9), spread(-23, 23, 7)], [east(24.3), [41, 47.4]], [west(-24.3), [-47.4, -41]]]) {
    const E = shift(F, -0.2);
    for (const u of us) {
      light(out, E, { u, low: 9.4, half: 0.95, top: 12.3, frame: 0.26, bars: [1, 2], sill: detail > 1, glass: GLASS, d: 0.05 }, detail);
      light(out, E, { u, low: 13.6, half: 0.95, top: 15.6, frame: 0.26, bars: [1, 1], sill: detail > 1, glass: GLASS, d: 0.05 }, detail);
      if (detail > 1) light(out, F, { u, low: 3, half: 0.8, top: 5.2, frame: 0, bars: [1, 1], sill: false, glass: GLASS, d: 0.05 }, detail);
      openwork(out, F, u, 1.6, -0.1, [], detail);
    }
  }
}

/** The carriage drive on Grove Street with its marquee. */
function marquee(out, detail) {
  hip(out, 'wall', [-40, -32, -27.5, 31], -1.7, [-35.4, -28.4, -27.5, 27], 0.08, PAVE);
  abox(out, 'wall', [-33.4, 4.5, -28.2], [-27.9, 4.95, 24.6], FASCIA);
  if (detail < 1) return;
  abox(out, 'trim', [-33.55, 4.85, -28.35], [-27.9, 5.05, 24.7], DECK);
}

/** The memorial court between the opera house and its twin: kerbed gravel, the lawn, clipped trees and hedges. */
const COURT = [[39, 8], [39, -32], [69.4, -32], [69.4, 8], [67, 16.5], [61.6, 23], [54.2, 25.4], [46.8, 23], [41.4, 16.5]];
/** A bed inside a low kerb, its rim given as [x, z] at any order; the top is level. */
function bed(out, rim, y, color, detail, { foot = -1.9, lip = 0.14 } = {}) {
  extrude(out, 'trim', rim, foot, y, detail > 1 ? KERB : color, { top: detail < 2 });
  if (detail < 2) return;
  const c = [rim.reduce((t, [x]) => t + x / rim.length, 0), rim.reduce((t, [, z]) => t + z / rim.length, 0)];
  const inner = rim.map(([x, z]) => {
    const l = Math.hypot(x - c[0], z - c[1]);
    return [x + ((c[0] - x) * 0.4) / l, z + ((c[1] - z) * 0.4) / l];
  });
  rim.forEach((a, i) => {
    const j = (i + 1) % rim.length,
      at = ([x, z], h) => [x, h, z];
    const strip = [at(a, y), at(rim[j], y), at(inner[j], y - lip), at(inner[i], y - lip)];
    fan(out, 'trim', turns(rim) ? strip : strip.reverse(), KERB);
  });
  const top = inner.map(([x, z]) => [x, y - lip, z]);
  fan(out, 'trim', turns(rim) ? top : top.reverse(), color);
}
/** Whether a ring of [x, z] runs so that a fan of it faces up. */
const turns = (ring) => ring.reduce((t, [x, z], i) => t + z * ring[(i + 1) % ring.length][0] - x * ring[(i + 1) % ring.length][1], 0) > 0;

/** The open ground: the court, the two corner gardens on Van Ness Avenue and the planted strips of the drive. */
function grounds(out, detail) {
  bed(out, COURT, 0.62, PAVE, detail);
  abox(out, 'trim', [46.2, 0.4, -26], [62.2, 0.7, 7], LAWN, { bottom: false });
  if (detail < 1) return;
  for (const [x, X, z, Z] of [[-39.9, -37.3, -17, -2.6], [-39.9, -37.3, 1.2, 18]]) abox(out, 'trim', [x, -1.9, z], [X, 0.3, Z], HEDGE, { bottom: false });
  bed(out, [[-39.6, 38], [-39.6, 59], [-25.6, 59], [-25.6, 50], [-33, 44]], -0.85, LAWN, detail);
  bed(out, [[43, 41], [43, 59], [25.6, 59], [25.6, 50], [33, 44]], 0.45, LAWN, detail);
  // Hedges round the court, open in the middle of both ends.
  const hedge = COURT.map(([x, z]) => [54.2 + (x - 54.2) * 0.95, -3 + (z + 3) * 0.95]);
  hedge.forEach((a, i) => {
    if (i === 1 || (detail < 2 && i > 2)) return;
    const F = wallFace(a, hedge[(i + 1) % hedge.length]);
    fbox(out, 'trim', F, 0, F.length, 0.4, 1.5, -0.9, 0, HEDGE);
  });
  for (const [a, b] of [[40.5, 50.5], [57.9, 67.9]]) abox(out, 'trim', [a, 0.4, -30.6], [b, 1.5, -29.7], HEDGE, { bottom: false });
  if (detail < 2) return;
  lathe(out, 'trim', [54.2, 14.6], [[0.4, 7.2, 7.2], [0.72, 7.2, 7.2]], detail > 2 ? 16 : 8, KERB);
  // Two rows of clipped trees on each side of the lawn.
  for (const x of [42.6, 44.8, 63.6, 65.8])
    for (const z of spread(-27.5, 9.5, detail > 2 ? 9 : 5)) {
      lathe(out, 'trim', [x, z], [[0.5, 0.13, 0.13], [2.3, 0.1, 0.1]], detail > 2 ? 5 : 3, TRUNK, { capTop: false });
      lathe(out, 'trim', [x, z], [[2, 0.35, 0.35], [2.6, 1, 1], [3.6, 0.95, 0.95], [4.2, 0.3, 0.3]], detail > 2 ? 7 : 4, HEDGE, { capBottom: true });
    }
  if (detail < 3) return;
  // Shrubs and small trees of the corner gardens.
  for (const [x, z, y, r] of [[-37, 42, -1, 1.5], [-36.5, 47.5, -1, 1.2], [-37, 53, -1, 1.6], [-31.5, 56, -1, 1.1], [40.4, 46, 0.3, 1.2], [40, 51.5, 0.3, 1.4], [38, 56.2, 0.3, 1.1], [31, 56, 0.3, 1]])
    lathe(out, 'trim', [x, z], [[y, r * 0.6, r * 0.6], [y + r * 0.9, r, r], [y + r * 1.9, r * 0.8, r * 0.8], [y + r * 2.6, r * 0.2, r * 0.2]], 7, HEDGE);
}

function build(out, detail) {
  const solid = [...FRONT, ...FLANK, ...END];
  // The rusticated storey on its plinth, the ledge, and the pedestal course over it.
  sweep(out, 'wall', [[0, -3], [0, LV.ledge]], WALL, solid);
  if (detail > 1) sweep(out, 'trim', [[0.14, -3], [0.14, 1.45], [0, LV.plinth]], PALE, detail > 1 ? [...FRONT, ...FLANK] : solid);
  sweep(out, 'trim', detail > 1 ? [[0, LV.ledge - 0.05], [0.3, LV.ledge - 0.02], [0.3, LV.sill], [-0.25, LV.sill]] : [[0.2, LV.ledge], [0.2, LV.sill], [-0.25, LV.sill]], PALE, FRONT);
  if (detail > 1) sweep(out, 'wall', [[-0.02, LV.sill], [-0.02, LV.order - 0.12], [-0.22, LV.order]], WALL, [...FRONT, ...FLANK, ...END]);
  sweep(out, 'wall', [[-0.2, LV.sill], [-0.2, LV.cap]], WALL, [...solid, ...STEP]);
  if (detail < 2) sweep(out, 'wall', [[0, LV.sill], [0, LV.order]], WALL, RING.map((_, i) => i).filter((i) => !STEP.includes(i)));
  // Entablature, cornice, blocking course and parapet.
  const entablature = [
    [[-0.2, LV.cap], [0, LV.cap], [0, 18.5], [0.95, 18.7], [0.95, LV.corn], [-0.1, LV.corn]],
    [[-0.2, LV.cap], [0, LV.cap], [0, 18.4], [0.95, 18.6], [0.95, LV.corn], [-0.1, LV.corn]],
    [[-0.2, LV.cap], [0, LV.cap], [0, 18.1], [0.32, 18.15], [0.32, 18.5], [0.95, 18.6], [0.95, LV.corn], [-0.1, LV.corn + 0.05]],
    [[-0.2, LV.cap], [0, LV.cap], [0, 17.55], [0.09, 17.55], [0.09, 17.7], [0.02, 17.7], [0.02, 18.1], [0.3, 18.15], [0.3, 18.5], [0.85, 18.6], [0.85, 18.9], [1, LV.corn], [-0.1, LV.corn + 0.05]],
  ][detail];
  sweep(out, 'trim', entablature, PALE);
  sweep(out, 'trim', [[-0.1, LV.corn], [-0.1, LV.block], [-1.3, LV.block]], PALE);
  sweep(out, 'trim', detail > 1 ? [[-1.3, LV.block], [-1.3, 21.85], [-1.12, 21.9], [-1.12, LV.attic], [-2.1, LV.attic]] : [[-1.2, LV.block], [-1.2, LV.attic], [-2.1, LV.attic]], PALE);
  sweep(out, 'metal', [[-2.1, LV.attic], [-2.1, 22.7]], DECK);
  // The flat roofs inside the parapet, in convex pieces.
  const deck = (points) => fan(out, 'metal', points.map(([x, z]) => [x, 22.8, z]), DECK);
  deck([[-22.8, 50.3], [22.8, 50.3], [22.8, -50.3], [-22.8, -50.3]]);
  for (const s of [-1, 1]) {
    const side = (points) => deck((s > 0 ? points : points.slice().reverse()).map(([x, z]) => [x * s, z]));
    side([[22.8, 47], [26.4, 47], [26.4, -33], [22.8, -33]]);
    side([[26.4, 43.3], [33.8, 43.3], [35.2, 41.3], [35.2, 31.7], [33.9, 29.7], [26.4, 29.7]]);
    side([[26.4, 47], [26.8, 46.9], [29.2, 43.3], [26.4, 43.3]]);
    side([[26.4, 29.7], [29.2, 29.7], [26.4, 25.6]]);
  }
  if (detail > 2) {
    for (const F of walls(0.3)) {
      if (F.length < 1) continue;
      const n = Math.max(1, Math.round(F.length / 1.1));
      for (const u of spread(0, F.length, n)) fbox(out, 'trim', F, u - 0.24, u + 0.24, 18.17, 18.5, 0, 0.3, PALE, { bottom: true });
    }
    // The running scroll of the parapet, a disc for every turn of it.
    for (const F of walls(-1.12)) {
      if (F.length < 1.2) continue;
      for (const u of spread(0, F.length, Math.round(F.length / 1.2))) {
        const r = (k) => Array.from({ length: 7 }, (_, i) => F.P(u + 0.4 * k * Math.cos((i / 7) * 6.28318), 22.5 + 0.36 * k * Math.sin((i / 7) * 6.28318), 0.05 + 0.03 / k));
        fan(out, 'trim', r(1), JOINT);
        fan(out, 'trim', r(0.55), PALE);
      }
    }
    // The joints of the corner walls.
    walls(0).forEach((F, i) => {
      if (!solid.includes(i)) rustic(out, F, 0, F.length, [], detail);
    });
  }
  front(out, detail);
  for (const s of [-1, 1]) {
    flank(out, s, detail);
    pavilion(out, s, detail);
    // The small windows in the walls beside the pavilions.
    for (const F of [south(45), north(28)]) {
      const u = F.along[0] * s * 32.6;
      if (detail < 1) continue;
      const E = shift(F, -0.2);
      for (const [y, Y] of [[8.95, 10.6], [13.4, 15.2]]) light(out, E, { u, low: y, half: 0.5, top: Y, frame: 0, bars: [1, 0], sill: detail > 1, glass: GLASS, d: 0.05 }, detail);
      light(out, F, { u, low: 4.1, half: 0.5, top: 5.6, frame: 0, bars: [1, 0], sill: false, glass: GLASS, d: 0.05 }, detail);
    }
  }
  rear(out, detail);
  roofs(out, detail);
  stage(out, detail);
  marquee(out, detail);
  grounds(out, detail);
}

/** From afar: the block with dark bays between its columns, the mansards and the stage house. */
function skyline(out) {
  sweep(out, 'wall', [[0, -3], [0, 18.4]], WALL);
  sweep(out, 'trim', [[0, 18.4], [0.95, 18.7], [0.95, LV.corn], [-1.2, LV.block], [-1.2, LV.attic], [-2.1, LV.attic]], PALE);
  quad4(out, 'metal', [-26, 23, 44], [26, 23, 44], [26, 23, -49], [-26, 23, -49], DECK);
  const F = south(51.9);
  for (const u of BAYS) {
    flat(out, 'glass', F, u - 2, u + 2, LV.sill, LV.cap, 0.15, SASH);
    flat(out, 'glass', F, u - 1.4, u + 1.4, LV.floor, 5.6, 0.15, DARK);
  }
  for (const s of [-1, 1]) for (const z of FLANKS) flat(out, 'glass', s > 0 ? east(28) : west(-28), (s > 0 ? -z : z) - 1.7, (s > 0 ? -z : z) + 1.7, 8.6, 15.4, 0.15, SASH);
  fbox(out, 'trim', F, -24.6, 24.6, -3, LV.floor, -0.5, 4, PAVE);
  marquee(out, 0);
  grounds(out, 0);
  roofs(out, 0);
  stage(out, 0);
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

