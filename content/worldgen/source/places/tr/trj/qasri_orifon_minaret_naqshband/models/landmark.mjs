import { readFileSync } from 'node:fs';
import {
  block,
  face,
  mix,
  palette,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';

export const surfaces = {
  body: surface('wall', 'brick_longformat', 0.96),
  trim: surface('trim', 'brick_stack', 0.95),
  patina: surface('trim', 'metal_bronze_cast', 0.9),
  platform: surface('foundation', 'stone_limestone_weathered', 0.96),
  timber: surface('door', 'wood_vertical', 0.94),
  plaster: surface('wall', 'plaster_lime', 0.98),
};
const c = palette({
  brick: 'c8bba4',
  warm: 'c9ad8f',
  old: 'b0a08a',
  ink: '8a7d6c',
  pale: 'd8cdb7',
  terrace: 'ada69b',
  ochre: 'cfbc9e',
  chalk: 'd6cab1',
  oxide: 'aa836a',
  joint: '685e53',
  wood: '827b70',
  frame: '746956',
});
const {
  axis: [U, V],
  nativePlan,
  lowerStep: base,
  bottom,
} = JSON.parse(readFileSync(new URL('../qasri-plan.json', import.meta.url), 'utf8'));
const UP = [0, 1, 0],
  F = [0, 0, 1];
const angle2 = Math.PI * 2;
const tint = (a, b, k) => a.map((v, i) => mix(v, b[i], k));
const rnd = (i, j) => ((((401 * i + 719 * j + 67 * i * j + 737) % 1481) + 1481) % 1481) / 1481;
const world = ([x, y, z]) => [x * U[0] + z * V[0], y, x * U[1] + z * V[1]];
function rotated(o) {
  const wrap = (k) => (s, r, p, n, u, c) => o[k](s, r, p.map(world), world(n), u, c);
  return {
    addTriangle: wrap('addTriangle'),
    addQuad: wrap('addQuad'),
    addConvexPolygon: wrap('addConvexPolygon'),
  };
}
const point = (a, y, r) => [r * Math.sin(a), y, r * Math.cos(a)];
const normal = (a) => [Math.sin(a), 0, Math.cos(a)];
const layer = (r, y) => nativePlan.map(([x, z]) => [x * r, y, z * r]);
function pad(o, lod) {
  const ring = layer(1, base - 0.09),
    floor = layer(1, bottom),
    edge = layer(0.977, base);
  face(o, 'platform', edge, UP, c.terrace);
  for (let i = 0; i < floor.length; i++) {
    const j = (i + 1) % floor.length;
    const n = [floor[i][0] + floor[j][0], 0.06, floor[i][2] + floor[j][2]];
    face(
      o,
      'platform',
      [floor[i], floor[j], ring[j], ring[i]],
      n,
      tint(c.terrace, c.ink, rnd(i, 71) * 0.19),
    );
    face(o, 'trim', [ring[i], ring[j], edge[j], edge[i]], n, c.pale);
  }
  if (lod < 2) return;
  for (let j = 0; j < nativePlan.length; j++) {
    const a = ((j + 0.27) * angle2) / nativePlan.length;
    const p = [
      point(a - 0.019, base + 0.001, 2.41),
      point(a + 0.014, base + 0.001, 2.42),
      point(a + 0.012, base + 0.001, 1.89),
      point(a - 0.008, base + 0.001, 1.87),
    ];
    face(o, 'platform', p, UP, tint(c.terrace, c.ink, rnd(j, 29) * 0.32));
  }
}
const radialProfile = (h, r) => [base + h, r];
function shellBand(o, slot, start, end, n, y, h, r, s, mat, reverse = false) {
  for (let i = 0; i < n; i++) {
    const a = mix(start, end, i / n),
      b = mix(start, end, (i + 1) / n);
    const nrm = normal((a + b) * 0.5).map((v) => (reverse ? -v : v));
    nrm[1] = reverse ? -0.28 : 0.28;
    const p = point(a, y, r),
      q = point(b, y, r),
      z = point(b, h, s);
    const points = s <= 0.0001 ? [p, q, z] : [p, q, z, point(a, h, s)];
    face(o, slot, points, nrm, tint(mat, c.old, rnd(i, Math.round(y * 150)) * 0.16));
  }
}
function lathe(o, slot, profile, n, mat) {
  for (let i = 0; i < profile.length - 1; i++) {
    const [y, r] = profile[i],
      [h, s] = profile[i + 1];
    shellBand(o, slot, 0, angle2, n, y, h, r, s, mat);
  }
}
function shaft(o, lod) {
  const n = [22, 30, 48, 60][lod];
  const baseProfile = [
    [0, 2.11],
    [0.12, 2.115],
    [0.26, 2.09],
    [0.46, 2.07],
    [1.12, 2.033],
    [1.9, 1.973],
    [2.18, 1.95],
    [2.28, 1.945],
    [4.84, 1.83],
    [6.86, 1.729],
    [9.06, 1.599],
    [9.44, 1.587],
    [10.4, 1.539],
    [10.86, 1.523],
    [11.21, 1.516],
    [11.38, 1.556],
    [11.52, 1.56],
    [11.66, 1.553],
  ];
  const profile = (
    lod === 0 ? baseProfile.filter((_, i) => [0, 3, 6, 10, 13, 15, 17].includes(i)) : baseProfile
  ).map(([h, r]) => radialProfile(h, r));
  const lo = 0.22 + base;
  const hi = 2.21 + base;
  for (let i = 0; i < profile.length - 1; i++) {
    const [y, r] = profile[i],
      [h, s] = profile[i + 1],
      mid = (y + h) * 0.5;
    const a = Math.asin(0.49 / ((r + s) * 0.5));
    const mat = mid < base + 0.48 || mid > base + 11.24 ? 'trim' : 'body';
    const col = mat === 'trim' ? c.ochre : c.brick;
    if (mid > lo && mid < hi) {
      shellBand(o, mat, a, angle2 - a, n, y, h, r, s, col);
      for (const sign of [-1, 1]) {
        const angle = sign * a;
        const A = point(angle, y, r),
          B = point(angle, h, s);
        face(o, 'trim', [A, B, [B[0], h, 1.581], [A[0], y, 1.581]], [-sign, 0, 0], c.ochre);
      }
    } else shellBand(o, mat, 0, angle2, n, y, h, r, s, col);
  }
  const z = 1.596;
  block(o, 'timber', -0.445, base + 0.153, z - 0.04, 0.89, 2.156, 0.11, c.wood);
  for (const [i, x] of [-0.51, 0.442].entries()) {
    block(o, 'trim', x, base + 0.12, z - 0.021, 0.068, 2.205, 0.25, i === 0 ? c.ochre : c.warm);
  }
  block(o, 'trim', -0.518, base + 2.261, z - 0.024, 1.036, 0.12, 0.27, c.ochre);
  block(o, 'platform', -0.56, base - 0.02, z, 1.12, 0.177, 0.78, c.terrace);
  block(o, 'platform', -0.57, base - 0.025, z + 0.68, 1.14, 0.1, 0.25, c.terrace);
  if (lod < 1) return;
  for (let i = 0; i < (lod === 1 ? 8 : 15); i++) {
    const x = -0.391 + i * (lod === 1 ? 0.1 : 0.054);
    const y = base + 0.198;
    const w = 0.008 + rnd(i, 3) * 0.007;
    face(
      o,
      'timber',
      [
        [x - w, y, z + 0.073],
        [x + w, y, z + 0.073],
        [x + w, y + 2.04, z + 0.073],
        [x - w, y + 2.04, z + 0.073],
      ],
      F,
      tint(c.wood, c.frame, rnd(i, 19) * 0.72),
    );
  }
}
function lantern(o, lod) {
  const n = [16, 28, 42, 52][lod];
  const dimensions = [
    [11.35, 1.554],
    [11.43, 1.61],
    [11.56, 1.63],
    [11.68, 1.63],
    [11.81, 1.565],
    [11.92, 1.49],
    [12.04, 1.425],
  ];
  lathe(
    o,
    'trim',
    (lod === 0 ? dimensions.filter((_, i) => [0, 2, 4, 6].includes(i)) : dimensions).map(([y, r]) =>
      radialProfile(y, r),
    ),
    n,
    c.ochre,
  );
  const windows = 8;
  const rows =
    lod === 0
      ? [
          [12.01, 0.178],
          [13.02, 0.174],
          [13.42, 0],
        ]
      : [
          [12.01, 0.182],
          [12.95, 0.182],
          [13.08, 0.166],
          [13.21, 0.128],
          [13.31, 0.089],
          [13.38, 0.047],
          [13.44, 0],
        ];
  const R = 1.423;
  const I = 1.105;
  for (let i = 0; i < windows; i++) {
    const a = (i * angle2) / windows,
      next = a + angle2 / windows;
    for (let j = 0; j < rows.length - 1; j++) {
      const [Y, a0] = rows[j],
        [H, b0] = rows[j + 1],
        y = base + Y,
        h = base + H;
      const p = point(a + a0, y, R),
        q = point(next - a0, y, R),
        r = point(next - b0, h, R),
        s = point(a + b0, h, R);
      const pt = point(a + a0, y, I),
        qt = point(next - a0, y, I),
        rt = point(next - b0, h, I),
        st = point(a + b0, h, I);
      face(o, 'body', [p, q, r, s], normal((a + next) * 0.5), c.pale);
      face(
        o,
        'plaster',
        [pt, qt, rt, st],
        normal((a + next) * 0.5).map((v) => -v),
        c.chalk,
      );
      const tangent = [Math.cos(a), 0, -Math.sin(a)];
      const tangent2 = [-Math.cos(next), 0, Math.sin(next)];
      face(
        o,
        'trim',
        [p, pt, st, s],
        tangent.map((v) => -v),
        c.chalk,
      );
      face(
        o,
        'trim',
        [q, qt, rt, r],
        tangent2.map((v) => -v),
        c.chalk,
      );
    }
  }
  const crown = [
    [13.43, 1.423],
    [13.56, 1.452],
    [13.63, 1.511],
    [13.69, 1.52],
    [13.79, 1.559],
    [13.94, 1.547],
    [14.04, 1.56],
    [14.15, 1.612],
    [14.21, 1.664],
    [14.34, 1.713],
    [14.48, 1.746],
    [14.6, 1.784],
    [14.68, 1.805],
    [14.763, 1.812],
    [14.811, 1.61],
    [14.895, 1.22],
    [14.94, 0],
  ];
  lathe(
    o,
    'trim',
    (lod === 0 ? crown.filter((_, i) => [0, 2, 6, 9, 13, 16].includes(i)) : crown).map(([y, r]) =>
      radialProfile(y, r),
    ),
    n,
    c.ochre,
  );
  const ringN = lod === 0 ? 12 : 24;
  const at = (a) => point(a, base + 12.025, 1.455);
  face(
    o,
    'plaster',
    Array.from({ length: ringN }, (_, i) => at((i * angle2) / ringN)),
    UP,
    c.brick,
  );
  if (lod < 1) return;
  for (let i = 0; i < (lod === 1 ? 29 : 57); i++) {
    const a = ((i + 0.12) * angle2) / (lod === 1 ? 29 : 57),
      B = a + 0.044;
    const c1 = base + 14.366,
      w = 0.03 + rnd(i, 13) * 0.025;
    const p = [
      point(a, c1, 1.738),
      point(B, c1, 1.738),
      point(B, c1 + 0.071 + w, 1.738),
      point(a, c1 + 0.071 + w, 1.738),
    ];
    face(o, 'body', p, normal((a + B) * 0.5), tint(c.ochre, c.old, rnd(i, 18) * 0.51));
  }
}
function bands(o, lod) {
  const bands = [
    [0.49, 2.075, 0.095],
    [9.49, 1.59, 0.215],
    [10.52, 1.553, 0.244],
    [11.34, 1.565, 0.172],
    [13.78, 1.561, 0.114],
  ];
  for (const [index, [rel, r, h]] of bands.entries()) {
    const y = base + rel;
    const n = [13, 30, 48, 67][lod];
    if (lod < 2 || index === 0) {
      const opening = index === 0 ? 0.252 : 0;
      shellBand(
        o,
        'trim',
        opening,
        angle2 - opening,
        n,
        y,
        y + h * 0.42,
        r,
        r - 0.006,
        index === 0 ? c.oxide : c.ochre,
      );
      continue;
    }
    const d = angle2 / n;
    for (let i = 0; i < n; i++) {
      const a = i * d;
      const left = a - d * 0.34,
        right = a + d * 0.34;
      face(
        o,
        'trim',
        [
          point(left, y + h * 0.5, r),
          point(a, y, r + 0.009),
          point(right, y + h * 0.5, r),
          point(a, y + h, r + 0.011),
        ],
        normal(a),
        tint(c.pale, c.old, rnd(i, index) * 0.48),
      );
      if (lod !== 3 || i % 3 === 2) continue;
      const extra = base + rel + h + 0.063;
      face(
        o,
        'trim',
        [
          point(a - d * 0.2, extra, r - 0.001),
          point(a, extra + 0.067, r - 0.001),
          point(a + d * 0.318, extra + 0.043, r - 0.002),
          point(a, extra + 0.129, r - 0.003),
        ],
        normal(a),
        tint(c.warm, c.ink, rnd(i, index + 11) * 0.27),
      );
    }
  }
  const y = base + 14.939;
  block(o, 'patina', -0.042, y - 0.029, -0.042, 0.084, 0.143, 0.084, c.joint);
}
function agedBrick(o, lod) {
  if (lod < 1) return;
  const n = [0, 48, 92, 198][lod];
  for (let i = 0; i < n; i++) {
    const a = rnd(i, 42) * angle2;
    const sample = rnd(i, 43);
    const y = base + 0.47 + sample * sample * 3.58;
    if ((a < 0.297 || a > angle2 - 0.297) && y < base + 2.4) continue;
    const t = y - base;
    const r = t < 2.18 ? mix(2.073, 1.95, (t - 0.46) / 1.72) : mix(1.95, 1.83, (t - 2.18) / 2.66);
    const w = 0.018 + rnd(i, 67) * 0.064,
      h = 0.023 + rnd(i, 94) * 0.051;
    face(
      o,
      'body',
      [
        point(a - w, y, r + 0.032),
        point(a + w, y, r + 0.032),
        point(a + w, y + h, r + 0.03),
        point(a - w, y + h, r + 0.03),
      ],
      normal(a),
      tint(c.brick, rnd(i, 54) < 0.44 ? c.oxide : c.old, 0.2 + rnd(i, 41) * 0.51),
    );
  }
}
function build(out, lod) {
  out = rotated(out);
  pad(out, lod);
  shaft(out, lod);
  lantern(out, lod);
  bands(out, lod);
  agedBrick(out, lod);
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
