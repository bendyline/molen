import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  profile,
  quad,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  wall: { graph: 'plaster_lime', slot: 'wall', roughness: 0.91, metallic: 0 },
  brick: { graph: 'brick_longformat', slot: 'trim', roughness: 0.87, metallic: 0 },
  tile: { graph: 'tile_ceramic', slot: 'roof', roughness: 0.87, metallic: 0 },
  stone: { graph: 'stone_limestone', slot: 'foundation', roughness: 0.89, metallic: 0 },
  glass: {
    localRef: 'palette:#ffffff',
    slot: 'window',
    roughness: 0.5,
    metallic: 0.08,
    name: 'Dark arched cathedral glazing',
  },
};

const yellow = [0.88, 0.74, 0.44];
const cream = [0.9, 0.79, 0.53];
const red = [0.68, 0.36, 0.26];
const redShade = [0.6, 0.32, 0.25];
const tile = [0.57, 0.3, 0.23];
const brickLight = [0.73, 0.42, 0.31];
const dark = [0.24, 0.31, 0.32];
const stone = [0.69, 0.66, 0.58];

function face(out, slot, points, color) {
  quad(out, slot, points, normalFor(...points.slice(0, 3)), color);
}

function tri(out, slot, points, color) {
  out.addTriangle(
    slot,
    'palette:#ffffff',
    points,
    normalFor(...points),
    [
      [0, 0],
      [1, 0],
      [0.5, 1],
    ],
    color,
  );
}

function roof(out, x0, x1, z0, z1, eave, peak, rotate = false) {
  const mid = (x0 + x1) / 2;
  const m = (x, y, z) => (rotate ? [z, y, -x] : [x, y, z]);
  const [a, b, c, d, e, f] = [
    m(x0, eave, z1),
    m(x1, eave, z1),
    m(x1, eave, z0),
    m(x0, eave, z0),
    m(mid, peak, z1),
    m(mid, peak, z0),
  ];
  face(out, 'tile', [a, e, f, d], tile);
  face(out, 'tile', [e, b, c, f], tile);
  tri(out, 'wall', [a, b, e], yellow);
  tri(out, 'wall', [c, d, f], yellow);
}

function arch(out, x, base, w, h, z, dir, slot, color) {
  const segments = [
    [-0.5, 0],
    [0.5, 0],
    [0.5, 0.57],
    [0.434, 0.775],
    [0.25, 0.922],
    [0, 1],
    [-0.25, 0.922],
    [-0.434, 0.775],
    [-0.5, 0.57],
  ];
  function p(u, v) {
    const a = x + u * w;
    const b = base + v * h;
    if (dir === 0) return [a, b, z];
    if (dir === 1) return [z, b, -a];
    if (dir === 2) return [-a, b, -z];
    return [-z, b, a];
  }
  const points = segments.map(([u, v]) => p(u, v));
  out.addConvexPolygon(
    slot,
    'palette:#ffffff',
    points,
    normalFor(...points.slice(0, 3)),
    (p) => [p[0] + p[2], p[1]],
    color,
  );
}

function opening(out, x, base, width, height, z, dir, detail) {
  arch(out, x, base - 0.12, width + 0.42, height + 0.4, z + 0.02, dir, 'brick', red);
  arch(out, x, base, width, height, z + 0.05, dir, 'glass', dark);
  if (detail === 2 && dir === 0) {
    const p = (x, y) => [x, y, z + 0.065];
    for (const off of [-0.22, 0.22]) {
      const q = x + off * width;
      face(
        out,
        'brick',
        [
          p(q - 0.032, base + 0.1),
          p(q + 0.032, base + 0.1),
          p(q + 0.032, base + height * 0.73),
          p(q - 0.032, base + height * 0.73),
        ],
        redShade,
      );
    }
  }
}

function wheel(out, x, y, z, r, tint, slot, detail) {
  const n = detail ? 20 : 10;
  const points = Array.from({ length: n }, (_, i) => {
    const a = (i * 2 * Math.PI) / n;
    return [x + r * Math.cos(a), y + r * Math.sin(a), z];
  });
  out.addConvexPolygon(slot, 'palette:#ffffff', points, [0, 0, 1], (p) => [p[0], p[1]], tint);
}

