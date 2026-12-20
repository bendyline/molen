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
import site from './congonhas-fit.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.95 },
  stone: { slot: 'trim', graph: 'stone_sandstone', roughness: 0.94 },
  moulding: { slot: 'trim', graph: 'stone_granite', roughness: 0.93 },
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.91 },
  timber: { slot: 'trim', graph: 'wood_vertical', roughness: 0.87 },
  glass: { slot: 'trim', graph: 'window_punched', roughness: 0.81 },
  metal: { slot: 'trim', graph: 'metal_copper', roughness: 0.79 },
};
const { east, south } = site;
const W = (x, z) => east.map((a, i) => a * x + z * south[i]);
const P = (x, y, z) => {
  const p = W(x, z);
  return [p[0], y, p[1]];
};
const X = facade(W(0, 0), east);
const Q = (out, mat, a, b, c, d, col) => quad4(out, mat, P(...a), P(...b), P(...c), P(...d), col);
const T = (out, mat, a, b, c, col) => tri(out, mat, P(...a), P(...b), P(...c), col);
const B = (out, mat, x, X2, y, Y, z, Z, c) =>
  fbox(out, mat, X, x, X2, y, Y, z, Z, c, { bottom: true });
const pane = (out, mat, f, a, b, y, Y, d, c) =>
  quad4(out, mat, f.P(a, y, d), f.P(b, y, d), f.P(b, Y, d), f.P(a, Y, d), c);
const white = rgb('e5e1cd'),
  shade = rgb('c9c6b7'),
  mortar = rgb('bead8e'),
  rough = rgb('968d78');
const gray = rgb('7e8073'),
  bright = rgb('a3a08b'),
  tile = rgb('a86750'),
  sill = rgb('8b8b7b');
const window = rgb('5d685d'),
  door = rgb('315973'),
  dark = rgb('534c39'),
  metal = rgb('6f837b');
const cfg = [
  { detail: 0, arc: 3, rows: 1, spire: 4 },
  { detail: 1, arc: 5, rows: 3, spire: 8 },
  { detail: 2, arc: 8, rows: 6, spire: 8 },
  { detail: 3, arc: 12, rows: 11, spire: 12 },
];
const mix = (x, y, t) => x.map((a, i) => a + (y[i] - a) * t);
const color = (a, t) => a.map((v) => v * t);

