import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  rose: { graph: 'concrete_plain', slot: 'wall', roughness: 0.86, metallic: 0 },
  cream: { graph: 'stone_limestone', slot: 'trim', roughness: 0.83, metallic: 0 },
  roof: { graph: 'metal_standing_seam', slot: 'roof', roughness: 0.79, metallic: 0.14 },
  ground: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.89, metallic: 0 },
  glass: {
    localRef: 'palette:#ffffff',
    slot: 'window',
    roughness: 0.52,
    metallic: 0.12,
    name: 'Shaded gallery windows',
  },
};

const rose = [0.73, 0.55, 0.45];
const peach = [0.78, 0.64, 0.53];
const shade = [0.53, 0.43, 0.35];
const cream = [0.88, 0.8, 0.68];
const cap = [0.77, 0.68, 0.55];
const glass = [0.23, 0.31, 0.33];
const gray = [0.64, 0.62, 0.56];
const rings = [
  [1.2, 9.8, 0.32, 'cream', cream],
  [5.2, 9.2, 0.32, 'rose', peach],
  [6.5, 8.2, 0.38, 'cream', cream],
  [10.4, 7.4, 0.57, 'rose', rose],
  [34, 6.0, 0.48, 'rose', rose],
  [53.8, 6.05, 0.54, 'rose', rose],
  [60.5, 6.7, 0.62, 'rose', rose],
  [65.6, 8.8, 0.7, 'rose', rose],
  [70.8, 13.6, 0.59, 'rose', peach],
  [72.8, 16.2, 0.27, 'cream', cream],
  [73.8, 16.65, 0, 'cream', cream],
  [74.15, 16.28, 0, 'rose', peach],
  [76.95, 16.28, 0, 'rose', peach],
  [77.35, 16.74, 0, 'cream', cream],
  [77.83, 16.73, 0, 'cream', cream],
  [78.1, 15.98, 0, 'cream', cream],
  [81.23, 15.45, 0, 'rose', peach],
  [81.76, 15.48, 0, 'cream', cream],
  [82.2, 15.92, 0, 'cream', cream],
  [82.76, 16.06, 0, 'cream', cream],
  [83.08, 13.85, 0, 'roof', cap],
  [83.41, 10.45, 0, 'roof', cap],
  [84.25, 9.0, 0, 'cream', cream],
  [86.0, 7.3, 0, 'roof', cap],
  [87.34, 5.1, 0, 'roof', cap],
  [88.18, 2.8, 0, 'roof', cap],
  [88.6, 1.25, 0, 'cream', cream],
  [89.38, 0.62, 0, 'cream', cream],
  [90, 0.19, 0, 'cream', cream],
];

function polar(angle, y, radius) {
  return [radius * Math.cos(angle), y, radius * Math.sin(angle)];
}

function paint(out, material, points, tint) {
  quad(out, material, points, normalFor(...points.slice(0, 3)), tint);
}

function vessel(out, detail) {
  const steps = detail ? (detail === 2 ? 72 : 36) : 16;
  const levels = detail
    ? rings
    : [0, 2, 4, 6, 7, 8, 10, 12, 14, 16, 19, 21, 24, 28].map((i) => rings[i]);
  for (let j = 0; j < levels.length - 1; j++) {
    const [lo, r0, g0] = levels[j];
    const [hi, r1, g1, material, tint] = levels[j + 1];
    for (let i = 0; i < steps; i++) {
      const a = (2 * Math.PI * i) / steps;
      const b = (2 * Math.PI * (i + 1)) / steps;
      const fa = Math.cos(12 * a);
      const fb = Math.cos(12 * b);
      const color = tint.map((n) => n * (0.97 + 0.05 * Math.cos((12 * (a + b)) / 2)));
      const p = [
        polar(a, lo, r0 + g0 * fa),
        polar(a, hi, r1 + g1 * fa),
        polar(b, hi, r1 + g1 * fb),
        polar(b, lo, r0 + g0 * fb),
      ];
      paint(out, material, p, color);
    }
  }
  for (const [row, direction] of [
    [levels[0], -1],
    [levels.at(-1), 1],
  ]) {
    const [y, r, , material, tint] = row;
    const points = Array.from({ length: steps }, (_, i) =>
      polar((direction * -2 * Math.PI * i) / steps, y, r),
    );
    out.addConvexPolygon(
      material,
      'palette:#ffffff',
      points,
      [0, direction, 0],
      (p) => [p[0] / 4, p[2] / 4],
      tint,
    );
  }
}

