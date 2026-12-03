import {
  facade,
  fbox,
  lathe,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from './blizne-fit.json' with { type: 'json' };

export const surfaces = {
  roof: { slot: 'roof', graph: 'shingle_cedar', roughness: 0.96 },
  log: { slot: 'wall', graph: 'wood_log', roughness: 0.96 },
  siding: { slot: 'wall', graph: 'shingle_cedar', roughness: 0.93 },
  board: { slot: 'trim', graph: 'wood_vertical', roughness: 0.92 },
  stone: { slot: 'foundation', graph: 'stone_granite', roughness: 0.98 },
  copper: { slot: 'trim', graph: 'metal_copper', roughness: 0.83 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.82 },
};
const { east, south } = site;
const W = (x, z) => east.map((v, i) => v * x + south[i] * z);
const P = (x, y, z) => {
  const [u, v] = W(x, z);
  return [u, y, v];
};
const frame = facade([0, 0], east);
const box = (out, slot, x, X, y, Y, z, Z, c, bottom = false) =>
  fbox(out, slot, frame, x, X, y, Y, z, Z, c, { bottom });
const q = (out, slot, a, b, c, d, clr) => quad4(out, slot, P(...a), P(...b), P(...c), P(...d), clr);
const tri3 = (out, slot, a, b, c, clr) => tri(out, slot, P(...a), P(...b), P(...c), clr);
const tint = (c, s) => c.map((v) => v * s),
  mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const roof = rgb('636360'),
  clad = rgb('bc9a76'),
  log = rgb('c2a382'),
  deep = rgb('57483a'),
  boards = rgb('9a7c5f');
const stone = rgb('9a9281'),
  moss = rgb('6f735d'),
  metal = rgb('57594f'),
  iron = rgb('4c5049');
const layers = [
  { courses: 0, detail: 0 },
  { courses: 4, detail: 1 },
  { courses: 10, detail: 2 },
  { courses: 18, detail: 3 },
];

function tiled(out, a, b, c, d, base, n, seed = 1) {
  if (!n) {
    q(out, 'roof', a, b, c, d, base);
    return;
  }
  for (let i = 0; i < n; i++) {
    const A = mix(a, d, i / n),
      B = mix(b, c, i / n),
      C = mix(b, c, (i + 1) / n),
      D = mix(a, d, (i + 1) / n);
    const width = Math.hypot(...B.map((v, j) => v - A[j]));
    const parts = n > 14 ? Math.ceil(width / 0.43) : n > 8 ? Math.ceil(width / 0.83) : 1;
    const shift = (i % 2) * 0.48;
    for (let j = 0; j < parts; j++) {
      const l = j ? (j + shift) / parts : 0,
        r = j + 1 < parts ? (j + 1 + shift) / parts : 1;
      const varied = 0.91 + (0.17 * ((i * 173 + j * 421 + seed * 321) % 997)) / 996;
      q(out, 'roof', mix(A, B, l), mix(A, B, r), mix(D, C, r), mix(D, C, l), tint(base, varied));
    }
  }
}
const rect = (x, z, y, w, d) => [
  [x - w, y, z + d],
  [x + w, y, z + d],
  [x + w, y, z - d],
  [x - w, y, z - d],
];
function wrap(out, slot, base, top, c, rows = 0) {
  for (let i = 0; i < base.length; i++) {
    const j = (i + 1) % base.length;
    if (slot === 'roof') tiled(out, base[i], base[j], top[j], top[i], c, rows, i);
    else q(out, slot, base[i], base[j], top[j], top[i], c);
  }
}
const ground = (x, z) => 1.16 + 0.079 * x - 0.019 * z;

function panel(out, slot, F, a, b, y, Y, d, c) {
  if (b - a > 0.001 && Y - y > 0.001)
    quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), c);
}
function elevation(out, F, L, R, startHeight, endHeight, top, windows, cfg) {
  const floor = (u) => startHeight + ((endHeight - startHeight) * (u - L)) / (R - L);
  const wall = (a, b, y, Y) => {
    if (b - a < 0.001) return;
    quad4(
      out,
      'log',
      F.P(a, Math.max(floor(a), y)),
      F.P(b, Math.max(floor(b), y)),
      F.P(b, Y),
      F.P(a, Y),
      log,
    );
  };
  let last = L;
  for (const [u, U, y, Y] of windows) {
    wall(last, u, -10, top);
    wall(u, U, -10, y);
    wall(u, U, Y, top);
    panel(out, 'board', F, u, U, y, Y, -0.19, deep);
    if (cfg.detail) {
      for (const x of [u, U])
        fbox(out, 'board', F, x - 0.055, x + 0.055, y - 0.043, Y + 0.04, -0.19, 0.02, boards);
      for (const h of [y, Y])
        fbox(out, 'board', F, u, U, h - 0.04, h + 0.035, -0.17, 0.032, boards);
      if (Y - y < 2.35) {
        for (const k of [0.33, 0.67])
          panel(
            out,
            'board',
            F,
            u + (U - u) * k - 0.024,
            u + (U - u) * k + 0.024,
            y,
            Y,
            -0.15,
            clad,
          );
        for (const k of [0.25, 0.5, 0.75])
          panel(
            out,
            'board',
            F,
            u,
            U,
            y + (Y - y) * k - 0.023,
            y + (Y - y) * k + 0.023,
            -0.145,
            clad,
          );
      }
    }
    last = U;
  }
  wall(last, R, -10, top);
  quad4(
    out,
    'stone',
    F.P(L, startHeight - 0.64, 0.03),
    F.P(R, endHeight - 0.64, 0.03),
    F.P(R, endHeight, 0.03),
    F.P(L, startHeight, 0.03),
    stone,
  );
}

