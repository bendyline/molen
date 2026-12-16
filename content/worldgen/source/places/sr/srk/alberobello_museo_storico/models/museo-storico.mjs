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
  wash: { slot: 'wall', graph: 'stone_limestone_raw', roughness: 0.96 },
  facing: { slot: 'trim', graph: 'plaster_lime', roughness: 0.97 },
  roof: { slot: 'roof', graph: 'slate', roughness: 0.96 },
  cut: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.96 },
  timber: { slot: 'door', graph: 'wood_plain', roughness: 0.88 },
  glass: { slot: 'window', localRef: 'palette:#f2f0ec', roughness: 0.55 },
};
const C = {
  ivory: rgb('e9e6dc'),
  wash: rgb('f0ede3'),
  stone: rgb('e0d9c9'),
  plinth: rgb('c3bbab'),
  reveal: rgb('c6bcaa'),
  roof: rgb('828181'),
  eave: rgb('777470'),
  cap: rgb('b4ae9f'),
  brown: rgb('685043'),
  frame: rgb('463a34'),
  glass: rgb('34383b'),
  copper: rgb('5a7770'),
};
const {
  plan,
  palacePart,
  axes: { u, v },
  cornerElevations,
} = site;
const outline = outwardRing(plan);
const y0 = Math.min(...cornerElevations) - 0.17;
const wallHead = 2.76;
const pt = ([x, y, z]) => [x * u[0] + z * v[0], y, x * u[1] + z * v[1]];

// Generic cone layout on the OSM plan (way 409668377) for the published fifteen trulli: the widest
// square grid (5.05 m) aligned to the plan's longest edge and centred on its vertex centroid that
// fits fifteen cells at least 2.2 m inside the walls and clear of the mapped front part
// (way 409661833). Cones have a base radius of 0.48 x the spacing and the median photo-based apex
// height of the earlier model (6.27 m).
const roofSeeds = [
  { x: 8.52, z: -16.83, r: 2.42, rz: 2.42, top: 6.27 },
  { x: 8.26, z: -11.79, r: 2.42, rz: 2.42, top: 6.27 },
  { x: 12.78, z: -1.44, r: 2.42, rz: 2.42, top: 6.27 },
  { x: 7.74, z: -1.7, r: 2.42, rz: 2.42, top: 6.27 },
  { x: -7.39, z: -2.48, r: 2.42, rz: 2.42, top: 6.27 },
  { x: 12.52, z: 3.6, r: 2.42, rz: 2.42, top: 6.27 },
  { x: 7.48, z: 3.34, r: 2.42, rz: 2.42, top: 6.27 },
  { x: 2.44, z: 3.08, r: 2.42, rz: 2.42, top: 6.27 },
  { x: -2.61, z: 2.82, r: 2.42, rz: 2.42, top: 6.27 },
  { x: -7.65, z: 2.56, r: 2.42, rz: 2.42, top: 6.27 },
  { x: -12.69, z: 2.31, r: 2.42, rz: 2.42, top: 6.27 },
  { x: 2.18, z: 8.13, r: 2.42, rz: 2.42, top: 6.27 },
  { x: -2.87, z: 7.87, r: 2.42, rz: 2.42, top: 6.27 },
  { x: -3.13, z: 12.91, r: 2.42, rz: 2.42, top: 6.27 },
  { x: -18.26, z: 12.13, r: 2.42, rz: 2.42, top: 6.27 },
];
const edgeOpenings = new Map([
  [89, [{ offset: 0.58, width: 1.19, sill: 0.15, head: 2.16, type: 'palace' }]],
  [83, [{ offset: 0.61, width: 1.28, sill: 0.08, head: 2.35, type: 'arch' }]],
  [81, [{ offset: 0.5, width: 0.66, sill: 1.04, head: 1.97, type: 'window' }]],
  [80, [{ offset: 0.51, width: 0.68, sill: 1.11, head: 1.93, type: 'window' }]],
  [84, [{ offset: 0.34, width: 1.01, sill: 0.11, head: 2.13, type: 'arch' }]],
  [85, [{ offset: 0.48, width: 1.12, sill: 0.08, head: 2.04, type: 'arch' }]],
  [79, [{ offset: 0.47, width: 1.13, sill: 0.0, head: 2.16, type: 'arch' }]],
  [58, [{ offset: 0.57, width: 0.72, sill: 0.7, head: 1.54, type: 'window' }]],
  [59, [{ offset: 0.53, width: 1.08, sill: -0.24, head: 1.96, type: 'arch' }]],
  [50, [{ offset: 0.48, width: 0.79, sill: 0.04, head: 1.72, type: 'rect' }]],
  [
    37,
    [
      { offset: 0.31, width: 0.88, sill: 0.01, head: 2.12, type: 'arch' },
      { offset: 0.73, width: 0.73, sill: 0.55, head: 1.45, type: 'window' },
    ],
  ],
  [30, [{ offset: 0.56, width: 0.63, sill: 0.95, head: 1.56, type: 'window' }]],
]);
const tint = (c, i, k = 0.06) =>
  c.map((v) => v * (1 + k * ((Math.imul(i + 514, 0x27d4eb2d) >>> 16) / 32768 - 1)));
