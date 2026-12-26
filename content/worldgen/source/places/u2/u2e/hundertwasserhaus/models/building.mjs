/**
 * Hundertwasserhaus, Vienna (Friedensreich Hundertwasser with Joseph Krawina, 1983–85): a council block
 * whose storeys are painted as a patchwork of white, blue, ochre, red and purple cells between wavering
 * lines of dark mosaic, with no two windows alike, roof terraces that climb in steps under full-grown trees,
 * a gold and a dark onion dome, a glazed stair tower on Löwengasse and a café terrace on ceramic columns.
 *
 * Frame (footprint.json): +X runs south along Löwengasse's return, +Z runs west, so the Kegelgasse front
 * faces -X and the Löwengasse front faces +Z; the café corner stands at (-10, 20). The plan is the mapped
 * one; storeys are 2.95 m over a 4.2 m ground floor, read from the photographs in reference-observations.json.
 * One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { beam, sphere } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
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
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.95 },
  paint: { slot: 'wall', graph: 'stucco', roughness: 0.93 },
  brick: { slot: 'trim', graph: 'brick', roughness: 0.95 },
  trim: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.6 },
  dome: { slot: 'roof', graph: 'metal_painted', roughness: 0.42, metallic: 0.35 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.35 },
  leaf: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 1 },
};

const WHITE = rgb('d9d3c3'),
  BLUE = rgb('5571b3'),
  SKY = rgb('8d9bc0'),
  PURPLE = rgb('8c85ad'),
  OCHRE = rgb('c08d3c'),
  RED = rgb('a8545a'),
  ORANGE = rgb('b9693f'),
  PINK = rgb('bd8a82'),
  SLATE = rgb('55565b'),
  GREY = rgb('877f80'), // the weathered mosaic render of the walls between the painted fronts
  OLD = rgb('a3907c');
const JOINT = rgb('474e5b'),
  SHADOW = rgb('4c4a47'),
  BRICK = rgb('976f5e'),
  GLASS = rgb('35424f'),
  FRAME = rgb('3a3430'),
  STEEL = rgb('2c3b4d'),
  GOLD = rgb('d6a63a'),
  DARK_DOME = rgb('46555c'),
  STONE = rgb('dcd8cd'),
  ROOF = rgb('6f7a55'),
  TILE = rgb('e4e4e0');
const LEAVES = ['5f7a3a', '6f8a43', '4f6b34', '7d9048', '587238'].map(rgb);
const KEYS = ['b8342e', '2f8a4c', '2b3f8c', 'd9b530'].map(rgb);
const POTS = [
  ['c8a43c', '2f5f9c', 'a53a30'],
  ['2f5f9c', 'd9d3c3', '30343a'],
  ['a0705c', 'd9d3c3', '3d6f58'],
  ['a53a30', 'd9b530', 'd9d3c3'],
].map((p) => p.map(rgb));

const G = 4.2,
  H = 2.95;
const lvl = (k) => G + H * k;
const pick = (detail, ...v) => v[detail];
const noise = (n) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};
const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);

/** How far a storey line wanders from level, `s` metres along the street. */
const wave = (s, k, amp) =>
  amp * (0.62 * Math.sin(0.62 * s + k * 1.9) + 0.38 * Math.sin(1.45 * s + k * 2.7 + 1));

/** One painted cell between two wavering lines. */
function cell(out, F, u0, u1, y0, y1, color, detail, { amp = 0.34, k0 = 0, k1 = 1, d, off = 0, lo = true, hi = true, slot = 'paint' } = {}) {
  const n = pick(detail, 1, 2, 4, 8),
    g = pick(detail, 0, 0.14, 0.11, 0.1),
    D = d ?? pick(detail, 0.12, 0.14, 0.1, 0.07);
  const a = u0 + g,
    b = u1 - g;
  const low = (u) => y0 + (lo ? g + wave(u + off, k0, amp) : 0),
    high = (u) => y1 + (hi ? wave(u + off, k1, amp) - g : 0);
  // The dark mosaic line shows between the cells, and only there.
  if (detail > 0) flat(out, slot, F, u0, u1, y0, y1, D / 2, JOINT);
  for (let i = 0; i < n; i++) {
    const p = a + ((b - a) * i) / n,
      q = a + ((b - a) * (i + 1)) / n;
    quad4(out, slot, F.P(p, low(p), D), F.P(q, low(q), D), F.P(q, high(q), D), F.P(p, high(p), D), color);
  }
}

/** A window with its dark frame, one mullion, and the coloured keystone every window here has. */
function win(out, F, u, y, w, h, detail, seed, { d, key = true, surround } = {}) {
  const D = d ?? pick(detail, 0.24, 0.28, 0.16, 0.1);
  if (detail < 2) return flat(out, 'glass', F, u - w / 2, u + w / 2, y, y + h, D, GLASS);
  const e = 0.12;
  if (surround && detail > 1) flat(out, 'paint', F, u - w / 2 - 0.42, u + w / 2 + 0.42, y - 0.38, y + h + 0.4, D, surround);
  if (surround) return win(out, F, u, y, w, h, detail, seed, { d: D + 0.05, key });
  if (detail === 3) {
    for (const [a, b, p, q] of [
      [u - w / 2 - e, u - w / 2, y - e, y + h + e],
      [u + w / 2, u + w / 2 + e, y - e, y + h + e],
      [u - w / 2, u + w / 2, y - e, y],
      [u - w / 2, u + w / 2, y + h, y + h + e],
    ])
      fbox(out, 'trim', F, a, b, p, q, 0, D + 0.1, FRAME);
    flat(out, 'glass', F, u - w / 2, u + w / 2, y, y + h, D, GLASS);
    const cut = u + (w > 1.2 ? 0 : (noise(seed) - 0.5) * 0.1);
    flat(out, 'trim', F, cut - 0.05, cut + 0.05, y, y + h, D + 0.05, FRAME);
    flat(out, 'trim', F, u - w / 2, u + w / 2, y + h * 0.68, y + h * 0.68 + 0.09, D + 0.05, FRAME);
  } else {
    flat(out, 'trim', F, u - w / 2 - e, u + w / 2 + e, y - e, y + h + e, D, FRAME);
    flat(out, 'glass', F, u - w / 2, u + w / 2, y, y + h, D + 0.05, GLASS);
  }
  if (!key) return;
  const c = KEYS[Math.floor(noise(seed * 3.7) * 4)],
    t = y + h + 0.16;
  quad4(out, 'trim', F.P(u - 0.14, t, D + 0.03), F.P(u + 0.14, t, D + 0.03), F.P(u + 0.24, t + 0.36, D + 0.03), F.P(u - 0.24, t + 0.36, D + 0.03), c);
}