function church(out, cfg) {
  const nave = facade(W(0, 5.17), east),
    n = facade(
      W(0, -4.94),
      east.map((v) => -v),
    );
  elevation(
    out,
    nave,
    -5.85,
    4.55,
    0.76,
    1.53,
    8.514,
    [
      [-4.48, -3.44, 4.67, 6.83],
      [2.75, 3.72, 4.7, 6.81],
    ],
    cfg,
  );
  elevation(out, n, -4.63, 5.85, 1.81, 0.88, 8.41, [], cfg);
  box(out, 'log', -5.85, -5.75, 0.53, 8.6, -4.92, 5.15, log);
  const A = [-5.96, 7.83, 5.61],
    S = [4.62, 7.83, 5.64],
    B = [12.29, 7.98, 3.67],
    C = [14.03, 7.99, 1.75],
    D = [14.11, 7.97, -1.92];
  const E = [12.04, 7.94, -4.01],
    N = [4.59, 7.82, -5.32],
    F = [-5.94, 7.82, -5.32];
  const L = [-5.79, 16.27, 0.15],
    K = [4.56, 16.27, 0.15],
    R = [12.97, 16.27, 0.15];
  const planes = [
    [S, B, R],
    [S, R, K],
    [B, C, R],
    [C, D, R],
    [D, E, R],
    [E, N, K],
    [E, K, R],
  ];
  const roofY = ([x, z]) => {
    for (const [[a, y, b], [c, Y, d], [e, h, f]] of planes) {
      const det = (d - f) * (a - e) + (e - c) * (b - f);
      const u = ((d - f) * (x - e) + (e - c) * (z - f)) / det,
        v = ((f - b) * (x - e) + (a - e) * (z - f)) / det;
      if (Math.min(u, v, 1 - u - v) > -0.01) return y * u + Y * v + h * (1 - u - v) - 0.007;
    }
    return 8.52;
  };
  const ring = [
    [4.54, 5.17],
    [4.54, 3.36],
    [12.24, 3.24],
    [13.84, 1.29],
    [13.92, -1.87],
    [12.21, -3.73],
    [4.53, -3.72],
  ];
  for (const [i, a] of ring.entries()) {
    const b = ring[(i + 1) % ring.length],
      face = wallFace(W(...a), W(...b)),
      len = face.length;
    const openings = i === 1 || i === 3 ? [[len * 0.45 - 0.42, len * 0.45 + 0.42, 4.45, 6.39]] : [];
    elevation(out, face, 0, len, ground(...a) + 0.24, ground(...b) + 0.24, 7.58, openings, cfg);
    q(
      out,
      'log',
      [a[0], 7.58, a[1]],
      [b[0], 7.58, b[1]],
      [b[0], roofY(b), b[1]],
      [a[0], roofY(a), a[1]],
      clad,
    );
  }
  tiled(out, A, S, K, L, roof, cfg.courses, 2);
  tiled(out, S, B, R, K, roof, cfg.courses, 3);
  tri3(out, 'roof', B, C, R, roof);
  tri3(out, 'roof', C, D, R, roof);
  tri3(out, 'roof', D, E, R, roof);
  tiled(out, E, N, K, R, roof, cfg.courses, 4);
  tiled(out, N, F, L, K, roof, cfg.courses, 5);
  tri3(out, 'board', F, A, L, boards);
  if (cfg.detail) box(out, 'roof', -5.8, 12.9, 16.23, 16.36, 0.07, 0.23, roof);
}

