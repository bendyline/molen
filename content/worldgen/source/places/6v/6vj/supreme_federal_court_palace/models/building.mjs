/**
 * The palace of Brazil's Supreme Federal Court in Brasília (Oscar Niemeyer, 1960): a white roof slab on two rows of seven marble blades, each
 * pointed at the ground and sweeping in a curve to a terrace that floats above the Praça dos Três Poderes; a dark glass box between granite
 * piers stands on it, a broad marble ramp leads up to it, and the stone figure of Justice sits in front.
 *
 * Frame (footprint.json, heading 161.589 degrees): +Z is the front to the plaza (north), +X the side to the Congress (west), the origin is the
 * middle of the roof; Y = 0 is the plaza. Levels: 0 skyline … 3 closeup.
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
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  marble: { slot: 'wall', graph: 'stone_marble', roughness: 0.75 },
  granite: { slot: 'trim', graph: 'stone_granite', roughness: 0.6 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.9 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.22 },
  plain: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.7 },
};

const MARBLE = rgb('f4f2ec'),
  SOFFIT = rgb('f4f2ea'),
  ROOF = rgb('d9d7cf'),
  PIER = rgb('585a5e'),
  FRAME = rgb('c9cbc6'),
  DARK = rgb('2b2a28'),
  STONE = rgb('b5a78f'),
  PLINTH = rgb('bdb19d'),
  MAST = rgb('dcdcd8'),
  GREEN = rgb('1f8a43'),
  YELLOW = rgb('f0cf2a'),
  BLUE = rgb('27408b');
const PANES = [rgb('3a525c'), rgb('456169'), rgb('31434b'), rgb('3f7167'), rgb('4f6877')];

const HALF = 28.65,
  DEEP = 37.4,
  TOP = 12.2,
  UNDER = 11.7,
  FLOOR = 1.3,
  BELLY = 0.82,
  EDGE = 23,
  OUT = 28.45,
  THICK = 0.45,
  BOX = 17.1,
  FRONT = 23.3,
  BACK = -32.6;
const ROWS = [36.8, 24.5, 12.2, -0.1, -12.3, -24.6, -36.8];
/** The curves of a blade, [x, y]: its inner edge from the terrace to the roof, and its underside from the foot to the terrace. */
const INNER = [[EDGE, FLOOR], [23.7, 1.45], [24.5, 1.85], [25.4, 2.45], [26.3, 3.4], [27, 5], [27.45, 7], [27.7, 9.3], [27.8, UNDER]];
const BELOW = [[OUT - 0.12, 0], [27.9, 0.24], [27.3, 0.42], [26.4, 0.58], [25.2, 0.7], [24, 0.77], [EDGE, BELLY]];

const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);

