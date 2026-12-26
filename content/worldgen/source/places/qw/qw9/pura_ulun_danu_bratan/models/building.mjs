/**
 * Pura Ulun Danu Bratan, Bali: the two walled islets in Lake Bratan. On the larger one the meru of eleven
 * roofs stands on a carved brick body beside a pavilion, behind a split gate to the south; the smaller one,
 * further out, holds the meru of three roofs behind four split gates. Both stand in low garden beds at the
 * water's edge. The rest of the temple, on the shore, is not part of the model.
 *
 * Frame (footprint.json): +X east along the mapped islet, +Z south, Y = 0 the lake when it is full.
 * Plan and heights solved from five photographs from different sides, scaled by the two mapped islets.
 * Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { blob } from './figure.mjs';
import { around, box, frame, lathe, patch, pick, quad, rgb, side, tri } from './wa.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone_raw', roughness: 0.96 },
  thatch: { slot: 'roof', graph: 'thatch', roughness: 0.98 },
  paint: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.75 },
  leaf: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 0.98 },
};

const STONE = rgb('86817a'),
  MOSS = rgb('6d6c5a'),
  DARK = rgb('5b5751'),
  COPING = rgb('75736a'),
  PANEL = rgb('b3ada0'),
  BRICK = rgb('a9583a'),
  ORANGE = rgb('c96a38'),
  IJUK = rgb('57504a'),
  IJUK2 = rgb('4b4540'),
  EDGE = rgb('38332f'),
  WOOD = rgb('4a3a30'),
  BLACK = rgb('2d2825'),
  GILT = rgb('b98a3a'),
  BOARD = rgb('7f8688'),
  YELLOW = rgb('e0a322'),
  WHITE = rgb('e9e6dc'),
  RED = rgb('b03a2c'),
  GRASS = rgb('627a3a'),
  HEDGE = rgb('4a672f'),
  BED = rgb('55482f'),
  BRONZE = rgb('4c7466'),
LEAVES = [rgb('4a662c'), rgb('5c7a35'), rgb('4b3a35'), rgb('557031')],
  BLOOMS = [rgb('b8402f'), rgb('d0a038'), rgb('a83a58'), rgb('c8b04a')];

const G = frame(0, 0, 0);
const chance = (i, k = 0) => ((Math.imul(i + 11, 73856093) ^ Math.imul(k + 5, 19349663)) >>> 7) % 1000 / 1000;

// ---------------------------------------------------------------------------------- roofs

/**
 * A square roof of black palm fibre: a thick edge that rises a little towards the corners, a bulging
 * slope with raised hips, dark underneath down to the carved board that carries it.
 */
function cap(out, f, { hx, hz = hx, tx, tz = tx, yE, yT, low, lift = 0.12, closed = false, seat = 0.66 }, detail, seed = 0) {
  const n = pick(detail, 1, 2, 4, 8),
    thick = Math.min(0.36, 0.1 + hx * 0.085),
    us = Array.from({ length: n + 1 }, (_, i) => -1 + (2 * i) / n),
    up = (u) => lift * Math.pow(Math.abs(u), 4),
    slope = pick(detail, [0, 1], [0, 0.45, 1], [0, 0.3, 0.68, 1], [0, 0.16, 0.38, 0.62, 0.84, 1]),
    rows = [
      { w: [hx * seat, hz * seat], y: low + 0.12, l: 0, c: BLACK, slot: 'paint' },
      { w: [hx - 0.1, hz - 0.1], y: yE - thick, l: 1, c: EDGE, slot: 'thatch' },
      ...slope.map((s, k) => ({ w: [hx + (tx - hx) * s, hz + (tz - hz) * s], y: yE + (yT - yE) * (1 - Math.pow(1 - s, 1.35)), l: 1 + s * 0.5, c: k % 2 ? IJUK2 : IJUK, slot: 'thatch' })),
    ];
  for (let q = 0; q < 4; q++) {
    const at = (r, i, k) => {
      const u = us[i], [a, b] = q % 2 ? [r.w[1], r.w[0]] : r.w,
        rough = detail === 3 && k > 1 && k < rows.length - 1 && i > 0 && i < n ? (chance(i + q * 9, k + seed) - 0.5) * 0.07 : 0,
        p = [u * a, r.y + up(u) * r.l + rough, b];
      return [[p[0], p[1], p[2]], [p[2], p[1], -p[0]], [-p[0], p[1], -p[2]], [-p[2], p[1], p[0]]][q];
    };
    for (let k = detail ? 0 : 1; k + 1 < rows.length; k++) for (let i = 0; i < n; i++)
      patch(out, rows[k].slot, f, at(rows[k], i, k), at(rows[k], i + 1, k), at(rows[k + 1], i + 1, k + 1), at(rows[k + 1], i, k + 1), rows[k].c);
    // Inside the raised hips the thatch falls away to the neck.
    if (closed || !detail) continue;
    const top = rows[rows.length - 1], [a, b] = q % 2 ? [tz, tx] : [tx, tz];
    for (let i = 0; i < n; i++) {
      const turn = (x, y, z) => [[x, y, z], [z, y, -x], [-x, y, -z], [-z, y, x]][q];
      patch(out, 'thatch', f, at(top, i, 0), at(top, i + 1, 0), turn(us[i + 1] * a * 0.56, yT - 0.1, b * 0.56), turn(us[i] * a * 0.56, yT - 0.1, b * 0.56), IJUK2);
    }
  }
  if (closed || !detail) patch(out, 'thatch', f, [-tx, yT, tz], [tx, yT, tz], [tx, yT, -tz], [-tx, yT, -tz], IJUK);
}
/** The carved and gilded board under a roof. */
function fascia(out, f, h, y, detail, hz = h) {
  if (!detail) return;
  box(out, 'paint', f, [-h, y, -hz], [h, y + 0.16, hz], WOOD, { top: false, bottom: detail > 1 });
  if (detail < 3) return;
  for (const s of around(f, h, hz)) quad(out, 'paint', f, s.q(0, y + 0.05, 0.02), s.q(s.length, y + 0.05, 0.02), s.q(s.length, y + 0.12, 0.02), s.q(0, y + 0.12, 0.02), GILT);
}

