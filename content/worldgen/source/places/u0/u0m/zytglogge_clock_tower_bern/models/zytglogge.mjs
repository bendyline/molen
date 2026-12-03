import {
  facade,
  fbox,
  lathe,
  quad4,
  rgb,
  roundArch,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from './zytglogge-fit.json' with { type: 'json' };

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_sandstone', roughness: 0.96 },
  trim: { slot: 'trim', graph: 'stone_sandstone', roughness: 0.91 },
  render: { slot: 'wall', graph: 'plaster_lime', roughness: 0.96 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.93 },
  copper: { slot: 'roof', graph: 'metal_copper', roughness: 0.83 },
  timber: { slot: 'trim', graph: 'wood_vertical', roughness: 0.88 },
  enamel: { slot: 'trim', graph: 'metal_painted', roughness: 0.84 },
  gilded: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.69 },
};
const { east, south } = site;
const W = (x, z) => east.map((v, i) => v * x + z * south[i]);
const P = (x, y, z) => {
  const [u, v] = W(x, z);
  return [u, y, v];
};
const F = facade(W(0, 0), east),
  E = facade(
    W(5.53, 0),
    south.map((x) => -x),
  ),
  V = facade(W(-5.44, 0), south);
const B = (out, slot, x, X, y, Y, z, Z, c) =>
  fbox(out, slot, F, x, X, y, Y, z, Z, c, { bottom: true });
const Q = (out, slot, a, b, c, d, col) => quad4(out, slot, P(...a), P(...b), P(...c), P(...d), col);
const face = (out, slot, f, a, b, y, Y, d, c) =>
  quad4(out, slot, f.P(a, y, d), f.P(b, y, d), f.P(b, Y, d), f.P(a, Y, d), c);

const stone = rgb('aea68b'),
  darkStone = rgb('858271'),
  bareStone = rgb('b4aa8f'),
  plaster = rgb('d0c1a4'),
  shade = rgb('706b5d');
const roof = rgb('93604b'),
  copper = rgb('589688'),
  wood = rgb('58483c'),
  dark = rgb('252b30');
const gold = rgb('dec079'),
  cream = rgb('94948f'),
  red = rgb('a45742'),
  blue = rgb('426477'),
  mural = rgb('aaa087');
const cfg = [
  { detail: 0, curve: 6, sectors: 12, courses: 1 },
  { detail: 1, curve: 10, sectors: 24, courses: 3 },
  { detail: 2, curve: 14, sectors: 36, courses: 7 },
  { detail: 3, curve: 20, sectors: 48, courses: 12 },
];
const taper = (c, s) => c.map((v) => v * s);
const blend = (a, b, s) => a.map((v, i) => v + (b[i] - v) * s);

