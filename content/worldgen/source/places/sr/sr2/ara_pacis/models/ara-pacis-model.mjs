import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  lathe,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  travertine: { slot: 'foundation', graph: 'stone_travertine', roughness: 0.95 },
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.91 },
  frame: { slot: 'trim', graph: 'metal_painted', roughness: 0.68 },
  pale: { slot: 'wall', graph: 'stone_marble', roughness: 0.92 },
  glass: {
    slot: 'window',
    localRef: 'palette:#dbe9e8',
    alphaMode: 'BLEND',
    baseColorFactor: [0.83, 0.94, 1, 0.2],
    doubleSided: true,
    roughness: 0.22,
    metallic: 0.05,
  },
  water: { slot: 'foundation', localRef: 'palette:#7a9690', roughness: 0.48 },
};
const stone = rgb('b4aa96'),
  stair = rgb('bfb29b'),
  cream = rgb('d8d2c4'),
  pale = rgb('d9cdb5');
const white = rgb('e6e5dd'),
  edge = rgb('c3c7c6'),
  mullion = rgb('a7b1ae');
const marble = rgb('cfc4aa'),
  lintel = rgb('c5b79f'),
  relief = rgb('bfb29b'),
  shadow = rgb('998c74');
const blueGray = rgb('a4bfc6'),
  steel = rgb('9fa8a7'),
  water = rgb('7faaa4');
const f = facade(site.center, site.axis),
  h = site.h;
const p = (u, y, v) => f.P(u, h + y, v),
  xy = (u, v) => {
    const [x, , z] = p(u, 0, v);
    return [x, z];
  };
const box = (out, slot, [a, b], [c, d], [l, r], tint, options) =>
  fbox(out, slot, f, a, b, h + c, h + d, l, r, tint, options);
const lerp = (a, b, t) => a + (b - a) * t;

function sides(out, F, length, y0, y1, n, level) {
  const upper = y1 - 0.02,
    c = level === 0 ? 1 : n;
  for (let i = 0; i < c; i++) {
    const a = (length * i) / c,
      b = (length * (i + 1)) / c;
    quad4(
      out,
      'glass',
      F.P(a + 0.012, h + y0, 0.018),
      F.P(b - 0.012, h + y0, 0.018),
      F.P(b - 0.012, h + upper, 0.018),
      F.P(a + 0.012, h + upper, 0.018),
      blueGray,
    );
    if (level === 0) continue;
    fbox(out, 'frame', F, a - 0.042, a + 0.043, h + y0, h + y1, -0.11, 0.11, mullion);
    if (i === c - 1)
      fbox(out, 'frame', F, b - 0.048, b + 0.047, h + y0, h + y1, -0.09, 0.112, mullion);
  }
  const strips = level === 0 ? 2 : level === 1 ? 5 : 7;
  for (let j = 1; j <= strips; j++) {
    const y = lerp(y0, y1, j / strips);
    fbox(
      out,
      'frame',
      F,
      0.012,
      length - 0.012,
      h + y - 0.048,
      h + y + 0.049,
      -0.106,
      0.14,
      j === strips ? steel : mullion,
    );
  }
  if (level < 2) return;
  for (let i = 0; i < n; i++) {
    const u = (length * i) / n;
    fbox(out, 'frame', F, u + 0.125, u + 0.161, h + y0 + 0.025, h + y1 - 0.13, -0.01, 0.11, edge);
  }
}

