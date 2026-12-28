/**
 * Rideau Hall, Ottawa: the gray limestone residence of the governor general of Canada. The front of 1913-14 with its great pediment and the
 * royal arms, the arched porch and the Fountain of Hope before it; the ballroom of 1873 on the north and the Tent Room of 1878 on the
 * south; behind them the long house grown from Thomas McKay's villa of 1838, with its round tower, the Minto wing, offices and greenhouses.
 *
 * Frame (footprint.json): the origin is the middle of the mapped house, +Z is the front (west, turned 17 degrees to the north), +X runs
 * along it to the south. Heights are those of the public lidar survey of 2020 over the paving before the porch, Y = 0.
 */

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.93 },
  trim: { slot: 'trim', graph: 'stone_limestone', roughness: 0.88 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.6 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.2 },
  paint: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.8 },
};
const STONE = rgb('a8a5a0'),
  PALE = rgb('b6b3ac'),
  COPPER = rgb('7d9c92'),
  BROWN = rgb('65605a'),
  SLATE = rgb('6d7376'),
  FLAT = rgb('84837f'),
  EAVE = rgb('4b4440'),
  GLASS = rgb('36434a'),
  SASH = rgb('e4e4df'),
  WHITE = rgb('e6e4dc'),
  DOOR = rgb('5e1f1c'),
  DARK = rgb('2a2c2d'),
  ASPHALT = rgb('8b8a87'),
  PAVE = rgb('a8a49c'),
  GRANITE = rgb('8f8c88'),
  WATER = rgb('4a7f8c'),
  FOAM = rgb('dfe9ec'),
  RED = rgb('c0281f'),
  BRICK = rgb('8d6a58');
const OVER = ['glass'];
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
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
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

/**
 * A wall from u0 to u1 with rows of windows let into it: `us` their middles, `rows` [low, top] from the ground up, each with its own
 * middles and half width when it has them.
 */
function windowed(out, F, u0, u1, y0, y1, us, half, rows, detail, { slot = 'stone', color = STONE, glass = GLASS, bar = SASH, trim = PALE, deep = 0.35, sill = 0.14, bars = [1, 1] } = {}) {
  if (detail < 2) {
    flat(out, slot, F, u0, u1, y0, y1, 0, color);
    for (const [a, b, own = us, w = half] of rows)
      if (!own.length) continue;
      else if (detail || own.length < 3) for (const u of own) flat(out, 'glass', F, u - w, u + w, a, b, detail ? 0.1 : 0.3, glass);
      else flat(out, 'glass', F, own[0] - w, own.at(-1) + w, a + (b - a) * 0.28, b - (b - a) * 0.28, 0.3, glass);
    return;
  }
  let y = y0;
  for (const [a, b, own = us, w = half] of rows) {
    if (!own.length) continue;
    flat(out, slot, F, u0, u1, y, a, 0, color);
    y = b;
    const edges = [u0, ...own.flatMap((u) => [u - w, u + w]), u1];
    for (let i = 0; i < edges.length; i += 2) flat(out, slot, F, edges[i], edges[i + 1], a, b, 0, color);
    for (const u of own) {
      const l = u - w,
        r = u + w;
      flat(out, 'glass', F, l, r, a, b, -deep, glass);
      quad4(out, slot, F.P(l, a, 0), F.P(l, a, -deep), F.P(l, b, -deep), F.P(l, b, 0), color);
      quad4(out, slot, F.P(r, a, -deep), F.P(r, a, 0), F.P(r, b, 0), F.P(r, b, -deep), color);
      quad4(out, slot, F.P(l, a, 0), F.P(r, a, 0), F.P(r, a, -deep), F.P(l, a, -deep), color);
      quad4(out, slot, F.P(l, b, -deep), F.P(r, b, -deep), F.P(r, b, 0), F.P(l, b, 0), color);
      if (detail < 3) continue;
      const [nx, ny] = bars;
      for (let i = 1; i <= nx; i++) flat(out, 'paint', F, l + ((r - l) * i) / (nx + 1) - 0.04, l + ((r - l) * i) / (nx + 1) + 0.04, a, b, -deep + 0.06, bar);
      for (let i = 1; i <= ny; i++) flat(out, 'paint', F, l, r, a + ((b - a) * i) / (ny + 1) - 0.05, a + ((b - a) * i) / (ny + 1) + 0.05, -deep + 0.09, bar);
      if (sill) course(out, F, l - 0.12, r + 0.12, a - 0.2, a, sill, trim);
    }
  }
  flat(out, slot, F, u0, u1, y, y1, 0, color);
}
/** `n` middles spread evenly from a to b. */
const spread = (a, b, n) => Array.from({ length: n }, (_, i) => a + ((b - a) * (i + 0.5)) / n);
/** The four walls of a block [x0, z0, x1, z1], each a facade with u from its left corner, and its width. */
const sides = ([x0, z0, x1, z1]) => ({ s: [facade([x0, z1], [1, 0]), x1 - x0], n: [facade([x1, z0], [-1, 0]), x1 - x0], e: [facade([x1, z1], [0, -1]), z1 - z0], w: [facade([x0, z0], [0, 1]), z1 - z0] });

const FOOT = -2.2,
  AXIS = 7.3; // the middle of the front

