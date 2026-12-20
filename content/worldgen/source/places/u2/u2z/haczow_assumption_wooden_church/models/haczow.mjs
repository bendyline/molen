import {
  facade,
  fbox,
  gableRoof,
  lathe,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from './haczow-fit.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  roof: { slot: 'roof', graph: 'shingle_cedar', roughness: 0.96 },
  siding: { slot: 'wall', graph: 'shingle_cedar', roughness: 0.93 },
  timber: { slot: 'trim', graph: 'wood_vertical', roughness: 0.91 },
  logs: { slot: 'wall', graph: 'wood_log', roughness: 0.95 },
  stone: { slot: 'foundation', graph: 'stone_granite', roughness: 0.98 },
  copper: { slot: 'trim', graph: 'metal_copper', roughness: 0.79 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.81 },
};

const { east, south } = site;
const W = (u, v) => east.map((a, i) => a * u + south[i] * v);
const P = (u, y, v) => {
  const [x, z] = W(u, v);
  return [x, y, z];
};
const F = facade([0, 0], east);
const Q = (out, slot, a, b, c, d, clr) => quad4(out, slot, P(...a), P(...b), P(...c), P(...d), clr);
const T = (out, slot, a, b, c, clr) => tri(out, slot, P(...a), P(...b), P(...c), clr);
const B = (out, slot, u, U, y, Y, v, V, clr, bottom = false) =>
  fbox(out, slot, F, u, U, y, Y, v, V, clr, { bottom });
const tone = (c, t) => c.map((v) => v * t);
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const grain = (i, j) => ((i * 521 + j * 433 + 457) % 997) / 997;

const cedar = rgb('b89b77'),
  ash = rgb('796d60'),
  moss = rgb('777052'),
  posts = rgb('765237');
const shadow = rgb('4d4134'),
  pale = rgb('c5aa86'),
  stone = rgb('a49c87');
const patina = rgb('668676'),
  darkCopper = rgb('364d49'),
  iron = rgb('555b56');
const tiers = [
  { q: 0, b: 0, c: 0 },
  { q: 5, b: 1, c: 1 },
  { q: 11, b: 2, c: 2 },
  { q: 18, b: 3, c: 3 },
];

function courses(out, slot, a, b, c, d, clr, rows, key = 0) {
  if (!rows) {
    Q(out, slot, a, b, c, d, clr);
    return;
  }
  for (let i = 0; i < rows; i++) {
    const lo = i / rows,
      hi = (i + 1) / rows,
      A = mix(a, d, lo),
      B = mix(b, c, lo),
      C = mix(b, c, hi),
      D = mix(a, d, hi);
    const width = Math.hypot(...B.map((v, j) => v - A[j]));
    const n = rows >= 18 ? Math.ceil(width / 0.43) : rows >= 11 ? Math.ceil(width / 0.75) : 1;
    const shift = 0.48 * (i % 2);
    for (let j = 0; j < n; j++) {
      const u = j ? (j + shift) / n : 0,
        U = j + 1 < n ? (j + 1 + shift) / n : 1;
      Q(
        out,
        slot,
        mix(A, B, u),
        mix(A, B, U),
        mix(D, C, U),
        mix(D, C, u),
        tone(clr, 0.92 + 0.17 * grain(i * 17 + j, key)),
      );
    }
  }
}

const rect = (x, z, y, w, d) => [
  [x - w, y, z + d],
  [x + w, y, z + d],
  [x + w, y, z - d],
  [x - w, y, z - d],
];
function wrap(out, slot, lo, hi, color, rows = 0) {
  for (let i = 0; i < lo.length; i++) {
    const j = (i + 1) % lo.length;
    courses(out, slot, lo[i], lo[j], hi[j], hi[i], color, rows, i);
  }
}

function panel(out, slot, face, a, b, y, Y, d, c) {
  if (b - a > 0.001 && Y - y > 0.001)
    quad4(out, slot, face.P(a, y, d), face.P(b, y, d), face.P(b, Y, d), face.P(a, Y, d), c);
}

