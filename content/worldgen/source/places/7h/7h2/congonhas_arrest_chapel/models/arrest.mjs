import {
  facade,
  fbox,
  lathe,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from './arrest-fit.json' with { type: 'json' };

export const surfaces = {
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.95 },
  stone: { slot: 'trim', graph: 'stone_granite', roughness: 0.94 },
  paintedWood: { slot: 'trim', graph: 'wood_vertical', roughness: 0.86 },
  recess: { slot: 'trim', graph: 'window_punched', roughness: 0.9 },
  iron: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.87 },
};
const white = rgb('deddd0'),
  dome = rgb('dedbcc'),
  stone = rgb('868477'),
  stoneLight = rgb('a39f89');
const blue = rgb('385c75'),
  dark = rgb('3f4b49'),
  iron = rgb('555648');
const { east, south, width, length, steps, floor } = site;
const X = width / 2,
  Z = length / 2,
  H = 5.17;
const W = (x, z) => east.map((a, i) => a * x + south[i] * z);
const P = (x, y, z) => {
  const p = W(x, z);
  return [p[0], y, p[1]];
};
const base = facade(W(0, 0), east);
const front = facade(
  W(0, -Z),
  east.map((a) => -a),
);
const B = (out, mat, x, xmax, y, ymax, z, zmax, c) =>
  fbox(out, mat, base, x, xmax, y, ymax, z, zmax, c, { bottom: true });
const Q = (out, mat, A, B, C, D, c) => quad4(out, mat, P(...A), P(...B), P(...C), P(...D), c);
const plan = [
  [-X, -Z],
  [-X, Z],
  [X, Z],
  [X, -Z],
];
const rim = (plane, a, b, h, H, d, c, mat, out) =>
  quad4(out, mat, plane.P(a, h, d), plane.P(b, h, d), plane.P(b, H, d), plane.P(a, H, d), c);
const mix = (A, B, t) => A.map((a, i) => a + (B[i] - a) * t);
const levels = [
  { detail: 0, arc: 4, roof: 8, rows: 4, rail: 2 },
  { detail: 1, arc: 6, roof: 16, rows: 6, rail: 7 },
  { detail: 2, arc: 9, roof: 24, rows: 8, rail: 9 },
  { detail: 3, arc: 12, roof: 36, rows: 12, rail: 11 },
];

function roof(out, p) {
  const attract = (angle) => Math.sign(angle) * Math.pow(Math.abs(angle), 0.6);
  const cut = (roofIndex) => {
    const t = (roofIndex / p.rows) * Math.PI * 0.5;
    return [Math.cos(t), H + 0.28 + Math.sin(t) * 2.91];
  };
  const line = (angle, k, y) => [
    (X - 0.44) * attract(Math.cos(angle)) * k,
    y,
    (Z - 0.44) * attract(Math.sin(angle)) * k,
  ];
  const tip = H + 3.19;
  for (let i = 0; i < p.roof; i++) {
    const a = (i / p.roof) * 2 * Math.PI,
      b = ((i + 1) / p.roof) * 2 * Math.PI;
    for (let j = 0; j < p.rows - 1; j++) {
      const [r, y] = cut(j),
        [s, h] = cut(j + 1);
      Q(out, 'plaster', line(a, r, y), line(a, s, h), line(b, s, h), line(b, r, y), dome);
    }
    const [r, y] = cut(p.rows - 1);
    tri(out, 'plaster', P(...line(a, r, y)), P(0, tip, 0), P(...line(b, r, y)), dome);
  }
  lathe(
    out,
    'iron',
    W(0, 0),
    [
      [tip, 0.19, 0.19],
      [tip + 0.22, 0.14, 0.14],
      [tip + 0.35, 0.06, 0.06],
      [tip + 0.64, 0.025, 0.025],
    ],
    p.detail ? 8 : 5,
    iron,
  );
  B(out, 'iron', -0.19, 0.19, tip + 0.45, tip + 0.5, -0.024, 0.024, iron);
}

