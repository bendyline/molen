/**
 * Meenakshi Temple in Madurai: the walled enclosure with its fourteen towers. Four nine-storey gopurams
 * covered with painted stucco figures stand in the middle of the outer walls, the seven-storey Chitra
 * gopuram and seven smaller ones inside; two gilded vimanas rise over the sanctums. Between them lie
 * flat terracotta roofs, the Thousand Pillar Hall and the Golden Lotus tank with its colonnade and its
 * red and white striped steps.
 *
 * Frame (footprint.json): the origin is the middle of the enclosure, +X runs along the walls to the
 * east-northeast (the main entrance) and +Z to the south-southeast. Plan is the mapped one; tower
 * heights are the published 52 m of the south tower and the published proportions of the others.
 * One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 *
 * A gopuram is a granite base with a passage, then shrinking storeys, each a wall of figures under a
 * cornice with a row of small shrines on it, and a barrel roof with horseshoe gables and finials.
 * Figures are low pyramids of several colors on the wall, so they cast shade and never show a back.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  facade,
  fan,
  fbox,
  lathe,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  granite: { slot: 'wall', graph: 'stone_granite', roughness: 0.92 },
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.9 },
  paint: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.62 },
  roof: { slot: 'roof', graph: 'plaster_lime', roughness: 0.95 },
  gold: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.28, metallic: 0.7 },
  water: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 0.12 },
};

const list = (text) => text.split(' ').map((c) => rgb(c));
/** Skin and stucco tones, clothes, crowns, the wall behind them, cornices, shrine roofs. */
const SKIN = list('f0c79d eab689 f7dfbe e2a87e f2d1aa edbf9c');
const CLOTH = list('86bb95 7fbcc1 8fabd1 da8073 e5aaa2 ecca7c f4eee0 97c8a4 d597b0');
const CROWN = list('e9c25c dd8f5a 74b3b0 e6b7a0');
const BEHIND = list('85a5a0 8f9ab3 a98479 86a591 9a8da3');
const CORNICE = list('e2b19f 9cc7bf d99b8d e3c69e');
const SHRINE = list('e5b494 97c5c2 98afd0 d9a49c a7c8a5 e8cd96 d49183 e3bfa3');
const RED = rgb('b9695a'),
  RED2 = rgb('c67d6b'),
  BLUE = rgb('6f8fc0'),
  GREEN = rgb('78ae90'),
  PINK = rgb('e0988c'),
  CREAM = rgb('f1e4c6'),
  DARK = rgb('2f3a35');
const STONE = rgb('b5a693'),
  STONE_DARK = rgb('9e8f7d'),
  STONE_LIGHT = rgb('c6b9a6'),
  INSIDE = rgb('54483d');
const WALL = rgb('eadbb4'),
  WORN = rgb('b9b0a0'),
  STRIPE = rgb('c2483f'),
  WHITE = rgb('f0ebe0');
const TERRACOTTA = rgb('a5694f'),
  TERRACOTTA2 = rgb('985c46'),
  TERRACOTTA3 = rgb('af7b60'),
  PAVE = rgb('cdbfa8');
const GOLD = rgb('eec055'),
  GOLD2 = rgb('d9a33c'),
  BRONZE = rgb('b98a45'),
  WATER = rgb('93a585');

/** A repeatable number in [0, 1) for a place in the pattern. */
function chance(a, b, c = 0, d = 0) {
  let h =
    Math.imul(a + 1, 374761393) ^
    Math.imul(b + 7, 668265263) ^
    Math.imul(c + 13, 1274126177) ^
    Math.imul(d + 29, 1103515245);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
const pick = (colors, a, b, c, d) => colors[Math.floor(chance(a, b, c, d) * colors.length)];
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
/** Far levels lose the ledges that catch the sun and the gaps in shade: this keeps their mean color. */
const tone = (c, f) => c.map((v, i) => Math.min(1, v * f[i]));
const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);

/** The four facades of a rectangle, half sizes l along the long axis and w across; u = 0 in the middle.
 * Sides 0 and 2 are the long ones. `turn` lays the long axis along Z. */
function side({ at, turn }, k, l, w) {
  const spin = ([x, z]) => (turn ? [z, -x] : [x, z]);
  const n = [
      [0, 1],
      [1, 0],
      [0, -1],
      [-1, 0],
    ][k],
    along = [
      [1, 0],
      [0, -1],
      [-1, 0],
      [0, 1],
    ][k],
    far = k % 2 ? l : w,
    [nx, nz] = spin(n);
  return { F: facade([at[0] + nx * far, at[1] + nz * far], spin(along)), half: k % 2 ? w : l };
}

/** A moulding round a rectangle, d0 deep at its foot and d1 at its top, with soffit and top; `gap` leaves
 * the middle of the long sides open. */
function moulding(out, slot, t, l, w, y0, y1, d0, d1, color, { gap = 0, top = true, soffit = true } = {}) {
  for (let k = 0; k < 4; k++) {
    const { F, half } = side(t, k, l, w);
    const runs = gap && k % 2 === 0 ? [[-1, -gap], [gap, 1]] : [[-1, 1]];
    for (const [a, b] of runs) {
      const end = (v, d) => (Math.abs(v) === 1 ? v * (half + d) : v);
      quad4(out, slot, F.P(end(a, d0), y0, d0), F.P(end(b, d0), y0, d0), F.P(end(b, d1), y1, d1), F.P(end(a, d1), y1, d1), color);
      if (soffit) quad4(out, slot, F.P(end(b, d0), y0, d0), F.P(end(a, d0), y0, d0), F.P(end(a, 0), y0, 0), F.P(end(b, 0), y0, 0), color);
      if (top) quad4(out, slot, F.P(end(a, d1), y1, d1), F.P(end(b, d1), y1, d1), F.P(end(b, 0), y1, 0), F.P(end(a, 0), y1, 0), color);
      if (b !== 1) fan(out, slot, [F.P(b, y0, d0), F.P(b, y0, 0), F.P(b, y1, 0), F.P(b, y1, d1)], color);
      if (a !== -1) fan(out, slot, [F.P(a, y0, 0), F.P(a, y0, d0), F.P(a, y1, d1), F.P(a, y1, 0)], color);
    }
  }
}

/** A low pyramid on a wall: a figure of stucco, its four faces skin, skin in shade, cloth and crown. */
function figure(out, F, u, y0, y1, half, d, [skin, cloth, crown], at = 0) {
  const top = F.P(u, y0 + (y1 - y0) * 0.6, at + d),
    a = F.P(u - half, y0, at),
    b = F.P(u + half, y0, at),
    c = F.P(u + half * 0.62, y1, at),
    e = F.P(u - half * 0.62, y1, at);
  tri(out, 'paint', a, b, top, cloth);
  tri(out, 'paint', b, c, top, skin);
  tri(out, 'paint', c, e, top, crown);
  tri(out, 'paint', e, a, top, skin);
}
/** A horseshoe gable in relief: a many-sided low cone. */
function boss(out, F, u, y, r, d, colors, at = 0, n = 7) {
  const tip = F.P(u, y + r * 0.1, at + d),
    ring = Array.from({ length: n }, (_, i) => {
      const a = -Math.PI / 2 + Math.PI / n + (i / n) * Math.PI * 2;
      return F.P(u + r * Math.cos(a), y + r * Math.sin(a), at);
    });
  for (let i = 0; i < n; i++) tri(out, 'paint', ring[i], ring[(i + 1) % n], tip, colors[i % colors.length]);
}

const HORSESHOE = (n) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const a = (-28 + (236 * i) / n) * (Math.PI / 180);
    return [Math.cos(a), Math.sin(a) + 0.47];
  });