/** A chimney of stone with its cap and pots. */
function chimney(out, x, z, w, d, y0, y1, detail) {
  if (detail < 1) return;
  abox(out, 'stone', [x - w, y0, z - d], [x + w, y1, z + d], STONE, { bottom: false });
  if (detail > 1) abox(out, 'trim', [x - w - 0.15, y1 - 0.45, z - d - 0.15], [x + w + 0.15, y1 - 0.15, z + d + 0.15], PALE);
  if (detail > 2) for (const s of [-0.5, 0.5]) lathe(out, 'paint', [x + (w > d ? s * w : 0), z + (w > d ? 0 : s * d)], [[y1, 0.2, 0.2], [y1 + 0.6, 0.16, 0.16]], 8, BRICK);
}
/** A plain block of the house: four walls with rows of sashes, a cornice and a low hipped roof (or a flat one). */
function block(out, box, eave, top, ridge, color, detail, { rows = [[1, 3.3], [5.4, 7.5]], step = 4.4, on = 'nesw', half = 0.6, foot = FOOT, lip = 0.45 } = {}) {
  const S = sides(box);
  for (const k of 'nesw') {
    const [F, w] = S[k];
    if (!on.includes(k)) {
      flat(out, 'stone', F, 0, w, foot, eave, 0, STONE);
      continue;
    }
    windowed(out, F, 0, w, foot, eave, spread(0.6, w - 0.6, Math.max(1, Math.round((w - 1.2) / step))), half, rows, detail);
    if (detail > 0) course(out, F, -lip, w + lip, eave - 0.5, eave, lip);
    if (detail > 1) course(out, F, -0.1, w + 0.1, foot, 0.2, 0.12);
  }
  const [x0, z0, x1, z1] = box,
    g = detail > 0 ? lip + 0.1 : 0;
  hip(out, 'roof', [x0 - g, z0 - g, x1 + g, z1 + g], eave, ridge, top, color);
}

