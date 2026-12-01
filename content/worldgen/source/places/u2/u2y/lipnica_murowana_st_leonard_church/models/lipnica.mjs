import {
  facade,
  fbox,
  lathe,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from './lipnica-fit.json' with { type: 'json' };

export const surfaces = {
  roof: { slot: 'roof', graph: 'shingle_cedar', roughness: 0.97 },
  log: { slot: 'wall', graph: 'wood_log', roughness: 0.97 },
  board: { slot: 'trim', graph: 'wood_vertical', roughness: 0.95 },
  stone: { slot: 'foundation', graph: 'stone_granite', roughness: 0.97 },
  copper: { slot: 'trim', graph: 'metal_copper', roughness: 0.84 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.81 },
};
const { east, south } = site;
const W = (x, z) => east.map((v, i) => v * x + south[i] * z);
const P = (x, y, z) => {
  const [u, v] = W(x, z);
  return [u, y, v];
};
const F = facade([0, 0], east);
const box = (out, slot, u, U, y, Y, v, V, c) => fbox(out, slot, F, u, U, y, Y, v, V, c);
const q = (out, slot, a, b, c, d, clr) => quad4(out, slot, P(...a), P(...b), P(...c), P(...d), clr);
const t = (out, slot, a, b, c, clr) => tri(out, slot, P(...a), P(...b), P(...c), clr);
const tint = (c, f) => c.map((v) => v * f),
  mix = (a, b, f) => a.map((v, i) => v + (b[i] - v) * f);
const grey = rgb('686269'),
  shingle = rgb('6d6258'),
  logs = rgb('766052'),
  aged = rgb('80685b'),
  wood = rgb('55463e'),
  rust = rgb('675148');
const stone = rgb('b3a898'),
  metal = rgb('564a48'),
  dark = rgb('3b403a');
const profiles = [
  { roof: 0, detail: 0 },
  { roof: 5, detail: 1 },
  { roof: 10, detail: 2 },
  { roof: 18, detail: 3 },
];
const L = [-6.35, 10.77, 0.21],
  M = [1.24, 10.62, 0.18],
  R = [7.88, 10.49, 0.16];
const S0 = [-6.44, 5.09, 3.09],
  S1 = [1.24, 5.09, 3.1],
  S2 = [7.74, 5.27, 2.59],
  S3 = [8.97, 5.33, 1.47];
const N0 = [-6.44, 5.13, -3.23],
  N1 = [1.24, 5.13, -3.24],
  N2 = [7.74, 5.27, -2.32],
  N3 = [9.01, 5.33, -1.04];
function roofHeight([x, z]) {
  const faces = [
    [S0, S1, M],
    [S0, M, L],
    [S1, S2, R],
    [S1, R, M],
    [N1, N0, L],
    [N1, L, M],
    [N2, N1, M],
    [N2, M, R],
    [S2, S3, R],
    [S3, N3, R],
    [N3, N2, R],
  ];
  for (const [[a, y, b], [c, Y, d], [e, h, f]] of faces) {
    const det = (d - f) * (a - e) + (e - c) * (b - f);
    const u = ((d - f) * (x - e) + (e - c) * (z - f)) / det,
      v = ((f - b) * (x - e) + (a - e) * (z - f)) / det;
    if (Math.min(u, v, 1 - u - v) > -0.008) return y * u + Y * v + h * (1 - u - v) - 0.008;
  }
  return 5.27;
}

function roofFace(out, a, b, c, d, color, rows, seed) {
  if (!rows) {
    q(out, 'roof', a, b, c, d, color);
    return;
  }
  for (let i = 0; i < rows; i++) {
    const A = mix(a, d, i / rows),
      B = mix(b, c, i / rows),
      C = mix(b, c, (i + 1) / rows),
      D = mix(a, d, (i + 1) / rows);
    const width = Math.hypot(...B.map((v, j) => v - A[j])),
      n = rows > 15 ? Math.ceil(width / 0.28) : rows >= 10 ? Math.ceil(width / 0.61) : 1;
    const half = 0.46 * (i % 2);
    for (let j = 0; j < n; j++) {
      const l = j ? (j + half) / n : 0,
        r = j + 1 < n ? (j + 1 + half) / n : 1;
      const tone = 0.9 + (0.19 * ((i * 227 + j * 673 + seed * 109) % 997)) / 996;
      q(out, 'roof', mix(A, B, l), mix(A, B, r), mix(D, C, r), mix(D, C, l), tint(color, tone));
    }
  }
}
function flat(out, slot, F, a, b, y, Y, d, c) {
  if (b - a > 0.001 && Y - y > 0.001)
    quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), c);
}

