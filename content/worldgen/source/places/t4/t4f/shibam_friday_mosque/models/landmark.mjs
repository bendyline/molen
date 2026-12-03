import {
  facade,
  fan,
  fbox,
  lathe,
  outwardRing,
  pointedArch,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import plan from '../mosque-plan.json' with { type: 'json' };

export const surfaces = {
  lime: { slot: 'wall', graph: 'plaster_lime', roughness: 0.95 },
  base: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.98 },
  roof: { slot: 'roof', graph: 'plaster_lime', roughness: 0.98 },
  cedar: { slot: 'trim', graph: 'wood_plain', roughness: 0.92 },
  louver: { slot: 'roof', graph: 'metal_corrugated', roughness: 0.83 },
  trim: { slot: 'trim', graph: 'stucco', roughness: 0.94 },
};
const [X, Z] = plan.axis;
const map = ([u, v]) => [u * X[0] + v * Z[0], u * X[1] + v * Z[1]];
const P = ([u, v], y) => [u * X[0] + v * Z[0], y, u * X[1] + v * Z[1]];
const F = facade([0, 0], X),
  rotation = Math.atan2(X[1], X[0]);
const ivory = rgb('eee7d7'),
  chalk = rgb('f3ecd9'),
  shelter = rgb('767f77'),
  capWhite = rgb('f0e9d8');
const sand = rgb('c7b898'),
  paving = rgb('c5bda7'),
  shadow = rgb('514b3d'),
  wood = rgb('6f5940');
const tint = (c, s) => c.map((v) => v * s);
const noise = (i, j) => ((((i * 519 + j * 317 + 86) % 1009) + 1009) % 1009) / 1008;
const outer = outwardRing(plan.roofShell),
  court = outwardRing(plan.courtyard);
const floor = 1.13,
  eave = 5.34,
  lower = -1.62;
const box = (out, mat, n, w, s, e, y, Y, color, bottom = false) =>
  fbox(out, mat, F, n, w, y, Y, s, e, color, { bottom });

function cap(out, slot, rings, y, color, down = false) {
  const points = rings.flat(),
    holes = rings.slice(1).map((_, i) => rings.slice(0, i + 1).reduce((v, r) => v + r.length, 0));
  const faces = earcut(points.flat(), holes);
  for (let i = 0; i < faces.length; i += 3) {
    const [a, b, c] = faces.slice(i, i + 3).map((j) => points[j]);
    const area = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]);
    if (Math.abs(area) < 1e-9) continue;
    const [u, v] = area > 0 !== down ? [c, b] : [b, c];
    tri(out, slot, P(a, y), P(u, y), P(v, y), color);
  }
}
function polygonVolume(out, ring, y, Y, fill, roof = fill) {
  const r = outwardRing(ring);
  for (const [i, a] of r.entries()) {
    const b = r[(i + 1) % r.length];
    quad4(out, 'lime', P(a, y), P(b, y), P(b, Y), P(a, Y), fill);
  }
  cap(out, 'roof', [r], Y, roof);
}

function arches(out, f, l, r, half, low, spring, rise, top, depth, seg, skin, rear = true) {
  const u = (l + r) * 0.5;
  const outline = pointedArch(half, rise, seg).map(([x, y]) => [u + x, spring + y]);
  const c = tint(ivory, skin);
  fbox(out, 'lime', f, l, u - half, low, top, -depth, 0, c);
  fbox(out, 'lime', f, u + half, r, low, top, -depth, 0, c);
  for (let j = 0; j < outline.length - 1; j++) {
    const [a, y] = outline[j],
      [b, h] = outline[j + 1];
    const A = f.P(a, y, 0),
      B = f.P(b, h, 0),
      C = f.P(b, top, 0),
      D = f.P(a, top, 0);
    const a0 = f.P(a, y, -depth),
      b0 = f.P(b, h, -depth);
    quad4(out, 'lime', A, B, C, D, c);
    if (rear) quad4(out, 'lime', b0, a0, f.P(a, top, -depth), f.P(b, top, -depth), c);
    quad4(out, 'lime', B, A, a0, b0, tint(c, 0.86));
  }
}