/** The front block: a plain stone face of three storeys under a pediment the width of the house. */
function front(out, detail) {
  const W = 14.7,
    Z = 72.3,
    F = facade([AXIS, Z], [1, 0]),
    TOP = 13.2,
    APEX = 18.4,
    cols = [-10.5, -5.8, 5.8, 10.5];
  windowed(out, F, -W, W, FOOT, TOP, cols, 0.66, [[2.1, 4.1], [6.3, 8], [10.7, 12.2, [-10.5, -5.8, -1.1, 1.1, 5.8, 10.5]]], detail);
  const S = sides([AXIS - W, 57, AXIS + W, Z]);
  windowed(out, S.w[0], 0, Z - 57, FOOT, TOP, [], 0.66, [[2.1, 4.1, [12]], [6.3, 8, [12]], [11, 12.4, [3, 7.5, 12]]], detail);
  windowed(out, S.e[0], 0, 9.3, FOOT, TOP, [], 0.66, [[11, 12.4, [2.4, 5.4]]], detail);
  // The south side steps back behind the Tent Room.
  flat(out, 'stone', facade([22, 63], [-1, 0]), 0, 6, 5, 14.3, 0, STONE);
  windowed(out, facade([16, 63], [0, -1]), 0, 13, 5, TOP, [3, 7, 11], 0.6, [[8.6, 10.4]], detail);
  // The gable roof behind the pediment, down to both sides, and the back gable.
  const R = (x) => TOP + ((APEX - TOP) * (W - Math.abs(x - AXIS))) / W;
  const roofTo = (xa, xb, za, zb) => {
    const p = [[xa, R(xa), zb], [xb, R(xb), zb], [xb, R(xb), za], [xa, R(xa), za]];
    quad4(out, 'roof', ...p, SLATE);
  };
  roofTo(AXIS - W - 0.5, AXIS, 57, Z);
  roofTo(AXIS, 16, 57, Z);
  roofTo(16, AXIS + W + 0.5, 63, Z);
  const B = facade([AXIS, 57], [-1, 0]);
  fan(out, 'stone', [B.P(-8.7, TOP - 2, 0), B.P(W, TOP - 2, 0), B.P(W, TOP, 0), B.P(0, APEX, 0), B.P(-8.7, R(16), 0)], STONE);
  tri(out, 'stone', [16, TOP - 0.1, 63], [16, TOP - 0.1, 57], [16, R(16), 57], STONE);
  tri(out, 'stone', [16, TOP - 0.1, 63], [16, R(16), 57], [16, R(16), 63], STONE);
  if (detail < 1) {
    gable(out, F, 0, W, TOP, APEX - TOP, 0.3, PALE, 'trim', -0.4);
    return;
  }
  // Cornices, pilasters between the bays, pediments over the lower windows.
  course(out, F, -W - 0.2, W + 0.2, 9.4, 9.9, 0.45);
  course(out, F, -W - 0.6, W + 0.6, TOP - 0.5, TOP + 0.1, 0.8);
  pediment(out, F, 0, W + 0.7, TOP + 0.1, APEX - TOP + 0.1, { d: -0.2, out: 1, back: -1, h: 0.55, color: PALE, field: STONE }, detail);
  if (detail < 2) return;
  course(out, F, -W - 0.15, W + 0.15, 5.45, 5.7, 0.16);
  course(out, F, -W - 0.15, W + 0.15, 8.75, 9, 0.14);
  course(out, F, -W - 0.15, W + 0.15, FOOT, 1.1, 0.18);
  course(out, F, -W - 0.1, W + 0.1, 12.45, 12.7, 0.14);
  for (const u of [-W + 0.7, -8.15, -3.4, 3.4, 8.15, W - 0.7]) {
    const w = Math.abs(u) > 13 ? 0.7 : 0.42;
    fbox(out, 'stone', F, u - w, u + w, 5.7, 8.75, 0, 0.12, STONE);
    fbox(out, 'stone', F, u - w, u + w, 9.9, 12.45, 0, 0.12, STONE);
    fbox(out, 'stone', F, u - w - 0.1, u + w + 0.1, 1.1, 5.45, 0, 0.08, STONE);
  }
  for (const u of cols) {
    fbox(out, 'trim', F, u - 1, u + 1, 4.4, 4.58, 0, 0.35, PALE, { bottom: true });
    gable(out, F, u, 1.05, 4.58, 0.6, 0.35, PALE);
    fbox(out, 'trim', F, u - 0.9, u + 0.9, 8.2, 8.4, 0, 0.2, PALE, { bottom: true });
    if (detail > 2) fbox(out, 'paint', F, u - 0.5, u + 0.5, 0.35, 0.85, 0, 0.2, DARK);
  }
  arms(out, F, detail);
  // The flag of the governor general stands on the ridge.
  lathe(out, 'paint', [AXIS, 68], [[APEX - 0.6, 0.12, 0.12], [27.4, 0.07, 0.07]], 6, WHITE);
  flag(out, [AXIS, 68], 25.2, 3, [0.5, 0.86], detail);
}
/** A Canadian flag at the top of its pole, blowing towards `d` ([x, z]). */
function flag(out, [x, z], y, w, d, detail) {
  const h = w / 2;
  let from = 0;
  for (const [to, c] of [[0.25, RED], [0.75, WHITE], [1, RED]]) {
    const at = (t, v) => [x + d[0] * w * t + d[1] * 0.18 * Math.sin(t * 5), v - 0.12 * w * t, z + d[1] * w * t - d[0] * 0.18 * Math.sin(t * 5)];
    const n = 2;
    for (let i = 0; i < n; i++) {
      const p = from + ((to - from) * i) / n,
        q = from + ((to - from) * (i + 1)) / n;
      quad4(out, 'paint', at(p, y), at(q, y), at(q, y + h), at(p, y + h), c);
      quad4(out, 'paint', at(q, y), at(p, y), at(p, y + h), at(q, y + h), c);
    }
    from = to;
  }
  if (detail < 3) return;
  const leaf = [[0, -0.42], [0.05, -0.18], [0.3, -0.2], [0.24, -0.08], [0.44, 0.1], [0.32, 0.14], [0.36, 0.28], [0.18, 0.2], [0.2, 0.36], [0.1, 0.3], [0, 0.46]];
  const t = (v) => 0.5 + v * 0.42;
  for (const side of [1, -1])
    for (let i = 0; i + 1 < leaf.length; i++) {
      const at = ([a, b], o) => [x + d[0] * w * t(a) + d[1] * (0.18 * Math.sin(t(a) * 5) + o), y + h * (0.5 + b) - 0.12 * w * t(a), z + d[1] * w * t(a) - d[0] * (0.18 * Math.sin(t(a) * 5) + o)];
      for (const m of [1, -1]) {
        const [p, q, r] = [at([0, 0], side * 0.02), at([leaf[i][0] * m, leaf[i][1]], side * 0.02), at([leaf[i + 1][0] * m, leaf[i + 1][1]], side * 0.02)];
        if (side * m > 0) tri(out, 'paint', p, r, q, RED);
        else tri(out, 'paint', p, q, r, RED);
      }
    }
}
/** The royal arms in the pediment: a crowned shield between lion and unicorn over scrolls, in low relief. */
function arms(out, F, detail) {
  const n = detail > 2 ? 10 : 6,
    m = detail > 2 ? 6 : 4;
  const lump = (u, y, ru, ry, d = 0.35) => {
    const [x, Y, z] = F.P(u, y, -0.25);
    ball(out, 'trim', [x, Y, z], [ru, ry, d], n, m, PALE);
  };
  const bar = (a, b, r, s = r) => limb(out, 'trim', F.P(a[0], a[1], -0.05), F.P(b[0], b[1], -0.05), r, s, detail > 2 ? 6 : 4, PALE);
  lump(0, 15.1, 0.95, 1.15, 0.45);
  lump(0, 16.45, 0.5, 0.4);
  if (detail > 2) for (const u of [-0.35, 0, 0.35]) lump(u, 16.9, 0.16, 0.2, 0.25);
  for (const s of [-1, 1]) {
    // Body, chest and head, fore legs to the shield, hind legs and tail.
    lump(s * 2.35, 14.9, 0.85, 0.5);
    lump(s * 1.75, 15.4, 0.5, 0.65);
    lump(s * 1.7, 16.1, 0.36, 0.36);
    bar([s * 1.6, 15.5], [s * 0.9, 15.8], 0.16);
    bar([s * 1.6, 15.1], [s * 0.95, 14.8], 0.16);
    bar([s * 2.8, 14.8], [s * 2.5, 14.1], 0.22, 0.14);
    bar([s * 3, 14.9], [s * 3.3, 14.1], 0.22, 0.14);
    if (detail > 2) {
      bar([s * 3.1, 15.1], [s * 3.9, 15.4], 0.09);
      bar([s * 3.9, 15.4], [s * 3.6, 16], 0.09);
      if (s > 0) bar([1.6, 16.4], [1.25, 17], 0.08, 0.01);
    }
    // Scrollwork to the corners: foliage curls with a flower in each.
    for (const [u, y, r] of [[4.7, 14.65, 0.8], [6.5, 14.4, 0.62], [8.1, 14.2, 0.45]]) {
      lump(s * u, y, r * 0.4, r * 0.4, 0.3);
      if (detail < 3) continue;
      for (let i = 0; i < 7; i++) {
        const at = (k) => [s * u + r * (1 - k * 0.05) * Math.cos(k * 0.8) * s, y + r * (1 - k * 0.05) * Math.sin(k * 0.8)];
        bar(at(i), at(i + 1), 0.13, 0.11);
      }
    }
    bar([s * 1, 13.8], [s * 10.5, 13.8], 0.17, 0.08);
  }
}