function strips(out, left, right, topRight, topLeft, mat, tone, p, seed = 0) {
  for (let r = 0; r < p.rows; r++) {
    const A = mix(left, topLeft, r / p.rows),
      B = mix(right, topRight, r / p.rows),
      C = mix(right, topRight, (r + 1) / p.rows),
      D = mix(left, topLeft, (r + 1) / p.rows);
    const count = p.rows > 8 ? Math.ceil(Math.hypot(B[0] - A[0], B[2] - A[2]) / 0.59) : 1;
    for (let i = 0; i < count; i++) {
      const a = i / count,
        b = (i + 1) / count;
      Q(
        out,
        mat,
        mix(A, B, a),
        mix(D, C, a),
        mix(D, C, b),
        mix(A, B, b),
        color(tone, 0.94 + (0.12 * ((i * 53 + r * 131 + seed * 41) % 503)) / 502),
      );
    }
  }
}
function band(out, f, a, b, y, Y, d, D, c, mat = 'moulding') {
  fbox(out, mat, f, a, b, y, Y, d, D, c, { bottom: true });
}
function border(out, f, u, w, base, height, depth, col, mat, steps) {
  const spring = base + height - w * 0.5;
  const arc = roundArch(0.5 * w, steps);
  const trimArc = roundArch(0.5 * w + 0.22, steps);
  for (let i = 1; i < arc.length; i++) {
    const [a, b] = arc[i - 1],
      [c, d] = arc[i],
      [A, B2] = trimArc[i - 1],
      [C, D] = trimArc[i];
    quad4(
      out,
      mat,
      f.P(a + u, spring + b, depth),
      f.P(c + u, spring + d, depth),
      f.P(C + u, spring + D, depth + 0.015),
      f.P(A + u, spring + B2, depth + 0.015),
      col,
    );
  }
  for (const s of [-1, 1]) {
    const x = u + s * w * 0.5,
      Y = x + s * 0.22;
    pane(out, mat, f, Math.min(x, Y), Math.max(x, Y), base, spring, depth, col);
  }
}
function wall(out, f, l, r, y, Y, openings, p) {
  const plate = (a, b, y, Y, d = 0) => {
    if (b - a > 1e-4 && Y - y > 1e-4) pane(out, 'plaster', f, a, b, y, Y, d, white);
  };
  if (!p.detail) {
    plate(l, r, y, Y);
    for (const { u, w, base, height, mat = 'glass', tone = window } of openings)
      pane(out, mat, f, u - w * 0.46, u + w * 0.46, base, base + height - 0.15, 0.022, tone);
    return;
  }
  let previous = l;
  for (const {
    u,
    w,
    base,
    height,
    mat = 'glass',
    tone = window,
    depth = 0.31,
    edged = true,
  } of openings) {
    const a = u - w / 2,
      b = u + w / 2,
      spring = base + height - w * 0.5;
    plate(previous, a, y, Y);
    plate(a, b, y, base);
    const arc = roundArch(w * 0.5, p.arc);
    pane(out, mat, f, a, b, base, spring, -depth, tone);
    for (let i = 1; i < arc.length; i++) {
      const [a, h] = arc[i - 1],
        [b, H] = arc[i];
      tri(
        out,
        mat,
        f.P(u, spring, -depth),
        f.P(u + b, spring + H, -depth),
        f.P(u + a, spring + h, -depth),
        tone,
      );
      quad4(
        out,
        'plaster',
        f.P(u + a, spring + h),
        f.P(u + b, spring + H),
        f.P(u + b, Y),
        f.P(u + a, Y),
        white,
      );
      quad4(
        out,
        'stone',
        f.P(u + b, spring + H),
        f.P(u + a, spring + h),
        f.P(u + a, spring + h, -depth),
        f.P(u + b, spring + H, -depth),
        rough,
      );
    }
    quad4(
      out,
      'stone',
      f.P(a, base),
      f.P(a, spring),
      f.P(a, spring, -depth),
      f.P(a, base, -depth),
      gray,
    );
    quad4(
      out,
      'stone',
      f.P(b, base, -depth),
      f.P(b, spring, -depth),
      f.P(b, spring),
      f.P(b, base),
      gray,
    );
    quad4(
      out,
      'stone',
      f.P(a, base),
      f.P(a, base, -depth),
      f.P(b, base, -depth),
      f.P(b, base),
      gray,
    );
    if (edged) border(out, f, u, w, base, height, 0.058, mortar, 'stone', p.arc);
    if (p.detail && mat === 'glass') {
      pane(out, 'moulding', f, u - 0.035, u + 0.035, base, spring + 0.18, -depth + 0.032, bright);
      pane(
        out,
        'moulding',
        f,
        a,
        b,
        base + height * 0.43,
        base + height * 0.43 + 0.08,
        -depth + 0.035,
        bright,
      );
    }
    previous = b;
  }
  plate(previous, r, y, Y);
}