function museum(out, mesh, level) {
  const base = Math.min(...site.museum.edge.map((row) => row[2])) - 0.62;
  extrude(mesh, 'travertine', site.outline, base, site.plaza.low - 0.1, stone);
  const mass = [
    [-41.9, 20.19],
    [-24.74, 20.19],
    [-24.74, 16.41],
    [-24.68, 16.41],
    [-24.68, 16.32],
    [31.28, 14.51],
    [31.45, -9.43],
    [-41.89, -9.43],
  ].map(([u, v]) => xy(u, v));
  extrude(mesh, 'travertine', mass, site.plaza.low - 0.13, h, cream);
  box(out, 'plaster', [-41.81, -21.55], [0, 7.95], [-9.3, 15.65], white);
  box(out, 'plaster', [-41.81, -24.76], [0.04, 7.56], [15.57, 20.15], cream);
  box(out, 'frame', [-41.89, -21.45], [7.89, 8.37], [-9.4, 15.71], edge);
  box(out, 'plaster', [-42, -21.45], [8.36, 8.86], [-9.46, 15.86], white, { bottom: true });
  box(out, 'plaster', [-42, -24.81], [7.48, 8.1], [15.81, 20.25], white);
  const main = [-21.04, 16.88],
    east = -9.1,
    west = 12.42,
    cap = 11.72;
  for (const v of [east, west]) {
    const F =
      v === west
        ? wallFace(xy(main[0], v), xy(main[1], v))
        : wallFace(xy(main[1], v), xy(main[0], v));
    box(out, 'travertine', main, [0.03, 1.03], [v - 0.14, v + 0.15], stone);
    sides(out, F, F.length, 1.03, 10.96, 11, level);
  }
  box(out, 'plaster', [-21.38, -20.72], [0.04, 11.16], [east - 0.19, west + 0.25], white);
  for (const v of [east, west]) {
    box(
      out,
      'plaster',
      [main[0] - 0.47, main[1] + 0.54],
      [10.93, 11.73],
      [v - 0.47, v + 0.47],
      white,
      { bottom: true },
    );
    box(
      out,
      'plaster',
      [main[0] - 0.47, main[1] + 0.55],
      [11.73, 12.12],
      [v - 0.69, v + 0.68],
      cream,
    );
  }
  const ring = [east - 0.52, west + 0.52];
  const beams = level === 0 ? 3 : 9;
  for (let j = 0; j <= beams; j++) {
    const u = lerp(main[0], main[1], j / beams);
    box(out, 'plaster', [u - 0.26, u + 0.26], [cap - 0.79, cap + 0.03], ring, white, {
      bottom: true,
    });
  }
  for (const v of [-5.94, -1.4, 3.16, 7.72]) {
    if (level === 0 && v !== -1.4 && v !== 7.72) continue;
    box(
      out,
      'plaster',
      [main[0] - 0.43, main[1] + 0.47],
      [cap - 0.92, cap + 0.08],
      [v - 0.23, v + 0.23],
      white,
      { bottom: true },
    );
  }
  const louver = [east + 0.67, -6.15, -1.63, 2.93, 7.49, west - 0.69];
  for (let i = 0; i < louver.length - 1; i++) {
    const a = louver[i],
      b = louver[i + 1];
    if (b - a < 0.09) continue;
    quad4(
      out,
      'glass',
      p(main[0], cap + 0.05, b),
      p(main[1], cap + 0.05, b),
      p(main[1], cap + 0.05, a),
      p(main[0], cap + 0.05, a),
      cream,
    );
  }
  if (level >= 2) {
    for (let i = 0; i < beams; i++) {
      const a = lerp(main[0], main[1], i / beams) + 0.39,
        b = lerp(main[0], main[1], (i + 1) / beams) - 0.41;
      for (const v of [-6.0, -1.43, 3.11, 7.69])
        box(out, 'frame', [a, b], [cap - 0.86, cap - 0.74], [v - 0.07, v + 0.07], mullion);
    }
  }
  for (const u of [-18.5, 15.8])
    for (const v of [-6.85, 9.72]) {
      lathe(
        out,
        'plaster',
        xy(u, v),
        [
          [h, 0.52, 0.52],
          [h + 10.81, 0.52, 0.52],
        ],
        [6, 8, 12, 16][level],
        white,
        { capTop: false },
      );
    }
  for (const [v, n] of [
    [east, -1],
    [west, 1],
  ]) {
    box(out, 'plaster', [16.75, 31.37], [0.06, 7.82], [v - v * n * 0.007, v + 0.26], cream);
    box(out, 'frame', [16.78, 31.38], [7.74, 8.08], [v - 0.16, v + 0.38], edge);
  }
  box(out, 'plaster', [16.68, 31.5], [7.82, 8.54], [east - 0.3, 14.22], white, { bottom: true });
  box(out, 'plaster', [16.73, 31.37], [8.53, 8.92], [east + 0.53, 13.78], cream);
  const front = wallFace(xy(31.34, 12.42), xy(31.34, -6.41));
  sides(out, front, front.length, 0.16, 7.69, 6, level);
  if (level >= 1) {
    const clear = [4.46, 7.5, 10.54];
    for (const u of clear) {
      fbox(out, 'frame', front, u - 0.056, u + 0.056, h + 0.05, h + 2.77, 0.05, 0.23, steel);
      if (level >= 2)
        fbox(out, 'frame', front, u + 0.28, u + 0.72, h + 1.22, h + 1.3, 0.09, 0.24, edge);
    }
    fbox(
      out,
      'frame',
      front,
      clear[0] - 0.1,
      clear.at(-1) + 0.1,
      h + 2.66,
      h + 2.78,
      0.07,
      0.28,
      steel,
    );
  }
  for (const v of [-5.73, 8.59, 11.9])
    box(out, 'plaster', [30.99, 31.53], [0.02, 7.75], [v - 0.24, v + 0.24], white);
  box(out, 'travertine', [-24.5, 31.2], [0.012, 2.32], [13.61, 14.46], stone);
  box(out, 'travertine', [-41.79, -24.73], [0.018, 2.65], [19.71, 20.19], stone);
  if (level >= 2)
    for (let i = 0; i < 6; i++) {
      const u = -37.5 + i * 2.39;
      box(out, 'frame', [u, u + 1.5], [3.85, 5.22], [-9.37, -9.29], mullion);
    }
}