function facadePanels(out, face, lo, hi, base, top, openings, cfg, color = cedar) {
  const wall = (a, b, y, Y) => {
    if (y < 2.85) panel(out, 'siding', face, a, b, y, Math.min(Y, 2.85), 0, tone(color, 0.58));
    if (Y > 2.85) panel(out, 'siding', face, a, b, Math.max(y, 2.85), Y, 0, color);
  };
  let start = lo;
  for (const [a, b, y, Y] of openings) {
    wall(start, a, base, top);
    wall(a, b, base, y);
    wall(a, b, Y, top);
    panel(out, 'timber', face, a, b, y, Y, -0.17, shadow);
    if (cfg.b) {
      const thickness = 0.054;
      for (const u of [a, b])
        fbox(
          out,
          'timber',
          face,
          u - thickness,
          u + thickness,
          y - 0.035,
          Y + 0.04,
          -0.18,
          0.02,
          posts,
        );
      for (const h of [y, Y])
        fbox(out, 'timber', face, a, b, h - thickness, h + thickness, -0.18, 0.04, posts);
      if (y > 2)
        for (const u of [mix([a], [b], 0.33)[0], mix([a], [b], 0.67)[0]])
          panel(out, 'timber', face, u - 0.026, u + 0.026, y, Y, -0.13, pale);
      if (y > 2)
        for (const k of [0.25, 0.5, 0.75])
          panel(
            out,
            'timber',
            face,
            a,
            b,
            y + (Y - y) * k - 0.025,
            y + (Y - y) * k + 0.025,
            -0.125,
            pale,
          );
    }
    start = b;
  }
  wall(start, hi, base, top);
}

function mainRanges(out, cfg) {
  const southWall = facade(W(0, 5.15), east),
    northWall = facade(
      W(0, -3.92),
      east.map((v) => -v),
    );
  facadePanels(
    out,
    southWall,
    -11.2,
    8.07,
    -0.42,
    9.1,
    [
      [-6.36, -5.23, 3.38, 5.11],
      [-1.87, -0.74, 3.38, 5.08],
      [2.43, 3.8, 0.23, 2.57],
      [5.24, 6.33, 3.43, 5.06],
    ],
    cfg,
  );
  facadePanels(out, northWall, -8.49, 11.18, -0.59, 9.07, [], cfg, tone(cedar, 0.88));
  B(out, 'logs', -11.19, -11.08, -0.4, 8.57, -3.89, 5.13, posts);
  const ridgeWest = [-11.35, 15.24, 0.72],
    ridgeEast = [17.56, 15.24, 0.72],
    ridgeHip = [19.23, 7.64, 2.86];
  const N0 = [-11.52, 7.57, -5.05],
    N1 = [8.3, 7.57, -5.05],
    N2 = [16.67, 7.62, -2.79];
  const S0 = [-11.52, 7.57, 6.25],
    S1 = [8.3, 7.57, 6.25],
    S2 = [17.12, 7.62, 5.02];
  const A = [8.28, 15.24, 0.72];
  const endTriangles = [
    [S1, S2, ridgeEast],
    [S1, ridgeEast, A],
    [N2, N1, A],
    [N2, A, ridgeEast],
    [S2, ridgeHip, ridgeEast],
    [ridgeHip, [19.21, 7.64, -0.54], ridgeEast],
    [[19.21, 7.64, -0.54], N2, ridgeEast],
  ];
  const roofAt = ([u, v]) => {
    for (const [[a, y, b], [c, Y, d], [e, h, f]] of endTriangles) {
      const area = (d - f) * (a - e) + (e - c) * (b - f);
      const p = ((d - f) * (u - e) + (e - c) * (v - f)) / area,
        q = ((f - b) * (u - e) + (a - e) * (v - f)) / area;
      if (Math.min(p, q, 1 - p - q) > -0.006) return y * p + Y * q + h * (1 - p - q) + 0.024;
    }
    return 9.09;
  };
  const eastWall = [
    [8.065, 5.15],
    [8.065, 3.89],
    [16.89, 3.78],
    [18.77, 2.69],
    [18.63, -0.25],
    [16.52, -1.67],
    [8.04, -1.91],
  ];
  for (const [i, a] of eastWall.entries()) {
    const b = eastWall[(i + 1) % eastWall.length],
      f = wallFace(W(...a), W(...b));
    const w = f.length,
      window = i === 1 || i === 3 ? [[w / 2 - 0.51, w / 2 + 0.51, 3.27, 5.22]] : [];
    facadePanels(out, f, 0, w, -1.96, 7.45, window, cfg, tone(cedar, 0.96));
    Q(
      out,
      'siding',
      [a[0], 7.45, a[1]],
      [b[0], 7.45, b[1]],
      [b[0], roofAt(b), b[1]],
      [a[0], roofAt(a), a[1]],
      tone(cedar, 0.96),
    );
  }
  // The shoulder between the nave's north wall and the narrower chancel.
  Q(
    out,
    'siding',
    [8.49, -1.96, -1.9],
    [8.49, -1.96, -3.92],
    [8.49, roofAt([8.49, -3.92]) - 0.1, -3.92],
    [8.49, roofAt([8.49, -1.9]) - 0.1, -1.9],
    tone(cedar, 0.96),
  );
  courses(out, 'roof', S0, S1, A, ridgeWest, ash, cfg.q, 1);
  courses(out, 'roof', N1, N0, ridgeWest, A, ash, cfg.q, 2);
  courses(out, 'roof', S1, S2, ridgeEast, A, tone(ash, 0.98), cfg.q, 3);
  courses(out, 'roof', N2, N1, A, ridgeEast, ash, cfg.q, 4);
  T(out, 'roof', S2, ridgeHip, ridgeEast, ash);
  T(out, 'roof', ridgeHip, [19.21, 7.64, -0.54], ridgeEast, tone(ash, 0.95));
  T(out, 'roof', [19.21, 7.64, -0.54], N2, ridgeEast, ash);
  T(out, 'siding', N0, S0, ridgeWest, tone(cedar, 0.82));
  B(out, 'timber', -11.4, 8.2, 7.49, 7.68, 6.06, 6.24, shadow);
  if (cfg.b) {
    B(out, 'roof', -11.32, 17.54, 15.19, 15.33, 0.647, 0.79, ash);
    const cornice = facade(W(0, 5.32), east);
    for (let i = 0; i < 16; i++) {
      const u = -10.4 + i * 1.16;
      fbox(out, 'timber', cornice, u, u + 0.14, 7.18, 7.54, -0.25, 0.24, posts);
    }
  }
}