function pointedOpening(out, a, radius, width, bottom, top, slot, tint) {
  const profile = [
    [-0.5, 0],
    [0.5, 0],
    [0.5, 0.53],
    [0.34, 0.77],
    [0, 1],
    [-0.34, 0.77],
    [-0.5, 0.53],
  ];
  const points = profile.map(([u, v]) =>
    polar(a + (u * width) / radius, bottom + v * (top - bottom), radius),
  );
  out.addConvexPolygon(
    slot,
    'palette:#ffffff',
    points,
    [Math.cos(a), 0, Math.sin(a)],
    ([x, y, z]) => [x * Math.sin(a) - z * Math.cos(a), y],
    tint,
  );
}

function galleries(out, detail) {
  const bays = detail ? 24 : 16;
  for (let i = 0; i < bays; i++) {
    const theta = (2 * Math.PI * (i + 0.5)) / bays;
    const lowRadius = 16.43;
    const highRadius = 15.94;
    pointedOpening(out, theta, lowRadius, detail === 2 ? 1.49 : 1.64, 74.36, 76.81, 'cream', cream);
    pointedOpening(
      out,
      theta,
      lowRadius + 0.065,
      detail === 2 ? 1.12 : 1.2,
      74.57,
      76.59,
      'glass',
      glass,
    );
    pointedOpening(out, theta, highRadius, detail === 2 ? 1.6 : 1.66, 78.41, 81.02, 'cream', cream);
    pointedOpening(
      out,
      theta,
      highRadius + 0.075,
      detail === 2 ? 1.19 : 1.3,
      78.57,
      80.8,
      'glass',
      glass,
    );
    if (detail === 2) {
      const mark = theta + Math.PI / bays;
      const p = [
        polar(mark - 0.008, 74.37, 16.46),
        polar(mark - 0.008, 76.85, 16.46),
        polar(mark + 0.008, 76.85, 16.46),
        polar(mark + 0.008, 74.37, 16.46),
      ];
      paint(out, 'cream', p, cap);
    }
  }
}

function foot(out, detail) {
  box(out, 'ground', [-17, 0, -13.5], [17, 0.43, 13.5], gray);
  box(out, 'rose', [-12.3, 0.36, -10.7], [12.3, 4.55, 10.7], rose);
  box(out, 'cream', [-12.85, 4.26, -11.25], [12.85, 4.76, 11.25], cream);
  box(out, 'rose', [-8.1, 0.34, 10.5], [8.1, 4.16, 12.2], peach);
  for (const x of [-4.95, 0, 4.95]) {
    const front = 12.218;
    const facade = (half, height) => [
      [x - half, 0.56, front],
      [x + half, 0.56, front],
      [x + half, height - 0.75, front],
      [x, height, front],
      [x - half, height - 0.75, front],
    ];
    out.addConvexPolygon(
      'glass',
      'palette:#ffffff',
      facade(x === 0 ? 1.14 : 0.68, x === 0 ? 3.57 : 2.94),
      [0, 0, 1],
      (p) => [p[0], p[1]],
      shade,
    );
  }
  if (detail) {
    for (const x of [-11.75, -8.35, 8.35, 11.75]) {
      box(out, 'cream', [x - 0.24, 0.43, 10.64], [x + 0.24, 4.32, 10.9], cream);
    }
  }
}

function build(out, detail) {
  foot(out, detail);
  vessel(out, detail);
  galleries(out, detail);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildMaster = (out) => build(out, 2);
