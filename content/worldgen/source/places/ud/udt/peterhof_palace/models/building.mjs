/**
 * The Grand Palace of Peterhof with its Grand Cascade: Le Blond and Michetti's house of the 1710s-1720s
 * enlarged by Bartolomeo Rastrelli in 1745-1755, burnt in 1941 and rebuilt after 1952. A yellow and white
 * front 270 m long with pale metal mansards stands on the edge of the bluff: three storeys in the middle,
 * low galleries, and two domed pavilions, the gilded court church at the east end and the wing under the
 * coat of arms at the west. Before the middle the cascade falls through two grottoes to the sea pool.
 *
 * Frame (footprint.json): +X runs east along the palace, +Z south into the Upper Garden and -Z north down
 * to the pool. Y = 0 is the terrace before the palace, 23 m in the elevation data. Plan lines are the mapped
 * ones, nearly mirrored about x = 0.42; heights are read from the photographs in
 * reference-observations.json. Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, extrude, facade, fbox, lathe, quad4, rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  stucco: { slot: 'wall', graph: 'plaster_lime', roughness: 0.92 },
  metal: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.62, metallic: 0.1 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.3 },
  gilt: { slot: 'trim', graph: 'metal_painted', roughness: 0.3, metallic: 0.55 },
  stone: { slot: 'foundation', graph: 'stone_granite', roughness: 0.92 },
};

const YELLOW = rgb('efb768'),
  WHITE = rgb('f7f4ed'),
  SHADE = rgb('dcd8ce'),
  ROOF = rgb('bccbc9'),
  ROOF_L = rgb('d3dedc'),
  ROOF_D = rgb('9fb1b0'),
  PANE = rgb('5d6c78'),
  DARK = rgb('2d2b2a'),
  GOLD = rgb('e2ab3c'),
  GOLD_D = rgb('b98a34'),
  PLINTH = rgb('a69e96'),
  STEP = rgb('b3a59b'),
  TUFA = rgb('8c7863'),
  TUFA_D = rgb('6b6351'),
  FLOOR = rgb('c9c6bd'),
  CREAM = rgb('ece3c6'),
  GREEN = rgb('3f5a48'),
  GRANITE = rgb('8f5f50'),
  APRON = rgb('b08a7f');

const CX = 0.42, TOP = 12;
const NZ = -11.1, PZ = -14.8, SZ = 5.3;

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
const nf = (z) => facade([0, z], [-1, 0]); // looks north: u = -x
const sf = (z) => facade([0, z], [1, 0]); // looks south: u = x
const ef = (x) => facade([x, 0], [0, -1]); // looks east: u = -z
const wf = (x) => facade([x, 0], [0, 1]); // looks west: u = z

/** Twice the signed area of a ring, and the ring moved out by d with mitred corners. */
const area = (ring) => ring.reduce((t, p, i) => { const q = ring[(i + 1) % ring.length]; return t + p[0] * q[1] - q[0] * p[1]; }, 0);
function offset(ring, d) {
  const n = ring.length;
  const s = area(ring) > 0 ? 1 : -1;
  const nrm = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(s * (b[1] - a[1])) / l, (-s * (b[0] - a[0])) / l]; };
  return ring.map((p, i) => {
    const a = nrm(ring[(i + n - 1) % n], p), b = nrm(p, ring[(i + 1) % n]);
    const k = d / (1 + a[0] * b[0] + a[1] * b[1]);
    return [p[0] + (a[0] + b[0]) * k, p[1] + (a[1] + b[1]) * k];
  });
}