function pediment(out, f, p) {
  const h = [
    [-4.08, 9.09],
    [-3.56, 9.44],
    [-3.25, 10.42],
    [-2.7, 10.67],
    [-2.29, 10.21],
    [-1.81, 10.1],
    [-1.4, 10.53],
    [-1.08, 11.25],
    [-0.6, 11.1],
    [-0.43, 11.63],
    [0.43, 11.63],
    [0.6, 11.1],
    [1.08, 11.25],
    [1.4, 10.53],
    [1.81, 10.1],
    [2.29, 10.21],
    [2.7, 10.67],
    [3.25, 10.42],
    [3.56, 9.44],
    [4.08, 9.09],
  ];
  for (let i = 1; i < h.length; i++) {
    const [a, y] = h[i - 1],
      [b, Y] = h[i];
    quad4(
      out,
      'plaster',
      f.P(a, 8.85, 0.01),
      f.P(b, 8.85, 0.01),
      f.P(b, Y, 0.01),
      f.P(a, y, 0.01),
      white,
    );
    quad4(
      out,
      'moulding',
      f.P(a, y - 0.21, 0.097),
      f.P(b, Y - 0.21, 0.097),
      f.P(b, Y + 0.075, 0.1),
      f.P(a, y + 0.075, 0.1),
      gray,
    );
    quad4(
      out,
      'moulding',
      f.P(a, y + 0.075, 0.1),
      f.P(b, Y + 0.075, 0.1),
      f.P(b, Y + 0.075, -0.51),
      f.P(a, y + 0.075, -0.51),
      sill,
    );
  }
  const oval = (r, q, t, d) => f.P(r * Math.cos(t), 9.86 + q * Math.sin(t), d);
  const count = p.detail ? 16 : 8;
  for (let i = 0; i < count; i++) {
    const a = (i * 2 * Math.PI) / count,
      b = ((i + 1) * 2 * Math.PI) / count;
    tri(
      out,
      'glass',
      f.P(0, 9.86, 0.026),
      oval(0.67, 0.49, a, 0.026),
      oval(0.67, 0.49, b, 0.026),
      window,
    );
    quad4(
      out,
      'moulding',
      oval(0.65, 0.47, a, 0.063),
      oval(0.79, 0.61, a, 0.063),
      oval(0.79, 0.61, b, 0.063),
      oval(0.65, 0.47, b, 0.063),
      gray,
    );
  }
  if (p.detail) {
    for (const u of [-0.47, -0.23, 0, 0.23, 0.47])
      pane(out, 'moulding', f, u - 0.022, u + 0.022, 9.48, 10.21, 0.05, bright);
    for (const y of [9.73, 9.98])
      pane(out, 'moulding', f, -0.56, 0.56, y, y + 0.036, 0.051, bright);
  }
  for (const [u, y] of [
    [-2.7, 10.66],
    [2.7, 10.66],
    [-1.08, 11.26],
    [1.08, 11.26],
  ]) {
    const [x, , z] = f.P(u, 0, -0.14);
    lathe(
      out,
      'moulding',
      [x, z],
      [
        [y - 0.04, 0.23, 0.23],
        [y + 0.12, 0.28, 0.28],
        [y + 0.21, 0.13, 0.13],
        [y + 0.4, 0.15, 0.15],
        [y + 0.67, 0.036, 0.036],
      ],
      p.detail ? 7 : 4,
      gray,
    );
  }
  band(out, f, -0.42, 0.42, 11.61, 11.92, -0.25, 0.13, gray);
  band(out, f, -0.075, 0.075, 11.89, 13.5, -0.14, 0.03, gray, 'metal');
  band(out, f, -0.39, 0.39, 13.01, 13.14, -0.14, 0.03, gray, 'metal');
}

function facadeFront(out, p) {
  const front = facade(
    W(0, -21.025),
    east.map((a) => -a),
  );
  wall(
    out,
    front,
    -4.15,
    4.15,
    0.19,
    9.01,
    [
      { u: -2.67, w: 1.12, base: 4.19, height: 2.62 },
      { u: 0, w: 2.13, base: 0.27, height: 3.2, mat: 'timber', tone: door, depth: 0.41 },
      { u: 2.67, w: 1.12, base: 4.19, height: 2.62 },
    ],
    p,
  );
  band(out, front, -4.24, 4.24, 8.3, 8.55, -0.13, 0.23, rough);
  band(out, front, -4.37, 4.37, 8.55, 8.82, -0.16, 0.38, gray);
  band(out, front, -4.24, 4.24, 8.82, 9.0, -0.13, 0.28, gray);
  for (const s of [-1, 1]) {
    band(out, front, s * 3.87 - 0.22, s * 3.87 + 0.22, 0.28, 8.26, 0, 0.18, mortar, 'stone');
    if (p.detail) {
      const u = s * 2.67;
      band(out, front, u - 0.8, u + 0.8, 6.83, 7.02, 0.008, 0.23, gray);
      band(out, front, u - 0.62, u + 0.62, 4.03, 4.18, 0.012, 0.23, rough);
    }
  }
  border(out, front, 0, 2.57, 0.22, 3.72, 0.17, gray, 'moulding', p.arc);
  band(out, front, -1.29, 1.29, 0.02, 0.14, 0.29, 0.53, gray);
  band(out, front, -1.17, 1.17, 0.13, 0.27, -0.08, 0.29, sill);
  const [x, , z] = front.P(0, 0, 0.11);
  lathe(
    out,
    'moulding',
    [x, z],
    [
      [3.96, 0.355, 0.19],
      [4.15, 0.29, 0.16],
      [4.31, 0.19, 0.14],
      [4.49, 0.1, 0.093],
    ],
    p.detail ? 10 : 5,
    gray,
  );
  if (p.detail) {
    for (const s of [-1, 1]) {
      const pts = [
        [s * 1.51, 1.39],
        [s * 1.46, 2.69],
        [s * 1.17, 3.76],
        [s * 0.84, 4.05],
        [s * 0.38, 4.08],
      ];
      for (let i = 1; i < pts.length; i++) {
        const [x, y] = pts[i - 1],
          [X2, Y] = pts[i],
          dx = X2 - x,
          dy = Y - y,
          k = 0.085 / Math.hypot(dx, dy);
        quad4(
          out,
          'moulding',
          front.P(x + dy * k, y - dx * k, 0.18),
          front.P(X2 + dy * k, Y - dx * k, 0.18),
          front.P(X2 - dy * k, Y + dx * k, 0.18),
          front.P(x - dy * k, y + dx * k, 0.18),
          gray,
        );
      }
    }
    pane(out, 'moulding', front, -0.018, 0.018, 0.36, 2.85, -0.37, rough);
  }
  pediment(out, front, p);
}

