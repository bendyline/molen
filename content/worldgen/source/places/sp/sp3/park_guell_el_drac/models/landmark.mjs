import { readFileSync } from 'node:fs';
import { sphere } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  closed,
  edge,
  face,
  mix,
  pairs,
  palette,
  up,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

const surface = (slot, graph, roughness, metallic = 0) => ({ slot, graph, roughness, metallic });
export const surfaces = {
  mosaic: surface('trim', 'tile_mosaic', 0.73),
  glaze: surface('trim', 'tile_glazed', 0.58, 0.032),
  support: surface('wall', 'stone_limestone', 0.9),
  metal: surface('trim', 'metal_painted', 0.79, 0.14),
  earth: surface('trim', 'earth_rammed', 0.93),
};
const C = palette({
  navy: '193861',
  marine: '214b80',
  royal: '36669d',
  blue: '639bc9',
  pale: '9dc1d4',
  cream: 'e5d5a6',
  ochre: 'd09954',
  gold: 'deae54',
  sand: 'b98c6c',
  aqua: '5f9c91',
  mint: '87b4a6',
  sea: '497b76',
  haze: '9db9a7',
  grout: '737761',
  dark: '242d27',
  lagoon: '385850',
  moss: '677948',
  fern: '9aa455',
  green: '648045',
  earth: '686452',
  ivory: 'e5dbc6',
  rail: 'd4cbb4',
  light: 'eee5d0',
  foot: '809981',
  blueStone: '649584',
  black: '273135',
  eye: '2a3534',
  shade: '838470',
});
const {
  axis: [U, V],
  outline,
  outerGradeSamples,
} = JSON.parse(readFileSync(new URL('../drac-plan.json', import.meta.url), 'utf8'));
const rotate = ([x, y, z]) => [x * U[0] + z * V[0], y, x * U[1] + z * V[1]];
const mapOut = (out) => ({
  addTriangle: (slot, ref, p, n, uv, c) =>
    out.addTriangle(slot, ref, p.map(rotate), rotate(n), uv, c),
  addQuad: (slot, ref, p, n, uv, c) => out.addQuad(slot, ref, p.map(rotate), rotate(n), uv, c),
  addConvexPolygon: (slot, ref, p, n, uv, c) =>
    out.addConvexPolygon(slot, ref, p.map(rotate), rotate(n), uv, c),
});
const noise = (a, b, k = 0) =>
  ((((a * 853 + b * 181 + k * 167 + a * b * 71 + 119) % 977) + 977) % 977) / 977;
const tint = (a, b, t) => a.map((p, i) => mix(p, b[i], t));
const normalize = (v) => {
  const len = Math.hypot(...v);
  return v.map((k) => k / len);
};
const cross = ([a, b, c], [x, y, z]) => [b * z - c * y, c * x - a * z, a * y - b * x];
const positiveMod = (a, n) => ((a % n) + n) % n;
const base = Math.min(...outerGradeSamples.map(([, , y]) => y)) - 0.148;
const supportHeight = (z) => 0.218 - 0.174 * z + 0.013 * Math.cos(z * 2.6);
const central = -0.242;
const blues = [C.navy, C.marine, C.navy, C.royal, C.marine, C.blue, C.navy];
const greens = [C.aqua, C.sea, C.mint, C.haze, C.aqua, C.pale, C.blueStone, C.mint];
const tones = [C.pale, C.blue, C.cream, C.ochre, C.gold, C.sand, C.cream, C.royal];