/** A moulding round a whole plan: its face, its top and its underside. */
function rim(out, slot, plan, d, y0, y1, color, under = true, over = true) {
  const ring = area(plan) > 0 ? [...plan].reverse() : plan;
  const o = offset(ring, d);
  for (let i = 0; i < ring.length; i++) {
    const j = (i + 1) % ring.length;
    const [a, b, A, B] = [ring[i], ring[j], o[i], o[j]];
    quad4(out, slot, [A[0], y0, A[1]], [B[0], y0, B[1]], [B[0], y1, B[1]], [A[0], y1, A[1]], color);
    if (over) quad4(out, slot, [A[0], y1, A[1]], [B[0], y1, B[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], color);
    if (under) quad4(out, slot, [a[0], y0, a[1]], [b[0], y0, b[1]], [B[0], y0, B[1]], [A[0], y0, A[1]], color);
  }
}

/** One window: a white frame with ears, glass, glazing bars and, at the top storeys, an ornament over it. */
function win(out, F, u, y0, y1, w, kind, detail, d = 0) {
  const h = w / 2, rise = kind === 'arch' ? h : kind === 'seg' ? h * 0.45 : 0;
  if (detail === 1) return pane(out, 'glass', F, u - h - 0.1, u + h + 0.1, y0, y1, d + 0.13, PANE);
  const f = 0.3;
  if (detail === 2) {
    pane(out, 'stucco', F, u - h - f, u + h + f, y0 - 0.25, y1 + 0.35, d + 0.1, WHITE);
    if (rise) archPane(out, 'glass', F, u, y0, h, y1 - rise, rise, 3, d + 0.2, PANE);
    else pane(out, 'glass', F, u - h, u + h, y0, y1, d + 0.2, PANE);
    return;
  }
  strip(out, 'stucco', F, u - h - f, u + h + f, y0 - 0.22, y1 + 0.22, d, d + 0.12, WHITE);
  pane(out, 'stucco', F, u - h - f - 0.17, u + h + f + 0.17, y1 - 0.62, y1 - 0.05, d + 0.07, WHITE);
  if (rise) archPane(out, 'glass', F, u, y0, h, y1 - rise, rise, 6, d + 0.18, PANE);
  else pane(out, 'glass', F, u - h, u + h, y0, y1, d + 0.18, PANE);
  pane(out, 'stucco', F, u - 0.05, u + 0.05, y0, y1, d + 0.24, WHITE);
  const m = y1 - y0 > 2.3 ? [0.34, 0.68] : [0.5];
  for (const t of m) pane(out, 'stucco', F, u - h, u + h, lerp(y0, y1, t) - 0.05, lerp(y0, y1, t) + 0.05, d + 0.24, WHITE);
  // Sill and the shell or cartouche over the head.
  strip(out, 'stucco', F, u - h - 0.42, u + h + 0.42, y0 - 0.36, y0 - 0.2, 0, d + 0.24, WHITE, true);
  if (kind === 'arch') {
    const p = (a, b, e) => F.P(u + a, y1 + b, d + e);
    const L = [[-h - 0.42, 0.12], [-0.42, 0.62], [0, 0.98], [0.42, 0.62], [h + 0.42, 0.12]];
    for (let i = 0; i < 4; i++) tri(out, 'stucco', p(L[i][0], L[i][1], 0.14), p(0, -0.1, 0.34), p(L[i + 1][0], L[i + 1][1], 0.14), i % 2 ? WHITE : SHADE);
  }
}

/** A pilaster with its base, capital and the block of entablature over it. */
function pil(out, F, u, w, y0, y1, detail) {
  if (detail < 3) return pane(out, 'stucco', F, u - w / 2, u + w / 2, y0, y1, 0.16, WHITE);
  strip(out, 'stucco', F, u - w / 2, u + w / 2, y0 + 0.35, y1 - 0.62, 0, 0.18, WHITE);
  strip(out, 'stucco', F, u - w / 2 - 0.08, u + w / 2 + 0.08, y0, y0 + 0.35, 0, 0.26, WHITE, true);
  quad4(out, 'stucco', F.P(u - w / 2, y1 - 0.62, 0.18), F.P(u + w / 2, y1 - 0.62, 0.18), F.P(u + w / 2 + 0.1, y1 - 0.12, 0.34), F.P(u - w / 2 - 0.1, y1 - 0.12, 0.34), SHADE);
  strip(out, 'stucco', F, u - w / 2 - 0.12, u + w / 2 + 0.12, y1 - 0.12, y1, 0, 0.36, WHITE, true);
}

const THREE = [[1.5, 3.6, 1.25, 'rect'], [5.15, 7.75, 1.25, 'arch'], [8.95, 10.45, 1.12, 'seg']];
const TWO = [[1.4, 3.3, 1.15, 'rect'], [4.95, 7.35, 1.2, 'rect']];

/**
 * A stretch of front from u0 to u1. `wins` are window centres and `pils` pilaster centres, both from u0.
 * `white` stretches stand on a rusticated ground storey; plain ones are yellow to the plinth with quoins.
 */
function run(out, F, u0, u1, wins, detail, { pils = [], floors = THREE, white = false, quoins = [], top = 11, door, w } = {}) {
  if (!detail) return;
  if (white) {
    pane(out, 'stucco', F, u0, u1, 0.6, 4.05, detail === 3 ? 0.03 : 0.08, detail === 3 ? SHADE : WHITE);
    if (detail === 3) for (const y of [0.62, 1.78, 2.94]) pane(out, 'stucco', F, u0, u1, y, y + 1.06, 0.08, WHITE);
  }
  for (const c of wins)
    floors.forEach(([y0, y1, ww, kind], i) => {
      const isDoor = i === 0 && door?.includes(c);
      win(out, F, u0 + c, isDoor ? 0.75 : y0, y1, w ?? ww, kind, detail);
    });
  for (const c of detail > 1 ? pils : pils.filter((_, i) => i % 2 === 0)) pil(out, F, u0 + c, 0.52, 4.45, top, detail);
  if (detail > 1)
    for (const [a, b] of quoins) {
      if (detail === 2) { pane(out, 'stucco', F, u0 + a, u0 + b, 0.6, top, 0.08, WHITE); continue; }
      const rows = Math.round((top - 0.6) / 1.15);
      for (let k = 0; k < rows; k++) {
        const y = 0.6 + (k * (top - 0.6)) / rows;
        strip(out, 'stucco', F, u0 + a, u0 + b, y, y + (top - 0.6) / rows - 0.12, 0, 0.12, WHITE, true);
      }
    }
}

const evenly = (n, len, edge = 0) => Array.from({ length: n }, (_, i) => edge + ((i + 0.5) * (len - 2 * edge)) / n);

/** A gable breaking the eaves: `round` a low arch, else a triangle. */
function gable(out, F, u, y, hw, rise, detail, round, back = 3) {
  const n = round ? pick(detail, 2, 3, 6, 12) : 2;
  const pts = round ? archPts(hw, rise, n) : [[-hw, 0], [0, rise], [hw, 0]];
  const outer = round ? archPts(hw + 0.45, rise + 0.42, n) : [[-hw - 0.75, 0], [0, rise + 0.48], [hw + 0.75, 0]];
  const p = ([a, b], d) => F.P(u + a, y + b, d);
  for (let i = 0; i < n; i++) {
    if (!detail) { tri(out, 'stucco', p([0, 0], 0.7), p(pts[i + 1], 0.7), p(pts[i], 0.7), WHITE); }
    else tri(out, 'stucco', p([0, 0], 0.68), p(pts[i + 1], 0.68), p(pts[i], 0.68), round ? YELLOW : WHITE);
    quad4(out, 'metal', p(outer[i], 0.98), p(outer[i + 1], 0.98), p(outer[i + 1], -back), p(outer[i], -back), ROOF);
  }
  if (detail) archivolt(out, 'stucco', F, u, y, pts, outer, 0.98, undefined, WHITE);
  if (detail === 3) {
    for (let i = 0; i < n; i++) quad4(out, 'stucco', p(pts[i], 0.68), p(pts[i + 1], 0.68), p(pts[i + 1], 0.98), p(pts[i], 0.98), SHADE);
    if (!round) {
      // Relief in the pediment: a gilt cartouche between white scrolls.
      relief(out, F, u, y + rise * 0.42, 0.62, 0.42, 'gilt', GOLD, 0.68);
      for (const s of [-1, 1]) relief(out, F, u + s * hw * 0.42, y + rise * 0.27, 1.05, 0.28, 'stucco', SHADE, 0.68);
    }
  }
}

/** A low faceted boss on a wall. */
function relief(out, F, u, y, rx, ry, slot, color, d = 0.2) {
  const n = 8;
  for (let i = 0; i < n; i++) {
    const [a, b] = [(i / n) * TAU, ((i + 1) / n) * TAU];
    tri(out, slot, F.P(u, y, d + 0.25), F.P(u + rx * Math.cos(a), y + ry * Math.sin(a), d + 0.02), F.P(u + rx * Math.cos(b), y + ry * Math.sin(b), d + 0.02), color);
  }
}

/** A mansard: a steep lower slope to a lip, then the hipped upper roof. lo and ridge are [x0, z0, x1, z1]. */
function mansard(out, lo, y0, inset, y1, ridge, y2, detail) {
  const mid = [lo[0] + inset, lo[1] + inset, lo[2] - inset, lo[3] - inset];
  hip(out, 'metal', lo, mid, y0, y1, ROOF_L);
  if (detail < 2) return hip(out, 'metal', mid, ridge, y1, y2, ROOF);
  const e = 0.22, lip = [mid[0] - e, mid[1] - e, mid[2] + e, mid[3] + e];
  hip(out, 'metal', mid, lip, y1, y1 + 0.02, ROOF_D);
  hip(out, 'metal', lip, lip, y1 + 0.02, y1 + 0.2, ROOF_L);
  hip(out, 'metal', lip, ridge, y1 + 0.2, y2, ROOF);
}

function chimney(out, x, z, y0, y1, detail) {
  if (detail < 2) return abox(out, 'stucco', [x - 0.6, y0, z - 0.45], [x + 0.6, y1, z + 0.45], WHITE);
  abox(out, 'stucco', [x - 0.55, y0, z - 0.42], [x + 0.55, y1 - 0.3, z + 0.42], WHITE);
  abox(out, 'stucco', [x - 0.8, y1 - 0.3, z - 0.65], [x + 0.8, y1, z + 0.65], WHITE, { bottom: true });
  if (detail === 3) {
    pane(out, 'stucco', nf(z - 0.42), -x - 0.33, -x + 0.33, y1 - 1.5, y1 - 0.55, 0.06, YELLOW);
    pane(out, 'stucco', sf(z + 0.42), x - 0.33, x + 0.33, y1 - 1.5, y1 - 0.55, 0.06, YELLOW);
  }
}

/** A stone balustrade along x or z from a to b: rails, posts and the shaded balusters as a panel between them. */
function balustrade(out, axis, c, a, b, y, detail, { foot = 0.2, color = WHITE, pitch = 4, slot = 'stucco' } = {}) {
  const box = (p, q, r0, r1, h0, h1, col, o) => (axis === 'x' ? abox(out, slot, [p, h0, c + r0], [q, h1, c + r1], col, o) : abox(out, slot, [c + r0, h0, p], [c + r1, h1, q], col, o));
  if (detail < 2) return box(a, b, -0.12, 0.12, y - foot, y + 1, color);
  box(a, b, -0.2, 0.2, y - foot, y + 0.2, color);
  box(a, b, -0.05, 0.05, y + 0.2, y + 0.85, SHADE);
  box(a, b, -0.17, 0.17, y + 0.85, y + 1.02, color, { bottom: true });
  if (detail < 3) return;
  const n = Math.max(1, Math.round((b - a) / pitch));
  for (let i = 0; i <= n; i++) {
    const p = lerp(a + 0.22, b - 0.22, i / n);
    box(p - 0.24, p + 0.24, -0.24, 0.24, y - foot, y + 1.14, color);
  }
}

/** A gilded standing figure on nothing but its feet: legs, trunk, arms and a head. */
function figure(out, x, y, z, h, detail, lean = 0) {
  const n = detail === 3 ? 7 : 4;
  lathe(out, 'gilt', [x, z], [[y, h * 0.13, h * 0.13], [y + h * 0.3, h * 0.1, h * 0.1], [y + h * 0.5, h * 0.135, h * 0.11], [y + h * 0.72, h * 0.15, h * 0.1], [y + h * 0.82, h * 0.06, h * 0.06]], n, GOLD);
  lathe(out, 'gilt', [x, z], [[y + h * 0.82, h * 0.045, h * 0.045], [y + h * 0.9, h * 0.075, h * 0.075], [y + h, h * 0.03, h * 0.03]], detail === 3 ? 6 : 4, GOLD);
  if (detail < 3) return;
  const s = lean ? 1 : -1;
  tri(out, 'gilt', [x - h * 0.13, y + h * 0.74, z], [x - h * 0.34, y + h * (s > 0 ? 0.92 : 0.6), z - h * 0.08], [x - h * 0.13, y + h * 0.62, z], GOLD);
  tri(out, 'gilt', [x + h * 0.13, y + h * 0.74, z], [x + h * 0.32, y + h * (s > 0 ? 0.55 : 0.88), z - h * 0.08], [x + h * 0.13, y + h * 0.62, z], GOLD);
}

/** A tapering limb from a to b. */
function limb(out, a, b, ra, rb, n, color = GOLD) {
  const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...d), t = d.map((v) => v / l);
  const u = Math.abs(t[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0];
  const p = [t[1] * u[2] - t[2] * u[1], t[2] * u[0] - t[0] * u[2], t[0] * u[1] - t[1] * u[0]], pl = Math.hypot(...p);
  const P = p.map((v) => v / pl), Q = [t[1] * P[2] - t[2] * P[1], t[2] * P[0] - t[0] * P[2], t[0] * P[1] - t[1] * P[0]];
  const at = (c, r, k) => c.map((v, i) => v + r * (Math.cos((k / n) * TAU) * P[i] + Math.sin((k / n) * TAU) * Q[i]));
  for (let k = 0; k < n; k++) {
    quad4(out, 'gilt', at(a, ra, k), at(a, ra, k + 1), at(b, rb, k + 1), at(b, rb, k), color);
    tri(out, 'gilt', b, at(b, rb, k), at(b, rb, k + 1), color);
    tri(out, 'gilt', a, at(a, ra, k + 1), at(a, ra, k), color);
  }
}

const BODY = [
  [-68.5, NZ], [-25.7, NZ], [-25.7, PZ], [-9.7, PZ], [-9.7, -11.3], [10.5, -11.3], [10.5, PZ], [26.5, PZ], [26.5, NZ], [69.4, NZ],
  [69.4, SZ], [73.7, SZ], [73.7, 17.7], [79.9, 17.7], [79.9, 28.4], [57, 28.4], [57, SZ], [23.8, SZ], [23.8, 9.2], [10.4, 9.2], [10.4, 4.8],
  [-9.9, 4.8], [-9.9, 9.2], [-18.2, 9.2], [-18.2, 5.2], [-56.4, 5.2], [-56.4, 28.6], [-78.8, 28.6], [-78.8, 18.3], [-72.7, 18.3], [-72.7, 5.2], [-68.5, 5.2],
];
const rect = (x0, z0, x1, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];

/** The three-storey house between the galleries. */
function house(out, detail) {
  extrude(out, 'stucco', BODY, -2.2, TOP, YELLOW, { top: false });
  if (detail) {
    rim(out, 'stone', BODY, 0.18, -2.2, 0.6, PLINTH, false);
    rim(out, 'stucco', BODY, 0.62, 11.5, TOP + 0.12, WHITE, detail > 1, detail > 1);
    if (detail > 1) rim(out, 'stucco', BODY, 0.2, 11, 11.5, WHITE);
    if (detail > 1) rim(out, 'stucco', BODY, 0.24, 4.05, 4.45, WHITE);
  }
  const eave = TOP + 0.12;
  // One roof runs the whole length; mansards stand over the parts Rastrelli stressed.
  hip(out, 'metal', [-69.1, -11.7, 70, 5.9], [-62, -2.9, 63, -2.9], eave, 16.1, ROOF);
  for (const s of [-1, 1]) {
    const X = (a, b) => (s > 0 ? [CX + a, CX + b] : [CX - b, CX - a]);
    const [a0, a1] = X(32, 58.2);
    mansard(out, [a0, -11.8, a1, 6], eave, 1.4, 14.9, [a0 + 5.5, -2.9, a1 - 5.5, -2.9], 17.7, detail);
    const [b0, b1] = X(9.6, 26.7);
    const south = s > 0 ? [9.8, 24.4] : [-18.8, -9.3];
    mansard(out, [b0, -15.4, b1, -2], eave, 1.4, 15, [b0 + 5.2, -8.4, b1 - 5.2, -7.4], 17.9, detail);
    mansard(out, [south[0], -3, south[1], 9.8], eave, 1.3, 15.2, [south[0] + 4, 1.5, south[1] - 4, 5], 17.4, detail);
    // The kitchen wings toward the Upper Garden.
    const wing = s > 0 ? [56.4, 2, 74.3, 29] : [-73.3, 2, -55.8, 29.2];
    const mid = (wing[0] + wing[2]) / 2;
    hip(out, 'metal', wing, [mid, 8, mid, 21], eave, 16.4, ROOF_L);
    const spur = s > 0 ? [66, 17.1, 80.5, 29] : [-79.4, 17.7, -65, 29.2];
    hip(out, 'metal', spur, [spur[0] + 5, 23, spur[2] - 5, 23], eave, 15.2, ROOF);
    const F = nf(NZ), u = (q) => -(CX + s * q);
    const span = (f, a, b, wins, o = {}) => run(out, f, Math.min(u(a), u(b)), Math.max(u(a), u(b)), wins, detail, o);
    span(F, 58, 69, evenly(3, 11, 0.6), { quoins: s > 0 ? [[0, 1]] : [[10, 11]] });
    span(F, 32.2, 58, evenly(7, 25.8, 0.9), { white: true, door: s > 0 ? undefined : [12.9], pils: [0.35, 1.05, 4.05, 4.7, 7.45, 8.1, 10.85, 11.5, 14.3, 14.95, 17.7, 18.35, 21.1, 21.75, 24.75, 25.45] });
    span(F, 26.2, 32.2, evenly(2, 6), {});
    span(nf(PZ), 10.1, 26.1, [2.4, 5.75, 8, 10.25, 13.6], { white: true, pils: [0.35, 1, 3.75, 4.4, 6.88, 9.12, 11.6, 12.25, 15, 15.65], w: 1.15 });
    span(nf(-11.3), 5.3, 10.1, evenly(2, 4.8), { w: 1.15 });
    if (detail) {
      gable(out, nf(PZ), u(18.1), eave, 3.1, 2.3, detail, true);
      gable(out, F, u(45.1), eave, 2.9, 1.7, detail, true);
    }
    // Garden side.
    const G = sf(SZ - (s < 0 ? 0.1 : 0)), [g0, g1] = s > 0 ? [23.8, 57] : [-56.4, -18.2];
    const L = g1 - g0, m = L / 2;
    run(out, G, g0, g1, [...evenly(3, m - 11).map((v) => v + 0.2), ...evenly(3, m - 11).map((v) => v + m + 10.8)], detail, {});
    run(out, G, g0 + m - 10.8, g0 + m + 10.8, evenly(7, 21.6, 0.8), detail, { white: true, pils: [0.45, 3.65, 6.5, 9.35, 12.25, 15.1, 17.95, 21.15] });
    if (detail) gable(out, G, g0 + m, eave, 2.7, 1.5, detail, true);
    const [p0, p1] = s > 0 ? [10.4, 23.8] : [-18.2, -9.9];
    run(out, sf(9.2), p0, p1, evenly(s > 0 ? 3 : 2, p1 - p0, 1), detail, { quoins: [[0, 0.95], [p1 - p0 - 0.95, p1 - p0]] });
    run(out, s > 0 ? wf(10.4) : ef(-9.9), s > 0 ? 4.8 : -9.2, s > 0 ? 9.2 : -4.8, [2.2], detail, {});
    // Wings: south ends, courts and outer sides.
    if (s > 0) {
      run(out, sf(28.4), 57, 79.9, evenly(7, 22.9, 0.8), detail, { quoins: [[0, 0.9], [22, 22.9]] });
      if (detail > 1) run(out, wf(57), SZ, 28.4, evenly(7, 23.1, 0.6), detail, {});
      run(out, ef(79.9), -28.4, -17.7, evenly(3, 10.7, 0.6), detail, {});
      if (detail > 1) run(out, ef(73.7), -17.7, -SZ, evenly(4, 12.4), detail, {});
    } else {
      run(out, sf(28.6), -78.8, -56.4, evenly(7, 22.4, 0.8), detail, { quoins: [[0, 0.9], [21.5, 22.4]] });
      if (detail > 1) run(out, ef(-56.4), -28.6, -5.2, evenly(7, 23.4, 0.6), detail, {});
      run(out, wf(-78.8), 18.3, 28.6, evenly(3, 10.3, 0.6), detail, {});
      if (detail > 1) run(out, wf(-72.7), 5.2, 18.3, evenly(4, 13.1), detail, {});
    }
    if (detail) for (const [q, z, y] of [[54.5, 0.4, 18.3], [40.5, -0.6, 18.9], [30.5, 2.2, 17], [24, 0.6, 18], [15.2, 6, 18.4], [11.6, -4.2, 18.2], [64, 9, 18], [66.4, 14.5, 18.2], [65, 26, 16.5]].slice(0, detail > 1 ? 9 : 3)) chimney(out, CX + s * q, z, 13.4, y, detail);
  }
  centre(out, detail, eave);
}

/** The middle of the house: portico of pilasters, pediment, bellied roof and the gilded vase and crown. */
function centre(out, detail, eave) {
  const F = nf(-11.3), G = sf(4.8);
  run(out, F, -CX - 5.3, -CX + 5.3, [2.25, 5.3, 8.35], detail, { white: true, door: [5.3], pils: [0.35, 1, 3.45, 4.1, 6.5, 7.15, 9.6, 10.25] });
  run(out, G, -9.9, 10.4, evenly(9, 20.3, 0.4), detail, { white: true, door: [10.15], pils: [0.35, 2.55, 4.75, 6.95, 9.1, 11.2, 13.35, 15.55, 17.75, 19.95] });
  gable(out, F, -CX, eave, 5.1, 2.3, detail, false, 4);
  if (detail) gable(out, G, CX - 0.2, eave, 5.4, 2.1, detail, false, 3);
  mansard(out, [-10.6, -5, 11.4, 5.5], eave, 1.4, 14.9, [-5, -0.5, 6, -0.5], 17, detail);
  const z = -5.4;
  const box = (h, d) => [CX - h, z - d, CX + h, z + d];
  hip(out, 'metal', box(5.7, 6.4), box(5, 5.4), eave, 15.4, ROOF_L);
  if (detail > 1) hip(out, 'metal', box(5.25, 5.65), box(5.25, 5.65), 15.4, 15.62, ROOF_L);
  const bell = detail > 1 ? [[5.2, 5.6, 15.62], [4.75, 5.1, 16.7], [3.9, 4.2, 17.7], [2.7, 3, 18.5], [1.4, 1.5, 19.1], [0.9, 0.9, 19.7]] : [[5, 5.4, 15.4], [3.9, 4.2, 17.7], [0.9, 0.9, 19.7]];
  for (let i = 0; i + 1 < bell.length; i++) hip(out, 'metal', box(bell[i][0], bell[i][1]), box(bell[i + 1][0], bell[i + 1][1]), bell[i][2], bell[i + 1][2], i % 2 ? ROOF : ROOF_L);
  const vase = [[19.6, 0.75, 0.75], [20, 1, 1], [20.4, 0.55, 0.55], [21.1, 1.15, 1.15], [21.7, 1.3, 1.3], [22, 0.85, 0.85], [22.9, 1.12, 1.12], [23.4, 0.55, 0.55], [23.9, 0.12, 0.12]];
  lathe(out, 'gilt', [CX, z], detail > 1 ? vase : [vase[0], vase[4], vase[8]], pick(detail, 4, 5, 8, 12), GOLD);
  if (detail < 2) return;
  // Balconies and steps on the terrace side.
  for (const [c, w, zz] of [[CX, 5.2, -11.3], [CX + 45.1, 2.3, NZ], [CX - 45.1, 2.3, NZ]]) {
    const B = nf(zz);
    fbox(out, 'stucco', B, -c - w, -c + w, 4.45, 4.7, 0, 1.5, SHADE, { bottom: true });
    strip(out, 'glass', B, -c - w, -c + w, 4.82, 5.5, 0, 1.4, rgb('85765a'));
    fbox(out, 'gilt', B, -c - w, -c + w, 5.62, 5.72, 1.35, 1.5, GOLD_D, { bottom: true });
    if (detail === 3) for (let i = 0; i < 4; i++) fbox(out, 'stucco', B, -c - w + 0.35 + (i * (2 * w - 1.1)) / 3, -c - w + 0.75 + (i * (2 * w - 1.1)) / 3, 3.7, 4.45, 0, 1.1, WHITE, { bottom: true });
    for (let i = 0; i < 3; i++) fbox(out, 'stone', B, -c - w - 1.6 + i * 0.55, -c + w + 1.6 - i * 0.55, i ? 0.24 * i : -1.2, 0.24 * (i + 1), 0.18, 3.6 - i * 0.6, STEP);
  }
  // The terrace over the ground storey toward the Upper Garden.
  fbox(out, 'stucco', G, -9.8, 10.3, 4.05, 4.45, 0, 1.3, WHITE, { bottom: true });
  balustrade(out, 'x', 5.95, -9.8, 10.3, 4.45, detail, { foot: 0, pitch: 2.5 });
}

/** The two-storey links and the one-storey galleries with their balustraded roofs. */
function galleries(out, detail) {
  for (const s of [-1, 1]) {
    const [l0, l1] = s > 0 ? [69.4, 77.7] : [-77.2, -68.5];
    const link = rect(l0, -7.8, l1, 2.7);
    extrude(out, 'stucco', link, -2.2, 8.7, YELLOW, { top: false });
    if (detail) rim(out, 'stucco', link, 0.5, 8.25, 8.8, WHITE, detail > 1, detail > 1);
    if (detail > 1) rim(out, 'stone', link, 0.18, -2.2, 0.6, PLINTH, false);
    if (detail > 1) rim(out, 'stucco', link, 0.2, 4.05, 4.45, WHITE);
    mansard(out, [l0 - 0.5, -8.3, l1 + 0.5, 3.2], 8.8, 1.1, 11.2, [l0 + 3.4, -2.6, l1 - 3.4, -2.6], 12.5, detail);
    run(out, nf(-7.8), -l1, -l0, evenly(3, l1 - l0, 0.7), detail, { floors: TWO, top: 8.3, quoins: s > 0 ? [[0, 0.7]] : [[l1 - l0 - 0.7, l1 - l0]] });
    const [g0, g1] = s > 0 ? [77.7, 110.8] : [-109.3, -77.2];
    abox(out, 'stucco', [g0, -2.2, -5.7], [g1, 5.3, 0.35], detail ? WHITE : SHADE);
    if (!detail) continue;
    for (const [F, u0] of [[nf(-5.7), -g1], [sf(0.35), g0]]) {
      const n = 10, w = (g1 - g0) / n;
      if (detail > 1) fbox(out, 'stone', F, u0, u0 + g1 - g0, -2.2, 0.45, 0, 0.18, PLINTH);
      fbox(out, 'stucco', F, u0, u0 + g1 - g0, 4.85, 5.3, 0, 0.4, WHITE, { bottom: true });
      for (let i = 0; i < n; i++) {
        const c = u0 + (i + 0.5) * w;
        if (detail > 1) pane(out, 'stucco', F, c - w / 2 + 0.45, c + w / 2 - 0.45, 0.6, 4.6, 0.05, rgb('f3dcb4'));
        win(out, F, c, 1.1, 3.9, 1.45, 'arch', detail, detail === 3 ? 0.06 : 0);
        if (detail === 3) strip(out, 'stucco', F, c - w / 2 - 0.24, c - w / 2 + 0.24, 0.45, 4.85, 0, 0.16, WHITE);
      }
      if (detail > 1) for (let i = 0; i < 3; i++) fbox(out, 'stone', F, u0 + (g1 - g0) / 2 - 3.4 + i * 0.4, u0 + (g1 - g0) / 2 + 3.4 - i * 0.4, i ? 0.2 * i : -1.2, 0.2 * (i + 1), 0.18, 2.2 - i * 0.5, STEP);
    }
    if (detail > 1) for (const z of [-5.45, 0.1]) balustrade(out, 'x', z, g0, g1, 5.3, detail, { foot: 0, pitch: 3.3 });
  }
}

/** The four-sided dome over an end pavilion: half-widths by height. */
const DOME = [[7.35, 12.5], [6.95, 13.6], [6.55, 14.9], [5.95, 16.3], [5.1, 17.7], [4, 19], [2.7, 20.1], [1.9, 20.6]];

function pavilion(out, cx, church, detail) {
  const [w0, w1] = [cx - 15.05, cx + 15.05], zc = -2.45;
  const wings = rect(w0, -7.8, w1, 2.75), block = rect(cx - 6.75, -9.1, cx + 6.75, 4.2);
  const [n0, n1] = [zc - 6.65, zc + 6.65];
  extrude(out, 'stucco', wings, -2.2, 8.7, YELLOW, { top: false });
  extrude(out, 'stucco', block, -2.2, 12.4, YELLOW, { top: false });
  if (detail) {
    rim(out, 'stucco', wings, 0.5, 8.25, 8.8, WHITE, detail > 1, detail > 1);
    rim(out, 'stucco', block, 0.62, 11.85, 12.5, WHITE, detail > 1, detail > 1);
  }
  if (detail > 1) {
    for (const r of [wings, block]) { rim(out, 'stone', r, 0.18, -2.2, 0.6, PLINTH, false); rim(out, 'stucco', r, 0.2, 4.05, 4.45, WHITE); }
    rim(out, 'stucco', block, 0.2, 11.1, 11.85, WHITE);
  }
  for (const s of [-1, 1]) {
    const [a, b] = s > 0 ? [cx + 4, w1 + 0.5] : [w0 - 0.5, cx - 4];
    mansard(out, [a, -8.3, b, 3.25], 8.8, 1.1, 11.3, [a + 3.6, zc, b - 3.6, zc], 12.4, detail);
    if (detail) chimney(out, cx + s * 10.5, zc + 0.8, 11.5, 14.1, detail);
    const [u0, u1] = s > 0 ? [cx + 6.75, w1] : [w0, cx - 6.75];
    const q = s > 0 ? [[7.4, 8.3]] : [[0, 0.9]], qn = s > 0 ? [[0, 0.9]] : [[7.4, 8.3]];
    run(out, sf(2.75), u0, u1, evenly(3, 8.3, 0.7), detail, { floors: TWO, top: 8.3, quoins: q });
    run(out, nf(-7.8), -u1, -u0, evenly(3, 8.3, 0.7), detail, { floors: TWO, top: 8.3, quoins: qn });
    if (s > 0) run(out, ef(w1), -2.75, 7.8, evenly(3, 10.55, 0.9), detail, { floors: TWO, top: 8.3, quoins: [[0, 0.9], [9.65, 10.55]] });
    else run(out, wf(w0), -7.8, 2.75, evenly(3, 10.55, 0.9), detail, { floors: TWO, top: 8.3, quoins: [[0, 0.9], [9.65, 10.55]] });
  }
  const o = { white: true, top: 11.1, door: [6.75], pils: [0.4, 1.1, 4.45, 9.05, 12.4, 13.1] };
  run(out, nf(-9.1), -cx - 6.75, -cx + 6.75, [2.75, 6.75, 10.75], detail, o);
  run(out, sf(4.2), cx - 6.75, cx + 6.75, [2.75, 6.75, 10.75], detail, o);
  for (const [F, u] of [[nf(-9.1), -cx], [sf(4.2), cx]]) {
    if (!detail) continue;
    gable(out, F, u, 12.5, 2.6, 1.15, detail, false, 1.5);
    if (detail > 1) relief(out, F, u, 13.6, 1.15, 0.75, 'gilt', GOLD, 0.9);
    if (detail > 1) for (let i = 0; i < 3; i++) fbox(out, 'stone', F, u - 2.6 + i * 0.4, u + 2.6 - i * 0.4, i ? 0.22 * i : -1.2, 0.22 * (i + 1), 0.18, 2.4 - i * 0.55, STEP);
  }
  // The cloister dome.
  const D = detail > 1 ? DOME : [DOME[0], DOME[2], DOME[4], DOME[7]];
  for (let i = 0; i + 1 < D.length; i++) {
    const [[a, y0], [b, y1]] = [D[i], D[i + 1]];
    hip(out, 'metal', [cx - a, zc - a, cx + a, zc + a], [cx - b, zc - b, cx + b, zc + b], y0, y1, i % 2 ? ROOF : ROOF_L, { top: 'metal' });
    if (!detail) continue;
    // Gilt garlands down the four hips.
    if (detail > 1) for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      const p = (h, y, dx, dz, e) => [cx + sx * (h + e - dx), y + e * 0.8, zc + sz * (h + e - dz)];
      const w = church ? 0.3 : 0.62;
      quad4(out, 'gilt', p(a, y0, w, 0, 0.1), p(b, y1, w, 0, 0.1), p(b, y1, 0, 0, 0.16), p(a, y0, 0, 0, 0.16), GOLD);
      quad4(out, 'gilt', p(a, y0, 0, 0, 0.16), p(b, y1, 0, 0, 0.16), p(b, y1, 0, w, 0.1), p(a, y0, 0, w, 0.1), GOLD_D);
    }
  }
  // An oval window in each face of the dome, in a gilt wreath.
  if (detail > 1) for (const F of [nf(0), sf(0), ef(0), wf(0)]) {
    const c = F.P(0, 0, 0), dir = F.P(0, 0, 1), side = F.P(1, 0, 0);
    const [dx, dz] = [dir[0] - c[0], dir[2] - c[2]], [ax, az] = [side[0] - c[0], side[2] - c[2]];
    const Q = facade([cx + dx * 6.1, zc + dz * 6.1], [ax, az]);
    const n = detail === 3 ? 14 : 8;
    const at = (k, r, d) => Q.P(r * Math.cos((k / n) * TAU), 16 + r * 1.25 * Math.sin((k / n) * TAU), d - r * 0.45 * Math.sin((k / n) * TAU));
    for (let k = 0; k < n; k++) {
      tri(out, 'glass', Q.P(0, 16, 0.42), at(k, 0.72, 0.42), at(k + 1, 0.72, 0.42), PANE);
      quad4(out, 'gilt', at(k, 0.7, 0.52), at(k, 1.12, 0.36), at(k + 1, 1.12, 0.36), at(k + 1, 0.7, 0.52), k % 2 ? GOLD : GOLD_D);
      if (detail === 3) quad4(out, 'gilt', at(k, 1.12, 0.36), at(k, 1.12, -0.4), at(k + 1, 1.12, -0.4), at(k + 1, 1.12, 0.36), GOLD_D);
    }
  }
  (church ? churchTop : armsTop)(out, cx, zc, detail);
}