/** The iron balcony baskets on their stone bowls. */
function balcony(out, F, u, y, detail) {
  if (detail < 2) return fbox(out, 'trim', F, u - 0.8, u + 0.8, y - 0.5, y + 0.9, 0, 0.9, SHADOW, { bottom: true });
  const [x, , z] = F.P(u, y, 0.25);
  const n = detail === 3 ? 12 : 8;
  lathe(out, 'wall', [x, z], [[y - 0.9, 0.1, 0.1], [y - 0.55, 0.6, 0.6], [y, 0.95, 0.95]], n, STONE);
  for (const h of detail === 3 ? [0.1, 0.95] : [0.95])
    lathe(out, 'trim', [x, z], [[y + h, 0.98, 0.98], [y + h + 0.08, 0.98, 0.98]], n, FRAME, { capTop: false });
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2,
      c = Math.cos(a),
      s = Math.sin(a);
    if (c * F.normal[0] + s * F.normal[1] < -0.2) continue;
    beam(out, 'trim', [x + c * 0.95, y, z + s * 0.95], [x + c * (detail === 3 ? 1.12 : 0.97), y + 0.5, z + s * (detail === 3 ? 1.12 : 0.97)], 0.06, 0.06, FRAME);
    beam(out, 'trim', [x + c * (detail === 3 ? 1.12 : 0.97), y + 0.5, z + s * (detail === 3 ? 1.12 : 0.97)], [x + c * 0.97, y + 1, z + s * 0.97], 0.06, 0.06, FRAME);
  }
}

/** A tree tenant: a trunk and two or three uneven crowns. */
function tree(out, x, z, y, h, r, detail, seed) {
  const c = LEAVES[Math.floor(noise(seed) * LEAVES.length)];
  const sides = pick(detail, 4, 4, 5, 7);
  const blob = (bx, bz, by, bh, br, color, turn) =>
    lathe(
      out,
      'leaf',
      [bx, bz],
      detail < 2
        ? [
            [by, br * 0.55, br * 0.55],
            [by + bh * 0.45, br, br],
            [by + bh, 0, 0],
          ]
        : [
            [by, br * 0.35, br * 0.35],
            [by + bh * 0.25, br * 0.92, br * 0.86],
            [by + bh * 0.55, br, br * 0.95],
            [by + bh * 0.84, br * 0.62, br * 0.66],
            [by + bh, 0, 0],
          ],
      sides,
      color,
      { rotation: turn, capBottom: true },
    );
  if (detail > 1) beam(out, 'leaf', [x, y - 0.3, z], [x + 0.1, y + h * 0.45, z], 0.2, 0.2, rgb('5d5145'));
  blob(x, z, y + h * (detail > 1 ? 0.24 : 0.05), h * (detail > 1 ? 0.76 : 0.95), r, c, seed);
  if (detail < 2) return;
  const a = seed * 2.4;
  blob(x + Math.cos(a) * r * 0.7, z + Math.sin(a) * r * 0.7, y + h * 0.18, h * 0.5, r * 0.68, LEAVES[Math.floor(noise(seed + 9) * 5)], seed + 1);
  if (detail === 3) blob(x - Math.cos(a) * r * 0.75, z - Math.sin(a + 0.5) * r * 0.7, y + h * 0.34, h * 0.44, r * 0.6, LEAVES[Math.floor(noise(seed + 5) * 5)], seed + 2);
}

/** An onion dome on its drum. */
function onion(out, [x, z], y, r, color, detail) {
  const sides = pick(detail, 6, 8, 12, 20);
  const p = [
    [0, 0.62],
    [0.22, 0.86],
    [0.5, 1],
    [0.8, 0.95],
    [1.12, 0.7],
    [1.42, 0.38],
    [1.78, 0.14],
    [2.35, 0.05],
  ];
  const use = detail < 2 ? p.filter((_, i) => i % 2 === 0 || i === 7) : p;
  lathe(out, 'dome', [x, z], use.map(([a, b]) => [y + a * r, b * r, b * r]), sides, color);
  if (detail > 1) sphere(out, 'dome', [x, y + 2.42 * r, z], [0.16, 0.16, 0.16], color, 6, 4);
}

/** A bulging ceramic column in bands of glaze. */
function pot(out, [x, z], y0, y1, detail, seed) {
  const c = POTS[seed % POTS.length],
    n = pick(detail, 4, 5, 8, 12),
    h = y1 - y0;
  if (detail < 2) return lathe(out, 'trim', [x, z], [[y0, 0.42, 0.42], [y1, 0.42, 0.42]], n, c[0], { capTop: false });
  const rows = [
    [0, 0.42],
    [0.1, 0.36],
    [0.32, 0.5],
    [0.5, 0.36],
    [0.72, 0.48],
    [0.92, 0.33],
    [1, 0.46],
  ];
  for (let i = 0; i + 1 < rows.length; i++)
    lathe(out, 'trim', [x, z], [rows[i], rows[i + 1]].map(([t, r]) => [y0 + h * t, r, r]), n, c[i % 3], { capTop: false });
}

/** A wavering brick parapet with white balls on its peaks. */
function parapet(out, F, u0, u1, y, h, detail, { balls = 0, color = BRICK, slot = 'brick', amp = 0.4, t = 0.4 } = {}) {
  const n = detail < 2 ? 1 : Math.max(2, Math.round((u1 - u0) / pick(detail, 9, 9, 1.8, 0.9)));
  const top = (u) => y + h + (detail < 2 ? 0 : amp * Math.sin(1.05 * u + 0.6) * 0.7);
  for (let i = 0; i < n; i++) {
    const a = u0 + ((u1 - u0) * i) / n,
      b = u0 + ((u1 - u0) * (i + 1)) / n;
    quad4(out, slot, F.P(a, y, 0), F.P(b, y, 0), F.P(b, top(b), 0), F.P(a, top(a), 0), color);
    quad4(out, slot, F.P(b, y, -t), F.P(a, y, -t), F.P(a, top(a), -t), F.P(b, top(b), -t), color);
    quad4(out, slot, F.P(a, top(a), 0), F.P(b, top(b), 0), F.P(b, top(b), -t), F.P(a, top(a), -t), color);
  }
  for (const [u, s] of [[u0, -1], [u1, 1]]) {
    const q = [F.P(u, y, -t), F.P(u, y, 0), F.P(u, top(u), 0), F.P(u, top(u), -t)];
    quad4(out, slot, ...(s < 0 ? q : q.reverse()), color);
  }
  if (detail > 1)
    for (let i = 0; i < balls; i++) {
      const u = u0 + ((u1 - u0) * (i + 0.5)) / balls;
      const [x, , z] = F.P(u, 0, -t / 2);
      sphere(out, 'trim', [x, top(u) + 0.3, z], [0.38, 0.38, 0.38], STONE, detail === 3 ? 10 : 6, detail === 3 ? 6 : 4);
    }
}

