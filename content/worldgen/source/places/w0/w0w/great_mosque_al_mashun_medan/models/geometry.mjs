import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  prism,
  profile,
  quad,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  wall: { graph: 'plaster_lime', slot: 'wall', roughness: 0.91, metallic: 0 },
  footing: { graph: 'stone_limestone', slot: 'foundation', roughness: 0.92, metallic: 0 },
  roof: { graph: 'tile_flat', slot: 'roof', roughness: 0.88, metallic: 0 },
  trim: { graph: 'tile_glazed', slot: 'trim', roughness: 0.68, metallic: 0.12 },
  shade: {
    localRef: 'palette:#ffffff',
    name: 'shaded horseshoe openings',
    slot: 'window',
    roughness: 0.82,
    metallic: 0,
  },
};
const white = [0.83, 0.8, 0.69],
  stone = [0.68, 0.64, 0.55],
  charcoal = [0.065, 0.062, 0.077],
  light = [0.75, 0.72, 0.63];
const green = [0.207, 0.31, 0.274],
  recess = [0.043, 0.046, 0.04],
  gilt = [0.65, 0.55, 0.31];

function frame(out, heading, x = 0, z = 0) {
  const c = Math.cos(heading),
    s = Math.sin(heading);
  const rotate = ([u, y, v]) => [u * c + v * s, y, v * c - u * s];
  const map = ([u, y, v]) => [x + u * c + v * s, y, z + v * c - u * s];
  const method = (name) => (slot, ref, points, n, uv, tint) =>
    out[name](slot, ref, points.map(map), rotate(n), uv, tint);
  return {
    addQuad: method('addQuad'),
    addTriangle: method('addTriangle'),
    addConvexPolygon: method('addConvexPolygon'),
  };
}
function dome(out, x, z, y, rise, radius, detail) {
  const sides = detail > 1 ? 24 : 8;
  const layers = [
    [y, radius * 0.84, radius * 0.84, 'trim', green],
    [y + 0.25, radius * 0.84, radius * 0.84, 'trim', green],
    [y + rise * 0.22, radius, radius, 'roof', charcoal],
    [y + rise * 0.43, radius * 0.89, radius * 0.89, 'roof', charcoal],
    [y + rise * 0.67, radius * 0.64, radius * 0.64, 'roof', charcoal],
    [y + rise * 0.83, radius * 0.35, radius * 0.35, 'roof', charcoal],
    [y + rise * 0.95, radius * 0.14, radius * 0.14, 'roof', charcoal],
    [y + rise, radius * 0.045, radius * 0.045, 'trim', gilt],
  ];
  profile(out, detail ? layers : layers.filter((_, i) => [0, 2, 4, 6, 7].includes(i)), sides, [
    x,
    z,
  ]);
}

function horseshoe(out, center, y0, y1, width, depth, detail) {
  const span = y1 - y0,
    level = y0 + span * 0.56;
  const a = [center - width, y0, depth],
    b = [center + width, y0, depth],
    c = [center + width, level, depth],
    d = [center - width, level, depth];
  quad(out, 'shade', [a, b, c, d], [0, 0, 1], recess);
  const steps = detail > 1 ? 12 : detail ? 6 : 5;
  const edge = (i, o) => {
    const t = (i * Math.PI) / steps;
    return [
      center + (width + o) * Math.cos(t),
      level + (span * 0.44 + o * 0.75) * Math.sin(t),
      depth + o * 0.04,
    ];
  };
  for (let i = 0; i < steps; i++) {
    const p = edge(i, 0),
      q = edge(i + 1, 0),
      tri = [[center, level, depth], p, q];
    out.addTriangle(
      'shade',
      'palette:#ffffff',
      tri,
      [0, 0, 1],
      [
        [0.5, 0],
        [0, 1],
        [1, 1],
      ],
      recess,
    );
    if (detail) {
      const rim = [p, edge(i, 0.19), edge(i + 1, 0.19), q];
      quad(out, 'trim', rim, normalFor(...rim.slice(0, 3)), green);
    }
  }
}

