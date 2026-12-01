import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  B,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.93, metallic: 0 },
  glazed: { slot: 'wall', graph: 'terracotta_screen', roughness: 0.75, metallic: 0 },
  stone: { slot: 'trim', graph: 'stone_limestone', roughness: 0.88, metallic: 0 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.9, metallic: 0.14 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.69, metallic: 0.32 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.32, metallic: 0.06 },
};
const tint = {
  brick: rgb('a9816c'),
  darkBrick: rgb('9e7f73'),
  lime: rgb('d5bda1'),
  warm: rgb('d6aa80'),
  highlights: rgb('ead3b1'),
  roof: rgb('676964'),
  glass: rgb('5a6361'),
  door: rgb('5d4a41'),
  red: rgb('955241'),
  gold: rgb('c9975c'),
};
const ref = 'palette:#ffffff';
function face(out, slot, p, color) {
  const normal = normalFor(...p);
  const uv = p.map(([x, y, z]) => [x + z, y]);
  if (p.length === 3) out.addTriangle(slot, ref, p, normal, uv, color);
  else out.addQuad(slot, ref, p, normal, uv, color);
}
function arch(out, x, y, z, rise, half, band, height, detail) {
  const n = detail ? 12 : 6;
  const point = (t, w, h, zz) => [x + Math.cos(t) * w, y + height + Math.sin(t) * h, zz];
  const center = [x, y + height, z];
  B(out, 'glass', x, y, z - 0.15, 2 * half, height, 0.25, tint.glass);
  for (let i = 0; i < n; i++) {
    const a = (i * Math.PI) / n,
      b = ((i + 1) * Math.PI) / n;
    face(out, 'glass', [center, point(a, half, rise, z), point(b, half, rise, z)], tint.glass);
    face(
      out,
      'stone',
      [
        point(a, half, rise, z + 0.25),
        point(a, half + band, rise + band, z + 0.25),
        point(b, half + band, rise + band, z + 0.25),
        point(b, half, rise, z + 0.25),
      ],
      i % 2 ? tint.lime : tint.highlights,
    );
  }
  for (const side of [-1, 1])
    B(out, 'stone', x + side * (half + band / 2), y, z, band, height, 0.46, tint.lime);
  if (detail) {
    B(out, 'metal', x, y, z + 0.05, 0.11, height + rise, 0.18, tint.door);
    for (const offset of [height * 0.44, height * 0.78, height]) {
      B(out, 'metal', x, y + offset, z + 0.08, half * 2, 0.12, 0.2, tint.door);
    }
  }
}
function prism(out, surface, outline, low, high, color) {
  const pointsAt = (y) => outline.map(([x, z]) => [x, y, z]);
  const a = pointsAt(low),
    b = pointsAt(high);
  for (let i = 0; i < a.length; i++) {
    const next = (i + 1) % a.length;
    face(out, surface, [a[i], b[i], b[next], a[next]], color);
  }
  for (let i = 2; i < a.length; i++) {
    face(out, surface, [b[0], b[i], b[i - 1]], color);
    face(out, surface, [a[0], a[i - 1], a[i]], color);
  }
}
function build(out, detail) {
  const auditorium = [
    [-26, -42],
    [24, -42],
    [30, -19],
    [29, 15],
    [15, 28],
    [-13, 30],
    [-24, 13],
  ];
  prism(out, 'brick', auditorium, 0, 21, tint.brick);
  prism(
    out,
    'roof',
    [
      [-26, -42],
      [24, -42],
      [30, -19],
      [29, 15],
      [15, 28],
      [-13, 30],
      [-24, 13],
    ],
    21,
    21.45,
    tint.roof,
  );
  B(out, 'brick', 2.5, 19.3, -28, 38, 5.69, 24, tint.darkBrick);
  B(out, 'roof', 2.5, 24.99, -28, 38.35, 0.0038, 24.33, tint.roof);
  B(out, 'brick', -2.4, 0, 33, 22, 15.5, 25, tint.brick);
  B(out, 'glazed', -2.4, 0, 45.5, 23.2, 15.4, 0.82, tint.warm);
  B(out, 'glazed', -2.4, 14.8, 45.55, 16.1, 3.62, 1.08, tint.lime);
  B(out, 'stone', -2.4, 18.34, 46, 17.15, 0.54, 1.2, tint.highlights);
  B(out, 'stone', -2.4, 14.58, 45.8, 24, 0.4, 1.2, tint.lime);
  B(out, 'stone', -2.4, 4.97, 46, 23.5, 0.25, 0.94, tint.highlights);
  B(out, 'metal', -2.4, 3.4, 48.38, 22.5, 1.25, 5.75, tint.red);
  B(out, 'stone', -2.4, 3.46, 51.3, 22.46, 0.14, 0.19, tint.gold);
  B(out, 'stone', -2.4, 4.46, 51.3, 22.46, 0.16, 0.18, tint.gold);
  for (const x of [-9.5, -2.4, 4.7]) {
    arch(out, x, 6.32, 46.02, 2.68, 2.37, 0.44, 3.41, detail > 0);
    if (detail) {
      B(out, 'stone', x, 12.39, 46.47, 0.48, 0.76, 0.4, tint.highlights);
      B(out, 'glass', x, 0.16, 46.0, 3.89, 2.78, 0.38, tint.door);
      B(out, 'stone', x, 3.01, 46.27, 4.38, 0.38, 0.5, tint.highlights);
    }
  }
  for (const x of [-13, -6, 1.2, 8.3]) {
    B(out, 'stone', x, 5.15, 46.19, 1.03, 8.65, 0.74, tint.lime);
    if (detail) {
      B(out, 'stone', x, 5.22, 46.42, 1.36, 0.51, 1.0, tint.highlights);
      B(out, 'stone', x, 13.62, 46.42, 1.4, 0.64, 0.98, tint.highlights);
    }
  }
  if (detail) {
    for (const x of [-10, -2.4, 5.2]) {
      B(out, 'stone', x, 15.65, 46.2, 1.2, 1.42, 0.4, tint.lime);
      B(out, 'glazed', x, 15.85, 46.42, 0.82, 0.98, 0.2, tint.warm);
    }
    for (const x of [-24, 26]) {
      for (let i = 0; i < 7; i++) {
        const z = -32 + i * 7.3;
        if (x > 0 && z < -24) continue;
        B(out, 'brick', x, 0, z, 0.95, 19.0, 1.3, tint.darkBrick);
      }
    }
    B(out, 'metal', 8.55, 6.3, 47.9, 0.95, 9.6, 0.81, tint.red);
    beam(out, 'metal', [8.54, 7.3, 46.25], [8.54, 7.3, 48.12], 0.15, 0.16, tint.door);
    beam(out, 'metal', [8.54, 14.6, 46.25], [8.54, 14.6, 48.12], 0.15, 0.16, tint.door);
  }
  if (detail === 2) {
    for (let i = 0; i < 14; i++) {
      const x = -12.3 + i * 1.51;
      B(out, 'stone', x, 14.25, 46.24, 0.34, 0.47, 0.38, tint.highlights);
    }
    for (const x of [-12, -9.82, -6.94, -4.72, -0.12, 2.1, 5.02, 7.1]) {
      B(out, 'metal', x, 0.2, 46.28, 0.09, 2.65, 0.13, tint.door);
    }
    for (let i = 0; i < 25; i++)
      B(out, 'stone', -13 + 0.88 * i, 3.56, 51.41, 0.123, 0.13, 0.064, tint.highlights);
  }
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildMaster = (out) => build(out, 2);