/** [half width at the eave, height of the eave, top of the thatch, underside of the board] of the eleven roofs. */
const ELEVEN = [[3.5, 4.97, 6.28, 4.05], [2.25, 6.97, 7.78, 6.34], [1.81, 8.52, 9.3, 7.97], [1.54, 9.82, 10.5, 9.33], [1.38, 10.99, 11.63, 10.47], [1.2, 12.08, 12.6, 11.58], [1.05, 13.01, 13.5, 12.54], [0.92, 13.8, 14.24, 13.42], [0.84, 14.53, 14.93, 14.2], [0.74, 15.16, 15.55, 14.84], [0.68, 15.86, 16.55, 15.47]],
  THREE = [[1.88, 3.25, 4.17, 2.74], [1.15, 5.1, 5.55, 4.76], [0.88, 6.33, 6.98, 5.96]];

function stack(out, f, tiers, detail, lift) {
  tiers.forEach(([h, yE, yT, low], i) => {
    const next = tiers[i + 1], last = !next, t = last ? 0.1 : h * 0.5;
    cap(out, f, { hx: h, tx: t, yE, yT, low, lift: lift * Math.min(1, h / 2.2), closed: last }, detail, i * 7);
    fascia(out, f, h * 0.7, low, detail);
    if (last) return;
    // The neck: a dark wooden box, with gilded panels on the closer levels.
    const w = Math.max(0.3, h * 0.29 + 0.02), y0 = yT - 0.35, y1 = next[3] + 0.05;
    box(out, 'paint', f, [-w, y0, -w], [w, y1, w], WOOD, { top: false });
    if (detail > 1) for (const s of around(f, w, w)) for (const [a, b] of w > 0.55 ? [[0.1, 0.46], [0.54, 0.9]] : [[0.14, 0.86]])
      quad(out, 'paint', f, s.q(s.length * a, yT - 0.04, 0.03), s.q(s.length * b, yT - 0.04, 0.03), s.q(s.length * b, y1 - 0.1, 0.03), s.q(s.length * a, y1 - 0.1, 0.03), GILT);
  });
  const y = tiers.at(-1)[2];
  if (detail) lathe(out, 'paint', f.xz(0, 0), [[f.y + y - 0.1, 0.13, 0.13], [f.y + y + 0.12, 0.2, 0.2], [f.y + y + 0.3, 0.12, 0.12], [f.y + y + 0.45, 0.17, 0.17], [f.y + y + 0.68, 0, 0]], pick(detail, 4, 4, 5, 7), tiers.length > 5 ? GILT : MOSS);
}

// ---------------------------------------------------------------------------------- stonework