const CREST = list('e2b15c 5c9a78 e09a63 6fae9f');
/** An upright horseshoe plaque in frame F, `r` its half width, its face at depth d and its rim back to `back`. */
function plaque(out, F, u, y, r, d, back, n, detail, seed) {
  const o = HORSESHOE(n).map(([a, b]) => [u + a * r, y + b * r * 1.06]);
  const inner = (s, lift) => HORSESHOE(n).map(([a, b]) => [u + a * r * s, y + 0.06 * r + b * r * 1.06 * s + lift]);
  for (let i = 0; i < n; i++)
    quad4(out, 'paint', F.P(...o[i], d), F.P(...o[i], back), F.P(...o[i + 1], back), F.P(...o[i + 1], d), i % 2 ? GREEN : BLUE);
  quad4(out, 'paint', F.P(...o[n], d), F.P(...o[n], back), F.P(...o[0], back), F.P(...o[0], d), PINK);
  if (detail < 2) {
    fan(out, 'paint', o.map((p) => F.P(...p, d)), mix(PINK, GREEN, 0.4));
    return;
  }
  const m = inner(0.72, 0),
    s = inner(0.36, 0);
  if (detail === 2) {
    fan(out, 'paint', o.map((p) => F.P(...p, d)), CREST[(seed + 1) % 4]);
    fan(out, 'paint', inner(0.62, 0).map((p) => F.P(...p, d + 0.12)), CREAM);
    return;
  }
  for (let i = 0; i < n; i++) {
    quad4(out, 'paint', F.P(...m[i], d + 0.12), F.P(...o[i], d), F.P(...o[i + 1], d), F.P(...m[i + 1], d + 0.12), CREST[(i + seed) % 4]);
    quad4(out, 'paint', F.P(...s[i], d + 0.02), F.P(...m[i], d + 0.12), F.P(...m[i + 1], d + 0.12), F.P(...s[i + 1], d + 0.02), i % 2 ? CREAM : PINK);
  }
  quad4(out, 'paint', F.P(...o[n], d), F.P(...o[0], d), F.P(...m[0], d + 0.12), F.P(...m[n], d + 0.12), GREEN);
  quad4(out, 'paint', F.P(...m[n], d + 0.12), F.P(...m[0], d + 0.12), F.P(...s[0], d + 0.02), F.P(...s[n], d + 0.02), PINK);
  fan(out, 'paint', s.map((p) => F.P(...p, d + 0.02)), rgb('35507e'));
  if (detail === 3) figure(out, F, u, y + 0.2 * r, y + 0.85 * r, r * 0.17, 0.14, [SKIN[1], GOLD, GOLD], d + 0.03);
}

/** The lion mask over a gable: a green face with a red mouth, ears and a crest. */
function mask(out, F, u, y, s, d) {
  fbox(out, 'paint', F, u - s * 0.42, u + s * 0.42, y, y + s * 0.62, d - s * 0.62, d + 0.1, GREEN, { bottom: true });
  figure(out, F, u, y, y + s * 0.4, s * 0.34, s * 0.3, [RED, CREAM, GOLD], d + 0.1);
  for (const e of [-1, 1]) {
    const p = [F.P(u + e * s * 0.42, y + s * 0.2, d), F.P(u + e * s * 0.42, y + s * 0.2, d - s * 0.4), F.P(u + e * s * 0.3, y + s * 0.62, d - s * 0.2)],
      tip = F.P(u + e * s * 0.86, y + s * 0.8, d - s * 0.15);
    for (let i = 0; i < 3; i++)
      e > 0 ? tri(out, 'paint', p[i], p[(i + 1) % 3], tip, RED2) : tri(out, 'paint', p[(i + 1) % 3], p[i], tip, RED2);
  }
  const c = [F.P(u - s * 0.3, y + s * 0.62, d), F.P(u + s * 0.3, y + s * 0.62, d), F.P(u + s * 0.3, y + s * 0.62, d - s * 0.5), F.P(u - s * 0.3, y + s * 0.62, d - s * 0.5)],
    peak = F.P(u, y + s * 1.12, d - s * 0.2);
  for (let i = 0; i < 4; i++) tri(out, 'paint', c[i], c[(i + 1) % 4], peak, i % 2 ? GOLD : RED);
}

const HORN = [
  [0, 0, 0.36],
  [0.12, 0.5, 0.33],
  [0.05, 0.95, 0.26],
  [-0.3, 1.28, 0.17],
  [-0.62, 1.18, 0.05],
];
/** A curling crest behind an end gable: a bent plate in the plane of F, thick `th` about depth 0. */
function horn(out, F, u, y, s, dir, th, color, detail) {
  const path = (detail === 3 ? HORN : [HORN[0], HORN[2], HORN[4]]).map(([a, b, h]) => [u + dir * a * s, y + b * s, h * s]);
  const at = (i, e, d) => {
    const [a, b, h] = path[i],
      [p, q] = [path[Math.max(0, i - 1)], path[Math.min(path.length - 1, i + 1)]],
      len = Math.hypot(q[0] - p[0], q[1] - p[1]);
    return F.P(a + (e * h * (q[1] - p[1])) / len, b - (e * h * (q[0] - p[0])) / len, d);
  };
  for (let i = 0; i + 1 < path.length; i++) {
    quad4(out, 'paint', at(i, -1, th), at(i, 1, th), at(i + 1, 1, th), at(i + 1, -1, th), color);
    quad4(out, 'paint', at(i, 1, -th), at(i, -1, -th), at(i + 1, -1, -th), at(i + 1, 1, -th), color);
    quad4(out, 'paint', at(i, 1, th), at(i, 1, -th), at(i + 1, 1, -th), at(i + 1, 1, th), CREAM);
    quad4(out, 'paint', at(i, -1, -th), at(i, -1, th), at(i + 1, -1, th), at(i + 1, -1, -th), CREAM);
  }
}

/** A pot finial. */
function finial(out, slot, [x, z], y, h, detail, color) {
  const r = h * 0.2;
  const layers =
    detail === 3
      ? [[0, 0.45], [0.28, 1], [0.46, 0.36], [0.6, 0.6], [1, 0]]
      : [[0, 0.5], [0.3, 1], [1, 0]];
  lathe(out, slot, [x, z], layers.map(([a, b]) => [y + a * h, b * r, b * r]), detail === 3 ? 5 : 3, color, { capTop: false });
}

