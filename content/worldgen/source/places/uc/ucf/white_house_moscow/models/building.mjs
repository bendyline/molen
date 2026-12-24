/**
 * The House of the Government in Moscow (the White House), Dmitry Chechulin and Pavel Shteller,
 * 1965-1981: a rounded slab of white stone fourteen bays wide with a crown of close-set fins and the
 * state arms on a small tower, over a broad base with two courts whose river front is a portico of tall
 * bronze windows between two forward wings.
 *
 * Frame (footprint.json): the slab's centre is the origin, +X runs east along it and +Z south-west to the
 * river. Y = 0 is the terrace before the portico; the ground falls 5-10 m to the back and to the west, so
 * walls go down to a granite plinth at -13. Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, extrude, facade, fbox, lathe, quad4, rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.92 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.28, metallic: 0.15 },
  paint: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.7, metallic: 0.1 },
};

const WHITE = rgb('f0ebdf'),
  PALE = rgb('f8f4ea'),
  SHADE = rgb('d8d0c0'),
  GRANITE = rgb('75625a'),
  ROOF = rgb('b7b3aa'),
  PAVE = rgb('a9a097'),
  PANE = rgb('66787d'),
  BRONZE = rgb('5d4a35'),
  BRONZE_L = rgb('86693f'),
  GOLD = rgb('c99a3c'),
  LETTER = rgb('4a3a2a'),
  DARK = rgb('4a4640');

const TOP = 22, WING = 24.2, BASE = -13;
const X0 = -88, X1 = 83.4, Z0 = -91, FZ = 22, WZ = 56;
const LX = -66.7, RX = 59.5;

const pick = (detail, ...values) => values[detail];
const lerp = (a, b, t) => a + (b - a) * t;
const TAU = Math.PI * 2;
const pane = (out, slot, F, u0, u1, y0, y1, d, color) =>
  quad4(out, slot, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), color);

/** A flat thing standing off a wall: its front, its sides and, when `caps`, its top and underside. */
function strip(out, slot, F, u0, u1, y0, y1, d0, d1, color, caps = false) {
  pane(out, slot, F, u0, u1, y0, y1, d1, color);
  quad4(out, slot, F.P(u0, y0, d0), F.P(u0, y0, d1), F.P(u0, y1, d1), F.P(u0, y1, d0), color);
  quad4(out, slot, F.P(u1, y0, d1), F.P(u1, y0, d0), F.P(u1, y1, d0), F.P(u1, y1, d1), color);
  if (!caps) return;
  quad4(out, slot, F.P(u0, y1, d1), F.P(u1, y1, d1), F.P(u1, y1, d0), F.P(u0, y1, d0), color);
  quad4(out, slot, F.P(u0, y0, d0), F.P(u1, y0, d0), F.P(u1, y0, d1), F.P(u0, y0, d1), color);
}

/** Points of an arch over half-width hw, [u, y] from left to right. */
const archPts = (hw, rise, n, keel = 0) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const c = -Math.cos((i / n) * Math.PI);
    const s = Math.sin((i / n) * Math.PI);
    return [hw * c, rise * ((1 - keel) * s + keel * Math.pow(1 - Math.abs(c), 1.6))];
  });

/** A round-headed (or keeled) opening filled with one colour. */
function archPane(out, slot, F, u, y0, hw, spring, rise, n, d, color, keel = 0) {
  const p = [[-hw, y0], [hw, y0], ...archPts(hw, rise, n, keel).reverse().map(([a, b]) => [a, spring + b])];
  for (let i = 1; i + 1 < p.length; i++) {
    if (Math.hypot(p[i][0] - p[i + 1][0], p[i][1] - p[i + 1][1]) < 1e-4) continue;
    tri(out, slot, F.P(u + p[0][0], p[0][1], d), F.P(u + p[i][0], p[i][1], d), F.P(u + p[i + 1][0], p[i + 1][1], d), color);
  }
}

