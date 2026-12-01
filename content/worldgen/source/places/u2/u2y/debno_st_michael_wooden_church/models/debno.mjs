import {
  facade,
  fbox,
  lathe,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import fit from './debno-fit.json' with { type: 'json' };

export const surfaces = {
  roof: { slot: 'roof', graph: 'shingle_cedar', roughness: 0.96 },
  siding: { slot: 'wall', graph: 'siding_shingle', roughness: 0.95 },
  boards: { slot: 'trim', graph: 'wood_vertical', roughness: 0.94 },
  log: { slot: 'wall', graph: 'wood_log', roughness: 0.97 },
  stone: { slot: 'foundation', graph: 'stone_granite', roughness: 0.97 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.83 },
};

const { east, south } = fit;
const W = (u, v) => east.map((a, i) => a * u + south[i] * v);
const p = (u, y, v) => [east[0] * u + south[0] * v, y, east[1] * u + south[1] * v];
const ash = rgb('766e62');
const brown = rgb('9f7150');
const cedar = rgb('a18c70');
const deep = rgb('574638');
const log = rgb('6c5040');
const stone = rgb('a29b8e');
const iron = rgb('525450');
const color = (base, scale) => base.map((v) => v * scale);
const noise = (a, b) => ((a * 487 + b * 67 + 213) % 997) / 997;
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const face = (out, slot, a, b, c, d, tint) =>
  quad4(out, slot, p(...a), p(...b), p(...c), p(...d), tint);
const box = (out, slot, x, X, y, Y, z, Z, tint) =>
  fbox(out, slot, facade(W(0, 0), east), x, X, y, Y, z, Z, tint);

const tiers = [
  { shingles: 0, boards: 0, skirt: 1, spire: 3 },
  { shingles: 6, boards: 1, skirt: 2, spire: 4 },
  { shingles: 12, boards: 2, skirt: 3, spire: 5 },
  { shingles: 24, boards: 3, skirt: 5, spire: 6 },
];

function square(cx, cz, y, a, b = a) {
  return [
    [cx - a, y, cz + b],
    [cx + a, y, cz + b],
    [cx + a, y, cz - b],
    [cx - a, y, cz - b],
  ];
}

function woodCourses(out, slot, a, b, c, d, tint, rows, turn = 0) {
  if (!rows) {
    face(out, slot, a, b, c, d, tint);
    return;
  }
  for (let i = 0; i < rows; i++) {
    const lower = i / rows;
    const upper = (i + 1) / rows;
    const A = mix(a, d, lower),
      B = mix(b, c, lower);
    const C = mix(b, c, upper),
      D = mix(a, d, upper);
    const width = Math.hypot(...B.map((v, j) => v - A[j]));
    const joints = rows >= 12 ? Math.ceil(width / (rows >= 24 ? 0.29 : 0.57)) : 1;
    const shift = 0.52 * (i % 2);
    const tone = 0.95 + 0.1 * noise(i, turn);
    for (let k = 0; k < joints; k++) {
      const start = k ? (k + shift) / joints : 0;
      const end = k + 1 === joints ? 1 : (k + 1 + shift) / joints;
      const variation = joints > 1 ? 0.89 + 0.2 * noise(k + i * 53, turn + 7) : 1;
      face(
        out,
        slot,
        mix(A, B, start),
        mix(A, B, end),
        mix(D, C, end),
        mix(D, C, start),
        color(tint, tone * variation),
      );
    }
  }
}

function joinRings(out, slot, bottom, top, tint, rows = 0) {
  for (let k = 0; k < bottom.length; k++) {
    const next = (k + 1) % bottom.length;
    woodCourses(out, slot, bottom[k], bottom[next], top[next], top[k], tint, rows, k);
  }
}

function foundation(out, detail) {
  const ring = outwardRing(fit.native.outline);
  // Follow the measured slope under the church so the rear sill meets the raised ground.
  const grade = ([x, z]) =>
    -0.39 - 0.032 * (east[0] * x + east[1] * z) + 0.019 * (south[0] * x + south[1] * z);
  for (const [i, a] of ring.entries()) {
    const b = ring[(i + 1) % ring.length];
    const F = wallFace(a, b);
    const n = detail ? Math.ceil(F.length / (detail > 2 ? 0.62 : 1.18)) : 1;
    for (let j = 0; j < n; j++) {
      const u = (F.length * j) / n,
        U = (F.length * (j + 1)) / n;
      const g = grade(mix(a, b, (j + 0.5) / n));
      const c = color(stone, 0.9 + noise(j, i) * 0.2);
      fbox(out, 'stone', F, u, U, g - 0.56, g + 0.18, -0.25, 0.03, c);
      fbox(out, 'log', F, u, U, g + 0.15, 1.21, -0.29, -0.045, log);
    }
    for (let j = 0; j < detail * 2; j++) {
      const y = 1.14 - j * 0.205;
      fbox(
        out,
        'log',
        F,
        0.04,
        F.length - 0.04,
        y - 0.166,
        y,
        -0.063,
        0.011,
        color(log, 0.86 + 0.19 * noise(j, i)),
      );
    }
  }
}

function mainBody(out, cfg) {
  // The long south elevation is shingled, with a lower skirt below the visible siding.
  const z = 3.13;
  const F = facade(W(0, z), east);
  const apertures = [
    [-0.48, 0.5, 3.12, 3.91],
    [3.8, 4.68, 3.04, 3.78],
    [7.17, 7.93, 3.13, 3.91],
  ];
  const panel = (a, b, y, Y) => {
    if (b > a && Y > y) fbox(out, 'siding', F, a, b, y, Y, -0.17, 0, brown);
  };
  let start = -5.35;
  for (const [a, b, y, Y] of apertures) {
    panel(start, a, 2.2, 4.32);
    panel(a, b, 2.2, y);
    panel(a, b, Y, 4.32);
    fbox(out, 'boards', F, a, b, y, Y, -0.25, -0.19, deep);
    if (cfg.boards) {
      fbox(out, 'boards', F, a - 0.075, a + 0.016, y - 0.055, Y + 0.055, -0.03, 0.036, cedar);
      fbox(out, 'boards', F, b - 0.016, b + 0.075, y - 0.055, Y + 0.055, -0.03, 0.036, cedar);
      fbox(out, 'boards', F, a, b, y - 0.07, y, -0.03, 0.052, cedar);
      fbox(out, 'boards', F, a, b, Y, Y + 0.065, -0.03, 0.052, cedar);
    }
    start = b;
  }
  panel(start, 9.64, 2.2, 4.32);
  box(out, 'log', -5.55, 9.66, 1.95, 4.31, -3.57, -3.38, brown);
  box(out, 'siding', 9.61, 9.82, 1.94, 4.31, -3.57, 3.13, brown);

  const a = [-5.76, 4.25, 4.12],
    b = [9.93, 4.25, 4.12],
    c = [7.75, 9.98, -0.14],
    d = [-5.76, 9.98, -0.14];
  const e = [-5.76, 4.25, -4.54],
    f = [9.93, 4.25, -4.54];
  woodCourses(out, 'roof', a, b, c, d, ash, cfg.shingles, 2);
  woodCourses(out, 'roof', f, e, d, c, ash, cfg.shingles, 5);
  tri(out, 'roof', p(...b), p(...f), p(...c), color(ash, 0.98));
  tri(out, 'boards', p(...e), p(...a), p(...d), deep);
  box(out, 'boards', -5.74, 9.81, 4.16, 4.26, 4.06, 4.14, deep);
  box(out, 'boards', -5.74, 9.81, 4.16, 4.26, -4.56, -4.49, deep);
  if (cfg.boards) box(out, 'roof', -5.66, 7.83, 9.94, 10.06, -0.22, -0.06, ash);
}

function skirt(out, cfg) {
  const lower = fit.axesOutline.map(([x, z]) => [x, 1.2, z]);
  const upper = lower.map(([x, , z]) => [x * 0.991, 2.66, z * 0.7]);
  joinRings(out, 'roof', lower, upper, color(ash, 0.94), cfg.skirt);
  const smallPorch = (x, z, width, peak, sign) => {
    const a = [x - width, 1.93, z],
      b = [x + width, 1.93, z];
    const c = [x, peak, z],
      d = [x, peak - 0.21, z - 0.77 * sign];
    tri(out, 'roof', p(...a), p(...c), p(...d), color(ash, 0.93));
    tri(out, 'roof', p(...c), p(...b), p(...d), ash);
    tri(out, 'boards', p(...a), p(...b), p(...c), deep);
    const front = facade(W(x, z), east);
    fbox(out, 'boards', front, -0.59, 0.59, -0.16, 1.93, -0.13, 0.012, deep);
    fbox(out, 'boards', front, -0.63, -0.5, -0.14, 2.05, -0.08, 0.065, cedar);
    fbox(out, 'boards', front, 0.5, 0.63, -0.14, 2.05, -0.08, 0.065, cedar);
    fbox(out, 'boards', front, -0.64, 0.64, 1.9, 2.05, -0.08, 0.063, cedar);
    fbox(out, 'stone', front, -0.66, 0.66, -0.24, -0.13, -0.02, 0.21, stone);
    if (cfg.boards > 1) {
      for (let i = 0; i < 6; i++) {
        const u = -0.49 + i * 0.163;
        fbox(
          out,
          'boards',
          front,
          u,
          u + 0.156,
          -0.12,
          1.88,
          -0.01,
          0.035,
          color(log, 0.9 + 0.22 * noise(i, 7)),
        );
      }
      fbox(out, 'metal', front, 0.28, 0.36, 0.82, 0.91, 0.036, 0.082, iron);
    }
  };
  smallPorch(-1.43, 4.48, 0.92, 3.28, 1);
  const F = facade(W(-11.2, 0.68), south);
  fbox(out, 'boards', F, -0.7, 0.7, 0.14, 1.94, -0.23, 0.045, cedar);
  fbox(out, 'boards', F, -0.54, 0.54, 0.22, 1.87, 0.042, 0.061, deep);
  fbox(out, 'stone', F, -0.75, 0.75, 0.036, 0.15, 0.015, 0.29, stone);
}

function belfry(out, cfg) {
  const [x, z] = [-7.72, 0.68];
  const foot = square(x, z, 2.13, 3.2, 3.48);
  const waist = square(x, z, 8.48, 1.83, 1.86);
  joinRings(out, 'roof', foot, waist, color(ash, 0.95), cfg.shingles);
  joinRings(out, 'boards', square(x, z, 8.4, 1.81), square(x, z, 8.92, 2.01), deep, 1);
  const chamber = square(x, z, 8.92, 2.01);
  const top = square(x, z, 10.77, 2.0);
  for (let i = 0; i < chamber.length; ++i) {
    const a = chamber[i],
      b = chamber[(i + 1) % 4],
      c = top[(i + 1) % 4],
      d = top[i];
    if (i === 0 || i === 2) {
      const F = wallFace(W(a[0], a[2]), W(b[0], b[2]));
      const width = F.length;
      const deepPanel = (u, U, y, Y) => fbox(out, 'boards', F, u, U, y, Y, -0.16, 0.004, cedar);
      deepPanel(0, 0.99, 8.92, 10.77);
      deepPanel(1.26, width - 1.26, 8.92, 10.77);
      deepPanel(width - 0.99, width, 8.92, 10.77);
      for (const u of [0.99, width - 1.26]) {
        deepPanel(u, u + 0.27, 8.92, 9.63);
        deepPanel(u, u + 0.27, 10.15, 10.77);
        fbox(out, 'boards', F, u, u + 0.27, 9.63, 10.15, -0.14, -0.12, deep);
      }
    } else face(out, 'boards', a, b, c, d, cedar);
    if (cfg.boards) {
      const F = wallFace(W(a[0], a[2]), W(b[0], b[2]));
      const count = cfg.boards === 1 ? 9 : 14;
      for (let j = 0; j < count; j++) {
        const u = ((j + 0.5) * F.length) / count,
          h = cfg.boards > 1 ? 0.074 : 0.092;
        const tint = color(cedar, 0.88 + 0.23 * noise(j, i));
        quad4(
          out,
          'boards',
          F.P(u - h, 8.93, 0.016),
          F.P(u + h, 8.93, 0.016),
          F.P(u + h, 9.24, 0.016),
          F.P(u - h, 9.24, 0.016),
          tint,
        );
        tri(
          out,
          'boards',
          F.P(u + h, 8.93, 0.016),
          F.P(u - h, 8.93, 0.016),
          F.P(u, 8.65, 0.048),
          tint,
        );
      }
    }
  }
  joinRings(out, 'boards', square(x, z, 10.7, 2.17), square(x, z, 10.83, 2.2), deep);
  const full = [
    [10.818, 2.2],
    [10.86, 2.21],
    [11.1, 1.63],
    [11.65, 1.13],
    [12.5, 0.77],
    [13.62, 0.43],
    [14.49, 0.16],
    [14.68, 0.108],
  ];
  const levels = cfg.spire < 4 ? full.filter((_, i) => [0, 2, 4, 7].includes(i)) : full;
  for (let i = 1; i < levels.length; i++) {
    const [y, r] = levels[i - 1],
      [Y, R] = levels[i];
    joinRings(out, 'roof', square(x, z, y, r), square(x, z, Y, R), ash, cfg.boards > 1 ? 3 : 1);
  }
  finial(out, x, z, 14.58, 1.05, cfg);
}

function finial(out, x, z, base, height, cfg) {
  lathe(
    out,
    'metal',
    W(x, z),
    [
      [base, 0.112, 0.112],
      [base + 0.195, 0.15, 0.15],
      [base + 0.31, 0.071, 0.071],
      [base + height, 0.042, 0.042],
    ],
    cfg.boards ? 8 : 4,
    iron,
  );
  box(
    out,
    'metal',
    x - 0.215,
    x + 0.215,
    base + height * 0.73,
    base + height * 0.8,
    z - 0.038,
    z + 0.038,
    iron,
  );
}

function roofTurret(out, cfg) {
  const [x, z] = [3.05, -0.14];
  joinRings(out, 'boards', square(x, z, 9.77, 0.32), square(x, z, 10.79, 0.24), brown);
  joinRings(out, 'roof', square(x, z, 10.76, 0.39), square(x, z, 11.22, 0.13), ash, cfg.skirt);
  finial(out, x, z, 11.17, 0.5, cfg);
}

function build(out, cfg) {
  foundation(out, cfg.boards);
  mainBody(out, cfg);
  skirt(out, cfg);
  belfry(out, cfg);
  roofTurret(out, cfg);
}

export const buildSkyline = (out) => build(out, tiers[0]);
export const buildDistrict = (out) => build(out, tiers[1]);
export const buildStreet = (out) => build(out, tiers[2]);
export const buildCloseup = (out) => build(out, tiers[3]);
export const buildMaster = buildCloseup;