function trimOpening(out, f, u, b, half, spring, rise, seg, c, thick = 0.1, relief = 0.02) {
  const shape = rise === half ? roundArch(half, seg * 2) : pointedArch(half, rise, seg);
  const inner = shape.map(([x, h]) => [u + x, spring + h]);
  inner.unshift([u - half, b]);
  inner.push([u + half, b]);
  const p = [inner[0], inner.at(-1), ...inner.slice(1, -1).reverse()];
  fan(
    out,
    'cedar',
    p.map(([x, y]) => f.P(x, y, relief)),
    c,
  );
  for (let i = 0; i < inner.length - 1; i++) {
    const [x, y] = inner[i],
      [z, w] = inner[i + 1];
    const d = (q) => (q > u ? thick : -thick);
    const y0 = i === 0 ? 0 : thick,
      y1 = i === inner.length - 2 ? 0 : thick;
    quad4(
      out,
      'trim',
      f.P(x, y, relief + 0.003),
      f.P(z, w, relief + 0.003),
      f.P(z + d(z), w + y1, relief + 0.045),
      f.P(x + d(x), y + y0, relief + 0.045),
      chalk,
    );
  }
}

function eastPortals(out, f, cfg) {
  for (const x of [f.length * 0.31, f.length * 0.67]) {
    trimOpening(out, f, x, floor + 0.08, 0.62, 3.61, 0.71, cfg.arc, wood, 0.21, 0.055);
    fbox(out, 'trim', f, x - 0.92, x + 0.92, 4.53, 4.73, -0.025, 0.285, chalk);
    for (const u of [x - 0.86, x + 0.86]) {
      fbox(out, 'lime', f, u - 0.1, u + 0.11, floor + 0.03, 4.53, -0.015, 0.227, capWhite);
      fbox(out, 'lime', f, u - 0.105, u + 0.105, 4.72, 4.93, -0.045, 0.203, chalk);
      fan(
        out,
        'lime',
        [
          [u - 0.11, 4.93],
          [u + 0.11, 4.93],
          [u, 5.22],
        ].map(([a, b]) => f.P(a, b, 0.197)),
        capWhite,
      );
    }
  }
}
function envelope(out, cfg) {
  for (const [i, a] of outer.entries()) {
    const b = outer[(i + 1) % outer.length],
      f = wallFace(map(a), map(b));
    const c = tint(ivory, 0.94 + noise(i, 9) * 0.105);
    quad4(
      out,
      'base',
      P(a, lower),
      P(b, lower),
      P(b, floor + 0.09),
      P(a, floor + 0.09),
      tint(sand, 0.93 + noise(i, 23) * 0.12),
    );
    quad4(out, 'lime', P(a, floor + 0.08), P(b, floor + 0.08), P(b, eave), P(a, eave), c);
    if (cfg.detail === 0) continue;
    quad4(out, 'lime', P(b, floor), P(a, floor), P(a, eave), P(b, eave), tint(c, 0.89));
    if (cfg.detail >= 2)
      fbox(out, 'trim', f, 0, f.length, eave - 0.12, eave + 0.08, -0.2, 0.022, tint(chalk, 0.985));
    fbox(out, 'lime', f, 0, f.length, eave + 0.07, eave + 0.51, -0.24, 0, c);
    if (cfg.detail >= 2)
      fbox(out, 'roof', f, 0, f.length, eave + 0.5, eave + 0.565, -0.263, 0.02, capWhite);
    if (f.length < 5) continue;
    if (cfg.detail >= 2 && f.normal[0] > 0.83 && (a[1] + b[1]) * 0.5 > 11 && f.length > 8) {
      eastPortals(out, f, cfg);
      continue;
    }
    const longCourtSide = (a[1] + b[1]) * 0.5 > 17 || (a[0] + b[0]) * 0.5 > 17;
    const n = longCourtSide ? Math.floor(f.length / 2.32) : Math.floor(f.length / 4.52);
    for (let j = 0; j < n; j++) {
      const x = ((j + 0.5) * f.length) / n;
      if (cfg.detail === 1) {
        if (j % 2 === 0)
          quad4(
            out,
            'cedar',
            f.P(x - 0.27, 2.96, 0.024),
            f.P(x + 0.27, 2.96, 0.024),
            f.P(x + 0.27, 3.66, 0.024),
            f.P(x - 0.27, 3.66, 0.024),
            shadow,
          );
        continue;
      }
      if (longCourtSide) {
        trimOpening(
          out,
          f,
          x,
          2.52,
          0.38,
          3.31,
          0.48,
          cfg.arc,
          tint(shadow, 0.89 + noise(i, j) * 0.23),
          0.087,
          0.019,
        );
        fbox(out, 'trim', f, x - 0.41, x + 0.41, 2.501, 2.55, 0.01, 0.108, capWhite);
        if (cfg.detail < 2) continue;
        for (let m = 0; m < 3; m++) {
          const u = x + (m - 1) * 0.18;
          fbox(
            out,
            'cedar',
            f,
            u - 0.019,
            u + 0.02,
            2.53,
            3.43,
            0.021,
            0.073,
            tint(wood, 0.95 + noise(i, m) * 0.1),
          );
        }
      } else {
        fbox(out, 'cedar', f, x - 0.2, x + 0.2, 3.37, 3.97, 0.009, 0.05, tint(shadow, 0.9));
        fbox(out, 'lime', f, x - 0.235, x + 0.235, 3.335, 3.388, 0.015, 0.076, chalk);
      }
    }
  }
  cap(out, 'roof', [outer, court], eave, capWhite);
  cap(out, 'roof', [outer, court], eave - 0.23, sand, true);
  cap(out, 'base', [outer], floor, paving);
}