/** A carved top: a cornice with ears turned up at the corners, a neck, a second smaller one and a tip. */
function crown(out, f, r, y, h, detail, color = STONE) {
  const ears = (R, y0, t) => {
    for (const a of [-1, 1]) for (const b of [-1, 1]) {
      const c = f.p(a * R, y0, b * R), tip = f.p(a * R * 1.16, y0 + t, b * R * 1.16), in1 = f.p(a * R * 0.45, y0, b * R), in2 = f.p(a * R, y0, b * R * 0.45);
      tri(out, 'stone', in1, c, tip, color);
      tri(out, 'stone', c, in2, tip, color);
      tri(out, 'stone', in2, in1, tip, color);
    }
  };
  box(out, 'stone', f, [-r, y, -r], [r, y + h * 0.16, r], color, { bottom: detail > 1 });
  if (detail > 1) ears(r, y + h * 0.16, h * 0.16);
  box(out, 'stone', f, [-r * 0.62, y + h * 0.16, -r * 0.62], [r * 0.62, y + h * 0.4, r * 0.62], DARK, { top: false });
  box(out, 'stone', f, [-r * 0.78, y + h * 0.38, -r * 0.78], [r * 0.78, y + h * 0.5, r * 0.78], color, { bottom: detail > 1 });
  if (detail === 3) ears(r * 0.78, y + h * 0.5, h * 0.14);
  lathe(out, 'stone', f.xz(0, 0), [[f.y + y + h * 0.48, r * 0.6, r * 0.6], [f.y + y + h * 0.66, r * 0.5, r * 0.5], [f.y + y + h * 0.7, r * 0.24, r * 0.24], [f.y + y + h, 0, 0]], detail === 3 ? 6 : 4, color, { rotation: Math.PI / 4 });
}
/** A pillar of the court wall. */
function pillar(out, x, z, y0, y1, h, r, detail, brick) {
  const f = frame(x, z, 0);
  box(out, 'stone', f, [-r, y0, -r], [r, y1, r], brick ? STONE : MOSS);
  if (detail === 3) {
    box(out, 'stone', f, [-r - 0.09, y0, -r - 0.09], [r + 0.09, y0 + 0.3, r + 0.09], DARK);
    if (brick) for (const s of around(f, r, r)) {
      const m = s.length / 2, a = y0 + (y1 - y0) * 0.38, b = y1 - 0.12, k = r * 0.5;
      patch(out, 'paint', f, s.q(m - k, a, 0.03), s.q(m + k, a, 0.03), s.q(m + k, b, 0.03), s.q(m - k, b, 0.03), BRICK);
      patch(out, 'paint', f, s.q(m - k * 0.55, a + 0.12, 0.05), s.q(m + k * 0.55, a + 0.12, 0.05), s.q(m + k * 0.55, b - 0.12, 0.05), s.q(m - k * 0.55, b - 0.12, 0.05), PANEL);
    }
  }
  if (!detail) return;
  crown(out, f, r * 1.35, y1, h, detail, brick ? STONE : MOSS);
}
/** One length of the court wall: a base, a pale panel between bands of brick, a sloping coping. */
function run(out, a, b, y0, y1, detail, brick) {
  const s = side(G, a, b),
    H = y1 - y0,
    cope = brick ? COPING : MOSS,
    rows = detail < 2
      ? [[0.3, y0, brick ? PANEL : STONE], [0.3, y0 + H * 0.74, cope], [0.4, y0 + H * 0.78, cope], [0.12, y1, cope]]
      : [[0.42, y0, DARK], [0.42, y0 + H * 0.2, DARK], [0.31, y0 + H * 0.23, brick ? BRICK : STONE], [0.31, y0 + H * 0.38, brick ? PANEL : STONE], [0.27, y0 + H * 0.4, brick ? PANEL : DARK], [0.27, y0 + H * 0.64, brick ? BRICK : STONE], [0.33, y0 + H * 0.67, brick ? BRICK : STONE], [0.33, y0 + H * 0.74, cope], [0.42, y0 + H * 0.78, cope], [0.4, y0 + H * 0.85, cope], [0.13, y1, cope]];
  for (const w of [1, -1]) for (let i = 0; i + 1 < rows.length; i++) {
    const [d0, h0, c] = rows[i], [d1, h1] = rows[i + 1], u = w > 0 ? [0, s.length] : [s.length, 0];
    patch(out, c === BRICK || c === PANEL ? 'paint' : 'stone', G, s.q(u[0], h0, d0 * w), s.q(u[1], h0, d0 * w), s.q(u[1], h1, d1 * w), s.q(u[0], h1, d1 * w), c);
  }
  const t = rows.at(-1)[0];
  quad(out, 'stone', G, s.q(0, y1, t), s.q(s.length, y1, t), s.q(s.length, y1, -t), s.q(0, y1, -t), cope);
}
/** One half of a split gate: flat towards the passage, stepping back and up outward in carved stages. */
const STAGES = [[0, 0.09, 1, 1], [0.09, 0.3, 0.8, 0.8], [0.3, 0.34, 0.96, 0.98], [0.34, 0.45, 0.72, 0.74], [0.45, 0.49, 0.88, 0.9], [0.49, 0.6, 0.58, 0.64], [0.6, 0.64, 0.74, 0.78], [0.64, 0.73, 0.44, 0.52], [0.73, 0.765, 0.58, 0.66], [0.765, 0.84, 0.3, 0.42], [0.84, 0.87, 0.42, 0.54], [0.87, 0.92, 0.2, 0.32], [0.92, 0.94, 0.3, 0.42]];
function half(out, f, dir, gap, W, D, y0, H, detail, brick) {
  const color = brick ? STONE : MOSS,
    list = detail === 0 ? [[0, 0.46, 0.9, 0.9], [0.46, 0.93, 0.45, 0.6]] : detail === 1 ? [[0, 0.46, 0.88, 0.88], [0.46, 0.67, 0.7, 0.7], [0.67, 0.93, 0.45, 0.55]] : STAGES;
  list.forEach(([a, b, w, d], i) => {
    const x = [gap * dir, (gap + W * w) * dir].sort((p, q) => p - q);
    box(out, 'stone', f, [x[0], y0 + H * a, (-D * d) / 2], [x[1], y0 + H * b, (D * d) / 2], i % 2 || detail < 2 ? color : DARK, { bottom: detail > 1 && i % 2 === 0 && i > 0 });
    // Ears turned up at the outer corners of each cornice, and leaves carved on the faces.
    if (detail > 1 && i % 2 === 0 && i > 0) {
      const X = (gap + W * w) * dir, Y = y0 + H * b, e = W * 0.22 * (1.1 - a * 0.5);
      for (const s of [-1, 1]) {
        const c = f.p(X, Y, (s * D * d) / 2), t = f.p(X + dir * e * 0.5, Y + H * 0.055, s * ((D * d) / 2 + e * 0.2)), p = f.p(X - dir * e, Y, (s * D * d) / 2), q = f.p(X, Y, (s * D * d) / 2 - s * e);
        tri(out, 'stone', c, p, t, color);
        tri(out, 'stone', q, c, t, color);
        tri(out, 'stone', p, q, t, color);
      }
    }
    if (detail === 3 && i % 2 && i < 8) for (const s of [-1, 1]) {
      const m = gap + (W * w) / 2, k = W * w * 0.3, z = s * ((D * d) / 2 + 0.05), ya = y0 + H * (a + 0.02), yb = y0 + H * (b - 0.02);
      const e = dir * s; // the near corner first where that turns the panel outward
      patch(out, brick ? 'paint' : 'stone', f, [(m - e * k) * dir, ya, z], [(m + e * k) * dir, ya, z], [(m + e * k * 0.7) * dir, yb, z], [(m - e * k * 0.7) * dir, yb, z], brick && i === 1 ? BRICK : DARK);
      const cx = f.p(m * dir, 0, s * ((D * d) / 2 + 0.06));
      blob(out, 'stone', [cx[0], (ya + yb) / 2, cx[2]], [k * 0.55, (yb - ya) * 0.34, k * 0.55], color, { seg: 5, lat: 4 });
    }
  });
  const c = f.xz((gap + W * 0.17) * dir, 0), y = y0 + H * list.at(-1)[1];
  if (detail) lathe(out, 'stone', c, [[y, W * 0.13, D * 0.17], [y0 + H * 0.965, W * 0.09, D * 0.1], [y0 + H, 0, 0]], detail === 3 ? 5 : 4, color);
}
function gate(out, x, z, way, { gap, W, D, y0, H, steps }, detail, brick) {
  const f = frame(x, z, 0, way);
  for (const d of [-1, 1]) half(out, f, d, gap, W, D, y0, H, detail, brick);
  if (detail < 2) return;
  box(out, 'stone', f, [-gap - 0.1, y0 - 0.5, -D / 2], [gap + 0.1, y0 + 0.12, D / 2], DARK);
  // The low iron gate between the two halves.
  if (detail === 3) for (let i = 0; i < 6; i++) {
    const u = -gap + ((i + 0.5) * 2 * gap) / 6;
    box(out, 'paint', f, [u - 0.025, y0 + 0.12, -0.02], [u + 0.025, y0 + 1.15 + 0.12 * (i % 2), 0.02], RED);
  }
  for (let i = 0; i < steps; i++) {
    const w = gap + 0.5 + i * 0.28, d = D / 2 + 0.34 * (i + 1), y = y0 + 0.02 - i * 0.17;
    box(out, 'stone', f, [-w, y - 0.6, D / 2 - 0.05], [w, y, d], i % 2 ? STONE : COPING);
  }
}

