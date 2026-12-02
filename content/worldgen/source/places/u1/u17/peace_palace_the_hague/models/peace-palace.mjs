import {
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  brick: { graph: 'brick_longformat', slot: 'wall', roughness: 0.87, metallic: 0 },
  stone: { graph: 'stone_limestone', slot: 'trim', roughness: 0.78, metallic: 0 },
  step: { graph: 'stone_ashlar', slot: 'foundation', roughness: 0.9, metallic: 0 },
  roof: { graph: 'tile_ceramic', slot: 'roof', roughness: 0.88, metallic: 0 },
  wood: { graph: 'wood_vertical', slot: 'door', roughness: 0.72, metallic: 0 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'inset leads and glazing',
    slot: 'window',
    roughness: 0.43,
    metallic: 0.06,
  },
  metal: { graph: 'metal_painted', slot: 'trim', roughness: 0.66, metallic: 0.09 },
};
const red = [0.54, 0.3, 0.23],
  trim = [0.75, 0.68, 0.54],
  slate = [0.25, 0.29, 0.3],
  pale = [0.82, 0.76, 0.64],
  plinth = [0.56, 0.52, 0.45];
const dark = [0.22, 0.25, 0.24],
  timber = [0.3, 0.22, 0.16],
  dial = [0.85, 0.79, 0.62];