function walls(out, cfg) {
  const outline = [
    [-6.16, 2.76],
    [1.18, 2.76],
    [1.18, 2.25],
    [7.38, 2.3],
    [8.65, 1.14],
    [8.64, -0.83],
    [7.43, -2.08],
    [1.24, -2.08],
    [1.24, -2.99],
    [-6.17, -2.99],
  ];
  for (const [i, a] of outline.entries()) {
    const b = outline[(i + 1) % outline.length],
      F = wallFace(W(...a), W(...b)),
      l = F.length;
    const tone = i === 9 ? aged : logs;
    const yA = 0.22 + 0.031 * a[0] + 0.014 * a[1],
      yB = 0.22 + 0.031 * b[0] + 0.014 * b[1];
    q(
      out,
      'stone',
      [a[0], yA - 0.45, a[1]],
      [b[0], yB - 0.45, b[1]],
      [b[0], yB + 0.12, b[1]],
      [a[0], yA + 0.12, a[1]],
      stone,
    );
    const top = 5.05;
    const windows =
      i === 0
        ? [
            [2.14, 2.76, 3.21, 4.43],
            [5.36, 5.94, 3.24, 4.5],
          ]
        : i === 2
          ? [[2.61, 3.23, 3.14, 4.35]]
          : i === 9
            ? [[l / 2 - 0.23, l / 2 + 0.21, 3.88, 4.59]]
            : [];
    const slots =
      i === 0 ? [[4.11, 5.17, 0.26, 2.21], ...windows].sort((a, b) => a[0] - b[0]) : windows;
    let u = 0;
    for (const [a, b, y, Y] of slots) {
      flat(out, 'log', F, u, a, 0.31, top, 0, tone);
      flat(out, 'log', F, a, b, 0.31, y, 0, tone);
      flat(out, 'log', F, a, b, Y, top, 0, tone);
      flat(out, 'board', F, a, b, y, Y, -0.17, y > 2 ? dark : wood);
      if (cfg.detail) {
        for (const v of [a, b])
          fbox(out, 'board', F, v - 0.045, v + 0.048, y - 0.04, Y + 0.04, -0.18, 0.026, aged);
        for (const h of [y, Y])
          fbox(out, 'board', F, a, b, h - 0.04, h + 0.045, -0.18, 0.032, aged);
        if (y > 2)
          for (const v of [0.33, 0.67])
            flat(
              out,
              'board',
              F,
              a + v * (b - a) - 0.018,
              a + v * (b - a) + 0.018,
              y,
              Y,
              -0.13,
              aged,
            );
        if (y > 2)
          for (const h of [0.33, 0.67])
            flat(
              out,
              'board',
              F,
              a,
              b,
              y + h * (Y - y) - 0.017,
              y + h * (Y - y) + 0.017,
              -0.12,
              aged,
            );
      }
      u = b;
    }
    flat(out, 'log', F, u, l, 0.31, top, 0, tone);
    q(
      out,
      'log',
      [a[0], top, a[1]],
      [b[0], top, b[1]],
      [b[0], roofHeight(b), b[1]],
      [a[0], roofHeight(a), a[1]],
      tone,
    );
  }
  const entry = facade(W(-6.211, 0.7), south);
  fbox(out, 'board', entry, -0.69, 0.69, 0.14, 2.08, -0.11, 0.036, wood);
  fbox(out, 'stone', entry, -0.77, 0.77, -0.19, 0.14, 0.038, 0.44, stone);
  const stairs = facade(W(-1.48, 4.16), east);
  fbox(out, 'stone', stairs, -0.5, 0.54, 0.06, 0.34, -0.22, 0.29, stone);
  if (cfg.detail) fbox(out, 'stone', stairs, -0.55, 0.6, -0.12, 0.15, 0.24, 0.57, stone);
}