/** The barrel roof of a gopuram: neck, vault, end and side gables with masks, horns and finials. */
function barrel(out, t, l, w, y, h, count, detail, seed) {
  const neck = h * 0.2,
    r = w * 1.02,
    n = detail === 3 ? (t.tall ? 8 : 6) : [3, 4, 6][detail];
  const section = Array.from({ length: n + 1 }, (_, i) => {
    if (detail === 0) return [Math.cos((Math.PI * i) / n) * w, y + h * Math.sin((Math.PI * i) / n)];
    const a = (-22 + (224 * i) / n) * (Math.PI / 180);
    return [Math.cos(a) * r, y + neck + (h - neck) * ((Math.sin(a) + 0.375) / 1.375)];
  });
  if (detail > 1)
    for (let k = 0; k < 4; k++) {
      const { F, half } = side(t, k, l * 0.99, w * 0.92);
      flat(out, 'paint', F, -half, half, y, y + neck + 0.02, 0, pick(BEHIND, seed, k, 90));
      if (detail === 3)
        for (let i = 0, m = Math.max(2, Math.round((half * 2) / 1.3)); i < m; i++)
          figure(out, F, -half + ((i + 0.5) * half * 2) / m, y, y + neck, 0.38, 0.2, [pick(SKIN, seed, i, k, 91), pick(CLOTH, seed, i, k, 92), GOLD]);
    }
  const { F } = side(t, 0, l, 0),
    steps = detail === 3 ? Math.max(4, Math.round(l / 1.2)) : detail === 2 ? 2 : 1;
  for (let i = 0; i < n; i++)
    for (let j = 0; j < steps; j++) {
      const a = -l + (2 * l * j) / steps,
        b = -l + (2 * l * (j + 1)) / steps,
        [p, q] = [section[i], section[i + 1]];
      const color = detail < 2 ? RED : i === 0 || i === n - 1 ? GREEN : (i + j) % 2 ? RED : RED2;
      quad4(out, 'paint', F.P(a, p[1], p[0]), F.P(b, p[1], p[0]), F.P(b, q[1], q[0]), F.P(a, q[1], q[0]), color);
    }
  if (detail > 0) quad4(out, 'paint', F.P(l, section[0][1], section[0][0]), F.P(-l, section[0][1], section[0][0]), F.P(-l, section[n][1], section[n][0]), F.P(l, section[n][1], section[n][0]), RED);
  const facets = detail === 3 ? (t.tall ? 11 : t.tiers > 3 ? 8 : 6) : t.tall ? 6 : 5;
  for (const k of [1, 3]) {
    const E = side(t, k, l, w).F,
      dir = k === 1 ? 1 : -1;
    if (detail < 2) {
      fan(out, 'paint', section.map(([d, Y]) => E.P(d, Y, 0)), PINK);
      if (detail === 1) {
        const c = [F.P(dir * l, y + h * 0.9, r * 0.5), F.P(dir * l, y + h * 0.9, -r * 0.5), F.P(dir * (l + r * 0.3), y + h * 1.5, 0), F.P(dir * (l - r * 0.6), y + h * 0.9, 0)];
        const o = dir > 0 ? [0, 1, 2, 3] : [1, 0, 2, 3];
        tri(out, 'paint', c[o[0]], c[o[1]], c[2], BLUE);
        tri(out, 'paint', c[o[1]], c[3], c[2], BLUE);
        tri(out, 'paint', c[3], c[o[0]], c[2], BLUE);
      }
      continue;
    }
    plaque(out, E, 0, y + neck * 0.35, r * 1.16, 0.5, -0.25, facets, detail, seed + k);
    // the gable's back, over the vault
    fan(out, 'paint', HORSESHOE(facets).map(([a, b]) => E.P(a * r * 1.16, y + neck * 0.35 + b * r * 1.23, -0.25)).reverse(), BLUE);
    if (detail === 3) mask(out, E, 0, y + h * 1.12, r * 0.85, 0.45);
    horn(out, F, dir * (l - r * 0.35), y + h * 0.98, r * 0.95, dir, 0.22, BLUE, detail);
  }
  for (const k of detail > 0 ? [0, 2] : []) {
    const E = side(t, k, l, w).F,
      half = Math.min(w * 0.86, l * 0.27);
    if (detail === 1) {
      boss(out, E, 0, y + h * 0.5, half * 1.5, w * 0.35, [GREEN, GOLD], -w * 0.15, 4);
      continue;
    }
    plaque(out, E, 0, y + neck * 0.9 + (r - half) * 0.35, half, w * 0.32, -w * 0.5, detail === 3 ? Math.max(6, facets - 2) : 4, detail, seed + k);
    if (detail === 3 && t.tiers > 3) mask(out, E, 0, y + neck + (r - half) * 0.35 + half * 1.5, half * 0.85, w * 0.3);
  }
  if (detail > 0)
    for (let i = 0, m = detail === 1 ? Math.min(count, 3) : count; i < m; i++) {
      const p = F.P(-l * 0.74 + (l * 1.48 * i) / (m - 1), 0, 0);
      finial(out, 'gold', [p[0], p[2]], y + h - 0.08, h * 0.62, detail, BRONZE);
    }
}