const EIGHT = Math.PI / 8;
/** An eight-sided drum with gilt cornice and arched windows. */
function drum(out, x, z, r, y0, y1, detail, { win: hw = 0.32, ledge = 0.35 } = {}) {
  const n = detail > 1 ? 8 : 4, k = r / Math.cos(Math.PI / n);
  lathe(out, 'stucco', [x, z], [[y0, k, k], [y1, k, k]], n, WHITE, { rotation: Math.PI / n });
  if (detail < 1) return;
  lathe(out, 'gilt', [x, z], detail > 1 ? [[y1 - 0.55, k, k], [y1 - 0.3, k + ledge, k + ledge], [y1, k + ledge, k + ledge], [y1 + 0.15, k * 0.9, k * 0.9]] : [[y1 - 0.5, k + 0.1, k + 0.1], [y1 + 0.1, k + ledge, k + ledge]], n, GOLD, { rotation: Math.PI / n });
  if (detail < 2) return;
  lathe(out, 'gilt', [x, z], [[y0, k + 0.3, k + 0.3], [y0 + 0.5, k + 0.12, k + 0.12], [y0 + 0.62, k, k]], 8, GOLD_D, { rotation: EIGHT });
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU;
    const F = facade([x + r * Math.sin(a), z + r * Math.cos(a)], [Math.cos(a), -Math.sin(a)]);
    const top = y1 - (y1 - y0 > 5 ? 1.7 : 1), foot = y0 + (y1 - y0 > 5 ? 2.5 : 1);
    if (detail === 3) archPane(out, 'gilt', F, 0, foot - 0.12, hw + 0.12, top - hw, hw + 0.12, 6, 0.06, GOLD);
    archPane(out, 'glass', F, 0, foot, hw, top - hw, hw, detail === 3 ? 6 : 2, 0.12, PANE);
    if (detail === 3) {
      const e = r * Math.tan(EIGHT);
      strip(out, 'gilt', F, e - 0.14, e + 0.02, y1 - 1.05, y1 - 0.55, 0, 0.16, GOLD);
      strip(out, 'gilt', F, -e - 0.02, -e + 0.14, y1 - 1.05, y1 - 0.55, 0, 0.16, GOLD);
    }
  }
}