/** The arched porch over the door, with the arms of Canada on its front. */
function porch(out, detail) {
  const [x0, x1, z0, z1] = [4.05, 9.5, 72.3, 78],
    top = 6.4;
  if (detail < 1) {
    abox(out, 'stone', [x0, FOOT, z0], [x1, 7.3, z1], STONE, { bottom: false });
    flat(out, 'glass', facade([x0, z1], [1, 0]), 1, 4.4, 0, 4.8, 0.3, DARK);
    return;
  }
  const n = [2, 6, 8, 16][detail];
  for (const [F, w, h] of [[facade([x0, z1], [1, 0]), x1 - x0, 1.75], [facade([x0, z0], [0, 1]), z1 - z0, 1.6], [facade([x1, z1], [0, -1]), z1 - z0, 1.6]]) {
    slab(out, 'stone', F, FOOT, [[0, top], [w, top]], [headed(w / 2, h, 0.06, 3.4, n)], -0.8, 0, { color: STONE, ends: false });
    fbox(out, 'trim', F, -0.25, w + 0.25, top - 0.35, top, 0, 0.25, PALE, { bottom: true });
    if (detail < 2) continue;
    band(out, 'trim', F, arch({ u: w / 2, half: h, low: 3.4, spring: 3.401, round: true }, detail > 2 ? 8 : 4), arch({ u: w / 2, half: h + 0.35, low: 3.4, spring: 3.401, round: true }, detail > 2 ? 8 : 4), 0.1, PALE);
    for (const u of [0.42, w - 0.42]) {
      fbox(out, 'stone', F, u - 0.42, u + 0.42, FOOT, 3.1, 0, 0.28, STONE);
      fbox(out, 'trim', F, u - 0.5, u + 0.5, 3.1, 3.4, 0, 0.36, PALE, { bottom: true });
      fbox(out, 'trim', F, u - 0.52, u + 0.52, FOOT, 0.7, 0, 0.4, PALE);
    }
  }
  abox(out, 'paint', [x0 - 0.35, top + 0.3, z0], [x1 + 0.35, 6.95, z1 + 0.35], EAVE);
  abox(out, 'trim', [x0 - 0.15, top, z0], [x1 + 0.15, top + 0.3, z1 + 0.15], PALE);
  abox(out, 'trim', [x0, 7, z0], [x1, 7.3, z1], PALE, { bottom: false, topSlot: 'roof', topColor: SLATE });
  quad4(out, 'paint', [x0 + 0.8, top - 0.6, z0], [x1 - 0.8, top - 0.6, z0], [x1 - 0.8, top - 0.6, z1 - 0.8], [x0 + 0.8, top - 0.6, z1 - 0.8], PAVE);
  const D = facade([AXIS, z0], [1, 0]);
  if (detail > 1) {
    fbox(out, 'paint', D, -1.45, 0.35, 0, 2.5, 0, 0.12, DOOR);
    flat(out, 'glass', D, -1.45, 0.35, 2.6, 3.7, 0.06, GLASS);
    const S = facade([x0, z1], [1, 0]);
    lathe(out, 'trim', [(x0 + x1) / 2, z1 + 0.1], [[5.2, 0, 0], [5.7, 0.5, 0.25], [6.5, 0.62, 0.3], [7.4, 0.62, 0.3], [7.5, 0.5, 0.2]], 8, PALE);
    if (detail > 2) for (const u of [0.75, 4.7]) ball(out, 'trim', S.P(u, 6.9, 0.1), [0.3, 0.35, 0.25], 6, 4, PALE);
  }
}