/** One storey: half sizes l, w at its foot, L, W of the next. */
function storey(out, t, i, y, h, [l, w], [L, W], detail, seed) {
  const wallTop = y + h * 0.56,
    shelf = y + h * 0.68,
    foot = i === 0 ? y : y - h * 0.42;
  if (detail === 0) {
    const color = tone(mix(mix(SKIN[1], CLOTH[1], i % 2 ? 0.6 : 0.3), BEHIND[2], 0.25), [1.6, 1.8, 2]);
    for (let k = 0; k < 4; k++) {
      const { F, half } = side(t, k, l, w),
        next = side(t, k, L, W);
      quad4(out, 'paint', F.P(-half, y, 0), F.P(half, y, 0), next.F.P(next.half, y + h, 0), next.F.P(-next.half, y + h, 0), color);
    }
    return;
  }
  for (let k = 0; k < 4; k++) {
    const { F, half } = side(t, k, l, w),
      setback = k % 2 ? l - L : w - W,
      next = side(t, k, L, W),
      long = k % 2 === 0;
    if (detail < 3) {
      // Bands of colored panels: the figures on the wall, then the row of shrines leaning back over it.
      const lean = detail === 2 ? 0.42 : 0;
      const panels = (n, paint) => {
        for (let j = 0; j < n; j++) paint(-half + (2 * half * j) / n, -half + (2 * half * (j + 1)) / n, j);
      };
      const many = (width, fewest) => Math.max(fewest, Math.round((half * 2) / width));
      panels(detail === 2 ? many(3.1, 2) : t.tall && long ? 3 : 1, (a, b, j) => {
        const c = chance(seed, i, k * 40 + j, 1);
        flat(out, 'paint', F, a, b, y, wallTop, 0, detail === 1 ? tone(mix(pick(SKIN, seed, i, k, j), pick(BEHIND, seed, i, k, j + 50), 0.4 + 0.35 * c), [0.85, 0.9, 0.9]) : c < 0.5 ? pick(SKIN, seed, i, k, j) : c < 0.75 ? pick(CLOTH, seed, i, k, j) : pick(BEHIND, seed, i, k, j));
      });
      panels(detail === 2 ? many(3.8, 2) : t.tall && long ? 2 : 1, (a, b, j) => {
        const A = (a * next.half) / half,
          B = (b * next.half) / half;
        quad4(out, 'paint', F.P(a < 0.01 - half ? a - lean : a, wallTop, lean), F.P(b > half - 0.01 ? b + lean : b, wallTop, lean), next.F.P(B, y + h, 0), next.F.P(A, y + h, 0), detail === 1 ? tone(mix(pick(SHRINE, seed, i, k, j + 9), SKIN[0], 0.15), [0.6, 0.66, 0.66]) : tone(mix(pick(SHRINE, seed, i, k, j + 9), SKIN[0], 0.1), [0.75, 0.8, 0.8]));
      });
      if (detail === 2) {
        quad4(out, 'paint', F.P(half + lean, wallTop - 0.02, lean), F.P(-half - lean, wallTop - 0.02, lean), F.P(-half, wallTop - 0.02, 0), F.P(half, wallTop - 0.02, 0), CORNICE[(i + k) % 4]);
        // The middle bay with its dark window.
        if (long && t.tiers < 7) flat(out, 'paint', F, -0.6, 0.6, y + h * 0.04, y + h * 0.52, 0.13, DARK);
        else if (long) {
          const b = t.L * 0.125 * (1 - i * 0.035),
            d = t.tall ? 0.75 : 0.5,
            top = y + h * 0.7;
          flat(out, 'paint', F, -b, b, y, top, d, pick(SKIN, seed, i, k, 7));
          flat(out, 'paint', F, -b * 0.32, b * 0.32, y + h * 0.04, y + h * 0.5, d + 0.13, DARK);
          for (const e of [-1, 1]) {
            const p = [F.P(e * b, y, d), F.P(e * b, y, -0.3), F.P(e * b, top, -0.6), F.P(e * b, top, d)];
            quad4(out, 'paint', ...(e > 0 ? p : p.reverse()), pick(SHRINE, seed, i, k, 8));
          }
          quad4(out, 'paint', F.P(-b, top, d), F.P(b, top, d), F.P(b, top + h * 0.12, -0.7), F.P(-b, top + h * 0.12, -0.7), CORNICE[(i + 1) % 4]);
        }
      }
      continue;
    }
    flat(out, 'paint', F, -half, half, foot, wallTop, 0, pick(BEHIND, seed, i, k));
    quad4(out, 'paint', F.P(-half, shelf, 0), F.P(half, shelf, 0), next.F.P(next.half, shelf, 0), next.F.P(-next.half, shelf, 0), RED2);
    // The middle bay with its dark window between two doorkeepers; a plain rib on the ends of the small towers.
    const bay = long || t.tall,
      b = !bay ? 0 : long ? t.L * 0.125 * (1 - i * 0.035) : t.W * 0.17 * (1 - i * 0.03),
      d = long ? 0.62 : 0.4;
    if (bay) {
      const top = y + h * 0.6,
        lid = top + h * 0.1,
        c = CORNICE[(i + 2) % 4];
      flat(out, 'paint', F, -b, b, foot, top, d, pick(BEHIND, seed, i, k, 7));
      for (const e of [-1, 1]) {
        const p = [F.P(e * b, foot, d), F.P(e * b, foot, 0), F.P(e * b, top, 0), F.P(e * b, top, d)],
          q = [F.P(e * (b + 0.25), top, d + 0.35), F.P(e * (b + 0.25), top, 0), F.P(e * (b + 0.25), lid, 0), F.P(e * (b + 0.25), lid, d + 0.35)];
        quad4(out, 'paint', ...(e > 0 ? p : p.reverse()), pick(SHRINE, seed, i, k, 8));
        quad4(out, 'paint', ...(e > 0 ? q : q.reverse()), c);
        figure(out, F, e * b * 0.66, y + h * 0.02, y + h * 0.54, b * 0.3, 0.42, [pick(SKIN, seed, i, k, e + 60), pick(CLOTH, seed, i, k, e + 70), GOLD], d);
      }
      if (long) flat(out, 'paint', F, -b * 0.3, b * 0.3, y + h * 0.04, y + h * 0.5, d + 0.07, DARK);
      flat(out, 'paint', F, -b - 0.25, b + 0.25, top, lid, d + 0.35, c);
      quad4(out, 'paint', F.P(b + 0.25, top, d + 0.35), F.P(-b - 0.25, top, d + 0.35), F.P(-b - 0.25, top, 0), F.P(b + 0.25, top, 0), c);
      quad4(out, 'paint', F.P(-b - 0.25, lid, d + 0.35), F.P(b + 0.25, lid, d + 0.35), F.P(b + 0.25, lid, 0), F.P(-b - 0.25, lid, 0), c);
      // The horseshoe gable over it, a wedge against the next storey.
      const g = h * 0.19,
        m = lid + h * 0.12;
      const tip = F.P(0, m, d + 0.42),
        ring = [[-g * 0.7, lid], [g * 0.7, lid], [g, m], [0, m + g * 1.1], [-g, m]].map(([u, Y]) => F.P(u, Y, Y === lid ? d + 0.1 : -setback * 0.6));
      for (let j = 0; j < 5; j++) tri(out, 'paint', ring[j], ring[(j + 1) % 5], tip, [CREST[0], CREST[1], PINK, PINK, CREST[1]][j]);
    }
    {
      // Figures along the wall.
      const pitch = t.pitch * (0.88 + 0.12 * (h / t.first)),
        m = Math.floor((half - b - 0.3) / pitch);
      for (const e of [-1, 1])
        for (let j = 0; j < m; j++) {
          const u = e * (b + 0.35 + ((half - b - 0.35) * (j + 0.5)) / m),
            tall = chance(seed, i, k * 100 + j, e + 2);
          figure(out, F, u, y + h * 0.03, y + h * (0.46 + 0.09 * tall), pitch * (0.36 + 0.1 * tall), 0.26 + 0.14 * tall, [pick(SKIN, seed, i, k * 100 + j, e), pick(CLOTH, seed, i, k * 100 + j, e + 5), pick(CROWN, seed, i, k * 100 + j, e + 9)]);
        }
      // Small shrines standing on the cornice against the next storey.
      const N = next.F,
        deep = setback + 0.12,
        q = Math.max(1, Math.round((next.half - b) / (t.pitch * 1.6)));
      for (const e of [-1, 1])
        for (let j = 0; j < q; j++) {
          const run = next.half - b - 0.3,
            u = e * (b + 0.3 + (run * (j + 0.5)) / q),
            half2 = (run / q) * 0.41,
            c = pick(SHRINE, seed, i, k * 100 + j, e + 20),
            roofed = pick(SHRINE, seed, i, k * 100 + j, e + 30),
            y1 = shelf + h * 0.15,
            y2 = shelf + h * 0.34;
          flat(out, 'paint', N, u - half2, u + half2, shelf, y1, deep, c);
          quad4(out, 'paint', N.P(u - half2, y1, deep), N.P(u + half2, y1, deep), N.P(u + half2 * 0.6, y2, 0), N.P(u - half2 * 0.6, y2, 0), roofed);
          fan(out, 'paint', [N.P(u + half2, shelf, deep), N.P(u + half2, shelf, 0), N.P(u + half2 * 0.6, y2, 0), N.P(u + half2, y1, deep)], c);
          fan(out, 'paint', [N.P(u - half2, shelf, 0), N.P(u - half2, shelf, deep), N.P(u - half2, y1, deep), N.P(u - half2 * 0.6, y2, 0)], c);
        }
      // A domed shrine on the corner.
      const cx = next.half + (k % 2 ? w - W : l - L) * 0.5,
        s = 0.5 * Math.min(l - L, w - W) + 0.12,
        z0 = setback * 0.5;
      const foot4 = [[-s, s], [s, s], [s, -s], [-s, -s]].map(([a, c]) => [cx + a, z0 + c]);
      const y1 = shelf + h * 0.18,
        tip = N.P(cx, shelf + h * 0.4, z0),
        color = pick(SHRINE, seed, i, k, 77);
      for (let j = 0; j < 4; j++) {
        const [a, c] = [foot4[j], foot4[(j + 1) % 4]];
        quad4(out, 'paint', N.P(a[0], shelf, a[1]), N.P(c[0], shelf, c[1]), N.P(c[0], y1, c[1]), N.P(a[0], y1, a[1]), color);
        tri(out, 'paint', N.P(a[0], y1, a[1]), N.P(c[0], y1, c[1]), tip, SHRINE[(i + j) % 8]);
      }
    }
  }
  if (detail === 3) moulding(out, 'paint', t, l, w, wallTop, shelf, 0.52, 0.3, CORNICE[i % 4]);
}

/** The granite foot of a gopuram with its passage. */
function base(out, t, y1, detail) {
  const { L, W } = t,
    g = t.gap,
    high = t.pass;
  if (detail === 0 || (detail === 1 && !t.tall)) {
    for (let k = 0; k < 4; k++) {
      const { F, half } = side(t, k, L, W);
      flat(out, 'granite', F, -half, half, -1.2, y1, 0, STONE);
    }
    return;
  }
  for (let k = 0; k < 4; k++) {
    const { F, half } = side(t, k, L, W);
    if (k % 2 || !t.through) {
      flat(out, 'granite', F, -half, half, -1.2, y1, 0, STONE);
      if (k % 2 === 0) flat(out, 'granite', F, -1.2, 1.2, 0.32, high, 0.07, INSIDE);
    } else {
      flat(out, 'granite', F, -half, -g, -1.2, y1, 0, STONE);
      flat(out, 'granite', F, g, half, -1.2, y1, 0, STONE);
      flat(out, 'granite', F, -g, g, high, y1, 0, STONE_LIGHT);
      quad4(out, 'granite', F.P(-g, -1.2, 0), F.P(-g, -1.2, -W), F.P(-g, high, -W), F.P(-g, high, 0), INSIDE);
      quad4(out, 'granite', F.P(g, -1.2, -W), F.P(g, -1.2, 0), F.P(g, high, 0), F.P(g, high, -W), INSIDE);
      quad4(out, 'granite', F.P(-g, high, 0), F.P(-g, high, -W), F.P(g, high, -W), F.P(g, high, 0), INSIDE);
      quad4(out, 'granite', F.P(-g, 0.32, 0.9), F.P(g, 0.32, 0.9), F.P(g, 0.32, -W), F.P(-g, 0.32, -W), PAVE);
      quad4(out, 'granite', F.P(-g, -1.2, 0.9), F.P(g, -1.2, 0.9), F.P(g, 0.32, 0.9), F.P(-g, 0.32, 0.9), PAVE);
    }
    if (detail === 3) {
      const rows = t.tall ? [[y1 * 0.26, y1 * 0.55], [y1 * 0.62, y1 * 0.9]] : [[y1 * 0.2, y1 * 0.86]];
      const n = Math.round((half * 2) / (t.tall ? 2.1 : 2.2));
      for (const [a, b] of rows)
        for (let j = 0; j < n; j++) {
          const u = -half + 0.7 + ((half * 2 - 1.4) * j) / (n - 1);
          if (k % 2 === 0 && Math.abs(u) < g + 0.5) continue;
          flat(out, 'granite', F, u - 0.24, u + 0.24, a, b, 0.32, STONE_LIGHT);
          quad4(out, 'granite', F.P(u - 0.24, a, 0), F.P(u - 0.24, a, 0.32), F.P(u - 0.24, b, 0.32), F.P(u - 0.24, b, 0), STONE_DARK);
          quad4(out, 'granite', F.P(u + 0.24, a, 0.32), F.P(u + 0.24, a, 0), F.P(u + 0.24, b, 0), F.P(u + 0.24, b, 0.32), STONE_DARK);
        }
    }
  }
  const o = { gap: t.through ? g : 0 };
  if (detail === 1) return;
  if (t.tall) {
    moulding(out, 'granite', t, L, W, -1.2, y1 * 0.12, 1.1, 1.1, STONE_DARK, { ...o, soffit: false });
    moulding(out, 'granite', t, L, W, y1 * 0.12, y1 * 0.26, 0.55, 0.35, STONE_LIGHT, { ...o, soffit: false });
    moulding(out, 'granite', t, L, W, y1 * 0.55, y1 * 0.62, 0.6, 0.36, STONE, o);
  } else moulding(out, 'granite', t, L, W, -1.2, y1 * 0.2, 0.5, 0.4, STONE_DARK, { ...o, soffit: false });
  moulding(out, 'granite', t, L, W, y1 * 0.9, y1, 0.85, 0.5, STONE_LIGHT);
  if (detail === 3) moulding(out, 'paint', t, L, W, y1, y1 + 0.3, 0.45, 0.45, list('6fb0ae')[0], { soffit: false });
}