function northChapel(out, cfg) {
  const n = facade(
    W(0, -10.51),
    east.map((v) => -v),
  );
  facadePanels(out, n, 0.9, 6.19, -0.92, 5.47, [[3.05, 4.08, 2.92, 4.43]], cfg, tone(cedar, 0.84));
  B(out, 'siding', -6.2, -6.03, -0.88, 5.48, -10.54, -4.51, cedar);
  B(out, 'siding', -0.99, -0.84, -0.88, 5.48, -10.54, -4.51, cedar);
  const a = [-6.47, 5.49, -10.89],
    b = [-0.62, 5.49, -10.89],
    d = [-6.47, 5.54, -4.16],
    e = [-0.62, 5.54, -4.16],
    r = [-3.55, 9.33, -4.2];
  T(out, 'roof', b, a, r, ash);
  T(out, 'roof', a, d, r, ash);
  T(out, 'roof', e, b, r, ash);
  const r2 = [W(-0.97, -7.62), W(10.02, -7.66)];
  facadePanels(
    out,
    wallFace(r2[1], r2[0]),
    0,
    Math.hypot(...r2[0].map((v, i) => v - r2[1][i])),
    -1.54,
    4.43,
    [],
    cfg,
    tone(cedar, 0.83),
  );
  Q(
    out,
    'roof',
    [10.28, 4.38, -8.06],
    [-1.12, 4.38, -8.14],
    [-1.12, 6.86, -2.89],
    [10.28, 6.86, -2.89],
    tone(ash, 0.86),
  );
  // Beyond the nave the roof runs on at the same pitch to the narrower chancel, and the annexe has its end
  // wall under it.
  const leanTo = (v) => 4.38 + ((v + 8.06) * (6.86 - 4.38)) / (8.06 - 2.89);
  const [outside, chancel] = [-7.66, -1.86];
  Q(
    out,
    'roof',
    [10.28, 6.86, -2.89],
    [8.04, 6.86, -2.89],
    [8.04, leanTo(chancel), chancel],
    [10.28, leanTo(chancel), chancel],
    tone(ash, 0.86),
  );
  for (const [lo, hi, shade] of [
    [() => -1.54, () => 2.85, 0.83 * 0.58],
    [() => 2.85, (v) => leanTo(v) - 0.02, 0.83],
  ])
    Q(
      out,
      'siding',
      [10.02, lo(chancel), chancel],
      [10.02, lo(outside), outside],
      [10.02, hi(outside), outside],
      [10.02, hi(chancel), chancel],
      tone(cedar, shade),
    );
}