/** Broken mirror and chequer patches scattered over the grey walls. */
function mosaics(out, F, [u0, u1], [y0, y1], count, detail, seed, d) {
  if (detail < 1) return;
  for (let i = 0; i < count; i++) {
    const u = u0 + (u1 - u0) * noise(seed + i * 1.37),
      y = y0 + (y1 - y0) * noise(seed + i * 2.71 + 4),
      s = 0.22 + 0.3 * noise(seed + i * 0.77);
    const w = s * (noise(seed + i) > 0.5 ? 1.5 : 0.9);
    if (detail < 3 || i % 3) flat(out, 'trim', F, u - w, u + w, y - s, y + s, d, TILE);
    else
      for (let p = 0; p < 3; p++)
        for (let q = 0; q < 3; q++)
          flat(out, 'trim', F, u - s + (p * 2 * s) / 3, u - s + ((p + 1) * 2 * s) / 3, y - s + (q * 2 * s) / 3, y - s + ((q + 1) * 2 * s) / 3, d, (p + q) % 2 ? TILE : rgb('20242a'));
  }
}

// --------------------------------------------------------------------------------- Kegelgasse

const WX = -13.95;
const K = facade([WX, 0], [0, 1]); // u is z; d runs out into Kegelgasse
/** [u0, u1, out, first storey, colours upward, windows per storey as [du, w, h]] */
const COLUMNS = [
  [-29.7, -22.3, -0.75, 0, [OLD, BLUE, WHITE, PURPLE, PINK]],
  [-22.3, -13.5, 0.35, 0, [OLD, OCHRE, WHITE, OCHRE, PINK]],
  [-13.5, -9.7, 0, 0, [RED, WHITE, BLUE, WHITE, WHITE]],
  [-9.7, -5.9, 0, 0, [RED, WHITE, BLUE, SKY]],
  [-5.9, -2.1, 0, 2, [WHITE, ORANGE, OCHRE]],
];

function windowsOf(out, F, u0, u1, k, detail, seed, count, d) {
  const span = (u1 - u0) / count;
  for (let i = 0; i < count; i++) {
    const n = seed * 13 + i * 7 + k * 31;
    const w = 0.85 + Math.round(noise(n) * 3) * 0.32,
      h = 1.25 + Math.round(noise(n + 3) * 2) * 0.28;
    const u = u0 + span * (i + 0.5) + (noise(n + 5) - 0.5) * span * 0.18;
    win(out, F, u, lvl(k) + 0.85 + (noise(n + 8) - 0.5) * 0.3, Math.min(w, span - 0.5), h, detail, n, {
      d,
      surround: detail > 1 && noise(n + 11) > 0.72 ? (noise(n + 12) > 0.5 ? OCHRE : SKY) : undefined,
    });
  }
}