function ring(out, F, u, y, r, d, n, width, color = PALE, slot = 'trim') {
  const at = (i, rad) => {
    const a = (i / n) * 2 * Math.PI;
    return F.P(u + rad * Math.cos(a), y + rad * Math.sin(a), d);
  };
  for (let i = 0; i < n; i++)
    quad4(out, slot, at(i, r - width / 2), at(i, r + width / 2), at(i + 1, r + width / 2), at(i + 1, r - width / 2), color);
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

const POSE = { lf: [-0.07, 0, 0.02], lk: [-0.065, 0.26, 0.02], rf: [0.07, 0, 0], rk: [0.065, 0.26, 0.03], hip: [0, 0.5, 0], neck: [0, 0.83, 0], le: [-0.17, 0.62, 0], lh: [-0.15, 0.46, 0.06], re: [0.17, 0.62, 0], rh: [0.15, 0.46, 0.06] };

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

const range = (n) => Array.from({ length: n }, (_, i) => i);

/** Block letters of plain strokes, set out along a wall between u0 and u1. */
const GLYPHS = {
  A: [[0, 0, 0.5, 1, 1, 0], [0.2, 0.36, 0.8, 0.36]], B: [[0, 0, 0, 1, 0.7, 1, 0.85, 0.77, 0.7, 0.53, 0, 0.53], [0.7, 0.53, 0.95, 0.27, 0.7, 0, 0, 0]], C: [[1, 0.85, 0.7, 1, 0.3, 1, 0, 0.7, 0, 0.3, 0.3, 0, 0.7, 0, 1, 0.15]],
  D: [[0, 0, 0, 1, 0.6, 1, 1, 0.65, 1, 0.35, 0.6, 0, 0, 0]], E: [[0.85, 1, 0, 1, 0, 0, 0.85, 0], [0, 0.52, 0.7, 0.52]], F: [[0.85, 1, 0, 1, 0, 0], [0, 0.52, 0.7, 0.52]], G: [[1, 0.85, 0.7, 1, 0.3, 1, 0, 0.7, 0, 0.3, 0.3, 0, 0.7, 0, 1, 0.2, 1, 0.48, 0.6, 0.48]],
  H: [[0, 0, 0, 1], [1, 0, 1, 1], [0, 0.52, 1, 0.52]], I: [[0.5, 0, 0.5, 1]], L: [[0, 1, 0, 0, 0.8, 0]], M: [[0, 0, 0, 1, 0.5, 0.35, 1, 1, 1, 0]], N: [[0, 0, 0, 1, 1, 0, 1, 1]], O: [[0.3, 0, 0, 0.3, 0, 0.7, 0.3, 1, 0.7, 1, 1, 0.7, 1, 0.3, 0.7, 0, 0.3, 0]],
  P: [[0, 0, 0, 1, 0.7, 1, 0.95, 0.75, 0.7, 0.48, 0, 0.48]], R: [[0, 0, 0, 1, 0.7, 1, 0.95, 0.75, 0.7, 0.48, 0, 0.48], [0.45, 0.48, 1, 0]], S: [[0.95, 0.87, 0.7, 1, 0.3, 1, 0.03, 0.77, 0.25, 0.55, 0.75, 0.46, 0.97, 0.23, 0.7, 0, 0.3, 0, 0.03, 0.14]], T: [[0, 1, 1, 1], [0.5, 1, 0.5, 0]], U: [[0, 1, 0, 0.3, 0.3, 0, 0.7, 0, 1, 0.3, 1, 1]], V: [[0, 1, 0.5, 0, 1, 1]], X: [[0, 0, 1, 1], [0, 1, 1, 0]], Y: [[0, 1, 0.5, 0.5, 1, 1], [0.5, 0.5, 0.5, 0]],
};

/** A steady scatter in 0..1 for slab number i, j. */
const scatter = (i, j) => { const v = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return v - Math.floor(v); };
/** A marble tint, a shade lighter or darker from slab to slab. */
const slab = (i, j, detail, base = MARBLE, by = 0.11) => (detail < 3 ? base : base.map((v, k) => (k < 3 ? Math.min(1, v * (1 + by * (scatter(i, j) - 0.62))) : v)));
/** Where a curve of rising [x, y] points passes height y. */
const crossing = (points, y) => {
  const i = Math.max(1, points.findIndex((p) => p[1] >= y - 1e-6)),
    [a, b] = [points[i - 1], points[i]];
  return a[0] + ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]);
};