/** The band between two arches on a wall, its outer and inner edges carried back to the wall. */
function archivolt(out, slot, F, u, y, inner, outer, d1, d0, color, reveal = false) {
  const p = (q, d) => F.P(u + q[0], y + q[1], d);
  for (let i = 0; i + 1 < outer.length; i++) {
    const [a, b, A, B] = [inner[i], inner[i + 1], outer[i], outer[i + 1]];
    quad4(out, slot, p(a, d1), p(b, d1), p(B, d1), p(A, d1), color);
    if (d0 !== undefined) quad4(out, slot, p(A, d1), p(B, d1), p(B, d0), p(A, d0), color);
    if (reveal) quad4(out, slot, p(a, d0), p(b, d0), p(b, d1), p(a, d1), color);
  }
}

/** A hipped or mansard roof: from the rectangle lo [x0, z0, x1, z1] at y0 to hi at y1. */
function hip(out, slot, lo, hi, y0, y1, color, { top = slot, topColor = color } = {}) {
  const ring = ([a, b, c, d], y) => [[a, y, d], [c, y, d], [c, y, b], [a, y, b]];
  const L = ring(lo, y0), H = ring(hi, y1);
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    const same = Math.hypot(H[i][0] - H[j][0], H[i][2] - H[j][2]) < 1e-4;
    if (same) tri(out, slot, L[i], L[j], H[i], color);
    else quad4(out, slot, L[i], L[j], H[j], H[i], color);
  }
  if (Math.abs(hi[2] - hi[0]) > 1e-4 && Math.abs(hi[3] - hi[1]) > 1e-4) quad4(out, top, ...H, topColor);
}

/** An onion or helmet dome from its lip at y0 to its tip at y1; `belly` is its widest radius. */
function onion(out, slot, c, belly, y0, y1, sides, color, detail, { lip = 0.84, shape = ONION } = {}) {
  const pts = detail > 1 ? shape : shape.filter((_, i) => (detail ? i % 2 === 0 : [0, 2, 4, 6, 10].includes(i)));
  const layers = pts.map(([t, r]) => [lerp(y0, y1, t), belly * r, belly * r]);
  layers[0][1] = layers[0][2] = belly * lip;
  lathe(out, slot, c, layers, sides, color);
}
const ONION = [[0, 0.84], [0.07, 0.94], [0.16, 0.995], [0.26, 0.99], [0.37, 0.93], [0.48, 0.8], [0.58, 0.61], [0.67, 0.41], [0.77, 0.23], [0.88, 0.11], [1, 0.045]];

/** An Orthodox cross, broad side to the west and east, on a small ball. */
function cross(out, slot, [x, z], y, h, color, detail) {
  const t = Math.max(0.09, h * 0.035);
  if (detail < 2) {
    lathe(out, slot, [x, z], [[y, t * 1.3, t * 1.3], [y + h, t * 0.8, t * 0.8]], 3, color);
    if (detail === 1) abox(out, slot, [x - t, y + h * 0.62, z - h * 0.24], [x + t, y + h * 0.7, z + h * 0.24], color);
    return;
  }
  lathe(out, slot, [x, z], [[y, h * 0.03, h * 0.03], [y + h * 0.08, h * 0.085, h * 0.085], [y + h * 0.16, h * 0.03, h * 0.03]], detail === 3 ? 10 : 6, color);
  abox(out, slot, [x - t, y + h * 0.12, z - t], [x + t, y + h, z + t], color);
  abox(out, slot, [x - t * 0.8, y + h * 0.62, z - h * 0.26], [x + t * 0.8, y + h * 0.62 + t * 2, z + h * 0.26], color);
  abox(out, slot, [x - t * 0.8, y + h * 0.8, z - h * 0.12], [x + t * 0.8, y + h * 0.8 + t * 2, z + h * 0.12], color);
  if (detail === 3) quad4(out, slot, [x + t * 0.9, y + h * 0.36, z + h * 0.14], [x + t * 0.9, y + h * 0.44, z - h * 0.14], [x + t * 0.9, y + h * 0.44 + t * 2, z - h * 0.14], [x + t * 0.9, y + h * 0.36 + t * 2, z + h * 0.14], color);
}