/** The porch over the passage of a nine-storey tower: a wide eave on two columns, doorkeepers beside. */
function porch(out, t, y, h, detail) {
  for (const k of [0, 2]) {
    const { F } = side(t, k, t.L, t.W),
      b = t.L * 0.29,
      top = y + h * 0.66;
    flat(out, 'paint', F, -b * 0.36, b * 0.36, y + 0.3, top - 0.2, 0.68, DARK);
    fbox(out, 'paint', F, -b, b, top, top + 0.42, -0.4, 1.75, detail === 3 ? list('8cc3c4')[0] : PINK, { bottom: true });
    if (detail < 3) continue;
    fbox(out, 'paint', F, -b * 0.92, b * 0.92, y + 0.05, y + 0.34, 0, 1.5, RED2);
    fbox(out, 'paint', F, -b * 0.96, b * 0.96, top - 0.3, top, 0, 1.45, CORNICE[0], { bottom: true });
    for (const e of [-1, 1]) {
      const p = F.P(e * b * 0.18, 0, 1.2);
      lathe(out, 'paint', [p[0], p[2]], [[y + 0.34, 0.3, 0.3], [y + 1.2, 0.22, 0.22], [top - 0.9, 0.22, 0.22], [top - 0.3, 0.44, 0.44]], 6, list('7fa8cf')[0], { capTop: false });
      figure(out, F, e * b * 0.62, y + 0.34, top - 0.35, b * 0.2, 0.75, [SKIN[2], CLOTH[4], GOLD], 0.02);
      figure(out, F, e * b * 0.9, y + 0.34, top - 1, b * 0.09, 0.5, [SKIN[0], CLOTH[0], GOLD], 0.02);
      // An arched niche with a god farther along the wall.
      boss(out, F, e * t.L * 0.6, y + h * 0.36, h * 0.36, 0.42, list('e2b15c 5c9a78 e2b15c d98f84'), 0.03, 9);
      figure(out, F, e * t.L * 0.6, y + h * 0.1, y + h * 0.5, h * 0.17, 0.3, [CREAM, BLUE, GOLD], 0.24);
    }
  }
}

/** A gopuram: `tiers` storeys between the stone foot and the barrel roof, `high` meters to its finials. */
function gopuram(out, spec, detail) {
  const { tiers, high, foot, ratio = [0.57, 0.42] } = spec;
  const roof = high * (spec.tall ? 0.1 : tiers > 3 ? 0.17 : 0.2),
    tips = roof * 0.62,
    room = high - foot - roof - tips + 0.08,
    step = tiers > 5 ? 0.925 : 0.88;
  const first = (room * (1 - step)) / (1 - Math.pow(step, tiers));
  const t = { gap: spec.tall ? 2.5 : 1.7, pass: foot * 0.66, pitch: 1.42, ...spec, first };
  base(out, t, foot, detail);
  const at = (Y) => {
    const f = Math.pow((Y - foot) / room, 0.94);
    return [t.L * (1 - (1 - ratio[0]) * f), t.W * (1 - (1 - ratio[1]) * f)];
  };
  if (detail === 0) {
    const bands = tiers > 7 ? 5 : tiers > 5 ? 4 : tiers > 3 ? 2 : 1;
    for (let i = 0; i < bands; i++) {
      const [a, b] = [foot + (room * i) / bands, foot + (room * (i + 1)) / bands];
      storey(out, t, i, a, b - a, at(a), at(b), 0, spec.seed);
    }
    const [l, w] = at(foot + room);
    barrel(out, t, l, w, foot + room, roof * 1.25, 0, 0, spec.seed);
    return;
  }
  let y = foot,
    h = first;
  for (let i = 0; i < tiers; i++) {
    storey(out, t, i, y, h, at(y), at(y + h), detail, spec.seed);
    y += h;
    h *= step;
  }
  if (spec.tall && detail > 1) porch(out, t, foot, first, detail);
  const [l, w] = at(foot + room);
  barrel(out, t, l * 1.0, w * 1.02, foot + room, roof, spec.finials ?? tiers, detail, spec.seed);
  // The deck under the neck of the roof.
  const { F } = side(t, 0, l, 0);
  quad4(out, 'paint', F.P(-l, foot + room, w), F.P(l, foot + room, w), F.P(l, foot + room, -w), F.P(-l, foot + room, -w), RED2);
}

const TALL = [
  { at: [-24.1, -114.4], L: 17, W: 10, high: 49.5, seed: 11 },
  { at: [-30, 118.1], L: 16.8, W: 9.8, high: 52, seed: 23 },
  { at: [129.9, -15], L: 16.9, W: 9.9, high: 50.4, seed: 37, turn: true },
  { at: [-137.2, -16.9], L: 16, W: 9.7, high: 49.7, seed: 41, turn: true },
].map((t) => ({ tiers: 9, foot: 11, tall: true, through: true, ...t }));
const CHITRA = { at: [68.7, 50.5], L: 11.3, W: 6.3, high: 38, seed: 53, turn: true, tiers: 7, foot: 8, through: true, ratio: [0.6, 0.5] };
const SMALL = [
  { at: [-24.8, -75.4], L: 8, W: 4.8, high: 21, seed: 61 },
  { at: [-101.1, -17.8], L: 7.6, W: 4.9, high: 22, seed: 67, turn: true },
  { at: [-28, 22.3], L: 6.8, W: 3.9, high: 22, seed: 71 },
  { at: [33.2, -16.7], L: 6.3, W: 4.3, high: 21, seed: 73, turn: true },
  { at: [-105.6, 44.9], L: 7.1, W: 4.9, high: 20, seed: 79, turn: true },
].map((t) => ({ tiers: 5, foot: 7.4, ratio: [0.66, 0.6], pitch: 1.75, ...t }));
const TINY = [
  { at: [-2.9, -17.2], L: 3.6, W: 2.4, high: 14.5, seed: 83, turn: true },
  { at: [-36.3, 47.2], L: 3.5, W: 2.4, high: 14.5, seed: 89, turn: true },
].map((t) => ({ tiers: 3, foot: 7.4, ratio: [0.72, 0.68], pitch: 1.75, ...t }));

