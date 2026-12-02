import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  brick: { graph: 'brick_longformat', slot: 'wall', roughness: 0.91, metallic: 0 },
  roof: { graph: 'metal_corrugated', slot: 'roof', roughness: 0.84, metallic: 0.07 },
  concrete: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.88, metallic: 0 },
  trim: { graph: 'stone_sandstone', slot: 'trim', roughness: 0.89, metallic: 0 },
  door: { graph: 'wood_plain', slot: 'door', roughness: 0.83, metallic: 0 },
  glass: {
    localRef: 'palette:#ffffff',
    slot: 'window',
    roughness: 0.54,
    metallic: 0.08,
    name: 'Dark blue-green chapel glazing',
  },
};

const brick = [0.63, 0.41, 0.31];
const rusty = [0.58, 0.35, 0.28];
const red = [0.68, 0.44, 0.32];
const stone = [0.72, 0.67, 0.54];
const base = [0.56, 0.55, 0.49];
const brown = [0.36, 0.32, 0.28];
const roof = [0.43, 0.38, 0.32];
const dark = [0.22, 0.3, 0.29];
const wood = [0.33, 0.26, 0.2];

function face(out, slot, points, color) {
  quad(out, slot, points, normalFor(...points.slice(0, 3)), color);
}

function triangle(out, material, points, tint) {
  out.addTriangle(
    material,
    'palette:#ffffff',
    points,
    normalFor(...points),
    [
      [0, 0],
      [1, 0],
      [0.5, 1],
    ],
    tint,
  );
}

function gable(out, x0, x1, z0, z1, y, peak) {
  const mid = (x0 + x1) / 2;
  const a = [x0, y, z1];
  const b = [x1, y, z1];
  const c = [x1, y, z0];
  const d = [x0, y, z0];
  const e = [mid, peak, z1];
  const f = [mid, peak, z0];
  face(out, 'roof', [a, e, f, d], roof);
  face(out, 'roof', [e, b, c, f], roof);
  triangle(out, 'brick', [a, b, e], red);
  triangle(out, 'brick', [c, d, f], brick);
}

function archTop(width, base, peak, detail) {
  const steps = detail ? 12 : 6;
  return Array.from({ length: steps + 1 }, (_, i) => {
    const angle = (Math.PI * (steps - i)) / steps;
    return [(width / 2) * Math.cos(angle), base + (peak - base) * Math.sin(angle)];
  });
}

function archedEntry(out, detail) {
  const front = 22.82;
  const depth = 2.08;
  const spring = 5.21;
  const span = 4.55;
  const peak = 7.82;
  const curve = archTop(span, spring, peak, detail);
  const v = (x, y, z = front) => [x, y, z];
  box(out, 'brick', [-8.67, 0.32, 20.68], [-span / 2, 11.85, front], red);
  box(out, 'brick', [span / 2, 0.32, 20.68], [8.67, 11.85, front], red);
  for (let i = 0; i < curve.length - 1; i++) {
    const [a, b] = [curve[i], curve[i + 1]];
    face(out, 'brick', [v(a[0], a[1]), v(b[0], b[1]), v(b[0], 11.85), v(a[0], 11.85)], red);
    face(
      out,
      'trim',
      [v(b[0], b[1]), v(a[0], a[1]), v(a[0], a[1], front - depth), v(b[0], b[1], front - depth)],
      brown,
    );
    const d1 = [1.07 * a[0], spring + (a[1] - spring) * 1.09 + 0.125];
    const d2 = [1.07 * b[0], spring + (b[1] - spring) * 1.09 + 0.125];
    face(
      out,
      'trim',
      [
        v(a[0], a[1], front + 0.025),
        v(b[0], b[1], front + 0.025),
        v(d2[0], d2[1], front + 0.025),
        v(d1[0], d1[1], front + 0.025),
      ],
      stone,
    );
  }
  box(out, 'trim', [-2.46, 0.35, 22.8], [-2.275, spring + 0.12, 22.895], stone);
  box(out, 'trim', [2.275, 0.35, 22.8], [2.46, spring + 0.12, 22.895], stone);
  box(out, 'door', [-2.23, 0.36, 20.67], [2.23, 4.69, 20.93], wood);
  if (detail)
    for (const x of [-1.12, 0, 1.12])
      box(out, 'trim', [x - 0.041, 0.36, 20.93], [x + 0.041, 4.68, 20.98], brown);
  for (let j = 0; j < (detail ? 5 : 3); j++) {
    box(out, 'concrete', [-3.28, 0.1, 22.61], [3.28, 0.22 + 0.09 * j, 25.84 - j * 0.5], base);
  }
}

function lancet(out, x, y, w, h, z, material, tint, dir = 0) {
  const simple = [
    [-0.5, 0],
    [0.5, 0],
    [0.5, 0.7],
    [0.34, 0.9],
    [0, 1],
    [-0.34, 0.9],
    [-0.5, 0.7],
  ];
  const p = ([u, v]) => {
    const a = x + u * w;
    const b = y + v * h;
    if (dir === 0) return [a, b, z];
    if (dir === 1) return [z, b, -a];
    if (dir === 2) return [-a, b, -z];
    return [-z, b, a];
  };
  const coords = simple.map(p);
  out.addConvexPolygon(
    material,
    'palette:#ffffff',
    coords,
    normalFor(...coords.slice(0, 3)),
    (p) => [p[0] + p[2], p[1]],
    tint,
  );
}

