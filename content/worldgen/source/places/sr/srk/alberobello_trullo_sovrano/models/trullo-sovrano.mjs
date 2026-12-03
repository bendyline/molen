import earcut from '../../../../../../../../packages/worldgen/node_modules/earcut/src/earcut.js';
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  fan,
  fbox,
  lathe,
  outwardRing,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  whitewash: { slot: 'wall', graph: 'stone_limestone_raw', roughness: 0.96 },
  facing: { slot: 'trim', graph: 'plaster_lime', roughness: 0.97 },
  roof: { slot: 'roof', graph: 'slate', roughness: 0.96 },
  threshold: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.98 },
  wood: { slot: 'door', graph: 'wood_plain', roughness: 0.92 },
  glass: { slot: 'window', localRef: 'palette:#e8e9e7', roughness: 0.57 },
};
const C = {
  white: rgb('dfddd3'),
  wash: rgb('ebe9e2'),
  rim: rgb('eee9dc'),
  warm: rgb('d4c9b7'),
  stone: rgb('bdb39e'),
  rubble: rgb('d3cbbc'),
  cap: rgb('d5cbb5'),
  roof: rgb('7d8082'),
  tile: rgb('868787'),
  dark: rgb('646367'),
  wood: rgb('574a41'),
  door: rgb('6b5748'),
  glass: rgb('353b3e'),
  pane: rgb('485051'),
  ochre: rgb('9d8a6b'),
};
const {
  plan,
  axes: { u, v },
  cornerElevations,
} = site;
const rotate = ([x, y, z]) => [x * u[0] + z * v[0], y, x * u[1] + z * v[1]];
const outline = outwardRing(plan);
const floor = Math.min(...cornerElevations) - 0.18;
const eave = 4.085;
const center = -1.88;
const front = plan[27][1];
const F = wallFace(plan[28], plan[27]);
const gap = [-6.88, 3.23];
const portals = [
  { x: -8.43, r: 0.65, by: 1.12, spring: 2.16, depth: 0.35, profile: 'flat' },
  { x: -5.15, r: 0.72, by: 1.13, spring: 2.12, depth: 0.42, profile: 'recess' },
  { x: center, r: 1.74, by: 0.095, spring: 2.17, depth: 1.59, profile: 'entry' },
  { x: 1.76, r: 0.68, by: 1.12, spring: 2.13, depth: 0.39, profile: 'recess' },
  { x: 5.91, r: 0.6, by: 0.054, spring: 2.52, depth: 0.18, profile: 'flat' },
];
const roofs = [
  { x: -0.52, z: 1.28, r: 3.86, rz: 3.67, base: 4.89, top: 14.0 },
  { x: -2.16, z: 4.71, r: 3.01, rz: 2.87, base: 4.58, top: 10.61 },
  { x: -8.76, z: 4.5, r: 2.42, rz: 2.49, base: 3.93, top: 6.08 },
  { x: 4.49, z: 4.59, r: 2.67, rz: 2.69, base: 3.98, top: 7.49 },
  { x: 4.48, z: 1.41, r: 2.22, rz: 2.14, base: 4.07, top: 6.77 },
  { x: 2.25, z: -1.33, r: 1.89, rz: 1.65, base: 4.06, top: 6.15 },
  { x: -5.51, z: -3.89, r: 2.48, rz: 2.17, base: 4.06, top: 7.58 },
  { x: -9.97, z: -4.56, r: 2.77, rz: 2.35, base: 4.05, top: 7.58 },
  { x: -11.04, z: -8.77, r: 2.52, rz: 2.42, base: 4.06, top: 7.14 },
  { x: -16.0, z: -10, r: 2.34, rz: 1.94, base: 4.06, top: 6.45 },
  { x: 13.95, z: 0.24, r: 2.66, rz: 2.39, base: 3.88, top: 7.03 },
  { x: 14.97, z: 4.38, r: 2.39, rz: 2.45, base: 3.88, top: 6.62 },
  { x: 14.67, z: 9.23, r: 2.39, rz: 2.27, base: 3.72, top: 6.28 },
];
function safeTint(c, i, a = 0.077) {
  const f = 1 + a * ((Math.imul(i + 139, 0x3c462b8d) >>> 16) / 32767 - 1);
  return c.map((v) => v * f);
}
function wallSpan(out, Fc, slot, a, b, low, high, z, c) {
  if (b - a < 0.003 || high - low < 0.003) return;
  quad4(out, slot, Fc.P(a, low, z), Fc.P(b, low, z), Fc.P(b, high, z), Fc.P(a, high, z), c);
}
function roofDeck(out, ring, y, slot, c) {
  const t = earcut(ring.flat());
  const v = (i) => [ring[i][0], y, ring[i][1]];
  for (let i = 0; i < t.length; i += 3) {
    const [a, b, d] = t.slice(i, i + 3).map(v);
    const area = (b[0] - a[0]) * (d[2] - a[2]) - (b[2] - a[2]) * (d[0] - a[0]);
    if (area > 1e-8) tri(out, slot, a, d, b, c);
    else if (area < -1e-8) tri(out, slot, a, b, d, c);
  }
}
function fenestration(out, opening, stage, i) {
  const { x, r, by, spring, depth, profile } = opening;
  const m = x - plan[28][0],
    b = m - r,
    e = m + r,
    detail = [4, 7, 12, 20][stage];
  const recessed = profile !== 'flat',
    entry = profile === 'entry',
    back = -depth;
  const arc = recessed
      ? roundArch(r, detail)
      : [
          [-r, 0],
          [r, 0],
        ],
    outer = roundArch(r + (entry ? 0.245 : 0.126), detail);
  const p = ([h, y], d) => F.P(m + h, spring + y, d);
  wallSpan(out, F, 'whitewash', b, e, floor, by, 0, C.white);
  for (let k = 1; k < arc.length; k++) {
    const a = arc[k - 1],
      b = arc[k];
    quad4(
      out,
      'whitewash',
      p(a, 0),
      p(b, 0),
      F.P(m + b[0], eave, 0),
      F.P(m + a[0], eave, 0),
      C.white,
    );
    quad4(
      out,
      'facing',
      p(b, 0.002),
      p(a, 0.002),
      p(a, back),
      p(b, back),
      safeTint(C.warm, i * 113 + k * 59, 0.072),
    );
    if (recessed && stage >= 1)
      quad4(
        out,
        'facing',
        p(a, 0.035),
        p(b, 0.035),
        p(outer[k], 0.043),
        p(outer[k - 1], 0.043),
        safeTint(C.rim, i * 97 + k * 121, 0.068),
      );
  }
  quad4(out, 'facing', F.P(b, by, 0), F.P(b, by, back), p(arc[0], back), p(arc[0], 0), C.warm);
  quad4(
    out,
    'facing',
    F.P(e, by, back),
    F.P(e, by, 0),
    p(arc.at(-1), 0),
    p(arc.at(-1), back),
    C.warm,
  );
  quad4(
    out,
    'threshold',
    F.P(b, by, 0),
    F.P(e, by, 0),
    F.P(e, by, back),
    F.P(b, by, back),
    C.stone,
  );
  if (entry) {
    const arcInner = roundArch(1.075, detail).map(([x, y]) => [x, 2.495 + y]);
    fan(
      out,
      'facing',
      [
        F.P(b, by, back),
        F.P(e, by, back),
        ...arc.map(({ 0: a, 1: y }) => F.P(m + a, spring + y, back)).toReversed(),
      ],
      C.wash,
    );
    fan(
      out,
      'threshold',
      arcInner.map(([x, y]) => F.P(m + x, y, back + 0.048)).toReversed(),
      C.ochre,
    );
    const w = 1.088;
    fbox(out, 'wood', F, m - w, m + w, by + 0.024, 2.5, back + 0.012, back + 0.105, C.wood);
    for (const x of [m - w * 0.5, m + w * 0.5]) {
      wallSpan(out, F, 'glass', x - 0.41, x + 0.41, 0.9, 2.29, back + 0.113, C.glass);
      if (stage >= 1) {
        wallSpan(out, F, 'wood', x - 0.016, x + 0.016, 0.91, 2.28, back + 0.125, C.door);
        wallSpan(out, F, 'wood', x - 0.41, x + 0.41, 1.66, 1.719, back + 0.125, C.door);
        wallSpan(
          out,
          F,
          'wood',
          x - 0.411,
          x + 0.411,
          0.324,
          0.766,
          back + 0.106,
          safeTint(C.door, i * 217),
        );
      }
    }
    if (stage >= 2) {
      for (const [j, rx] of [-0.72, -0.46, -0.13, 0.23, 0.57, 0.72].entries()) {
        const h = 2.64 + 0.094 * (j % 4),
          tone = safeTint(j % 2 ? C.ochre : C.dark, 93 * j, 0.082);
        wallSpan(
          out,
          F,
          'threshold',
          m + rx - 0.058,
          m + rx + 0.064,
          h,
          h + 0.22 + 0.11 * (j % 3),
          back + 0.06,
          tone,
        );
      }
      wallSpan(out, F, 'threshold', m - 0.027, m + 0.027, 2.83, 3.48, back + 0.064, C.dark);
      wallSpan(out, F, 'threshold', m - 0.185, m + 0.185, 3.255, 3.312, back + 0.066, C.dark);
    }
  } else {
    if (recessed) {
      fan(
        out,
        'facing',
        [F.P(b, by, back), F.P(e, by, back), ...arc.map((a) => p(a, back)).toReversed()],
        C.warm,
      );
      wallSpan(out, F, 'wood', b + 0.12, e - 0.12, by, 2.215, back + 0.013, C.wood);
      wallSpan(out, F, 'glass', b + 0.2, e - 0.2, by + 0.095, 2.113, back + 0.025, C.pane);
    } else wallSpan(out, F, 'wood', b, e, by, spring, back + 0.022, C.wood);
    if (stage >= 1)
      wallSpan(
        out,
        F,
        'wood',
        m - 0.037,
        m + 0.039,
        by + 0.028,
        spring - 0.062,
        back + 0.042,
        C.door,
      );
  }
}
function facade(out, stage) {
  const left = plan[28][0],
    right = plan[27][0];
  let start = 0;
  for (const [i, p] of portals.entries()) {
    wallSpan(out, F, 'whitewash', start, p.x - left - p.r, floor, eave, 0, C.white);
    fenestration(out, p, stage, i);
    start = p.x - left + p.r;
  }
  wallSpan(out, F, 'whitewash', start, right - left, floor, eave, 0, C.white);
  const P = (x, y, d = 0) => [x, y, front + d];
  const roof = 8.43;
  const leftSide = gap[0],
    rightSide = gap[1];
  const window = [center - 0.57, center + 0.58],
    lo = 5.74,
    hi = 7.11;
  const rise = (x) =>
    x < center
      ? eave + ((roof - eave) * (x - leftSide)) / (center - leftSide)
      : eave + ((roof - eave) * (rightSide - x)) / (rightSide - center);
  tri(
    out,
    'whitewash',
    P(leftSide, eave, 0),
    P(window[0], eave, 0),
    P(window[0], rise(window[0]), 0),
    C.white,
  );
  tri(
    out,
    'whitewash',
    P(window[1], eave, 0),
    P(rightSide, eave, 0),
    P(window[1], rise(window[1]), 0),
    C.white,
  );
  quad4(
    out,
    'whitewash',
    P(window[0], eave, 0),
    P(window[1], eave, 0),
    P(window[1], lo, 0),
    P(window[0], lo, 0),
    C.white,
  );
  quad4(
    out,
    'whitewash',
    P(window[0], hi, 0),
    P(window[1], hi, 0),
    P(window[1], rise(window[1]), 0),
    P(window[0], rise(window[0]), 0),
    C.white,
  );
  tri(
    out,
    'whitewash',
    P(window[0], rise(window[0]), 0),
    P(window[1], rise(window[1]), 0),
    P(center, roof, 0),
    C.white,
  );
  // The slate roof behind the masonry gable joins the front pair of cones.
  const ridge = P(center, roof - 0.13, -0.04);
  const ridgeBack = P(center - 0.46, roof - 0.26, -3.88);
  const westEave = P(leftSide - 0.05, eave + 0.06, -0.04);
  const eastEave = P(rightSide + 0.05, eave + 0.06, -0.04);
  const westBack = P(leftSide - 0.05, eave + 0.12, -3.88);
  const eastBack = P(rightSide + 0.05, eave + 0.12, -3.88);
  quad4(out, 'roof', westEave, ridge, ridgeBack, westBack, C.roof);
  quad4(out, 'roof', ridge, eastEave, eastBack, ridgeBack, C.roof);
  tri(out, 'whitewash', westBack, ridgeBack, eastBack, C.white);
  const inner = wallFace([window[0], front], [window[1], front]);
  fbox(out, 'threshold', inner, -0.19, 1.32, lo - 0.14, lo, -0.19, 0.226, C.warm);
  fbox(out, 'wood', inner, 0.002, 1.148, lo + 0.04, hi, -0.142, -0.011, C.wood);
  wallSpan(out, inner, 'glass', 0.102, 1.06, lo + 0.126, hi - 0.095, 0.002, C.glass);
  wallSpan(out, inner, 'wood', 0.56, 0.61, lo + 0.111, hi - 0.062, 0.026, C.wood);
  for (const e of [leftSide, rightSide]) {
    beam(
      out,
      'facing',
      P(e, eave + 0.083, 0.087),
      P(center, roof + 0.046, 0.087),
      0.216,
      0.235,
      C.rim,
    );
  }
  for (const [i, x] of [center - 0.99, center + 0.98, center].entries()) {
    const y = i === 2 ? 7.97 : 6.22;
    fbox(
      out,
      'threshold',
      F,
      x - left - 0.075,
      x - left + 0.072,
      y - 0.063,
      y + 0.061,
      0.006,
      0.041,
      C.ochre,
    );
  }
  if (stage >= 1)
    for (const x of [center - 1.47, center + 1.45]) {
      abox(
        out,
        'threshold',
        [x - 0.34, 0.059, front - 0.08],
        [x + 0.34, 0.69, front + 0.26],
        C.rubble,
      );
      abox(
        out,
        'threshold',
        [x - 0.39, 0.66, front - 0.137],
        [x + 0.39, 0.754, front + 0.297],
        C.rim,
      );
    }
}
function towerMass(out, stage) {
  const ridge = [
    [-5.13, 4.98],
    [1.63, 5.06],
    [2.58, 2.36],
    [1.08, -1.96],
    [-2.49, -2.47],
    [-5.51, 0.31],
  ];
  const ring = outwardRing(ridge);
  for (const [i, a] of ring.entries()) {
    const F = wallFace(a, ring[(i + 1) % ring.length]);
    wallSpan(out, F, 'whitewash', 0, F.length, eave - 0.09, 5.31, 0, safeTint(C.white, i * 23));
    if (stage >= 1)
      wallSpan(
        out,
        F,
        'facing',
        0.013,
        F.length - 0.012,
        4.98,
        5.21,
        0.011,
        safeTint(C.wash, i * 235),
      );
  }
  roofDeck(out, ring, 5.275, 'roof', C.roof);
}
function courseCone(out, stage, p, i) {
  const { x, z, r, rz, base, top } = p;
  const tip = Math.min(0.161, r * 0.075),
    b = top - base;
  const count = [2, 5, 15, 27][stage] + (i < 2 ? [1, 3, 7, 12][stage] : 0);
  const sides = [6, 10, 21, 37][stage] + (i === 0 ? [2, 4, 7, 9][stage] : 0);
  const mesh = [];
  for (let j = 0; j <= count; j++) {
    const t = j / count,
      y = base + t * (b - (i === 0 ? 0.51 : 0.335));
    const curve = 0.82 * Math.pow(1 - t, 1.49) + 0.18 * Math.pow(1 - t, 0.37);
    const shift = stage >= 2 ? (j % 2 ? -0.014 : 0.019) : 0;
    mesh.push([y, tip + (r - tip) * curve + shift, tip + (rz - tip) * curve + shift]);
  }
  lathe(out, 'roof', [x, z], mesh, sides, safeTint(C.roof, i * 137, 0.135));
  if (stage >= 1) {
    const k = i < 2 ? 0.135 : 0.102;
    lathe(
      out,
      'facing',
      [x, z],
      [
        [mesh.at(-1)[0] - 0.038, tip, tip],
        [top - 0.196, tip * 0.82, tip * 0.82],
        [top - 0.066, tip * 1.04, tip * 1.04],
        [top, k, k],
      ],
      stage > 2 ? 13 : stage === 2 ? 8 : 6,
      C.cap,
    );
    if (stage >= 3 && i < 3) {
      const offset = 0.018 * (i % 2);
      for (let n = 0; n < 9; n++) {
        const theta = (n / 9) * 2 * Math.PI + i * 0.37,
          z0 = z + (rz + offset) * Math.sin(theta),
          x0 = x + (r + offset) * Math.cos(theta);
        const d = 0.051 * (n % 3),
          segment = 0.187 + (n % 3) * 0.024;
        const a = [x0, base - 0.026, z0],
          b = [x0 + segment * Math.sin(theta), base - 0.02, z0 - segment * Math.cos(theta)];
        beam(out, 'roof', a, b, 0.102, 0.079 + d, safeTint(C.tile, 31 * n + i * 173));
      }
    }
  } else if (i < 4)
    lathe(
      out,
      'facing',
      [x, z],
      [
        [mesh.at(-1)[0] - 0.021, tip, tip],
        [top, 0.102, 0.102],
      ],
      5,
      C.cap,
    );
}
function chimney(out, stage, x, z, from, top, size, i) {
  const tint = safeTint(C.wash, i * 171, 0.081);
  const narrow = size * 0.78,
    mid = from + (top - from) * 0.37;
  const rings = [
    [from, size, size],
    [mid, narrow * 0.92, narrow * 0.99],
    [top - 0.15, narrow * 0.72, narrow * 0.83],
  ];
  lathe(out, 'facing', [x, z], rings, 4, tint, { rotation: Math.PI / 4 });
  abox(
    out,
    'threshold',
    [x - size * 0.65, top - 0.116, z - size * 0.61],
    [x + size * 0.65, top + 0.075, z + size * 0.61],
    safeTint(C.dark, 127 * i),
  );
  if (stage >= 2)
    abox(
      out,
      'wood',
      [x - size * 0.24, top + 0.074, z - size * 0.14],
      [x + size * 0.23, top + 0.085, z + size * 0.14],
      C.wood,
    );
}
function full(out, stage) {
  const wrap = (m) => (s, r, p, n, uv, c) => out[m](s, r, p.map(rotate), rotate(n), uv, c);
  const mesh = {
    addTriangle: wrap('addTriangle'),
    addQuad: wrap('addQuad'),
    addConvexPolygon: wrap('addConvexPolygon'),
  };
  roofDeck(mesh, outline, eave - 0.066, 'roof', C.dark);
  for (const [i, a] of outline.entries()) {
    const b = outline[(i + 1) % outline.length];
    if ((a === plan[28] && b === plan[27]) || (a === plan[27] && b === plan[28])) continue;
    const F = wallFace(a, b);
    wallSpan(mesh, F, 'whitewash', 0, F.length, floor, eave, 0, safeTint(C.white, i * 327, 0.085));
    if (F.length > 3.2 && stage >= 1) {
      wallSpan(
        mesh,
        F,
        'facing',
        0.033,
        F.length - 0.045,
        eave - 0.25,
        eave - 0.1,
        0.061,
        safeTint(C.wash, i * 71, 0.058),
      );
      const mid = F.length * 0.54;
      if (i % 4 === 0) {
        wallSpan(mesh, F, 'wood', mid - 0.49, mid + 0.49, 0.09, 2.224, 0.023, C.wood);
        wallSpan(mesh, F, 'glass', mid - 0.39, mid + 0.39, 1.43, 2.086, 0.037, C.glass);
      }
    }
  }
  facade(mesh, stage);
  towerMass(mesh, stage);
  roofs.forEach((p, i) => {
    courseCone(mesh, stage, p, i);
  });
  chimney(mesh, stage, -9.82, 3.18, 4.46, 8.25, 0.59, 0);
  chimney(mesh, stage, -7.22, 5.01, 4.76, 7.64, 0.65, 1);
  chimney(mesh, stage, 6.88, 4.59, 4.25, 7.89, 0.49, 2);
}
export const buildSkyline = (out) => full(out, 0);
export const buildDistrict = (out) => full(out, 1);
export const buildStreet = (out) => full(out, 2);
export const buildCloseup = (out) => full(out, 3);
export const buildMaster = buildCloseup;