/** A gilded tower over a sanctum: a painted storey, then a gold eave, a square dome with four gables. */
function vimana(out, [x, z], half, y0, high, detail) {
  const t = { at: [x, z], turn: false, L: half, W: half, pitch: 1.3, first: 2.6 };
  const eave = y0 + (high - y0) * 0.36,
    body = high - eave;
  for (let k = 0; k < 4; k++) {
    const { F } = side(t, k, half * 0.84, half * 0.84);
    flat(out, 'paint', F, -half * 0.84, half * 0.84, y0, eave, 0, BEHIND[k % 2]);
    if (detail === 3)
      for (let i = 0; i < 6; i++)
        for (const [a, b] of [[y0 + 0.4, 0.5], [y0 + (eave - y0) * 0.52, 0.46]])
          figure(out, F, half * 0.84 * (-0.83 + 0.332 * i), a, a + (eave - y0) * b, 0.45, 0.35, [pick(SKIN, 97, i, k), pick(CLOTH, 97, i, k), GOLD]);
  }
  const square = (layers, color) => lathe(out, 'gold', [x, z], layers.map(([y, r]) => [y, r * Math.SQRT2, r * Math.SQRT2]), 4, color, { rotation: Math.PI / 4, capTop: true, capBottom: true });
  if (detail === 0) {
    square([[eave, half], [eave + body * 0.4, half * 0.74], [high, 0.2]], GOLD);
    return;
  }
  square([[eave - 0.25, half * 1.02], [eave + body * 0.1, half * 0.8], [eave + body * 0.13, half * 0.68]], GOLD);
  square([[eave + body * 0.12, half * 0.62], [eave + body * 0.24, half * 0.72], [eave + body * 0.36, half * 0.7], [eave + body * 0.46, half * 0.54], [eave + body * 0.47, half * 0.44], [eave + body * 0.54, half * 0.4], [eave + body * 0.6, half * 0.22]], GOLD);
  if (detail > 1) {
    for (let k = 0; k < 4; k++) {
      const { F } = side(t, k, half * 0.7, half * 0.7);
      const n = detail === 3 ? 9 : 6,
        o = HORSESHOE(n).map(([a, b]) => [a * half * 0.3, eave + body * 0.14 + b * half * 0.36]);
      fan(out, 'gold', o.map((p) => F.P(...p, 0.45)), GOLD2);
      for (let i = 0; i < n; i++) quad4(out, 'gold', F.P(...o[i], 0.45), F.P(...o[i], -0.5), F.P(...o[i + 1], -0.5), F.P(...o[i + 1], 0.45), GOLD);
      figure(out, F, 0, eave + body * 0.36, eave + body * 0.52, half * 0.12, 0.5, [GOLD, GOLD2, GOLD], 0);
    }
  }
  finial(out, 'gold', [x, z], eave + body * 0.58, body * 0.42, Math.max(detail, 2), GOLD);
}

/** A flat-roofed hall: walls, a low parapet and the terracotta roof inside it. */
function hall(out, [x0, z0, x1, z1], y0, y1, detail, { wall = WALL, slot = 'plaster', roof = TERRACOTTA, lip = 0.55, rim = 0.5 } = {}) {
  const t = { at: [(x0 + x1) / 2, (z0 + z1) / 2], turn: false },
    l = (x1 - x0) / 2,
    w = (z1 - z0) / 2;
  for (let k = 0; k < 4; k++) {
    const { F, half } = side(t, k, l, w);
    flat(out, slot, F, -half, half, y0, y1, 0, wall);
    if (detail < 2) continue;
    quad4(out, slot, F.P(-half, y1, 0), F.P(half, y1, 0), F.P(half - rim, y1, -rim), F.P(-half + rim, y1, -rim), wall);
    quad4(out, slot, F.P(half - rim, y1 - lip, -rim), F.P(-half + rim, y1 - lip, -rim), F.P(-half + rim, y1, -rim), F.P(half - rim, y1, -rim), WORN);
  }
  const r = detail < 2 ? 0 : rim,
    y = detail < 2 ? y1 : y1 - lip;
  quad4(out, 'roof', [x0 + r, y, z1 - r], [x1 - r, y, z1 - r], [x1 - r, y, z0 + r], [x0 + r, y, z0 + r], roof);
}

/** A free wall of one thickness round a rectangle. */
function wallRing(out, [x0, z0, x1, z1], y0, y1, thick, color) {
  abox(out, 'granite', [x0, y0, z0], [x1, y1, z0 + thick], color, { bottom: false });
  abox(out, 'granite', [x0, y0, z1 - thick], [x1, y1, z1], color, { bottom: false });
  abox(out, 'granite', [x0, y0, z0 + thick], [x0 + thick, y1, z1 - thick], color, { bottom: false });
  abox(out, 'granite', [x1 - thick, y0, z0 + thick], [x1, y1, z1 - thick], color, { bottom: false });
}

const OUT = { x0: -136, x1: 130, z0: -116, z1: 117, high: 7, thick: 2 };
/** The outer wall, broken by the four towers: granite and plaster outside, red and white stripes inside. */
function enclosure(out, detail) {
  const { x0, x1, z0, z1, high, thick } = OUT;
  const runs = [
    [facade([x0, z0], [-1, 0]), (u) => u, [[-(x1 - x0), -(-7.6 - x0)], [-(-40.6 - x0), 0]]],
    [facade([x0, z1], [1, 0]), (u) => u, [[0, -46.3 - x0], [-13.7 - x0, x1 - x0]]],
    [facade([x1, z1], [0, -1]), (u) => u, [[0, z1 - 1.4], [z1 + 31.4, z1 - z0]]],
    [facade([x0, z0], [0, 1]), (u) => u, [[0, -32.4 - z0], [-1.4 - z0, z1 - z0]]],
  ];
  for (const [F, , parts] of runs)
    for (const [a, b] of parts) {
      if (detail === 0) {
        fbox(out, 'plaster', F, a, b, -0.5, high, -thick, 0, WALL);
        continue;
      }
      flat(out, 'granite', F, a, b, -1.2, 4.6, 0, STONE);
      flat(out, 'plaster', F, a, b, 4.6, high, 0, WALL);
      quad4(out, 'granite', F.P(a, high, 0), F.P(b, high, 0), F.P(b, high, -thick), F.P(a, high, -thick), WORN);
      const back = (p, q, y, Y, d, color, slot) => quad4(out, slot, F.P(q, y, d), F.P(p, y, d), F.P(p, Y, d), F.P(q, Y, d), color);
      back(a, b, 5, high, -thick, WORN, 'granite');
      back(a, b, -0.3, 5, -thick, detail === 1 ? mix(WHITE, STRIPE, 0.5) : WHITE, 'plaster');
      for (const [u, e] of [[a, -1], [b, 1]]) {
        // Only where the wall stops at a tower; its corners are closed by the next wall.
        if (u === parts[0][0] || u === parts[1][1]) continue;
        const p = [F.P(u, -1.2, 0), F.P(u, -1.2, -thick), F.P(u, high, -thick), F.P(u, high, 0)];
        quad4(out, 'granite', ...(e > 0 ? p : p.reverse()), WORN);
      }
      if (detail > 1) {
        const pitch = detail === 3 ? 1.7 : 7,
          n = Math.round((b - a - thick * 2) / pitch);
        for (let i = 0; i < n; i++) {
          const u = a + thick + ((b - a - thick * 2) * (i + 0.25)) / n;
          back(u, u + pitch / 2, 0.32, 4.9, -thick - 0.06, STRIPE, 'plaster');
        }
      }
    }
}

/** The tank's opening in the roofs and the depth of its colonnade. */
const TANK = { x0: -23, z0: 54, x1: 28, z1: 91, deep: 6, floor: 1, top: 7.4 };