function span(out, F, slot, l, r, low, high, d, c) {
  if (r - l < 0.004 || high - low < 0.004) return;
  quad4(out, slot, F.P(l, low, d), F.P(r, low, d), F.P(r, high, d), F.P(l, high, d), c);
}
function upTriangle(out, slot, a, b, c, color) {
  const d = (b[0] - a[0]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[0] - a[0]);
  if (d < 0) tri(out, slot, a, b, c, color);
  if (d > 0) tri(out, slot, a, c, b, color);
}
function deck(out) {
  const ts = earcut(outline.flat());
  const level = ([x, z]) => [x, wallHead - 0.035 + Math.max(-0.16, Math.min(0.24, -z * 0.009)), z];
  for (let i = 0; i < ts.length; i += 3)
    upTriangle(out, 'roof', ...ts.slice(i, i + 3).map((i) => level(outline[i])), C.eave);
}
function trimHood(out, F, x, r, spring, top, stage, arched) {
  const left = F.P(x - r, top - 0.044, 0.005),
    right = F.P(x + r, top - 0.044, 0.005),
    high = F.P(x, top + 0.78, 0.053);
  tri(out, 'facing', left, right, high, C.wash);
  const backLeft = F.P(x - r, top - 0.044, -0.22);
  const backRight = F.P(x + r, top - 0.044, -0.22);
  const backHigh = F.P(x, top + 0.78, -0.22);
  tri(out, 'facing', backRight, backLeft, backHigh, C.wash);
  quad4(out, 'roof', left, high, backHigh, backLeft, C.roof);
  quad4(out, 'roof', high, right, backRight, backHigh, C.roof);
  beam(out, 'facing', left, high, 0.117, 0.145, C.stone);
  beam(out, 'facing', high, right, 0.117, 0.145, C.stone);
  if (stage >= 2 && arched) {
    for (const [y, w] of [
      [top + 0.28, 0.08],
      [top + 0.4, 0.1],
      [top + 0.57, 0.115],
    ]) {
      span(out, F, 'facing', x - w, x + w, y, y + 0.035, 0.076, C.stone);
    }
  }
}
function opening(out, F, room, data, stage, i, grade) {
  const { offset, width, type } = data;
  const x = F.length * offset,
    r = width * 0.5,
    low = data.sill + Math.max(-0.18, grade + 0.04);
  const window = type === 'window',
    arched = type === 'arch',
    palace = type === 'palace';
  const top = Math.min(room - 0.11, data.head + Math.max(-0.18, grade + 0.04));
  const spring = top - (arched ? r * 0.68 : 0);
  const back = -(arched ? 0.38 : window ? 0.19 : 0.22);
  const cut = arched
    ? roundArch(r, [5, 7, 12, 17][stage]).map(([x, y]) => [x, y * 0.68])
    : [
        [-r, 0],
        [r, 0],
      ];
  const p = ([a, y], d) => F.P(x + a, spring + y, d);
  span(out, F, 'wash', x - r, x + r, y0, low, 0, C.ivory);
  for (let j = 1; j < cut.length; j++) {
    const a = cut[j - 1],
      b = cut[j];
    quad4(out, 'wash', p(a, 0), p(b, 0), F.P(x + b[0], room, 0), F.P(x + a[0], room, 0), C.ivory);
    quad4(
      out,
      'facing',
      p(b, 0.001),
      p(a, 0.001),
      p(a, back),
      p(b, back),
      tint(C.reveal, i * 31 + j * 71, 0.071),
    );
  }
  quad4(
    out,
    'facing',
    F.P(x - r, low, 0),
    F.P(x - r, low, back),
    p(cut[0], back),
    p(cut[0], 0),
    C.reveal,
  );
  quad4(
    out,
    'facing',
    F.P(x + r, low, back),
    F.P(x + r, low, 0),
    p(cut.at(-1), 0),
    p(cut.at(-1), back),
    C.reveal,
  );
  quad4(
    out,
    'cut',
    F.P(x - r, low, 0),
    F.P(x + r, low, 0),
    F.P(x + r, low, back),
    F.P(x - r, low, back),
    C.plinth,
  );
  fan(
    out,
    'timber',
    [F.P(x - r, low, back), F.P(x + r, low, back), ...cut.map((a) => p(a, back)).toReversed()],
    C.brown,
  );
  if (window || (arched && stage >= 1)) {
    const ht = spring - 0.074;
    const foot = window ? low + 0.078 : low + 0.72;
    span(out, F, 'glass', x - r + 0.1, x + r - 0.1, foot, ht, back + 0.015, C.glass);
    if (stage >= 1) span(out, F, 'timber', x - 0.025, x + 0.025, foot, ht, back + 0.026, C.frame);
  }
  if (stage >= 2 && !window) {
    for (let j = 1; j < 7; j++) {
      const px = x - r + (j * width) / 7;
      span(
        out,
        F,
        'timber',
        px,
        px + 0.011,
        low + 0.055,
        arched ? low + 0.67 : spring - 0.06,
        back + 0.026,
        tint(C.frame, i + j, 0.14),
      );
    }
  }
  if (window && stage >= 1)
    fbox(
      out,
      'cut',
      F,
      x - r - 0.08,
      x + r + 0.08,
      low - 0.059,
      low + 0.003,
      back - 0.006,
      0.097,
      C.stone,
    );
  if (arched && [83, 85, 79, 59].includes(i) && stage >= 1)
    trimHood(out, F, x, r + 0.3, spring, room, stage, true);
  if (palace && stage >= 1)
    fbox(
      out,
      'facing',
      F,
      x - r - 0.28,
      x + r + 0.28,
      spring + 0.27,
      spring + 0.42,
      -0.003,
      0.168,
      C.stone,
    );
}
function walls(out, stage) {
  for (const [j, a] of outline.entries()) {
    const b = outline[(j + 1) % outline.length];
    const ia = plan.indexOf(a),
      ib = plan.indexOf(b),
      i = (ia + 1) % plan.length === ib ? ia : ib;
    const F = wallFace(a, b);
    const wallTop =
      i === 89 || i === 90 || i === 91
        ? 5.7
        : wallHead + Math.max(-0.13, Math.min(0.25, -0.009 * (a[1] + b[1]) * 0.5));
    const ops = stage === 0 && i !== 89 && i !== 83 && i !== 59 ? [] : (edgeOpenings.get(i) ?? []);
    if (i === 89 || F.length < 0.006) continue;
    let start = 0;
    for (const q of ops) {
      if (q.width * 0.5 > F.length * Math.min(q.offset, 1 - q.offset) - 0.04) continue;
      span(
        out,
        F,
        'wash',
        start,
        F.length * q.offset - q.width * 0.5,
        y0,
        wallTop,
        0,
        tint(C.ivory, 37 * i, 0.04),
      );
      const grade = (cornerElevations[ia] + cornerElevations[ib]) * 0.5;
      opening(out, F, wallTop, q, stage, i, grade);
      start = F.length * q.offset + q.width * 0.5;
    }
    span(out, F, 'wash', start, F.length, y0, wallTop, 0, tint(C.ivory, 37 * i, 0.04));
    if (stage >= 1 && F.length > 1.45) {
      const hiA = cornerElevations[ia] + 0.19,
        hiB = cornerElevations[ib] + 0.19;
      if (!ops.length)
        quad4(
          out,
          'cut',
          F.P(0.014, hiA - 0.145, 0.012),
          F.P(F.length - 0.02, hiB - 0.145, 0.012),
          F.P(F.length - 0.02, hiB, 0.012),
          F.P(0.014, hiA, 0.012),
          tint(C.plinth, 29 * i),
        );
      if (i !== 89 && i !== 90 && i !== 91)
        span(
          out,
          F,
          'roof',
          0.012,
          F.length - 0.015,
          wallTop - 0.067,
          wallTop + 0.012,
          0.015,
          C.roof,
        );
    }
  }
}
function palazzo(out, stage) {
  const a = palacePart[1],
    b = palacePart[0];
  const center = (a[0] + b[0]) * 0.5,
    z = a[1],
    left = a[0],
    right = b[0],
    eave = 5.69,
    ridge = 8.71;
  const backZ = 7.34,
    backLeft = -21.96,
    backRight = -12.95;
  const p = (x, y, d = 0) => [x, y, z + d];
  const gableFront = [p(left, eave), p(right, eave), p(center, ridge)];
  tri(out, 'wash', ...gableFront, C.wash);
  tri(
    out,
    'wash',
    [backRight, eave, backZ],
    [backLeft, eave, backZ],
    [(backLeft + backRight) * 0.5, ridge, backZ],
    C.ivory,
  );
  const G = wallFace([left, z], [right, z]);
  const w = G.length,
    m = w * 0.57;
  const primary = edgeOpenings.get(89)[0];
  const openingCenter = G.length * primary.offset;
  const finalGrade = Math.max(cornerElevations[89], cornerElevations[90]) + 0.03;
  span(out, G, 'wash', 0, openingCenter - primary.width / 2, y0, eave, 0, C.wash);
  opening(out, G, eave, primary, stage, 89, finalGrade);
  span(out, G, 'wash', openingCenter + primary.width / 2, G.length, y0, eave, 0, C.wash);
  const leftReturn = wallFace(palacePart[2], palacePart[1]);
  span(out, leftReturn, 'wash', 0, leftReturn.length, y0, eave, 0, C.ivory);
  const rightReturn = wallFace(palacePart[0], palacePart[3]);
  span(out, rightReturn, 'wash', 0, rightReturn.length, y0, wallHead + 0.09, 0, C.wash);
  const inner = wallFace([backRight, backZ], [backLeft, backZ]);
  span(out, inner, 'wash', 0, inner.length, wallHead - 0.04, eave, 0, C.ivory);
  const side = wallFace([right, z], [backRight, backZ]);
  span(out, side, 'wash', 0, side.length, wallHead - 0.04, eave, 0, C.ivory);
  const strips = stage >= 3 ? 21 : stage === 2 ? 13 : stage === 1 ? 5 : 1;
  const P = (v, u, s) => {
    const z0 = z + 0.05 + (backZ - 0.06 - z) * u;
    const c0 = center + ((backLeft + backRight) * 0.5 - center) * u;
    const edge = s ? right + 0.11 + (backRight - right) * u : left - 0.11 + (backLeft - left) * u;
    return [edge + (c0 - edge) * v, eave + (ridge - eave) * v, z0];
  };
  for (const s of [false, true])
    for (let i = 0; i < strips; i++) {
      const a = i / strips,
        b = (i + 1) / strips;
      const qa = P(a, 0, s),
        qb = P(b, 0, s),
        qc = P(b, 1, s),
        qd = P(a, 1, s);
      upTriangle(out, 'roof', qa, qb, qc, tint(C.roof, i * 37, 0.087));
      upTriangle(out, 'roof', qa, qc, qd, tint(C.roof, i * 37, 0.087));
    }
  beam(
    out,
    'facing',
    p(left, eave + 0.058, 0.086),
    p(center, ridge + 0.056, 0.081),
    0.137,
    0.174,
    C.wash,
  );
  beam(
    out,
    'facing',
    p(center, ridge + 0.056, 0.081),
    p(right, eave + 0.058, 0.086),
    0.137,
    0.174,
    C.wash,
  );
  fbox(out, 'facing', G, 0.01, w - 0.01, 5.46, 5.62, -0.01, 0.17, C.stone);
  for (const [i, x] of [w * 0.33, w * 0.69].entries()) {
    if (stage >= 1) fbox(out, 'facing', G, x - 0.66, x + 0.66, 3.45, 5.08, -0.015, 0.065, C.wash);
    if (stage >= 1) fbox(out, 'timber', G, x - 0.47, x + 0.47, 3.59, 4.94, 0.063, 0.097, C.frame);
    span(out, G, 'glass', x - 0.37, x + 0.37, 3.72, 4.83, 0.103, C.glass);
    if (stage >= 1) {
      fbox(out, 'facing', G, x - 0.75, x + 0.73, 3.38, 3.54, 0.052, 0.406, C.stone);
      span(out, G, 'timber', x - 0.021, x + 0.021, 3.71, 4.84, 0.111, C.brown);
    }
    if (stage >= 2) fbox(out, 'cut', G, x - 0.12, x + 0.11, 3.18, 3.38, 0.07, 0.2, C.stone);
    if (i === 1 && stage >= 1)
      fbox(out, 'facing', G, x + 0.71, x + 1.83, 2.42, 4.21, -0.018, 0.075, C.stone);
    if (i === 1 && stage >= 2)
      fbox(out, 'timber', G, x + 1.16, x + 1.42, 3.27, 3.59, 0.067, 0.106, C.copper);
  }
  if (stage >= 1) {
    for (const dx of [0.14, w - 0.26]) {
      fbox(out, 'facing', G, dx - 0.093, dx + 0.11, 0.21, 5.45, 0.009, 0.067, C.stone);
    }
    fbox(out, 'cut', G, m - 0.73, m + 0.73, 0.042, 0.157, 0.002, 0.25, C.stone);
  }
}