/** One marble blade on side s at z: two faces of slabs, the curved inner edge, the arched underside, the straight outer edge. */
function blade(out, s, z, detail, row) {
  const pick = (points) => (detail > 1 ? points : detail ? points.filter((_, i) => i % 2 === 0) : [points[0], points[Math.floor(points.length / 2)], points.at(-1)]);
  const inner = pick(INNER),
    below = pick(BELOW),
    front = z + THICK,
    back = z - THICK;
  const quad = (a, b, c, d, color) => quad4(out, 'marble', a, b, c, d, color);
  const level = (y) => (y <= BELLY ? crossing(below, y) : y < FLOOR + 1e-6 ? EDGE : crossing(inner, y));
  const heights = [...new Set([...below.map((p) => p[1]), ...inner.map((p) => p[1]), ...(detail > 2 ? range(16).map((i) => 1.9 + i * 0.62) : [])])].sort((a, b) => a - b).filter((y, i, all) => !i || y - all[i - 1] > 0.04);
  for (let i = 0; i + 1 < heights.length; i++) {
    const [y, Y] = [heights[i], heights[i + 1]],
      [a, A] = [level(y === BELLY ? BELLY + 1e-5 : y), level(Y === BELLY ? BELLY : Y)];
    const left = y >= BELLY - 1e-6 && y < FLOOR - 1e-6 ? [EDGE, EDGE] : [a, A];
    const n = detail > 2 ? Math.max(1, Math.round((OUT - Math.max(...left)) / 1.5)) : 1;
    for (let k = 0; k < n; k++) {
      const u = (t, w) => w + ((OUT - w) * t) / n,
        c = slab(i + row * 31, k + s * 7, detail);
      for (const f of [front, back]) quad([s * u(k, left[0]), y, f], [s * u(k + 1, left[0]), y, f], [s * u(k + 1, left[1]), Y, f], [s * u(k, left[1]), Y, f], c);
    }
  }
  for (const line of [inner, below]) for (let i = 0; i + 1 < line.length; i++) {
    const [[a, y], [b, Y]] = [line[i], line[i + 1]];
    quad([s * a, y, front], [s * b, Y, front], [s * b, Y, back], [s * a, y, back], slab(i, row, detail));
  }
  quad([s * OUT, 0, front], [s * OUT, 0, back], [s * OUT, UNDER, back], [s * OUT, UNDER, front], MARBLE);
  abox(out, 'marble', [Math.min(s * (OUT - 0.12), s * OUT), -1.6, back], [Math.max(s * (OUT - 0.12), s * OUT), 0, front], MARBLE);
}

/** The roof slab: marble edges, a pale soffit, a flat top behind a low kerb. */
function roof(out, detail) {
  const deck = (y, x, z, color, slot) => quad4(out, slot, [-x, y, z], [x, y, z], [x, y, -z], [-x, y, -z], color);
  const rim = 0.6,
    [x, z] = [HALF - rim, DEEP - rim];
  if (detail < 2) {
    abox(out, 'marble', [-HALF, UNDER, -DEEP], [HALF, TOP - 0.02, DEEP], MARBLE);
    deck(TOP, HALF, DEEP, ROOF, 'roof');
    return deck(UNDER, HALF, DEEP, SOFFIT, 'plain');
  }
  const n = detail > 2 ? [18, 24] : [1, 1];
  for (const [F, half, count] of [[facade([0, DEEP], [1, 0]), HALF, n[0]], [facade([0, -DEEP], [-1, 0]), HALF, n[0]], [facade([HALF, 0], [0, -1]), z, n[1]], [facade([-HALF, 0], [0, 1]), z, n[1]]])
    for (let i = 0; i < count; i++) fbox(out, 'marble', F, -half + (2 * half * i) / count, -half + (2 * half * (i + 1)) / count, UNDER, TOP, -rim, 0, slab(i, count, detail), { bottom: true });
  deck(UNDER + 0.02, x, z, SOFFIT, 'plain');
  deck(TOP - 0.12, x, z, ROOF, 'roof');
}