/** Five gilded heads of the court church of Saints Peter and Paul. */
const BULB = [[0, 0.72], [0.05, 0.96], [0.12, 1], [0.2, 0.93], [0.28, 0.7], [0.36, 0.45], [0.46, 0.3], [0.6, 0.2], [0.76, 0.14], [0.86, 0.12]];
function churchTop(out, cx, zc, detail) {
  const bulb = (x, z, r, y0, y1, sides) => {
    const pts = detail > 1 ? BULB : detail ? [BULB[0], BULB[2], BULB[5], BULB[9]] : [BULB[0], BULB[2], BULB[9]];
    lathe(out, 'gilt', [x, z], pts.map(([t, k]) => [lerp(y0, y1, t), r * k, r * k]), sides, GOLD, { rotation: Math.PI / sides });
    if (detail > 1) lathe(out, 'gilt', [x, z], [[lerp(y0, y1, 0.86), 0.1, 0.1], [lerp(y0, y1, 0.93), r * 0.2, r * 0.2], [y1, 0.08, 0.08]], detail === 3 ? 10 : 6, GOLD);
  };
  drum(out, cx, zc, 2.35, 20.3, 25, detail, { win: 0.42, ledge: 0.55 });
  bulb(cx, zc, 3.6, 25, 33.4, pick(detail, 6, 8, 10, 16));
  if (detail) cross(out, 'gilt', [cx, zc], 33.2, 4.2, GOLD, detail);
  for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
    const [x, z] = [cx + sx * 5.55, zc + sz * 5.55];
    drum(out, x, z, 1.62, 12.6, 19.6, detail, { win: 0.34 });
    if (detail > 1) lathe(out, 'gilt', [x, z], [[19.6, 1.35, 1.35], [20.1, 1, 1], [20.4, 1.05, 1.05]], pick(detail, 4, 4, 8, 8), GOLD, { rotation: EIGHT });
    bulb(x, z, 1.62, 20.3, 25.6, pick(detail, 4, 6, 8, 12));
    if (detail) cross(out, 'gilt', [x, z], 25.5, 3.2, GOLD, detail > 1 ? 2 : 0);
  }
}