function roofLimit(x, z, dx, dz) {
  let limit = Number.POSITIVE_INFINITY;
  for (let i = 0; i < outline.length; i++) {
    const a = outline[i],
      b = outline[(i + 1) % outline.length];
    const sx = b[0] - a[0],
      sz = b[1] - a[1];
    const determinant = dx * sz - dz * sx;
    if (Math.abs(determinant) < 1e-7) continue;
    const ox = a[0] - x,
      oz = a[1] - z;
    const distance = (ox * sz - oz * sx) / determinant;
    const segment = (ox * dz - oz * dx) / determinant;
    if (distance > 0 && segment >= 0 && segment <= 1) limit = Math.min(limit, distance);
  }
  return limit + 0.105;
}
function fitCone(out, x, z, layers, sides, color) {
  const angles = Array.from({ length: sides }, (_, i) => (Math.PI * 2 * i) / sides);
  const ring = layers.map(([y, r, rz]) =>
    angles.map((a) => {
      const aX = Math.cos(a),
        aZ = Math.sin(a);
      const radius = Math.hypot(aX * r, aZ * rz),
        dx = (aX * r) / radius,
        dz = (aZ * rz) / radius;
      const length = Math.min(radius, roofLimit(x, z, dx, dz));
      return [x + dx * length, y, z + dz * length];
    }),
  );
  for (let j = 1; j < ring.length; j++)
    for (let i = 0; i < sides; i++) {
      const k = (i + 1) % sides;
      const a = ring[j - 1][i],
        b = ring[j - 1][k],
        c = ring[j][k],
        d = ring[j][i];
      tri(out, 'roof', a, d, c, color);
      tri(out, 'roof', a, c, b, color);
    }
  fan(out, 'roof', ring.at(-1).slice().reverse(), color);
}
function cone(out, stage, { x, z, r, rz, top, stub = 0.105 }, i) {
  const base = wallHead - 0.11 + Math.max(-0.14, Math.min(0.23, -z * 0.009));
  const n = [i === 5 || i === 7 ? 2 : 1, 5, 15, 24][stage] + (i % 3 && stage >= 2 ? 3 : 0);
  const sides = [6, 11, 20, 34][stage] + (i === 5 || i === 7 ? 2 : 0);
  const layers = [];
  const tip = stub > 0.2 ? stub : 0.123;
  for (let j = 0; j <= n; j++) {
    const t = j / n;
    const profile = 0.74 * Math.pow(1 - t, 1.31) + 0.26 * Math.pow(1 - t, 0.62);
    const lip = stage >= 2 && j < n ? (j % 2 === 1 ? 0.022 : -0.018) : 0;
    layers.push([
      base + (top - base - (stub > 0.2 ? 0.085 : 0.206)) * t,
      tip + (r - tip) * profile + lip,
      tip + (rz - tip) * profile + lip,
    ]);
  }
  fitCone(out, x, z, layers, sides, tint(C.roof, i * 123, 0.13));
  if (stub > 0.2 || (stage === 0 && i !== 5 && i !== 7)) return;
  lathe(
    out,
    'facing',
    [x, z],
    [
      [top - 0.24, 0.123, 0.123],
      [top - 0.099, 0.104, 0.104],
      [top - 0.085, 0.174, 0.174],
      [top, 0.156, 0.156],
    ],
    stage === 0 ? 6 : stage >= 3 ? 12 : 8,
    tint(C.cap, 84 * i, 0.12),
  );
}
function chimney(out, stage, x, z, y, height) {
  const c = 0.32;
  abox(out, 'wash', [x - c, y, z - c], [x + c, height - 0.19, z + c], C.ivory);
  for (const [dx, dz] of [
    [-0.27, -0.26],
    [-0.27, 0.26],
    [0.27, -0.26],
    [0.27, 0.26],
  ]) {
    abox(
      out,
      'facing',
      [x + dx - 0.067, height - 0.201, z + dz - 0.07],
      [x + dx + 0.067, height - 0.031, z + dz + 0.066],
      C.stone,
    );
  }
  abox(
    out,
    'cut',
    [x - 0.422, height - 0.062, z - 0.402],
    [x + 0.422, height + 0.025, z + 0.402],
    C.cap,
  );
  if (stage >= 2)
    abox(
      out,
      'roof',
      [x - 0.3, height - 0.219, z - 0.278],
      [x + 0.3, height - 0.136, z + 0.278],
      C.eave,
    );
}

function model(builder, stage) {
  const emit = (m) => (s, r, p, n, uv, c) => builder[m](s, r, p.map(pt), pt(n), uv, c);
  const out = {
    addTriangle: emit('addTriangle'),
    addQuad: emit('addQuad'),
    addConvexPolygon: emit('addConvexPolygon'),
  };
  deck(out);
  walls(out, stage);
  palazzo(out, stage);
  roofSeeds.forEach((r, i) => {
    cone(out, stage, r, i);
  });
  if (stage >= 1) {
    // Chimneys midway between the three central adjacent cone pairs of the middle grid row.
    chimney(out, stage, -5.13, 2.69, 3.12, 5.98);
    chimney(out, stage, -0.09, 2.95, 3.15, 6.67);
    chimney(out, stage, 4.96, 3.21, 3.12, 5.59);
  }
}
export const buildSkyline = (out) => model(out, 0);
export const buildDistrict = (out) => model(out, 1);
export const buildStreet = (out) => model(out, 2);
export const buildCloseup = (out) => model(out, 3);
export const buildMaster = buildCloseup;