function annex(out, x, X, z, Z, base, eave, ridge, cfg, window) {
  const southFace = facade(W(0, Z), east),
    northFace = facade(
      W(0, z),
      east.map((v) => -v),
    );
  elevation(
    out,
    southFace,
    x,
    X,
    base,
    base + 0.12,
    eave,
    window && Z > 0 ? [[0.25, 1.63, base + 0.14, eave - 0.51]] : [],
    cfg,
  );
  elevation(
    out,
    northFace,
    -X,
    -x,
    base + 0.12,
    base,
    eave,
    window && z < 0 ? [[-7.9, -6.7, base + 0.85, eave - 0.55]] : [],
    cfg,
  );
  box(out, 'log', x, x + 0.13, base, eave, z, Z, log);
  box(out, 'log', X - 0.13, X, base, eave, z, Z, log);
  const half = (z + Z) / 2,
    mid = (x + X) / 2;
  tiled(
    out,
    [x - 0.29, eave, Z + 0.31],
    [X + 0.29, eave, Z + 0.31],
    [X - 0.81, ridge, half],
    [x + 0.85, ridge, half],
    moss,
    cfg.detail * 2 + 1,
    3,
  );
  tiled(
    out,
    [X + 0.29, eave, z - 0.31],
    [x - 0.29, eave, z - 0.31],
    [x + 0.85, ridge, half],
    [X - 0.81, ridge, half],
    moss,
    cfg.detail * 2 + 1,
    4,
  );
  tri3(
    out,
    'roof',
    [x - 0.29, eave, z - 0.31],
    [x - 0.29, eave, Z + 0.31],
    [x + 0.85, ridge, half],
    moss,
  );
  tri3(
    out,
    'roof',
    [X + 0.29, eave, Z + 0.31],
    [X + 0.29, eave, z - 0.31],
    [X - 0.81, ridge, half],
    moss,
  );
  if (Z > 0)
    box(out, 'board', mid - 0.59, mid + 0.59, base + 0.12, eave - 0.58, Z + 0.008, Z + 0.028, deep);
}

function lantern(out, x, z, y, scale, cfg) {
  const n = cfg.detail ? 8 : 6,
    r = (h, s) => [y + h * scale, s * scale, s * scale];
  lathe(
    out,
    'copper',
    W(x, z),
    [
      [0, 0.58],
      [0.14, 0.7],
      [0.3, 0.48],
      [0.68, 0.43],
      [0.77, 0.57],
      [0.88, 0.58],
      [0.96, 0.44],
    ].map(([h, s]) => r(h, s)),
    n,
    metal,
  );
  for (let i = 0; i < n; i++) {
    const a = (i * Math.PI * 2) / n,
      u = x + Math.cos(a) * 0.37 * scale,
      v = z + Math.sin(a) * 0.37 * scale,
      w = 0.058 * scale;
    if (cfg.detail)
      box(out, 'copper', u - w, u + w, y + 0.92 * scale, y + 1.52 * scale, v - w, v + w, metal);
    else
      q(
        out,
        'copper',
        [u - w, y + 0.92 * scale, v],
        [u + w, y + 0.92 * scale, v],
        [u + w, y + 1.52 * scale, v],
        [u - w, y + 1.52 * scale, v],
        metal,
      );
  }
  lathe(
    out,
    'copper',
    W(x, z),
    [
      [1.5, 0.54],
      [1.64, 0.58],
      [1.78, 0.43],
      [2.01, 0.25],
      [2.2, 0.055],
    ].map(([h, s]) => r(h, s)),
    n,
    metal,
  );
  box(
    out,
    'iron',
    x - 0.024,
    x + 0.024,
    y + 2.16 * scale,
    y + 2.96 * scale,
    z - 0.021,
    z + 0.021,
    iron,
  );
  box(
    out,
    'iron',
    x - 0.2 * scale,
    x + 0.2 * scale,
    y + 2.59 * scale,
    y + 2.65 * scale,
    z - 0.02,
    z + 0.02,
    iron,
  );
}