function kegelgasse(out, detail) {
  const solid = (z0, z1, x0, x1, y, Y, color = GREY, bottom = false) =>
    abox(out, 'wall', [x0, y, z0], [x1, Y, z1], color, { bottom });
  // Eastern houses, with the two-storey head on the second.
  solid(-29.7, -22.3, -13.2, 4.25, -1.2, 19.1);
  solid(-22.3, -13.5, -14.3, 0, -1.2, 25);
  solid(-22.3, -13.5, 0, 4.25, -1.2, 19.1);
  solid(-13.5, -2.1, WX, -0.6, 4.2, 19.1, GREY, true);
  solid(-13.5, -2.1, -11.6, -0.6, -1.2, 4.3, SHADOW);
  // The stretch down to the corner steps down in terraces.
  solid(-2.1, 4.2, -11.95, -0.6, 4.2, 16, GREY, true);
  solid(4.2, 13.2, -11.95, -0.6, 4.2, 13, GREY, true);
  solid(-2.1, 13.2, -9.6, -0.6, -1.2, 4.3, SHADOW);

  // Planted roofs and brick-paved terraces.
  const roof = (z0, z1, x0, x1, y, slot = 'leaf', color = ROOF) => abox(out, slot, [x0, y, z0], [x1, y + 0.22, z1], color, { bottom: false });
  roof(-29.5, -22.5, -12.8, 4, 19.1);
  roof(-22.3, -13.7, -13.9, -0.3, 25.4);
  roof(-22.3, -13.7, 0.1, 4, 19.1);
  roof(-13.3, -2.3, -13.5, -0.9, 19.1);
  roof(-1.9, 4, -11.5, -0.9, 16, 'brick', rgb('8d7a63'));
  roof(4.4, 13, -11.5, -0.9, 13);
  for (const [c, [u0, u1, push, from, colors]] of COLUMNS.entries()) {
    const F = facade([WX - push, 0], [0, 1]);
    colors.forEach((color, i) => {
      const k = from + i;
      const old = color === OLD;
      cell(out, F, u0, u1, k === 0 && old ? 0.3 : lvl(k), lvl(k + 1), color, detail, {
        k0: k,
        k1: k + 1,
        lo: !(k === 0),
        hi: i < colors.length - 1,
      });
      windowsOf(out, F, u0 + 0.2, u1 - 0.2, k, detail, c + 1, c === 1 ? 3 : 2);
    });
    if (c < 2 && detail > 1) {
      // Rusticated courses and shop windows of the house front that stood here before.
      for (let j = 0; j < (detail === 3 ? 9 : 5); j++)
        flat(out, 'trim', F, u0 + 0.15, u1 - 0.15, 0.8 + (j * 6) / (detail === 3 ? 9 : 5), 0.88 + (j * 6) / (detail === 3 ? 9 : 5), detail === 3 ? 0.085 : 0.13, rgb('85735f'));
      for (const t of c ? [0.18, 0.5, 0.82] : [0.8]) win(out, F, u0 + (u1 - u0) * t, 0.9, 1.4, 2.1, detail, t, { key: false, d: 0.18 });
    }
    if (c === 0) {
      const o = [[u0 + 0.8, 0.3], ...roundArch(1.9, pick(detail, 2, 4, 8, 12)).map(([a, y]) => [u0 + 2.7 + a, 2 + y]), [u0 + 4.6, 0.3]];
      fan(out, 'glass', o.reverse().map(([u, y]) => F.P(u, y, pick(detail, 0.26, 0.28, 0.2, 0.16))), rgb('1f2023'));
    }
  }
  // Two more storeys on the second house, held out on brackets.
  const T = facade([WX - 1, 0], [0, 1]);
  solid(-22.5, -13.3, WX - 1, -9, lvl(5) - 0.15, 25.4, GREY, true);
  cell(out, T, -22.5, -13.3, lvl(5) - 0.1, lvl(6), WHITE, detail, { k1: 6, lo: false });
  cell(out, T, -22.5, -13.3, lvl(6), 25.35, SKY, detail, { k0: 6, hi: false });
  for (const k of [5, 6]) windowsOf(out, T, -22.2, -13.6, k, detail, 21 + k, k === 5 ? 4 : 2);
  if (detail > 1)
    for (const z of [-22, -14.2]) fbox(out, 'wall', K, z - 0.35 + 0, z + 0.65, lvl(5) - 1.3, lvl(5) - 0.1, 0, 0.85, SHADOW, { bottom: true });
  // The white bay with its pointed foot and gable, over the balconies.
  bay(out, detail);
  // Grey mosaic wall that swells over the passage.
  {
    const n = pick(detail, 1, 2, 5, 10);
    for (let i = 0; i < n; i++) {
      const a = -5.9 + (3.8 * i) / n,
        b = -5.9 + (3.8 * (i + 1)) / n,
        low = (u) => 4.25 + 1.7 * Math.sin(((u + 5.9) / 3.8) * Math.PI);
      const p = pick(detail, 0.12, 0.14, 0.1, 0.07);
      quad4(out, 'paint', K.P(a, low(a), p), K.P(b, low(b), p), K.P(b, lvl(2) + 0.1, p), K.P(a, lvl(2) + 0.1, p), SLATE);
    }
    mosaics(out, K, [-5.4, -2.6], [6.4, 9.6], pick(detail, 0, 3, 9, 14), detail, 3.3, pick(detail, 0.2, 0.28, 0.17, 0.12));
    win(out, K, -4, 7.4, 0.8, 0.9, detail, 5, { key: false });
  }
  if (detail > 0) {
    balcony(out, K, -7, lvl(1) + 0.5, detail);
    balcony(out, K, -8.6, lvl(3) + 0.45, detail);
    balcony(out, K, -4.6, lvl(3) + 0.3, detail);
    balcony(out, facade([WX - 0.35, 0], [0, 1]), -20.6, lvl(4) + 0.6, detail);
  }
  // Colonnade under the painted storeys.
  if (detail > 0)
    for (const [i, z] of [-12.9, -9.7, -6.4, -2.4].entries()) pot(out, [WX + 0.7, z], -0.3, 4.25, detail, i);
  for (const [i, z] of [1.6, 5.2, 8.8].entries()) if (detail > 0) pot(out, [-11.3, z], -0.3, 4.25, detail, i + 1);

  // The lower stretch.
  const E = facade([-11.95, 0], [0, 1]);
  for (const [u0, u1, colors] of [
    [-2.1, 4.2, [WHITE, PURPLE, WHITE, SKY]],
    [4.2, 9.3, [BLUE, WHITE, OCHRE]],
  ])
    colors.forEach((color, k) => {
      cell(out, E, u0, u1, lvl(k), k === colors.length - 1 ? (u0 < 0 ? 16 : 13) : lvl(k + 1), color, detail, { k0: k, k1: k + 1, lo: k > 0, hi: k < colors.length - 1 });
      windowsOf(out, E, u0 + 0.2, u1 - 0.2, k, detail, 40 + u0, 2);
    });
  // The blue house, leaning its slanted foot on the terrace.
  solid(9.3, 13.4, -12.9, -7.5, 4.2, 13.4, BLUE, true);
  {
    const D = facade([-12.9, 0], [0, 1]);
    const y = 13.4;
    quad4(out, 'paint', [-13.1, y, 13.6], [-7.4, y, 13.6], [-7.4, y + 1.6, 9.1], [-13.1, y + 1.6, 9.1], ROOF);
    tri(out, 'paint', [-12.9, y, 13.4], [-12.9, y + 1.5, 9.3], [-12.9, y, 9.3], BLUE);
    tri(out, 'paint', [-7.5, y, 9.3], [-7.5, y + 1.5, 9.3], [-7.5, y, 13.4], BLUE);
    quad4(out, 'paint', [-7.5, y, 9.3], [-12.9, y, 9.3], [-12.9, y + 1.5, 9.3], [-7.5, y + 1.5, 9.3], BLUE);
    windowsOf(out, D, 9.5, 13.2, 2, detail, 61, 2);
    windowsOf(out, D, 11, 13.3, 1, detail, 63, 1);
    const Q = facade([0, 13.4], [1, 0]);
    windowsOf(out, Q, -12.7, -10, 2, detail, 65, 1);
    if (detail > 0) {
      // Buttress sloping out to the terrace.
      quad4(out, 'paint', [-14.6, 4.6, 9.4], [-14.6, 4.6, 10.8], [-12.9, 9.8, 10.8], [-12.9, 9.8, 9.4], BLUE);
      tri(out, 'paint', [-14.6, 4.6, 10.8], [-12.9, 4.6, 10.8], [-12.9, 9.8, 10.8], BLUE);
      tri(out, 'paint', [-12.9, 4.6, 9.4], [-14.6, 4.6, 9.4], [-12.9, 9.8, 9.4], BLUE);
    }
  }
  // Brick parapets of the terraces.
  const rail = (F, a, b, y, h, balls = 0) => parapet(out, F, a, b, y, h, detail, { balls });
  rail(facade([-13.2, 0], [0, 1]), -29.7, -22.5, 19.1, 1.3);
  rail(facade([WX, 0], [0, 1]), -13.3, -9.7, 19.1, 1.2, 1);
  rail(facade([-11.95, 0], [0, 1]), -2.1, 4.2, 16, 1.1, 2);
  rail(facade([-11.95, 0], [0, 1]), 4.2, 9.3, 13, 1.1, 2);
  rail(facade([0, 4.2], [1, 0]), -11.6, -3, 16, 1.1, 0);
  rail(facade([WX - 1, 0], [0, 1]), -22.5, -13.3, 25.4, 0.8, 0);
}

