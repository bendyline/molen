import { readFileSync } from 'node:fs';
import {
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { tubePath } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

const site = JSON.parse(readFileSync(new URL('../site-controls.json', import.meta.url), 'utf8'));
const shared = (slot, graph, roughness, metallic = 0) => ({
  slot,
  graph,
  roughness,
  metallic,
  tint: 'multiply',
});
export const surfaces = {
  copper: shared('roof', 'metal_copper', 0.81, 0.26),
  timber: shared('wall', 'wood_vertical', 0.95),
  joinery: shared('trim', 'wood_plain', 0.83),
  metal: shared('trim', 'metal_bronze_cast', 0.72, 0.28),
  stone: shared('foundation', 'stone_limestone_weathered', 0.96),
};
const c = {
  roof: ['796d6d', '847577', '72666a', '817370', '746969', '887e7c'].map(rgb),
  roofEdge: rgb('82746f'),
  roofSeam: rgb('5c5552'),
  roofMold: rgb('aa9991'),
  wood: ['624034', '6f493b', '6a4436', '735040', '624138', '795141'].map(rgb),
  trim: rgb('4e342c'),
  shadow: rgb('30231f'),
  groom: rgb('3e302d'),
  relief: ['574038', '4e3933', '624942', '50413d', '68493f', '493733'].map(rgb),
  bronze: rgb('b09b75'),
  band: rgb('ac9c88'),
  cream: rgb('e8dec5'),
  ivory: rgb('c5b491'),
  stone: rgb('9c9282'),
  sill: rgb('b1a594'),
};
const { bay, gate } = site.axes;
const { roofWidth, roofDepth, referenceRoofRidge, plinthTop, plinthBottom, posts } = site.fit;
const p = ([u, y, v]) => [u * bay[0] + v * gate[0], y, u * bay[1] + v * gate[1]];
const minus = (a, b) => a.map((x, i) => x - b[i]);
const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0);
function face(out, slot, points, want, tone) {
  const n = cross(minus(points[1], points[0]), minus(points[2], points[0]));
  const a = (dot(n, want) < 0 ? points.toReversed() : points).map(p);
  if (a.length === 3) tri(out, slot, ...a, tone);
  else quad4(out, slot, ...a, tone);
}
function box(out, slot, u0, u1, y0, y1, v0, v1, tone) {
  const A = [u0, y0, v0],
    B = [u1, y0, v0],
    C = [u1, y0, v1],
    D = [u0, y0, v1];
  const E = [u0, y1, v0],
    F = [u1, y1, v0],
    G = [u1, y1, v1],
    H = [u0, y1, v1];
  face(out, slot, [E, F, G, H], [0, 1, 0], tone);
  face(out, slot, [A, B, F, E], [0, 0, -1], tone);
  face(out, slot, [B, C, G, F], [1, 0, 0], tone);
  face(out, slot, [C, D, H, G], [0, 0, 1], tone);
  face(out, slot, [D, A, E, H], [-1, 0, 0], tone);
}
function strip(out, slot, a, b, c0, d, tone, normal) {
  face(out, slot, [a, b, c0, d], normal, tone);
}
const hu = roofWidth * 0.497,
  hv = roofDepth * 0.497;