function nave(out, detail) {
  box(out, 'stone', [-20.3, 0, -29.8], [20.3, 0.37, 28.4], stone);
  box(out, 'wall', [-8.1, 0.35, -21.8], [8.1, 12.2, 23.8], yellow);
  box(out, 'wall', [-13.1, 0.35, -17.8], [-7.7, 7.9, 20.15], cream);
  box(out, 'wall', [7.7, 0.35, -17.8], [13.1, 7.9, 20.15], cream);
  box(out, 'wall', [-15.7, 0.35, -9.7], [15.7, 11.67, 3.4], yellow);
  box(out, 'wall', [-6.65, 0.33, -27.9], [6.65, 10.4, -21.66], yellow);
  box(out, 'brick', [-8.28, 11.77, -22.12], [8.28, 12.28, 24.09], red);
  box(out, 'brick', [-15.86, 11.22, -9.85], [15.86, 11.72, 3.58], red);
  roof(out, -8.53, 8.53, -22.24, 24.21, 12.24, 17.56);
  roof(out, -3.58, 9.95, -16.1, 16.1, 11.7, 15.75, true);
  roof(out, -7.05, 7.05, -28.25, -21.6, 10.39, 13.47);
  roof(out, -13.21, -7.55, -18.02, 20.36, 7.84, 9.45);
  roof(out, 7.55, 13.21, -18.02, 20.36, 7.84, 9.45);

  const radius = 5.5;
  profile(
    out,
    [
      [15.5, radius, radius, 'wall', cream],
      [18.25, radius, radius, 'wall', yellow],
      [18.64, 5.62, 5.62, 'brick', red],
      [19.47, 5.46, 5.46, 'tile', tile],
      [21, 4.2, 4.2, 'tile', tile],
      [22.11, 2.43, 2.43, 'tile', tile],
      [22.55, 0.36, 0.36, 'tile', tile],
    ],
    detail ? 16 : 9,
    [0, -3.15],
  );

  for (const x of [-7.55, -3.62, 3.62, 7.55]) {
    box(out, 'brick', [x - 0.35, 0.37, 23.76], [x + 0.35, 12.12, 24.24], red);
    if (detail)
      for (const y of [1.32, 4.1, 8.9, 10.95]) {
        box(out, 'brick', [x - 0.5, y - 0.09, 23.77], [x + 0.5, y + 0.13, 24.33], brickLight);
      }
  }
  opening(out, 0, 0.87, 3.0, 5.51, 23.81, 0, detail);
  for (const x of [-5.57, 5.57]) opening(out, x, 3.12, 1.46, 3.3, 23.8, 0, detail);
  wheel(out, 0, 9.21, 23.855, 1.68, red, 'brick', detail);
  wheel(out, 0, 9.21, 23.88, 1.33, dark, 'glass', detail);
  for (const dir of [1, 3])
    for (const x of detail ? [-18, -13, -8, 6, 11, 16] : [-11, 11]) {
      opening(out, x, 2.4, 1.37, 3.66, 13.11, dir, detail);
    }
  for (const dir of [1, 3]) opening(out, dir === 1 ? 3.1 : -3.1, 4.13, 2.76, 5, 15.71, dir, detail);
  for (const [x, z] of [
    [-13.09, 17.7],
    [13.09, 17.7],
    [-13.09, -15.9],
    [13.09, -15.9],
  ]) {
    box(out, 'brick', [x - 0.3, 0.36, z - 0.23], [x + 0.3, 7.84, z + 0.23], red);
  }
  for (let j = 0; j < (detail ? 5 : 3); j++) {
    box(out, 'stone', [-4.43, 0.29, 23.67], [4.43, 0.53 + 0.14 * j, 27.61 - j * 0.52], stone);
  }
}

function belfry(out, detail) {
  const x = -13.15;
  const z = 19.49;
  box(out, 'stone', [x - 3.65, 0.21, z - 3.58], [x + 3.65, 1.1, z + 3.58], stone);
  box(out, 'wall', [x - 3.07, 1.07, z - 3.02], [x + 3.07, 23.98, z + 3.02], yellow);
  for (const u of [-2.89, 2.89])
    for (const v of [-2.86, 2.86]) {
      box(
        out,
        'brick',
        [x + u - 0.29, 1.05, z + v - 0.29],
        [x + u + 0.29, 25.3, z + v + 0.29],
        red,
      );
    }
  box(out, 'brick', [x - 3.32, 12.2, z - 3.27], [x + 3.32, 12.63, z + 3.27], redShade);
  box(out, 'brick', [x - 3.34, 20.09, z - 3.3], [x + 3.34, 20.56, z + 3.3], red);
  box(out, 'brick', [x - 3.5, 25.1, z - 3.43], [x + 3.5, 25.72, z + 3.43], red);
  box(out, 'wall', [x - 3.07, 23.91, z - 3.02], [x + 3.07, 25.35, z + 3.02], cream);
  const eave = 25.66;
  const h = 34.2;
  const edges = [
    [x - 3.44, eave, z + 3.44],
    [x + 3.44, eave, z + 3.44],
    [x + 3.44, eave, z - 3.44],
    [x - 3.44, eave, z - 3.44],
  ];
  for (let j = 0; j < 4; j++) tri(out, 'tile', [edges[j], edges[(j + 1) % 4], [x, h, z]], tile);
  box(out, 'brick', [x - 0.083, h - 0.15, z - 0.084], [x + 0.083, h + 0.88, z + 0.084], redShade);
  box(out, 'brick', [x - 0.36, h + 0.48, z - 0.063], [x + 0.36, h + 0.61, z + 0.063], redShade);
  opening(out, x, 16.3, 1.38, 3.15, z + 3.026, 0, detail);
  opening(out, x, 21.17, 1.5, 3.38, z + 3.026, 0, detail);
  opening(out, -z, 21.17, 1.5, 3.38, x + 3.076, 1, detail);
  if (detail) {
    opening(out, z, 21.17, 1.5, 3.38, -x + 3.077, 3, detail);
    opening(out, -x, 21.17, 1.5, 3.38, -z + 3.028, 2, detail);
    opening(out, x, 2.71, 1.17, 3.45, z + 3.026, 0, detail);
  }
}

function build(out, detail) {
  nave(out, detail);
  belfry(out, detail);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildMaster = (out) => build(out, 2);