// ---------------------------------------------------------------------------------- gardens

const ISLET = [[9.2, 5], [9.4, 0.8], [8.9, -7], [6.4, -11.7], [2.8, -13.6], [-2, -13.6], [-5, -12.8], [-8.4, -12.4], [-11.2, -11.6], [-13.4, -10], [-14.6, -7], [-14.5, -0.7], [-14.2, 5], [-12.8, 11.6], [-5, 10.9], [0.4, 10.4], [6.4, 9.4]],
  CX = 23.2, CZ = 1.4,
  LEDGE = [[-7.9, 6], [-7.9, -6.4], [-6.6, -8.3], [0, -9.2], [6.4, -8.9], [7.6, -6.4], [7.7, 6.2], [6.6, 7.4], [-6.6, 7.4]].map(([x, z]) => [CX + x, CZ + z]).reverse();
/** A low planted bed standing in the lake: stone sides, a clipped edge, grass within. */
function bed(out, ring, inner, y, detail, seed) {
  const n = ring.length,
    m = [0, 1].map((a) => ring.reduce((s, p) => s + p[a], 0) / n),
    pull = (p, d) => { const l = Math.hypot(p[0] - m[0], p[1] - m[1]); return [p[0] - ((p[0] - m[0]) / l) * d, p[1] - ((p[1] - m[1]) / l) * d]; },
    ringAt = (d, h) => ring.map((p) => { const q = pull(p, d); return [q[0], h, q[1]]; }),
    wall = (a, b, slot, c) => { for (let i = 0; i < n; i++) patch(out, slot, G, a[(i + 1) % n], a[i], b[i], b[(i + 1) % n], c); };
  const foot = ringAt(0, -2.5), top = ringAt(0, y - 0.12);
  wall(foot, top, 'stone', STONE);
  let last = top, edge = y - 0.12;
  if (detail > 1) {
    const h1 = ringAt(0.06, y + 0.2), h2 = ringAt(0.6, y + 0.22), h3 = ringAt(0.66, y);
    wall(top, h1, 'leaf', HEDGE);
    wall(h1, h2, 'leaf', rgb('587437'));
    wall(h2, h3, 'leaf', HEDGE);
    last = h3;
    edge = y;
  }
  for (let i = 0; i < n; i++) tri(out, 'leaf', last[(i + 1) % n], last[i], [m[0], edge, m[1]], GRASS);
  if (detail < 2) return;
  // Leafy beds along the walls, dotted with canna flowers.
  const [hx, hz, cx, cz] = inner, S = around(frame(cx, cz, 0), hx, hz), step = detail === 3 ? 0.55 : 1.3;
  S.forEach((s, q) => {
    for (let u = 0.5, i = 0; u < s.length - 0.3; u += step, i++) {
      if (q === 0 && Math.abs(u - s.length / 2) < 2.2) continue;
      const at = (du, d) => s.f.p(...s.q(u + du, 0, d)), p = at(0, 0.72 + 0.25 * chance(i, q + seed)), r = (detail === 3 ? 0.36 : 0.75) * (0.8 + 0.4 * chance(i, q + 9)), h = 0.34 + 0.22 * chance(i, 5),
        part = Math.floor((u / s.length) * 4), leaf = LEAVES[(part + q + (i % 2)) % LEAVES.length], bloom = BLOOMS[(part + q * 3 + seed) % BLOOMS.length];
      blob(out, 'leaf', [p[0], y + h * 0.4, p[2]], [r, h, r], leaf, { seg: 5, lat: 4, yaw: i });
      for (let k = 0; k < (detail === 3 ? 2 : 1); k++) {
        const o = at((chance(i, k + 30) - 0.5) * step, 0.62 + 0.6 * chance(i, k + 40)), w = (detail === 3 ? 0.11 : 0.2) * (0.8 + 0.5 * chance(i, k + 50));
        blob(out, 'leaf', [o[0], y + h * 1.35 + 0.1 * k, o[2]], [w, w * 0.8, w], bloom, { seg: 4, lat: 3, yaw: i + k });
      }
    }
  });
}
/** A bush or small tree of leafy balls. */
function bush(out, x, y, z, r, n, detail, seed, stem = 0) {
  if (stem && detail > 1) for (const [a, b] of [[0, 0.1], [2.1, 0.5], [4.2, 0.55]]) lathe(out, 'paint', [x + Math.cos(a) * b * r, z + Math.sin(a) * b * r], [[y - 0.1, 0.07, 0.07], [y + stem + r * 0.3, 0.05, 0.05]], 4, WOOD, { capTop: false });
  for (let i = 0; i < n; i++) {
    const a = 2.399963 * i + seed, v = n > 1 ? (i + 0.5) / n : 0.5, d = r * 0.62 * Math.sqrt(1 - Math.pow(2 * v - 1, 2));
    blob(out, 'leaf', [x + Math.cos(a) * d, y + stem + r * (0.35 + v * 0.9), z + Math.sin(a) * d], [r * 0.5, r * 0.42, r * 0.5], i % 3 ? rgb('5f7f33') : rgb('7a963e'), { seg: detail === 3 ? 7 : 5, lat: 4, yaw: a });
  }
}
/** The green frogs that look out over the lake. */
function frog(out, x, z, way, detail) {
  const f = frame(x, z, 0.4, way),
    at = (a, b, c) => f.p(a, b, c), yaw = Math.atan2(way[0], way[1]), o = { seg: detail === 3 ? 9 : 6, lat: detail === 3 ? 6 : 4, yaw };
  box(out, 'stone', f, [-0.6, -0.3, -0.75], [0.6, 0.18, 0.75], DARK);
  blob(out, 'paint', at(0, 0.62, -0.1), [0.46, 0.44, 0.62], BRONZE, { ...o, lean: 0.5 });
  blob(out, 'paint', at(0, 0.98, 0.34), [0.36, 0.24, 0.36], BRONZE, o);
  for (const s of [-1, 1]) {
    blob(out, 'paint', at(s * 0.24, 1.2, 0.3), [0.11, 0.11, 0.11], detail === 3 ? WHITE : BRONZE, { ...o, seg: 5, lat: 4 });
    blob(out, 'paint', at(s * 0.44, 0.42, -0.3), [0.2, 0.28, 0.42], BRONZE, { ...o, seg: 6, lat: 4 });
    box(out, 'paint', f, [s * 0.32 - 0.08, 0.1, 0.24], [s * 0.32 + 0.08, 0.72, 0.42], BRONZE);
  }
}