/** The lantern, flaring crown and double eagle over the west pavilion. */
function armsTop(out, cx, zc, detail) {
  drum(out, cx, zc, 1.45, 20.3, 24, detail, { win: 0.36, ledge: 0.25 });
  const n = pick(detail, 4, 6, 8, 12);
  const cup = [[24, 1.35, 1.35], [24.5, 1.9, 1.9], [25.2, 2.15, 2.15], [25.8, 2.55, 2.55], [26.9, 2.75, 2.75], [27.4, 2.3, 2.3], [28.2, 1.15, 1.15], [29.2, 0.7, 0.7], [30.4, 0.42, 0.42], [30.9, 0.75, 0.75], [31.3, 0.4, 0.4], [32, 0.62, 0.62], [32.6, 0.3, 0.3], [33.2, 0.25, 0.25]];
  lathe(out, 'gilt', [cx, zc], detail > 1 ? cup : [cup[0], cup[4], cup[6], cup[13]], n, GOLD, { rotation: Math.PI / n });
  if (detail === 3) for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU + EIGHT, F = facade([cx + 2.5 * Math.sin(a), zc + 2.5 * Math.cos(a)], [Math.cos(a), -Math.sin(a)]);
    relief(out, F, 0, 26.4, 0.4, 0.6, 'gilt', GOLD_D, 0.02);
  }
  if (!detail) return;
  // The eagle: body, spread wings, two heads and the crown over them, flat to the sea.
  const F = nf(zc), u = -cx;
  lathe(out, 'gilt', [cx, zc], [[33, 0.12, 0.12], [33.8, 0.42, 0.3], [34.7, 0.46, 0.3], [35.2, 0.2, 0.16]], detail > 1 ? 8 : 4, GOLD);
  for (const s of [-1, 1]) {
    const w = [[0.2, 34.9], [1, 35.8], [1.7, 35.5], [1.35, 34.5], [0.9, 33.8], [0.25, 33.8]];
    for (const d of [0.1, -0.1]) for (let i = 1; i + 1 < w.length; i++) tri(out, 'gilt', F.P(u + s * w[0][0], w[0][1], d), F.P(u + s * w[i][0], w[i][1], d), F.P(u + s * w[i + 1][0], w[i + 1][1], d), GOLD);
    if (detail > 1) fbox(out, 'gilt', F, u + s * 0.32 - 0.2, u + s * 0.32 + 0.2, 35.05, 35.75, -0.14, 0.14, GOLD, { bottom: true });
  }
  if (detail > 1) lathe(out, 'gilt', [cx, zc], [[35.8, 0.22, 0.22], [36.1, 0.4, 0.4], [36.4, 0.3, 0.3], [36.6, 0.05, 0.05]], 8, GOLD);
}