function openWalk(out, cfg) {
  const ring = site.axesOutline;
  const grade = (x, z) => -0.72 - 0.052 * x + 0.033 * z;
  for (const [i, a] of ring.entries()) {
    const b = ring[(i + 1) % ring.length];
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (length < 0.21) continue;
    const Fa = wallFace(W(...a), W(...b));
    const outer = ([x, z]) => [x, 1.97, z];
    const inner = ([x, z]) => [x * 0.917, 3.58, 0.9 + (z - 0.9) * 0.71];
    courses(
      out,
      'roof',
      outer(a),
      outer(b),
      inner(b),
      inner(a),
      moss,
      cfg.c ? cfg.c + 1 : 0,
      i + 9,
    );
    Q(
      out,
      'timber',
      outer(b),
      outer(a),
      [a[0] * 0.985, 1.91, a[1] * 0.966],
      [b[0] * 0.985, 1.91, b[1] * 0.966],
      shadow,
    );
    const z = grade(...mix(a, b, 0.5));
    const opened = i === 10; // Entrance through the long south railing.
    const n = cfg.b ? Math.max(1, Math.round(length / 2.18)) : 1;
    for (let j = 0; j < n; j++) {
      const u = ((j + 0.1) * length) / n;
      if (cfg.b) fbox(out, 'timber', Fa, u, u + 0.18, -0.12, 1.96, -0.26, -0.078, posts);
      else panel(out, 'timber', Fa, u, u + 0.15, -0.03, 1.96, -0.13, posts);
    }
    if (opened) {
      const from = length * 0.673,
        to = length * 0.751;
      for (const [u, U] of [
        [0, from],
        [to, length],
      ])
        panel(out, 'timber', Fa, u, U, 0.16, 0.64, -0.068, pale);
    } else if (i < 4 || i > 8) panel(out, 'timber', Fa, 0, length, 0.16, 0.64, -0.068, pale);
    panel(out, 'stone', Fa, 0, length, z - 0.54, 0.17, -0.09, stone);
    if (cfg.b > 1) panel(out, 'logs', Fa, 0, length, 0.14, 0.22, -0.068, posts);
  }
  const entry = facade(W(0, 7.62), east);
  fbox(out, 'stone', entry, 2.04, 3.92, 0.06, 0.29, -0.01, 0.56, stone);
  fbox(out, 'stone', entry, 1.97, 3.97, -0.15, 0.1, 0.48, 0.97, stone);
  if (cfg.b) {
    fbox(out, 'stone', entry, 1.92, 4.02, -0.32, -0.09, 0.88, 1.25, stone);
    fbox(out, 'stone', entry, 1.86, 4.08, -0.68, -0.26, 1.13, 1.57, stone);
  }
}

function cross(out, x, z, y, scale, cfg) {
  B(
    out,
    'iron',
    x - 0.028 * scale,
    x + 0.028 * scale,
    y,
    y + 0.99 * scale,
    z - 0.025 * scale,
    z + 0.025 * scale,
    iron,
  );
  B(
    out,
    'iron',
    x - 0.23 * scale,
    x + 0.23 * scale,
    y + 0.61 * scale,
    y + 0.665 * scale,
    z - 0.022 * scale,
    z + 0.022 * scale,
    iron,
  );
  if (cfg.b)
    B(
      out,
      'iron',
      x - 0.13 * scale,
      x + 0.13 * scale,
      y + 0.36 * scale,
      y + 0.41 * scale,
      z - 0.021 * scale,
      z + 0.021 * scale,
      iron,
    );
}

function lantern(out, x, z, y, scale, cfg) {
  const sides = cfg.b ? 8 : 6;
  const bulb = (rings, offset = 0) =>
    rings.map(([a, b]) => [y + (a + offset) * scale, b * scale, b * scale]);
  lathe(
    out,
    'copper',
    W(x, z),
    bulb([
      [0, 0.76],
      [0.18, 0.89],
      [0.26, 0.86],
      [0.42, 0.61],
      [0.52, 0.47],
    ]),
    sides,
    darkCopper,
  );
  for (let i = 0; i < sides; i++) {
    const angle = (2 * Math.PI * i) / sides,
      u = x + Math.cos(angle) * 0.49 * scale,
      v = z + Math.sin(angle) * 0.49 * scale,
      h = 0.093 * scale;
    if (cfg.b)
      B(out, 'copper', u - h, u + h, y + 0.47 * scale, y + 1.26 * scale, v - h, v + h, patina);
    else
      Q(
        out,
        'copper',
        [u - h, y + 0.47 * scale, v],
        [u + h, y + 0.47 * scale, v],
        [u + h, y + 1.26 * scale, v],
        [u - h, y + 1.26 * scale, v],
        patina,
      );
  }
  lathe(
    out,
    'copper',
    W(x, z),
    bulb([
      [1.17, 0.64],
      [1.28, 0.72],
      [1.43, 0.65],
      [1.7, 0.59],
      [1.95, 0.4],
      [2.11, 0.17],
      [2.26, 0.075],
    ]),
    sides,
    patina,
  );
  cross(out, x, z, y + 2.22 * scale, 0.92 * scale, cfg);
}