/** The terrace, hovering over a dark recessed foot. */
function terrace(out, detail) {
  const z = ROWS[0] + THICK;
  abox(out, 'plain', [-20.4, -1.8, -34.6], [20.4, BELLY, 34.6], DARK);
  if (detail < 3) return abox(out, 'marble', [-EDGE, BELLY, -z], [EDGE, FLOOR, z], MARBLE, { bottom: true });
  const [nx, nz] = [16, 24];
  for (const s of [-1, 1]) {
    fbox(out, 'marble', facade([0, s * (z - 0.4)], [s, 0]), -EDGE, EDGE, BELLY, FLOOR, 0, 0.4, MARBLE, { bottom: true });
    fbox(out, 'marble', facade([s * (EDGE - 0.4), 0], [0, -s]), -z + 0.4, z - 0.4, BELLY, FLOOR, 0, 0.4, MARBLE, { bottom: true });
  }
  const [X, Z] = [EDGE - 0.4, z - 0.4];
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
    const [a, b, c, d] = [-X + (2 * X * i) / nx, -X + (2 * X * (i + 1)) / nx, -Z + (2 * Z * j) / nz, -Z + (2 * Z * (j + 1)) / nz];
    quad4(out, 'marble', [a, FLOOR, d], [b, FLOOR, d], [b, FLOOR, c], [a, FLOOR, c], slab(i, j, detail, MARBLE, 0.07));
  }
  quad4(out, 'plain', [-X, BELLY, Z], [X, BELLY, Z], [X, BELLY, -Z], [-X, BELLY, -Z], DARK);
}

/** One wall of the glass box: n panes wide, three storeys between white bands, the panes cut high or low in turn. */
function glazing(out, F, half, n, detail, entrance = -9) {
  const w = (2 * half) / n,
    storeys = [[FLOOR + 0.12, 4.92], [5.3, 8.2], [8.58, UNDER]];
  if (detail < 2) flat(out, 'glass', F, -half, half, FLOOR, UNDER, 0, PANES[0]);
  if (detail) for (const y of [4.92, 8.2]) detail < 2 ? flat(out, 'plain', F, -half, half, y, y + 0.38, 0.05, FRAME) : fbox(out, 'plain', F, -half, half, y, y + 0.38, 0, 0.1, FRAME, { bottom: true });
  if (detail < 2) return;
  fbox(out, 'plain', F, -half, half, FLOOR - 0.03, FLOOR + 0.12, -0.2, 0.1, FRAME);
  const t = detail > 2 ? 0.06 : 0.08;
  for (let i = 0; i <= n; i++) {
    const u = Math.max(-half + t, Math.min(half - t, -half + i * w));
    detail > 2 ? fbox(out, 'plain', F, u - t, u + t, FLOOR, UNDER, 0, 0.13, FRAME) : flat(out, 'plain', F, u - t, u + t, FLOOR, UNDER, 0.12, FRAME);
  }
  for (let i = 0; i < n; i++) for (const [k, [y, Y]] of storeys.entries()) {
    const [a, b] = [-half + i * w, -half + (i + 1) * w],
      door = !k && (i === entrance || i === entrance + 1),
      cut = door ? 3.95 : i % 2 ? y + 0.72 : Y - 0.6,
      tone = (j) => (door && j ? PANES[2] : k === 2 && scatter(i, j + n) > 0.45 ? PANES[3] : PANES[Math.floor(scatter(i + k * 5, j + n) * 5) % (k ? 5 : 3)]);
    flat(out, 'glass', F, a, b, y, cut, 0, tone(1));
    flat(out, 'glass', F, a, b, cut, Y, 0, tone(0));
    detail > 2 ? fbox(out, 'plain', F, a + t, b - t, cut - 0.05, cut + 0.05, 0, 0.1, FRAME, { bottom: true }) : flat(out, 'plain', F, a + t, b - t, cut - 0.06, cut + 0.06, 0.06, FRAME);
    if (door) fbox(out, 'plain', F, (a + b) / 2 - 0.04, (a + b) / 2 + 0.04, y, cut, 0, 0.08, FRAME);
  }
}

