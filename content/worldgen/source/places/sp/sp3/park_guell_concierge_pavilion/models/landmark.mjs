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
  streetGroundM,
  gardenGroundM,
  outerGradeSamples,
} = JSON.parse(readFileSync(new URL('../concierge-plan.json', import.meta.url), 'utf8'));
const rotate = ([x, y, z]) => [x * U[0] + z * V[0], y, x * U[1] + z * V[1]];
const mapOut = (out) => ({
  addTriangle: (slot, ref, p, n, uv, c) =>
    out.addTriangle(slot, ref, p.map(rotate), rotate(n), uv, c),
  addQuad: (slot, ref, p, n, uv, c) => out.addQuad(slot, ref, p.map(rotate), rotate(n), uv, c),
  addConvexPolygon: (slot, ref, p, n, uv, c) =>
    out.addConvexPolygon(slot, ref, p.map(rotate), rotate(n), uv, c),
});
const base = Math.min(...outerGradeSamples.map(([, , y]) => y)) - 0.23;
const eave = 4.55,
  frontZ = outline[0][1],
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
function rearBoundary(x) {
  let z = Infinity;
  for (const [[a, b], [c, d]] of pairs(closed(outline))) {
    if (x < Math.min(a, c) - 1e-7 || x > Math.max(a, c) + 1e-7 || Math.abs(a - c) < 1e-8) continue;
    z = Math.min(z, mix(b, d, (x - a) / (c - a)));
  }
  return z;
}
const facadePoint =
  (side) =>
  (x, y, d = 0) => [x, y, (side === 1 ? frontZ : rearBoundary(x)) + side * d];
const xLo = -4.63,
  xHi = 4.89;
