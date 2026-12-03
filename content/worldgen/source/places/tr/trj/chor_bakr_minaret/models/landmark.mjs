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
  glaze: surface('trim', 'brick_glazed', 0.86, 0.018),
  platform: surface('foundation', 'stone_limestone_weathered', 0.96),
  timber: surface('door', 'wood_vertical', 0.94),
  plaster: surface('wall', 'plaster_lime', 0.98),
};
const c = palette({
  brick: 'bca990',
  warm: 'bea68a',
  old: 'ae9a80',
  ink: '998976',
  pale: 'd1c0a5',
  terrace: 'b5ac9e',
  ochre: 'cbba9e',
  chalk: 'd0c4ad',
  blue: '6e989b',
  teal: '5d858b',
  wood: '8f755e',
  frame: '7e6a56',
});
const {
  axis: [U, V],
  nativePlan,
  lowerStep: base,
  bottom,
} = JSON.parse(readFileSync(new URL('../chor-plan.json', import.meta.url), 'utf8'));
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
  for (let j = 0; j < 13; j++) {
    const a = ((j + 0.27) * angle2) / 13;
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
    [0, 1.515],
    [0.11, 1.48],
    [0.38, 1.465],
    [0.41, 1.444],
    [1.84, 1.368],
    [1.96, 1.358],
    [2.72, 1.316],
    [3.85, 1.271],
    [4.89, 1.211],
    [5.61, 1.179],
    [5.71, 1.181],
    [5.79, 1.2],
    [6.02, 1.212],
    [6.11, 1.195],
  ];
  const profile = (
    lod === 0 ? baseProfile.filter((_, i) => [0, 2, 5, 8, 10, 13].includes(i)) : baseProfile
  ).map(([h, r]) => radialProfile(h, r));
  const lo = 0.39 + base,
    hi = 1.91 + base;
  for (let i = 0; i < profile.length - 1; i++) {
    const [y, r] = profile[i],
      [h, s] = profile[i + 1],
      mid = (y + h) * 0.5;
    const a = Math.asin(0.451 / ((r + s) * 0.5));
    const mat = mid > base + 5.68 && mid < base + 6.01 ? 'trim' : 'body';
    const col = mat === 'trim' ? c.ochre : c.brick;
    if (mid > lo && mid < hi) {
      shellBand(o, mat, a, angle2 - a, n, y, h, r, s, col);
      for (const sign of [-1, 1]) {
        const angle = sign * a;
        const A = point(angle, y, r),
          B = point(angle, h, s);
        face(o, 'trim', [A, B, [B[0], h, 1.055], [A[0], y, 1.055]], [-sign, 0, 0], c.ochre);
      }
    } else shellBand(o, mat, 0, angle2, n, y, h, r, s, col);
  }
  const z = 1.064;
  block(o, 'timber', -0.418, base + 0.33, z - 0.031, 0.836, 1.62, 0.076, c.wood);
  for (const [j, x] of [-0.454, 0.404].entries()) {
    block(o, 'trim', x, base + 0.32, 1.073, 0.067, 1.636, 0.227, j === 0 ? c.ochre : c.warm);
  }
  block(o, 'trim', -0.463, base + 1.941, 1.056, 0.927, 0.108, 0.22, c.ochre);
  block(o, 'platform', -0.451, base - 0.035, 1.071, 0.902, 0.265, 0.953, c.ochre);
  block(o, 'platform', -0.476, base - 0.035, 1.99, 0.952, 0.17, 0.265, c.terrace);
  if (lod < 1) return;
  for (let i = 0; i < (lod === 1 ? 8 : 15); i++) {
    const x = -0.391 + i * (lod === 1 ? 0.1 : 0.054);
    const y = base + 0.38;
    const w = 0.008 + rnd(i, 3) * 0.007;
    face(
      o,
      'timber',
      [
        [x - w, y, z + 0.047],
        [x + w, y, z + 0.047],
        [x + w, y + 1.48, z + 0.047],
        [x - w, y + 1.48, z + 0.047],
      ],
      F,
      tint(c.wood, c.frame, rnd(i, 19) * 0.72),
    );
  }
}
function lantern(o, lod) {
  const n = [16, 28, 42, 52][lod];
  const dimensions = [
    [5.97, 1.201],
    [6.13, 1.3],
    [6.25, 1.361],
    [6.41, 1.414],
    [6.55, 1.42],
    [6.64, 1.349],
    [6.73, 1.279],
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
          [6.71, 0.181],
          [7.63, 0.171],
          [8.09, 0],
        ]
      : [
          [6.71, 0.183],
          [7.54, 0.183],
          [7.67, 0.169],
          [7.81, 0.139],
          [7.93, 0.102],
          [8.025, 0.061],
          [8.1, 0],
        ];
  const R = 1.272,
    I = 0.982;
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
    [8.1, 1.266],
    [8.16, 1.376],
    [8.25, 1.419],
    [8.31, 1.44],
    [8.45, 1.421],
    [8.61, 1.508],
    [8.72, 1.564],
    [8.76, 1.625],
    [8.885, 1.638],
    [8.914, 1.638],
    [8.927, 1.29],
    [8.996, 0.72],
    [9.025, 0],
  ];
  lathe(
    o,
    'trim',
    (lod === 0 ? crown.filter((_, i) => [0, 2, 5, 8, 12].includes(i)) : crown).map(([y, r]) =>
      radialProfile(y, r),
    ),
    n,
    c.ochre,
  );
  const ringN = lod === 0 ? 12 : 24;
  const at = (a) => point(a, base + 6.716, 1.295);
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
    const c1 = base + 8.777,
      w = 0.03 + rnd(i, 13) * 0.025;
    const p = [
      point(a, c1, 1.639),
      point(B, c1, 1.639),
      point(B, c1 + 0.071 + w, 1.639),
      point(a, c1 + 0.071 + w, 1.639),
    ];
    face(o, 'body', p, normal((a + B) * 0.5), tint(c.ochre, c.old, rnd(i, 18) * 0.51));
  }
}
function glazedRibbon(o, lod) {
  const n = [13, 27, 37, 55][lod];
  const radius = 1.219;
  for (let i = 0; i < n; i++) {
    if (i % 5 === 3 || i % 7 === 5) continue;
    const a = (i * angle2) / n,
      j = a + (lod === 0 ? 0.096 : 0.057);
    const y = base + 4.93 + (rnd(i, 81) - 0.5) * 0.06;
    face(
      o,
      'glaze',
      [
        point(a, y, radius),
        point(j, y, radius),
        point(j, y + 0.087, radius),
        point(a, y + 0.083, radius),
      ],
      normal((a + j) * 0.5),
      tint(c.blue, c.teal, rnd(i, 6) * 0.64),
    );
  }
  if (lod < 2) return;
  for (let i = 0; i < 62; i++) {
    const a = (i * angle2) / 62,
      k = (rnd(i, 74) - 0.5) * 0.042;
    const y = base + 5.798,
      r = 1.214;
    face(
      o,
      'trim',
      [
        point(a - 0.019, y, r),
        point(a, y + 0.046 + k, r),
        point(a + 0.02, y, r),
        point(a, y - 0.044 + k, r),
      ],
      normal(a),
      tint(c.warm, c.pale, rnd(i, 47) * 0.62),
    );
  }
}
function agedBrick(o, lod) {
  if (lod < 1) return;
  const n = lod === 1 ? 44 : lod === 2 ? 78 : 161;
  for (let i = 0; i < n; i++) {
    const a = rnd(i, 42) * angle2,
      y = base + 0.57 + rnd(i, 43) * 4.91;
    if ((a < 0.34 || a > angle2 - 0.34) && y < base + 2.1) continue;
    const r = mix(1.47, 1.181, (y - base) / 5.69) + 0.013;
    const w = 0.028 + rnd(i, 67) * 0.051,
      h = 0.027 + rnd(i, 94) * 0.036;
    face(
      o,
      'body',
      [point(a - w, y, r), point(a + w, y, r), point(a + w, y + h, r), point(a - w, y + h, r)],
      normal(a),
      tint(c.brick, c.old, 0.35 + rnd(i, 41) * 0.52),
    );
  }
}
function build(out, lod) {
  out = rotated(out);
  pad(out, lod);
  shaft(out, lod);
  lantern(out, lod);
  glazedRibbon(out, lod);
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
