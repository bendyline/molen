import { readFileSync } from 'node:fs';
import {
  areaSign,
  block,
  edge,
  face,
  mix,
  palette,
  panel,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';

export const surfaces = {
  brick: surface('wall', 'brick_longformat', 0.95),
  terra: surface('trim', 'brick_stack', 0.93),
  glaze: surface('trim', 'brick_glazed', 0.81, 0.022),
  lime: surface('wall', 'plaster_lime', 0.96),
  stone: surface('foundation', 'stone_limestone_weathered', 0.96),
  timber: surface('door', 'wood_vertical', 0.94),
  roof: surface('roof', 'stone_ashlar', 0.88),
};
const C = palette({
  buff: 'ba9b79',
  brick: 'b49a7d',
  deep: '9d8065',
  terracotta: 'bb8a66',
  oxidized: 'a47859',
  warm: 'c8956f',
  rim: 'cbb391',
  pale: 'd4c9b5',
  plaster: 'dbd1bd',
  light: 'e1d8c5',
  mortar: 'b2a093',
  footing: 'a49b8b',
  step: 'a4a094',
  roof: 'bcb5a5',
  dome: 'd1cbbd',
  turquoise: '56979a',
  cyan: '66a4a5',
  blue: '497f95',
  navy: '3d687d',
  earth: '96795d',
  wood: '8b694c',
  oak: '9d795d',
  dark: '60594b',
});
const {
  axis: [U, V],
  nativePlan: ring,
  base,
  bottom,
  entrance: [X, Z],
  wallGrade,
  frontGrades,
} = JSON.parse(readFileSync(new URL('../bashoro-plan.json', import.meta.url), 'utf8'));
const UP = [0, 1, 0],
  FRONT = [0, 0, 1];
const tint = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
const random = (a, b) => ((a * 629 + b * 173 + a * b * 37 + 197) % 1153) / 1153;
const world = ([x, y, z]) => [x * U[0] + z * V[0], y, x * U[1] + z * V[1]];
function rotated(out) {
  const add = (k) => (s, r, p, n, uv, c) => out[k](s, r, p.map(world), world(n), uv, c);
  return {
    addTriangle: add('addTriangle'),
    addQuad: add('addQuad'),
    addConvexPolygon: add('addConvexPolygon'),
  };
}
const plane = (z) => ({ normal: FRONT, p: (x, y, d = 0) => [x, y, z + d] });
function quad(out, w, s, ps, n, c) {
  face(
    out,
    s,
    ps.map(([x, y, d]) => w.p(x, y, d)),
    n,
    c,
  );
}
const frontH = base + 4.83;
const rearH = Math.max(base + 5.9, wallGrade.max + 0.24);
const roofH = (z) => mix(rearH, frontH, (z + Z) / (Z * 2));
const half = 2.145,
  depth = 2.16,
  width = 3.64;
function shownRoof(out) {
  const far = Z - depth - 0.21;
  const p = [
    ring[0],
    [X - half - 0.1, Z],
    [X - half - 0.1, far],
    [X + half + 0.1, far],
    [X + half + 0.1, Z],
    ring[3],
    ring[2],
    ring[1],
  ];
  const ts = earcut(p.flat());
  for (let i = 0; i < ts.length; i += 3) {
    const ps = ts.slice(i, i + 3).map((k) => [p[k][0], roofH(p[k][1]), p[k][1]]);
    face(out, 'roof', ps, UP, C.roof);
  }
}
function wings(out, lod) {
  shownRoof(out);
  for (let i = 0; i < 3; i++) {
    const a = ring[i],
      b = ring[i + 1],
      w = edge(a, b, areaSign(ring));
    panel(out, 'stone', w, 0, w.length, bottom, base + 0.065, 0, C.footing);
    const A = roofH(a[1]),
      B = roofH(b[1]);
    quad(
      out,
      w,
      'brick',
      [
        [0, base, 0],
        [w.length, base, 0],
        [w.length, B, 0],
        [0, A, 0],
      ],
      w.normal,
      i === 1 ? C.deep : C.buff,
    );
    if (lod === 0) continue;
    for (const h of [0.07, 0.2, 0.31]) {
      quad(
        out,
        w,
        'terra',
        [
          [0, A - h - 0.046, 0.014],
          [w.length, B - h - 0.046, 0.014],
          [w.length, B - h, 0.014],
          [0, A - h, 0.014],
        ],
        w.normal,
        tint(C.deep, C.rim, h),
      );
    }
  }
  const w = plane(Z);
  for (const [l, r] of [
    [ring[0][0], X - width],
    [X + width, ring[3][0]],
  ]) {
    panel(out, 'brick', w, l, r, base, frontH, 0, C.brick);
    panel(out, 'stone', w, l, r, bottom, base + 0.06, 0, C.step);
    panel(out, 'terra', w, l, r, frontH - 0.255, frontH - 0.103, 0.018, C.terracotta);
    panel(out, 'terra', w, l, r, frontH - 0.12, frontH - 0.055, 0.038, C.rim);
    if (lod === 0) continue;
    const n = Math.floor((r - l) / (lod === 1 ? 0.42 : 0.22));
    for (let j = 0; j < n; j++) {
      const x = mix(l, r, (j + 0.02) / n);
      panel(
        out,
        'terra',
        w,
        x,
        x + 0.089,
        frontH - 0.246,
        frontH - 0.153,
        0.034,
        tint(C.deep, C.terracotta, random(j, 11) * 0.8),
      );
    }
    if (lod === 3)
      for (let j = 0; j < 19; j++) {
        const x = mix(l + 0.21, r - 0.21, random(j, 37)),
          y = base + 0.35 + random(j, 24) * (frontH - base - 0.83);
        panel(
          out,
          'brick',
          w,
          x - 0.08,
          x + 0.11,
          y,
          y + 0.034,
          0.005,
          tint(C.buff, random(j, 44) > 0.6 ? C.terracotta : C.mortar, 0.24 + random(j, 21) * 0.48),
        );
      }
  }
  for (const [x, y, h, hw, mat] of [
    [X - 7.04, base + 0.054, 1.81, 0.368, 'timber'],
    [X + 7.62, base + 2.78, 0.652, 0.308, 'lime'],
  ]) {
    panel(
      out,
      'lime',
      w,
      x - hw - 0.115,
      x + hw + 0.115,
      y - 0.13,
      y + h + 0.112,
      0.023,
      C.plaster,
    );
    panel(out, mat, w, x - hw, x + hw, y, y + h, 0.029, mat === 'timber' ? C.wood : C.dark);
    if (mat !== 'lime' || lod < 2) continue;
    for (let row = 1; row < 6; row++)
      for (let col = 1; col < 6; col++) {
        const u = x - hw + col * (hw / 3),
          v = y + (row * h) / 6;
        quad(
          out,
          w,
          'lime',
          [
            [u - 0.026, v, 0.033],
            [u, v - 0.022, 0.033],
            [u + 0.025, v, 0.033],
            [u, v + 0.023, 0.033],
          ],
          FRONT,
          C.pale,
        );
      }
  }
}
function opening(lod) {
  const p =
    lod < 2
      ? [
          [0, 1],
          [0.6, 0.72],
          [1, 0.002],
        ]
      : [
          [0, 1],
          [0.22, 0.983],
          [0.44, 0.861],
          [0.6, 0.739],
          [0.78, 0.488],
          [0.9, 0.27],
          [1, 0.002],
        ];
  return [[base + 0.14, half], ...p.map(([u, r]) => [mix(base + 3.86, base + 5.97, u), r * half])];
}
function ornateBorder(out, w, center, thickness, g, rise, col, lod) {
  const lo = center - thickness * 0.5,
    hi = center + thickness * 0.5;
  panel(out, 'terra', w, lo, hi, g, rise, 0.039, C.terracotta);
  panel(out, 'glaze', w, lo - 0.105, lo - 0.03, g - 0.014, rise + 0.014, 0.049, col);
  panel(out, 'glaze', w, hi + 0.03, hi + 0.103, g - 0.014, rise + 0.014, 0.049, col);
  if (lod < 2) return;
  for (let j = 0; j < Math.floor((rise - g) / 0.19); j++) {
    const y = g + (j + 0.55) * 0.19,
      d = thickness * 0.36;
    quad(
      out,
      w,
      'terra',
      [
        [center - d, y, 0.041],
        [center, y - 0.066, 0.041],
        [center + d, y, 0.041],
        [center, y + 0.068, 0.041],
      ],
      FRONT,
      tint(C.warm, C.rim, random(j, 23) * 0.81),
    );
    if (lod === 3 && thickness > 0.4)
      panel(out, 'terra', w, center - 0.115, center + 0.12, y - 0.012, y + 0.012, 0.045, C.earth);
  }
}
function tympanum(out, w, rows, lod) {
  if (lod === 0) return;
  const low = base + 3.93,
    high = base + 6.45,
    n = lod === 1 ? 6 : 12;
  for (let j = 0; j < n; j++) {
    const y = mix(low, high, (j + 0.5) / n),
      hy = ((high - low) / n) * 0.432;
    const at = y - hy;
    const k = rows.findIndex(([z]) => z > at);
    const r =
      k > 0
        ? mix(rows[k - 1][1], rows[k][1], (at - rows[k - 1][0]) / (rows[k][0] - rows[k - 1][0]))
        : 0;
    for (let i = -8; i <= 8; i++) {
      const x = i * 0.262;
      if (Math.abs(x) - 0.127 <= r && k > 0) continue;
      const c = tint(
        random(i + 11, j) > 0.3 ? C.turquoise : C.blue,
        C.cyan,
        random(i + 11, j + 18) * 0.66,
      );
      panel(out, 'glaze', w, X + x - 0.108, X + x + 0.108, y - hy, y + hy, 0.012, c);
    }
  }
  for (const y of [base + 6.47, base + 6.55])
    panel(out, 'terra', w, X - 2.44, X + 2.44, y, y + 0.04, 0.023, C.rim);
}
function portal(out, lod) {
  const w = plane(Z + 0.223),
    rows = opening(lod);
  const crown = base + 7.66,
    g = base + 0.14,
    top = rows.at(-1)[0],
    l = X - width,
    r = X + width;
  for (let i = 1; i < rows.length; i++) {
    const [y, a] = rows[i - 1],
      [h, b] = rows[i];
    for (const s of [-1, 1]) {
      const x = X + s * a,
        v = X + s * b,
        u = s < 0 ? l : r;
      quad(
        out,
        w,
        'lime',
        [
          [u, y, 0],
          [x, y, 0],
          [v, h, 0],
          [u, h, 0],
        ],
        FRONT,
        C.plaster,
      );
      quad(
        out,
        w,
        'lime',
        [
          [x, y, 0],
          [x, y, -depth],
          [v, h, -depth],
          [v, h, 0],
        ],
        [-s, 0.19, 0],
        i % 3 ? C.pale : C.light,
      );
      for (const d of [-0.27, -0.99, -1.69]) {
        quad(
          out,
          w,
          'terra',
          [
            [x, y, d],
            [x, y, d - 0.129],
            [v, h, d - 0.129],
            [v, h, d],
          ],
          [-s, 0.21, 0],
          tint(C.terracotta, C.deep, -d * 0.17),
        );
      }
      const adj = s * 0.119;
      quad(
        out,
        w,
        'terra',
        [
          [x, y, 0.019],
          [x + adj, y, 0.019],
          [v + adj, h, 0.019],
          [v, h, 0.019],
        ],
        FRONT,
        C.rim,
      );
    }
  }
  panel(out, 'lime', w, l, r, top, crown, 0, C.light);
  panel(out, 'stone', w, l, r, bottom, g, 0, C.footing);
  quad(
    out,
    w,
    'stone',
    [
      [X - half, g + 0.003, 0],
      [X + half, g + 0.003, 0],
      [X + half, g + 0.003, -depth],
      [X - half, g + 0.003, -depth],
    ],
    UP,
    C.step,
  );
  panel(out, 'brick', w, X - half, X + half, g, top, -depth, C.deep);
  panel(out, 'glaze', w, X - 0.895, X + 0.9, g, g + 2.81, -depth + 0.025, C.blue);
  panel(out, 'timber', w, X - 0.747, X + 0.747, g + 0.043, g + 2.66, -depth + 0.05, C.wood);
  if (lod > 0)
    for (let j = 0; j < 12; j++) {
      const u = X - 0.724 + j * 0.119;
      panel(
        out,
        'timber',
        w,
        u,
        u + 0.027,
        g + 0.078,
        g + 2.632,
        -depth + 0.06,
        tint(C.oak, C.earth, random(j, 8) * 0.71),
      );
    }
  for (const [u, s] of [
    [l, -1],
    [r, 1],
  ]) {
    quad(
      out,
      w,
      'lime',
      [
        [u, base, 0],
        [u, base, -0.217],
        [u, crown, -0.217],
        [u, crown, 0],
      ],
      [s, 0, 0],
      C.pale,
    );
    quad(
      out,
      w,
      'lime',
      [
        [u, frontH, -0.217],
        [u, frontH, -depth - 0.17],
        [u, crown, -depth - 0.17],
        [u, crown, -0.217],
      ],
      [s, 0, 0],
      C.pale,
    );
  }
  quad(
    out,
    w,
    'lime',
    [
      [l, frontH, -depth - 0.17],
      [r, frontH, -depth - 0.17],
      [r, crown, -depth - 0.17],
      [l, crown, -depth - 0.17],
    ],
    [0, 0, -1],
    C.plaster,
  );
  quad(
    out,
    w,
    'roof',
    [
      [l, crown, 0],
      [r, crown, 0],
      [r, crown, -depth - 0.17],
      [l, crown, -depth - 0.17],
    ],
    UP,
    C.roof,
  );
  panel(out, 'roof', w, l, r, crown - 0.102, crown, 0.055, C.dark);
  for (const s of [-1, 1]) {
    ornateBorder(
      out,
      w,
      X + s * 2.795,
      0.54,
      g + 0.13,
      crown - 0.69,
      s < 0 ? C.blue : C.turquoise,
      lod,
    );
    ornateBorder(out, w, X + s * 2.375, 0.15, g + 0.22, crown - 1.16, C.turquoise, lod);
    const x = X + s * 2.205,
      n = [4, 8, 12, 18][lod];
    for (let j = 0; j < n; j++) {
      const a = (j * Math.PI * 2) / n,
        b = ((j + 1) * Math.PI * 2) / n;
      const at = (t, y) => [x + Math.sin(t) * 0.111, y, Z + 0.233 + Math.cos(t) * 0.111];
      face(
        out,
        'terra',
        [at(a, g), at(b, g), at(b, base + 3.85), at(a, base + 3.85)],
        [Math.sin((a + b) * 0.5), 0, Math.cos((a + b) * 0.5)],
        C.terracotta,
      );
    }
  }
  tympanum(out, w, rows, lod);
  for (let j = 0; j < 4; j++) {
    const y = base + 0.16 - 0.19 * j,
      z = Z + 0.205 + j * 0.306;
    const soil = Math.min(bottom, frontGrades.min - 0.18);
    block(
      out,
      'stone',
      X - 1.49,
      soil,
      z,
      2.98,
      y - soil,
      0.348,
      tint(C.step, C.footing, 0.18 * j),
    );
  }
}
function dome(out, lod) {
  const x = X - 0.05,
    z = -0.28,
    y = roofH(z) - 0.04;
  const profile = [
    [0, 4.21],
    [0.44, 4.15],
    [1.33, 4.15],
    [1.51, 4.11],
    [1.79, 3.967],
    [2.31, 3.82],
    [2.91, 3.49],
    [3.37, 3.15],
    [3.79, 2.72],
    [4.15, 2.21],
    [4.43, 1.63],
    [4.62, 1.1],
    [4.77, 0.57],
    [4.84, 0],
  ];
  const levels =
    lod === 0
      ? profile.filter((_, i) => [0, 2, 4, 7, 10, 13].includes(i))
      : lod === 1
        ? profile.filter((_, i) => i % 2 === 0 || i === 13)
        : profile;
  const n = [13, 22, 32, 48][lod];
  const p = (a, h, r) => [x + Math.sin(a) * r, y + h, z + Math.cos(a) * r];
  for (let j = 1; j < levels.length; j++) {
    const [a, b] = levels[j - 1],
      [c, d] = levels[j];
    for (let k = 0; k < n; k++) {
      const u = ((k + 0.055) * Math.PI * 2) / n,
        v = u + (Math.PI * 2) / n,
        m = (u + v) / 2;
      const q = [p(u, a, b), p(v, a, b), p(v, c, d)];
      if (d > 0) q.push(p(u, c, d));
      face(
        out,
        c < 1.5 ? 'lime' : 'roof',
        q,
        [Math.sin(m), 0.38, Math.cos(m)],
        tint(c < 1.5 ? C.pale : C.dome, C.mortar, random(k, j) * 0.23),
      );
    }
  }
  block(out, 'roof', x - 0.085, y + 4.811, z - 0.082, 0.17, 0.29, 0.164, C.rim);
}
function build(out, lod) {
  const o = rotated(out);
  wings(o, lod);
  portal(o, lod);
  dome(o, lod);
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