// ---------------------------------------------------------------------------------- the two courts

const COURT = { x: -1.37, z: 0.63, hx: 6.08, hz: 5.65, y0: 0.4, y1: 1.92 },
  SMALL = { x: CX, z: CZ, hx: 5.9, hz: 5.8, y0: -0.1, y1: 1.28 };

function umbrella(out, f, x, z, y, r, color, detail) {
  const [X, Z] = f.xz(x, z);
  lathe(out, 'paint', [X, Z], [[y, 0.04, 0.04], [y + 2, 0.04, 0.04]], 4, WOOD, { capTop: false });
  lathe(out, 'paint', [X, Z], [[y + 1.62, r, r], [y + 1.82, r * 0.96, r * 0.96], [y + 2.12, 0, 0]], detail === 3 ? 10 : 6, color, { capBottom: true });
}

/** The carved brick body under the eleven roofs. */
function shrine(out, detail) {
  const f = frame(-1.33, -0.61, 0);
  box(out, 'stone', f, [-2.35, 0.4, -2.35], [2.35, 1.35, 2.35], STONE);
  if (detail > 1) for (const [r, y0, y1, c] of [[1.92, 1.3, 1.62, DARK], [1.8, 1.6, 1.78, BRICK], [1.86, 1.76, 1.92, STONE]]) box(out, 'stone', f, [-r, y0, -r], [r, y1, r], c, { bottom: y0 > 1.7 });
  box(out, 'paint', f, [-1.45, 1.3, -1.45], [1.45, 4.2, 1.45], detail ? ORANGE : BRICK, { top: false });
  // Four black posts carry the lowest roof.
  if (detail) for (const a of [-1, 1]) for (const b of [-1, 1]) {
    lathe(out, 'paint', f.xz(a * 1.98, b * 1.98), [[1.3, 0.09, 0.09], [4.15, 0.09, 0.09]], pick(detail, 4, 4, 4, 6), BLACK, { capTop: false, rotation: Math.PI / 4 });
    if (detail === 3) box(out, 'stone', frame(...f.xz(a * 1.98, b * 1.98), 0), [-0.17, 1.3, -0.17], [0.17, 1.62, 0.17], STONE);
  }
  if (detail > 1) around(f, 1.45, 1.45).forEach((s, q) => {
    const w = s.length;
    // Corner piers of grey stone, the frieze and base, and the carved middle panel; a gilded door to the south.
    for (const [a, b] of [[-0.06, 0.34], [w - 0.34, w + 0.06]]) {
      for (const [y0, y1, d, k] of [[1.9, 2.5, 0.16, 0.1], [2.5, 3.6, 0.08, 0], [3.6, 3.86, 0.15, 0.08]]) quad3(out, f, s, a - (a < 1 ? 0 : k), b + (a < 1 ? k : 0), y0, y1, d, STONE);
    }
    quad3(out, f, s, 0.3, w - 0.3, 3.86, 4.14, 0.07, STONE);
    quad3(out, f, s, 0.3, w - 0.3, 1.9, 2.12, 0.1, DARK);
    if (q === 0) {
      quad3(out, f, s, w / 2 - 0.52, w / 2 + 0.52, 1.9, 3.7, 0.12, STONE);
      quad3(out, f, s, w / 2 - 0.3, w / 2 + 0.3, 1.95, 3.45, 0.18, GILT, 'paint');
      if (detail === 3) quad3(out, f, s, w / 2 - 0.02, w / 2 + 0.02, 1.95, 3.45, 0.21, WOOD, 'paint');
    } else {
      quad3(out, f, s, w / 2 - 0.3, w / 2 + 0.3, 2.1, 3.7, 0.1, STONE);
      if (detail === 3) {
        quad3(out, f, s, w / 2 - 0.46, w / 2 + 0.46, 2.1, 2.5, 0.16, STONE);
        quad3(out, f, s, w / 2 - 0.16, w / 2 + 0.16, 2.62, 3.45, 0.15, DARK);
        quad3(out, f, s, w / 2 - 0.4, w / 2 + 0.4, 3.5, 3.66, 0.15, STONE);
      }
    }
    if (detail === 3) for (const u of [0.45, w - 0.45]) {
      const c = s.f.p(...s.q(u, 2.32, 0.16));
      blob(out, 'stone', c, [0.2, 0.26, 0.2], STONE, { seg: 6, lat: 4 });
    }
  });
  stack(out, f, ELEVEN, detail, 0.24);
}
/** A flat panel standing out from a wall, with its edges. */
function quad3(out, f, s, a, b, y0, y1, d, color, slot = 'stone') {
  quad(out, slot, f, s.q(a, y0, d), s.q(b, y0, d), s.q(b, y1, d), s.q(a, y1, d), color);
  quad(out, slot, f, s.q(a, y1, d), s.q(b, y1, d), s.q(b, y1, 0), s.q(a, y1, 0), color);
  quad(out, slot, f, s.q(b, y0, d), s.q(b, y0, 0), s.q(b, y1, 0), s.q(b, y1, d), color);
  quad(out, slot, f, s.q(a, y0, 0), s.q(a, y0, d), s.q(a, y1, d), s.q(a, y1, 0), color);
  quad(out, slot, f, s.q(a, y0, 0), s.q(b, y0, 0), s.q(b, y0, d), s.q(a, y0, d), color);
}