/** Barrel vault roof over a bay: `axis` 'x' or 'z', centred at c, from a to b, open underneath. */
function barrel(out, slot, axis, c, a, b, hw, y, rise, n, color) {
  const p = archPts(hw, rise, n);
  const at = (q, k) => (axis === 'x' ? [k, y + q[1], c + q[0]] : [c + q[0], y + q[1], k]);
  for (let i = 0; i < n; i++) {
    const v = [at(p[i], a), at(p[i], b), at(p[i + 1], b), at(p[i + 1], a)];
    quad4(out, slot, ...(axis === 'x' ? v.reverse() : v), color);
  }
}
/**
 * A wall of windows: glass at the back, floor bands and piers standing before it. `bays` divides u0..u1;
 * each bay has a heavy pier at its edge and, when `mullion`, a lighter one in the middle.
 */
function grid(out, F, u0, u1, y0, floors, pitch, bays, detail, { pier = 1.7, mullion = 0.9, sill = 1.35, glass = PANE, proud = 0.55, d = 0, ends = true } = {}) {
  const y1 = y0 + floors * pitch, w = (u1 - u0) / bays;
  pane(out, 'glass', F, u0, u1, y0, y1, d + 0.02, glass);
  const p = detail === 1 ? 0.3 : proud;
  for (let j = 0; j <= floors; j++) {
    const y = y0 + j * pitch;
    if (j === floors) break;
    if (detail === 1) pane(out, 'stone', F, u0, u1, y, y + sill, d + 0.15, SHADE);
    else if (detail === 2) strip(out, 'stone', F, u0, u1, y, y + sill, d, d + p * 0.5, SHADE, true);
    else {
      strip(out, 'stone', F, u0, u1, y + 0.12, y + sill - 0.12, d, d + p * 0.36, SHADE);
      for (const q of [[y, y + 0.14], [y + sill - 0.16, y + sill]]) strip(out, 'stone', F, u0, u1, ...q, d, d + p * 0.56, WHITE, true);
    }
  }
  for (let i = 0; i <= bays; i++) {
    const u = u0 + i * w;
    if (ends || (i && i < bays)) strip(out, 'stone', F, Math.max(u0, u - pier / 2), Math.min(u1, u + pier / 2), y0, y1, d, d + p, WHITE);
    if (detail > 1 && mullion && i < bays) strip(out, 'stone', F, u + w / 2 - mullion / 2, u + w / 2 + mullion / 2, y0, y1, d, d + p * 0.7, WHITE);
  }
}

/** Letters as strokes on a 4 x 6 grid; enough of the alphabet for the frieze. */
const GLYPH = {
  Д: [[0, 0, 0, 1], [0, 1, 4, 1], [4, 1, 4, 0], [1, 1, 1.6, 6], [1.6, 6, 3.2, 6], [3.2, 6, 3.2, 1]],
  О: [[0, 1, 0, 5], [0, 5, 1, 6], [1, 6, 3, 6], [3, 6, 4, 5], [4, 5, 4, 1], [4, 1, 3, 0], [3, 0, 1, 0], [1, 0, 0, 1]],
  М: [[0, 0, 0, 6], [0, 6, 2, 2], [2, 2, 4, 6], [4, 6, 4, 0]],
  П: [[0, 0, 0, 6], [0, 6, 4, 6], [4, 6, 4, 0]],
  Р: [[0, 0, 0, 6], [0, 6, 3, 6], [3, 6, 4, 5], [4, 5, 4, 4], [4, 4, 3, 3], [3, 3, 0, 3]],
  А: [[0, 0, 2, 6], [2, 6, 4, 0], [0.8, 2, 3.2, 2]],
  В: [[0, 0, 0, 6], [0, 6, 3, 6], [3, 6, 3.6, 4.6], [3.6, 4.6, 0, 3.2], [3, 3.2, 4, 1.6], [4, 1.6, 3, 0], [3, 0, 0, 0]],
  И: [[0, 0, 0, 6], [0, 0, 4, 6], [4, 6, 4, 0]],
  Й: [[0, 0, 0, 6], [0, 0, 4, 6], [4, 6, 4, 0], [1.2, 7, 2.8, 7]],
  Т: [[2, 0, 2, 6], [0, 6, 4, 6]],
  Е: [[0, 0, 0, 6], [0, 6, 4, 6], [0, 3, 3, 3], [0, 0, 4, 0]],
  Л: [[0, 0, 1.4, 6], [1.4, 6, 4, 6], [4, 6, 4, 0]],
  Ь: [[0, 6, 0, 0], [0, 0, 3, 0], [3, 0, 4, 1.5], [4, 1.5, 3, 3], [3, 3, 0, 3]],
  С: [[4, 5, 3, 6], [3, 6, 1, 6], [1, 6, 0, 5], [0, 5, 0, 1], [0, 1, 1, 0], [1, 0, 3, 0], [3, 0, 4, 1]],
  К: [[0, 0, 0, 6], [0, 3, 4, 6], [0, 3, 4, 0]],
  Ф: [[2, 0, 2, 6], [0, 4.6, 4, 4.6], [4, 4.6, 4, 2], [4, 2, 0, 2], [0, 2, 0, 4.6]],
  Ц: [[0, 6, 0, 0.6], [0, 0.6, 4, 0.6], [3.4, 6, 3.4, 0.6], [4, 0.6, 4, -0.8]],
};
const TITLE = 'ДОМ ПРАВИТЕЛЬСТВА РОССИЙСКОЙ ФЕДЕРАЦИИ';
function lettering(out, F, u, y, h, width, d) {
  const step = width / TITLE.length, s = h / 6, t = h * 0.075;
  [...TITLE].forEach((c, i) => {
    const x0 = u - width / 2 + (i + 0.5) * step - 2 * s * 0.85;
    for (const [a, b, e, f] of GLYPH[c] ?? []) {
      const [x, z, X, Z] = [x0 + a * s * 0.85, y + b * s, x0 + e * s * 0.85, y + f * s];
      const l = Math.hypot(X - x, Z - z), nx = (-(Z - z) / l) * t, ny = ((X - x) / l) * t;
      quad4(out, 'paint', F.P(x - nx, z - ny, d), F.P(X - nx, Z - ny, d), F.P(X + nx, Z + ny, d), F.P(x + nx, z + ny, d), LETTER);
    }
  });
}