function face(out, slot, points, color) {
  const n = normalFor(...points.slice(0, 3));
  if (points.length === 3)
    out.addTriangle(
      slot,
      'palette:#ffffff',
      points,
      n,
      [
        [0, 0],
        [1, 0],
        [0.5, 1],
      ],
      color,
    );
  else quad(out, slot, points, n, color);
}
function rect(x, z, w, d, y) {
  return [
    [x - w / 2, y, z + d / 2],
    [x + w / 2, y, z + d / 2],
    [x + w / 2, y, z - d / 2],
    [x - w / 2, y, z - d / 2],
  ];
}
function hipped(out, x, z, w, d, eave, top, cap = 0.9) {
  loft(
    out,
    'roof',
    [rect(x, z, w, d, eave), rect(x, z, Math.max(w * 0.12, w - d * 0.55), cap, top)],
    slate,
  );
}
function round(out, slot, x, z, count, profile, color) {
  const rings = profile.map(([y, r]) =>
    Array.from({ length: count }, (_, i) => {
      const angle = (i * Math.PI * 2) / count;
      return [x + r * Math.sin(angle), y, z + r * Math.cos(angle)];
    }),
  );
  loft(out, slot, rings, color);
}
function opening(out, x, y, z, w, h, detail) {
  const r = w / 2,
    spring = y + h - r;
  face(
    out,
    'glass',
    [
      [x - r, y, z],
      [x + r, y, z],
      [x + r, spring, z],
      [x - r, spring, z],
    ],
    dark,
  );
  const n = detail === 2 ? 8 : 4;
  function a(theta, radius, shift) {
    return [x + Math.cos(theta) * radius, spring + Math.sin(theta) * radius, z + shift];
  }
  for (let i = 0; i < n; i++) {
    const t = (Math.PI * i) / n,
      s = (Math.PI * (i + 1)) / n;
    face(out, 'glass', [[x, spring, z], a(t, r, 0), a(s, r, 0)], dark);
    face(
      out,
      'stone',
      [a(t, r, 0.028), a(t, r + 0.22, 0.04), a(s, r + 0.22, 0.04), a(s, r, 0.028)],
      pale,
    );
  }
  for (const side of [-1, 1]) {
    const px = x + (r + 0.13) * side;
    box(out, 'stone', [px - 0.11, y, z - 0.055], [px + 0.11, spring, z + 0.06], trim);
  }
  if (detail === 2) {
    box(out, 'metal', [x - 0.043, y, z + 0.023], [x + 0.043, spring + r * 0.75, z + 0.105], slate);
    const yy = y + (spring - y) * 0.67;
    box(out, 'metal', [x - r, yy - 0.034, z + 0.022], [x + r, yy + 0.035, z + 0.106], slate);
  }
}
function clock(out, x, y, z, detail) {
  const divisions = detail === 2 ? 20 : 12;
  const at = (t, r, d) => [x + r * Math.cos(t), y + r * Math.sin(t), z + d];
  for (let i = 0; i < divisions; i++) {
    const a = (i * 2 * Math.PI) / divisions,
      b = ((i + 1) * 2 * Math.PI) / divisions;
    face(out, 'glass', [[x, y, z], at(a, 2.31, 0), at(b, 2.31, 0)], dark);
    face(out, 'stone', [[x, y, z + 0.045], at(a, 1.92, 0.045), at(b, 1.92, 0.045)], dial);
  }
  tube(out, 'metal', [x, y, z + 0.105], [x + 0.8, y + 0.5, z + 0.105], 0.068, dark, 6);
  tube(out, 'metal', [x, y, z + 0.105], [x - 0.48, y + 1.23, z + 0.105], 0.06, dark, 6);
}
function steppedGable(out, x, z, w, y, extra, detail) {
  const n = detail === 2 ? 7 : 4;
  for (let i = 0; i < n; i++) {
    const width = w * (1 - i / n);
    const yy = y + (extra * i) / n;
    box(out, 'brick', [x - width / 2, yy, z - 2.9], [x + width / 2, yy + extra / n, z], red);
    box(
      out,
      'stone',
      [x - width / 2 - 0.15, yy + extra / n - 0.16, z - 3.0],
      [x + width / 2 + 0.15, yy + extra / n + 0.02, z + 0.13],
      trim,
    );
  }
}
function palace(out, detail) {
  box(out, 'step', [-57.15, 0, -37.6], [51.3, 0.77, 33.6], plinth);
  box(out, 'brick', [-47, 0.73, 4.3], [48, 21.8, 28.1], red);
  box(out, 'brick', [-46, 0.73, -30.7], [-27.7, 21.3, 8.6], red);
  box(out, 'brick', [30.5, 0.73, -29.8], [49, 22.05, 8.7], red);
  box(out, 'brick', [-42.8, 0.73, -34.3], [46.2, 19.0, -20.0], red);
  hipped(out, 0.5, 16.65, 98.5, 25.4, 21.8, 37.65);
  hipped(out, -37.12, -10.6, 20.2, 42.1, 21.3, 30.3);
  hipped(out, 39.7, -10.3, 20.5, 41.8, 22.05, 31.2);
  hipped(out, 1.7, -27.15, 89.8, 16.29, 19, 27.5);
  const clockX = -44.4,
    clockZ = 22.1;
  box(
    out,
    'brick',
    [clockX - 8.25, 0.73, clockZ - 8.25],
    [clockX + 8.25, 52.2, clockZ + 8.25],
    red,
  );
  box(
    out,
    'stone',
    [clockX - 8.42, 43.9, clockZ - 8.42],
    [clockX + 8.42, 45.15, clockZ + 8.42],
    trim,
  );
  box(
    out,
    'brick',
    [clockX - 6.68, 51.65, clockZ - 6.68],
    [clockX + 6.68, 63.9, clockZ + 6.68],
    red,
  );
  box(
    out,
    'stone',
    [clockX - 7.23, 59.3, clockZ - 7.23],
    [clockX + 7.23, 60.02, clockZ + 7.23],
    pale,
  );
  for (const side of [-1, 1])
    for (const face of [-1, 1]) {
      const x = clockX + side * 6.48,
        z = clockZ + face * 6.48;
      box(out, 'brick', [x - 1.16, 57.37, z - 1.16], [x + 1.16, 65.74, z + 1.16], red);
      round(
        out,
        'roof',
        x,
        z,
        6,
        [
          [65.6, 1.43],
          [68.35, 0.17],
        ],
        slate,
      );
    }
  round(
    out,
    'stone',
    clockX,
    clockZ,
    8,
    [
      [63.68, 5.87],
      [67.35, 5.32],
    ],
    pale,
  );
  round(
    out,
    'roof',
    clockX,
    clockZ,
    detail ? 16 : 8,
    [
      [67.34, 5.5],
      [69.12, 4.9],
      [71.8, 3.92],
      [75.2, 2.45],
      [78.1, 0.62],
    ],
    slate,
  );
  tube(out, 'metal', [clockX, 78.1, clockZ], [clockX, 80, clockZ], 0.125, slate, 6);

  const tX = 42.1,
    tZ = 24.55;
  round(
    out,
    'brick',
    tX,
    tZ,
    detail ? 20 : 10,
    [
      [0.74, 5.12],
      [23.0, 5.12],
      [30.07, 4.24],
    ],
    red,
  );
  round(
    out,
    'stone',
    tX,
    tZ,
    detail ? 20 : 10,
    [
      [24.4, 5.18],
      [25.03, 5.25],
    ],
    trim,
  );
  round(
    out,
    'roof',
    tX,
    tZ,
    detail ? 20 : 10,
    [
      [29.76, 4.49],
      [32.6, 3.3],
      [42.0, 0.36],
    ],
    slate,
  );
  box(out, 'brick', [-15.4, 0.75, 27.9], [20.5, 23.6, 31.77], red);
  steppedGable(out, 2.5, 32.04, 28.2, 23.58, 9.1, detail);
  steppedGable(out, -23.8, 28.33, 13, 21.77, 7.0, detail);
  steppedGable(out, 26.55, 28.33, 12.3, 21.78, 7.32, detail);
  box(out, 'stone', [-11.2, 0.77, 31.62], [16.4, 2.24, 34.1], trim);
  const stairs = detail === 2 ? 7 : 3;
  for (let i = 0; i < stairs; i++) {
    const z = 33.98 + (6.8 * i) / stairs;
    box(
      out,
      'step',
      [-11.6, 0, z],
      [16.8, (2.25 * (stairs - i)) / stairs, z + 6.8 / stairs],
      plinth,
    );
  }
  if (!detail) return;
  clock(out, clockX, 55.4, clockZ + 6.74, detail);
  opening(out, clockX, 47.18, clockZ + 8.28, 2.5, 4.54, detail);
  opening(out, clockX, 32, clockZ + 8.28, 2.42, 6, detail);
  for (const [y, z, w, h] of [
    [2.24, 31.83, 3.1, 7.95],
    [12.34, 31.83, 2.78, 5.91],
  ]) {
    for (const x of [-7.2, 2.5, 12.2]) opening(out, x, y, z, w, h, detail);
  }
  for (const x of [-29, -22, -15.9, 22, 28.5, 34.7]) {
    opening(out, x, 4.33, 28.16, 2.52, 5.4, detail);
    opening(out, x, 12.0, 28.16, 2.53, 6.65, detail);
  }
  box(out, 'stone', [-35.6, 10.3, 27.8], [34.7, 10.66, 28.17], trim);
  if (detail === 2) {
    for (const x of [-20.1, -11.2, 15.2, 24.3]) {
      box(out, 'brick', [x - 0.67, 27.4, 10.0], [x + 0.67, 35.1, 11.7], red);
      box(out, 'stone', [x - 0.86, 34.81, 9.85], [x + 0.86, 35.34, 11.85], trim);
    }
    for (const x of [-12.2, -2.4, 7.4, 17.3]) {
      box(out, 'stone', [x - 0.39, 2.17, 31.76], [x + 0.39, 11.73, 32.35], pale);
    }
  }
}
export function buildMaster(out) {
  palace(out, 2);
}
export function buildDistrict(out) {
  palace(out, 1);
}
export function buildSkyline(out) {
  palace(out, 0);
}