function nave(out, detail) {
  box(out, 'concrete', [-19.35, 0, -29], [19.35, 0.32, 26.1], base);
  box(out, 'brick', [-8.67, 0.32, -24.8], [8.67, 11.91, 20.7], brick);
  box(out, 'brick', [-13.07, 0.32, -20.6], [-8.59, 7.06, 15.2], rusty);
  box(out, 'brick', [8.59, 0.32, -20.6], [13.07, 7.06, 16.2], brick);
  box(out, 'brick', [-6.39, 0.32, -27.73], [6.39, 8.32, -24.72], brick);
  gable(out, -9.05, 9.05, -25.18, 23.04, 11.86, 18.95);
  gable(out, -6.62, 6.62, -28.0, -24.8, 8.27, 11.3);
  gable(out, -13.28, -8.53, -20.83, 15.41, 7.04, 8.81);
  gable(out, 8.53, 13.28, -20.83, 16.41, 7.04, 8.81);
  archedEntry(out, detail);
  for (const x of [-7.78, -5.26, 5.26, 7.78]) {
    lancet(out, x, 3.75, 1.17, 3.93, 22.839, 'trim', stone);
    lancet(out, x, 3.93, 0.85, 3.62, 22.879, 'glass', dark);
  }
  for (const x of [-2.34, 0, 2.34]) {
    lancet(out, x, 10.12, 1.14, 4.3 - Math.abs(x) * 0.36, 23.061, 'trim', stone);
    lancet(out, x, 10.28, 0.91, 4.03 - Math.abs(x) * 0.36, 23.092, 'glass', dark);
  }
  for (const dir of [1, 3]) {
    const rows = detail ? [-13.9, -8.1, -2.3, 3.5, 9.3, 15.1] : [-11.2, -2.4, 7.6, 14.7];
    for (const x of rows) {
      lancet(out, x, 2.5, 1.42, 3.13, 13.084, 'trim', stone, dir);
      lancet(out, x, 2.65, 1.06, 2.86, 13.117, 'glass', dark, dir);
    }
  }
  if (detail === 2) {
    for (const x of [-7.78, -5.26, 5.26, 7.78]) {
      box(out, 'trim', [x - 0.63, 3.62, 22.829], [x + 0.63, 3.79, 22.98], stone);
      box(out, 'trim', [x - 0.032, 3.97, 22.884], [x + 0.032, 6.48, 22.932], brown);
    }
    box(out, 'trim', [-8.78, 0.34, 22.8], [-2.48, 0.63, 22.95], stone);
    box(out, 'trim', [2.48, 0.34, 22.8], [8.78, 0.63, 22.95], stone);
  }
  if (detail)
    for (const x of [-13.08, 13.08]) {
      for (const z of [-19.5, -13.7, -7.9, -2.1, 3.7, 9.5, 15.3]) {
        box(out, 'brick', [x - 0.25, 0.3, z - 0.24], [x + 0.25, 6.93, z + 0.24], red);
      }
    }
}

function belfry(out, detail) {
  const x = -12.27;
  const z = 19.12;
  box(out, 'brick', [x - 2.73, 0.29, z - 2.72], [x + 2.73, 28.37, z + 2.72], rusty);
  box(out, 'trim', [x - 2.88, 25.87, z - 2.86], [x + 2.88, 26.22, z + 2.86], stone);
  box(out, 'trim', [x - 2.95, 28.21, z - 2.92], [x + 2.95, 28.77, z + 2.92], stone);
  box(out, 'roof', [x - 3.13, 28.7, z - 3.1], [x + 3.13, 29.12, z + 3.1], roof);
  const top = 30.29;
  const y = 29.1;
  const verts = [
    [x - 3.06, y, z + 3.07],
    [x + 3.06, y, z + 3.07],
    [x + 3.06, y, z - 3.07],
    [x - 3.06, y, z - 3.07],
  ];
  for (let j = 0; j < 4; j++)
    triangle(out, 'roof', [verts[j], verts[(j + 1) % 4], [x, top, z]], roof);
  box(out, 'trim', [x - 0.05, top - 0.06, z - 0.051], [x + 0.05, top + 0.84, z + 0.051], stone);
  box(out, 'trim', [x - 0.31, top + 0.51, z - 0.052], [x + 0.31, top + 0.61, z + 0.052], stone);
  for (const u of [-1.04, 1.04]) {
    const y = 23.75;
    lancet(out, x + u, y, 1.07, 3.36, z + 2.735, 'trim', stone);
    lancet(out, x + u, y + 0.12, 0.8, 3.15, z + 2.756, 'glass', dark);
    if (detail) {
      const left = -x + 2.745;
      lancet(out, z + u, y, 1.07, 3.36, left, 'trim', stone, 3);
      lancet(out, z + u, y + 0.12, 0.8, 3.15, left + 0.022, 'glass', dark, 3);
    }
  }
  for (const y of [10.85, 15.11, 19.38]) {
    lancet(out, x, y, 0.85, 2.26, z + 2.739, 'glass', dark);
  }
}

function build(out, detail) {
  nave(out, detail);
  belfry(out, detail);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildMaster = (out) => build(out, 2);
