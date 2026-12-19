import { readFileSync } from 'node:fs';
import {
  beam,
  loft,
  radialRing,
  sphere,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  at,
  cap,
  closed,
  edge,
  face,
  mix,
  pairs,
  palette,
  up,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import { MATERIAL_REPEAT_METERS } from '../../../../../../../../packages/worldgen/scripts/standard-materials.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

const surface = (slot, graph, roughness, metallic = 0) => ({ slot, graph, roughness, metallic });
export const surfaces = {
  stone: surface('wall', 'stone_sandstone_raw', 0.93),
  trim: surface('trim', 'stone_marble', 0.86),
  mosaic: surface('roof', 'tile_mosaic', 0.56),
  glaze: surface('trim', 'tile_glazed', 0.55, 0.045),
  glass: surface('window', 'window_punched', 0.54),
  metal: surface('trim', 'metal_painted', 0.83, 0.16),
  roof: surface('roof', 'clay_fired', 0.88),
};
const C = palette({
  stone: 'b2875b',
  warm: 'c29a71',
  clay: 'a47a57',
  pale: 'b28b69',
  base: '9e846b',
  honey: 'c0986a',
  dark: '604e41',
  umber: '8c6a52',
  mortar: 'b9966d',
  white: 'e6dabb',
  cream: 'e0d2b9',
  shade: 'a99c85',
  pearl: 'e0ddc9',
  lake: '688ca0',
  cobalt: '3a6395',
  sapphire: '54759f',
  jade: '829d82',
  sienna: '99614e',
  straw: 'b8a17b',
  iron: '514f40',
  glass: '51616a',
  mustard: 'b58e54',
  olive: '85816a',
  rose: 'ad7768',
  ink: '484c45',
});
const {
  axis: [U, V],
  outline,
  parts,
  streetGroundM,
  gardenGroundM,
  outerGradeSamples,
} = JSON.parse(readFileSync(new URL('../guell-plan.json', import.meta.url), 'utf8'));
const rotate = ([x, y, z]) => [x * U[0] + z * V[0], y, x * U[1] + z * V[1]];
const mapOut = (out) => ({
  addTriangle: (slot, ref, p, n, uv, c) =>
    out.addTriangle(slot, ref, p.map(rotate), rotate(n), uv, c),
  addQuad: (slot, ref, p, n, uv, c) => out.addQuad(slot, ref, p.map(rotate), rotate(n), uv, c),
  addConvexPolygon: (slot, ref, p, n, uv, c) =>
    out.addConvexPolygon(slot, ref, p.map(rotate), rotate(n), uv, c),
});
const base = Math.min(...outerGradeSamples.map(([, , y]) => y)) - 0.24;
const plinth = 6.2,
  streetZ = outline[11][1],
  front = [0, 0, 1],
  back = [0, 0, -1];
const tint = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
const noise = (i, j, k = 0) =>
  ((((i * 719 + j * 173 + k * 312 + i * j * 157 + 13) % 1021) + 1021) % 1021) / 1021;
const clayPalette = [C.stone, C.warm, C.clay, C.honey, C.pale];
const mosaicPalette = [C.cream, C.pearl, C.lake, C.cream, C.mustard, C.jade, C.rose, C.sapphire];
function handed(ring) {
  return Math.sign(
    ring.reduce((s, [x, z], i) => {
      const [a, b] = ring[(i + 1) % ring.length];
      return s + x * b - a * z;
    }, 0),
  );
}
function wall(out, ring, level, low, high) {
  const dir = handed(ring);
  for (const [[a, b], i] of pairs(closed(ring)).map((p, i) => [p, i])) {
    const E = edge(a, b, dir),
      n = E.normal,
      y = level(i, low),
      h = level(i, high);
    face(out, 'stone', [at(a, y), at(b, y), at(b, h), at(a, h)], n, clayPalette[i % 5]);
  }
}
function pane(out, points, normal, color) {
  const [u, v] = MATERIAL_REPEAT_METERS.window_punched;
  out.addQuad(
    'glass',
    'metric:uv',
    points,
    normal,
    [
      [0.29 * u, 0.22 * v],
      [0.66 * u, 0.22 * v],
      [0.66 * u, 0.68 * v],
      [0.29 * u, 0.68 * v],
    ],
    color,
  );
}
const regular = (x, y, rX, rY, n) =>
  Array.from({ length: n }, (_, i) => {
    const a = (i * Math.PI * 2) / n;
    return [x + rX * Math.cos(a), y + rY * Math.sin(a)];
  });
function panel(out, slot, P, a, b, y, h, d, n, c) {
  face(out, slot, [P(a, y, d), P(b, y, d), P(b, h, d), P(a, h, d)], n, c);
}
function reveal(out, p, n, shape, d, lod, color = C.white) {
  const center = [
    0.5 * (Math.min(...shape.map(([x]) => x)) + Math.max(...shape.map(([x]) => x))),
    0.5 * (Math.min(...shape.map(([, y]) => y)) + Math.max(...shape.map(([, y]) => y))),
  ];
  const shell = (x, y) => p(x, y, d);
  if (lod > 0) {
    for (const [[a, b], [u, v]] of pairs(closed(shape))) {
      const q = (x, y, s) => p(x + (x - center[0]) * 0.115, y + (y - center[1]) * 0.089, s);
      face(
        out,
        'trim',
        [shell(a, b), shell(u, v), q(u, v, d + 0.071), q(a, b, d + 0.071)],
        n,
        color,
      );
      if (lod > 1) {
        const o = p(a, b, d - 0.02),
          p2 = p(u, v, d - 0.02),
          a1 = p(a, b, d + 0.072),
          b1 = p(u, v, d + 0.072);
        face(out, 'trim', [o, p2, b1, a1], n, C.shade);
      }
    }
  }
  face(
    out,
    'metal',
    shape.map(([x, y]) => p(x, y, d - 0.013)),
    n,
    C.ink,
  );
}
function window(
  out,
  p,
  n,
  x,
  bot,
  width,
  height,
  lod,
  arch = false,
  tiles = true,
  color = C.glass,
) {
  const top = bot + height,
    a = x - width * 0.5,
    b = x + width * 0.5;
  const d = 0.061;
  const curve = arch
    ? [
        [a, bot],
        [b, bot],
        [b, top - 0.18],
        [mix(a, b, 0.81), top - 0.026],
        [x, top],
        [mix(a, b, 0.2), top - 0.032],
        [a, top - 0.18],
      ]
    : [
        [a, bot + 0.035],
        [a + 0.07, bot],
        [b - 0.06, bot],
        [b, bot + 0.043],
        [b, top - 0.04],
        [b - 0.05, top],
        [a + 0.052, top],
        [a, top - 0.037],
      ];
  reveal(out, p, n, curve, d, lod, tiles ? C.cream : C.honey);
  pane(
    out,
    [
      p(a + 0.038, bot + 0.056, d + 0.023),
      p(b - 0.035, bot + 0.056, d + 0.023),
      p(b - 0.035, top - (arch ? 0.18 : 0.075), d + 0.023),
      p(a + 0.038, top - (arch ? 0.18 : 0.075), d + 0.023),
    ],
    n,
    color,
  );
  if (lod > 0) {
    panel(out, 'metal', p, x - 0.026, x + 0.026, bot + 0.09, top - 0.08, 0.092, n, C.iron);
    if (lod > 1) {
      panel(
        out,
        'metal',
        p,
        a + 0.04,
        b - 0.04,
        bot + height * 0.57,
        bot + height * 0.57 + 0.034,
        0.094,
        n,
        C.iron,
      );
      for (const y of [bot - 0.13, top + 0.065])
        panel(
          out,
          tiles ? 'mosaic' : 'trim',
          p,
          a - 0.058,
          b + 0.057,
          y,
          y + 0.095,
          0.113,
          n,
          tiles ? C.pearl : C.honey,
        );
      if (lod === 3)
        for (let i = 0; i < 4; i++) {
          const v = mix(a - 0.048, b - 0.048, (i + 0.5) / 4),
            y = top + 0.07;
          face(
            out,
            'glaze',
            [
              p(v - 0.041, y, 0.122),
              p(v, y + 0.04, 0.122),
              p(v + 0.041, y, 0.122),
              p(v, y - 0.04, 0.122),
            ],
            n,
            i % 2 ? C.sapphire : C.straw,
          );
        }
    }
  }
}
function zAt(side, x) {
  if (side === 1) return streetZ;
  let rear = Infinity;
  for (const [[a, b], [c, d]] of pairs(closed(outline))) {
    if (x < Math.min(a, c) - 1e-7 || x > Math.max(a, c) + 1e-7 || Math.abs(c - a) < 1e-8) continue;
    rear = Math.min(rear, mix(b, d, (x - a) / (c - a)));
  }
  return rear;
}
const P =
  (side) =>
  (x, y, d = 0) => [x, y, zAt(side, x) + d * side];
const xLo = -4.99,
  xHi = 5.02;
function crownHeight(x, t) {
  const f = (x + 0.43) / (x > -0.43 ? 5.56 : 4.69);
  const c = Math.max(0, 1 - f * f);
  return (
    plinth +
    0.29 +
    4.36 * Math.pow(c, 0.57) +
    0.61 * Math.sin(Math.PI * t) +
    0.12 * Math.cos(x * 0.87 + 2 * t) +
    0.17 * Math.sin(x * 1.53 - 4 * t) * Math.sin(Math.PI * t) +
    0.185 * Math.cos(x * 2.13 + 0.72) * (0.44 + 0.53 * Math.abs(2 * t - 1))
  );
}
function point(x, t, y) {
  return [x, y, mix(zAt(-1, x), zAt(1, x), t)];
}
function coat(out, p, n, x, y, r, lod, seed) {
  const set = lod === 3 ? 13 : lod === 2 ? 9 : 6;
  const loop = regular(x, y, r, r * 0.94, set);
  face(
    out,
    'mosaic',
    loop.map(([x, y]) => p(x, y, 0.092)),
    n,
    seed % 2 ? C.pearl : C.cream,
  );
  if (lod > 1) {
    for (let i = 0; i < 5; i++) {
      const a = (i * 2 * Math.PI) / 5 + 0.2 * seed,
        rr = r * 0.47;
      const xx = x + Math.cos(a) * rr,
        yy = y + Math.sin(a) * rr;
      face(
        out,
        'mosaic',
        regular(xx, yy, r * 0.15, r * 0.155, 5, a).map(([x, y]) => p(x, y, 0.103)),
        n,
        mosaicPalette[(i + seed) % 8],
      );
    }
  }
}
function decorativeBand(out, p, n, x, y, lod, seed) {
  for (let i = 0; i < (lod === 3 ? 9 : lod === 2 ? 6 : 3); i++) {
    const a = x + noise(i, seed, 4) * 0.53 - 0.265,
      b = y + noise(i, seed, 5) * 0.12;
    face(
      out,
      'glaze',
      [
        p(a - 0.022, b, 0.142),
        p(a, b + 0.025, 0.142),
        p(a + 0.022, b, 0.142),
        p(a, b - 0.021, 0.142),
      ],
      n,
      mosaicPalette[(i * 2 + seed) % 8],
    );
  }
}
function rubble(out, P, n, a, b, base, maxY, lod, seed) {
  if (lod < 2) return;
  const coarse = lod === 2;
  const step = coarse ? 0.61 : 0.33,
    sill = coarse ? 0.49 : 0.272;
  const cols = Math.ceil((b - a) / step),
    count = Math.ceil((maxY((a + b) * 0.5) - base) / sill);
  const p = (x, y, d) => P(x, y, d);
  const shades = [C.stone, C.warm, C.clay, C.honey, C.pale, C.umber, C.mortar];
  for (let i = 0; i < cols; i++)
    for (let j = 0; j < count; j++) {
      const x = mix(a, b, (i + 0.5) / cols) + ((j % 2) * 0.32 - 0.16) * step,
        y = base + j * sill;
      const shift = (noise(i, j, seed + 54) - 0.5) * 0.31 * sill;
      const w = step * (0.4 + noise(i, j, seed + 58) * 0.166);
      const skew = (noise(i, j, seed) - 0.5) * step * 0.16;
      if (
        x - w <= a ||
        x + w >= b ||
        y + sill >= Math.min(maxY(x - w), maxY(x + w)) ||
        noise(i, j, seed + 4) < 0.124
      )
        continue;
      const r = sill * (0.65 + noise(i, j, seed + 16) * 0.23);
      const low = y + shift,
        d = 0.024 + noise(i, j, seed + 29) * 0.019;
      const rough = [
        p(x - w, low + 0.17 * r, d),
        p(x - w * 0.65 - skew, low + 0.036, d + 0.004),
        p(x + w * 0.59, low + 0.052, d),
        p(x + w, low + r * 0.39, d + 0.002),
        p(x + w * 0.7 + skew, low + r * 0.84, d + 0.005),
        p(x - w * 0.58, low + r, d),
      ];
      const color = tint(
        C.stone,
        shades[Math.floor(noise(i, j, seed + 77) * shades.length)],
        0.43 + noise(i, j, seed + 2) * 0.38,
      );
      face(out, 'stone', rough, n, tint(C.umber, color, 0.68));
    }
}
function facade(out, side, lod) {
  const n = side === 1 ? front : back,
    p = P(side),
    t = side === 1 ? 1 : 0,
    count = [7, 11, 17, 31][lod];
  for (let i = 0; i < count; i++) {
    const a = mix(xLo, xHi, i / count),
      b = mix(xLo, xHi, (i + 1) / count);
    const A = crownHeight(a, t),
      B = crownHeight(b, t);
    face(
      out,
      'stone',
      [p(a, plinth - 0.11), p(b, plinth - 0.11), p(b, B), p(a, A)],
      n,
      tint(C.stone, clayPalette[i % 5], 0.12),
    );
    face(
      out,
      'mosaic',
      [p(a, A - 0.16, 0.06), p(b, B - 0.16, 0.06), p(b, B + 0.124, 0.086), p(a, A + 0.126, 0.086)],
      n,
      C.pearl,
    );
    if (lod > 0) {
      face(
        out,
        'glaze',
        [
          p(a, A - 0.11, 0.078),
          p(b, B - 0.11, 0.078),
          p(b, B - 0.04, 0.113),
          p(a, A - 0.041, 0.113),
        ],
        n,
        i % 4 === 0 ? C.jade : C.pearl,
      );
    }
  }
  rubble(
    out,
    p,
    n,
    xLo + 0.02,
    xHi - 0.02,
    plinth,
    (x) => crownHeight(x, t) - 0.18,
    lod,
    side + 15,
  );
  if (lod > 0) {
    const count = lod === 1 ? 12 : lod === 2 ? 28 : 44;
    const edge = (x, height = 0) =>
      p(x, crownHeight(x, t) + height, 0.125 + 0.081 * Math.sin(x * 1.25));
    for (let i = 0; i < count; i++) {
      const a = mix(xLo, xHi, i / count),
        b = mix(xLo, xHi, (i + 1) / count);
      const u = (x) => 0.17 + 0.15 * Math.abs(Math.sin(x * 0.93));
      face(
        out,
        'mosaic',
        [edge(a, -u(a)), edge(b, -u(b)), edge(b, u(b) * 0.35), edge(a, u(a) * 0.35)],
        n,
        i % 5 ? C.pearl : C.cream,
      );
    }
  }
  if (side === 1) {
    window(out, p, n, -2.77, 0.46, 1.01, 2.2, lod, true, false);
    window(out, p, n, 2.65, 0.4, 1.07, 2.27, lod, true, false);
    window(out, p, n, 0, 0.04, 1.23, 2.38, lod, true, true, C.ink);
  } else {
    window(out, p, n, -2.78, 0.98, 0.95, 2.19, lod, true);
    window(out, p, n, 2.76, 1.06, 0.93, 1.94, lod, true);
    window(out, p, n, -0.23, 1.17, 1.04, 2.08, lod, true, false, C.ink);
  }
  for (let i = 0; i < 3; i++) {
    const x = [-3.05, 0.02, 3.04][i],
      bot = i === 1 ? 3.51 : 3.83,
      h = i === 1 ? 2.11 : 1.47;
    if (i !== 1 || lod === 0) window(out, p, n, x, bot, i === 1 ? 1.21 : 1.19, h, lod, true);
    else bayWindow(out, p, n, x, bot, h, lod);
  }
  for (const s of [-1, 1]) {
    if (side === 1) coat(out, p, n, s * 1.33, 7.83, 0.44, lod, 3 + s);
    else window(out, p, n, s * 1.46, 7.57, 0.64, 0.93, lod, true);
    if (lod > 1) {
      decorativeBand(out, p, n, s * 0.58, 7.32, lod, s + 6);
      decorativeBand(out, p, n, s * 2.62, 6.42, lod, s + 3);
    }
  }
  if (lod > 0) {
    face(
      out,
      'stone',
      regular(0, 9.68, 0.6, 0.46, lod === 3 ? 18 : 11).map(([x, y]) => p(x, y, 0.169)),
      n,
      C.umber,
    );
    const cross = [
      [0, 10.19],
      [-0.16, 10.05],
      [-0.29, 9.73],
      [-0.51, 9.66],
      [-0.54, 9.48],
      [-0.33, 9.44],
      [-0.14, 9.54],
      [0, 9.31],
      [0.14, 9.54],
      [0.34, 9.44],
      [0.53, 9.48],
      [0.53, 9.69],
      [0.3, 9.76],
      [0.19, 10.05],
    ];
    for (const [[x, y], [a, b]] of pairs(closed(cross)))
      face(out, 'trim', [p(0, 9.68, 0.19), p(x, y, 0.18), p(a, b, 0.18)], n, C.cream);
  }
}
function bayWindow(out, P, n, x, y, h, lod) {
  const legs = lod < 3 ? 4 : 6,
    zSign = n[2];
  const angle = (i) => mix(-0.61, 0.61, i / legs);
  const point = (a, v, d) => P(x + a, v, d);
  const loop = (Y, D) =>
    Array.from({ length: legs + 1 }, (_, i) => {
      const a = angle(i);
      return point(a, Y, D + 0.38 * Math.cos(a * Math.PI * 0.68));
    });
  const bands = [
    [y - 0.64, 0.014],
    [y - 0.36, 0.062],
    [y - 0.16, 0.085],
    [y + 0.055, 0.161],
    [y + 0.18, 0.148],
  ];
  for (const [[b, d], [t, e]] of pairs(bands)) {
    const l = loop(b, d),
      r = loop(t, e);
    for (let i = 0; i < legs; i++) face(out, 'trim', [l[i], l[i + 1], r[i + 1], r[i]], n, C.pearl);
  }
  const l = loop(y + 0.15, 0.136),
    r = loop(y + h - 0.2, 0.108);
  for (let i = 0; i < legs; i++) {
    pane(out, [l[i], l[i + 1], r[i + 1], r[i]], n, C.glass);
    if (lod > 1) beam(out, 'metal', l[i], r[i], 0.045, 0.055, C.iron);
  }
  const capA = loop(y + h - 0.22, 0.137),
    capB = loop(y + h + 0.18, 0.041);
  for (let i = 0; i < legs; i++)
    face(out, 'mosaic', [capA[i], capA[i + 1], capB[i + 1], capB[i]], n, C.cream);
  const [a, , z0] = l[0],
    [b, , z1] = l.at(-1);
  for (const [x, z] of [
    [a, z0],
    [b, z1],
  ])
    face(
      out,
      'trim',
      [
        [x, y + 0.15, z - 0.25 * zSign],
        [x, y + 0.15, z],
        [x, y + h - 0.19, z],
        [x, y + h - 0.19, z - 0.24 * zSign],
      ],
      [x < 0 ? -1 : 1, 0, 0],
      C.shade,
    );
}
function wing(out, ring, lod, index) {
  const mark = handed(ring);
  cap(out, 'roof', ring, plinth, C.straw);
  for (const [i, [a, b]] of pairs(closed(ring)).entries()) {
    const E = edge(a, b, mark),
      w = E.length;
    const ca = outline.some((p) => Math.hypot(...p.map((v, k) => v - a[k])) < 0.012);
    const cb = outline.some((p) => Math.hypot(...p.map((v, k) => v - b[k])) < 0.012);
    if (!ca || !cb || w < 0.068) continue;
    const P = E.p;
    panel(out, 'trim', P, 0, w, 5.95, 6.23, 0.062, E.normal, C.pearl);
    face(
      out,
      'trim',
      [P(0, 6.25, 0.009), P(w, 6.25, 0.009), P(w, 6.25, 0.153), P(0, 6.25, 0.153)],
      up,
      C.pearl,
    );
    if (w > 0.97 && i % 3 === 0) {
      const x = w * 0.5;
      window(out, P, E.normal, x, 0.71, Math.min(w * 0.66, 0.84), 1.69, lod, false);
      window(out, P, E.normal, x, 3.42, Math.min(w * 0.59, 0.87), 1.47, lod, true);
    }
    if (lod < 1 && i % 2 === 0) continue;
    const n = Math.max(1, Math.ceil(w / (lod < 2 ? 0.96 : 0.67)));
    if (w < 0.31) continue;
    for (let j = 0; j < n; j++) {
      const p = E.p(((j + 0.5) * w) / n, 6.25, 0.05);
      const h = 0.78 + 0.27 * Math.sin(i * 0.84 + j * 0.95 + index);
      const shape =
        lod === 0
          ? [
              [0, 0.21],
              [0.55, 0.087],
              [1, 0.15],
            ]
          : [
              [0, 0.19],
              [0.16, 0.18],
              [0.54, 0.084],
              [0.76, 0.09],
              [0.93, 0.146],
              [1, 0.158],
            ];
      loft(
        out,
        'mosaic',
        shape.map(([v, r]) =>
          radialRing(p[1] + h * v, r, r * 0.76, lod < 2 ? 5 : 8).map(([x, y, z]) => [
            x + p[0] - 0.061 * v * E.normal[0],
            y,
            z + p[2] - 0.061 * v * E.normal[2],
          ]),
        ),
        C.pearl,
      );
    }
  }
}
function roofTile(out, x0, x1, t0, t1, idx, row, rise = 0) {
  const hm = (x, t) => crownHeight(x, t) + rise;
  const O = point(x0, t0, hm(x0, t0)),
    A = point(x1, t0, hm(x1, t0)),
    B = point(x1, t1, hm(x1, t1)),
    P = point(x0, t1, hm(x0, t1));
  const u = (x0 + x1 - xLo) / (xHi - xLo),
    v = (t0 + t1) * 0.5;
  const band = 0.48 + 0.22 * Math.sin(u * 12 + v * 7) + 0.15 * Math.cos(v * 12 - u * 5);
  const tone = tint(
    C.pearl,
    mosaicPalette[(idx * 4 + row * 3 + Math.floor(band * 7)) % 8],
    0.12 + 0.39 * band,
  );
  face(out, 'mosaic', [O, A, B, P], up, tone);
}
function ceramicRoof(out, lod) {
  const nx = [11, 18, 25, 39][lod],
    nt = [5, 10, 16, 26][lod];
  for (let i = 0; i < nx; i++) {
    const l = mix(xLo, xHi, i / nx),
      h = mix(xLo, xHi, (i + 1) / nx);
    for (let j = 0; j < nt; j++) roofTile(out, l, h, j / nt, (j + 1) / nt, i, j);
    if (lod > 0)
      for (const [j, s] of [0, 1].entries()) {
        const A = point(l, s, crownHeight(l, s) + 0.035),
          B = point(h, s, crownHeight(h, s) + 0.035);
        const T = point(h, mix(s, 0.5, 0.055), crownHeight(h, s) + 0.133),
          P = point(l, mix(s, 0.5, 0.055), crownHeight(l, s) + 0.133);
        face(out, 'glaze', [A, B, T, P], up, i % 4 === 0 ? C.jade : C.pearl);
      }
  }
  if (lod === 0) return;
  const sections = lod === 1 ? 10 : lod === 2 ? 18 : 29;
  for (const s of [-1, 1]) {
    const x = s === 1 ? xHi : xLo;
    for (let i = 0; i < sections; i++) {
      const a = i / sections,
        b = (i + 1) / sections,
        ha = crownHeight(x, a),
        hb = crownHeight(x, b);
      const A = point(x, a, ha),
        B = point(x, b, hb);
      face(
        out,
        'trim',
        [point(x, a, plinth - 0.06), point(x, b, plinth - 0.06), B, A],
        [s, 0, 0],
        C.cream,
      );
      if (lod > 1)
        face(
          out,
          'mosaic',
          [
            [A[0] + s * 0.05, A[1] - 0.19, A[2]],
            [B[0] + s * 0.05, B[1] - 0.19, B[2]],
            [B[0] + s * 0.15, B[1] + 0.17, B[2]],
            [A[0] + s * 0.15, A[1] + 0.17, A[2]],
          ],
          [s, 0, 0],
          i % 3 ? C.pearl : C.jade,
        );
    }
  }
  if (lod > 1) {
    const n = lod === 3 ? 55 : 19;
    for (let i = 0; i < n; i++)
      for (let j = 0; j < (lod === 3 ? 21 : 12); j++) {
        const u = (i + 0.3 + 0.4 * noise(i, j, 21)) / n,
          z = (j + 0.2 + 0.6 * noise(j, i, 19)) / (lod === 3 ? 21 : 12);
        if (noise(i, j, 13) < 0.33) continue;
        const x = mix(xLo + 0.17, xHi - 0.17, u),
          rx = 0.032 + noise(i, j, 53) * 0.076,
          dt = 0.006 + noise(i, j, 12) * 0.009;
        const q = (dx, zz) => point(x + dx, z + zz, crownHeight(x + dx, z + zz) + 0.029);
        face(
          out,
          'glaze',
          [q(-rx, 0), q(0.012, -dt), q(rx, 0.002), q(-0.004, dt)],
          up,
          mosaicPalette[Math.floor(noise(i, j, 48) * 8)],
        );
      }
  }
  if (lod > 0)
    for (const side of [0, 1]) {
      const items = lod === 1 ? 7 : lod === 2 ? 9 : 12;
      for (let i = 0; i < items; i++) {
        const x = mix(xLo + 0.33, xHi - 0.33, (i + 0.5) / items);
        const t = side === 0 ? 0.035 : 0.965,
          y = crownHeight(x, t),
          p = point(x, t, y);
        const h = 0.37 + 0.43 * Math.sin(i * 0.61 + 1) * Math.sin(i * 0.61 + 1),
          s = side === 1 ? 1 : -1;
        const sharp = [
          p,
          [p[0] + 0.23, y - 0.21, p[2] + s * 0.105],
          [p[0] + 0.21, y + 0.13, p[2] + s * 0.035],
          [p[0] + 0.14, y + h, p[2] - s * 0.34],
          [p[0] - 0.05, y + 0.12, p[2]],
        ];
        for (const [a, b] of pairs(closed(sharp.slice(1))))
          face(out, 'mosaic', [p, a, b], s === 1 ? front : back, i % 3 ? C.pearl : C.cream);
      }
    }
}
function roofLantern(out, lod) {
  const x = -0.22,
    z = -0.47,
    b = 10.56;
  const count = [6, 8, 14, 20][lod],
    bands = [
      [b, 0.9],
      [b + 0.28, 0.89],
      [b + 0.57, 0.72],
      [b + 1.04, 0.67],
      [b + 1.37, 0.76],
      [b + 1.66, 0.57],
      [b + 1.84, 0.42],
      [b + 2.17, 0.271],
      [b + 2.31, 0.24],
    ];
  const detail = lod === 0 ? bands.filter((_, i) => i % 2 === 0) : bands;
  const ring = (y, r, j) =>
    radialRing(y, r, r * 0.93, count).map(([a, b, c], i) => {
      const theta = (i * 2 * Math.PI) / count,
        weight = 1 + 0.12 * Math.cos(4 * theta + j * 0.27);
      return [
        x + a * weight + (0.06 * j) / 8,
        b + 0.069 * Math.cos(theta * 3),
        z + c * weight - (0.027 * j) / 8,
      ];
    });
  loft(
    out,
    'mosaic',
    detail.map(([y, r], i) => ring(y, r, i)),
    C.pearl,
  );
  if (lod > 0)
    for (let i = 0; i < (lod === 1 ? 5 : 8); i++) {
      const a = (i * 2 * Math.PI) / (lod === 1 ? 5 : 8) + 0.32,
        c = Math.cos(a),
        s = Math.sin(a),
        h = 11.97 + noise(i, 3) * 0.74;
      const B = [x + 0.69 * c, 11.34, z + 0.68 * s],
        A = [x + 0.91 * c, h, z + 0.91 * s];
      beam(out, 'trim', B, A, lod === 1 ? 0.18 : 0.14, lod === 1 ? 0.15 : 0.124, C.pearl);
      if (lod > 1)
        sphere(
          out,
          'mosaic',
          A,
          [0.109, 0.166, 0.105],
          i % 2 ? C.cream : C.jade,
          lod === 2 ? 5 : 8,
          lod === 2 ? 3 : 5,
        );
    }
  const cone = [13.02, 0.32],
    A = [13.31, 0.43],
    B = [13.59, 0.432],
    T = [13.89, 0.217],
    Z = [14.0, 0.045];
  loft(
    out,
    'glaze',
    [cone, A, B, T, Z].map(([y, r], i) => ring(y, r, i + 1)),
    C.sienna,
  );
  if (lod > 1)
    for (let y = 0; y < 3; y++)
      for (let i = 0; i < (lod === 2 ? 8 : 14); i++) {
        const phi = ((i + y * 0.42) * 2 * Math.PI) / (lod === 2 ? 8 : 14),
          c = Math.cos(phi),
          s = Math.sin(phi),
          r = y === 1 ? 0.434 : y === 0 ? 0.395 : 0.342;
        const upper = [x + c * r, 13.19 + y * 0.219, z + s * r];
        sphere(
          out,
          'glaze',
          upper,
          [0.056, 0.059, 0.055],
          i % 2 ? C.cream : C.straw,
          lod === 2 ? 5 : 7,
          lod === 2 ? 3 : 5,
        );
      }
}
function foundation(out, lod) {
  wall(out, outline, (_, y) => y, base, plinth);
  const sign = handed(outline),
    fl = streetGroundM;
  for (const [i, [a, b]] of pairs(closed(outline)).entries()) {
    const F = edge(a, b, sign);
    if (F.length < 0.13) continue;
    const c = F.normal[2] > 0.45 ? fl : gardenGroundM * 0.48;
    panel(out, 'stone', F.p, 0, F.length, base, c + 0.28, 0.015, F.normal, C.base);
    rubble(out, F.p, F.normal, 0.012, F.length - 0.012, c + 0.286, () => plinth - 0.12, lod, i + 2);
    if (lod > 1 && F.length > 0.9 && i !== 11) {
      const count = Math.ceil(F.length / 0.87);
      for (let j = 0; j < count; j++) {
        const w = F.length / count,
          p = F.p;
        const y = (j % 3) * 0.09 + 0.56;
        panel(
          out,
          'stone',
          p,
          j * w + 0.09,
          (j + 0.82) * w,
          c + y,
          c + y + 0.158,
          0.025,
          F.normal,
          j % 2 ? C.warm : C.stone,
        );
      }
    }
  }
}
function build(out, lod) {
  const p = mapOut(out);
  foundation(p, lod);
  facade(p, 1, lod);
  facade(p, -1, lod);
  ceramicRoof(p, lod);
  for (const [i, ring] of parts.entries()) wing(p, ring, lod, i);
  roofLantern(p, lod);
}
export const buildSkyline = outward((out) => build(out, 0), { maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2));
export const buildCloseup = outward((out) => build(out, 3));
export const buildMaster = buildCloseup;
