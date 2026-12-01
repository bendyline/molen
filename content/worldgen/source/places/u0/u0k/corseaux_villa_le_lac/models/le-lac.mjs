import {
  abox,
  fbox,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  alloy: { slot: 'wall', graph: 'metal_painted', roughness: 0.9 },
  steel: { slot: 'wall', graph: 'metal_standing_seam', roughness: 0.85, metallic: 0.12 },
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.96 },
  glass: { slot: 'window', graph: 'window_sliding', roughness: 0.79 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.85 },
  roof: { slot: 'roof', graph: 'concrete_plain', roughness: 0.94 },
  stone: { slot: 'foundation', graph: 'stone_granite', roughness: 0.96 },
};
const c = {
  green: rgb('afb9ad'),
  grey: rgb('abb5b4'),
  darkGrey: rgb('8d9b9d'),
  silver: rgb('cdd2d1'),
  offwhite: rgb('e7ebe3'),
  white: rgb('f5f6ec'),
  plaster: rgb('e3e3d2'),
  roof: rgb('9ba185'),
  vegetation: rgb('8b9468'),
  stone: rgb('898b7e'),
  glass: rgb('657b86'),
  dark: rgb('657168'),
  paleBlue: rgb('a2c3c7'),
};
const { u, v } = site.axes;
const project = ([x, y, z]) => [u[0] * x + v[0] * z, y, u[1] * x + v[1] * z];
const rotated = (out) => ({
  addQuad(slot, material, pts, n, uv, color) {
    out.addQuad(slot, material, pts.map(project), project(n), uv, color);
  },
  addTriangle(slot, material, pts, n, uv, color) {
    out.addTriangle(slot, material, pts.map(project), project(n), uv, color);
  },
});
const base = -0.42,
  sill = 1.05,
  head = 2.32,
  roof = 3.17;
const west = -11.013,
  east = 10.866,
  north = -2.322,
  south = 2.343;
