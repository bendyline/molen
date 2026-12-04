import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  slate: { graph: 'stone_basalt', slot: 'wall', roughness: 0.89, metallic: 0 },
  roof: { graph: 'metal_standing_seam', slot: 'roof', roughness: 0.85, metallic: 0.1 },
  concrete: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.92, metallic: 0 },
  metal: { graph: 'metal_painted', slot: 'trim', roughness: 0.75, metallic: 0.2 },
  glass: {
    localRef: 'palette:#ffffff',
    slot: 'window',
    roughness: 0.48,
    metallic: 0.1,
    name: 'Blue gray hillside glazing',
  },
};

const charcoal = [0.3, 0.32, 0.33];
const graphite = [0.36, 0.37, 0.38];
const shade = [0.24, 0.27, 0.28];
const seam = [0.23, 0.25, 0.25];
const roof = [0.33, 0.35, 0.36];
const silver = [0.48, 0.5, 0.51];
const glass = [0.26, 0.37, 0.41];
const pale = [0.65, 0.64, 0.59];
const gray = [0.53, 0.55, 0.55];
const volumes = [
  {
    center: [-22, -1.7],
    rings: [
      [
        [-8, 2.7, 7],
        [6.7, 2.7, 7.8],
        [8, 2.7, 2],
        [7, 2.7, -8],
        [-5.7, 2.7, -9],
        [-8.9, 2.7, -3.5],
      ],
      [
        [-9, 10.9, 8.5],
        [7.8, 11.8, 8.2],
        [9.5, 12.8, 1.8],
        [7.7, 13.8, -8.3],
        [-6.6, 16.8, -9],
        [-9.7, 14.8, -3.7],
      ],
      [
        [-6.8, 17.2, 5.7],
        [5.6, 18.8, 6.4],
        [7.3, 21.4, 1],
        [5.9, 22.5, -6.6],
        [-4.6, 20.9, -7.7],
        [-7.2, 18.4, -3.2],
      ],
    ],
    ridge: [-0.1, 22.2, -1.8],
  },
  {
    center: [0, -2.5],
    rings: [
      [
        [-8, 2.7, 8],
        [7.5, 2.7, 8.4],
        [8.6, 2.7, 1.4],
        [8.7, 2.7, -8],
        [-6.2, 2.7, -9],
        [-9.1, 2.7, -0.5],
      ],
      [
        [-9.8, 9.0, 9.6],
        [8.9, 12.7, 9.5],
        [10.5, 12.9, 1.6],
        [9.25, 15.4, -10],
        [-6.3, 14.2, -9.8],
        [-9.2, 11.4, -3.5],
      ],
      [
        [-6.4, 22.8, 6.5],
        [6.8, 23.8, 7.4],
        [8.5, 24.65, 1.5],
        [7.4, 25.7, -8.1],
        [-6.3, 24.45, -8.4],
        [-8.1, 22.8, -2.5],
      ],
    ],
    ridge: [0.75, 27, -1.3],
  },
  {
    center: [23, -0.3],
    rings: [
      [
        [-9.0, 2.7, 7.5],
        [7.9, 2.7, 8.25],
        [9.4, 2.7, 3.9],
        [8.8, 2.7, -6.7],
        [-6.3, 2.7, -9.8],
        [-9.5, 2.7, -4.8],
      ],
      [
        [-9.7, 9, 8.6],
        [8.2, 10.3, 9.2],
        [10.6, 11.9, 3.65],
        [9.2, 12.95, -6.9],
        [-7.6, 13.65, -10.3],
        [-10.0, 11.35, -5.1],
      ],
      [
        [-7.6, 16.4, 6.1],
        [8.55, 17.5, 6.8],
        [8.9, 17.8, 3.2],
        [6.8, 19.2, -5.6],
        [-5.7, 17.7, -8.9],
        [-7.3, 16.8, -4.1],
      ],
    ],
    ridge: [1.75, 19.5, -1.1],
  },
];

function face(out, material, points, tint) {
  quad(out, material, points, normalFor(...points.slice(0, 3)), tint);
}

function triangle(out, material, points, tint) {
  out.addTriangle(
    material,
    'palette:#ffffff',
    points,
    normalFor(...points),
    points.map((p) => [p[0] / 6 + p[2] / 8, p[1] / 6 + p[2] / 10]),
    tint,
  );
}

function inset(out, material, corners, u0, u1, v0, v1, offset, tint) {
  const [a, b, c, d] = corners;
  const normal = normalFor(a, b, c);
  const p = (u, v) =>
    a.map((n, i) =>
      v <= u
        ? n + (b[i] - n) * u + (c[i] - b[i]) * v + normal[i] * offset
        : n + (d[i] - n) * v + (c[i] - d[i]) * u + normal[i] * offset,
    );
  const points = [p(u0, v0), p(u1, v0), p(u1, v1), p(u0, v1)];
  triangle(out, material, points.slice(0, 3), tint);
  triangle(out, material, [points[0], points[2], points[3]], tint);
}