function west(out, cfg) {
  const x = -10.21,
    z = 0.31;
  const low = rect(x, z, 2.45, 4.38, 4.53),
    high = rect(x, z, 11.84, 2.37, 2.53);
  wrap(out, 'log', rect(x, z, -0.28, 4.25, 4.34), low, deep);
  wrap(out, 'roof', low, high, roof, cfg.courses);
  box(out, 'board', x - 2.68, x + 2.68, 11.74, 11.93, z - 2.78, z + 2.78, deep, true);
  const crown = rect(x, z, 14.68, 2.66, 2.74);
  for (const [i, a] of crown.entries()) {
    const b = crown[(i + 1) % 4],
      F = wallFace(W(a[0], a[2]), W(b[0], b[2])),
      l = F.length;
    let start = 0;
    for (const k of [0.3, 0.7]) {
      const u = l * k - 0.17,
        U = u + 0.34;
      panel(out, 'board', F, start, u, 11.91, 14.68, 0, boards);
      panel(out, 'board', F, u, U, 11.91, 13.15, 0, boards);
      panel(out, 'board', F, u, U, 13.8, 14.68, 0, boards);
      panel(out, 'board', F, u, U, 13.15, 13.8, -0.13, deep);
      for (const j of [u, U]) {
        quad4(
          out,
          'board',
          F.P(j, 13.15, 0),
          F.P(j, 13.15, -0.13),
          F.P(j, 13.8, -0.13),
          F.P(j, 13.8, 0),
          deep,
        );
      }
      for (const h of [13.15, 13.8]) {
        quad4(out, 'board', F.P(u, h, 0), F.P(U, h, 0), F.P(U, h, -0.13), F.P(u, h, -0.13), deep);
      }
      start = U;
    }
    panel(out, 'board', F, start, l, 11.91, 14.68, 0, boards);
  }
  box(out, 'board', x - 2.91, x + 2.91, 14.6, 14.78, z - 2.98, z + 2.98, deep, true);
  const rings = [
    [14.73, 2.95],
    [15.1, 2.6],
    [15.72, 1.82],
    [16.37, 1.08],
    [16.55, 0.66],
  ];
  for (let i = 1; i < rings.length; i++) {
    const [y, a] = rings[i - 1],
      [Y, b] = rings[i];
    wrap(out, 'roof', rect(x, z, y, a, a * 1.022), rect(x, z, Y, b, b), roof, cfg.detail);
  }
  lantern(out, x, z, 16.52, 1.02, cfg);
  const entry = facade(W(-14.67, 0.4), south);
  fbox(out, 'board', entry, -0.71, 0.71, 0.15, 2.2, -0.16, 0.031, deep);
  fbox(out, 'stone', entry, -0.83, 0.83, -0.35, 0.19, -0.01, 0.55, stone);
}

function build(out, cfg) {
  church(out, cfg);
  west(out, cfg);
  annex(out, 3.57, 10.77, -8.82, -3.77, 1.71, 5.69, 6.46, cfg, true);
  annex(out, -2.31, 4.05, 4.93, 9.49, 1.06, 4.18, 5.11, cfg, true);
  lathe(
    out,
    'board',
    W(2.18, 1.03),
    [
      [14.75, 0.46, 0.46],
      [16.92, 0.49, 0.49],
      [16.96, 0.54, 0.54],
    ],
    cfg.detail ? 8 : 6,
    clad,
  );
  lantern(out, 2.18, 1.03, 16.91, 0.88, cfg);
}
export const buildSkyline = (out) => build(out, layers[0]);
export const buildDistrict = (out) => build(out, layers[1]);
export const buildStreet = (out) => build(out, layers[2]);
export const buildCloseup = (out) => build(out, layers[3]);
export const buildMaster = buildCloseup;