/** The projecting white bay under its broken gable. */
function bay(out, detail) {
  const F = facade([WX - 1.1, 0], [0, 1]),
    a = -9.6,
    b = -3.4,
    m = -6.5,
    y = lvl(4) + 0.6,
    Y = 21,
    back = -5;
  const foot = (u) => y + (detail < 2 ? 0 : 0.9 * (1 - Math.abs(u - m) / 3.1));
  const top = (u) => Y + 1.6 * (1 - Math.abs(u - m) / 3.1);
  for (const [p, q] of [[a, m], [m, b]]) {
    quad4(out, 'paint', F.P(p, foot(p), 0), F.P(q, foot(q), 0), F.P(q, top(q), 0), F.P(p, top(p), 0), WHITE);
    quad4(out, 'wall', F.P(q, foot(q), 0), F.P(p, foot(p), 0), F.P(p, foot(p) - 0.7, -1.4), F.P(q, foot(q) - 0.7, -1.4), SHADOW);
    quad4(out, 'brick', F.P(p, top(p) + 0.02, 0.15), F.P(q, top(q) + 0.02, 0.15), F.P(q, top(q) + 0.02, back), F.P(p, top(p) + 0.02, back), BRICK);
    quad4(out, 'wall', F.P(q, 18.8, back), F.P(p, 18.8, back), F.P(p, top(p), back), F.P(q, top(q), back), WHITE);
  }
  quad4(out, 'paint', F.P(a, foot(a) - 0.6, back), F.P(a, foot(a), 0), F.P(a, top(a), 0), F.P(a, top(a), back), WHITE);
  quad4(out, 'paint', F.P(b, foot(b), 0), F.P(b, foot(b) - 0.6, back), F.P(b, top(b), back), F.P(b, top(b), 0), WHITE);
  for (const [u, h, w] of [[-8.6, 1.5, 1.2], [-6.4, 1, 0.8], [-4.4, 1.2, 0.8]])
    win(out, F, u, 18.6, w, h, detail, u * 5, { d: pick(detail, 0.12, 0.14, 0.08, 0.06) });
}

// --------------------------------------------------------------------------------- café corner

const BASTION = [
  [-2.6, 13],
  [-12.6, 13],
  [-12.6, 19.3],
  [-11.4, 19.6],
  [-10.9, 22],
  [-9.5, 23.5],
  [-7.3, 24.1],
  [-4.5, 23.3],
  [-2.6, 21.7],
];
const TERRACE = [
  [-14.8, 12.6],
  [-17.2, 16.6],
  [-17.2, 25.8],
  [-16, 26.9],
  [-2.1, 24.5],
  [-1.1, 23.5],
  [-1.1, 21.2],
  [-2.6, 13],
];

function corner(out, detail) {
  extrude(out, 'wall', BASTION, -1.2, 4, SHADOW, { top: false });
  extrude(out, 'wall', BASTION, 4, 10.2, GREY, { topSlot: 'leaf', topColor: ROOF });
  extrude(out, 'wall', TERRACE, 3.75, 4.25, rgb('6d7478'), { bottom: true });
  // Painted storeys: ochre below, white above, brick crown.
  for (let i = 2; i < 8; i++) {
    const F = wallFace(BASTION[i], BASTION[i + 1]);
    const off = i * 3.1;
    cell(out, F, 0, F.length, 4.3, 7, OCHRE, detail, { k1: 5, lo: false, off, amp: 0.25 });
    cell(out, F, 0, F.length, 7, 9.7, WHITE, detail, { k0: 5, hi: false, off, amp: 0.25 });
    if (F.length > 1.7)
      for (const k of [0, 1])
        for (const t of F.length > 5 ? [0.25, 0.72] : [0.5])
          win(out, F, F.length * t, 4.9 + 2.75 * k, k ? 1.15 : 0.9, 1.3, detail, i * 9 + k);
  }
  for (let i = 1; i < 8; i++) {
    const F = wallFace(BASTION[i], BASTION[i + 1]);
    parapet(out, facade(F.P(0, 0, 0.12).filter((_, j) => j !== 1), F.along), 0, F.length, 9.7, 1.5, detail, { balls: F.length > 2.2 ? 1 : 0, amp: 0.3 });
  }
  // Terrace parapet, blue washes on grey, its scallops edged in brick.
  for (let i = 0; i < 6; i++) {
    const F = wallFace(TERRACE[i], TERRACE[i + 1]);
    parapet(out, F, 0, F.length, 4.2, 0.95, detail, { color: rgb('8f9695'), slot: 'paint', amp: 0.28, t: 0.3 });
    if (detail > 0 && F.length > 4) {
      const n = Math.round(F.length / 3.4);
      for (let j = 0; j < n; j++) {
        const u = (F.length * (j + 0.5)) / n;
        flat(out, 'paint', F, u - 0.9, u + 0.9, 3.95, 4.65, pick(detail, 0.12, 0.14, 0.08, 0.06), j % 2 ? rgb('4f94b8') : rgb('6d8fa6'));
        if (detail === 3) {
          const [x, , z] = F.P(u + 1.4, 0, -0.15);
          sphere(out, 'trim', [x, 5.45, z], [0.22, 0.3, 0.22], STONE, 6, 4);
        }
      }
    }
  }
  const posts = [[-16.4, 17.4], [-16.4, 21.4], [-16, 25.4], [-12.6, 25.4], [-9, 24.9], [-5.6, 24.2], [-2.3, 23.3], [-14.4, 14]];
  posts.forEach((p, i) => pot(out, p, -0.3, 3.8, detail, i));
  // Kegelgasse ramp up to the terrace.
  if (detail > 0) {
    const F = facade([-16.4, 0], [0, 1]);
    fbox(out, 'paint', F, 6, 13.4, 3.3, 4.25, -3, 0, rgb('80888a'), { bottom: true });
    parapet(out, F, 6, 13.4, 4.2, 0.9, detail, { color: rgb('8f9695'), slot: 'paint', amp: 0.2, t: 0.3 });
    for (const z of [7, 10.4]) pot(out, [-15.8, z], -0.3, 3.35, detail, z > 8 ? 1 : 2);
  }
}

// --------------------------------------------------------------------------------- Löwengasse