/** The pavilion in the south-east corner: boarded below at the back, open above. */
function pavilion(out, detail) {
  const f = frame(3.75, 4.2, 0);
  cap(out, f, { hx: 1.85, hz: 2.1, tx: 0.16, tz: 0.72, yE: 4.55, yT: 5.85, low: 4.12, lift: 0.1, closed: true, seat: 0.76 }, detail, 90);
  if (!detail) { box(out, 'paint', f, [-0.8, 0.4, -1.5], [0.8, 4.2, 1.5], WOOD, { top: false }); return; }
  fascia(out, f, 1.45, 4.08, detail, 1.66);
  box(out, 'stone', f, [-0.98, 0.3, -1.7], [0.98, 1.7, 1.7], STONE);
  box(out, 'paint', f, [-0.76, 1.6, 0], [0.76, 3.1, 1.5], BOARD);
  if (detail < 2) { box(out, 'paint', f, [-0.76, 3.1, -1.5], [0.76, 4.1, 1.5], WOOD, { top: false }); box(out, 'paint', f, [-0.76, 1.6, -1.5], [-0.6, 3.1, -1.34], WOOD); box(out, 'paint', f, [0.6, 1.6, -1.5], [0.76, 3.1, -1.34], WOOD); return; }
  for (const a of [-1, 1]) for (const b of [-1, 1]) lathe(out, 'paint', f.xz(a * 0.78, b * 1.53), [[1.6, 0.1, 0.1], [4.15, 0.1, 0.1]], 4, BOARD, { capTop: false, rotation: Math.PI / 4 });
  box(out, 'paint', f, [-0.95, 3.08, -1.72], [0.95, 3.2, 1.72], BOARD, { bottom: true });
  box(out, 'paint', f, [0.62, 3.2, -1.45], [0.74, 3.75, 1.45], WOOD);
  box(out, 'paint', f, [-0.7, 3.2, 1.36], [0.7, 4, 1.48], WOOD);
  if (detail === 3) for (let i = 0; i < 7; i++) box(out, 'paint', f, [0.6, 3.7, -1.35 + i * 0.4], [0.76, 3.86 + 0.12 * (i % 2), -1.12 + i * 0.4], WOOD);
  // The carved ridge.
  const [x, z] = f.xz(0, 0);
  box(out, 'stone', f, [-0.14, 5.72, -0.62], [0.14, 5.95, 0.62], MOSS);
  for (const [d, h] of detail === 3 ? [[-0.55, 0.5], [-0.2, 0.32], [0.15, 0.36], [0.5, 0.55]] : [[-0.5, 0.5], [0.5, 0.5]]) lathe(out, 'stone', [x, z + d], [[5.9, 0.15, 0.13], [5.9 + h * 0.5, 0.17, 0.15], [5.9 + h, 0, 0]], 4, MOSS);
}