function lowerGate(out, p) {
  const radius = 2.16,
    spring = 2.82,
    clear = 0.235,
    portalSky = 6.2;
  const arc = roundArch(radius, p.curve);
  const outward = [
    [-radius, spring],
    ...arc.slice(1, -1).map(([x, y]) => [x, spring + y]),
    [radius, spring],
  ];
  for (const [f, center] of [
    [V, -clear],
    [E, clear],
  ]) {
    face(out, 'stone', f, -5.21, center - radius - 0.49, -0.35, portalSky, 0, stone);
    face(out, 'stone', f, center + radius + 0.49, 5.15, -0.35, portalSky, 0, stone);
    const outer = roundArch(radius + 0.49, p.curve);
    for (let i = 1; i < outward.length; i++) {
      const [a, y] = outward[i - 1],
        [b, Y] = outward[i];
      const [A, h] = outer[i - 1],
        [C, H] = outer[i];
      quad4(
        out,
        'trim',
        f.P(a + center, y, 0.035),
        f.P(b + center, Y, 0.035),
        f.P(C + center, spring + H, 0.052),
        f.P(A + center, spring + h, 0.052),
        taper(bareStone, 0.94 + (0.09 * (i % 3)) / 2),
      );
      quad4(
        out,
        'stone',
        f.P(A + center, spring + h, 0),
        f.P(C + center, spring + H, 0),
        f.P(C + center, portalSky, 0),
        f.P(A + center, portalSky, 0),
        stone,
      );
    }
    for (const s of [-1, 1]) {
      const a = s * (radius + 0.49) + center,
        b = s * radius + center;
      face(out, 'trim', f, Math.min(a, b), Math.max(a, b), -0.33, spring, 0.045, bareStone);
    }
    face(out, 'stone', f, -5.21, 5.15, portalSky, 14.85, 0, stone);
    face(out, 'trim', f, -5.24, 5.18, 6.22, 6.63, 0.12, darkStone);
    for (const side of [-1, 1]) {
      const a = side * 4.16,
        b = side * 4.87;
      face(
        out,
        'trim',
        f,
        Math.min(a, b),
        Math.max(a, b),
        0.21,
        6.09,
        0.062,
        blend(shade, stone, 0.67),
      );
    }
  }
  for (let i = 1; i < outward.length; i++) {
    const [a, ya] = outward[i - 1],
      [b, yb] = outward[i];
    Q(
      out,
      'trim',
      [-5.44, ya, -clear + a],
      [5.53, ya, -clear + a],
      [5.53, yb, -clear + b],
      [-5.44, yb, -clear + b],
      shade,
    );
  }
  for (const s of [-1, 1]) {
    const z = -clear + s * radius;
    const ring = [
      [-5.44, -0.35, z],
      [-5.44, spring, z],
      [5.53, spring, z],
      [5.53, -0.35, z],
    ];
    if (s < 0) ring.reverse();
    Q(out, 'trim', ...ring, shade);
  }

  const sides = [
    [-5.55, -5.21],
    [5.59, -5.21],
    [5.53, 2.02],
    [7.26, 2.08],
    [8.02, 2.99],
    [7.78, 5.45],
    [-3.6, 5.15],
    [-5.01, 5.13],
    [-5.03, 1.88],
    [-5.39, 1.88],
  ];
  for (const [i, a] of sides.entries()) {
    const b = sides[(i + 1) % sides.length];
    if (i === 1 || i === 8 || i === 9) continue;
    Q(
      out,
      'stone',
      [b[0], -0.33, b[1]],
      [a[0], -0.33, a[1]],
      [a[0], 14.84, a[1]],
      [b[0], 14.84, b[1]],
      stone,
    );
  }
  lathe(
    out,
    'tile',
    W(6.43, 3.66),
    [
      [14.69, 1.75, 1.63],
      [15.31, 1.52, 1.36],
      [16.48, 0.7, 0.61],
      [17.16, 0.07, 0.07],
    ],
    p.detail ? 8 : 5,
    roof,
  );
  if (p.detail) {
    const fs = facade(
      W(8.06, 3.64),
      south.map((x) => -x),
    );
    for (const [u, y] of [
      [0.47, 11.0],
      [-0.57, 11.0],
      [0.05, 5.95],
    ])
      window(out, fs, u, y, 0.29, 1.17, p);
    B(out, 'trim', 6.29, 6.58, 17.0, 17.39, 3.53, 3.78, darkStone);
  }
}