const steps = (span, n) => Array.from({ length: n + 1 }, (_, i) => span * ((2 * i) / n - 1));
const slopePower = (x, k) => Math.pow(x, k);
// Rounded karahafu profiles face the approach. Pointed roofs cover the side gables.
function roofHeight(u, v) {
  const a = Math.min(1, Math.abs(u / hu)),
    b = Math.min(1, Math.abs(v / hv));
  const round =
    1.49 * slopePower(0.5 + 0.5 * Math.cos(Math.PI * a), 1.28) + 0.145 * slopePower(a, 8);
  const point = 1.5 * slopePower(1 - b, 1.67) + 0.145 * slopePower(b, 8);
  return 4.49 + Math.max(round, point) + (referenceRoofRidge - 5.99) * (1 - a) * (1 - b);
}
function roof(out, tier) {
  const us = steps(hu, [6, 14, 26, 36][tier]),
    vs = steps(hv, [6, 12, 22, 30][tier]);
  for (let i = 1; i < us.length; i++) {
    for (let j = 1; j < vs.length; j++) {
      const x = us[i - 1],
        u = us[i],
        z = vs[j - 1],
        v = vs[j];
      const a = [x, roofHeight(x, z), z],
        b = [u, roofHeight(u, z), z],
        d = [x, roofHeight(x, v), v],
        e = [u, roofHeight(u, v), v];
      const tone = c.roof[(i * 7 + j * 3) % c.roof.length];
      face(out, 'copper', [a, b, e], [0, 1, 0], tone);
      face(out, 'copper', [a, e, d], [0, 1, 0], tone);
      if (tier >= 2) {
        const aa = [x, a[1] - 0.288, z],
          bb = [u, b[1] - 0.288, z],
          ee = [u, e[1] - 0.288, v],
          dd = [x, d[1] - 0.288, v];
        face(out, 'joinery', [aa, bb, ee], [0, -1, 0], c.shadow);
        face(out, 'joinery', [aa, ee, dd], [0, -1, 0], c.shadow);
      }
      if (tier >= 1 && j % [1, 2, 2, 2][tier] === 0) {
        const prism = [
          a,
          b,
          b.map((p, k) => p + (e[k] - p) * 0.075),
          a.map((p, k) => p + (d[k] - p) * 0.075),
        ].map(([x, y, z]) => [x, y + 0.015, z]);
        face(out, 'copper', prism, [0, 1, 0], c.roofSeam);
      }
    }
  }
  const edges = [
    [us.map((u) => [u, roofHeight(u, -hv), -hv]), [0, 0, -1]],
    [us.map((u) => [u, roofHeight(u, hv), hv]), [0, 0, 1]],
    [vs.map((v) => [-hu, roofHeight(-hu, v), v]), [-1, 0, 0]],
    [vs.map((v) => [hu, roofHeight(hu, v), v]), [1, 0, 0]],
  ];
  for (const [seq, normal] of edges) {
    if (tier < 2) {
      const center = [0, 4.56, 0];
      for (let i = 1; i < seq.length; i++) {
        const [a, b] = [seq[i - 1], seq[i]].map(([x, y, z]) => [x, y - 0.287, z]);
        face(out, 'joinery', [center, a, b], [0, -1, 0], c.shadow);
      }
    }
    const ledges =
      tier === 0
        ? [[0, 0.24, c.roofEdge]]
        : [
            [0, 0.073, c.roofMold],
            [0.073, 0.14, c.roofEdge],
            [0.14, 0.213, c.roofMold],
            [0.213, 0.287, c.shadow],
          ];
    for (const [low, high, tone] of ledges) {
      for (let i = 1; i < seq.length; i++) {
        const [a, b] = [seq[i - 1], seq[i]];
        const f = (p, h) => [p[0], p[1] - h, p[2]];
        strip(out, 'copper', f(a, low), f(b, low), f(b, high), f(a, high), tone, normal);
      }
    }
  }
  if (tier >= 1) {
    const ridge = steps(hv * 0.953, 16).map((v) => [0, roofHeight(0, v) + 0.063, v]);
    tubePath(out, 'copper', ridge.map(p), 0.096, c.roofEdge, 6);
    for (const sign of [-1, 1]) {
      const y = roofHeight(0, sign * hv) + 0.1;
      box(
        out,
        'copper',
        -0.2,
        0.2,
        y - 0.03,
        y + 0.12,
        sign * hv - 0.15,
        sign * hv + 0.04,
        c.roofSeam,
      );
      box(
        out,
        'metal',
        -0.15,
        0.15,
        y + 0.14,
        y + 0.23,
        sign * hv - 0.125,
        sign * hv + 0.005,
        c.band,
      );
    }
  }
}
function chamfer(out, slot, u, v, width, depth, y0, y1, tone, tier) {
  if (tier < 2) {
    box(out, slot, u - width / 2, u + width / 2, y0, y1, v - depth / 2, v + depth / 2, tone);
    return;
  }
  const a = width / 2,
    b = depth / 2,
    d = Math.min(a, b) * 0.18;
  const ring = [
    [-a + d, -b],
    [a - d, -b],
    [a, -b + d],
    [a, b - d],
    [a - d, b],
    [-a + d, b],
    [-a, b - d],
    [-a, -b + d],
  ];
  for (let i = 0; i < ring.length; i++) {
    const j = (i + 1) % ring.length,
      [x, z] = ring[i],
      [xx, zz] = ring[j];
    face(
      out,
      slot,
      [
        [x + u, y0, z + v],
        [xx + u, y0, zz + v],
        [xx + u, y1, zz + v],
        [x + u, y1, z + v],
      ],
      [zz - z, 0, x - xx],
      tone,
    );
    face(
      out,
      slot,
      [
        [u, y1, v],
        [u + x, y1, v + z],
        [u + xx, y1, v + zz],
      ],
      [0, 1, 0],
      tone,
    );
  }
}
function frame(out, tier) {
  for (const [i, { u, v }] of posts.entries()) {
    const middle = Math.abs(v) < 0.01,
      w = middle ? 0.61 : 0.45;
    chamfer(out, 'stone', u, v, w + 0.24, w + 0.23, plinthBottom, plinthTop + 0.12, c.stone, tier);
    chamfer(
      out,
      'stone',
      u,
      v,
      w + 0.32,
      w + 0.31,
      plinthTop + 0.095,
      plinthTop + 0.18,
      c.sill,
      tier,
    );
    chamfer(out, 'timber', u, v, w, w, plinthTop + 0.15, 4.035, c.wood[i], tier);
    for (const [y, h] of [
      [0.4, 0.15],
      [1.46, 0.17],
      [3.42, 0.22],
    ]) {
      if (tier === 0 && y < 1) continue;
      const expansion = y < 1 ? 0.02 : 0.05;
      chamfer(out, 'metal', u, v, w + expansion, w + expansion, y, y + h, c.band, tier);
    }
    if (tier >= 2) {
      for (const side of [-1, 1]) {
        const y = 3.685,
          length = 0.44;
        box(
          out,
          'joinery',
          u - length,
          u + length,
          y,
          y + 0.355,
          v + side * 0.25 - 0.19,
          v + side * 0.25 + 0.19,
          c.trim,
        );
        box(
          out,
          'metal',
          u - 0.14,
          u + 0.14,
          y + 0.28,
          y + 0.44,
          v + side * 0.36 - 0.07,
          v + side * 0.36 + 0.07,
          c.cream,
        );
        box(
          out,
          'joinery',
          u - length - 0.08,
          u + length + 0.08,
          y + 0.43,
          y + 0.56,
          v + side * 0.28 - 0.15,
          v + side * 0.28 + 0.15,
          c.groom,
        );
      }
    }
  }
  for (const z of [-1.89, 0, 1.89]) {
    box(out, 'joinery', -2.47, 2.47, 3.77, 4.12, z - 0.18, z + 0.19, c.trim);
    box(out, 'timber', -2.48, 2.48, 4.15, 4.41, z - 0.21, z + 0.21, c.shadow);
  }
  for (const side of [-1, 1]) {
    const u = side * 1.99;
    box(out, 'joinery', u - 0.24, u + 0.24, 3.64, 3.98, -2.38, 2.38, c.trim);
    box(out, 'joinery', u - 0.27, u + 0.27, 1.42, 1.6, -2.15, 2.15, c.wood[0]);
  }
  if (tier > 0) {
    const spacing = tier === 1 ? 0.91 : tier === 2 ? 0.4 : 0.23;
    for (const side of [-1, 1]) {
      for (const u of steps(hu * 0.937, Math.round((hu * 2) / spacing))) {
        const far = side * (hv - 0.065),
          near = side * (hv - 0.67);
        const y = roofHeight(u, far) - 0.272,
          inner = roofHeight(u, near) - 0.273;
        const w = tier === 1 ? 0.117 : 0.099;
        const quads = [
          [u - w, y - 0.092, far],
          [u + w, y - 0.092, far],
          [u + w, inner - 0.092, near],
          [u - w, inner - 0.092, near],
        ];
        face(out, 'joinery', quads, [0, -1, 0], c.trim);
        box(
          out,
          'joinery',
          u - w,
          u + w,
          y - 0.111,
          y + 0.014,
          far - 0.055,
          far + 0.055,
          c.wood[3],
        );
      }
      for (const v of steps(hv * 0.947, Math.round((hv * 2) / spacing))) {
        const far = side * (hu - 0.076),
          near = side * (hu - 0.62);
        const y = roofHeight(far, v) - 0.276,
          inner = roofHeight(near, v) - 0.278;
        face(
          out,
          'joinery',
          [
            [far, y - 0.081, v - 0.08],
            [near, inner - 0.081, v - 0.08],
            [near, inner - 0.081, v + 0.08],
            [far, y - 0.081, v + 0.08],
          ],
          [0, -1, 0],
          c.trim,
        );
        box(
          out,
          'joinery',
          far - 0.053,
          far + 0.053,
          y - 0.103,
          y + 0.016,
          v - 0.08,
          v + 0.08,
          c.wood[3],
        );
      }
    }
  }
}
const onPlane = (side, wall, u, y, d) => (side === 'front' ? [u, y, wall + d] : [wall + d, y, u]);
function panel(out, side, sign, wall, a, b, y0, y1, tier) {
  const A = (u, y, d) => onPlane(side, wall, u, y, sign * d);
  const N = side === 'front' ? [0, 0, sign] : [sign, 0, 0];
  const q = (u0, u1, v0, v1, d) => [A(u0, v0, d), A(u1, v0, d), A(u1, v1, d), A(u0, v1, d)];
  face(out, 'timber', q(a, b, y0, y1, 0), N, c.shadow);
  for (const u of [a, b - 0.073]) face(out, 'joinery', q(u, u + 0.073, y0, y1, 0.043), N, c.trim);
  for (const y of [y0, y1 - 0.09]) face(out, 'joinery', q(a, b, y, y + 0.09, 0.047), N, c.wood[2]);
  if (tier === 0) return;
  const n = tier === 1 ? 4 : tier === 2 ? 7 : 9;
  for (let i = 0; i < n; i++) {
    const x = a + 0.13 + ((b - a - 0.26) * (i + 0.5)) / n;
    const y = (y0 + y1) * 0.5 + (y1 - y0) * (0.24 * Math.sin(i * 2.4));
    const r = Math.min(0.158, (y1 - y0) * 0.28, (b - a) * 0.17),
      tone = c.relief[i % c.relief.length];
    const points = [
      [x - r, y - 0.28 * r, 0.018],
      [x, y - r, 0.035],
      [x + r, y - 0.32 * r, 0.052],
      [x + 0.6 * r, y + 0.9 * r, 0.041],
      [x - 0.4 * r, y + 0.9 * r, 0.025],
    ];
    for (let j = 1; j < points.length - 1; j++) {
      face(
        out,
        'joinery',
        [points[0], points[j], points[j + 1]].map(([u, y, d]) => A(u, y, d)),
        N,
        tone,
      );
    }
    if (tier >= 2) {
      const seq = Array.from({ length: tier === 2 ? 6 : 9 }, (_, j) => {
        const n = tier === 2 ? 5 : 8,
          phase = (((i % 2 ? 1 : -1) * j) / n) * 5.7;
        const q = r * (0.92 - (0.67 * j) / n);
        return A(x + q * Math.cos(phase), y + q * Math.sin(phase), 0.046 + 0.028 * (1 - j / n));
      });
      tubePath(out, 'joinery', seq.map(p), tier === 2 ? 0.017 : 0.023, tone, tier === 2 ? 4 : 5);
    }
  }
}
function gates(out, tier) {
  for (const side of [-1, 1]) {
    for (const [a, b] of [
      [-1.71, -0.026],
      [0.026, 1.71],
    ]) {
      box(
        out,
        'timber',
        a,
        b,
        plinthTop + 0.02,
        3.42,
        side * 0.088 - 0.004,
        side * 0.088 + 0.004,
        c.wood[0],
      );
      face(
        out,
        'timber',
        [
          [a, plinthTop + 0.02, side * 0.096],
          [b, plinthTop + 0.02, side * 0.096],
          [b, 3.42, side * 0.096],
          [a, 3.42, side * 0.096],
        ],
        [0, 0, side],
        c.wood[1],
      );
      for (const [bottom, top] of [
        [0.58, 1.41],
        [1.61, 2.33],
        [2.58, 3.32],
      ])
        panel(out, 'front', side, side * 0.112, a + 0.11, b - 0.11, bottom, top, tier);
      const centers = [a + 0.2, b - 0.2];
      for (const y of [0.46, 1.49, 2.44, 3.42]) {
        box(
          out,
          'metal',
          a + 0.055,
          b - 0.055,
          y - 0.035,
          y + 0.033,
          side * 0.132 - 0.015,
          side * 0.132 + 0.015,
          c.bronze,
        );
        if (tier >= 1) {
          for (const u of centers)
            box(
              out,
              'metal',
              u - 0.05,
              u + 0.05,
              y - 0.19,
              y + 0.18,
              side * 0.139 - 0.015,
              side * 0.139 + 0.015,
              c.bronze,
            );
        }
      }
    }
    for (const [a, b] of [
      [-1.68, -0.33],
      [0.33, 1.68],
    ])
      panel(out, 'side', side, side * 2.22, a, b, 1.6, 3.51, tier);
    panel(out, 'front', side, side * 1.98, -2.06, 2.06, 3.9, 4.41, tier);
  }
  if (tier >= 1) {
    for (const side of [-1, 1]) {
      const z = side * 2.48;
      for (const u of [-2.11, -1.32, 0, 1.32, 2.11]) {
        const x = Math.abs(u),
          y = 4.36 + (1 - x / 3.0) * 0.22;
        const shape = [
          [u - 0.19, y, z],
          [u - 0.209, y + 0.19, z],
          [u - 0.16, y + 0.23, z],
          [u - 0.068, y + 0.18, z],
          [u + 0.05, y + 0.112, z],
          [u + 0.166, y + 0.33, z],
        ];
        tubePath(out, 'metal', shape.map(p), 0.032, c.cream, tier === 1 ? 4 : 6);
        if (tier >= 2)
          box(out, 'metal', u - 0.09, u + 0.09, y - 0.085, y + 0.04, z - 0.05, z + 0.05, c.cream);
      }
      for (const sign of [-1, 1]) {
        const u = side * 2.33;
        const z = sign * 1.46,
          y = 4.14;
        const swirl = Array.from({ length: tier > 2 ? 16 : 9 }, (_, i) => {
          const f = i / (tier > 2 ? 15 : 8),
            a = side * sign * f * 6.1,
            rad = 0.26 * (1 - 0.8 * f);
          return [u, y + 0.19 + rad * Math.sin(a), z + rad * Math.cos(a)];
        });
        tubePath(out, 'metal', swirl.map(p), 0.045, c.cream, tier === 1 ? 4 : 6);
      }
    }
  }
}
function carvedGables(out, tier) {
  for (const side of ['front', 'side']) {
    const front = side === 'front';
    const samples = steps(front ? 2.56 : 2.38, [6, 10, 16, 24][tier]);
    for (const sign of [-1, 1]) {
      const plane = sign * (front ? 2.3 : 2.2);
      const point = (a, y, d = 0) => onPlane(side, plane, a, y, sign * d);
      const n = front ? [0, 0, sign] : [sign, 0, 0];
      const base = front ? 4.09 : 4.02;
      const top = (a) => (front ? roofHeight(a, plane) : roofHeight(plane, a)) - 0.325;
      for (let i = 1; i < samples.length; i++) {
        const a = samples[i - 1],
          b = samples[i],
          h0 = top(a),
          h1 = top(b);
        face(
          out,
          'joinery',
          [point(a, base), point(b, base), point(b, h1), point(a, h0)],
          n,
          c.groom,
        );
        if (tier >= 2) {
          face(
            out,
            'joinery',
            [
              point(a, h0 - 0.083, 0.031),
              point(b, h1 - 0.083, 0.031),
              point(b, h1, 0.031),
              point(a, h0, 0.031),
            ],
            n,
            c.wood[2],
          );
        }
      }
      if (tier >= 2) {
        const reliefTier = tier === 2 ? 1 : 3;
        panel(
          out,
          side,
          sign,
          plane + sign * 0.009,
          -1.83,
          1.83,
          base + 0.065,
          base + 0.46,
          reliefTier,
        );
        panel(
          out,
          side,
          sign,
          plane + sign * 0.009,
          -0.94,
          0.94,
          base + 0.48,
          base + 0.79,
          reliefTier,
        );
      }
    }
  }
}
function build(out, tier) {
  frame(out, tier);
  gates(out, tier);
  carvedGables(out, tier);
  roof(out, tier);
}
export const buildSkyline = outward((out) => build(out, 0), { maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { maxTriangles: 16000 });
export const buildCloseup = outward((out) => build(out, 3));
export const buildMaster = buildCloseup;