/** The two halls beside the front, one tall storey of arched windows under a broad dark eave: the ballroom and the Tent Room. */
function hall(out, box, ridge, us, color, detail, backs) {
  const S = sides(box),
    E = 9.8;
  for (const k of 'nesw') {
    const [F, w] = S[k];
    if (k !== 's') windowed(out, F, 0, w, FOOT, E, backs[k] ?? [], 0.75, [[2.6, 6.2]], detail, { bars: [1, 3] });
    else if (detail < 2) {
      flat(out, 'stone', F, 0, w, FOOT, E, 0, STONE);
      if (detail) for (const u of us) pane(out, 'glass', F, arch({ u, half: 0.8, low: 2.3, spring: 5.7, round: true }, 2), 0.1, GLASS);
      else flat(out, 'glass', F, us[0] - 0.8, us.at(-1) + 0.8, 3.4, 5.4, 0.3, GLASS);
    } else {
      slab(out, 'stone', F, FOOT, [[0, E], [w, E]], us.map((u) => headed(u, 0.8, 2.3, 5.7, detail > 2 ? 10 : 6)), -0.35, 0, { color: STONE, rear: false, ends: false });
      for (const u of us) {
        const st = detail > 2 ? 5 : 3;
        pane(out, 'glass', F, arch({ u, half: 0.8, low: 2.3, spring: 5.7, round: true }, st), -0.3, GLASS);
        band(out, 'trim', F, arch({ u, half: 0.8, low: 2.3, spring: 5.7, round: true }, st), arch({ u, half: 1.05, low: 2.3, spring: 5.7, round: true }, st), 0.05, PALE);
        course(out, F, u - 1.15, u + 1.15, 2.05, 2.3, 0.2);
        if (detail < 3) continue;
        for (const m of [-0.27, 0.27]) flat(out, 'paint', F, u + m - 0.035, u + m + 0.035, 2.3, 6.4, -0.24, SASH);
        for (const y of [3.4, 4.5, 5.7]) flat(out, 'paint', F, u - 0.8, u + 0.8, y - 0.04, y + 0.04, -0.21, SASH);
        fbox(out, 'paint', F, u - 0.45, u + 0.45, 0.2, 0.7, 0, 0.15, DARK);
      }
    }
    if (detail > 1) course(out, F, -0.1, w + 0.1, FOOT, 1, 0.15);
  }
  const [x0, z0, x1, z1] = box,
    g = 0.75;
  if (detail > 0) abox(out, 'paint', [x0 - g, E, z0 - g], [x1 + g, 10.6, z1 + g], EAVE);
  hip(out, 'roof', [x0 - g, z0 - g, x1 + g, z1 + g], detail > 0 ? 10.6 : E, ridge, 13.9, color);
}