/** The open shrine under the three roofs. */
function shrine3(out, detail) {
  const f = frame(23.55, 1, 0);
  box(out, 'stone', f, [-1.45, -0.2, -1.45], [1.45, 0.75, 1.45], STONE);
  if (detail > 1) for (const [r, y0, y1, c] of [[1.12, 0.7, 1, DARK], [0.98, 1, 1.22, STONE], [1.06, 1.2, 1.36, DARK]]) box(out, 'stone', f, [-r, y0, -r], [r, y1, r], c, { bottom: y0 > 1.1 });
  else box(out, 'stone', f, [-1.05, 0.7, -1.05], [1.05, 1.36, 1.05], DARK);
  box(out, 'paint', f, [-0.68, 1.3, -0.68], [0.68, 2.86, 0.68], WOOD, { top: false });
  if (detail > 1) for (const s of around(f, 0.68, 0.68)) {
    quad3(out, f, s, 0.02, s.length - 0.02, 1.36, 1.95, 0.06, YELLOW, 'paint');
    quad3(out, f, s, 0.4, s.length - 0.4, 1.95, 2.55, 0.05, RED, 'paint');
  }
  if (detail) for (const a of [-1, 1]) for (const b of [-1, 1]) lathe(out, 'paint', f.xz(a * 1.02, b * 1.02), [[0.7, 0.07, 0.07], [2.86, 0.07, 0.07]], 4, WOOD, { capTop: false, rotation: Math.PI / 4 });
  stack(out, f, THREE, detail, 0.12);
}

function court(out, c, gates, posts, detail, brick, r) {
  const f = frame(c.x, c.z, 0),
    P = [[-1, 1], [1, 1], [1, -1], [-1, -1]].map(([a, b]) => [c.x + a * c.hx, c.z + b * c.hz]);
  box(out, 'stone', f, [-c.hx, -2.2, -c.hz], [c.hx, c.y0 + 0.36, c.hz], DARK);
  P.forEach((a, q) => {
    const b = P[(q + 1) % 4], L = Math.hypot(b[0] - a[0], b[1] - a[1]), at = (u) => [a[0] + ((b[0] - a[0]) * u) / L, a[1] + ((b[1] - a[1]) * u) / L], g = gates[q];
    if (g) {
      const m = L / 2 + g.off, w = g.gap + g.W * 0.7;
      run(out, a, at(m - w), c.y0, c.y1, detail, brick);
      run(out, at(m + w), b, c.y0, c.y1, detail, brick);
      gate(out, ...at(m), [[0, 1], [1, 0], [0, -1], [-1, 0]][q], g, detail, brick);
    } else run(out, a, b, c.y0, c.y1, detail, brick);
    pillar(out, ...a, c.y0 - 0.1, c.y1 + 0.14, brick ? 0.95 : 0.8, r, detail, brick);
    if (posts[q] && detail) pillar(out, ...at(L * posts[q]), c.y0 - 0.1, c.y1 + 0.14, brick ? 0.95 : 0.8, r, detail, brick);
  });
}