function frontWall(out, p) {
  const h = 0.08,
    w = 1.09,
    spring = 2.45,
    rise = 0.57;
  const draw = (a, b, y, Y) => {
    if (b - a > 0.001 && Y - y > 0.001) rim(front, a, b, y, Y, 0, white, 'plaster', out);
  };
  draw(-X, -w, 0, H);
  draw(w, X, 0, H);
  draw(-w, w, 0, h);
  const arc = roundArch(w, p.arc).map(([x, y]) => [x, spring + (y / w) * rise]);
  rim(front, -w, w, h, spring, -0.25, blue, 'paintedWood', out);
  for (let i = 1; i < arc.length; i++) {
    const [a, y] = arc[i - 1],
      [b, Y] = arc[i];
    quad4(out, 'plaster', front.P(a, y), front.P(b, Y), front.P(b, H), front.P(a, H), white);
    quad4(
      out,
      'stone',
      front.P(a, y, -0.25),
      front.P(b, Y, -0.25),
      front.P(b, Y),
      front.P(a, y),
      stone,
    );
    tri(
      out,
      'paintedWood',
      front.P(0, spring, -0.25),
      front.P(b, Y, -0.25),
      front.P(a, y, -0.25),
      blue,
    );
    quad4(
      out,
      'stone',
      front.P(a, y, 0.036),
      front.P(b, Y, 0.036),
      front.P(b * 1.17, Y + 0.2, 0.08),
      front.P(a * 1.17, y + 0.2, 0.08),
      stoneLight,
    );
  }
  for (const s of [-1, 1]) {
    const a = Math.min(s * w, s * w * 1.17),
      b = Math.max(s * w, s * w * 1.17);
    fbox(out, 'stone', front, a, b, h, spring + 0.2, -0.08, 0.09, stoneLight, { bottom: true });
    const jamb = [
      front.P(w * s, h, -0.25),
      front.P(w * s, spring, -0.25),
      front.P(w * s, spring),
      front.P(w * s, h),
    ];
    quad4(out, 'stone', ...(s < 0 ? jamb : jamb.reverse()), stone);
    const x = s * 2.25;
    const n = p.detail ? 13 : 7;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 2 * Math.PI,
        b = ((i + 1) / n) * 2 * Math.PI;
      const point = (theta, scale, d) =>
        front.P(x + Math.cos(theta) * 0.306 * scale, 1.83 + Math.sin(theta) * 0.39 * scale, d);
      tri(out, 'recess', front.P(x, 1.83, 0.013), point(a, 1, 0.013), point(b, 1, 0.013), dark);
      quad4(
        out,
        'stone',
        point(a, 1, 0.02),
        point(a, 1.29, 0.069),
        point(b, 1.29, 0.069),
        point(b, 1, 0.02),
        stoneLight,
      );
    }
    if (p.detail) {
      const lateral = s * 0.53;
      for (const y of [0.33, 1.48]) {
        fbox(
          out,
          'stone',
          front,
          lateral - 0.42,
          lateral + 0.42,
          y,
          y + 0.065,
          -0.25,
          -0.213,
          blue,
          { bottom: true },
        );
        for (const u of [lateral - 0.43, lateral + 0.37])
          rim(front, u, u + 0.051, y, y + 0.78, -0.208, blue, 'paintedWood', out);
      }
    }
  }
  const cartouche = [
    [-0.64, 3.45],
    [-0.77, 3.77],
    [-0.6, 3.91],
    [-0.38, 3.92],
    [-0.2, 4.05],
    [0.2, 4.05],
    [0.38, 3.92],
    [0.6, 3.91],
    [0.77, 3.77],
    [0.64, 3.45],
  ];
  for (let i = 0; i < cartouche.length; i++) {
    const [u, y] = cartouche[i],
      [v, z] = cartouche[(i + 1) % cartouche.length];
    tri(out, 'stone', front.P(0, 3.75, 0.09), front.P(v, z, 0.08), front.P(u, y, 0.08), stoneLight);
  }
}
function build(out, p) {
  B(out, 'stone', -X - 0.04, X + 0.04, floor, 0, -Z - 0.04, Z + 0.04, stone);
  for (let i = 0; i < plan.length; i++) {
    const a = plan[i],
      b = plan[(i + 1) % plan.length],
      f = wallFace(W(...a), W(...b));
    if (i !== 3) rim(f, 0, f.length, 0, H, 0, white, 'plaster', out);
    for (const [y, Y, projection] of [
      [4.95, 5.15, 0.18],
      [5.16, 5.34, 0.27],
      [5.86, 6.04, 0.2],
    ]) {
      fbox(out, 'stone', f, -0.13, f.length + 0.13, y, Y, -0.1, projection, stoneLight, {
        bottom: true,
      });
    }
    for (const x of [0.33, f.length - 0.33]) {
      fbox(out, 'stone', f, x - 0.22, x + 0.22, 0, 4.97, -0.05, 0.073, stoneLight, {
        bottom: true,
      });
    }
    for (let j = 1; j < p.rail; j++) {
      const center = mix(a, b, j / p.rail);
      lathe(
        out,
        'stone',
        W(...center),
        [
          [5.34, 0.145, 0.145],
          [5.42, 0.162, 0.162],
          [5.56, 0.096, 0.096],
          [5.72, 0.106, 0.106],
          [5.87, 0.15, 0.15],
        ],
        p.detail > 1 ? 6 : 4,
        stoneLight,
      );
    }
  }
  B(out, 'plaster', -X, X, 5.11, 5.49, -Z, Z, white);
  frontWall(out, p);
  for (const pt of plan) {
    lathe(
      out,
      'stone',
      W(...pt),
      [
        [5.33, 0.27, 0.27],
        [5.86, 0.27, 0.27],
        [6.04, 0.3, 0.3],
        [6.27, 0.16, 0.16],
        [6.51, 0.064, 0.064],
        [6.56, 0.018, 0.018],
      ],
      p.detail ? 8 : 4,
      stone,
    );
  }
  for (const [a, b, y, Y, near, far] of steps)
    fbox(out, 'stone', front, a, b, y, Y, near, far, stoneLight, { bottom: true });
  roof(out, p);
}
export const buildSkyline = (out) => build(out, levels[0]);
export const buildDistrict = (out) => build(out, levels[1]);
export const buildStreet = (out) => build(out, levels[2]);
export const buildCloseup = (out) => build(out, levels[3]);
export const buildMaster = buildCloseup;