/** Everything behind the front, as it grew: the long house with its chimneys, dining and Minto wings, tower, offices and the south gallery. */
function house(out, detail) {
  const two = [[0.6, 3], [5, 7.2]];
  // Between the front and the old house.
  block(out, [-8.6, 46, 16, 57], 10.2, 13.2, [-4, 50, 12.6, 56.9], FLAT, detail, { on: 'n' });
  // The long house over the garden.
  block(out, [-5.4, 8.2, 14.7, 48], 10.2, 13.4, [3.5, 12, 6.5, 45], SLATE, detail, { rows: two, on: 'ew', step: 4.2 });
  // Dining wing, kitchens and offices on the north.
  block(out, [-24.6, 31.6, -5, 45], 9.6, 13.1, [-20, 37.6, -4, 39], SLATE, detail, { rows: two, on: 'w', step: 4.4 });
  block(out, [-28.6, 21.2, -5.4, 31.7], 6.3, 6.6, [-27, 22.6, -6, 31.6], FLAT, detail, { rows: [[1.2, 3.6]], on: 'nw' });
  block(out, [-28.6, 31.6, -24.5, 51.2], 3.9, 4.1, [-28, 32, -24.6, 51], FLAT, detail, { rows: [[1, 2.6]], on: 'w', step: 3.6 });
  block(out, [-24.6, 44.9, -8.6, 51.2], 5.3, 5.5, [-24.5, 45, -8.7, 51.1], FLAT, detail, { rows: [[1, 2.6]], on: '' });
  // The rooms round the tower, and the Minto wing.
  block(out, [-7.7, -19.2, 6.8, 8.3], 9.9, 10.8, [-5, -16.6, 4.6, 6.4], FLAT, detail, { rows: two, on: 'new', step: 4.1 });
  block(out, [-25.4, -16, -7.6, 0.4], 9.9, 10.8, [-22.6, -13.4, -8, -2.2], FLAT, detail, { rows: two, on: 'nsw', step: 4 });
  block(out, [6.7, -0.2, 9.4, 8.3], 9.9, 10.6, [6.8, 0.4, 9, 7.6], FLAT, detail, { rows: two, on: '' });
  const T = [13.6, 2.9],
    n = [6, 10, 16, 24][detail],
    r = 5.6;
  lathe(out, 'stone', T, [[FOOT, r, r], [11.6, r, r]], n, STONE, { capTop: false });
  if (detail > 0) lathe(out, 'paint', T, [[11.3, r + 0.02, r + 0.02], [11.6, r + 0.6, r + 0.6], [12, r + 0.6, r + 0.6]], n, EAVE, { capTop: false });
  lathe(out, 'roof', T, [[detail > 0 ? 12 : 11.6, r + (detail > 0 ? 0.6 : 0), r + (detail > 0 ? 0.6 : 0)], [13.4, 0, 0]], n, SLATE);
  if (detail > 0)
    for (const a of detail > 1 ? [-60, -30, 0, 30, 60] : [-45, 0, 45]) {
      const q = (a * Math.PI) / 180,
        [c, s] = [Math.cos(q), Math.sin(q)],
        F = facade([T[0] + c * (r + 0.02), T[1] + s * (r + 0.02)], [s, -c]);
      for (const [y, Y] of [[0.8, 3.6], [6, 8.6]]) light(out, F, { u: 0, half: 0.55, low: y, top: Y, frame: 0.16, bars: [1, 1], d: 0.06 }, detail);
    }
  // The long gallery behind the Tent Room with its glazed verandah, and the wing of 2004 at the end.
  block(out, [16, 52.6, 47.6, 60], 6, 6.4, [17, 53.4, 46, 59.9], FLAT, detail, { rows: [[1.2, 4]], on: 'n', step: 4.4 });
  const V = [28.3, 47.8, 41.9, 52.7];
  abox(out, 'trim', [V[0], FOOT, V[1]], [V[2], 0.5, V[3]], PALE, { bottom: false });
  abox(out, 'glass', [V[0] + 0.15, 0.5, V[1] + 0.15], [V[2] - 0.15, 4.9, V[3]], GLASS, { bottom: false, top: false });
  abox(out, 'paint', [V[0] - 0.2, 4.9, V[1] - 0.2], [V[2] + 0.2, 5.8, V[3]], WHITE, { topSlot: 'roof', topColor: FLAT });
  if (detail > 1) {
    const S = sides(V);
    for (const [k, m] of [['n', 5], ['e', 2], ['w', 2]]) {
      const [F, w] = S[k];
      for (let i = 0; i <= m; i++) fbox(out, 'paint', F, Math.max(0, (w * i) / m - 0.22), Math.min(w, (w * i) / m + 0.22), 0.5, 4.9, -0.2, 0, WHITE);
      if (detail > 2) for (let i = 0; i < m; i++) for (const t of [1 / 3, 2 / 3]) flat(out, 'paint', F, (w * (i + t)) / m - 0.05, (w * (i + t)) / m + 0.05, 0.5, 4.9, -0.12, WHITE);
      if (detail > 2) flat(out, 'paint', F, 0, w, 3.6, 3.72, -0.1, WHITE);
    }
  }
  block(out, [47.4, 51.4, 57.4, 71], 8.2, 8.7, [48.4, 52.4, 56.4, 70], FLAT, detail, { rows: [[1.6, 5.4]], on: 'nes', step: 3.6, half: 0.9 });
  // The garden door under a white porch.
  if (detail > 0) {
    abox(out, 'trim', [14.7, FOOT, 35.8], [16.6, 0.1, 40.4], PALE, { bottom: false });
    abox(out, 'paint', [14.7, 3.5, 35.8], [16.6, 4.4, 40.4], WHITE, { topSlot: 'roof', topColor: EAVE });
    const F = facade([14.7, 40.4], [0, -1]);
    flat(out, 'glass', F, 1.3, 3.3, 0.1, 3.3, 0.1, GLASS);
    for (const z of [36.1, 37.4, 38.8, 40.1]) lathe(out, 'paint', [16.3, z], [[0.1, 0.18, 0.18], [3.5, 0.14, 0.14]], [4, 4, 6, 10][detail], WHITE);
  }
  for (const [x, z, w, d, y] of [[-1, 7.6, 0.7, 1, 15], [-1, 14.6, 1, 0.7, 14.9], [9.4, 17.4, 1, 0.8, 14.9], [-1.2, 23, 1, 0.7, 14.9], [9.6, 23.6, 1, 0.8, 14.9], [3.4, 28, 0.7, 0.7, 15], [-1.4, 36.2, 1.6, 1, 15.6], [9.6, 35.4, 1, 0.7, 14.9], [9.2, 43.6, 1, 0.8, 15.4], [12.2, 50.2, 1.4, 0.8, 15.6], [9.8, 8, 1, 0.8, 15], [-19.6, 33.6, 1, 0.8, 13.9], [-21, 43, 1, 0.8, 11.6], [-8.4, -8.4, 0.9, 0.7, 12.6], [-3.4, -0.6, 1, 0.8, 12.2], [5.4, -4.2, 0.8, 0.8, 12.2], [-16.2, 26.4, 1.3, 0.8, 10.1], [-7.4, 57.6, 1, 0.8, 15.4]]) chimney(out, x, z, w, d, y - 6, y, detail);
}