function westTower(out, cfg) {
  const [x, z] = [-15.16, 0.91];
  const low = rect(x, z, 2.42, 4.32, 4.37),
    high = rect(x, z, 13.7, 2.5, 2.7);
  wrap(out, 'roof', low, high, tone(ash, 1.02), cfg.q);
  wrap(out, 'logs', rect(x, z, -0.23, 4.16, 4.18), low, posts);
  B(out, 'timber', x - 3.08, x + 3.08, 13.57, 13.77, z - 3.22, z + 3.22, shadow, true);
  const crown = rect(x, z, 16.36, 3.08, 3.22);
  for (let i = 0; i < crown.length; i++) {
    const a = crown[i],
      b = crown[(i + 1) % crown.length],
      face = wallFace(W(a[0], a[2]), W(b[0], b[2]));
    const size = face.length;
    let next = 0;
    for (const fraction of [0.26, 0.5, 0.74]) {
      const u = size * fraction - 0.15,
        U = u + 0.3;
      panel(out, 'timber', face, next, u, 13.76, 16.34, 0, pale);
      panel(out, 'timber', face, u, U, 13.76, 14.85, 0, pale);
      panel(out, 'timber', face, u, U, 15.49, 16.34, 0, pale);
      panel(out, 'timber', face, u, U, 14.85, 15.49, -0.14, shadow);
      next = U;
    }
    panel(out, 'timber', face, next, size, 13.76, 16.34, 0, pale);
    if (cfg.b)
      for (let j = 0; j < 15; j++) {
        const u = (size * (j + 0.5)) / 15;
        tri(
          out,
          'timber',
          face.P(u + 0.078, 13.77, 0.023),
          face.P(u - 0.078, 13.77, 0.023),
          face.P(u, 13.48, 0.05),
          pale,
        );
      }
  }
  B(out, 'timber', x - 3.35, x + 3.35, 16.28, 16.43, z - 3.49, z + 3.49, shadow, true);
  wrap(out, 'roof', rect(x, z, 16.39, 3.38, 3.51), rect(x, z, 18.66, 0.73, 0.73), ash, cfg.c);
  lantern(out, x, z, 18.6, 1.02, cfg);

  const entry = facade(W(-19.87, 1.72), south);
  fbox(out, 'timber', entry, -0.78, 0.78, 0.12, 2.08, -0.32, -0.19, shadow);
  for (const u of [-0.83, 0.71])
    fbox(out, 'timber', entry, u, u + 0.12, 0.09, 2.17, -0.2, 0.034, pale);
  fbox(out, 'timber', entry, -0.82, 0.83, 2.07, 2.2, -0.21, 0.031, pale);
  fbox(out, 'stone', entry, -0.91, 0.92, 0.015, 0.18, -0.02, 0.62, stone);
  gableRoof(out, 'roof', W(-19.96, 1.72), W(-18.13, 1.72), 2.0, 2.2, 3.41, ash, {
    overhang: 0.12,
    endSlot: 'timber',
    endColor: posts,
  });
}

function ridgeTurret(out, cfg) {
  const x = 4.86,
    z = 1.28;
  lathe(
    out,
    'timber',
    W(x, z),
    [
      [13.83, 0.57, 0.57],
      [16.4, 0.62, 0.62],
      [16.42, 0.65, 0.65],
    ],
    8,
    pale,
  );
  lantern(out, x, z, 16.38, 0.95, cfg);
}

function build(out, cfg) {
  mainRanges(out, cfg);
  northChapel(out, cfg);
  openWalk(out, cfg);
  westTower(out, cfg);
  ridgeTurret(out, cfg);
}
export const buildSkyline = outward((out) => build(out, tiers[0]), { grade: -3, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, tiers[1]), { grade: -3 });
export const buildStreet = outward((out) => build(out, tiers[2]), { grade: -3 });
export const buildCloseup = outward((out) => build(out, tiers[3]), { grade: -3 });
export const buildMaster = buildCloseup;