/** The Golden Lotus tank: colonnade, striped steps, green water, the lamp column and the lotus. */
function tank(out, detail) {
  const { x0, z0, x1, z1, deep, floor, top } = TANK;
  const t = { at: [(x0 + x1) / 2, (z0 + z1) / 2], turn: false },
    l = (x1 - x0) / 2,
    w = (z1 - z0) / 2;
  const inward = (k, inset) => {
    // Facades that look into the court: the opposite side's frame, moved.
    const { F, half } = side(t, k, l - inset, w - inset);
    const [ax, az] = F.along;
    return { F: facade(F.origin, [-ax, -az]), half };
  };
  const eave = 5.2,
    steps = [1, 2, 4, 8][detail],
    tread = 6.6 / steps,
    rise = (floor + 2.9) / steps;
  for (let k = 0; k < 4; k++) {
    const { F, half } = inward(k, 0);
    // Fascia and curved eave over the columns.
    flat(out, 'plaster', F, -half, half, eave, top + 0.35, 0, WALL);
    quad4(out, 'plaster', F.P(half, top + 0.35, 0), F.P(-half, top + 0.35, 0), F.P(-half - 0.5, top + 0.35, -0.5), F.P(half + 0.5, top + 0.35, -0.5), WALL);
    quad4(out, 'plaster', F.P(-half - 0.5, top - 0.2, -0.5), F.P(half + 0.5, top - 0.2, -0.5), F.P(half + 0.5, top + 0.35, -0.5), F.P(-half - 0.5, top + 0.35, -0.5), WORN);
    if (detail > 0) {
      // The gallery behind them: floor, ceiling, back wall.
      quad4(out, 'granite', F.P(-half, floor, 0), F.P(half, floor, 0), F.P(half + deep, floor, -deep), F.P(-half - deep, floor, -deep), PAVE);
      quad4(out, 'granite', F.P(half, eave, 0), F.P(-half, eave, 0), F.P(-half - deep, eave, -deep), F.P(half + deep, eave, -deep), INSIDE);
      flat(out, 'plaster', F, -half - deep, half + deep, floor, eave, -deep, mix(WALL, INSIDE, 0.45));
    } else flat(out, 'plaster', F, -half, half, floor, eave, 0, INSIDE);
    if (detail > 1) {
      const c = (a, b, y, Y, d, D, color) => {
        quad4(out, 'plaster', F.P(-half + d, y, d), F.P(half - d, y, d), F.P(half - D, Y, D), F.P(-half + D, Y, D), color);
      };
      c(0, 0, eave + 0.1, eave + 0.5, 0.95, 0.75, CREAM);
      c(0, 0, eave + 0.5, eave + 0.9, 0.75, 0.05, CREAM);
      quad4(out, 'plaster', F.P(half - 0.95, eave + 0.1, 0.95), F.P(-half + 0.95, eave + 0.1, 0.95), F.P(-half, eave + 0.1, 0), F.P(half, eave + 0.1, 0), STRIPE);
      if (detail === 3) {
        flat(out, 'paint', F, -half + 0.1, half - 0.1, eave + 1, eave + 1.3, 0.06, RED2);
        for (let i = 0, n = Math.round(half / 1.6); i < n; i++) {
          const u = -half + 1 + ((half * 2 - 2) * (i + 0.5)) / n;
          boss(out, F, u, top - 0.18, 0.3, 0.08, [PINK, list('d77fa6')[0]], 0.05, 5);
        }
      }
      // Columns.
      const n = Math.round((half * 2) / (detail === 3 ? 3.4 : 5.6));
      for (let i = 0; i <= n; i++) {
        const u = -half + 0.35 + ((half * 2 - 0.7) * i) / n;
        if (i === n) continue;
        const shaft = (r, y, Y, d) => {
          flat(out, 'granite', F, u - r, u + r, y, Y, d + r, WHITE);
          quad4(out, 'granite', F.P(u + r, y, d + r), F.P(u + r, y, d - r), F.P(u + r, Y, d - r), F.P(u + r, Y, d + r), STONE_LIGHT);
          quad4(out, 'granite', F.P(u + r, y, d - r), F.P(u - r, y, d - r), F.P(u - r, Y, d - r), F.P(u + r, Y, d - r), STONE_LIGHT);
          quad4(out, 'granite', F.P(u - r, y, d - r), F.P(u - r, y, d + r), F.P(u - r, Y, d + r), F.P(u - r, Y, d - r), STONE_LIGHT);
        };
        shaft(0.27, floor, eave - 0.45, -0.4);
        if (detail === 3) fbox(out, 'granite', F, u - 0.7, u + 0.7, eave - 0.45, eave + 0.02, -0.75, -0.05, STONE_LIGHT, { bottom: true });
      }
    }
    // Steps down to the water, striped.
    for (let i = 0; i < steps; i++) {
      const inset = i * tread,
        y = floor - i * rise,
        h = half - inset;
      // Stripes keep their places from step to step, counted from the middle of the side.
      const band = detail === 3 ? 1.9 : detail === 2 ? 5.7 : h * 2,
        m = Math.ceil(h / band - 0.5);
      for (let j = -m; j <= m; j++) {
        const [p, q] = [Math.max(-h, (j - 0.5) * band), Math.min(h, (j + 0.5) * band)];
        if (q - p > 0.01) flat(out, 'plaster', F, p, q, y - rise, y, inset + (i ? 0 : 0.02), detail < 2 ? mix(WHITE, STRIPE, 0.5) : j % 2 ? STRIPE : WHITE);
      }
      if (i + 1 < steps || detail < 3)
        quad4(out, 'granite', F.P(-h + tread, y - rise, inset + tread), F.P(h - tread, y - rise, inset + tread), F.P(h, y - rise, inset), F.P(-h, y - rise, inset), STONE_LIGHT);
    }
  }
  const e = 6.6 - 6.6 / steps,
    y = -2.45;
  quad4(out, 'water', [x0 + e - 0.05, y, z1 - e + 0.05], [x1 - e + 0.05, y, z1 - e + 0.05], [x1 - e + 0.05, y, z0 + e - 0.05], [x0 + e - 0.05, y, z0 + e - 0.05], WATER);
  if (detail > 1) {
    lathe(out, 'gold', [-9, 73], [[y - 0.3, 0.6, 0.6], [y + 0.8, 0.6, 0.6], [y + 0.9, 0.16, 0.16], [y + 9.4, 0.13, 0.13], [y + 9.6, 0.4, 0.4], [y + 10.6, 0, 0]], detail === 3 ? 8 : 5, GOLD, { capTop: false });
    const petals = detail === 3 ? 8 : 5;
    lathe(out, 'gold', [4, 73], [[y - 0.2, 0.7, 0.7], [y + 0.5, 1.7, 1.7], [y + 1.3, 2, 2], [y + 0.8, 1.1, 1.1], [y + 1.7, 0.5, 0.5], [y + 2, 0, 0]], petals, GOLD, { capTop: false });
  }
}