function sample(points, t) {
  const s = Math.min(points.length - 1.0000001, t * (points.length - 1));
  const i = Math.floor(s),
    q = s - i;
  const a = points[Math.max(0, i - 1)],
    b = points[i],
    c = points[i + 1],
    d = points[Math.min(points.length - 1, i + 2)];
  const weight = q * q,
    cubic = weight * q;
  return b.map(
    (x, k) =>
      0.5 *
      (2 * x +
        (-a[k] + c[k]) * q +
        (2 * a[k] - 5 * x + 4 * c[k] - d[k]) * weight +
        (-a[k] + 3 * x - 3 * c[k] + d[k]) * cubic),
  );
}
function colors(role, t, a, i, j) {
  const contrast = noise(i, j, role.length + 7);
  const toneSet = role === 'foot' || role === 'nose' ? greens : blues;
  if (role === 'foot') return tint(toneSet[Math.floor(contrast * toneSet.length)], C.foot, 0.16);
  if (role === 'nose') {
    if (Math.sin(a) < -0.28) return tint(C.dark, C.lagoon, 0.42 + contrast * 0.39);
    return tint(toneSet[Math.floor(contrast * toneSet.length)], C.aqua, 0.3);
  }
  if (role === 'eye') return tint(C.ochre, C.cream, contrast * 0.68);
  const s = Math.sin(a);
  if (s < -0.39) return tint(C.lagoon, C.dark, contrast * 0.43);
  const ripple = 0.121 * Math.sin(t * 17.3 + 0.71) + 0.127 * Math.cos(t * 8.8 + 2.17);
  const meridian = Math.abs(Math.cos(a));
  if ((s > 0.67 && meridian < 0.55 + ripple) || (s >= -0.22 && s < 0.13 + ripple)) {
    return tint(blues[Math.floor(contrast * blues.length)], C.navy, 0.22);
  }
  const step = positiveMod(
    Math.floor(9.9 * (Math.max(0, s) + ripple) + 2 * Math.sin(t * 4.3)),
    tones.length,
  );
  return tint(
    role === 'head' && t > 0.69 ? tint(tones[step], C.aqua, 0.52) : tones[step],
    tones[Math.floor(contrast * tones.length)],
    0.11 + 0.2 * contrast,
  );
}
/** The sweep follows local cross-sections; the irregular inlaid polygons sit on the same contour. */
function sweep(out, points, role, lod, detail) {
  const [segments, bands] = detail[lod],
    R = (i, j, shift = 0) => {
      const t = i / segments,
        a = (j * 2 * Math.PI) / bands;
      const low = sample(points, Math.max(0, t - 0.017)),
        high = sample(points, Math.min(1, t + 0.017));
      const T = normalize(high.slice(0, 3).map((v, k) => v - low[k]));
      const right = normalize([T[2], 0, -T[0]]);
      const up = cross(T, right);
      const [x, y, z, w, h] = sample(points, t);
      const radial = right.map((v, k) => v * Math.cos(a) + up[k] * Math.sin(a));
      const f = 1 + 0.021 * Math.sin(a * 4 + i * 0.31) * Math.sin(t * Math.PI);
      const p = [x, y, z].map(
        (v, k) =>
          v +
          right[k] * Math.cos(a) * (Math.max(0.012, w) + shift) * f +
          up[k] * Math.sin(a) * (Math.max(0.012, h) + shift) * f,
      );
      return { p, radial };
    };
  for (let i = 0; i < segments; i++)
    for (let j = 0; j < bands; j++) {
      const A = R(i, j),
        B = R(i + 1, j),
        D = R(i, j + 1),
        E = R(i + 1, j + 1),
        m = R(i + 0.5, j + 0.5);
      const a = ((j + 0.5) * 2 * Math.PI) / bands,
        t = (i + 0.5) / segments,
        color = colors(role, t, a, i, j);
      face(
        out,
        'mosaic',
        [A.p, B.p, E.p, D.p],
        m.radial,
        lod < 2 ? color : tint(color, C.grout, 0.24),
      );
      if (lod > 1) {
        const p = 0.039 + noise(i, j, 13) * 0.069,
          q = 0.043 + noise(i, j, 14) * 0.08;
        const r = 0.034 + noise(j, i, 18) * 0.04,
          u = 0.027 + noise(j, i, 12) * 0.058;
        const off = lod === 3 ? 0.0064 : 0.0049;
        const tile = [
          R(i + p, j + q, off).p,
          R(i + 1 - r, j + p * 0.75, off).p,
          R(i + 1 - q * 0.73, j + 1 - p * 0.61, off).p,
          R(i + u, j + 1 - q, off).p,
        ];
        const variant = [C.light, C.aqua, C.royal, C.gold, C.grout][
          Math.floor(5 * noise(i, j, 10))
        ];
        const tone = tint(color, variant, 0.05 + noise(j, i, 12) * 0.12);
        if (lod === 3 && noise(i, j, 43) > 0.67) {
          const a = mix(p, 1 - r, 0.25 + noise(i, j, 8) * 0.45),
            b = mix(u, 1 - q * 0.73, 0.28 + noise(i, j, 11) * 0.45);
          const t1 = R(i + a, j + 0.069, off).p,
            t2 = R(i + b, j + 0.927, off).p;
          const A = R(i + a - 0.033, j + 0.071, off).p,
            B = R(i + b - 0.029, j + 0.925, off).p;
          const c = tint(tone, variant, 0.21);
          face(out, 'glaze', [tile[0], A, B, tile[3]], m.radial, tone);
          face(out, 'glaze', [t1, tile[1], tile[2], t2], m.radial, c);
        } else face(out, 'glaze', tile, m.radial, tone);
      }
    }
  for (const s of [0, 1]) {
    const caps = Array.from({ length: bands }, (_, j) => R(s * segments, j).p);
    const C = points[s === 0 ? 0 : points.length - 1],
      B = points[s === 0 ? 1 : points.length - 2];
    const N = normalize(C.slice(0, 3).map((v, i) => v - B[i]));
    face(out, 'mosaic', caps, N, colors(role, s, 0.69, 2, 5));
  }
}
const bodySections = [
  [central - 0.013, 0.645, -1.313, 0.037, 0.044],
  [central - 0.043, 0.719, -1.109, 0.136, 0.084],
  [central - 0.053, 0.716, -0.92, 0.245, 0.153],
  [central - 0.026, 0.664, -0.706, 0.33, 0.193],
  [central + 0.009, 0.646, -0.443, 0.334, 0.201],
  [central + 0.012, 0.606, -0.183, 0.305, 0.177],
  [central + 0.011, 0.565, 0.065, 0.219, 0.146],
  [central + 0.012, 0.538, 0.317, 0.166, 0.14],
  [central + 0.041, 0.55, 0.441, 0.132, 0.101],
];
const bodyDetail = [
  [7, 9],
  [21, 16],
  [35, 23],
  [72, 44],
];
const jawDetail = [
  [4, 7],
  [11, 11],
  [20, 17],
  [38, 29],
];
const legDetail = [
  [3, 5],
  [9, 8],
  [13, 11],
  [28, 20],
];
const toeDetail = [
  [3, 4],
  [4, 6],
  [6, 8],
  [12, 12],
];