function towerBlock(out, detail) {
  const x0 = -2.6,
    x1 = 4.6;
  // Grey wall climbing toward the street under a brick coping.
  const ring = [[5.4, 24], [11, 25.4], [15.5, 28], [20.4, 28.2]];
  for (let i = 0; i + 1 < ring.length; i++) {
    const [a, ya] = ring[i],
      [b, yb] = ring[i + 1];
    quad4(out, 'paint', [x0, -1.2, a], [x0, -1.2, b], [x0, yb - 1.4, b], [x0, ya - 1.4, a], GREY);
    quad4(out, 'brick', [x0, ya - 1.4, a], [x0, yb - 1.4, b], [x0, yb, b], [x0, ya, a], BRICK);
    quad4(out, 'wall', [x1, -1.2, b], [x1, -1.2, a], [x1, ya, a], [x1, yb, b], WHITE);
    quad4(out, 'brick', [x0, ya, a], [x0, yb, b], [x1, yb, b], [x1, ya, a], ROOF);
  }
  quad4(out, 'wall', [x1, -1.2, 5.4], [x0, -1.2, 5.4], [x0, 24, 5.4], [x1, 24, 5.4], WHITE);
  quad4(out, 'wall', [x0, -1.2, 20.4], [x1, -1.2, 20.4], [x1, 28.2, 20.4], [x0, 28.2, 20.4], GREY);
  const N = facade([2.5, 20.4], [1, 0]);
  [BLUE, WHITE, WHITE, SKY, WHITE, WHITE, BLUE, WHITE].forEach((color, k) =>
    cell(out, N, 0, 2.1, k ? lvl(k) : 0, k === 7 ? 28 : lvl(k + 1), color, detail, { k0: k, k1: k + 1, lo: k > 0, hi: k < 7, off: 27.6 }),
  );
  const F = facade([x0, 0], [0, 1]);
  for (const [u, y, w, h] of [[7.4, 21.2, 0.9, 1.1], [10, 18.6, 1, 1.4], [13.4, 24, 1, 1.4], [13.6, 20, 0.9, 1.2], [8.2, 15.4, 1, 1.2], [15.6, 16.6, 0.9, 1.3]])
    win(out, F, u, y, w, h, detail, u, { key: false });
  mosaics(out, F, [6, 16.4], [12, 25], pick(detail, 0, 10, 26, 46), detail, 17, pick(detail, 0.12, 0.14, 0.08, 0.06));
  onion(out, [1, 7.2], 24.4, 1.75, DARK_DOME, detail);
  lathe(out, 'wall', [1, 7.2], [[23.6, 1.3, 1.3], [24.5, 1.2, 1.2]], pick(detail, 6, 8, 12, 16), SLATE, { capTop: true });
  // Glazed stair and its white octagonal head.
  const c = [0.3, 19.7],
    n = 8,
    R = Math.PI / 8;
  const at = (r, i, y) => [c[0] + r * Math.cos(R + (i * Math.PI) / 4), y, c[1] + r * Math.sin(R + (i * Math.PI) / 4)];
  for (let i = 0; i < n; i++) {
    const a = at(2.35, i + 1, 0),
      b = at(2.35, i, 0);
    const S = wallFace([a[0], a[2]], [b[0], b[2]]);
    flat(out, 'glass', S, 0, S.length, -1.2, 24, 0, rgb('6a86a0'));
    if (detail > 0) {
      const cols = pick(detail, 1, 1, 3, 3),
        rows = pick(detail, 0, 6, 14, 24),
        w = pick(detail, 0, 0.16, 0.12, 0.09);
      for (let j = 0; j <= cols; j++) {
        const u = Math.min(S.length - w, Math.max(w, (S.length * j) / cols));
        if (detail === 3) fbox(out, 'trim', S, u - w / 2, u + w / 2, 0, 24, 0, 0.12, STEEL);
        else flat(out, 'trim', S, u - w / 2, u + w / 2, 0, 24, 0.12, STEEL);
      }
      for (let j = 1; j < rows; j++) flat(out, 'trim', S, 0, S.length, (24 * j) / rows - w / 2, (24 * j) / rows + w / 2, detail === 3 ? 0.08 : 0.12, STEEL);
    }
    const p = at(2.75, i + 1, 0),
      q = at(2.75, i, 0);
    const T = wallFace([p[0], p[2]], [q[0], q[2]]);
    flat(out, 'paint', T, 0, T.length, 23.9, 28.6, 0, i > 4 ? rgb('9b9a9c') : WHITE);
    flat(out, 'brick', T, 0, T.length, 28.6, 30, 0, BRICK);
    if (detail > 0) mosaics(out, T, [0.5, T.length - 0.5], [24.8, 28], detail === 1 ? 1 : 4, detail, 50 + i * 3, pick(detail, 0.12, 0.14, 0.08, 0.06));
    if (detail > 1 && i % 2) sphere(out, 'trim', [at(2.6, i, 0)[0], 30.35, at(2.6, i, 0)[2]], [0.3, 0.3, 0.3], STONE, 8, 5);
  }
  const lid = (r, y, up, slot, color) => fan(out, slot, Array.from({ length: n }, (_, i) => at(r, up ? n - i : i, y)), color);
  lid(2.75, 23.9, false, 'wall', SHADOW);
  lid(2.75, 30, true, 'leaf', ROOF);
}

const LA = [4.6, 21.45],
  LB = [24.5, 18.3];
const L = wallFace(LA, LB);