function shedWalk(out, cfg) {
  const ring = site.axesOutline.slice().reverse();
  for (const [i, a] of ring.entries()) {
    const b = ring[(i + 1) % ring.length];
    const from = ([x, z]) => [x, 1.91, z],
      to = ([x, z]) => [x * 0.895, 2.86, z * 0.655];
    roofFace(out, from(a), from(b), to(b), to(a), tint(shingle, 0.92), cfg.detail + 1, i);
    const face = wallFace(W(...a), W(...b)),
      n = Math.max(1, Math.round(face.length / (cfg.detail ? 1.7 : 2.49)));
    for (let j = 0; j < n; j++) {
      const u = ((j + 0.23) * face.length) / n,
        x = mix(a, b, (j + 0.23) / n)[0],
        siteY = 0.2 + 0.03 * x;
      if (cfg.detail) {
        fbox(out, 'board', face, u - 0.083, u + 0.083, siteY, 1.94, -0.23, -0.064, wood);
        fbox(
          out,
          'stone',
          face,
          u - 0.14,
          u + 0.14,
          siteY - 0.27,
          siteY + 0.046,
          -0.27,
          -0.028,
          stone,
        );
        for (const side of [-1, 1]) {
          const a = face.P(u + side * 0.076, 1.51, -0.06),
            b = face.P(u + side * 0.44, 1.85, -0.06);
          quad4(
            out,
            'board',
            a,
            b,
            face.P(u + side * 0.43, 1.94, -0.06),
            face.P(u + side * 0.073, 1.64, -0.06),
            wood,
          );
        }
      } else flat(out, 'board', face, u - 0.072, u + 0.072, siteY, 1.94, -0.09, wood);
    }
    flat(out, 'board', face, 0, face.length, 1.85, 1.93, -0.04, wood);
  }
}

function upperRoof(out, cfg) {
  roofFace(out, S0, S1, M, L, grey, cfg.roof, 1);
  roofFace(out, S1, S2, R, M, grey, cfg.roof, 2);
  roofFace(out, N1, N0, L, M, tint(grey, 0.97), cfg.roof, 3);
  roofFace(out, N2, N1, M, R, grey, cfg.roof, 4);
  t(out, 'roof', S2, S3, R, grey);
  t(out, 'roof', S3, N3, R, tint(grey, 0.95));
  t(out, 'roof', N3, N2, R, grey);
  t(out, 'board', N0, S0, L, aged);
  q(out, 'board', S0, S1, [1.24, 5.01, 3.01], [-6.44, 5.01, 3.01], wood);
  if (cfg.detail) {
    const f = facade(W(-6.465, 0.22), south);
    fbox(out, 'board', f, -0.035, 0.035, 7.47, 8.92, -0.06, 0.074, wood);
    fbox(out, 'board', f, -0.39, 0.39, 8.32, 8.4, -0.06, 0.074, wood);
  }
}

function ridgeTurret(out, cfg) {
  const p = [0.59, 0.29],
    n = cfg.detail ? 8 : 6;
  lathe(
    out,
    'board',
    W(...p),
    [
      [9.19, 0.4, 0.4],
      [10.83, 0.4, 0.4],
      [10.87, 0.46, 0.46],
    ],
    n,
    rust,
  );
  lathe(
    out,
    'copper',
    W(...p),
    [
      [10.8, 0.42, 0.42],
      [10.99, 0.52, 0.52],
      [11.13, 0.5, 0.5],
      [11.31, 0.36, 0.36],
    ],
    n,
    metal,
  );
  for (let i = 0; i < n; i++) {
    const a = (i * 2 * Math.PI) / n,
      x = p[0] + Math.cos(a) * 0.28,
      z = p[1] + Math.sin(a) * 0.28;
    if (cfg.detail) box(out, 'board', x - 0.05, x + 0.05, 11.27, 11.88, z - 0.05, z + 0.05, wood);
    else
      q(
        out,
        'board',
        [x - 0.048, 11.27, z],
        [x + 0.048, 11.27, z],
        [x + 0.048, 11.88, z],
        [x - 0.048, 11.88, z],
        wood,
      );
  }
  lathe(
    out,
    'copper',
    W(...p),
    [
      [11.86, 0.48, 0.48],
      [11.99, 0.48, 0.48],
      [12.13, 0.33, 0.33],
      [12.25, 0.16, 0.16],
      [12.32, 0.042, 0.042],
    ],
    n,
    metal,
  );
  box(out, 'iron', p[0] - 0.018, p[0] + 0.018, 12.3, 12.91, p[1] - 0.018, p[1] + 0.018, dark);
  box(out, 'iron', p[0] - 0.16, p[0] + 0.16, 12.66, 12.7, p[1] - 0.018, p[1] + 0.018, dark);
}
function build(out, p) {
  walls(out, p);
  shedWalk(out, p);
  upperRoof(out, p);
  ridgeTurret(out, p);
}
export const buildSkyline = (out) => build(out, profiles[0]);
export const buildDistrict = (out) => build(out, profiles[1]);
export const buildStreet = (out) => build(out, profiles[2]);
export const buildCloseup = (out) => build(out, profiles[3]);
export const buildMaster = buildCloseup;