function tower(out, x, z, p) {
  const span = 1.61,
    faces = [
      [
        [x - span, z + span],
        [x + span, z + span],
      ],
      [
        [x + span, z + span],
        [x + span, z - span],
      ],
      [
        [x + span, z - span],
        [x - span, z - span],
      ],
      [
        [x - span, z - span],
        [x - span, z + span],
      ],
    ];
  for (const [i, [a, b]] of faces.entries()) {
    const f = wallFace(W(...a), W(...b)),
      l = f.length;
    wall(
      out,
      f,
      0,
      l,
      0.095,
      8.37,
      i === 2 ? [{ u: l * 0.5, w: 0.49, base: 1.72, height: 1.52, depth: 0.21, edged: false }] : [],
      p,
    );
    wall(
      out,
      f,
      0,
      l,
      8.39,
      13.28,
      [{ u: l * 0.5, w: 1.34, base: 9.03, height: 3.12, depth: 0.54, tone: dark }],
      p,
    );
    if (p.detail) {
      for (const u of [0.24, l - 0.24]) {
        band(out, f, u - 0.19, u + 0.18, 0.23, 8.29, 0.02, 0.18, mortar, 'stone');
        band(out, f, u - 0.18, u + 0.18, 8.67, 13.22, 0.02, 0.14, mortar, 'stone');
      }
      if (i !== 0) {
        const [gx, , gz] = f.P(l * 0.5, 0, -0.31);
        lathe(
          out,
          'metal',
          [gx, gz],
          [
            [9.36, 0.4, 0.4],
            [9.49, 0.39, 0.39],
            [9.86, 0.28, 0.28],
            [10.25, 0.18, 0.18],
            [10.43, 0.12, 0.12],
          ],
          8,
          color(metal, 0.75),
        );
      }
    }
  }
  B(out, 'moulding', x - 1.85, x + 1.85, 8.31, 8.78, z - 1.79, z + 1.79, gray);
  B(out, 'moulding', x - 1.78, x + 1.78, 13.14, 13.71, z - 1.78, z + 1.78, gray);
  const corners = (r, y) => [
    [x - r, y, z + r],
    [x + r, y, z + r],
    [x + r, y, z - r],
    [x - r, y, z - r],
  ];
  const rings = [
    [13.63, 1.7],
    [14.06, 1.41],
    [14.8, 1.04],
    [15.24, 0.59],
    [15.31, 0.18],
  ];
  for (let i = 1; i < rings.length; i++) {
    const [h, w] = rings[i - 1],
      [H, W] = rings[i],
      a = corners(w, h),
      b = corners(W, H);
    for (let j = 0; j < 4; j++) {
      const k = (j + 1) % 4;
      Q(out, 'plaster', a[j], a[k], b[k], b[j], i % 2 ? white : shade);
    }
  }
  const point = W(x, z);
  lathe(
    out,
    'metal',
    point,
    [
      [15.28, 0.28, 0.28],
      [15.52, 0.22, 0.22],
      [15.75, 0.35, 0.35],
      [16.07, 0.29, 0.29],
      [16.15, 0.13, 0.13],
    ],
    p.spire,
    metal,
  );
  B(out, 'metal', x - 0.023, x + 0.023, 16.09, 17.95, z - 0.025, z + 0.025, metal);
  B(out, 'metal', x - 0.31, x + 0.31, 17.5, 17.59, z - 0.025, z + 0.025, metal);
}