const CC = 0.35, FLOOR_Y = -4.3, COURT = -10.9, LOW = -11.55, DEEP = -25;
/** The Grand Cascade: upper wall, the two flights of water steps, the grotto between them and the pool front. */
function cascade(out, detail) {
  const N = (z) => nf(z), at = (q) => CC + q;
  // Terrace balustrade along the edge of the bluff, open at the two side stairs.
  if (detail) for (const [a, b] of [[-137, -32.6], [-28.4, 29], [33, 138]]) balustrade(out, 'x', -25.35, a, b, 0, detail, { foot: 2.4, pitch: 4.4 });
  // Upper wall with its three arches, niches and gilt masks.
  abox(out, 'stucco', [at(-21.6), -14, -26.3], [at(21.6), -0.05, -24.95], WHITE);
  const W = N(-26.3), u = (q) => -(CC + q);
  if (detail > 1) {
    fbox(out, 'stucco', W, u(20.4), u(-20.4), -0.5, -0.05, 0, 0.35, WHITE, { bottom: true });
    for (const q of [-3.2, 0, 3.2]) archPane(out, 'glass', W, u(q), FLOOR_Y, 0.85, -2.3, 0.85, detail === 3 ? 8 : 4, 0.1, DARK);
    for (const q of [-9.9, -6.7, 6.7, 9.9]) {
      archPane(out, 'stucco', W, u(q), FLOOR_Y + 0.3, 0.8, -2.3, 0.8, detail === 3 ? 8 : 4, 0.1, YELLOW);
      if (detail === 3) lathe(out, 'stucco', [at(q), -26.65], [[FLOOR_Y, 0.3, 0.3], [-3.2, 0.24, 0.24], [-2.6, 0.32, 0.28], [-2.2, 0.16, 0.16], [-1.8, 0.05, 0.05]], 6, SHADE);
    }
    for (const s of [-1, 1]) {
      for (const [a, b] of [[12, 13.8], [17, 19.9]]) {
        const [p, q] = [Math.min(u(s * a), u(s * b)), Math.max(u(s * a), u(s * b))];
        pane(out, 'stucco', W, p, q, -3.8, -0.8, 0.08, YELLOW);
        pane(out, 'stucco', W, p + 0.25, q - 0.25, -3.55, -1.05, 0.14, WHITE);
      }
      relief(out, W, u(s * 15.4), -1.75, 0.72, 0.85, 'gilt', GOLD, 0.05);
      if (detail === 3) lathe(out, 'gilt', [at(s * 15.4), -26.7], [[FLOOR_Y, 0.25, 0.25], [-3.7, 0.3, 0.3], [-3.2, 0.95, 0.5], [-3.05, 0.95, 0.5]], 8, GOLD);
      for (const q of [2, 5.2, 8.4, 11.6]) if (detail === 3) lathe(out, 'gilt', [at(s * q), -25.35], [[1.1, 0.12, 0.12], [1.3, 0.34, 0.34], [1.6, 0.4, 0.4], [1.75, 0.2, 0.2]], 6, GOLD_D);
    }
  }
  // Side walls stepping down with the bluff.
  if (detail) for (const s of [-1, 1]) [[-26.3, -29.9, -0.3], [-29.9, -33.5, -1.6], [-33.5, -37, -2.9]].forEach(([z0, z1, y]) => abox(out, 'stone', [Math.min(at(s * 20.4), at(s * 21.6)), -14, z1], [Math.max(at(s * 20.4), at(s * 21.6)), y, z0], TUFA));
  // The upper floor and the grotto front below it.
  const half = [[0, -38.6], [5.4, -38.6], [6.1, -37.3], [8, -36.5], [10, -36.5], [11.2, -37.2]];
  const edge = [...half.slice(1).reverse().map(([a, z]) => [at(-a), z]), ...half.slice(1).map(([a, z]) => [at(a), z])];
  const slab = [[at(-20.4), -26.3], [at(-20.4), -37], [at(-11.2), -37], ...edge, [at(11.2), -37], [at(20.4), -37], [at(20.4), -26.3]].filter((p, i, a) => !i || Math.hypot(p[0] - a[i - 1][0], p[1] - a[i - 1][1]) > 0.01);
  extrude(out, 'stone', slab, -14, FLOOR_Y, TUFA, { top: true, topColor: FLOOR });
  if (detail === 3) {
    const t = 1.3;
    for (let i = -15; i < 15; i++) for (let j = 0; j < 7; j++) {
      if ((i + j) % 2) continue;
      const [x, z] = [at(i * t), -27.2 - j * t];
      quad4(out, 'stone', [x, FLOOR_Y + 0.06, z], [x + t, FLOOR_Y + 0.06, z], [x + t, FLOOR_Y + 0.06, z - t], [x, FLOOR_Y + 0.06, z - t], rgb('ece9e0'));
    }
  }
  const G = N(-38.6);
  if (detail) {
    for (const q of [-3.2, 0, 3.2]) {
      if (detail === 1) pane(out, 'glass', G, u(q) - 0.95, u(q) + 0.95, COURT, -6.4, 0.12, DARK);
      else archPane(out, 'glass', G, u(q), COURT, 0.95, -7.3, 0.95, detail === 3 ? 10 : 4, 0.12, DARK);
      if (detail === 3) { archivolt(out, 'stone', G, u(q), -7.3, archPts(0.95, 0.95, 10), archPts(1.35, 1.35, 10), 0.3, 0, TUFA_D, true); relief(out, G, u(q), -5.75, 0.32, 0.38, 'gilt', GOLD, 0.25); }
    }
    for (const s of [-1, 1]) {
      const [p, q] = [[at(s * 8), -36.5], [at(s * 10), -36.5]];
      const H = N(-36.5), c = u(s * 8.9);
      if (detail === 1) pane(out, 'glass', H, c - 0.9, c + 0.9, COURT, -6.6, 0.12, DARK);
      else archPane(out, 'glass', H, c, COURT, 0.9, -7.4, 0.9, detail === 3 ? 10 : 4, 0.12, DARK);
      if (detail === 3) archivolt(out, 'stone', H, c, -7.4, archPts(0.9, 0.9, 10), archPts(1.08, 1.25, 10), 0.3, 0, TUFA_D, true);
    }
    if (detail > 1) {
      for (const q of [-4.9, -1.6, 1.6, 4.9]) fbox(out, 'stone', G, u(q) - 0.42, u(q) + 0.42, COURT, -4.75, 0, 0.55, TUFA_D);
      // Cornice and balustrade follow the edge.
      for (let i = 0; i + 1 < edge.length; i++) {
        const [a, b] = [edge[i + 1], edge[i]];
        const l = Math.hypot(b[0] - a[0], b[1] - a[1]), E = facade(a, [(b[0] - a[0]) / l, (b[1] - a[1]) / l]);
        fbox(out, 'stone', E, 0, l, -4.75, FLOOR_Y + 0.12, -0.3, 0.7, STEP, { bottom: true });
        fbox(out, 'stucco', E, 0, l, FLOOR_Y + 0.12, FLOOR_Y + 0.3, 0.1, 0.5, WHITE);
        fbox(out, 'stucco', E, 0, l, FLOOR_Y + 0.3, FLOOR_Y + 0.92, 0.25, 0.35, SHADE);
        fbox(out, 'stucco', E, 0, l, FLOOR_Y + 0.92, FLOOR_Y + 1.1, 0.12, 0.48, WHITE, { bottom: true });
        if (detail === 3) for (const p of l > 4 ? [0.3, l * 0.33, l * 0.67, l - 0.3] : [l / 2]) fbox(out, 'stucco', E, p - 0.26, p + 0.26, FLOOR_Y + 0.12, FLOOR_Y + 1.25, 0.04, 0.56, WHITE);
      }
      // Tritons over the middle arch.
      lathe(out, 'gilt', [CC, -38.9], [[FLOOR_Y + 1.1, 1.3, 0.35], [FLOOR_Y + 1.8, 1.05, 0.4], [FLOOR_Y + 2.4, 0.5, 0.3], [FLOOR_Y + 2.9, 0.15, 0.12]], detail === 3 ? 9 : 5, GOLD);
    }
  }
  // Seven water steps each side between rows of pedestals.
  for (const s of [-1, 1]) {
    const inner = detail > 1 ? 12.3 : 11.2;
    const [x0, x1] = [Math.min(at(s * inner), at(s * 20.4)), Math.max(at(s * inner), at(s * 20.4))];
    const steps = pick(detail, 2, 3, 7, 7), len = 19.6 / steps, drop = 6.3 / steps;
    for (let i = 0; i < steps; i++) {
      const [z1, z0] = [-37 - i * len, -37 - (i + 1) * len], y = -4.55 - i * drop;
      abox(out, 'stone', [x0, -14, z0], [x1, y, z1], CREAM);
      const R = N(z0), [a, b] = [-x1, -x0];
      if (detail) pane(out, 'stone', R, a, b, y - drop + 0.05, y - 0.22, 0.08, detail > 1 ? GREEN : GOLD_D);
      if (detail > 1) {
        fbox(out, 'stone', R, a, b, y - 0.2, y + 0.02, 0, 0.28, CREAM, { bottom: true });
        const m = (a + b) / 2;
        for (const [p, q] of detail === 3 ? [[-3.7, -2.3], [-1.1, 1.1], [2.3, 3.7]] : [[-3.2, 3.2]]) pane(out, 'gilt', R, m + p, m + q, y - drop + 0.14, y - 0.3, 0.14, GOLD);
      }
      if (!detail) continue;
      for (const [a0, a1] of detail > 1 ? [[11.2, 12.3], [20.4, 21.6]] : [[20.4, 21.6]]) {
        const [p, q] = [Math.min(at(s * a0), at(s * a1)), Math.max(at(s * a0), at(s * a1))];
        abox(out, 'stone', [p, -14, z0], [q, y + 0.75, z1], detail > 1 ? GRANITE : TUFA);
        if (detail > 1) {
          const c = [(p + q) / 2, (z0 + z1) / 2 - 0.5];
          if (detail === 3) abox(out, 'stone', [p - 0.08, y + 0.75, c[1] - 0.6], [q + 0.08, y + 0.95, c[1] + 0.6], STEP, { bottom: true });
          if (detail === 3 || i % 2 === 0) figure(out, c[0], y + (detail === 3 ? 0.95 : 0.75), c[1], i % 2 ? 1.35 : 1.9, detail, (i + (s > 0 ? 1 : 0)) % 2);
        }
      }
    }
  }
  // The court before the grotto, the round basin and the middle steps to the pool.
  if (!detail) {
    abox(out, 'stone', [at(-11.2), -14, -56.6], [at(11.2), COURT, -36.4], FLOOR);
    for (const [a, b] of [[-23.8, -7.3], [8.5, 24.5]]) abox(out, 'stone', [a, -16, -64], [b, LOW, -56.6], STEP);
    return;
  }
  abox(out, 'stone', [at(-11.2), -14, -44], [at(11.2), COURT, -36.4], FLOOR);
  for (const s of [-1, 1]) abox(out, 'stone', [Math.min(at(s * 6.7), at(s * 11.2)), -14, -56.6], [Math.max(at(s * 6.7), at(s * 11.2)), COURT, -44], FLOOR);
  abox(out, 'stone', [at(-6.7), -14, -52], [at(6.7), COURT + 0.45, -44], WHITE);
  if (detail > 1) {
    const n = detail === 3 ? 28 : 12;
    for (const [r0, r1] of detail === 3 ? [[3.1, 3.55], [1.2, 1.5]] : [[3, 3.6]]) for (let i = 0; i < n; i++) {
      const p = (k, r) => [at(r * 1.25 * Math.cos((k / n) * TAU)), COURT + 0.53, -47.9 + r * Math.sin((k / n) * TAU)];
      quad4(out, 'stone', p(i, r0), p(i + 1, r0), p(i + 1, r1), p(i, r1), TUFA_D);
    }
  }
  if (detail === 3) for (let i = -8; i < 8; i++) for (let j = 0; j < 13; j++) {
    if ((i + j) % 2) continue;
    const t = 1.4, [x, z] = [at(i * t), -38.8 - j * t];
    if ((j > 2 && i >= -5 && i < 5) || z - t < -56.6) continue;
    quad4(out, 'stone', [x, COURT + 0.06, z], [x + t, COURT + 0.06, z], [x + t, COURT + 0.06, z - t], [x, COURT + 0.06, z - t], rgb('ece9e0'));
  }
  [[-52, -54.2, -11.4], [-54.2, -56.6, -12.3]].forEach(([z1, z0, y], i) => {
    abox(out, 'stone', [at(-6.7), -14.6, z0], [at(6.7), y, z1], CREAM);
    if (!detail) return;
    const R = N(z0);
    pane(out, 'stone', R, u(6.7), u(-6.7), y - 0.8, y - 0.2, 0.08, GREEN);
    if (detail > 1) for (const [p, q] of [[-5.6, -3.4], [-1.6, 1.6], [3.4, 5.6]]) pane(out, 'gilt', R, -CC + p, -CC + q, y - 0.72, y - 0.28, 0.14, GOLD);
  });
  // Pool front: the low granite aprons and the tufa walls that stand in the water.
  abox(out, 'stone', [-7.3, DEEP, -60.9], [8.5, -13.6, -56.6], APRON);
  const E = [[8.5, -56.6], [8.5, -60.7], [9.9, -62], [11.8, -62.8], [14.8, -63.9], [21.4, -64.5], [24.5, -64.5], [24.5, -56.6]];
  const Wt = [[-7.3, -56.6], [-7.3, -60.8], [-8.6, -62.1], [-10.7, -63], [-13.6, -64.2], [-17.8, -65.3], [-19.9, -65.2], [-23.8, -65.2], [-23.8, -56.6]];
  for (const r of [E, Wt]) {
    extrude(out, 'stone', r, DEEP, LOW, TUFA_D, { top: true, topColor: STEP });
    if (detail > 1) rim(out, 'stone', r, 0.16, LOW - 0.3, LOW + 0.04, APRON);
  }
  // Banded marble posts before the pool walls.
  if (detail === 3) for (const [x, z] of [[12.9, -63.25], [20.3, -64.4], [23.2, -64.5], [-12.1, -63.6], [-20.9, -65.2], [-23, -65.2]])
    for (let k = 0; k < 5; k++) abox(out, 'stone', [x - 0.3, k ? -14.6 + k * 0.55 : -18, z - 0.42], [x + 0.3, -14.05 + k * 0.55, z + 0.2], k % 2 ? GREEN : WHITE);
  for (const [x, z] of [[17, -65.6], [-15.7, -66.3]]) {
    if (!detail) continue;
    lathe(out, 'stone', [x, z], [[DEEP, 2.2, 1.9], [-14, 2.2, 1.9], [-12.6, 1.6, 1.3], [-12.3, 0.4, 0.3]], detail === 3 ? 9 : 5, TUFA_D);
    if (detail > 1) lathe(out, 'gilt', [x, z], [[-12.8, 1.35, 0.7], [-12, 1.2, 0.65], [-11.2, 0.6, 0.45], [-10.6, 0.5, 0.35], [-10.3, 0.15, 0.15]], detail === 3 ? 8 : 5, GOLD);
  }
  // Samson tears open the lion's jaws on his rock in the pool.
  const [sx, sz] = [0.95, -77.3];
  lathe(out, 'stone', [sx, sz], [[DEEP, 4.3, 4.1], [-14.5, 4.1, 3.9], [-13.4, 3.5, 3.2], [-12.3, 2.4, 2.2], [-11.7, 1.2, 1.1]], pick(detail, 0, 5, 7, 11), TUFA);
  if (detail === 1) return lathe(out, 'gilt', [sx, sz], [[-12, 1.2, 0.9], [-10.4, 0.8, 0.6], [-8.6, 0.25, 0.25]], 5, GOLD);
  // The hero leans back with a foot against the beast and drags its jaws apart, over his left side.
  const S = (x, y, z) => [sx + x, -11.9 + y, sz + z], n = detail === 3 ? 7 : 4;
  limb(out, S(0.75, 0, 0.35), S(0.55, 1.5, 0.15), 0.2, 0.27, n);
  limb(out, S(-0.25, 0.35, -0.3), S(0.35, 1.5, 0), 0.19, 0.27, n);
  limb(out, S(0.45, 1.35, 0.1), S(0.5, 2.65, 0.15), 0.42, 0.52, n);
  limb(out, S(0.5, 2.62, 0.14), S(0.42, 3.4, 0.05), 0.24, 0.26, n);
  limb(out, S(0.05, 2.5, 0), S(-0.75, 2.35, -0.35), 0.17, 0.12, n);
  limb(out, S(0.95, 2.5, 0.1), S(-0.35, 1.75, -0.6), 0.17, 0.12, n);
  limb(out, S(-1.6, 0, 0.5), S(-0.75, 1.55, -0.1), 0.5, 0.52, n, GOLD_D);
  limb(out, S(-0.9, 1.3, 0), S(-0.5, 2.25, -0.4), 0.6, 0.36, n, GOLD_D);
  limb(out, S(-1.3, 0, -0.5), S(-0.8, 1.1, -0.1), 0.2, 0.26, n, GOLD_D);
  if (detail === 3) for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU;
    lathe(out, 'gilt', [sx + 3.1 * Math.cos(a), sz + 3 * Math.sin(a)], [[-13.5, 0.4, 0.4], [-13, 0.42, 0.42], [-12.6, 0.1, 0.1]], 5, GOLD);
  }
}

function build(out, detail) {
  house(out, detail);
  galleries(out, detail);
  pavilion(out, 125.8, true, detail);
  pavilion(out, -124.3, false, detail);
  cascade(out, detail);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['gilt', 'glass', 'stone', 'metal', 'stucco'] });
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