function box(out, detail) {
  const mid = (FRONT + BACK) / 2,
    half = (FRONT - BACK) / 2;
  glazing(out, facade([0, FRONT], [1, 0]), BOX, 16, detail, 9);
  glazing(out, facade([0, BACK], [-1, 0]), BOX, 16, detail);
  glazing(out, facade([BOX, mid], [0, -1]), half, 25, detail);
  glazing(out, facade([-BOX, mid], [0, 1]), half, 25, detail);
  for (const x of [-2, -1, 0, 1, 2]) for (const [z, s] of [[FRONT, 1], [BACK, -1]]) {
    const u = x * 8.55;
    fbox(out, 'granite', facade([0, z], [s, 0]), s * u - 0.34, s * u + 0.34, FLOOR, UNDER, Math.abs(x) > 1 ? -0.34 : -0.02, 0.95, PIER);
  }
}

/** The way up: a landing in front of the terrace, a broad thin ramp, and six steps off its west shoulder. */
function ramp(out, detail) {
  const [L, R] = [-11, 10.5],
    z0 = ROWS[0] + THICK,
    crest = 45.5;
  abox(out, 'marble', [-5.2, BELLY, z0], [5.2, FLOOR, crest], MARBLE, { bottom: true });
  abox(out, 'plain', [-3.6, -1.6, z0 - 3], [3.6, BELLY, crest + 1], DARK);
  const line = [[crest, FLOOR, BELLY], [48, 1.17, 0.74], [52, 0.86, 0.5], [57, 0.48, 0.2], [61, 0.21, -0.02], [65.8, 0.02, -0.14]].filter((_, i) => detail > 1 || i % 2 === 0 || i === 5);
  const n = detail > 2 ? 12 : 1;
  for (let i = 0; i + 1 < line.length; i++) {
    const [[z, y, b], [Z, Y, B]] = [line[i], line[i + 1]],
      m = detail > 2 ? Math.max(1, Math.round((Z - z) / 1.4)) : 1;
    for (let k = 0; k < n; k++) for (let j = 0; j < m; j++) {
      const at = (t) => [y + ((Y - y) * t) / m, z + ((Z - z) * t) / m],
        [[p, q], [P, Q]] = [at(j), at(j + 1)],
        [a, c] = [L + ((R - L) * k) / n, L + ((R - L) * (k + 1)) / n];
      quad4(out, 'marble', [a, P, Q], [c, P, Q], [c, p, q], [a, p, q], slab(i * 9 + j, k, detail));
    }
    quad4(out, 'plain', [L, b, z], [R, b, z], [R, B, Z], [L, B, Z], DARK);
    for (const x of [L, R]) quad4(out, 'marble', [x, b, z], [x, B, Z], [x, Y, Z], [x, y, z], MARBLE);
  }
  quad4(out, 'marble', [L, BELLY, crest], [R, BELLY, crest], [R, FLOOR, crest], [L, FLOOR, crest], MARBLE);
  abox(out, 'marble', [L, -1.5, 65.6], [R, 0.02, 65.8], MARBLE);
  abox(out, 'plain', [L + 2, -1.5, crest + 1.6], [R - 2, 0.3, 57], DARK);
  if (detail > 1) for (const i of range(6)) abox(out, 'marble', [R + i * 0.36, i > 3 ? -1.4 : 0.8 - i * 0.18, 45.7], [R + (i + 1) * 0.36, 1.08 - i * 0.18, 48], MARBLE, { bottom: i < 4 });
}