/** Striped parapet band along the top of the base. */
function parapet(out, F, u0, u1, detail, top = TOP) {
  fbox(out, 'stone', F, u0, u1, top - 0.35, top + 0.55, -0.5, 0.25, PALE, { bottom: true });
  if (detail === 3) {
    const n = Math.round((u1 - u0) / 1.6), w = (u1 - u0) / n;
    for (let i = 0; i < n; i++) pane(out, 'stone', F, u0 + (i + 0.2) * w, u0 + (i + 0.72) * w, top - 1.55, top - 0.4, 0.06, SHADE);
  }
}

/** Plan of the slab: straight sides and half-round ends. */
function slab(grow, n) {
  const pts = [];
  const hx = 44.6, r = 10.45 + grow, e = 8.4 + grow;
  for (const s of [1, -1]) for (let i = 0; i <= n; i++) {
    const a = s * (Math.PI / 2 - (i / n) * Math.PI);
    pts.push([s * (hx + Math.cos(s > 0 ? a : -a) * e), -1 + Math.sin(a) * r]);
  }
  return pts;
}

function tower(out, detail) {
  const y0 = 20.8, fl = 3.54, rows = 11, y1 = y0 + rows * fl;
  const n = pick(detail, 3, 3, 5, 5);
  const core = slab(-0.9, n);
  if (detail === 0) {
    extrude(out, 'stone', slab(0, 3), 18, 69.4, SHADE, { topColor: ROOF });
    for (const F of [facade([0, 9.45], [1, 0]), facade([0, -11.45], [-1, 0])]) {
      for (let j = 0; j < 6; j++) for (let i = 0; i < 14; i++) pane(out, 'glass', F, -44 + i * 6.3 + 0.9, -44 + (i + 1) * 6.3 - 0.9, y0 + 1.6 + j * 2 * fl, y0 + 5.6 + j * 2 * fl, 0.15, PANE);
      pane(out, 'glass', F, -44, 44, 63, 68, 0.15, DARK);
    }
  } else {
    extrude(out, 'glass', core, 18, 68.4, PANE, { topSlot: 'stone', topColor: ROOF });
    const S = facade([0, 8.55], [1, 0]), N = facade([0, -10.55], [-1, 0]);
    const faces = [[S, -44.6, 44.6, 14], [N, -44.6, 44.6, 14]];
    const plan = core;
    for (let i = 0; i < plan.length; i++) {
      const a = plan[i], b = plan[(i + 1) % plan.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (l > 40) continue;
      let F = facade([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], [b[0] - a[0], b[1] - a[1]]);
      const o = F.P(0, 0, 1), c = Math.sign(a[0] + b[0]) * 44.6;
      if ((o[0] - c) ** 2 + (o[2] + 1) ** 2 < ((a[0] + b[0]) / 2 - c) ** 2 + ((a[1] + b[1]) / 2 + 1) ** 2) F = facade([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], [a[0] - b[0], a[1] - b[1]]);
      faces.push([F, -l / 2, l / 2, 1]);
    }
    for (const [F, u0, u1, bays] of faces) {
      const curve = bays === 1;
      grid(out, F, u0, u1, y0, rows, fl, bays, detail, { proud: 0.9, pier: 1.65, mullion: 0.95, sill: 1.4 });
      // Band under the crown, then the crown itself: heavy piers rising past thin fins over a dark slot.
      fbox(out, 'stone', F, u0 - (curve ? 0.25 : 0), u1 + (curve ? 0.25 : 0), y1 - 0.05, y1 + 2, -0.3, 0.8, WHITE, { bottom: true });
      if (detail > 1) fbox(out, 'stone', F, u0, u1, y0 + fl - 0.25, y0 + fl + 0.1, 0, 1.15, PALE, { bottom: true });
      pane(out, 'paint', F, u0, u1, y1 + 2, 69, 0.06, DARK);
      const w = (u1 - u0) / bays;
      for (let i = 0; i <= bays; i++) {
        const u = u0 + i * w;
        fbox(out, 'stone', F, u - 0.82, u + 0.82, y1, 70.2, -0.8, 0.95, WHITE, { bottom: true });
        const m = pick(detail, 0, 1, 3, 4);
        if (i < bays) for (let k = 1; k <= m; k++) {
          const c = u + (k * w) / (m + 1), hw = detail === 1 ? 1.1 : 0.36;
          fbox(out, 'stone', F, c - hw, c + hw, y1 + 1.9, 69.4, -0.6, 0.62, PALE, { bottom: false });
        }
      }
      if (detail > 1) fbox(out, 'stone', F, u0, u1, 68.3, 69.1, -0.7, 0.2, SHADE, { bottom: true });
    }
  }
  // Penthouse, arms tower, flag.
  abox(out, 'stone', [-35.5, 68, -3.2], [35.3, 70.4, 3.2], SHADE, { bottom: false });
  abox(out, 'stone', [-5, 68, -4], [4, 81.6, 4.6], WHITE, { bottom: false });
  if (detail > 0) for (const x of [-27, 27]) lathe(out, 'paint', [x, 3], [[70, 1.3, 1.3], [72.8, 1.3, 1.3]], detail === 3 ? 12 : 6, BRONZE_L);
  if (detail > 1) {
    abox(out, 'stone', [-5.3, 81.5, -4.3], [4.3, 82, 4.9], PALE);
    abox(out, 'stone', [-5.5, 70.3, -4.5], [4.5, 70.9, 5.1], PALE);
    for (const F of [facade([4, 0.3], [0, -1]), facade([-5, 0.3], [0, 1])]) for (const u of [-2.4, 0, 2.4]) pane(out, 'glass', F, u - 0.45, u + 0.45, 72.5, 79.5, 0.07, DARK);
  }
  const S = facade([-0.5, 4.6], [1, 0]);
  if (detail === 1) archPane(out, 'paint', S, 0, 74, 2, 75.8, 2, 4, 0.13, GOLD);
  if (detail > 1) {
    // The double-headed eagle, cut as a flat gilt figure.
    const e = (pts, d = 0.16) => { for (let i = 1; i + 1 < pts.length; i++) for (const s of [1, -1]) { const q = [pts[0], pts[i], pts[i + 1]].map(([u, y]) => S.P(u * s, y, d)); tri(out, 'paint', q[0], ...(s > 0 ? [q[1], q[2]] : [q[2], q[1]]), GOLD); } };
    e([[0, 73.6], [0.9, 74.6], [1, 76.4], [0.6, 77.3], [0, 77.3]]);
    e([[0.7, 74.6], [2.5, 75], [2.9, 76.6], [2.4, 77.9], [1.5, 77.4], [0.8, 76.2]], 0.13);
    e([[0.15, 77.2], [0.6, 77.2], [1.2, 78], [0.7, 78.5], [0.3, 78]], 0.18);
    e([[0, 78.6], [0.55, 78.7], [0.6, 79.2], [0, 79.5]], 0.14);
    e([[0, 72.9], [0.5, 73], [1.3, 73.8], [0.4, 74.2], [0, 74.2]], 0.12);
  }
  if (detail > 0) {
    lathe(out, 'paint', [-0.5, 0], [[81.5, 0.22, 0.22], [98.5, 0.1, 0.1]], detail === 3 ? 8 : 4, SHADE);
    for (const [y, c] of [[97.4, 'f4f2ee'], [96.6, '2f55a8'], [95.8, 'c23a32']]) {
      quad4(out, 'paint', [-0.4, y, 0], [3.2, y - 0.25, 0.35], [3.2, y + 0.55, 0.35], [-0.4, y + 0.8, 0], rgb(c));
      quad4(out, 'paint', [3.2, y - 0.25, 0.3], [-0.4, y, -0.05], [-0.4, y + 0.8, -0.05], [3.2, y + 0.55, 0.3], rgb(c));
    }
  }
}

/** Office front of the base: granite plinth, six storeys of paired windows, a tall blank frieze. */
function office(out, F, u0, u1, detail, { slits = true, rows = 6, y0 = -3.6 } = {}) {
  const n = Math.max(1, Math.round((u1 - u0) / 6.6)), pitch = 3.6;
  if (detail === 0) {
    for (let j = 0; j < 3; j++) pane(out, 'glass', F, u0 + 2, u1 - 2, y0 + 1.6 + j * 2 * pitch, y0 + 4.6 + j * 2 * pitch, 0.15, PANE);
    return;
  }
  grid(out, F, u0 + 0.8, u1 - 0.8, y0, rows, pitch, n, detail, { d: 0.02, proud: 0.5, pier: 1.5, mullion: 0.8, sill: 1.3 });
  fbox(out, 'stone', F, u0, u1, BASE, y0, -0.2, 0.6, GRANITE);
  parapet(out, F, u0, u1, detail, WING);
  if (detail === 3 && slits) for (let i = 0; i < n; i++) {
    const u = u0 + 0.8 + ((i + 0.5) * (u1 - u0 - 1.6)) / n;
    for (const s of [-0.7, 0.7]) pane(out, 'glass', F, u + s - 0.18, u + s + 0.18, 19.4, 21.6, 0.07, DARK);
  }
}

/** A row of tall bronze windows between stone piers: the river portico and the entrance at the back. */
function portico(out, F, u0, u1, n, detail, { y0 = 0, y1 = 17.4, low = true, pier = 1.9 } = {}) {
  const w = (u1 - u0) / n;
  pane(out, 'glass', F, u0, u1, y0, y1, detail ? 0.03 : 0.15, BRONZE);
  if (detail > 1 && low) fbox(out, 'paint', F, u0, u1, y0 + 3.7, y0 + 4.7, 0, 0.35, DARK, { bottom: true });
  if (detail > 1) for (let i = 0; i < n; i++) {
    const u = u0 + (i + 0.5) * w, hw = w / 2 - pier / 2;
    pane(out, 'glass', F, u - hw, u + hw, y0 + 5, lerp(y0 + 5, y1, i % 3 ? 0.46 : 0.6), 0.08, BRONZE_L);
    if (detail === 3) {
      for (const x of [-hw * 0.4, hw * 0.4]) strip(out, 'paint', F, u + x - 0.09, u + x + 0.09, y0, y1, 0.03, 0.2, DARK);
      for (const t of [0.46, 0.72]) strip(out, 'paint', F, u - hw, u + hw, lerp(y0 + 4.7, y1, t) - 0.08, lerp(y0 + 4.7, y1, t) + 0.08, 0.03, 0.18, DARK);
    }
  }
  for (let i = 0; i <= n; i++) {
    const u = u0 + i * w;
    if (detail) fbox(out, 'stone', F, u - pier / 2, u + pier / 2, y0 - 0.5, y1, -0.2, 1.9, WHITE, { bottom: false });
  }
}

function base(out, detail) {
  // Solid of the base round its two courts, white above, granite below the terrace.
  const ring = [[X0, Z0], [-31.4, Z0], [28.9, Z0], [X1, Z0], [X1, WZ], [RX, WZ], [RX, FZ - 1.8], [LX, FZ - 1.8], [LX, WZ], [X0, WZ]];
  const courts = [[[-71.8, -66], [-26.8, -65.4], [-27, -23.6], [-72.5, -24.2]], [[21.3, -64.3], [67.8, -63.4], [66.8, -21.6], [21.2, -22.4]]];
  extrude(out, 'stone', ring, BASE, TOP, WHITE, { holes: courts, topColor: ROOF });
  const F = facade([0, FZ - 1.8], [1, 0]), N = facade([0, Z0], [-1, 0]), E = facade([X1, 0], [0, -1]), W = facade([X0, 0], [0, 1]);
  // Courts: paving and plain rows of windows.
  for (const c of courts) {
    const x0 = Math.max(c[0][0], c[3][0]), x1 = Math.min(c[1][0], c[2][0]), z0 = Math.max(c[0][1], c[1][1]), z1 = Math.min(c[2][1], c[3][1]);
    quad4(out, 'stone', [c[3][0], -1.6, c[3][1]], [c[2][0], -1.6, c[2][1]], [c[1][0], -1.6, c[1][1]], [c[0][0], -1.6, c[0][1]], PAVE);
    if (detail === 0) continue;
    const zm = (z0 + z1) / 2, xm = (x0 + x1) / 2;
    const inner = [[facade([xm, z0], [1, 0]), x1 - x0], [facade([xm, z1], [-1, 0]), x1 - x0], [facade([x0, zm], [0, -1]), z1 - z0], [facade([x1, zm], [0, 1]), z1 - z0]];
    for (const [G, l] of inner) for (let j = 0; j < 5; j++) {
      const n = pick(detail, 0, 1, 1, 7), w = (l - 4) / n;
      for (let i = 0; i < n; i++) pane(out, 'glass', G, -l / 2 + 2 + i * w + (n > 1 ? 0.8 : 0), -l / 2 + 2 + (i + 1) * w - (n > 1 ? 0.8 : 0), 0.4 + j * 3.6, 2.6 + j * 3.6, 0.75, PANE);
    }
  }
  // The office ranges and wings stand two metres above the middle.
  extrude(out, 'stone', [[X0, Z0], [X1, Z0], [X1, WZ], [RX, WZ], [RX, 12], [68.6, 12], [68.6, -67], [-73.2, -67], [-73.2, 12], [LX, 12], [LX, WZ], [X0, WZ]], TOP - 0.2, WING, WHITE, { topColor: ROOF });
  // River front.
  portico(out, F, LX + 1, RX - 1, pick(detail, 1, 18, 18, 18), detail);
  if (detail) {
    fbox(out, 'stone', F, LX, RX, 17.3, TOP - 0.3, -0.2, 1.8, WHITE, { bottom: true });
    parapet(out, facade([0, FZ], [1, 0]), LX, RX, detail);
  } else fbox(out, 'stone', F, LX, RX, 17.3, TOP, -0.2, 1.8, WHITE, { bottom: true });
  if (detail === 3) {
    lettering(out, F, (LX + RX) / 2, 18.6, 1.7, 84, 1.88);
    for (let i = 0; i < 3; i++) fbox(out, 'stone', F, LX, RX, BASE, 0.15 - i * 0.0 - i * 0.05 + (2 - i) * 0.14, 1.6 + i * 0.7, 2.6 + i * 0.7, GRANITE);
  } else if (detail === 2) {
    fbox(out, 'stone', F, LX, RX, BASE, 0.3, 1.6, 3.4, GRANITE);
    pane(out, 'paint', F, (LX + RX) / 2 - 41, (LX + RX) / 2 + 41, 19, 19.9, 1.9, rgb('a3988a'));
  } else if (detail) fbox(out, 'stone', F, LX, RX, BASE, 0.3, 1.6, 3.4, GRANITE);
  // Forward wings: a tall window under a carved panel, two slits; piers on the flank to the forecourt.
  for (const [a, b] of [[X0, LX], [RX, X1]]) {
    const G = facade([(a + b) / 2, WZ], [1, 0]), hw = (b - a) / 2;
    pane(out, 'glass', G, -2.1, 2.1, 1, 16.4, detail > 1 ? 0.06 : 0.14, BRONZE);
    if (detail === 0) continue;
    fbox(out, 'stone', G, -hw, hw, BASE, 0.4, -0.2, 0.5, GRANITE);
    parapet(out, G, -hw, hw, detail, WING);
    for (const s of [-1, 1]) {
      pane(out, 'glass', G, s * 7 - 0.55, s * 7 + 0.55, 7.5, 16.6, detail > 1 ? 0.06 : 0.14, BRONZE);
      if (detail > 1) fbox(out, 'stone', G, s * 3 - 0.9, s * 3 + 0.9, 0.4, 16.6, -0.1, 0.75, PALE);
    }
    fbox(out, 'stone', G, -4.4, 4.4, 17, 17.4, -0.1, 0.9, PALE, { bottom: true });
    fbox(out, 'stone', G, -3.9, 3.9, 17.4, 20.3, -0.1, 0.4, SHADE, { bottom: true });
    if (detail === 3) for (let i = 0; i < 6; i++) fbox(out, 'stone', G, -3.3 + i * 1.15, -2.5 + i * 1.15, 17.7 + (i % 2) * 0.3, 20 - (i % 3) * 0.3, 0.3, 0.62, PALE, { bottom: true });
    if (detail === 3) for (const x of [-0.7, 0.7]) strip(out, 'paint', G, x - 0.08, x + 0.08, 1, 16.4, 0.06, 0.2, DARK);
    const K = a === X0 ? facade([LX, (FZ + WZ) / 2], [0, -1]) : facade([RX, (FZ + WZ) / 2], [0, 1]);
    const L = (WZ - FZ) / 2, near = a === X0 ? [-L + 6, L - 0.2] : [-L + 0.2, L - 6];
    portico(out, K, near[0], near[1], 5, detail, { pier: 1.5 });
    if (detail) {
      fbox(out, 'stone', K, -L, L, 17.3, WING - 0.3, -0.2, 1.8, WHITE, { bottom: true });
      parapet(out, a === X0 ? facade([LX + 1.6, (FZ + WZ) / 2], [0, -1]) : facade([RX - 1.6, (FZ + WZ) / 2], [0, 1]), -L, L, detail, WING);
      const edge = a === X0 ? [-L, -L + 5.2] : [L - 5.2, L];
      fbox(out, 'stone', K, edge[0], edge[1], BASE, 17.4, -0.2, 1.8, WHITE, { bottom: false });
    }
  }
  // Flanks and back.
  office(out, E, -WZ, -Z0, detail);
  office(out, W, Z0, WZ, detail);
  office(out, N, -X1, -29.2, detail);
  office(out, N, 31.6, -X0, detail);
  // The projecting entrance at the back.
  abox(out, 'stone', [-31.4, BASE, Z0 - 2.4], [28.9, WING + 1, Z0 + 4], WHITE, { bottom: false });
  const B = facade([-1.2, Z0 - 2.4], [-1, 0]);
  portico(out, B, -16.5, 16.5, pick(detail, 1, 9, 9, 9), detail, { y0: -5.5, y1: 16.6, low: detail > 1, pier: 1.3 });
  if (detail) {
    fbox(out, 'stone', B, -17.4, 17.4, 16.5, 17.6, -0.1, 1.95, PALE, { bottom: true });
    fbox(out, 'stone', B, -30.2, 30.2, BASE, -5.6, -0.2, 2.6, GRANITE);
    fbox(out, 'stone', B, -30.15, 30.15, WING + 0.6, WING + 1.4, -0.5, 0.3, PALE, { bottom: true });
  }
  if (detail === 3) lettering(out, B, 0, 19.6, 1.4, 44, 0.1);
  // Rooflights and plant on the wide roof.
  if (detail) for (const q of [[-18, -78, 12, -34, 25.2], [-60, -84, -40, -74, 26], [36, -84, 56, -74, 26], [-82, -50, -78, -10, 25.8], [74, -50, 78, -10, 25.8]]) abox(out, 'stone', [q[0], TOP - 0.1, q[1]], [q[2], q[4], q[3]], SHADE, { bottom: false });
}

function build(out, detail) {
  base(out, detail);
  tower(out, detail);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['stone', 'glass', 'paint'] });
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