function courtyardLattice(out, f, cfg) {
  const n = Math.round(f.length / 0.44),
    span = f.length / n;
  fbox(out, 'trim', f, 0, f.length, eave + 0.28, eave + 0.39, -0.23, 0.062, chalk);
  fbox(out, 'lime', f, 0, f.length, eave + 0.75, eave + 0.82, -0.17, 0.044, chalk);
  for (let i = 0; i < n; i++) {
    const u = i * span,
      a = eave + 0.39,
      b = eave + 0.76;
    if (cfg.detail >= 2) {
      quad4(
        out,
        'lime',
        f.P(u, a, 0.022),
        f.P(u + 0.075, a, 0.022),
        f.P(u + span, b, 0.022),
        f.P(u + span - 0.075, b, 0.022),
        capWhite,
      );
      quad4(
        out,
        'lime',
        f.P(u + span - 0.075, a, 0.024),
        f.P(u + span, a, 0.024),
        f.P(u + 0.075, b, 0.024),
        f.P(u, b, 0.024),
        capWhite,
      );
    }
    if (i % 6 !== 0) continue;
    fbox(out, 'lime', f, u - 0.12, u + 0.14, a - 0.05, b + 0.13, -0.19, 0.105, chalk);
    fan(
      out,
      'lime',
      [
        [u - 0.12, b + 0.13],
        [u + 0.14, b + 0.13],
        [u + 0.04, b + 0.35],
      ].map(([x, y]) => f.P(x, y, 0.105)),
      chalk,
    );
  }
}
function courtyard(out, cfg) {
  if (!cfg.detail) return;
  const loop = court.slice().reverse();
  for (const [i, a] of loop.entries()) {
    const b = loop[(i + 1) % loop.length],
      f = wallFace(map(a), map(b));
    const n = cfg.detail === 1 ? 5 : 7,
      span = f.length / n;
    const depth = i % 2 === 0 ? 2.12 : 2.14;
    const wall = [
      f.P(0, floor, -depth),
      f.P(f.length, floor, -depth),
      f.P(f.length, eave - 0.225, -depth),
      f.P(0, eave - 0.225, -depth),
    ];
    quad4(out, 'lime', ...wall, tint(ivory, 0.83 + noise(i, 17) * 0.08));
    if (cfg.detail >= 2) {
      for (const k of [1, 3, 5]) {
        const u = (k + 0.5) * span;
        trimOpening(
          out,
          f,
          u,
          floor + 0.027,
          0.4,
          2.89,
          0.6,
          4,
          tint(wood, k === 3 ? 0.62 : 0.9),
          0.073,
          -depth + 0.021,
        );
      }
      fbox(
        out,
        'trim',
        f,
        0,
        f.length,
        floor,
        floor + 0.139,
        -depth - 0.02,
        -depth + 0.059,
        tint(sand, 0.95),
      );
    }
    const foot = (u) => {
      const [x, , z] = f.P(u, 0, -0.272);
      const cyl = [
        [floor, 0.245, 0.245],
        [floor + 0.15, 0.258, 0.258],
        [floor + 0.204, 0.198, 0.198],
        [2.86, 0.197, 0.197],
        [2.94, 0.24, 0.24],
      ];
      lathe(
        out,
        'lime',
        [x, z],
        cfg.detail === 1 ? [cyl[0], cyl[4]] : cyl,
        cfg.detail >= 2 ? 10 : 6,
        chalk,
        { rotation, capTop: false },
      );
    };
    for (let j = 0; j < n; j++) {
      const l = j * span,
        r = l + span;
      arches(
        out,
        f,
        l,
        r,
        span * 0.407,
        2.876,
        2.96,
        1.23,
        eave + 0.019,
        0.55,
        cfg.arc,
        0.97 + noise(i, j) * 0.07,
        cfg.detail >= 2,
      );
      foot(l);
      const u = l + 0.17;
      if (cfg.detail < 2) continue;
      fbox(out, 'trim', f, u - 0.13, u + 0.16, 2.88, 3.021, -0.59, 0.035, chalk);
      fbox(
        out,
        'trim',
        f,
        u - 0.16,
        u + 0.16,
        floor,
        floor + 0.18,
        -0.56,
        0.041,
        tint(sand, 0.95 + noise(i, j) * 0.13),
      );
    }
    foot(f.length);
    fbox(out, 'lime', f, 0, f.length, eave - 0.03, eave + 0.294, -0.32, 0.04, chalk);
    courtyardLattice(out, f, cfg);
    if (cfg.detail >= 2)
      for (let j = 0; j < Math.floor(f.length / 0.68); j++) {
        const u = 0.27 + j * 0.68;
        fbox(out, 'cedar', f, u, u + 0.097, eave - 0.435, eave - 0.319, -1.72, -0.55, wood, {
          bottom: true,
        });
      }
  }
  if (cfg.detail < 2) return;
  const [x0, z0] = [-9.7, -0.29],
    [x1, z1] = [5.58, 16.16];
  for (let u = x0; u < x1; u += 1.22)
    box(out, 'base', u, u + 0.016, z0, z1, floor + 0.002, floor + 0.015, tint(sand, 0.9));
  for (let z = z0; z < z1; z += 1.37)
    box(out, 'base', x0, x1, z, z + 0.016, floor + 0.002, floor + 0.015, tint(sand, 0.91));
}

