import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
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
  brick: { graph: 'brick_longformat', slot: 'wall', roughness: 0.85, metallic: 0 },
  stone: { graph: 'stone_limestone', slot: 'trim', roughness: 0.77, metallic: 0 },
  roof: { graph: 'metal_painted', slot: 'roof', roughness: 0.85, metallic: 0 },
  base: { graph: 'stone_ashlar', slot: 'foundation', roughness: 0.9, metallic: 0 },
  iron: { graph: 'metal_painted', slot: 'trim', roughness: 0.67, metallic: 0.08 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'inset arched window glazing',
    slot: 'window',
    roughness: 0.46,
    metallic: 0.06,
  },
};
const brick = [0.78, 0.695, 0.55],
  deep = [0.53, 0.42, 0.31],
  pale = [0.85, 0.78, 0.66],
  grey = [0.58, 0.53, 0.47],
  slate = [0.265, 0.45, 0.38],
  glass = [0.25, 0.28, 0.26];
function rectangular(x, z, y, width, depth) {
  return [
    [x - width / 2, y, z + depth / 2],
    [x + width / 2, y, z + depth / 2],
    [x + width / 2, y, z - depth / 2],
    [x - width / 2, y, z - depth / 2],
  ];
}
function hipped(out, x, z, w, d, y, top) {
  loft(
    out,
    'roof',
    [
      rectangular(x, z, y, w, d),
      rectangular(x, z, top, w > d ? w - d * 0.66 : 0.62, d > w ? d - w * 0.66 : 0.62),
    ],
    slate,
  );
}
function face(out, slot, p, c) {
  const n = normalFor(...p.slice(0, 3));
  if (p.length === 3)
    out.addTriangle(
      slot,
      'palette:#ffffff',
      p,
      n,
      [
        [0, 0],
        [1, 0],
        [0.5, 1],
      ],
      c,
    );
  else quad(out, slot, p, n, c);
}
function lancet(out, x, y, z, w, h, detail) {
  const r = w / 2,
    spring = y + h * 0.88;
  const n = detail === 2 ? 8 : 4;
  const arch = (i, rad, d) => [
    x + Math.cos((Math.PI * i) / n) * rad,
    spring + ((h * 0.12) / r) * rad * Math.sin((Math.PI * i) / n),
    z + d,
  ];
  face(
    out,
    'glass',
    [
      [x - r, y, z],
      [x + r, y, z],
      [x + r, spring, z],
      [x - r, spring, z],
    ],
    glass,
  );
  for (let i = 0; i < n; i++) {
    face(out, 'glass', [[x, spring, z], arch(i, r, 0), arch(i + 1, r, 0)], glass);
    face(
      out,
      'stone',
      [
        arch(i, r, 0.035),
        arch(i, r + 0.14, 0.066),
        arch(i + 1, r + 0.14, 0.066),
        arch(i + 1, r, 0.035),
      ],
      pale,
    );
  }
  box(out, 'stone', [x - r - 0.14, y - 0.11, z - 0.08], [x + r + 0.14, y + 0.065, z + 0.11], pale);
  if (detail === 2)
    box(out, 'iron', [x - 0.037, y, z + 0.02], [x + 0.037, spring + 0.44, z + 0.093], glass);
}
// Rounded offsets from OSM relation 189398 in the tower-centred local frame.
// x extents, z extents, eave, storeys, approximate foundation depth.
// The east ranges enclose a court. The two short west arms leave theirs open.
const ranges = [
  [-20, 18.6, -8.6, 8.1, 17.8, 3, 2],
  [-42, -20, -8.63, 5.1, 17.2, 3, 2],
  [18.6, 41.8, -8.59, 5.3, 17.3, 3, 2],
  [-69, -42, -7.7, 3.65, 12.4, 2, 2],
  [41.8, 74, -7.6, 3.55, 12.45, 2, 2],
  [-79, -69, -0.7, 44, 12.6, 2, 2.25],
  [-144.3, -132.3, -0.7, 44, 12.55, 2, 4.8],
  [-144.3, -68, -12.7, -0.7, 12.37, 2, 4.8],
  [-145.7, -69, 44, 64, 12.35, 2, 4.7],
  [-132.3, -125.45, 13, 29.3, 12.24, 2, 3.6],
  [-84.7, -79, 16, 26.8, 12.21, 2, 2],
  [74, 85, -3.2, 44.4, 12.62, 2, 2],
  [74, 123.6, 44.4, 62.7, 12.3, 2, 2.1],
  [74, 122.7, -16.35, -3.2, 12.32, 2, 3.7],
  [85, 94, 7.3, 38.5, 12.22, 2, 2],
  [-42.1, -28, -43, -8.63, 17.05, 3, 2.25],
  [-44.3, -26, -54.6, -43, 16.7, 3, 2.5],
  [28, 41.7, -42, -8.59, 17.08, 3, 2],
  [26, 43.65, -53.9, -42, 16.76, 3, 2],
  [-6.58, 6, -22, -8.6, 16.45, 3, 2],
  [-13.3, 12.4, -42, -22, 16.9, 3, 2],
];
function build(out, detail) {
  for (const [x0, x1, z0, z1, eave, levels, depth] of ranges) {
    if (detail) box(out, 'base', [x0, -depth, z0], [x1, 1, z1], grey);
    box(out, 'brick', [x0, detail ? 1 : -depth, z0], [x1, eave, z1], brick);
    hipped(out, (x0 + x1) / 2, (z0 + z1) / 2, x1 - x0 + 0.72, z1 - z0 + 0.72, eave, eave + 2.25);
    if (!detail) continue;
    // Outward facing ribbons retain the bay rhythm at district distance.
    const wall = (a, b, fixed, dx, dz, main = false) => {
      const point = (u, y, d) => [dx ? fixed + dx * d : u, y, dz ? fixed + dz * d : u];
      const panel = (slot, l, r, y, h, d, c) => {
        const p = [point(l, y, d), point(r, y, d), point(r, y + h, d), point(l, y + h, d)];
        if (dx === 1 || dz === -1) p.reverse();
        face(out, slot, p, c);
      };
      panel('stone', a, b, eave - 0.42, 0.4, 0.08, pale);
      panel('brick', a, b, 5.66, 0.34, 0.07, deep);
      if (detail === 2 && levels === 3) panel('brick', a, b, 11.04, 0.34, 0.07, deep);
      const n = main ? 9 : Math.max(1, Math.round((b - a) / (detail === 2 ? 4.12 : 5.05)));
      const step = (b - a) / n;
      for (let i = 0; i < n; i++) {
        const u = a + (i + 0.5) * step,
          w = Math.min(2.32, step * 0.6);
        if (detail === 2)
          panel('stone', u - step * 0.45, u - step * 0.38, 1.18, eave - 1.82, 0.12, pale);
        for (let k = 0; k < levels; k++) {
          const y = 1.48 + 5.34 * k;
          if (main && (detail === 2 || (i === 4 && k === 0))) {
            lancet(
              out,
              u,
              i === 4 && k === 0 ? 0.72 : y,
              fixed + 0.14,
              w,
              i === 4 && k === 0 ? 4.5 : 3.38,
              detail,
            );
          } else {
            panel('glass', u - w / 2, u + w / 2, y, 3.19, 0.1, glass);
            if (detail === 2) {
              panel('iron', u - 0.05, u + 0.05, y, 3.19, 0.16, grey);
              panel('iron', u - w / 2, u + w / 2, y + 2.32, 0.1, 0.17, grey);
              panel('brick', u - w / 2 - 0.2, u + w / 2 + 0.2, y - 0.23, 0.2, 0.14, deep);
            }
          }
        }
      }
    };
    wall(x0, x1, z1, 0, 1, z1 === 8.1);
    wall(x0, x1, z0, 0, -1);
    wall(z0, z1, x1, 1, 0);
    wall(z0, z1, x0, -1, 0);
  }
  for (const x of [-77.22, 77.22]) {
    const ring = (y, r) =>
      Array.from({ length: 8 }, (_, i) => {
        const a = ((i + 0.5) * Math.PI) / 4;
        return [x + Math.sin(a) * r, y, Math.sign(x) * 0.32 + Math.cos(a) * r];
      });
    loft(out, 'brick', [ring(9, 4.45), ring(21, 4.45)], brick);
    loft(out, 'stone', [ring(21, 4.46), ring(22.15, 4.98), ring(23.8, 4.98)], pale);
    loft(out, 'roof', [ring(23.8, 5.05), ring(25.48, 2.3), ring(30.4, 0.16)], slate);
    if (!detail) continue;
    loft(out, 'stone', [ring(15.2, 4.75), ring(15.75, 4.75)], pale);
    for (let i = 0; i < 8; i++) {
      const edge = (y, t) =>
        ring(y, 4.54)[i].map((v, j) => v * (1 - t) + ring(y, 4.54)[(i + 1) % 8][j] * t);
      face(out, 'glass', [edge(17, 0.36), edge(17, 0.64), edge(20, 0.64), edge(20, 0.36)], glass);
    }
    tube(
      out,
      'iron',
      [x, 30.32, Math.sign(x) * 0.32],
      [x, 31.36, Math.sign(x) * 0.32],
      0.085,
      deep,
      8,
    );
  }
  // The three park-facing gables are a stepped silhouette at every distance.
  for (const [x, z, y] of [
    [-0.7, 8.1, 17.8],
    [-90.8, 64, 12.35],
    [95, 62.7, 12.3],
  ]) {
    box(out, 'brick', [x - 8, y - 0.38, z - 1], [x + 8, y + 2.6, z + 0.37], brick);
    box(out, 'brick', [x - 3.3, y + 2.6, z - 1], [x + 3.3, y + 6.7, z + 0.37], brick);
    if (!detail) continue;
    for (const u of [-7.74, -3.16, 3.16, 7.74]) {
      box(
        out,
        'stone',
        [x + u - 0.25, 1.3, z + 0.24],
        [x + u + 0.25, y + (Math.abs(u) < 4 ? 7 : 3), z + 0.69],
        pale,
      );
    }
    for (const u of [-5.4, 0, 5.4]) {
      const top = y + (u === 0 ? 6.4 : 2.3);
      face(
        out,
        'stone',
        [
          [x + u - 1.9, top - 1.55, z + 0.5],
          [x + u + 1.9, top - 1.55, z + 0.5],
          [x + u, top, z + 0.5],
        ],
        pale,
      );
    }
  }
  const steps = detail === 2 ? 5 : 1;
  for (let i = 0; i < steps; i++)
    box(
      out,
      'base',
      [-2.7, -1.9, 8.1 + (2 * i) / steps],
      [1.3, 0.76 - i * 0.13, 8.1 + (2 * (i + 1)) / steps],
      grey,
    );
}
export const buildMaster = outward((out) => build(out, 2));
export const buildDistrict = outward((out) => build(out, 1));
export const buildSkyline = outward((out) => build(out, 0));
