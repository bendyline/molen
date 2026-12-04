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
  charcoal = [0.175, 0.17, 0.195],
  light = [0.75, 0.72, 0.63];
const green = [0.2, 0.34, 0.237],
  recess = [0.155, 0.185, 0.163],
  gilt = [0.65, 0.55, 0.31];

function turn(out, quarter) {
  const p = ([x, y, z]) =>
    quarter === 0
      ? [x, y, z]
      : quarter === 1
        ? [z, y, -x]
        : quarter === 2
          ? [-x, y, -z]
          : [-z, y, x];
  return {
    addQuad: (slot, ref, points, n, uv, color) =>
      out.addQuad(slot, ref, points.map(p), p(n), uv, color),
    addTriangle: (slot, ref, points, n, uv, color) =>
      out.addTriangle(slot, ref, points.map(p), p(n), uv, color),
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

function mosque(out, detail) {
  const oct = Array.from({ length: 8 }, (_, i) => {
    const a = (Math.PI * (i + 0.5)) / 4;
    return [14.66 * Math.cos(a), 14.66 * Math.sin(a)];
  });
  prism(out, 'footing', oct, 0, 0.71, stone);
  prism(out, 'wall', oct, 0.71, 9.73, white);
  prism(
    out,
    'trim',
    oct.map(([x, z]) => [x * 1.035, z * 1.035]),
    9.64,
    10.03,
    green,
  );
  prism(
    out,
    'wall',
    oct.map(([x, z]) => [x * 0.76, z * 0.76]),
    10.03,
    11.57,
    light,
  );
  dome(out, 0, 0, 11.57, 9.2, 8.05, detail);
  for (let side = 0; side < 4; side++) {
    const wing = turn(out, side);
    box(wing, 'footing', [-5.92, 0, 12.9], [5.92, 0.58, 20.31], stone);
    box(wing, 'wall', [-5.42, 0.58, 12.7], [5.42, 8.16, 19.5], white);
    box(wing, 'trim', [-5.65, 7.65, 12.94], [5.65, 8.33, 19.74], green);
    horseshoe(wing, 0, 1.02, 6.8, 2.12, 19.512, detail);
    for (const x of [-4.08, 4.08]) {
      horseshoe(wing, x, 2.23, 5.27, 0.66, 19.519, detail);
      box(wing, 'wall', [x - 0.11, 0.56, 19.52], [x + 0.11, 7.62, 19.83], light);
    }
    if (detail) {
      for (const x of [-5.12, -2.81, 2.81, 5.12])
        box(wing, 'trim', [x - 0.14, 0.91, 19.54], [x + 0.14, 7.28, 19.66], green);
      for (let i = 0; i < 4; i++)
        box(
          wing,
          'footing',
          [-2.8 + i * 0.1, 0, 19.52],
          [2.8 - i * 0.1, 0.16 + i * 0.15, 21.54 - i * 0.46],
          stone,
        );
    }
    const a = side * Math.PI * 0.5,
      dx = 15.68 * Math.sin(a),
      dz = 15.68 * Math.cos(a);
    dome(out, dx, dz, 8.17, 4.89, 3.54, detail);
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

export const buildSkyline = (out) => mosque(out, 0);
export const buildDistrict = (out) => mosque(out, 1);
export const buildMaster = (out) => mosque(out, 2);