/** The low wing to the greenhouses on the east, and the greenhouses. */
function greenhouses(out, detail) {
  block(out, [-3.3, -49.4, 6.4, -19.2], 3, 3.7, [0, -46, 3, -20], FLAT, detail, { rows: [[-0.2, 1.6]], on: 'ew', step: 4.6 });
  const frame = (box, wall, top, along) => {
    const [x0, z0, x1, z1] = box,
      base = -0.5;
    abox(out, 'stone', [x0, FOOT, z0], [x1, base, z1], STONE, { bottom: false });
    abox(out, 'glass', [x0, base, z0], [x1, wall, z1], rgb('9fb6b8'), { bottom: false, top: false });
    const xm = (x0 + x1) / 2,
      zm = (z0 + z1) / 2,
      e = 0.8;
    hip(out, 'glass', box, wall, along === 'z' ? [xm, z0 + e, xm, z1 - e] : [x0 + e, zm, x1 - e, zm], top, rgb('a9bfc0'));
    if (detail < 2) return;
    const n = Math.round((z1 - z0) / (detail > 2 ? 1.6 : 4)),
      k = detail > 2 ? 0.05 : 0.09;
    for (const [F, w] of Object.values(sides(box))) {
      const m = Math.round(w / (detail > 2 ? 1.6 : 4));
      for (let i = 0; i <= m; i++) flat(out, 'paint', F, Math.max(0, (w * i) / m - k), Math.min(w, (w * i) / m + k), base, wall, 0.04, WHITE);
      fbox(out, 'paint', F, 0, w, wall - 0.15, wall + 0.05, 0, 0.1, WHITE, { bottom: true });
    }
    if (along !== 'z') return;
    for (let i = 1; i < n; i++) {
      const z = z0 + ((z1 - z0) * i) / n;
      if (z < z0 + e + 0.2 || z > z1 - e - 0.2) continue;
      for (const s of [-1, 1]) {
        const x = s > 0 ? x1 : x0,
          p = [[x, wall + 0.04, z + k], [x, wall + 0.04, z - k], [xm, top + 0.04, z - k], [xm, top + 0.04, z + k]];
        quad4(out, 'paint', ...(s > 0 ? p : p.reverse()), WHITE);
      }
    }
    abox(out, 'paint', [xm - 0.15, top - 0.1, z0 + e], [xm + 0.15, top + 0.15, z1 - e], WHITE, { bottom: false });
  };
  frame([-4.3, -64.2, 8.1, -49.4], 3.4, 6.2, 'z');
  frame([-2.3, -94, 7.4, -64.3], 1.8, 3.6, 'z');
  frame([-19.8, -66.2, -9.9, -32], 1.8, 4, 'z');
  block(out, [-19, -32, -3.3, -27], 2.6, 3, [-18.4, -31.4, -3.4, -27.6], FLAT, detail, { rows: [[-0.2, 1.4]], on: 's', step: 4 });
}

/** The forecourt: asphalt before the porch, the lamps, sentry boxes and flagpoles, and the Fountain of Hope on its round of paving. */
function forecourt(out, detail) {
  const lot = [[-28, 73.2], [-31, 75.6], [-26, 80.6], [-15, 87], [-9, 92], [-8.6, 98], [-6, 104.5], [19, 104.5], [22.4, 98], [22.6, 92], [26, 84], [30, 77.6], [30, 73.2], [22, 72.2], [-7.4, 72.2], [-7.4, 66.2], [-28, 66.2]];
  extrude(out, 'paint', lot, FOOT, 0.06, ASPHALT);
  const c = [6.5, 94];
  const round = (rows, color, slot = 'trim', o = {}, n = [8, 12, 24, 40][detail]) => lathe(out, slot, c, rows, n, color, o);
  round([[0, 9.6, 9.6], [0.12, 9.6, 9.6]], PAVE, 'paint');
  round([[0.1, 7.4, 7.4], [0.3, 7.4, 7.4]], PALE);
  round([[0.3, 6.8, 6.8], [0.8, 6.8, 6.8]], GRANITE);
  if (detail > 0) round([[0.8, 6.2, 6.2], [0.86, 0, 0]], WATER, 'glass');
  round([[0.8, 2.9, 2.9], [1.5, 3.1, 3.1]], GRANITE);
  round([[1.5, 2.8, 2.8], [1.55, 0, 0]], WATER, 'glass');
  round([[1.5, 0.7, 0.7], [2, 0.5, 0.5], [4.7, 0.05, 0.05]], FOAM, 'paint', {}, detail > 2 ? 10 : 6);
  if (detail < 2) return;
  // A coping of planters round the basin with a gap for the steps on both sides.
  for (let i = 0; i < 8; i++) {
    if (i % 4 === 2) continue;
    const q = (i * Math.PI) / 4,
      F = facade([c[0] + 7.35 * Math.cos(q), c[1] + 7.35 * Math.sin(q)], [Math.sin(q), -Math.cos(q)]);
    fbox(out, 'trim', F, -2.2, 2.2, 0, 1.15, -0.9, 0, GRANITE);
  }
  if (detail > 2)
    for (let i = 0; i < 24; i++) {
      const q = (i * Math.PI) / 12;
      lathe(out, 'paint', [c[0] + 4.6 * Math.cos(q), c[1] + 4.6 * Math.sin(q)], [[0.84, 0.14, 0.14], [1.9 + 0.2 * (i % 3), 0.03, 0.03]], 5, FOAM);
    }
  for (const x of [2.4, 10.6]) {
    lathe(out, 'paint', [x, 83], [[0, 0.09, 0.09], [7.4, 0.05, 0.05]], 6, WHITE);
    flag(out, [x, 83], 6.2, 1.8, [0.9, 0.44], detail);
  }
  for (const x of [-1.6, 16.4]) {
    abox(out, 'paint', [x - 0.55, 0, 73.2], [x + 0.55, 2.3, 74.3], DARK, { bottom: false });
    hip(out, 'paint', [x - 0.7, 73.05, x + 0.7, 74.45], 2.3, [x, 73.75, x, 73.75], 3, DARK);
  }
  for (const [x, z] of [[-27, 82.4], [-13, 90.4], [25.6, 88], [29.6, 79]]) {
    lathe(out, 'paint', [x, z], [[0, 0.22, 0.22], [0.8, 0.14, 0.14], [1, 0.08, 0.08], [3.4, 0.06, 0.06]], detail > 2 ? 8 : 5, DARK);
    ball(out, 'paint', [x, 3.7, z], [0.32, 0.34, 0.32], detail > 2 ? 10 : 6, detail > 2 ? 6 : 4, WHITE);
  }
}

