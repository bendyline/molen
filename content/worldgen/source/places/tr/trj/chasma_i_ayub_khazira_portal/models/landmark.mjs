import { readFileSync } from 'node:fs';
import {
  block,
  face,
  mix,
  palette,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';

export const surfaces = {
  masonry: surface('wall', 'brick_longformat', 0.95),
  trim: surface('trim', 'brick_stack', 0.95),
  tile: surface('trim', 'brick_glazed', 0.83, 0.017),
  earth: surface('wall', 'earth_adobe', 0.97),
  stone: surface('foundation', 'stone_limestone_weathered', 0.97),
  timber: surface('door', 'wood_vertical', 0.94),
};
const c = palette({
  brick: 'b3a18b',
  warm: 'b89d82',
  dim: '998674',
  skin: 'c1ad97',
  earthen: 'a99a86',
  high: 'd4bfa7',
  edge: 'c5ad92',
  old: '967c64',
  grout: 'aa9783',
  paving: 'b8ab98',
  taupe: '817365',
  soft: 'a9a193',
  wood: '958673',
  frame: '746857',
  aqua: '71aab2',
  ink: '5b8c96',
  blue: '4e7c8a',
  chalk: 'd3cabb',
});
const {
  axis: [U, V],
  lowerStep,
} = JSON.parse(readFileSync(new URL('../ayub-plan.json', import.meta.url), 'utf8'));
const base = -0.59,
  landing = lowerStep + 0.134,
  back = -1.338,
  f = 0.688,
  half = 2.641,
  h = 9.49;
const F = [0, 0, 1],
  B = [0, 0, -1],
  UP = [0, 1, 0];
const rot = ([x, y, z]) => [x * U[0] + z * V[0], y, x * U[1] + z * V[1]];
const tint = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
const rnd = (i, j) => ((((i * 419 + j * 719 + i * j * 67 + 737) % 1481) + 1481) % 1481) / 1481;
function rotated(out) {
  const wrap = (k) => (s, r, p, n, u, t) => out[k](s, r, p.map(rot), rot(n), u, t);
  return {
    addTriangle: wrap('addTriangle'),
    addQuad: wrap('addQuad'),
    addConvexPolygon: wrap('addConvexPolygon'),
  };
}
const xy =
  (z) =>
  ([x, y]) => [x, y, z];
const rect = (a, b, g, h) => [
  [a, g],
  [b, g],
  [b, h],
  [a, h],
];
function fill(out, slot, outline, holes, z, n, t) {
  const points = outline.concat(...holes);
  let j = outline.length;
  const hs = holes.map((r) => {
    const i = j;
    j += r.length;
    return i;
  });
  const u = earcut(points.flat(), hs);
  for (let i = 0; i < u.length; i += 3)
    face(
      out,
      slot,
      u.slice(i, i + 3).map((k) => xy(z)(points[k])),
      n,
      t,
    );
}
function faceAt(out, slot, points, z, t, n = F) {
  face(out, slot, points.map(xy(z)), n, t);
}
function beam(out, a, b, z, t, w, slot) {
  const dx = b[0] - a[0],
    dy = b[1] - a[1],
    n = w / Math.hypot(dx, dy);
  const x = -dy * n,
    y = dx * n;
  faceAt(
    out,
    slot,
    [
      [a[0] + x, a[1] + y],
      [a[0] - x, a[1] - y],
      [b[0] - x, b[1] - y],
      [b[0] + x, b[1] + y],
    ],
    z,
    t,
  );
}
function line(out, points, z, t, w, slot) {
  for (let i = 0; i < points.length - 1; i++) beam(out, points[i], points[i + 1], z, t, w, slot);
}
function arch(w, low, spring, top, n) {
  const a = Array.from({ length: n + 1 }, (_, i) => {
    const k = i / n;
    return [
      w * (1 - k),
      mix(spring, top, mix(Math.sqrt(1 - (1 - k) * (1 - k)), Math.pow(k, 0.61), 0.59)),
    ];
  });
  return [
    [-w, low],
    [w, low],
    ...a,
    ...a
      .slice(0, -1)
      .reverse()
      .map(([x, y]) => [-x, y]),
  ];
}
function ring(out, slot, outer, inner, zA, zB, t, reveal) {
  for (let i = 1; i < outer.length; i++) {
    const j = (i + 1) % outer.length,
      p = outer[i],
      q = outer[j];
    const n = reveal ? [-p[0] - q[0], -(p[1] + q[1] - 7) * 0.24, -0.05] : F;
    face(
      out,
      slot,
      [xy(zA)(p), xy(zA)(q), xy(zB)(inner[j]), xy(zB)(inner[i])],
      n,
      tint(t, c.old, rnd(i, 9) * 0.39),
    );
  }
}
function strokeBand(out, lod) {
  const y = 7.94;
  faceAt(out, 'trim', rect(-1.826, 1.826, y, 8.675), f + 0.013, c.edge);
  faceAt(out, 'tile', rect(-1.726, 1.726, y + 0.07, 8.592), f + 0.021, c.ink);
  faceAt(
    out,
    'stone',
    [
      [-1.73, y + 0.09],
      [-1.43, y + 0.11],
      [-1.48, y + 0.62],
      [-1.71, y + 0.641],
    ],
    f + 0.027,
    c.chalk,
  );
  if (lod < 1) return;
  const n = [0, 29, 67, 117][lod];
  for (let i = 0; i < n; i++) {
    const x = mix(-1.44, 1.683, i / n),
      a = 0.012 + rnd(i, 37) * 0.017,
      j = 0.12 + rnd(i, 38) * 0.29;
    const b = y + 0.13 + rnd(i, 61) * 0.08,
      q = y + 0.562 - rnd(i, 17) * 0.13;
    const t = tint(c.aqua, c.chalk, rnd(i, 41) * 0.73);
    line(
      out,
      [
        [x, b],
        [x, q - j],
        [x + a, q],
        [x + 0.023, b + 0.019],
      ],
      f + 0.031,
      t,
      0.009,
      'tile',
    );
    if (lod > 1 && i % 3 === 0)
      beam(out, [x - 0.013, y + 0.592], [x + 0.017, y + 0.592], f + 0.031, c.chalk, 0.007, 'tile');
  }
}
function ornament(out, lod) {
  for (const [w, low, hi, width] of [
    [2.486, 0.561, 9.255, 0.036],
    [2.357, 0.568, 9.196, 0.029],
    [1.975, 0.599, 8.863, 0.037],
    [1.889, 0.661, 8.766, 0.025],
  ]) {
    line(
      out,
      [
        [-w, low],
        [-w, hi],
        [w, hi],
        [w, low],
      ],
      f + 0.03,
      c.high,
      width,
      'trim',
    );
  }
  strokeBand(out, lod);
  for (const sign of [-1, 1]) {
    const x = sign * 2.174;
    faceAt(out, 'trim', rect(x - 0.139, x + 0.139, 0.72, 8.96), f + 0.015, c.old);
    const count = [6, 12, 23, 29][lod];
    const y1 = 8.84,
      y0 = 0.82;
    for (let j = 0; j < count; j++) {
      const y = mix(y0, y1, (j + 0.5) / count);
      const k = lod === 0 ? 0.074 : 0.087;
      const p = [
        [x - k, y],
        [x, y + k],
        [x + k, y],
        [x, y - k],
      ];
      faceAt(out, 'tile', p, f + 0.034, tint(c.ink, c.aqua, rnd(j, sign * 7) * 0.58));
      if (lod > 0) line(out, [...p, p[0]], f + 0.039, c.high, 0.012, 'trim');
      if (lod > 1) {
        for (const sy of [-1, 1])
          for (const sx of [-1, 1]) {
            const a = x + sx * 0.13,
              b = y + sy * 0.095;
            line(
              out,
              [
                [a, b],
                [a - sx * 0.052, b + sy * 0.042],
                [a - sx * 0.012, b + sy * 0.078],
              ],
              f + 0.028,
              c.edge,
              0.012,
              'trim',
            );
          }
      }
    }
  }
  const grid = lod === 0 ? 4 : lod === 1 ? 7 : 12;
  for (const sign of [-1, 1])
    for (let j = 0; j < grid; j++) {
      const y = 7.43 - j * 0.131,
        x0 = sign * (0.36 + j * 0.12);
      const num = lod === 0 ? 2 : 4;
      for (let k = 0; k < num; k++) {
        const x = x0 + sign * (k * 0.13 + 0.012 * rnd(j, k)),
          yy = y + (k % 2) * 0.09;
        const u = Math.max(0, 1 - Math.abs(x) / 1.69);
        const clearance =
          5.12 + (7.77 - 5.12) * mix(Math.sqrt(1 - (1 - u) * (1 - u)), Math.pow(u, 0.61), 0.59);
        if (Math.abs(x) > 1.77 || yy < 6.11 || (Math.abs(x) < 1.69 && yy < clearance + 0.044))
          continue;
        const w = 0.038 + rnd(j, k + 7) * 0.012;
        faceAt(
          out,
          'tile',
          [
            [x - w, yy],
            [x, yy + 0.047],
            [x + w, yy],
            [x, yy - 0.05],
          ],
          f + 0.031,
          tint(c.aqua, c.blue, rnd(j, k + 12) * 0.6),
        );
      }
    }
  const y = 7.66;
  block(out, 'tile', -0.068, y, f + 0.014, 0.137, 0.222, 0.034, c.aqua);
  if (lod < 1) return;
  for (let j = 0; j < (lod === 1 ? 17 : 39); j++) {
    const x = -1.81 + j * (lod === 1 ? 0.207 : 0.092),
      y = 0.013 * rnd(j, 27);
    line(
      out,
      [
        [x, 8.8 + y],
        [x + 0.047, 8.93],
        [x + 0.083, 8.85],
        [x + 0.041, 8.99],
      ],
      f + 0.022,
      c.edge,
      0.011,
      'trim',
    );
  }
}
function recess(out, a, lod) {
  const n = [5, 8, 13, 17][lod],
    z = -1.03;
  const b = arch(1.47, landing, 4.96, 7.37, n),
    d = arch(1.23, landing, 4.69, 6.86, n);
  const e = arch(1.69, landing, 5.12, 7.77, n);
  ring(out, 'trim', e, a, f + 0.019, f + 0.019, c.edge, false);
  ring(out, 'masonry', a, b, f, 0.18, c.warm, true);
  ring(out, 'trim', b, d, 0.18, z, c.dim, true);
  fill(out, 'masonry', d, [], z - 0.005, F, c.skin);
  const shallow = arch(0.329, landing + 2.67, landing + 2.96, landing + 3.24, n);
  fill(out, 'earth', shallow, [], z + 0.015, F, c.taupe);
  const x = 1.19 / 2;
  block(out, 'timber', -x, landing, z + 0.023, 2 * x, 2.15, 0.077, c.wood);
  for (const [i, value] of [-x, -0.026, x - 0.028].entries()) {
    block(
      out,
      'timber',
      value,
      landing,
      z + 0.094,
      0.032,
      2.13,
      0.025,
      tint(c.frame, c.taupe, rnd(i, 5) * 0.31),
    );
  }
  block(out, 'timber', -0.679, landing + 2.156, z + 0.019, 1.358, 0.104, 0.158, c.frame);
  face(
    out,
    'stone',
    [
      [-1.542, landing, 0.688],
      [1.542, landing, 0.688],
      [1.216, landing, -1.029],
      [-1.216, landing, -1.029],
    ],
    UP,
    c.paving,
  );
  block(out, 'stone', -0.84, base, 0.688, 1.68, landing - base, 0.978, c.paving);
  block(out, 'stone', -0.981, base, 1.62, 1.962, lowerStep - base, 0.608, c.paving);
  block(out, 'stone', -1.13, base, 2.19, 2.26, lowerStep - 0.042 - base, 0.434, c.dim);
  const plates = lod === 0 ? 2 : lod === 1 ? 4 : 10;
  for (let j = 0; j < plates; j++) {
    const yy = mix(4.35, 6.52, j / plates);
    const w = 1.11 - (yy - 4.35) * 0.29;
    const t = (lerp) => tint(c.old, c.dim, lerp);
    block(
      out,
      'trim',
      -w,
      yy,
      z + 0.012,
      2 * w,
      0.04 + rnd(j, 18) * 0.035,
      0.087,
      t(rnd(j, 4) * 0.61),
    );
    if (lod > 1) {
      for (let m = 0; m < 13; m++) {
        const q = yy + 0.13 * (m % 2),
          x = mix(-w, w - 0.075, m / 13);
        const w2 = 0.037 + rnd(m, j) * 0.028;
        faceAt(
          out,
          'earth',
          rect(x, x + w2, q, q + 0.052),
          z + 0.025,
          tint(c.earthen, c.old, rnd(m, j) * 0.66),
        );
      }
    }
  }
  if (lod > 1)
    for (let j = 0; j < 9; j++) {
      const x = -0.546 + j * 0.122;
      faceAt(
        out,
        'timber',
        rect(x - 0.009, x + 0.011, landing + 0.052, landing + 2.07),
        z + 0.105,
        tint(c.wood, c.frame, rnd(j, 54) * 0.75),
      );
    }
}
function portal(out, lod) {
  const n = [5, 8, 13, 17][lod];
  const a = arch(1.565, landing, 5.075, 7.43, n);
  const crown =
    lod === 0
      ? [
          [half, h],
          [-half, h],
        ]
      : [
          [half, h - 0.072],
          [1.55, h - 0.088],
          [0.62, h - 0.022],
          [0.17, h - 0.056],
          [-0.88, h - 0.014],
          [-1.61, h + 0.011],
          [-half, h - 0.07],
        ];
  const outside = [[-half, base], [half, base], ...crown];
  fill(out, 'masonry', outside, [a], f, F, c.brick);
  fill(out, 'masonry', outside, [], back, B, c.earthen);
  for (let i = 1; i < outside.length; i++) {
    const p = outside[i],
      q = outside[(i + 1) % outside.length];
    face(
      out,
      'masonry',
      [xy(f)(p), xy(f)(q), xy(back)(q), xy(back)(p)],
      [q[1] - p[1], p[0] - q[0], 0],
      i === 1 ? c.warm : c.edge,
    );
  }
  recess(out, a, lod);
  ornament(out, lod);
}
function oldWestWing(out, lod) {
  const R = -2.637,
    L = -9.881,
    z = -0.058;
  const ct =
    lod === 0
      ? [
          [R, 5.66],
          [L, 5.27],
        ]
      : [
          [R, 5.56],
          [-3.38, 5.61],
          [-4.15, 5.6],
          [-6.6, 5.49],
          [-7.24, 5.46],
          [-7.58, 5.78],
          [-7.89, 5.77],
          [-8.21, 5.4],
          [L, 5.31],
        ];
  const points = [[L, base], [R, base], ...ct];
  fill(out, 'masonry', points, [], z, F, c.brick);
  fill(out, 'masonry', points, [], back, B, c.warm);
  for (let j = 1; j < points.length; j++) {
    const a = points[j],
      b = points[(j + 1) % points.length];
    face(
      out,
      'masonry',
      [xy(z)(a), xy(z)(b), xy(back)(b), xy(back)(a)],
      [b[1] - a[1], a[0] - b[0], 0],
      c.dim,
    );
  }
  block(out, 'masonry', -8.013, base, z - 0.03, 0.313, 5.393 - base, 0.097, c.dim);
  block(out, 'earth', -8.9, base, z - 0.024, 1.617, 1.65, 0.046, c.earthen);
  if (lod > 1) {
    const w = 0.218,
      x = -7.69,
      y = 5.47;
    faceAt(
      out,
      'earth',
      [
        [x - w, y - 0.02],
        [x + w, y - 0.02],
        [x + w, y + 0.11],
        [x, y + 0.27],
        [x - w, y + 0.1],
      ],
      z + 0.025,
      c.old,
    );
    block(out, 'stone', -4.59, 1.35, z + 0.012, 0.48, 0.61, 0.047, c.soft);
  }
}
function oldBrick(out, lod) {
  if (lod < 1) return;
  const count = lod === 1 ? 22 : lod === 2 ? 77 : 155;
  const positions = [
    [-2.18, 0.72],
    [-1.97, 0.46],
    [2.24, 0.67],
    [-7.57, 0.75],
    [-3.2, 1.35],
    [2.47, 1.15],
    [-9.39, 1.22],
    [2.37, 8.93],
    [-2.41, 9.03],
  ];
  for (let i = 0; i < count; i++) {
    const [x0, y0] = positions[i % positions.length];
    const x = x0 + (rnd(i, 8) - 0.5) * 0.58,
      y = y0 + (rnd(i, 12) - 0.5) * 0.94,
      w = 0.069 + rnd(i, 29) * 0.12;
    if (Math.abs(x) < 1.7 || x > half - 0.1 || x < -9.79) continue;
    const z = x < -2.64 ? -0.055 : f + 0.012;
    const sh = tint(c.dim, c.chalk, rnd(i, 36) * 0.55);
    faceAt(out, 'earth', rect(x - w, x + w, y, y + 0.047 + rnd(i, 10) * 0.025), z + 0.025, sh);
  }
  if (lod < 2) return;
  for (let i = 0; i < 36; i++) {
    const angle = rnd(i, 4),
      x = i % 2 === 0 ? mix(-2.59, -1.63, angle) : mix(1.64, 2.52, angle);
    const y = landing - 0.085 + rnd(i, 7) * 0.47,
      z = f - 0.025 + (rnd(i, 18) - 0.5) * 0.37;
    const w = 0.08 + rnd(i, 14) * 0.18,
      len = 0.077 + rnd(i, 31) * 0.14;
    block(
      out,
      'stone',
      x - w / 2,
      y,
      z,
      len,
      0.039 + rnd(i, 21) * 0.12,
      w,
      tint(c.dim, c.paving, rnd(i, 63) * 0.72),
    );
  }
}
function build(out, lod) {
  out = rotated(out);
  portal(out, lod);
  oldWestWing(out, lod);
  oldBrick(out, lod);
}
export function buildSkyline(out) {
  build(out, 0);
}
export function buildDistrict(out) {
  build(out, 1);
}
export function buildStreet(out) {
  build(out, 2);
}
export function buildCloseup(out) {
  build(out, 3);
}
export const buildMaster = buildCloseup;