const front = wallFace([west, 2.235], [east, south + 0.088]);
const back = wallFace([east, north], [west, north]);
const westWall = wallFace([west, north], [west, 2.235]);
const eastWall = wallFace([east, south + 0.088], [east, north]);
function panel(out, slot, f, a, b, lo, hi, d, tint, axis = 'normal') {
  const pts = [f.P(a, lo, d), f.P(b, lo, d), f.P(b, hi, d), f.P(a, hi, d)];
  if (axis === 'normal') {
    quad4(out, slot, ...pts, tint);
    return;
  }
  const n = [f.normal[0], 0, f.normal[1]];
  const uv =
    axis === 'across'
      ? [
          [lo, a],
          [lo, b],
          [hi, b],
          [hi, a],
        ]
      : [
          [0.15, 0.21],
          [0.85, 0.21],
          [0.85, 0.79],
          [0.15, 0.79],
        ];
  out.addQuad(slot, 'metric:uv', pts, n, uv, tint);
}
const span = [3.51, 14.51];
function main(out, level) {
  abox(out, 'roof', [west, base + 0.02, north], [east, 0.34, south - 0.05], c.stone);
  abox(
    out,
    'roof',
    [west - 0.055, roof - 0.22, north - 0.08],
    [east + 0.046, roof + 0.035, south + 0.158],
    c.roof,
  );
  abox(
    out,
    'roof',
    [west + 0.17, roof + 0.037, north + 0.12],
    [east - 0.14, roof + 0.087, south - 0.027],
    c.vegetation,
  );
  const [a, b] = span;
  for (const [x, y, lo, hi] of [
    [0, a, 0.34, roof - 0.2],
    [a, b, 0.34, sill],
    [a, b, head, roof - 0.2],
    [b, front.length, 0.34, roof - 0.2],
  ])
    panel(out, 'alloy', front, x, y, lo, hi, 0, c.silver, 'across');
  const lapPitch = level === 0 ? 0.36 : 0.146;
  for (let y = 0.52; y < roof - 0.22; y += lapPitch) {
    const spans =
      y <= sill || y >= head
        ? [[0, front.length]]
        : [
            [0, a],
            [b, front.length],
          ];
    for (const [l, r] of spans) panel(out, 'alloy', front, l, r, y, y + 0.016, 0.012, c.darkGrey);
  }
  panel(out, 'alloy', westWall, 0, westWall.length, 0.34, roof - 0.2, 0, c.grey, 'across');
  const eastDoor = [1.36, 2.46];
  for (const [l, r, lo, hi] of [
    [0, eastDoor[0], 0.34, roof - 0.2],
    [eastDoor[0], eastDoor[1], 2.31, roof - 0.2],
    [eastDoor[1], eastWall.length, 0.34, roof - 0.2],
  ])
    panel(out, 'alloy', eastWall, l, r, lo, hi, 0, c.grey, 'across');
  fbox(out, 'metal', eastWall, eastDoor[0], eastDoor[1], 0.345, 2.31, -0.19, -0.042, c.green);
  fbox(
    out,
    'plaster',
    eastWall,
    eastDoor[0] - 0.04,
    eastDoor[1] + 0.04,
    2.27,
    2.34,
    -0.18,
    0.035,
    c.white,
  );
  if (level >= 2) {
    panel(out, 'glass', eastWall, 1.5, 2.32, 1.48, 2.16, -0.03, c.glass, 'pane');
    fbox(out, 'metal', eastWall, 2.17, 2.33, 1.18, 1.22, -0.034, -0.012, c.dark);
  }
  const da = 1.88,
    db = 3.64;
  for (const [x, y, lo, hi] of [
    [0, da, 0.34, roof - 0.17],
    [da, db, 0.34, 1.55],
    [da, db, 2.19, roof - 0.17],
    [db, back.length, 0.34, roof - 0.17],
  ])
    panel(out, 'steel', back, x, y, lo, hi, 0.004, c.green);
  panel(out, 'glass', back, da, db, 1.55, 2.19, -0.07, c.dark, 'pane');
  fbox(
    out,
    'plaster',
    front,
    a - 0.1,
    b + 0.1,
    sill - 0.064,
    sill + 0.069,
    -0.13,
    0.12,
    c.offwhite,
  );
  fbox(out, 'plaster', front, a - 0.13, b + 0.13, head - 0.018, head + 0.14, -0.08, 0.26, c.white, {
    bottom: true,
  });
  for (const x of [a, b])
    fbox(out, 'metal', front, x - 0.044, x + 0.044, sill, head, -0.123, 0.038, c.offwhite);
  if (level < 2) {
    panel(
      out,
      'glass',
      front,
      a + 0.028,
      b - 0.021,
      sill + 0.025,
      head - 0.021,
      -0.11,
      c.glass,
      'pane',
    );
  }
  const bays = level === 0 ? 7 : 13;
  for (let i = 0; i < bays; i++) {
    const l = a + (i * (b - a)) / bays,
      r = a + ((i + 1) * (b - a)) / bays;
    if (level >= 2)
      panel(
        out,
        'glass',
        front,
        l + 0.018,
        r - 0.018,
        sill + 0.042,
        head - 0.024,
        -0.112,
        i % 5 === 0 ? c.paleBlue : c.glass,
        'pane',
      );
    if (i > 0)
      panel(out, 'metal', front, l - 0.014, l + 0.014, sill + 0.035, head - 0.025, -0.071, c.white);
    if (level >= 3 && i % 2 === 1)
      panel(out, 'metal', front, l + 0.07, l + 0.098, sill + 0.04, head - 0.03, -0.065, c.offwhite);
  }
  if (level >= 1) {
    fbox(out, 'plaster', front, 0, front.length, 0.19, 0.37, -0.038, 0.027, c.offwhite);
    fbox(out, 'metal', front, 0, front.length, roof - 0.17, roof - 0.078, -0.12, 0.061, c.silver);
    fbox(out, 'metal', back, 0, back.length, roof - 0.18, roof - 0.091, -0.12, 0.061, c.silver);
  }
}
function roofAnnexe(out, level) {
  const x0 = -10.94,
    x1 = -7.0,
    z0 = -2.263,
    z1 = 0.67;
  abox(out, 'plaster', [x0, roof - 0.03, z0], [x1, 4.66, z1], c.plaster);
  abox(out, 'roof', [x0 - 0.075, 4.66, z0 - 0.065], [x1 + 0.074, 4.779, z1 + 0.079], c.roof);
  const f = wallFace([x0, z1], [x1, z1]);
  fbox(out, 'metal', f, 0.28, f.length - 0.31, 3.63, 4.38, 0.015, 0.051, c.paleBlue);
  panel(out, 'glass', f, 0.33, f.length - 0.36, 3.69, 4.321, 0.056, c.glass, 'pane');
  if (level >= 1)
    for (const j of [0.67, 1.24, 1.89, 2.54, 3.17])
      panel(out, 'metal', f, j - 0.027, j + 0.027, 3.674, 4.346, 0.065, c.white);
  abox(out, 'plaster', [-5.16, roof - 0.035, -1.87], [-4.89, 3.95, -1.6], c.plaster);
  abox(out, 'metal', [-5.22, 3.95, -1.93], [-4.84, 4.036, -1.53], c.dark);
  if (level >= 2)
    for (const y of [4.05, 4.14, 4.23])
      abox(out, 'metal', [-5.19, y, -1.9], [-4.87, y + 0.034, -1.56], c.dark);
}
function garden(out, level) {
  const low = -0.36;
  const roadWall = wallFace([19.07, -4.23], [-10.98, -4.23]);
  const gateLo = 11.66,
    gateHi = 13.44;
  const high = 1.8;
  for (const [a, b] of [
    [0, gateLo],
    [gateHi, roadWall.length],
  ])
    fbox(out, 'plaster', roadWall, a, b, low, high, -0.23, 0.01, c.plaster);
  fbox(
    out,
    'plaster',
    roadWall,
    gateLo - 0.09,
    gateHi + 0.09,
    high,
    2.19,
    -0.24,
    0.027,
    c.offwhite,
  );
  fbox(out, 'metal', roadWall, gateLo - 0.039, gateLo + 0.054, 0.39, high, -0.101, 0.027, c.dark);
  fbox(out, 'metal', roadWall, gateHi - 0.052, gateHi + 0.043, 0.39, high, -0.101, 0.027, c.dark);
  if (level >= 1) {
    for (let j = 0.14; j < 1.63; j += 0.148)
      fbox(
        out,
        'metal',
        roadWall,
        gateLo + j,
        gateLo + j + 0.024,
        0.44,
        high - 0.02,
        -0.069,
        -0.04,
        c.dark,
      );
    for (const y of [0.55, 1.42])
      fbox(
        out,
        'metal',
        roadWall,
        gateLo + 0.045,
        gateHi - 0.04,
        y,
        y + 0.044,
        -0.075,
        -0.039,
        c.paleBlue,
      );
  }
  const e = wallFace([19.03, 6.53], [19.03, -4.18]);
  fbox(out, 'plaster', e, 0, e.length, low, 1.78, -0.219, 0.001, c.plaster);
  const frame = wallFace([10.9, 6.66], [19.02, 6.66]);
  const openA = 2.41,
    openB = 5.49;
  for (const [a, b, lo, hi] of [
    [0, openA, low, 2.17],
    [openA, openB, low, 0.88],
    [openA, openB, 1.95, 2.17],
    [openB, frame.length, low, 2.17],
  ])
    fbox(out, 'stone', frame, a, b, lo, hi, -0.36, 0.005, c.offwhite, { bottom: true });
  if (level >= 1) {
    fbox(out, 'plaster', frame, 0, frame.length, 2.17, 2.27, -0.401, 0.062, c.offwhite);
    fbox(out, 'plaster', frame, openA, openB, 0.864, 0.923, -0.401, 0.049, c.white);
    fbox(out, 'plaster', frame, openA, openB, 1.907, 1.96, -0.399, 0.045, c.white, {
      bottom: true,
    });
  }
  const step = wallFace([east, 1.5], [east, -0.92]);
  for (let j = 0; j < (level === 0 ? 2 : 4); j++)
    fbox(out, 'roof', step, 0, 2.42, 0.015, 0.12 + j * 0.087, 0.05 + (3 - j) * 0.22, 0.93, c.stone);
  abox(out, 'stone', [east + 0.05, -0.15, 1.32], [east + 0.2, 0.29, 1.48], c.stone);
  abox(out, 'stone', [east + 1.49, -0.15, 1.32], [east + 1.63, 0.29, 1.48], c.stone);
  if (level >= 3) {
    const screen = wallFace([east + 0.24, 2.435], [east + 1.56, 2.435]);
    for (let i = 0; i < 13; i++)
      fbox(out, 'metal', screen, i * 0.104, i * 0.104 + 0.016, 0.96, 2.63, -0.018, 0.02, c.dark);
    for (let y = 1.02; y < 2.6; y += 0.146)
      fbox(out, 'metal', screen, 0.0, screen.length, y, y + 0.014, -0.015, 0.015, c.dark);
    fbox(out, 'metal', screen, 0, screen.length, 0.93, 1.01, -0.031, 0.031, c.white);
    fbox(out, 'metal', screen, 0, screen.length, 2.56, 2.65, -0.031, 0.031, c.white);
  }
}
function build(out, n) {
  const model = rotated(out);
  main(model, n);
  roofAnnexe(model, n);
  garden(model, n);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