function build(out, detail) {
  front(out, detail);
  porch(out, detail);
  hall(out, [-26.1, 51.2, -7.4, 66.3], [-18, 58.4, -7.4, 58.6], [4, 7.9, 11.7, 15.5], COPPER, detail, { w: [4, 7.6, 11.2], n: [3, 7, 11, 15] });
  hall(out, [22, 59.4, 47.5, 72], [24, 65.8, 40.6, 66], [2.6, 7.7, 12.75, 17.8, 22.9], BROWN, detail, {});
  house(out, detail);
  greenhouses(out, detail);
  forecourt(out, detail);
}
/** The whole house from kilometres away. */
function skyline(out) {
  build(out, 0);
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

/** An opening through a wall under a half-round head that springs at `spring`. */
const headed = (u, half, low, spring, n) => ({
  us: Array.from({ length: n + 1 }, (_, i) => u - half * Math.cos((Math.PI * i) / n)),
  lo: () => low,
  hi: (x) => spring + Math.sqrt(Math.max(0, half * half - (x - u) * (x - u))),
});

/**
 * A wall between depths d0 and d1 with openings right through it. `top` runs from left to right as [u, y] (two points at one u make a step),
 * `y0` is its foot.
 */
function slab(out, slot, F, y0, top, holes, d0, d1, { color, back = color, inside = color, cope = color, ends = true, rear = true }) {
  const us = [...top.map((p) => p[0]), ...holes.flatMap((h) => h.us)].sort((a, b) => a - b).filter((u, i, a) => !i || u - a[i - 1] > 1e-5);
  for (let i = 0; i + 1 < us.length; i++) {
    const a = us[i],
      b = us[i + 1],
      m = (a + b) / 2;
    const k = top.findIndex((p, j) => j + 1 < top.length && p[0] <= m && top[j + 1][0] >= m);
    const at = (u) => top[k][1] + ((top[k + 1][1] - top[k][1]) * (u - top[k][0])) / (top[k + 1][0] - top[k][0]);
    const run = holes.filter((h) => h.us[0] < m && h.us.at(-1) > m).sort((p, q) => p.lo(m) - q.lo(m));
    let lo = () => y0;
    for (const hi of [...run.map((h) => h.lo), at]) {
      quad4(out, slot, F.P(a, lo(a), d1), F.P(b, lo(b), d1), F.P(b, hi(b), d1), F.P(a, hi(a), d1), color);
      if (rear) quad4(out, slot, F.P(b, lo(b), d0), F.P(a, lo(a), d0), F.P(a, hi(a), d0), F.P(b, hi(b), d0), back);
      const h = run.find((q) => q.lo === hi);
      if (!h) break;
      lo = h.hi;
      quad4(out, slot, F.P(a, hi(a), d1), F.P(b, hi(b), d1), F.P(b, hi(b), d0), F.P(a, hi(a), d0), inside);
      quad4(out, slot, F.P(a, lo(a), d0), F.P(b, lo(b), d0), F.P(b, lo(b), d1), F.P(a, lo(a), d1), inside);
    }
    quad4(out, slot, F.P(a, at(a), d1), F.P(b, at(b), d1), F.P(b, at(b), d0), F.P(a, at(a), d0), cope);
  }
  // The upright sides of the openings, of the steps in the top and of the wall itself.
  const side = (u, y, Y, right, c) => (right ? quad4(out, slot, F.P(u, y, d1), F.P(u, y, d0), F.P(u, Y, d0), F.P(u, Y, d1), c) : quad4(out, slot, F.P(u, y, d0), F.P(u, y, d1), F.P(u, Y, d1), F.P(u, Y, d0), c));
  for (const h of holes) {
    const a = h.us[0],
      b = h.us.at(-1);
    if (h.hi(a) - h.lo(a) > 1e-3) side(a, h.lo(a), h.hi(a), true, inside);
    if (h.hi(b) - h.lo(b) > 1e-3) side(b, h.lo(b), h.hi(b), false, inside);
  }
  for (let i = 0; i + 1 < top.length; i++) if (Math.abs(top[i][0] - top[i + 1][0]) < 1e-5 && Math.abs(top[i][1] - top[i + 1][1]) > 1e-3) side(top[i][0], Math.min(top[i][1], top[i + 1][1]), Math.max(top[i][1], top[i + 1][1]), top[i][1] > top[i + 1][1], color);
  if (!ends) return;
  side(top[0][0], y0, top[0][1], false, color);
  side(top.at(-1)[0], y0, top.at(-1)[1], true, color);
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

/** An ellipsoid: heads, haunches, balls. */
function ball(out, slot, [x, y, z], [rx, ry, rz], n, m, color) {
  const layers = Array.from({ length: m }, (_, i) => {
    const t = -Math.PI / 2 + (Math.PI * i) / (m - 1);
    return [y + ry * Math.sin(t), Math.max(0, rx * Math.cos(t)), Math.max(0, rz * Math.cos(t))];
  });
  layers[0][1] = layers[0][2] = layers[m - 1][1] = layers[m - 1][2] = 0;
  lathe(out, slot, [x, z], layers, n, color, { capTop: false });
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