// Opposite entrance towers of way 60840262 give the center and the diagonals
// of the prayer hall. The map point lies southwest of the center.
function mosque(output, detail) {
  const out = frame(output, 0, 4.12, 4.43);
  const oct = (r) =>
    Array.from({ length: 8 }, (_, i) => {
      const a = ((i + 0.5) * Math.PI) / 4;
      return [r * Math.cos(a), r * Math.sin(a)];
    });
  prism(out, 'footing', oct(16.3), 0, 1.32, stone);
  prism(out, 'wall', oct(16.05), 1.29, 10.05, white);
  prism(out, 'trim', oct(16.35), 9.85, 10.37, green);
  prism(out, 'wall', oct(12.7), 10.3, 12.95, light);
  dome(out, 0, 0, 12.91, 9.2, 10.6, detail);
  for (let side = 0; side < 4; side++) {
    const wing = frame(out, (side * Math.PI) / 2);
    const shape = [
      [-5.28, 13.9],
      [5.28, 13.9],
      [5.28, 21.37],
      [2.95, 23.54],
      [-2.95, 23.54],
      [-5.28, 21.37],
    ];
    prism(wing, 'wall', shape, 0, 14.06, white);
    dome(wing, 0, 19.04, 14.0, 4.95, 4.77, detail);
    if (!detail) continue;
    const scaled = (k) => shape.map(([x, z]) => [x * k, 19 + (z - 19) * k]);
    prism(wing, 'footing', scaled(1.03), 0, 1.23, stone);
    prism(wing, 'trim', scaled(1.04), 13.43, 13.72, light);
    horseshoe(wing, 0, 1.26, 8.28, 1.66, 23.57, detail);
    box(wing, 'trim', [-2, 9.74, 23.555], [2, 11.81, 23.61], green);
    for (const x of [-2.46, 2.46])
      box(wing, 'wall', [x - 0.14, 1.18, 23.51], [x + 0.14, 13.6, 23.71], light);
    for (let i = 0; i < (detail > 1 ? 7 : 3); i++) {
      const t = i / (detail > 1 ? 7 : 3);
      box(
        wing,
        'footing',
        [-1.85, 0, 23.49],
        [1.85, 1.29 * (t + 1 / (detail > 1 ? 7 : 3)), 26.28 - 2.65 * t],
        stone,
      );
    }
    const sideWall = frame(out, ((side + 0.5) * Math.PI) / 2);
    for (let i = -3; i <= 3; i++) {
      const x = i * 1.64;
      horseshoe(sideWall, x, 2.51, 7.56, 0.62, 14.875, detail);
      if (detail > 1) {
        box(sideWall, 'trim', [x - 0.72, 7.95, 14.813], [x + 0.72, 9.29, 14.91], green);
        box(sideWall, 'wall', [x - 0.83, 2.29, 14.82], [x - 0.73, 7.81, 14.97], light);
      }
    }
    if (detail > 1) {
      for (const x of [-5.28, 5.28])
        for (const z of [15.2, 17.7, 20.2]) {
          box(wing, 'trim', [x - 0.05, 3.11, z - 0.74], [x + 0.05, 9.74, z + 0.74], green);
        }
      for (let i = -3; i <= 3; i++)
        box(wing, 'wall', [i * 0.79 - 0.14, 14.03, 23.21], [i * 0.79 + 0.14, 14.84, 23.57], light);
    }
  }
  const tx = 25.1,
    tz = 10.12;
  box(out, 'footing', [tx - 2.3, 0, tz - 2.31], [tx + 2.3, 0.7, tz + 2.31], stone);
  box(out, 'wall', [tx - 1.66, 0.7, tz - 1.66], [tx + 1.66, 13.66, tz + 1.66], white);
  profile(
    out,
    [
      [13.5, 1.7, 1.7, 'wall', white],
      [14.11, 1.88, 1.88, 'trim', green],
      [21.03, 0.97, 0.97, 'wall', white],
      [21.58, 1.1, 1.1, 'trim', green],
      [24.08, 0.79, 0.79, 'wall', white],
    ],
    8,
    [tx, tz],
  );
  dome(out, tx, tz, 24.08, 3.24, 1.05, detail);
}

export const buildSkyline = outward((out) => mosque(out, 0), { maxTriangles: 1000 });
export const buildDistrict = outward((out) => mosque(out, 1), { maxTriangles: 4000 });
export const buildMaster = outward((out) => mosque(out, 2), { maxTriangles: 16000 });
