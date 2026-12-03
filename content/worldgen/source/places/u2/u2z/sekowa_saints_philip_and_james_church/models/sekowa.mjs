import {
  facade,
  fbox,
  lathe,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from './sekowa-fit.json' with { type: 'json' };

export const surfaces = {
  roof: { slot: 'roof', graph: 'shingle_cedar', roughness: 0.96 },
  timber: { slot: 'trim', graph: 'wood_vertical', roughness: 0.94 },
  log: { slot: 'wall', graph: 'wood_log', roughness: 0.97 },
  stone: { slot: 'foundation', graph: 'stone_granite', roughness: 0.98 },
  copper: { slot: 'trim', graph: 'metal_copper', roughness: 0.79 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.81 },
};
const { east, south } = site;
const W = (x, z) => east.map((v, i) => v * x + south[i] * z);
const P = (x, y, z) => {
  const [u, v] = W(x, z);
  return [u, y, v];
};
const F = facade([0, 0], east);
const box = (out, slot, u, U, y, Y, v, V, c, bottom = false) =>
  fbox(out, slot, F, u, U, y, Y, v, V, c, { bottom });
const Q = (out, slot, a, b, c, d, clr) => quad4(out, slot, P(...a), P(...b), P(...c), P(...d), clr);
const T = (out, slot, a, b, c, clr) => tri(out, slot, P(...a), P(...b), P(...c), clr);
const tone = (c, t) => c.map((v) => v * t),
  mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const grain = (i, j) => ((169 + i * 257 + j * 589) % 997) / 997;
const cedar = rgb('746660'),
  moss = rgb('746a4e'),
  tan = rgb('b69976'),
  dead = rgb('5c4532'),
  wood = rgb('72563e');
const stone = rgb('a39b85'),
  iron = rgb('4a5048'),
  metal = rgb('5d7267'),
  shadow = rgb('3b4540');
const profiles = [
  { courses: 0, detail: 0 },
  { courses: 5, detail: 1 },
  { courses: 10, detail: 2 },
  { courses: 18, detail: 3 },
];

function roofPanel(out, a, b, c, d, base, rows, key = 0) {
  if (!rows) {
    Q(out, 'roof', a, b, c, d, base);
    return;
  }
  for (let i = 0; i < rows; i++) {
    const t = i / rows,
      T = (i + 1) / rows,
      A = mix(a, d, t),
      B = mix(b, c, t),
      C = mix(b, c, T),
      D = mix(a, d, T);
    const span = Math.hypot(...B.map((v, j) => v - A[j]));
    const n = rows > 16 ? Math.ceil(span / 0.37) : rows > 8 ? Math.ceil(span / 0.74) : 1;
    const s = 0.48 * (i % 2);
    for (let j = 0; j < n; j++) {
      const u = j ? (j + s) / n : 0,
        v = j + 1 < n ? (j + 1 + s) / n : 1;
      Q(
        out,
        'roof',
        mix(A, B, u),
        mix(A, B, v),
        mix(D, C, v),
        mix(D, C, u),
        tone(base, 0.9 + 0.18 * grain(i * 79 + j, key)),
      );
    }
  }
}
const rect = (x, z, y, a, b = a) => [
  [x - a, y, z + b],
  [x + a, y, z + b],
  [x + a, y, z - b],
  [x - a, y, z - b],
];
function wrap(out, slot, lo, hi, color, rows = 0) {
  for (let i = 0; i < lo.length; i++) {
    const j = (i + 1) % lo.length;
    if (slot === 'roof') roofPanel(out, lo[i], lo[j], hi[j], hi[i], color, rows, i);
    else Q(out, slot, lo[i], lo[j], hi[j], hi[i], color);
  }
}

function pane(out, a, b, c, d, detail) {
  const y0 = a[1],
    y1 = d[1],
    v = Math.min(a[2], d[2]) - 0.12;
  const left = a[0] + 0.033,
    right = b[0] - 0.033;
  Q(out, 'timber', [left, y0, v], [right, y0, v], [right, y1, v], [left, y1, v], shadow);
  Q(out, 'timber', a, [left, y0, v], [left, y1, v], d, wood);
  Q(out, 'timber', [right, y0, v], b, c, [right, y1, v], wood);
  Q(out, 'timber', d, [left, y1, v], [right, y1, v], c, wood);
  Q(out, 'timber', [left, y0, v], a, b, [right, y0, v], tan);
  if (!detail) return;
  const lines = right - left > 1.7 ? 8 : 4;
  for (let i = 0; i <= lines; i++) {
    const u = left + ((right - left) * i) / lines;
    Q(
      out,
      'timber',
      [u - 0.018, y0, v + 0.01],
      [u + 0.018, y0, v + 0.01],
      [u + 0.018, y1, v + 0.01],
      [u - 0.018, y1, v + 0.01],
      tan,
    );
  }
  for (let i = 0; i <= 3; i++) {
    const h = y0 + ((y1 - y0) * i) / 3;
    Q(
      out,
      'timber',
      [left, h - 0.019, v + 0.012],
      [right, h - 0.019, v + 0.012],
      [right, h + 0.019, v + 0.012],
      [left, h + 0.019, v + 0.012],
      tan,
    );
  }
}

function perimeter(out, cfg) {
  const outline = site.axesOutline.slice().reverse();
  const top = ([x, z]) => [x * 0.87, z < 0 ? 6.52 : 6.17, z * (z < 0 ? 0.5 : 0.6)];
  for (const [i, a] of outline.entries()) {
    const b = outline[(i + 1) % outline.length];
    const A = [a[0], 2.1, a[1]],
      B = [b[0], 2.1, b[1]],
      C = top(b),
      D = top(a);
    const southEave = a[1] > 6.6 && b[1] > 6.6;
    const span = (u, v) => mix(mix(A, B, u), mix(D, C, u), v);
    const patch = (u, U, v, V) =>
      roofPanel(out, span(u, v), span(U, v), span(U, V), span(u, V), moss, cfg.courses, i + 7);
    if (southEave) {
      let start = 0;
      for (const [u, U] of [
        [0.5, 0.63],
        [0.835, 0.904],
      ]) {
        patch(start, u, 0, 1);
        patch(u, U, 0, 0.655);
        patch(u, U, 0.93, 1);
        pane(out, span(u, 0.655), span(U, 0.655), span(U, 0.93), span(u, 0.93), cfg.detail);
        start = U;
      }
      patch(start, 1, 0, 1);
    } else patch(0, 1, 0, 1);
    const face = wallFace(W(...a), W(...b)),
      L = face.length;
    const n = cfg.detail ? Math.max(1, Math.round(L / 2.0)) : Math.max(1, Math.round(L / 3.0));
    const fascia0 = mix(A, D, 0.014),
      fascia1 = mix(B, C, 0.014);
    Q(out, 'timber', A, B, [fascia1[0], 2.03, fascia1[2]], [fascia0[0], 2.03, fascia0[2]], dead);
    for (let j = 0; j < n; j++) {
      const u = ((j + 0.17) * L) / n;
      if (cfg.detail) {
        fbox(out, 'timber', face, u - 0.086, u + 0.086, 0.017, 2.13, -0.26, -0.09, wood);
        fbox(out, 'stone', face, u - 0.145, u + 0.145, -0.37, 0.035, -0.3, -0.03, stone);
        const p = (x, y) => face.P(x, y, -0.08);
        quad4(
          out,
          'timber',
          p(u + 0.08, 1.58),
          p(u + 0.48, 1.99),
          p(u + 0.45, 2.09),
          p(u + 0.06, 1.74),
          dead,
        );
      } else {
        quad4(
          out,
          'timber',
          face.P(u - 0.08, 0.01, -0.1),
          face.P(u + 0.08, 0.01, -0.1),
          face.P(u + 0.08, 2.13, -0.1),
          face.P(u - 0.08, 2.13, -0.1),
          wood,
        );
      }
    }
  }
}

function innerChurch(out, cfg) {
  const L = [-7.33, 14.09, 0.15],
    R = [11.22, 14.46, 0.15];
  const A = [-7.49, 6.3, 3.99],
    B = [9.8, 6.3, 3.96],
    C = [12.81, 6.38, 2.7],
    D = [13.04, 6.38, -0.23];
  const E = [12.02, 6.36, -3.45],
    G = [-7.52, 6.29, -3.99];
  const roof = [
    [A, B, R],
    [A, R, L],
    [B, C, R],
    [C, D, R],
    [D, E, R],
    [E, G, L],
    [E, L, R],
  ];
  const roofHeight = ([u, v]) => {
    for (const [[a, y, b], [c, Y, d], [e, h, f]] of roof) {
      const area = (d - f) * (a - e) + (e - c) * (b - f);
      const p = ((d - f) * (u - e) + (e - c) * (v - f)) / area,
        q = ((f - b) * (u - e) + (a - e) * (v - f)) / area;
      if (Math.min(p, q, 1 - p - q) > -0.008) return y * p + Y * q + h * (1 - p - q) - 0.01;
    }
    return 6.48;
  };
  const shell = [
    [-10.35, 3.08],
    [-7.41, 3.08],
    [5.64, 3.08],
    [10.62, 3.13],
    [11.74, 1.74],
    [11.87, -1.5],
    [10.31, -3.08],
    [5.72, -3.29],
    [-7.45, -3.16],
    [-10.32, -3.16],
  ];
  wrap(
    out,
    'stone',
    shell.map(([x, z]) => [x, -0.52, z]),
    shell.map(([x, z]) => [x, 0.28, z]),
    stone,
  );
  wrap(
    out,
    'log',
    shell.map(([x, z]) => [x, 0.27, z]),
    shell.map(([x, z]) => [x, roofHeight([x, z]), z]),
    dead,
  );
  if (cfg.detail) {
    const wall = facade(W(0, 3.12), east);
    fbox(out, 'timber', wall, -2.59, -1.24, 0.24, 2.15, -0.13, 0.031, wood);
    fbox(out, 'stone', wall, -2.69, -1.15, -0.31, 0.23, -0.05, 0.34, stone);
  }
  roofPanel(out, A, B, R, L, cedar, cfg.courses, 2);
  T(out, 'roof', B, C, R, tone(cedar, 0.98));
  T(out, 'roof', C, D, R, cedar);
  T(out, 'roof', D, E, R, tone(cedar, 0.96));
  roofPanel(out, E, G, L, R, cedar, cfg.courses, 3);
  T(out, 'log', G, A, L, dead);
  Q(out, 'timber', A, B, [9.8, 6.21, 3.87], [-7.49, 6.21, 3.87], wood);
  if (cfg.detail) box(out, 'roof', -7.29, 11.3, 14.052, 14.15, 0.1, 0.2, cedar);
}

function lantern(out, x, z, base, scale, cfg, metalClad) {
  const n = cfg.detail ? 8 : 6;
  const ring = (y, r) => [base + y * scale, r * scale, r * scale];
  lathe(
    out,
    'copper',
    W(x, z),
    [
      [0, 0.56],
      [0.15, 0.62],
      [0.25, 0.53],
      [0.39, 0.37],
    ].map(([y, r]) => ring(y, r)),
    n,
    metal,
  );
  for (let i = 0; i < n; i++) {
    const t = (2 * Math.PI * i) / n,
      u = x + Math.cos(t) * 0.34 * scale,
      v = z + Math.sin(t) * 0.34 * scale;
    const h = 0.055 * scale,
      slot = metalClad ? 'copper' : 'timber',
      color = metalClad ? metal : tan;
    if (cfg.detail)
      box(out, slot, u - h, u + h, base + 0.35 * scale, base + 1.53 * scale, v - h, v + h, color);
    else
      Q(
        out,
        slot,
        [u - h, base + 0.35 * scale, v],
        [u + h, base + 0.35 * scale, v],
        [u + h, base + 1.53 * scale, v],
        [u - h, base + 1.53 * scale, v],
        color,
      );
  }
  lathe(
    out,
    'copper',
    W(x, z),
    [
      [1.48, 0.49],
      [1.58, 0.54],
      [1.8, 0.4],
      [2.06, 0.22],
      [2.18, 0.055],
    ].map(([y, r]) => ring(y, r)),
    n,
    metal,
  );
  const y = base + 2.15 * scale;
  box(out, 'iron', x - 0.025, x + 0.025, y, y + 0.76 * scale, z - 0.022, z + 0.022, iron);
  box(
    out,
    'iron',
    x - 0.18 * scale,
    x + 0.18 * scale,
    y + 0.43 * scale,
    y + 0.49 * scale,
    z - 0.024,
    z + 0.024,
    iron,
  );
}

function westTower(out, cfg) {
  const [x, z] = site.tower.centerXZ;
  wrap(out, 'roof', rect(x, z, 4.51, 3.45, 3.67), rect(x, z, 7.86, 2.23, 2.52), cedar, cfg.courses);
  roofPanel(
    out,
    [-7.55, 6.19, -3.54],
    [-11.79, 6.19, -3.37],
    [-11.66, 6.42, -1.79],
    [-7.47, 6.42, -1.87],
    moss,
    cfg.detail ? 3 : 0,
    9,
  );
  box(out, 'log', -11.91, -11.75, -0.38, 5.05, -2.64, 2.69, dead);
  box(out, 'timber', x - 2.63, x + 2.63, 7.75, 7.92, z - 2.72, z + 2.72, dead, true);
  const upper = rect(x, z, 10.37, 2.62, 2.68);
  for (let i = 0; i < 4; i++) {
    const a = upper[i],
      b = upper[(i + 1) % 4],
      face = wallFace(W(a[0], a[2]), W(b[0], b[2]));
    function panel(u, U, y, Y, d, c) {
      quad4(out, 'timber', face.P(u, y, d), face.P(U, y, d), face.P(U, Y, d), face.P(u, Y, d), c);
    }
    let next = 0;
    for (const f of [0.32, 0.69]) {
      const u = f * face.length - 0.11,
        U = u + 0.22;
      panel(next, u, 7.91, 10.38, 0, tan);
      panel(u, U, 7.91, 9.04, 0, tan);
      panel(u, U, 9.39, 10.38, 0, tan);
      panel(u, U, 9.04, 9.39, -0.13, dead);
      next = U;
    }
    panel(next, face.length, 7.91, 10.38, 0, tan);
  }
  box(out, 'timber', x - 2.81, x + 2.81, 10.3, 10.48, z - 2.85, z + 2.85, dead, true);
  const rings = [
    [10.42, 2.81],
    [10.67, 2.57],
    [11.07, 2.15],
    [11.48, 1.47],
    [11.7, 0.67],
    [11.73, 0.59],
  ];
  const r = cfg.detail ? rings : rings.filter((_, i) => [0, 2, 4, 5].includes(i));
  for (let j = 1; j < r.length; j++) {
    const [y, a] = r[j - 1],
      [Y, A] = r[j];
    wrap(out, 'roof', rect(x, z, y, a), rect(x, z, Y, A), tone(cedar, 0.93), cfg.detail);
  }
  lantern(out, x, z, 11.69, 0.91, cfg, false);
  const entry = facade(W(-11.94, 0.17), south);
  fbox(out, 'timber', entry, -0.72, 0.72, 0.27, 2.15, -0.17, 0.023, wood);
  if (cfg.detail)
    for (const u of [-0.75, 0.61])
      fbox(out, 'timber', entry, u, u + 0.13, 0.21, 2.21, -0.041, 0.09, tan);
  fbox(out, 'stone', entry, -0.84, 0.84, -0.25, 0.27, 0.05, 0.52, stone);
}

function build(out, cfg) {
  perimeter(out, cfg);
  innerChurch(out, cfg);
  westTower(out, cfg);
  const [x, z] = [1.65, 1.35];
  lathe(
    out,
    'timber',
    W(x, z),
    [
      [11.11, 0.48, 0.48],
      [13.81, 0.48, 0.48],
      [13.87, 0.56, 0.56],
    ],
    cfg.detail ? 8 : 6,
    tan,
  );
  lantern(out, x, z, 13.82, 0.9, cfg, true);
}
export const buildSkyline = (out) => build(out, profiles[0]);
export const buildDistrict = (out) => build(out, profiles[1]);
export const buildStreet = (out) => build(out, profiles[2]);
export const buildCloseup = (out) => build(out, profiles[3]);
export const buildMaster = buildCloseup;