function lowengasse(out, detail) {
  const top = 22.6;
  extrude(out, 'wall', [[4.5, 5.6], [24.5, 4.4], LB, LA], -1.2, top, GREY, { topSlot: 'leaf', topColor: ROOF });
  const e = L.length;
  // Blue and white bay beside the stair, stepping back in balconies.
  const cols = [
    [0, 4.6, [BLUE, WHITE, WHITE, BLUE, WHITE, BRICK], 2],
    [12.4, 16.6, [WHITE, SKY, SKY, OCHRE, WHITE, WHITE], 2],
    [16.6, e, [SKY, WHITE, BLUE, SKY, WHITE, WHITE], 1],
  ];
  for (const [c, [u0, u1, colors, n]] of cols.entries())
    colors.forEach((color, k) => {
      cell(out, L, u0, u1, lvl(k), k === 5 ? top - 0.5 : lvl(k + 1), color, detail, { k0: k, k1: k + 1, lo: k > 0, hi: k < 5, off: 30 });
      // The loggia takes the place of the top windows in the bay beside the arches.
      if (c !== 1 || k !== 5) windowsOf(out, L, u0 + 0.2, u1 - 0.2, k, detail, 70 + c * 4, n);
    });
  // Balcony trays.
  for (const [y, a, b, d, color] of [[lvl(4), 0.3, 4.4, 1.7, BLUE], [lvl(2), 1.6, 5, 1.2, WHITE]]) {
    fbox(out, 'paint', L, a, b, y - 0.5, y + 0.5, 0, d, color, { bottom: true });
    if (detail > 0) fbox(out, 'brick', L, a, b, y + 0.5, y + 1, d - 0.25, d + 0.04, BRICK, { bottom: true });
  }
  // White front with two great arches over a planted loggia.
  const F = L;
  const a0 = 4.6,
    a1 = 12.4,
    y0 = lvl(1) + 1.2,
    y1 = lvl(4) + 1.4,
    arches = [[6.6, 1.55, 14.4], [10.4, 1.55, 14.9]],
    d = pick(detail, 0.12, 0.16, 0.12, 0.1);
  cell(out, F, a0, a1, lvl(0), y0, OCHRE, detail, { lo: false, k1: 1, off: 30 });
  windowsOf(out, F, a0 + 0.2, a1 - 0.2, 0, detail, 90, 3);
  flat(out, 'paint', F, a0, a1, y1, top - 0.5, pick(detail, 0.12, 0.16, 0.12, 0.1), WHITE);
  let left = a0;
  for (const [u, r, spring] of arches) {
    const right = u === 6.6 ? 8.5 : a1;
    const arc = roundArch(r, pick(detail, 2, 4, 8, 14)).map(([p, q]) => [u + p, spring + q]);
    flat(out, 'paint', F, left, u - r, y0, y1, d, WHITE);
    flat(out, 'paint', F, u + r, right, y0, y1, d, WHITE);
    for (let i = 0; i + 1 < arc.length; i++)
      quad4(out, 'paint', F.P(...arc[i], d), F.P(...arc[i + 1], d), F.P(arc[i + 1][0], y1, d), F.P(arc[i][0], y1, d), WHITE);
    fan(out, 'glass', [[u + r, y0], ...arc.slice().reverse(), [u - r, y0]].map(([p, q]) => F.P(p, q, 0.05)), rgb('2a2c2e'));
    if (detail > 1) {
      for (let i = 1; i < 4; i++) flat(out, 'trim', F, u - r + (i * r) / 2 - 0.06, u - r + (i * r) / 2 + 0.06, y0, spring + 0.6, 0.09, STEEL);
      const [x, , z] = F.P(u, 0, 0.7);
      pot(out, [x, z], y0, y0 + 2.8, detail, Math.round(u));
    }
    left = right;
  }
  // Dark loggia under the coping, with coloured columns.
  flat(out, 'glass', F, 5, 15.6, lvl(5) + 0.2, lvl(5) + 1.7, pick(detail, 0.24, 0.28, 0.16, 0.13), rgb('2f2d2c'));
  if (detail > 1)
    for (let i = 0; i < 4; i++) {
      const [x, , z] = F.P(6.6 + i * 2.6, 0, 0.3);
      pot(out, [x, z], lvl(5) + 0.2, lvl(5) + 1.7, detail, i);
    }
  parapet(out, F, 0, e, top - 0.5, 1.6, detail, { balls: 5 });
  // Upper steps of brick beside the stair.
  abox(out, 'brick', [4.6, top - 0.2, 12.5], [10.4, 25.2, 19.4], BRICK, { bottom: false });
  if (detail > 0) win(out, facade([4.6, 19.4], [1, 0]), 2.6, 23, 1.8, 1.4, detail, 4, { key: false, d: 0.12 });
  // Shop canopy with its brick rail, on ceramic columns.
  fbox(out, 'wall', L, 0.4, e - 0.2, 3.7, 4.2, -0.2, 2.4, rgb('6d7478'), { bottom: true });
  parapet(out, facade(L.P(0, 0, 2.4).filter((_, j) => j !== 1), L.along), 0.4, e - 0.2, 4.2, 0.75, detail, { amp: 0.2 });
  if (detail > 0) {
    flat(out, 'glass', L, 0.8, e - 0.6, 0.5, 3.2, 0.14, rgb('3b4348'));
    for (let i = 0; i < 6; i++) {
      const [x, , z] = L.P(1.4 + i * 3.45, 0, 1.9);
      pot(out, [x, z], -0.3, 3.75, detail, i);
    }
  }
}

// --------------------------------------------------------------------------------- court side

function court(out, detail) {
  abox(out, 'wall', [4, -1.2, -21.9], [24.8, 16.4, -10], WHITE, { bottom: false });
  abox(out, 'leaf', [4.3, 16.4, -21.5], [24.4, 16.7, -10.4], ROOF, { bottom: false });
  const faces = [
    [facade([0, -10], [1, 0]), 4.4, 24.4, 5, 4, [WHITE, PURPLE, WHITE, OCHRE, WHITE]],
    [facade([0, -21.9], [-1, 0]), -24.4, -4.6, 5, 4, [WHITE, WHITE, WHITE, WHITE, WHITE]],
    [facade([24.8, 0], [0, -1]), 10.4, 21.5, 3, 4, [WHITE, WHITE, WHITE, WHITE, WHITE]],
    [facade([0, 5.6], [-1, 0.06]), -24, -5, 5, 6, [WHITE, BLUE, WHITE, OCHRE, WHITE, WHITE]],
    [facade([-0.6, 0], [0, -1]), -13, 10.5, 6, 3, [WHITE, PURPLE, WHITE]],
    [facade([0, -30], [-1, 0.0]), -4, 12.8, 0, 5, [WHITE, WHITE, WHITE, WHITE, WHITE]],
    [facade([4.25, 0], [0, -1]), 22.2, 29.4, 2, 5, [WHITE, WHITE, WHITE, WHITE, WHITE]],
  ];
  for (const [f, [F, a, b, n, floors, colors]] of faces.entries()) {
    if (f === 5) {
      cell(out, facade([0, -29.7], [-1, 0]), a, b, 0, 19, WHITE, Math.min(detail, 1), { lo: false, hi: false });
      continue;
    }
    for (let k = 0; k < floors; k++) {
      const y = k === 0 ? 0 : lvl(k) - 0.6;
      cell(out, F, a, b, y, k === floors - 1 ? lvl(k + 1) - (f === 4 ? 0.2 : 0.9) : lvl(k + 1) - 0.6, colors[k], Math.min(detail, 2), { k0: k, k1: k + 1, lo: k > 0, hi: k < floors - 1, off: f * 5, amp: 0.3 });
      if (detail > 0) windowsOf(out, F, a + 0.3, b - 0.3, k, detail, 120 + f * 11, n);
    }
  }
  const rail = (F, a, b, y, h) => parapet(out, F, a, b, y, h, detail, { balls: detail === 3 ? 2 : 0 });
  rail(facade([0, -10], [1, 0]), 4.2, 24.8, 16.4, 0.9);
  rail(facade([24.8, 0], [0, -1]), 10, 21.9, 16.4, 0.9);
  rail(facade([0, -21.9], [-1, 0]), -24.8, -4.2, 16.4, 0.9);
  // Gold onion on its drum, standing on the terraces behind the bay.
  const c = [-4.6, -13.6];
  lathe(out, 'wall', c, [[18.6, 2.1, 2.1], [24.4, 1.9, 1.9]], pick(detail, 6, 8, 12, 18), rgb('a59a92'));
  if (detail > 1) lathe(out, 'brick', c, [[24.2, 2.15, 2.15], [24.9, 2.15, 2.15]], 12, BRICK);
  onion(out, c, 24.7, 1.95, GOLD, detail);
}