function attachedRoofRanges(out, cfg) {
  const north = [
    [-4.95, -20.6],
    [19.62, -20.21],
    [19.23, -1.53],
    [16.66, -1.69],
    [16.66, 0.11],
    [6.62, 0.17],
    [6.52, -1.09],
    [-4.92, -1.1],
  ];
  const west = [
    [-21.7, -4.46],
    [-10.38, -4.12],
    [-10.41, 17.38],
    [-21.81, 17.78],
  ];
  polygonVolume(out, north, eave - 0.021, 6.66, chalk, tint(chalk, 0.99));
  polygonVolume(out, west, eave - 0.024, 5.62, ivory, tint(chalk, 0.965));
  const eastRoom = [
    [12.24, -18.44],
    [19.13, -18.21],
    [18.92, -2.32],
    [12.34, -2.67],
  ];
  polygonVolume(out, eastRoom, 6.65, 7.32, chalk, capWhite);
  const canopy = [
    [-3.06, -17.54],
    [10.51, -17.31],
    [10.69, -10.68],
    [-2.98, -10.96],
  ];
  polygonVolume(out, canopy, 6.65, 7.07, tint(chalk, 0.91), tint(sand, 0.96));
  if (cfg.detail > 0) {
    box(out, 'louver', -2.72, 10.14, -17.22, -11.11, 7.063, 7.098, shelter);
    for (const [i, a] of outwardRing(eastRoom).entries()) {
      const r = outwardRing(eastRoom),
        f = wallFace(map(a), map(r[(i + 1) % r.length]));
      fbox(out, 'lime', f, 0, f.length, 7.29, 7.57, -0.2, 0.04, tint(chalk, 0.98));
    }
  }
}