/** Justice, seated with the sword on her lap, in the plainest terms. */
function justice(out, detail) {
  const [x, z] = [20.6, 64.1],
    n = [4, 6, 8, 14][detail];
  const lump = (layers, dz = 0, dx = 0, color = STONE) => lathe(out, 'plain', [x + dx, z + dz], layers, n, color, { capTop: true, capBottom: true });
  extrude(out, 'plain', [[x - 1.7, z - 1.7], [x + 1.7, z - 1.7], [x + 1.7, z + 1.7], [x - 1.7, z + 1.7]], -1.4, 0.5, PLINTH);
  extrude(out, 'plain', [[x - 1.05, z - 1.2], [x + 1.05, z - 1.2], [x + 1.05, z + 1.2], [x - 1.05, z + 1.2]], 0.5, 0.72, PLINTH);
  abox(out, 'plain', [x - 0.52, 0.72, z - 0.95], [x + 0.52, 1.78, z + 0.05], STONE);
  lump([[1.7, 0.5, 0.4], [1.95, 0.5, 0.36], [2.3, 0.3, 0.24], [2.65, 0.42, 0.27], [2.86, 0.4, 0.22], [2.98, 0.15, 0.13], [3.2, 0.11, 0.11]], -0.42);
  lump([[3.16, 0.1, 0.1], [3.28, 0.17, 0.18], [3.5, 0.19, 0.21], [3.56, 0.23, 0.24], [3.68, 0.22, 0.23], [3.72, 0.1, 0.1]], -0.4);
  if (!detail) return abox(out, 'plain', [x - 0.55, 0.72, z - 0.1], [x + 0.55, 1.95, z + 0.75], STONE);
  for (const s of [-1, 1]) {
    limb(out, 'plain', [x + s * 0.24, 1.78, z - 0.3], [x + s * 0.26, 1.74, z + 0.62], 0.27, 0.25, n, STONE);
    limb(out, 'plain', [x + s * 0.26, 1.8, z + 0.6], [x + s * 0.2, 0.72, z + 0.8], 0.26, 0.3, n, STONE);
    limb(out, 'plain', [x + s * 0.4, 2.8, z - 0.42], [x + s * 0.66, 2.32, z - 0.34], 0.13, 0.11, n, STONE);
    limb(out, 'plain', [x + s * 0.66, 2.34, z - 0.36], [x + s * 0.52, 2.06, z + 0.28], 0.11, 0.08, n, STONE);
  }
  extrude(out, 'plain', [[x - 0.46, z + 0.1], [x + 0.46, z + 0.1], [x + 0.44, z + 0.86], [x - 0.44, z + 0.86]], 0.72, 1.7, STONE);
  limb(out, 'plain', [x - 0.95, 2.03, z + 0.36], [x + 0.72, 2.03, z + 0.36], 0.05, 0.05, 6, STONE);
}

/** The flag of Brazil on its mast beside the ramp. */
function flag(out, detail) {
  const [x, z] = [-15, 64];
  limb(out, 'plain', [x, -1.3, z], [x, 7, z], 0.07, 0.04, detail > 2 ? 8 : 4, MAST);
  const F = facade([x, z], [1, 0]),
    G = facade([x, z], [-1, 0]);
  for (const [f, s] of [[F, 1], [G, -1]]) {
    const u = (v) => s * v;
    flat(out, 'plain', f, Math.min(u(0.05), u(2)), Math.max(u(0.05), u(2)), 5.4, 6.8, 0.02, GREEN);
    fan(out, 'plain', [[0.2, 6.1], [1.02, 5.55], [1.85, 6.1], [1.02, 6.65]].map(([v, y]) => f.P(u(v), y, 0.035)), YELLOW);
    fan(out, 'plain', range(10).map((i) => { const t = (i * Math.PI) / 5; return f.P(u(1.02 + 0.33 * Math.cos(t)), 6.1 + 0.33 * Math.sin(t), 0.05); }), BLUE);
  }
}

function build(out, detail) {
  roof(out, detail);
  terrace(out, detail);
  for (const s of [-1, 1]) for (const [i, z] of ROWS.entries()) blade(out, s, z, detail, i);
  box(out, detail);
  ramp(out, detail);
  justice(out, detail);
  if (detail > 1) flag(out, detail);
}

/** From kilometers away: slab, blades, glass box, ramp. */
function skyline(out) {
  build(out, 0);
}

const OVER = ['granite', 'glass', 'plain', 'roof', 'marble'];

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