/** Roofs, courts and halls between the towers. */
function halls(out, detail) {
  const { x0, z0, x1, z1, deep, top } = TANK;
  const roof = (a, b, c, d, y, color) => quad4(out, 'roof', [a, y, d], [c, y, d], [c, y, b], [a, y, b], color);
  const s = 0.5;
  // The temple proper: one flat roof inside the inner wall, cut open over the tank.
  const block = [-101, -75.5, 33, 20],
    south = [-110, 20, 40, 98];
  for (const [a, b, c, d] of [block, south]) {
    const t = { at: [(a + c) / 2, (b + d) / 2], turn: false };
    for (let k = 0; k < 4; k++) {
      const { F, half } = side(t, k, (c - a) / 2, (d - b) / 2);
      flat(out, 'granite', F, -half, half, -1.2, 5.6, 0, STONE);
      flat(out, 'plaster', F, -half, half, 5.6, 9, 0, WALL);
      quad4(out, 'plaster', F.P(-half, 9, 0), F.P(half, 9, 0), F.P(half - 0.8, 9, -0.8), F.P(-half + 0.8, 9, -0.8), WORN);
      quad4(out, 'plaster', F.P(half - 0.8, top - 0.2, -0.8), F.P(-half + 0.8, top - 0.2, -0.8), F.P(-half + 0.8, 9, -0.8), F.P(half - 0.8, 9, -0.8), WORN);
    }
  }
  const y = top - 0.2;
  roof(-100.2, -74.7, 32.2, 19.2, y, TERRACOTTA);
  roof(-109.2, 20.8, 39.2, z0 - s, y, TERRACOTTA);
  roof(-109.2, z0 - s, x0 - s, z1 + s, y, TERRACOTTA2);
  roof(x1 + s, z0 - s, 39.2, z1 + s, y, TERRACOTTA2);
  roof(-109.2, z1 + s, 39.2, 97.2, y, TERRACOTTA);
  void deep;
  if (detail > 0) {
    // Raised roofs of the two shrines inside their own walls.
    for (const [a, b, c, d, h, color] of [
      [-92.5, -57.5, 9.5, 19, 9.6, TERRACOTTA3],
      [-76, -37, -7.3, 4.5, 10.2, TERRACOTTA],
      [-108.6, 21.4, -37.4, 71, 9.6, TERRACOTTA3],
      [-98, 30, -44, 63.5, 10.2, TERRACOTTA],
      [-76, -74.4, -34.3, -58.5, 8.6, TERRACOTTA2],
      [14.2, -74.4, 31.8, -47, 8.8, TERRACOTTA2],
    ])
      hall(out, [a, b, c, d], y - 0.05, h, detail, { wall: WORN, roof: color, lip: 0.9, rim: 0.7 });
  } else {
    hall(out, [-92.5, -57.5, 9.5, 19], y - 0.05, 9.4, 0, { wall: WORN, roof: TERRACOTTA3 });
    hall(out, [-108.6, 21.4, -37.4, 71], y - 0.05, 9.4, 0, { wall: WORN, roof: TERRACOTTA3 });
  }
  // Thousand Pillar Hall, with an open front to the south and its raised nave.
  const pillar = [55.5, -107.6, 126.6, -34.4];
  hall(out, pillar, -1.2, 7.8, detail, { wall: WALL, roof: TERRACOTTA2, lip: 0.6 });
  if (detail > 0) hall(out, [86, -106.5, 97, -35.6], 7.1, 9.2, detail, { wall: WALL, roof: TERRACOTTA3 });
  if (detail > 1) {
    const F = facade([55.5, -34.4], [1, 0]),
      n = detail === 3 ? 15 : 8;
    for (let i = 0; i < n; i++) {
      const w = 71.1 / n,
        u = w * i;
      flat(out, 'plaster', F, u + w * 0.13, u + w * 0.87, 0.5, 5.8, 0.06, INSIDE);
    }
    fbox(out, 'plaster', F, 0.2, 70.9, 6, 6.5, 0, 1.1, CREAM, { bottom: true });
    if (detail === 3)
      for (let i = 0; i <= n; i++) fbox(out, 'granite', F, Math.min(70.2, Math.max(0.3, (71.1 * i) / n - 0.3)), Math.min(70.8, Math.max(0.9, (71.1 * i) / n + 0.3)), 0.2, 6, 0, 0.75, STONE_LIGHT);
  }
  // Hall of the eight Shaktis and Meenakshi Nayaka's hall, on the way from the east street.
  hall(out, [78.6, 31.6, 129.4, 63.6], -1.2, 7.6, detail, { roof: TERRACOTTA });
  hall(out, [128.6, 40.4, 141.4, 58.6], -1.2, 7.2, detail, { roof: TERRACOTTA3 });
  if (detail > 1) {
    const E = facade([141.4, 58.6], [0, -1]);
    for (const [a, b] of [[1.4, 5.6], [6.6, 11.6], [12.6, 16.8]]) flat(out, 'plaster', E, a, b, 0.4, 5.4, 0.07, INSIDE);
    fbox(out, 'paint', E, 0.3, 17.9, 5.8, 6.4, 0, 1.2, CORNICE[0], { bottom: true });
    plaque(out, E, 9.1, 7.2, 2.6, 0.3, -1.4, detail === 3 ? 11 : 7, detail, 3);
    fan(out, 'paint', HORSESHOE(detail === 3 ? 11 : 7).map(([a, b]) => E.P(9.1 + a * 2.6, 7.2 + b * 2.756, -1.4)).reverse(), BLUE);
    for (const u of [2.6, 5, 13.2, 15.6]) figure(out, E, u, 6.4, 8.6, 0.6, 0.5, [SKIN[2], CLOTH[1], GOLD], -0.3);
    for (const u of [2.6, 5, 13.2, 15.6]) fbox(out, 'paint', E, u - 0.62, u + 0.62, 6.35, 8.6, -0.9, -0.32, PINK);
  }
  // Marriage hall and the smaller houses along the walls.
  hall(out, [57.2, 10, 84.4, 25.4], -1.2, 7, detail, { roof: TERRACOTTA });
  if (detail > 0)
    for (const [a, b, c, d, h] of [
      [-134.6, -111.6, -43, -103.8, 5.4],
      [-134.6, -103.9, -127.4, -100.4, 4.6],
      [-113.4, -103.9, -105.6, -95.8, 5],
      [-55.4, -103.9, -43, -94.6, 5],
      [-115.2, -94, -107.6, -82.6, 4.8],
      [38.4, -75.3, 48.2, -65.9, 7.4],
      [60.8, -2.4, 72.6, 8, 4.4],
      [78.5, -2.4, 88.7, 7.6, 4.4],
      [41.7, 78, 52.2, 100.2, 5.2],
      [57, 77.5, 69.6, 87, 4.4],
      [-11, 110, 52.8, 115.2, 4.6],
      [60, 113.6, 98.4, 115.2, 4.2],
      [99.2, -1, 106, 6.7, 4],
      [104.6, -13, 113.6, -6, 4],
      [80.6, -27, 87.6, -16.6, 4],
      [-135.2, -58, -128.8, -34, 4.4],
    ])
      hall(out, [a, b, c, d], -1.2, h, Math.min(detail, a === -134.6 || d === 100.2 ? detail : 1), { roof: d === 115.2 ? TERRACOTTA2 : TERRACOTTA3 });
  if (detail > 1) {
    // Louvred lanterns on the roofs.
    const spots = [
      [-84, -66], [-14, -66], [4, -66], [-97, -60], [-97, -40], [-96.4, 4], [18, -40], [22, 6], [14, 30], [-10, 30], [24, 38], [4, 42], [-16, 45], [33, 62], [33, 78], [33, 92], [-28, 60], [-29, 76], [-30, 90], [-52, 80], [-72, 84], [-92, 80], [-60, 92], [-84, -48], [-50, -47], [-16, -47], [-84, 12], [-40, 12], [0, 10], [-62, 26], [-84, 26],
    ].filter((_, i) => detail === 3 || i % 4 === 0);
    for (const [x, z] of spots) {
      const inside = (x > -92 && x < 9 && z > -57 && z < 19) || (x > -108 && x < -38 && z > 22 && z < 70);
      const Y = inside ? 8.6 : y;
      abox(out, 'plaster', [x - 1.2, Y, z - 1], [x + 1.2, Y + 1, z + 1], WALL, { bottom: false });
      const c = [[x - 1.6, Y + 0.95, z + 1.4], [x + 1.6, Y + 0.95, z + 1.4], [x + 1.6, Y + 0.95, z - 1.4], [x - 1.6, Y + 0.95, z - 1.4]];
      for (let i = 0; i < 4; i++) tri(out, 'roof', c[i], c[(i + 1) % 4], [x, Y + 1.8, z], TERRACOTTA2);
    }
  }
  // The paved courts between the walls.
  const pave = (a, b, c, d) => quad4(out, 'granite', [a, 0.32, d], [c, 0.32, d], [c, 0.32, b], [a, 0.32, b], PAVE);
  pave(OUT.x0 + 1, OUT.z0 + 1, OUT.x1 - 1, -75);
  pave(OUT.x0 + 1, 97.5, OUT.x1 - 1, OUT.z1 - 1);
  pave(OUT.x0 + 1, -75, -100, 97.5);
  pave(32, -75, OUT.x1 - 1, 97.5);
}

function build(out, detail) {
  enclosure(out, detail);
  halls(out, detail);
  tank(out, detail);
  for (const t of TALL) gopuram(out, t, detail);
  gopuram(out, CHITRA, detail);
  for (const t of SMALL) gopuram(out, t, detail);
  for (const t of TINY) gopuram(out, t, detail);
  vimana(out, [-56.4, -17], 4.6, 8.6, 20.5, detail);
  vimana(out, [-82.5, 46], 4.3, 8.6, 18.5, detail);
}

const wrap = (draw, maxTriangles) =>
  layered(outward(draw, { maxTriangles }), { over: ['granite', 'roof', 'plaster', 'paint', 'gold', 'water'] });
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