function minaret(out, cfg) {
  const [x, z] = [10.67, 18.1],
    tall = 20.15;
  const [lo, hi] = [x - 1.53, x + 1.53];
  const [north, south] = [z - 1.48, z + 1.48];
  box(out, 'lime', lo, hi, north, south, floor, 4.49, tint(chalk, 0.97));
  const square = [
    [lo, north],
    [hi, north],
    [hi, south],
    [lo, south],
  ];
  const stages = [
    [floor, 4.49, 1.53],
    [4.45, 8.64, 1.48],
    [8.6, 11.95, 1.29],
    [11.89, 14.73, 1.11],
  ];
  const roundNet = (f, u, y, r, d) =>
    Array.from({ length: cfg.detail >= 2 ? 12 : 7 }, (_, j) => {
      const a = (2 * Math.PI * j) / (cfg.detail >= 2 ? 12 : 7);
      return f.P(u + r * Math.cos(a), y + r * Math.sin(a), d);
    });
  for (const [t, [a, b, w]] of stages.entries()) {
    const n = z - w,
      s = z + w;
    if (t !== 0) box(out, 'lime', x - w, x + w, n, s, a, b, tint(chalk, 0.99 + t * 0.012));
    box(out, 'trim', x - w - 0.118, x + w + 0.118, n - 0.118, s + 0.118, b - 0.1, b + 0.135, chalk);
    if (!cfg.detail) continue;
    const r =
      w === 1.53
        ? square
        : [
            [x - w, n],
            [x + w, n],
            [x + w, s],
            [x - w, s],
          ];
    for (let i = 0; i < 4; i++) {
      const f = wallFace(map(r[(i + 1) % 4]), map(r[i]));
      const m = 0.5 * f.length;
      for (const u of [0.21, f.length - 0.21])
        fbox(out, 'lime', f, u - 0.1, u + 0.1, a + 0.11, b - 0.18, -0.025, 0.093, chalk);
      for (const u of [m - 0.43, m + 0.43]) {
        const y = b - 0.56;
        fan(out, 'trim', roundNet(f, u, y, 0.237, 0.076), chalk);
        fan(out, 'cedar', roundNet(f, u, y, 0.168, 0.089), shadow);
        if (cfg.detail < 2) continue;
        fbox(out, 'trim', f, u - 0.017, u + 0.017, y - 0.141, y + 0.143, 0.091, 0.119, capWhite);
      }
      if (cfg.detail >= 2 && t === 0)
        for (const u of [m - 0.49, m + 0.49]) {
          fbox(out, 'cedar', f, u - 0.26, u + 0.26, a + 0.58, a + 1.7, 0.023, 0.061, wood);
          for (let j = 0; j < 6; j++)
            fbox(
              out,
              'lime',
              f,
              u - 0.235,
              u + 0.235,
              a + 0.65 + j * 0.16,
              a + 0.69 + j * 0.16,
              0.063,
              0.082,
              ivory,
            );
        }
    }
  }
  const center = map([x, z]);
  const profile = [
    [14.66, 1.32, 1.3],
    [14.85, 1.33, 1.31],
    [15.18, 1.22, 1.21],
    [15.44, 1.12, 1.12],
  ];
  const cupola = [
    [17.61, 1.01, 1.01],
    [17.82, 1.025, 1.025],
    [18.13, 0.99, 0.99],
    [18.45, 0.91, 0.91],
    [18.8, 0.73, 0.73],
    [19.17, 0.54, 0.54],
    [19.48, 0.35, 0.35],
    [19.63, 0.13, 0.13],
    [19.77, 0, 0],
  ];
  lathe(out, 'lime', center, profile, 8, chalk, {
    rotation: rotation + Math.PI / 8,
    capTop: false,
  });
  lathe(
    out,
    'roof',
    center,
    cfg.detail === 0 ? cupola.filter((_, i) => i % 2 === 0) : cupola,
    8,
    capWhite,
    { rotation: rotation + Math.PI / 8 },
  );
  lathe(
    out,
    'trim',
    center,
    [
      [19.65, 0.082, 0.082],
      [19.98, 0.057, 0.057],
      [tall, 0, 0],
    ],
    8,
    tint(sand, 0.84),
    { rotation },
  );
  const ring = Array.from({ length: 8 }, (_, i) => {
    const angle = (i * Math.PI) / 4 + rotation + Math.PI / 8;
    return [center[0] + Math.cos(angle) * 1.119, center[1] + Math.sin(angle) * 1.119];
  });
  for (let i = 0; i < 8; i++) {
    const f = wallFace(ring[(i + 1) % 8], ring[i]);
    arches(
      out,
      f,
      0,
      f.length,
      f.length * 0.26,
      15.38,
      16.59,
      0.39,
      17.63,
      0.21,
      cfg.arc,
      1,
      cfg.detail >= 2,
    );
    fbox(out, 'trim', f, 0, f.length, 15.35, 15.51, -0.23, 0.087, chalk);
    if (cfg.detail >= 2)
      fbox(out, 'cedar', f, f.length * 0.49, f.length * 0.51, 15.63, 16.8, -0.07, 0.01, wood);
  }
}

const tiers = [
  { detail: 0, arc: 2 },
  { detail: 1, arc: 2 },
  { detail: 2, arc: 5 },
  { detail: 3, arc: 7 },
];
function build(out, cfg) {
  envelope(out, cfg);
  courtyard(out, cfg);
  attachedRoofRanges(out, cfg);
  minaret(out, cfg);
}
export const buildSkyline = (out) => build(out, tiers[0]);
export const buildDistrict = (out) => build(out, tiers[1]);
export const buildStreet = (out) => build(out, tiers[2]);
export const buildCloseup = (out) => build(out, tiers[3]);
export const buildMaster = buildCloseup;