function entrance(out, level) {
  const { plaza } = site,
    low = plaza.low - h,
    [a, b] = plaza.span;
  const end = 44.63,
    n = [2, 6, 13, 17][level];
  box(out, 'travertine', [31.0, plaza.end], [low - 0.11, low], [a, b], stair);
  for (let i = 0; i < n; i++) {
    const u = lerp(31.18, end, i / n),
      v = lerp(31.18, end, (i + 1) / n),
      y = lerp(0, low, i / n);
    box(
      out,
      'travertine',
      [u, v],
      [low - 0.17, y],
      [a + 0.47, b - 1.56],
      i % 4 === 2 ? cream : stair,
    );
    if (level > 1)
      box(
        out,
        'travertine',
        [v - 0.105, v + 0.023],
        [y - 0.067, y + 0.015],
        [a + 0.44, b - 1.53],
        cream,
      );
  }
  box(out, 'travertine', [30.72, plaza.end], [low - 0.185, 1.04], [b - 0.93, b], stone);
  box(out, 'travertine', [31.12, 41.4], [low - 0.135, 0.22], [a, a + 0.26], stone);
  box(out, 'water', [45.71, 52.74], [low + 0.019, low + 0.052], [a + 1.08, b - 1.73], water);
  for (const [u, v] of [
    [45.51, 45.78],
    [52.69, 52.98],
  ])
    box(out, 'travertine', [u, v], [low - 0.02, low + 0.28], [a + 0.86, b - 1.56], cream);
  for (const v of [a + 0.9, b - 1.6])
    box(out, 'travertine', [45.52, 52.98], [low - 0.02, low + 0.28], [v - 0.1, v + 0.14], cream);
  if (level > 1)
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 4; j++) {
        const u = 47.42 + i * 1.63,
          v = lerp(a + 1.79, b - 2.28, j / 3),
          H = 0.53 + ((i * 3 + j * 5) % 7) * 0.08;
        lathe(
          out,
          'frame',
          xy(u, v),
          [
            [h + low + 0.02, 0.09, 0.09],
            [h + low + 0.24, 0.067, 0.067],
            [h + low + H, 0.035, 0.035],
          ],
          6,
          white,
          { capTop: false },
        );
      }
}

function sculptedPanel(out, wall, a, b, g, level, seed) {
  const wz = 0.06,
    height = 1.67;
  const P = (u, y, d = wz) => wall.P(u, h + y, d);
  const W = b - a;
  fbox(out, 'pale', wall, a, b, h + g, h + g + height, -0.005, wz, relief);
  if (level < 2) return;
  const figures = Math.max(2, Math.round(W / (level === 2 ? 1.2 : 0.69)));
  for (let j = 0; j < figures; j++) {
    const x = a + ((j + 0.55) * W) / figures,
      H = height * (0.61 + ((seed + j * 3) % 8) * 0.032),
      base = g + 0.09;
    const q = (shift, z, d = 0.11) => P(x + shift, base + z, d);
    const sw = 0.13 + (j % 4) * 0.016;
    const top = q(-0.078, H * 0.93),
      left = q(-sw, H * 0.7),
      right = q(sw, H * 0.7);
    tri(out, 'pale', q(-sw * 0.8, 0.048), q(sw * 0.8, 0.048), q(0.022, H * 0.77, 0.168), pale);
    tri(out, 'pale', q(sw * 0.8, 0.048), right, q(0.022, H * 0.77, 0.168), marble);
    tri(out, 'pale', left, q(-sw * 0.8, 0.048), q(0.022, H * 0.77, 0.168), lintel);
    tri(out, 'pale', right, top, q(0.022, H * 0.77, 0.168), pale);
    tri(out, 'pale', top, left, q(0.022, H * 0.77, 0.168), marble);
    const head = H * 0.99,
      R = 0.074;
    const center = q(-0.04, head, 0.16);
    for (let k = 0; k < 7; k++) {
      const a = (k * 2 * Math.PI) / 7,
        b = ((k + 1) * 2 * Math.PI) / 7;
      tri(
        out,
        'pale',
        center,
        q(-0.04 + R * Math.cos(a), head + R * Math.sin(a), 0.123),
        q(-0.04 + R * Math.cos(b), head + R * Math.sin(b), 0.123),
        pale,
      );
    }
  }
  if (level < 3) return;
  const band = g - 1.13,
    repeats = Math.round(W / 0.7);
  for (let i = 0; i < repeats; i++) {
    const x = a + ((i + 0.5) * W) / repeats;
    for (const side of [-1, 1]) {
      for (let j = 0; j < 4; j++) {
        const y = band + 0.17 + j * 0.192,
          spread = 0.085 + j * 0.038;
        const tip = P(x + side * spread, y + 0.23, 0.135);
        const [A, B] = [
          P(x + side * 0.025, y, 0.09),
          P(x + side * (spread * 0.5), y + 0.027, 0.116),
        ];
        if (side === 1) tri(out, 'pale', A, B, tip, pale);
        else tri(out, 'pale', B, A, tip, pale);
      }
    }
  }
}