function roofHeight(x, t) {
  const n = (x - 0.1) / (x > 0.1 ? 4.98 : 4.93),
    s = Math.max(0, 1 - n * n);
  return (
    eave +
    0.24 +
    3.39 * Math.pow(s, 0.63) +
    0.47 * Math.sin(t * Math.PI) +
    0.23 * Math.cos(x * 1.83 - 0.65) * (0.45 + 0.45 * Math.abs(2 * t - 1))
  );
}
const roofPoint = (x, t, y) => [x, y, mix(rearBoundary(x), frontZ, t)];
function perimeter(out, lod) {
  const s = handed(outline);
  for (const [[a, b], i] of pairs(closed(outline)).map((p, i) => [p, i])) {
    const F = edge(a, b, s);
    if (i === outline.length - 1) continue;
    face(
      out,
      'stone',
      [at(a, base), at(b, base), at(b, eave), at(a, eave)],
      F.normal,
      tint(C.stone, clayPalette[i % 5], 0.12),
    );
    if (F.length > 0.1) {
      panel(out, 'stone', F.p, 0, F.length, base, 0.19, 0.015, F.normal, C.base);
      rubble(out, F.p, F.normal, 0.012, F.length - 0.012, 0.22, () => eave - 0.12, lod, i + 2);
    }
    if ((i < 7 && F.length > 0.39) || (i >= 26 && i <= 32 && F.length > 0.39)) {
      panel(out, 'trim', F.p, 0, F.length, eave - 0.19, eave + 0.08, 0.09, F.normal, C.pearl);
      if (lod > 0) {
        face(
          out,
          'mosaic',
          [
            F.p(0, eave + 0.09, 0),
            F.p(F.length, eave + 0.09, 0),
            F.p(F.length, eave + 0.08, 0.14),
            F.p(0, eave + 0.08, 0.14),
          ],
          up,
          C.pearl,
        );
        const n = lod === 3 ? 7 : 5,
          w = F.length;
        const [wx, , wz] = F.p(w * 0.5, 0, 0.058);
        const h = 0.65 + 0.24 * noise(i, 8);
        const bands = [
          [eave, 0.197],
          [eave + 0.21, 0.151],
          [eave + h * 0.57, 0.084],
          [eave + h, 0.173],
        ];
        if (lod >= 2 || i % 2 === 0)
          loft(
            out,
            'mosaic',
            bands.map(([y, r]) =>
              radialRing(y, r, r * 0.54, n).map(([a, b, c]) => [wx + a, b, wz + c]),
            ),
            C.pearl,
          );
      }
    }
  }
  cap(out, 'roof', outline, eave - 0.015, C.straw);
}
function broadArch(out, lod, side) {
  const p = facadePoint(side),
    n = side === 1 ? front : back;
  const x = side === 1 ? 0.35 : 0.31,
    y = side === 1 ? streetGroundM + 0.2 : gardenGroundM + 0.03;
  const w = side === 1 ? 1.85 : 1.98;
  const spring = side === 1 ? 2.93 : 2.79,
    rise = side === 1 ? 1.12 : 0.56;
  const detail = [6, 9, 14, 23][lod];
  const d = side === 1 ? -0.37 : 0.1;
  const P = (t, y, u) => p(x + w * (t * 2 - 1), y, u);
  const points = Array.from({ length: detail + 1 }, (_, i) => {
    const t = i / detail;
    return [t, spring + rise * Math.sin(t * Math.PI)];
  });
  if (side === 1) {
    for (const [a, b] of [
      [outline[0][0], x - w],
      [x + w, outline.at(-1)[0]],
    ]) {
      panel(out, 'stone', p, a, b, base, eave, 0, n, C.stone);
      panel(out, 'stone', p, a, b, base, 0.15, 0.016, n, C.base);
      rubble(out, p, n, a, b, 0.22, () => eave - 0.12, lod, 33);
    }
    panel(out, 'stone', p, x - w, x + w, base, y, 0, n, C.base);
  }
  for (const [[a, b], [c, e]] of pairs(points)) {
    const low = spring - 0.062;
    face(out, 'metal', [P(a, low, d), P(c, low, d), P(c, e, d), P(a, b, d)], n, C.ink);
    if (side === 1) {
      face(out, 'stone', [P(a, b, 0), P(c, e, 0), P(c, eave, 0), P(a, eave, 0)], n, C.stone);
      face(
        out,
        'stone',
        [P(a, b, d), P(c, e, d), P(c, e, 0.05), P(a, b, 0.05)],
        [0, -1, 0],
        C.clay,
      );
    }
    const off = 0.15 + noise(Math.round(a * detail), 2) * 0.105;
    face(
      out,
      'glaze',
      [P(a, b - 0.032, 0.065), P(c, e - 0.032, 0.065), P(c, e + off, 0.097), P(a, b + off, 0.099)],
      n,
      Math.round(a * detail) % 4 === 1 ? C.pearl : C.cobalt,
    );
  }
  for (const [edge, sgn] of [
    [0, 1],
    [1, -1],
  ]) {
    if (side === 1)
      face(
        out,
        'stone',
        [P(edge, y, d), P(edge, y, 0), P(edge, spring, 0), P(edge, spring, d)],
        [sgn, 0, 0],
        C.umber,
      );
    const a = x + (edge * 2 - 1) * w;
    panel(out, 'mosaic', p, a - 0.091, a + 0.091, y, spring + 0.09, 0.108, n, C.sapphire);
    if (lod > 1)
      for (let j = 0; j < 8; j++) {
        const h = mix(y, spring, (j + 0.5) / 8);
        face(
          out,
          'glaze',
          [
            p(a - 0.073, h, 0.125),
            p(a, h - 0.069, 0.125),
            p(a + 0.073, h, 0.125),
            p(a, h + 0.069, 0.125),
          ],
          n,
          j % 2 ? C.cobalt : C.pearl,
        );
      }
  }
  const r = side === 1 ? C.dark : C.glass;
  const divisions = side === 1 ? 1 : detail;
  for (let i = 0; i < divisions; i++) {
    const a = i / divisions,
      b = (i + 1) / divisions;
    pane(
      out,
      [P(a, y, d + 0.019), P(b, y, d + 0.019), P(b, spring, d + 0.019), P(a, spring, d + 0.019)],
      n,
      r,
    );
  }

  if (lod > 0) {
    const steps = lod === 3 ? 13 : lod === 2 ? 9 : 5;
    for (let i = 1; i < steps; i++) {
      const t = i / steps,
        a = x + w * (t * 2 - 1),
        h = spring + rise * Math.sin(t * Math.PI);
      panel(
        out,
        'metal',
        p,
        a - 0.037,
        a + 0.037,
        y + 0.025,
        h - 0.01,
        d + 0.025,
        n,
        i % 3 ? C.iron : C.ink,
      );
    }
    for (let j = 0; j < 4; j++) {
      const h = mix(y, spring, (j + 1) / 5);
      for (let i = 0; i < divisions; i++) {
        const a = x + w * ((2 * i) / divisions - 1) + 0.004,
          b = x + w * ((2 * (i + 1)) / divisions - 1) - 0.004;
        panel(out, 'metal', p, a, b, h - 0.029, h + 0.034, d + 0.036, n, C.iron);
      }
    }
  }
}
function gable(out, lod, side) {
  const p = facadePoint(side),
    n = side === 1 ? front : back,
    t = side === 1 ? 1 : 0,
    N = [7, 10, 16, 28][lod];
  for (let i = 0; i < N; i++) {
    const a = mix(xLo, xHi, i / N),
      b = mix(xLo, xHi, (i + 1) / N);
    const A = roofHeight(a, t),
      B = roofHeight(b, t);
    face(
      out,
      'stone',
      [p(a, eave - 0.08), p(b, eave - 0.08), p(b, B), p(a, A)],
      n,
      tint(C.stone, clayPalette[i % 5], 0.14),
    );
    const O = 0.16 + 0.12 * Math.abs(Math.sin(a * 0.92)),
      P = 0.16 + 0.12 * Math.abs(Math.sin(b * 0.92));
    face(
      out,
      'mosaic',
      [p(a, A - O, 0.056), p(b, B - P, 0.059), p(b, B + 0.115, 0.115), p(a, A + 0.115, 0.115)],
      n,
      C.pearl,
    );
    if (lod > 1 && i % 2 === 0)
      face(
        out,
        'glaze',
        regular((a + b) * 0.5, (A + B) * 0.5 - 0.041, 0.061, 0.069, 4).map(([x, h]) =>
          p(x, h, 0.105),
        ),
        n,
        i % 3 ? C.sapphire : C.straw,
      );
  }
  rubble(out, p, n, xLo, xHi, eave, (x) => roofHeight(x, t) - 0.18, lod, 53 + side);
  for (let i = 0; i < 3; i++) {
    const x = [-1.15, 0.23, 1.65][i],
      y = [5.19, 5.05, 5.27][i];
    window(out, p, n, x, y, i === 1 ? 0.63 : 0.43, i === 1 ? 1.56 : 1.06, lod, true, false, C.ink);
  }
}
function shellRoof(out, lod) {
  const nx = [10, 15, 23, 35][lod],
    nz = [4, 8, 12, 21][lod];
  for (let i = 0; i < nx; i++) {
    const a = mix(xLo, xHi, i / nx),
      b = mix(xLo, xHi, (i + 1) / nx);
    for (let j = 0; j < nz; j++) {
      const u = j / nz,
        v = (j + 1) / nz;
      const ht = (x, t, h = 0) => roofPoint(x, t, roofHeight(x, t) + h);
      const color = tint(C.pearl, mosaicPalette[(i * 3 + j * 7) % 8], 0.15 + noise(i, j, 4) * 0.21);
      face(out, 'mosaic', [ht(a, u), ht(b, u), ht(b, v), ht(a, v)], up, color);
      if (lod > 1 && noise(i, j, 3) > 0.21) {
        const s = mix(a, b, 0.18 + noise(i, j, 7) * 0.59),
          t = mix(u, v, 0.22 + noise(i, j, 8) * 0.51),
          w = (b - a) * 0.29,
          r = (v - u) * 0.3;
        const qt = [
          ht(s - w, t, 0.027),
          ht(s, t - r, 0.028),
          ht(s + w, t + 0.01, 0.031),
          ht(s, t + r, 0.029),
        ];
        face(out, 'glaze', qt, up, mosaicPalette[(i + j * 3) % 8]);
      }
    }
  }
  for (const [x, s] of [
    [xLo, -1],
    [xHi, 1],
  ]) {
    for (let i = 0; i < nz; i++) {
      const a = i / nz,
        b = (i + 1) / nz;
      face(
        out,
        'trim',
        [
          roofPoint(x, a, eave - 0.02),
          roofPoint(x, b, eave - 0.02),
          roofPoint(x, b, roofHeight(x, b)),
          roofPoint(x, a, roofHeight(x, a)),
        ],
        [s, 0, 0],
        C.pearl,
      );
    }
  }
  if (lod > 0) {
    for (const t of [0.02, 0.98])
      for (let i = 0; i < (lod === 3 ? 12 : 8); i++) {
        const x = mix(xLo + 0.5, xHi - 0.49, (i + 0.5) / (lod === 3 ? 12 : 8)),
          y = roofHeight(x, t);
        const p = roofPoint(x, t, y),
          q = roofPoint(x + 0.2, t < 0.5 ? t + 0.089 : t - 0.089, y + 0.63 + 0.19 * noise(i, 1));
        const L = [p[0] - 0.14, p[1] - 0.24, p[2]],
          R = [p[0] + 0.17, p[1] - 0.18, p[2]];
        face(out, 'mosaic', [L, R, q], t < 0.5 ? back : front, C.pearl);
        face(out, 'glaze', [p, q, R], [1, 0, 0], C.cream);
      }
  }
}
function pole(out, slot, [x, , z], bands, n, color, warp = 0) {
  loft(
    out,
    slot,
    bands.map(([y, r], j) =>
      radialRing(y, r, r, n).map(([a, b, c], i) => {
        const scale = 1 + warp * Math.sin((i / n) * Math.PI * 8 + j * 0.36);
        return [x + a * scale, b, z + c * scale];
      }),
    ),
    color,
  );
}
function lowerCrown(out, lod) {
  const p = [0.56, 0, -0.32],
    n = [5, 7, 10, 16][lod];
  const shape = [
    [7.23, 0.71],
    [7.61, 0.82],
    [8.04, 0.76],
    [8.52, 0.64],
    [8.86, 0.32],
    [9.14, 0.26],
    [9.36, 0.18],
  ];
  pole(out, 'mosaic', p, lod === 0 ? shape.filter((_, i) => i % 2 === 0) : shape, n, C.pearl, 0.15);
  pole(
    out,
    'glaze',
    p,
    [
      [9.24, 0.23],
      [9.43, 0.29],
      [9.69, 0.211],
      [9.83, 0.067],
    ],
    n,
    C.sienna,
    0.06,
  );
  if (lod > 1) {
    for (let i = 0; i < 7; i++) {
      const a = (i * Math.PI * 2) / 7,
        ca = Math.cos(a),
        sa = Math.sin(a),
        [x, , z] = p;
      beam(
        out,
        'mosaic',
        [x + 0.48 * ca, 8.39, z + 0.48 * sa],
        [x + 0.56 * ca, 9.29 + noise(i, 5) * 0.36, z + 0.56 * sa],
        0.13,
        0.16,
        C.pearl,
      );
    }
  }
  if (lod > 1)
    for (let i = 0; i < 9; i++) {
      const t = (i * 2 * Math.PI) / 9,
        [x, , z] = p;
      sphere(
        out,
        'glaze',
        [x + Math.cos(t) * 0.25, 9.56, z + Math.sin(t) * 0.248],
        [0.059, 0.06, 0.06],
        i % 2 ? C.straw : C.pearl,
        lod === 2 ? 5 : 7,
        lod === 2 ? 3 : 5,
      );
    }
}
function blueSpire(out, lod) {
  const x = -4.38,
    z = -0.61,
    p = [x, 0, z],
    n = [6, 8, 12, 19][lod];
  const profile = [
    [2.17, 0.93],
    [4.25, 0.91],
    [4.59, 1.05],
    [5.07, 1.13],
    [5.18, 1.02],
    [5.82, 0.91],
    [6.18, 1.12],
    [6.34, 1.03],
    [6.88, 0.733],
    [7.2, 0.703],
    [7.39, 0.728],
  ];
  pole(out, 'stone', p, profile.slice(0, 5), n, C.warm, 0.06);
  pole(out, 'mosaic', p, profile.slice(4), n, C.pearl, 0.12);
  if (lod > 1)
    for (let i = 0; i < 10; i++) {
      const a = (i * Math.PI) / 5 + 0.18,
        ca = Math.cos(a),
        sa = Math.sin(a),
        n = [ca, 0, sa];
      const P = (u, y) => [x + 1.015 * ca - sa * u, y, z + 1.015 * sa + ca * u];
      const shape = [
        P(-0.103, 5.49),
        P(0.103, 5.49),
        P(0.11, 5.93),
        P(0.055, 6.06),
        P(-0.061, 6.05),
        P(-0.108, 5.95),
      ];
      face(out, 'metal', shape, n, C.ink);
    }
  const height = 16.5,
    base = 6.95;
  const radius = (t) => 0.645 * (1 - t) + 0.168 + 0.068 * Math.sin(t * 8.1) * (1 - t);
  const point = (u, t, d = 0) => {
    const a = u * 2 * Math.PI + 0.48 + 1.89 * t;
    const r = radius(t) + d;
    return [x + Math.cos(a) * r, base + t * (height - base), z + Math.sin(a) * r];
  };
  const rows = [9, 15, 21, 29][lod],
    c = [6, 8, 12, 20][lod];
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < c; i++) {
      const a = i / c,
        b = (i + 1) / c,
        q = j / rows,
        r = (j + 1) / rows;
      const t = Math.PI * (a + b) + 1.89 * (q + r) * 0.5;
      const n = [Math.cos(t), 0, Math.sin(t)];
      const color = (i + j) % 2 ? C.cobalt : C.pearl;
      face(out, 'glaze', [point(a, q), point(b, q), point(b, r), point(a, r)], n, color);
      if (lod > 1 && j % 2 === 0 && i % 2 === 1) {
        const f = (a + b) * 0.5,
          h = (q + r) * 0.5;
        face(
          out,
          'glaze',
          [
            point(f - 0.015, h, 0.011),
            point(f, h - 0.011, 0.012),
            point(f + 0.016, h, 0.011),
            point(f, h + 0.011, 0.012),
          ],
          n,
          (i + j) % 4 ? C.sapphire : C.lake,
        );
      }
    }
  pole(
    out,
    'metal',
    p,
    [
      [16.44, 0.196],
      [16.61, 0.325],
      [16.78, 0.345],
      [16.86, 0.205],
      [17.1, 0.159],
    ],
    n,
    C.iron,
    0.06,
  );
  const y = 17.1;
  if (lod === 0) {
    beam(out, 'trim', [x, y, z], [x, y + 0.79, z], 0.13, 0.13, C.straw);
    beam(out, 'trim', [x - 0.38, y + 0.4, z], [x + 0.38, y + 0.4, z], 0.118, 0.123, C.white);
  } else {
    pole(
      out,
      'trim',
      p,
      [
        [y, 0.1],
        [y + 0.28, 0.13],
        [y + 0.47, 0.109],
        [y + 0.79, 0.078],
        [y + 0.91, 0.052],
      ],
      n,
      C.cream,
    );
    for (const [k, [dx, dz]] of [
      [1, 0],
      [0, 1],
      [-1, 0],
      [0, -1],
    ].entries()) {
      const q = [x + dx * 0.41, y + 0.56, z + dz * 0.41];
      beam(out, 'trim', [x, y + 0.49, z], q, 0.145, 0.158, C.cream);
      if (lod > 1)
        sphere(
          out,
          'trim',
          q,
          [0.1, 0.118, 0.1],
          k % 2 ? C.white : C.pearl,
          lod === 2 ? 6 : 8,
          lod === 2 ? 4 : 5,
        );
    }
  }
  if (lod > 0)
    for (let i = 0; i < 10; i++) {
      const a = (i * Math.PI) / 5,
        k = Math.cos(a),
        q = Math.sin(a),
        z0 = 6.06 + noise(i, 2) * 0.21;
      const X = x + k * 0.91,
        Z = z + q * 0.91;
      pole(
        out,
        'mosaic',
        [X, 0, Z],
        [
          [5.91, 0.14],
          [6.35, 0.122],
          [6.54, 0.15],
          [z0 + 0.63, 0.1],
        ],
        lod === 3 ? 9 : 6,
        C.pearl,
        0.04,
      );
    }
}
function build(out, lod) {
  const p = mapOut(out);
  perimeter(p, lod);
  broadArch(p, lod, 1);
  broadArch(p, lod, -1);
  gable(p, lod, 1);
  gable(p, lod, -1);
  shellRoof(p, lod);
  lowerCrown(p, lod);
  blueSpire(p, lod);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