function mass(out, volume, index, detail) {
  const [x, z] = volume.center;
  const move = ([a, b, c]) => [x + a, b, z + c];
  const rings = volume.rings.map((ring) => ring.map(move));
  const panes = [
    [
      [0.25, 0.34, 0.27, 0.46],
      [0.2, 0.28, 0.51, 0.69],
      [0.4, 0.47, 0.25, 0.37],
      [0.55, 0.64, 0.58, 0.73],
    ],
    [
      [0.39, 0.63, 0.13, 0.43],
      [0.33, 0.4, 0.53, 0.7],
      [0.69, 0.77, 0.35, 0.51],
      [0.2, 0.27, 0.28, 0.4],
    ],
    [
      [0.28, 0.37, 0.28, 0.43],
      [0.5, 0.55, 0.48, 0.59],
      [0.63, 0.7, 0.29, 0.41],
    ],
  ];
  for (let k = 0; k < 2; k++)
    for (let i = 0; i < 6; i++) {
      const j = (i + 1) % 6;
      const corners = [rings[k][i], rings[k][j], rings[k + 1][j], rings[k + 1][i]];
      triangle(out, 'slate', corners.slice(0, 3), [charcoal, graphite, shade][(i + k + index) % 3]);
      triangle(
        out,
        'slate',
        [corners[0], corners[2], corners[3]],
        [graphite, charcoal, shade][(i + index) % 3],
      );
      if (i === 0 || i === 3 || (i === 1 && index === 1)) {
        const visible = detail ? panes[index] : panes[index].slice(0, 2);
        for (const [u0, u1, v0, v1] of visible) {
          inset(
            out,
            'metal',
            corners,
            u0 - 0.008,
            u1 + 0.008,
            v0 - 0.009,
            v1 + 0.009,
            0.071,
            detail ? silver : shade,
          );
          inset(out, 'glass', corners, u0, u1, v0, v1, 0.09, glass);
        }
        if (detail === 2 && k === 0 && i === 0) {
          inset(out, 'metal', corners, 0.38, 0.6, 0.008, 0.265, 0.074, steelBlue);
          inset(out, 'glass', corners, 0.394, 0.587, 0.011, 0.241, 0.095, glass);
          inset(out, 'metal', corners, 0.482, 0.492, 0.011, 0.241, 0.112, silver);
        }
      }
      if (detail === 2 && i !== 0) {
        for (let band = 1; band <= 7; band++) {
          const v = band / 8;
          inset(out, 'slate', corners, 0.035, 0.965, v - 0.0036, v + 0.0036, 0.032, seam);
        }
      }
    }
  const rim = rings[2];
  for (let i = 0; i < 6; i++)
    triangle(out, 'roof', [rim[i], rim[(i + 1) % 6], move(volume.ridge)], i % 2 ? roof : shade);
}

const steelBlue = [0.23, 0.27, 0.3];

function podium(out, detail) {
  const outline = [
    [-34, 11],
    [30.6, 11.2],
    [35.2, 6.3],
    [35.4, -10.7],
    [25, -14.7],
    [-28, -13.2],
    [-34, -6.2],
  ];
  const p = (v, y) => [v[0], y, v[1]];
  const y = 2.7;
  out.addConvexPolygon(
    'concrete',
    'palette:#ffffff',
    outline.map((v) => p(v, y)),
    [0, 1, 0],
    (v) => [v[0] / 5, v[2] / 5],
    pale,
  );
  const underside = [...outline].reverse().map((v) => p(v, 0));
  out.addConvexPolygon(
    'concrete',
    'palette:#ffffff',
    underside,
    [0, -1, 0],
    (v) => [v[0] / 5, v[2] / 5],
    gray,
  );
  for (let i = 0; i < outline.length; i++) {
    const v = outline[i];
    const w = outline[(i + 1) % outline.length];
    face(out, 'concrete', [p(v, 0), p(w, 0), p(w, y), p(v, y)], gray);
  }
  const count = detail === 2 ? 12 : detail === 1 ? 8 : 4;
  for (let i = 0; i < count; i++) {
    const h = (y * (i + 1)) / count;
    box(out, 'concrete', [-8.9, 0, 10.87], [3.6, h, 15.7 - i * (4.6 / count)], pale);
  }
  if (detail) {
    for (const [a, b] of [
      [-33, -9.3],
      [4.05, 29.9],
    ]) {
      tube(out, 'metal', [a, 3.84, 10.93], [b, 3.84, 11.08], 0.055, steelBlue, 4);
      for (let x = a; x <= b; x += 2.5)
        tube(out, 'metal', [x, 2.7, 10.93], [x, 3.84, 11.08], 0.041, steelBlue, 4);
    }
  }
}

function build(out, detail) {
  podium(out, detail);
  for (let i = 0; i < volumes.length; i++) mass(out, volumes[i], i, detail);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildMaster = (out) => build(out, 2);