const TREES = [
  [-11.4, -28.2, 19.1, 6.4, 2.3],
  [-10.6, -24.6, 19.1, 7.4, 2.7],
  [-5.6, -27, 19.1, 6, 2.5],
  [0.6, -27.6, 19.1, 6.6, 2.6],
  [1.4, -23.4, 19.1, 5.4, 2.2],
  [-11.6, -11.6, 19.1, 6, 2.3],
  [-8.2, -9.6, 19.1, 6.6, 2.4],
  [-2.8, -6.4, 19.1, 7, 2.6],
  [-9.8, 0.2, 16, 6.6, 2.6],
  [-5.2, 1.6, 16, 7.6, 2.8],
  [-10.2, 6.4, 13, 6.8, 2.5],
  [-5.4, 8, 13, 7.6, 2.8],
  [-6, 17.2, 10.2, 7.2, 2.9],
  [-9.4, 19.6, 10.2, 5.2, 2.1],
  [7.4, 8.6, 22.6, 5.4, 2.3],
  [13, 9.4, 22.6, 6, 2.6],
  [18.4, 8, 22.6, 5.4, 2.4],
  [22, 13.2, 22.6, 5.8, 2.4],
  [15.4, 15.6, 22.6, 5.2, 2.2],
  [7.4, 15.6, 25.2, 3.4, 1.7],
  [2, 11.6, 25.4, 3.8, 1.6],
  [7.6, -18.4, 16.7, 6, 2.6],
  [12.8, -14.2, 16.7, 6.6, 2.8],
  [17.8, -18.2, 16.7, 6, 2.6],
  [22, -13.8, 16.7, 5.6, 2.3],
];

function trees(out, detail) {
  TREES.forEach(([x, z, y, h, r], i) => {
    if (detail === 0 && i % 2) return;
    tree(out, x, z, y, h, r, detail, i + 1);
  });
  if (detail < 2) return;
  // Shrubs over the canopy on Löwengasse and on the café terrace.
  for (const [u, d] of [[3, 1.3], [7.4, 1.4], [11.6, 1.2], [15.4, 1.4]]) {
    const [x, , z] = L.P(u, 0, d);
    tree(out, x, z, 4.2, 4.2, 1.2, detail, u);
  }
  tree(out, -5, 23.9, 4.2, 2.6, 0.8, detail, 77);
  tree(out, -14.6, 17.6, 4.2, 2.6, 0.9, detail, 78);
}

function build(out, detail) {
  kegelgasse(out, detail);
  corner(out, detail);
  towerBlock(out, detail);
  lowengasse(out, detail);
  court(out, detail);
  trees(out, detail);
}

/** From afar: the stepped masses, bands of colour with dark windows between, both domes and the trees. */
function skyline(out) {
  const box = (lo, hi, color, slot = 'paint') => abox(out, slot, lo, hi, color, { bottom: false });
  box([-13.6, -1.2, -29.7], [4.25, 20.2, -13.5], WHITE);
  box([-14.9, 19, -22.4], [-1, 25.8, -13.4], SKY);
  box([WX, -1.2, -13.5], [-0.6, 19.6, -2.1], WHITE);
  box([-15, 17.4, -9.6], [-9, 22.2, -3.4], WHITE);
  box([-11.95, -1.2, -2.1], [-0.6, 16.6, 4.2], PURPLE);
  box([-11.95, -1.2, 4.2], [-0.6, 13.6, 13.2], BLUE);
  extrude(out, 'paint', BASTION, -1.2, 11, WHITE, { topSlot: 'leaf', topColor: ROOF });
  extrude(out, 'wall', TERRACE, -1.2, 5, rgb('70787b'));
  box([-2.6, -1.2, 5.4], [4.6, 25.6, 20.4], GREY);
  lathe(out, 'glass', [0.3, 19.7], [[-1.2, 2.4, 2.4], [24, 2.4, 2.4]], 8, rgb('5f7a94'), { rotation: Math.PI / 8 });
  lathe(out, 'paint', [0.3, 19.7], [[23.9, 2.75, 2.75], [30, 2.75, 2.75]], 8, WHITE, { rotation: Math.PI / 8 });
  extrude(out, 'paint', [[4.5, 5.6], [24.5, 4.4], LB, LA], -1.2, 23.2, WHITE, { topSlot: 'leaf', topColor: ROOF });
  box([4, -1.2, -21.9], [24.8, 16.8, -10], WHITE);
  for (const [lo, hi] of [
    [[-13.4, 20.1, -29.5], [4, 20.5, -13.7]],
    [[-14.7, 25.7, -22.2], [-1.2, 26.1, -13.6]],
    [[-13.7, 19.5, -13.3], [-0.8, 19.9, -2.3]],
    [[4.2, 16.7, -21.7], [24.6, 17.1, -10.2]],
    [[-11.7, 16.5, -1.9], [-0.8, 16.9, 4]],
    [[-11.7, 13.5, 4.4], [-0.8, 13.9, 13]],
  ])
    box(lo, hi, ROOF, 'leaf');
  const K0 = facade([-13.6, 0], [0, 1]);
  const paint = [
    [K0, -29.4, -22.6, [OLD, BLUE, WHITE, PURPLE, PINK]],
    [K0, -22.4, -13.6, [OLD, OCHRE, WHITE, OCHRE, PINK]],
    [K, -13.3, -6, [RED, WHITE, BLUE, WHITE, WHITE]],
    [K, -5.9, -2.2, [SLATE, SLATE, WHITE, ORANGE, OCHRE]],
    [L, 0.3, 4.6, [BLUE, WHITE, WHITE, BLUE, WHITE]],
    [L, 12.4, 19.8, [SKY, WHITE, BLUE, OCHRE, WHITE]],
  ];
  for (const [i, [F, a, b, colors]] of paint.entries())
    colors.forEach((c, k) => {
      if (c !== WHITE) flat(out, 'paint', F, a, b, k ? lvl(k) : 0.4, lvl(k + 1), 0.12, c);
      const n = b - a > 7 ? 3 : 2;
      for (let j = 0; j < n; j++) {
        const u = a + ((b - a) * (j + 0.5)) / n + (noise(i * 9 + k * 3 + j) - 0.5) * 0.5;
        flat(out, 'glass', F, u - 0.65, u + 0.65, lvl(k) + 0.8, lvl(k) + 2.3, 0.26, GLASS);
      }
    });
  for (const u of [6.6, 10.4]) flat(out, 'glass', L, u - 1.5, u + 1.5, 8.4, 15.6, 0.14, rgb('2a2c2e'));
  onion(out, [1, 7.2], 25.4, 1.75, DARK_DOME, 0);
  lathe(out, 'wall', [-4.6, -13.6], [[18.6, 2.1, 2.1], [24.8, 1.9, 1.9]], 6, rgb('a59a92'));
  onion(out, [-4.6, -13.6], 24.7, 1.95, GOLD, 0);
  trees(out, 0);
}

const wrap = (draw, maxTriangles) =>
  layered(outward(draw, { maxTriangles }), { over: ['wall', 'brick', 'paint', 'trim', 'glass'] });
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