function altar(out, level) {
  const [length, width] = site.altarDimensions,
    a = length / 2,
    b = width / 2;
  const sides = [
    { start: [-a, -b], end: [a, -b], portal: false },
    { start: [a, b], end: [-a, b], portal: false },
    { start: [a, -b], end: [a, b], portal: true },
    { start: [-a, b], end: [-a, -b], portal: true },
  ];
  box(out, 'pale', [-a, a], [0.02, 0.28], [-b, b], lintel);
  box(out, 'pale', [-a + 0.07, a - 0.07], [0.28, 0.47], [-b + 0.07, b - 0.07], marble);
  box(out, 'pale', [-a + 0.15, a - 0.15], [0.47, 0.91], [-b + 0.15, b - 0.15], marble);
  for (const { start, end, portal } of sides) {
    const F = wallFace(xy(...end), xy(...start)),
      W = F.length,
      middle = W / 2;
    const portions = portal
      ? [
          [0.06, middle - 1.63],
          [middle + 1.63, W - 0.06],
        ]
      : [[0.16, W - 0.16]];
    for (const [l, r] of portions) {
      fbox(out, 'pale', F, l, r, h + 0.89, h + 4.56, -0.4, -0.024, marble, { bottom: true });
      if (level === 0) continue;
      fbox(out, 'pale', F, l + 0.14, r - 0.14, h + 1.21, h + 2.44, -0.025, 0.037, relief);
      sculptedPanel(out, F, l + 0.14, r - 0.14, 2.68, level, portal ? 5 : 2);
      for (const [y, Y] of [
        [0.91, 1.11],
        [2.47, 2.65],
        [4.4, 4.59],
      ])
        fbox(out, 'pale', F, l, r, h + y, h + Y, -0.43, 0.131, pale);
      if (level >= 2)
        for (const u of [l + 0.125, r - 0.12])
          fbox(out, 'pale', F, u - 0.095, u + 0.095, h + 1.1, h + 4.49, -0.029, 0.121, lintel);
    }
    for (const [y, Y, d] of [
      [4.51, 4.69, 0.14],
      [4.69, 4.85, 0.235],
    ])
      fbox(out, 'pale', F, -0.078, W + 0.078, h + y, h + Y, -0.492, d, pale, { bottom: true });
  }
  for (const sign of [-1, 1]) {
    const count = level < 2 ? 4 : 8;
    for (let i = 0; i < count; i++) {
      const u = sign * (a + 0.13 + (count - i) * (2.12 / count)),
        v = sign * (a + 0.13 + (count - i - 1) * (2.12 / count));
      box(
        out,
        'pale',
        [Math.min(u, v), Math.max(u, v)],
        [0.032, ((i + 1) * 0.91) / count],
        [-2.22, 2.22],
        i % 2 === 0 ? marble : lintel,
      );
    }
  }
  box(out, 'pale', [-2.38, 2.38], [0.9, 1.14], [-2.84, 2.84], lintel);
  box(out, 'pale', [-1.27, 1.27], [1.13, 2.28], [-2.16, 2.16], marble);
  box(out, 'pale', [-1.48, 1.48], [2.27, 2.53], [-2.31, 2.31], pale);
  if (level >= 2)
    for (const track of [-2.2, 2.2])
      box(out, 'pale', [-1.4, 1.38], [2.52, 2.86], [track - 0.139, track + 0.139], marble);
}

function build(out, level) {
  museum(out, withFootprintCaps(out), level);
  entrance(out, level);
  altar(out, level);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