function ranges(out, p) {
  const native = [
    [-7.23, -20.83],
    [-7.59, -6.62],
    [-6.07, -2.83],
    [-6.4, 2.56],
    [-5.98, 28.03],
    [6.82, 27.38],
    [5.32, 2.57],
    [5.61, -3.4],
    [7.89, -5.84],
    [7.58, -20.83],
  ];
  const top = ([x, z]) => (z > 5 ? 10.18 : 11.4);
  for (let i = 0; i < native.length - 1; i++) {
    const a = native[i],
      b = native[i + 1];
    const f = wallFace(W(...a), W(...b)),
      l = f.length,
      y = Math.min(top(a), top(b));
    const slots = l > 11 ? (l > 20 ? [0.23, 0.55, 0.81] : [0.33, 0.68]) : i === 4 ? [0.48] : [];
    const openings = slots.map((t) => ({
      u: l * t,
      w: i === 4 ? 1.29 : 1.13,
      base: i === 4 ? 6.06 : 6.36,
      height: i === 4 ? 2.65 : 2.59,
      ...(i === 4 ? { mat: 'timber', tone: door } : {}),
    }));
    wall(out, f, 0, l, 0.03, y, openings, p);
    if (i === 4) {
      const u = l * 0.48;
      for (let j = 0; j < 3; j++)
        band(
          out,
          f,
          u - 0.84,
          u + 0.84,
          5.35,
          5.59 + j * 0.215,
          j === 2 ? -0.07 : 0.73 - 0.3 * j,
          1.03 - 0.3 * j,
          gray,
        );
    }
    pane(out, 'moulding', f, 0, l, y - 0.29, y, 0.083, rough);
    if (p.detail && l > 9) {
      for (const u of [l * 0.09, l * 0.91])
        band(out, f, u - 0.23, u + 0.24, 0.15, y - 0.3, 0.025, 0.16, mortar, 'stone');
    }
    // Along the rear range the wall top comes down with the eaves.
    if (a[1] < 5 !== b[1] < 5)
      quad4(
        out,
        'plaster',
        f.P(0, 10.17, 0.004),
        f.P(l, 10.17, 0.004),
        f.P(l, top(b), 0.004),
        f.P(0, top(a), 0.004),
        white,
      );
  }
  const A = [-7.34, 11.35, -20.58],
    L = [-7.68, 11.35, -6.57],
    R = [7.96, 11.35, -5.88],
    D = [7.67, 11.35, -20.58];
  const ridgeA = [0.13, 14.91, -17.05],
    ridgeB = [0.18, 14.65, -6.54];
  strips(out, L, A, ridgeA, ridgeB, 'roof', tile, p, 3);
  strips(out, D, R, ridgeB, ridgeA, 'roof', tile, p, 4);
  T(out, 'roof', D, A, ridgeA, color(tile, 0.95));
  // The wall between the towers, from the front's cornice up to the eave of the nave roof.
  Q(out, 'plaster', [4, 8.9, -20.57], [-3.95, 8.9, -20.57], [-3.95, 11.36, -20.57], [4, 11.36, -20.57], white);
  // The back gable of the front roof, over the lower roof of the rear range.
  T(out, 'plaster', L, R, ridgeB, white);
  const west1 = [-6.17, 11.28, -7.19],
    west2 = [-6.03, 10.12, 28.01];
  const east1 = [5.95, 11.28, -7.19],
    east2 = [6.92, 10.12, 27.38];
  const one = [-0.1, 14.41, -7.2],
    two = [0.46, 13.65, 24.38];
  strips(out, west2, west1, one, two, 'roof', tile, p, 5);
  strips(out, east1, east2, two, one, 'roof', tile, p, 6);
  T(out, 'roof', L, [-6.15, 11.3, -3.45], west1, tile);
  T(out, 'roof', R, east1, [5.63, 11.34, -3.38], tile);
  T(out, 'roof', west2, east2, two, color(tile, 0.93));
  T(out, 'roof', east1, west1, one, color(tile, 0.97));
}
function build(out, p) {
  ranges(out, p);
  tower(out, -5.52, -19.2, p);
  tower(out, 5.57, -19.2, p);
  facadeFront(out, p);
}
export const buildSkyline = outward((out) => build(out, cfg[0]), { maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, cfg[1]), { maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, cfg[2]));
export const buildCloseup = outward((out) => build(out, cfg[3]));
export const buildMaster = buildCloseup;