function build(out, detail) {
  bed(out, ISLET.slice().reverse(), [COURT.hx, COURT.hz, COURT.x, COURT.z], 0.45, detail, 1);
  bed(out, LEDGE.slice().reverse(), [SMALL.hx, SMALL.hz, SMALL.x, SMALL.z], 0.2, detail, 5);
  court(out, COURT, [{ gap: 0.5, W: 1.3, D: 1.15, y0: 0.5, H: 4.1, steps: 3, off: -0.12 }, null, null, null], [0, 0.52, 0.52, 0.5], detail, true, 0.3);
  const g = { gap: 0.48, W: 1.32, D: 1.05, y0: 0.1, H: 3.5, steps: 1, off: 0 };
  court(out, SMALL, [{ ...g, off: -1 }, g, { ...g, off: -0.7 }, g], [0, 0, 0, 0], detail, false, 0.29);
  shrine(out, detail);
  pavilion(out, detail);
  shrine3(out, detail);
  if (detail < 2) return;
  bush(out, 2.4, 0.7, -3.6, 1.15, detail === 3 ? 9 : 5, detail, 1, 0.3);
  bush(out, 27.4, 0.5, 4.9, 1.1, detail === 3 ? 9 : 5, detail, 4, 1.3);
  frog(out, -10.6, 9.4, [-0.5, 1], detail);
  frog(out, -12.6, 1, [-1, 0.1], detail);
  const f = frame(23.55, 1, 0);
  umbrella(out, f, -1.6, 2.1, 0.5, 0.62, YELLOW, detail);
  umbrella(out, f, 2.3, 1.4, 0.5, 0.62, YELLOW, detail);
  umbrella(out, f, -2.6, 0.4, 0.5, 0.45, WHITE, detail);
  if (detail < 3) return;
  // A guardian figure on its pedestal at the water's edge to the east.
  const k = frame(8, 0.4, 0, [1, 0]);
  box(out, 'stone', k, [-0.42, 0.2, -0.42], [0.42, 1.05, 0.42], MOSS);
  box(out, 'stone', k, [-0.5, 1.05, -0.5], [0.5, 1.2, 0.5], STONE, { bottom: true });
  const p = (a, b, d) => k.p(a, b, d);
  blob(out, 'stone', p(0, 1.6, 0), [0.4, 0.45, 0.34], MOSS, { seg: 8, lat: 5 });
  blob(out, 'stone', p(0, 2.18, 0.04), [0.26, 0.3, 0.26], STONE, { seg: 8, lat: 5 });
  for (const s of [-1, 1]) blob(out, 'stone', p(s * 0.36, 1.7, 0.14), [0.14, 0.34, 0.16], MOSS, { seg: 6, lat: 4 });
}

/** Far away: the beds, the walls, the bodies and every roof as a plain pyramid. */
function skyline(out) {
  bed(out, ISLET.slice().reverse(), [], 0.45, 0, 1);
  bed(out, LEDGE.slice().reverse(), [], 0.2, 0, 5);
  for (const [c, color] of [[COURT, PANEL], [SMALL, MOSS]]) box(out, 'stone', frame(c.x, c.z, 0), [-c.hx, -0.2, -c.hz], [c.hx, c.y1 - 0.15, c.hz], color, { topColor: DARK });
  const f = frame(-1.33, -0.61, 0);
  box(out, 'paint', f, [-1.45, 1.3, -1.45], [1.45, 4.5, 1.45], ORANGE, { top: false });
  stack(out, f, ELEVEN, 0, 0);
  pavilion(out, 0);
  const g = frame(23.55, 1, 0);
  box(out, 'paint', g, [-0.68, 1, -0.68], [0.68, 3, 0.68], WOOD, { top: false });
  stack(out, g, THREE, 0, 0);
  for (const [x, z, way, y, H] of [[-1.49, 6.28, [0, 1], 0.5, 4.1], [22.2, 7.2, [0, 1], 0.1, 3.5], [23.9, -4.4, [0, 1], 0.1, 3.5], [17.3, 1.4, [1, 0], 0.1, 3.5], [29.1, 1.4, [1, 0], 0.1, 3.5]]) {
    const k = frame(x, z, 0, way);
    for (const d of [-1, 1]) half(out, k, d, 0.5, 1.2, 0.9, y, H, 0, false);
  }
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['stone', 'leaf', 'thatch', 'paint'] });
export const raw = {
  skyline,
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