function faceAndMouth(out, lod) {
  const u = central + 0.012;
  const top = [
    [u, 0.604, 0.286, 0.144, 0.083],
    [u + 0.029, 0.622, 0.419, 0.187, 0.139],
    [u + 0.012, 0.632, 0.535, 0.201, 0.106],
    [u + 0.008, 0.61, 0.68, 0.19, 0.073],
    [u + 0.013, 0.583, 0.785, 0.165, 0.039],
    [u + 0.02, 0.571, 0.811, 0.127, 0.027],
  ];
  const lower = [
    [u, 0.493, 0.394, 0.132, 0.047],
    [u + 0.013, 0.475, 0.487, 0.173, 0.041],
    [u + 0.015, 0.443, 0.584, 0.187, 0.037],
    [u + 0.016, 0.445, 0.702, 0.16, 0.033],
    [u + 0.019, 0.463, 0.785, 0.137, 0.023],
    [u + 0.024, 0.473, 0.803, 0.102, 0.022],
  ];
  sweep(out, top, 'head', lod, jawDetail);
  sweep(out, lower, 'nose', lod, jawDetail);
  const tip = [u + 0.02, 0.579, 0.804];
  const mask = (x, y, z) => [u + x, y, z];
  const n = normalize([0, 0.1, 1]);
  face(
    out,
    'glaze',
    [
      mask(-0.16, 0.554, 0.764),
      mask(-0.105, 0.552, 0.822),
      mask(0.119, 0.552, 0.823),
      mask(0.155, 0.553, 0.762),
      mask(0.162, 0.629, 0.75),
      mask(-0.159, 0.627, 0.749),
    ],
    n,
    tint(C.aqua, C.sea, 0.24),
  );
  face(
    out,
    'metal',
    [
      mask(-0.12, 0.475, 0.536),
      mask(0.124, 0.475, 0.536),
      mask(0.109, 0.547, 0.539),
      mask(-0.108, 0.547, 0.539),
    ],
    n,
    C.dark,
  );
  if (lod > 0) {
    for (const sign of [-1, 1]) {
      const x = u + sign * 0.181;
      const center = [x, 0.651, 0.589],
        n = lod === 3 ? 12 : lod === 2 ? 9 : 6,
        m = lod > 1 ? 7 : 4;
      sphere(out, 'glaze', center, [0.026, 0.051, 0.067], C.ochre, n, m);
      sphere(
        out,
        'glaze',
        [x + sign * 0.019, center[1] + 0.004, center[2] + 0.013],
        [0.014, 0.025, 0.039],
        C.eye,
        n,
        m,
      );
      if (lod > 1) {
        sphere(
          out,
          'glaze',
          [x + sign * 0.032, center[1] + 0.014, center[2] + 0.02],
          [0.006, 0.008, 0.009],
          C.pale,
          7,
          4,
        );
        const nostril = [tip[0] + sign * 0.091, tip[1] + 0.025, tip[2] - 0.015];
        sphere(out, 'metal', nostril, [0.02, 0.012, 0.011], C.dark, 7, 4);
      }
    }
  }
}
const paws = [
  {
    palm: [-0.887, 0.141],
    joints: [
      [-0.389, 0.576, 0.08],
      [-0.553, 0.468, 0.055],
      [-0.685, 0.344, 0.003],
    ],
    tips: [46, 48, 50, 52, 54],
  },
  {
    palm: [0.448, 0.286],
    joints: [
      [0.037, 0.566, 0.04],
      [0.169, 0.443, 0.092],
      [0.315, 0.314, 0.184],
    ],
    tips: [21, 23, 25, 27, 29],
  },
  {
    palm: [-0.853, -0.907],
    joints: [
      [-0.451, 0.725, -0.779],
      [-0.608, 0.618, -0.803],
      [-0.734, 0.509, -0.9],
    ],
    tips: [64, 66, 68, 70, 72],
  },
  {
    palm: [0.426, -0.864],
    joints: [
      [0.002, 0.723, -0.807],
      [0.139, 0.616, -0.852],
      [0.289, 0.492, -0.88],
    ],
    tips: [3, 5, 7, 9, 11],
  },
];
function legs(out, lod) {
  for (const {
    palm: [x, z],
    joints,
    tips,
  } of paws) {
    const y = supportHeight(z) + 0.05;
    const p = [
      [...joints[0], 0.114, 0.093],
      [...joints[1], 0.097, 0.073],
      [...joints[2], 0.078, 0.051],
      [x, y + 0.047, z, 0.109, 0.044],
      [x + (x > 0 ? 0.043 : -0.043), y + 0.015, z + 0.011, 0.085, 0.028],
    ];
    sweep(out, p, 'foot', lod, legDetail);
    const toeSet = lod === 0 ? tips.filter((_, i) => i % 2 === 0) : tips;
    for (const [k, i] of toeSet.entries()) {
      const tip = outline[i],
        a = mix(x, tip[0], 0.94),
        c = mix(z, tip[1], 0.94),
        b = supportHeight(c) + 0.019;
      const t = [
        [x, y + 0.018, z, 0.043, 0.032],
        [
          mix(x, a, 0.48),
          mix(y, b, 0.43) + 0.026,
          mix(z, c, 0.49) + (k % 2 ? 0.016 : -0.011),
          0.043,
          0.034,
        ],
        [a, b, c, 0.024, 0.021],
        [mix(x, tip[0], 0.975), b - 0.009, mix(z, tip[1], 0.972), 0.013, 0.015],
      ];
      sweep(out, t, 'foot', lod, toeDetail);
    }
  }
}
function capsule(t) {
  const theta = 2 * Math.PI * t,
    s = Math.sin(theta),
    c = Math.cos(theta),
    half = 0.922 + 0.027 * Math.sin(theta * 3.0);
  const arc = Math.abs(s),
    end = s < 0 ? -1.03 : 0.55,
    tip = 0.4 * Math.sign(s);
  return [central + half * c, end + tip * arc];
}
function ringAt(t, offset = 0) {
  const [x, z] = capsule(t);
  const theta = 2 * Math.PI * t;
  return [x + offset * Math.cos(theta), z + offset * Math.sin(theta)];
}
function plinth(out, lod) {
  // Split at the shallow straight flanks of the rounded ceramic planter.
  const arcs = [14, 20, 32, 48][lod];
  const intervals = [];
  for (const [a, b] of [
    [0, 0.5],
    [0.5, 1],
  ]) {
    const loop = Array.from({ length: arcs / 2 + 1 }, (_, i) => {
      const k = arcs / 2;
      const u = (i + 0.008) / (k + 0.016);
      return mix(a, b, u);
    });
    intervals.push(...loop);
  }
  const outer = intervals.map((t) => ringAt(t));
  const inner = intervals.map((t) => ringAt(t, -0.224));
  for (let i = 0; i < outer.length; i++) {
    const j = (i + 1) % outer.length,
      [x, z] = outer[i],
      [u, v] = outer[j];
    const [a, b] = inner[i],
      [c, d] = inner[j];
    const high = supportHeight(z),
      h = supportHeight(v);
    const n = edge(outer[i], outer[j], handed(outer)).normal;
    face(
      out,
      'support',
      [
        [x, base, z],
        [u, base, v],
        [u, h - 0.064, v],
        [x, high - 0.064, z],
      ],
      n,
      C.rail,
    );
    face(
      out,
      'mosaic',
      [
        [x, high - 0.066, z],
        [u, h - 0.066, v],
        [u, h, v],
        [x, high, z],
      ],
      n,
      C.ivory,
    );
    face(
      out,
      'mosaic',
      [
        [x, high, z],
        [u, h, v],
        [c, supportHeight(d) - 0.012, d],
        [a, supportHeight(b) - 0.014, b],
      ],
      up,
      C.ivory,
    );
    face(
      out,
      'support',
      [
        [a, 0.105 - 0.131 * b, b],
        [c, 0.105 - 0.131 * d, d],
        [c, supportHeight(d) - 0.012, d],
        [a, supportHeight(b) - 0.014, b],
      ],
      n.map((v) => -v),
      C.shade,
    );
    if (lod > 1)
      for (let k = 0; k < 4; k++) {
        const t = (k + 0.5) / 4,
          y = mix(high, h, t) + 0.003;
        const x0 = mix(x, u, t),
          z0 = mix(z, v, t);
        const v1 = mix(a, c, t),
          v2 = mix(b, d, t);
        const x1 = mix(x0, v1, 0.37),
          z1 = mix(z0, v2, 0.37),
          delta = 0.019 + noise(i, k, 66) * 0.022;
        face(
          out,
          'glaze',
          [
            [x1 - delta, y, z1],
            [x1, y, z1 - delta * 0.34],
            [x1 + delta, y, z1],
            [x1, y, z1 + delta * 0.35],
          ],
          up,
          k % 3 ? C.light : C.ivory,
        );
      }
  }
  // The shallow bed under the lizard is part of the fountain, separate from the avenue terraces.
  const floor = [...inner];
  const origin = [central, 0, -0.19];
  for (const [a, b] of pairs(closed(floor))) {
    const P = ([x, z]) => [x, 0.087 - 0.131 * z, z];
    face(out, 'earth', [[origin[0], 0.111, origin[2]], P(a), P(b)], up, C.earth);
  }
  if (lod > 1) {
    const D = [central, 0.052, 0.955];
    const r = 0.13,
      n = [0, 0, 1];
    for (let i = 0; i < 14; i++) {
      const a = (i * Math.PI) / 7,
        b = ((i + 1) * Math.PI) / 7;
      const A = [D[0] + r * Math.cos(a), D[1] + r * 0.65 * Math.sin(a), D[2]];
      const B = [D[0] + r * Math.cos(b), D[1] + r * 0.65 * Math.sin(b), D[2]];
      face(out, 'mosaic', [D, A, B], n, i % 3 ? C.aqua : C.ochre);
    }
  }
}
function handed(ring) {
  return Math.sign(
    ring.reduce((s, [x, z], i) => {
      const [a, b] = ring[(i + 1) % ring.length];
      return s + x * b - a * z;
    }, 0),
  );
}
function bed(out, lod) {
  const tufts = [
    [-0.42, 0.525],
    [-0.52, 0.25],
    [-0.62, -0.18],
    [-0.78, -0.45],
    [-0.5, -0.84],
    [-0.33, -1.02],
    [0.027, 0.525],
    [0.203, 0.27],
    [0.256, -0.32],
    [0.17, -0.86],
    [0.035, -0.59],
    [-0.21, 0.69],
  ];
  for (const [cluster, [x, z]] of tufts.entries()) {
    if (lod === 0 && cluster % 3 !== 0) continue;
    for (let i = 0; i < [4, 9, 16, 27][lod]; i++) {
      const a = 2 * Math.PI * noise(cluster, i, 3),
        r = 0.041 + 0.09 * noise(i, cluster, 5);
      const end = 0.111 + 0.114 * noise(i, cluster, 21),
        H = 0.115 + 0.245 * noise(i, cluster, 56);
      const xx = x + r * Math.cos(a),
        zz = z + r * Math.sin(a),
        y0 = 0.091 - 0.131 * zz;
      const q = [xx, y0, zz],
        v = [xx + Math.cos(a) * end * 0.53, y0 + H * 0.71, zz + Math.sin(a) * end * 0.5];
      const w = [xx + Math.cos(a) * end, y0 + H, zz + Math.sin(a) * end];
      const normal = normalize([-Math.sin(a), 0.47, Math.cos(a)]);
      const d = 0.0133 + 0.01 * noise(i, cluster, 55);
      const inlay = [C.fern, C.green, C.moss][Math.floor(noise(cluster, i, 52) * 3)];
      face(
        out,
        'earth',
        [[q[0] - d, q[1], q[2]], q, v, [v[0] - d * 0.77, v[1], v[2] + 0.009]],
        normal,
        inlay,
      );
      face(out, 'earth', [v, w, [v[0] - d * 0.77, v[1], v[2] + 0.009]], normal, inlay);
      if (lod > 1)
        face(
          out,
          'earth',
          [v, [v[0] - d * 0.77, v[1], v[2] + 0.009], w],
          normal.map((v) => -v),
          inlay,
        );
    }
  }
}
function spineBeads(out, lod) {
  if (lod < 1) return;
  for (const sign of [-1, 1])
    for (let i = 0; i < 8; i++) {
      const t = (i + 0.7) / 9;
      const p = sample(bodySections, t);
      const x = p[0] + sign * p[3] * (0.54 + 0.13 * Math.sin(i * 1.7)),
        h = p[1] + p[4] * (0.77 + 0.043 * Math.cos(i * 1.5));
      const radius = (0.021 + noise(i, 3, 2) * 0.012) * (i === 5 ? 1.38 : 1);
      if (lod === 1) {
        face(
          out,
          'glaze',
          [
            [x - radius, h, p[2] - radius],
            [x + radius, h, p[2] - radius],
            [x, h + radius, p[2] + radius],
          ],
          up,
          i % 2 ? C.cream : C.sand,
        );
      } else
        sphere(
          out,
          'glaze',
          [x, h, p[2]],
          [radius, radius * 0.56, radius * 0.88],
          i % 2 ? C.cream : C.sand,
          lod === 2 ? 6 : 9,
          lod === 2 ? 4 : 6,
        );
    }
}
function build(out, lod) {
  const x = mapOut(out);
  plinth(x, lod);
  bed(x, lod);
  sweep(x, bodySections, 'body', lod, bodyDetail);
  legs(x, lod);
  faceAndMouth(x, lod);
  spineBeads(x, lod);
}
export const buildSkyline = outward((out) => build(out, 0), { maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { maxTriangles: 16000 });
export const buildCloseup = outward((out) => build(out, 3), { maxTriangles: 64000 });
export const buildMaster = buildCloseup;