function window(out, f, u, y, w, h, p) {
  face(out, 'trim', f, u - w / 2 - 0.14, u + w / 2 + 0.14, y - 0.16, y + h + 0.13, 0.05, shade);
  face(out, 'enamel', f, u - w / 2, u + w / 2, y, y + h, 0.065, blue);
  if (p.detail > 1) {
    face(out, 'timber', f, u - 0.025, u + 0.025, y, y + h, 0.082, cream);
    face(out, 'timber', f, u - w / 2, u + w / 2, y + h * 0.46, y + h * 0.46 + 0.048, 0.081, cream);
  }
}
function dialRing(out, f, x, y, d, a, b, col, sectors, slot) {
  for (let i = 0; i < sectors; i++) {
    const A = (i * Math.PI * 2) / sectors,
      C = ((i + 1) * Math.PI * 2) / sectors;
    const at = (r, t) => f.P(x + r * Math.sin(t), y + r * Math.cos(t), d);
    if (a === 0) tri(out, slot, f.P(x, y, d), at(b, C), at(b, A), col);
    else quad4(out, slot, at(a, A), at(a, C), at(b, C), at(b, A), col);
  }
}
function bar(out, f, d, a, b, width, col) {
  const [u, y] = a,
    [v, h] = b,
    dx = v - u,
    dy = h - y,
    k = (width / Math.hypot(dx, dy)) * 0.5;
  quad4(
    out,
    'gilded',
    f.P(u + dy * k, y - dx * k, d),
    f.P(v + dy * k, h - dx * k, d),
    f.P(v - dy * k, h + dx * k, d),
    f.P(u - dy * k, y + dx * k, d),
    col,
  );
}
function mainDial(out, f, x, y, r, p, west = false, astro = false) {
  const { sectors } = p;
  const base = astro ? red : west ? mural : dark;
  dialRing(out, f, x, y, 0.127, 0, r, base, sectors, 'enamel');
  dialRing(out, f, x, y, 0.13, r * 0.76, r * 0.991, west ? shade : dark, sectors, 'enamel');
  for (const v of [0.755, 1])
    dialRing(out, f, x, y, 0.136, r * (v - 0.019), r * v, gold, sectors, 'gilded');
  if (astro) {
    dialRing(out, f, x, y, 0.138, 0, r * 0.63, blue, sectors, 'enamel');
    dialRing(
      out,
      f,
      x + r * 0.09,
      y + r * 0.09,
      0.175,
      r * 0.29,
      r * 0.48,
      blue,
      sectors,
      'enamel',
    );
    dialRing(
      out,
      f,
      x + r * 0.09,
      y + r * 0.09,
      0.185,
      r * 0.465,
      r * 0.491,
      gold,
      sectors,
      'gilded',
    );
    dialRing(
      out,
      f,
      x + r * 0.09,
      y + r * 0.09,
      0.186,
      r * 0.282,
      r * 0.305,
      gold,
      sectors,
      'gilded',
    );
  }
  const numerals = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6,
      t = [Math.cos(a), -Math.sin(a)],
      n = [Math.sin(a), Math.cos(a)];
    const u = x + r * 0.866 * n[0],
      hour = y + r * 0.866 * n[1];
    const pos = (h, q) => [u + t[0] * h + n[0] * q, hour + t[1] * h + n[1] * q];
    if (p.detail < 1 || astro)
      bar(out, f, 0.15, pos(0, -r * 0.058), pos(0, r * 0.056), r * 0.035, gold);
    else
      for (const [j, l] of [...numerals[i]].entries()) {
        const k = r * 0.063 * (j - (numerals[i].length - 1) * 0.5),
          s = r * 0.049;
        const line = (l, h, u, y) =>
          bar(out, f, 0.151, pos(k + l, h), pos(k + u, y), r * 0.015, gold);
        if (l === 'I') line(0, -s, 0, s);
        if (l === 'V') {
          line(-s * 0.57, s, 0, -s);
          line(s * 0.57, s, 0, -s);
        }
        if (l === 'X') {
          line(-s * 0.51, -s, s * 0.51, s);
          line(s * 0.51, -s, -s * 0.51, s);
        }
      }
  }
  for (const [a, s, w] of [
    [0.72, 0.73, 0.045],
    [-2.18, 0.58, 0.035],
  ]) {
    const end = [x + r * s * Math.sin(a), y + r * s * Math.cos(a)];
    bar(out, f, 0.196, [x - r * 0.13 * Math.sin(a), y - r * 0.13 * Math.cos(a)], end, r * w, gold);
    if (p.detail)
      for (let i = 0; i < 8; i++) {
        const b = (i * Math.PI) / 4;
        bar(
          out,
          f,
          0.206,
          end,
          [end[0] + r * 0.073 * Math.sin(b), end[1] + r * 0.073 * Math.cos(b)],
          r * 0.012,
          gold,
        );
      }
  }
  dialRing(out, f, x, y, 0.207, 0, r * 0.071, gold, 8, 'gilded');
}
function shaft(out, p) {
  const y = 14.58,
    Y = 28.42;
  B(out, 'trim', -5.78, 5.87, 14.59, 15.36, -5.54, 5.48, darkStone);
  B(out, 'stone', -5.435, 5.525, 15.33, Y, -5.2, 5.15, stone);
  for (const [f, west] of [
    [E, false],
    [V, true],
  ]) {
    face(out, 'render', f, -3.87, 3.87, 15.37, 27.93, 0.024, west ? mural : plaster);
    if (west && p.detail) {
      for (const [a, b, c, d, C] of [
        [-3.6, -1.6, 15.87, 18.9, shade],
        [1.02, 3.36, 15.64, 19.94, red],
        [-2.9, -1.5, 24.42, 27.51, blue],
        [0.76, 2.75, 24.29, 27.48, red],
      ]) {
        quad4(
          out,
          'render',
          f.P(a, c, 0.032),
          f.P(b, c + 0.45, 0.032),
          f.P(b - 0.34, d - 0.12, 0.032),
          f.P(a + 0.32, d, 0.032),
          taper(blend(C, mural, 0.84), 0.99),
        );
      }
    }
    mainDial(out, f, 0, 22.27, 3.4, p, west);
    for (const u of [-1.43, 1.46]) if (!west) window(out, f, u, 26.67, 0.46, 0.62, p);
    for (const s of [-1, 1]) {
      const a = s * 4.11,
        b = s * 5.005;
      if (p.detail)
        for (let i = 0; i < 8; i++) {
          const h = y + 1.36 + i * 1.58;
          face(
            out,
            'trim',
            f,
            Math.min(a, b),
            Math.max(a, b),
            h,
            h + 1.17,
            0.083,
            i % 3 === 0 ? darkStone : bareStone,
          );
        }
      else face(out, 'trim', f, Math.min(a, b), Math.max(a, b), 15.35, Y, 0.044, darkStone);
    }
  }
  if (p.detail) face(out, 'render', E, -2.35, 2.35, 6.99, 14.42, 0.093, blend(blue, mural, 0.58));
  mainDial(out, E, 0.11, 10.47, 1.96, p, false, true);
  const kiosk = E.P(2.98, 0);
  const K = facade([kiosk[0], kiosk[2]], E.along);
  fbox(out, 'trim', K, -0.61, 0.61, 7.68, 13.17, 0.11, 0.89, darkStone, { bottom: true });
  face(out, 'enamel', K, -0.51, 0.51, 8.19, 12.61, 0.905, dark);
  for (let i = 0; i < (p.detail ? 3 : 1); i++) {
    const h = 8.8 + i * 1.37;
    fbox(out, 'trim', K, -0.64, 0.64, h - 0.17, h - 0.06, 0.59, 0.99, shade, { bottom: true });
    fbox(out, 'gilded', K, -0.14, 0.14, h, h + 0.56, 0.87, 1.01, gold);
  }
}
function roofRings(out, rings, p, slot, color) {
  const rect = (y, w, d) => [
    [-w, y, d],
    [w, y, d],
    [w, y, -d],
    [-w, y, -d],
  ];
  for (let i = 1; i < rings.length; i++) {
    const [y, w, d] = rings[i - 1],
      [Y, W, D] = rings[i];
    const a = rect(y, w, d),
      b = rect(Y, W, D);
    for (let j = 0; j < 4; j++) {
      const k = (j + 1) % 4;
      for (let s = 0; s < p.courses; s++) {
        const L = s / p.courses,
          R = (s + 1) / p.courses;
        Q(
          out,
          slot,
          blend(a[j], b[j], L),
          blend(a[k], b[k], L),
          blend(a[k], b[k], R),
          blend(a[j], b[j], R),
          taper(color, 0.955 + (0.09 * ((s * 33 + i * 19 + j * 43) % 91)) / 90),
        );
      }
    }
  }
}
function cap(out, p) {
  B(out, 'trim', -5.65, 5.71, 27.99, 28.3, -5.41, 5.41, shade);
  B(out, 'timber', -5.99, 6.05, 28.26, 29.35, -5.74, 5.74, wood);
  B(out, 'timber', -6.57, 6.63, 29.26, 29.61, -6.4, 6.4, wood);
  roofRings(
    out,
    [
      [29.56, 6.63, 6.47],
      [30.25, 5.23, 5.05],
      [31.36, 4.02, 3.89],
      [33.44, 2.56, 2.47],
      [35.65, 1.81, 1.78],
      [37.37, 1.53, 1.49],
    ],
    p,
    'tile',
    roof,
  );
  for (const s of [-1, 1]) {
    const G = facade(
      W(s * 3.97, 0),
      south.map((v) => -v * s),
    );
    fbox(out, 'trim', G, -0.79, 0.79, 31.06, 33.2, -0.63, 0.32, stone);
    fbox(out, 'copper', G, -0.8, 0.8, 33.1, 33.35, -0.64, 0.32, copper);
    const front = G.P(0, 0, 0.32);
    window(out, facade([front[0], front[2]], G.along), 0, 31.35, 0.89, 1.38, p);
  }
  B(out, 'copper', -1.59, 1.59, 37.24, 38.12, -1.56, 1.56, copper);
  for (const x of [-1.3, 1.3])
    for (const z of [-1.25, 1.25])
      B(out, 'timber', x - 0.18, x + 0.18, 38.07, 41.72, z - 0.18, z + 0.18, wood);
  lathe(
    out,
    'gilded',
    W(0.04, 0.03),
    [
      [38.55, 0.73, 0.73],
      [38.71, 0.65, 0.65],
      [39.31, 0.5, 0.5],
      [39.62, 0.28, 0.28],
    ],
    p.detail ? 12 : 6,
    taper(gold, 0.69),
  );
  if (p.detail) {
    B(out, 'gilded', 0.69, 0.92, 38.37, 39.66, -0.67, -0.5, gold);
    lathe(
      out,
      'gilded',
      W(0.78, -0.58),
      [
        [39.6, 0.16, 0.16],
        [39.85, 0.12, 0.12],
      ],
      7,
      gold,
    );
    for (const s of [-1, 1])
      window(
        out,
        facade(
          W(s * 5.87, 0),
          south.map((v) => -v * s),
        ),
        2.1,
        28.49,
        0.87,
        0.47,
        p,
      );
  }
  roofRings(
    out,
    [
      [41.62, 1.78, 1.75],
      [42.46, 1.51, 1.47],
      [45.52, 0.99, 0.97],
      [51.62, 0.33, 0.31],
      [53.62, 0.074, 0.074],
    ],
    p,
    'copper',
    copper,
  );
  lathe(
    out,
    'gilded',
    W(0, 0),
    [
      [53.49, 0.05, 0.05],
      [53.6, 0.19, 0.19],
      [53.82, 0.08, 0.08],
    ],
    8,
    gold,
  );
  B(out, 'enamel', -0.02, 0.02, 53.74, 54.5, -0.025, 0.025, dark);
  B(out, 'enamel', -0.27, 0.24, 54.31, 54.36, -0.024, 0.024, dark);
}
function build(out, p) {
  lowerGate(out, p);
  shaft(out, p);
  cap(out, p);
}
export const buildSkyline = (out) => build(out, cfg[0]);
export const buildDistrict = (out) => build(out, cfg[1]);
export const buildStreet = (out) => build(out, cfg[2]);
export const buildCloseup = (out) => build(out, cfg[3]);
export const buildMaster = buildCloseup;
