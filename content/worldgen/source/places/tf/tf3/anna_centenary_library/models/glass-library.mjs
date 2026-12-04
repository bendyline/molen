import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  B,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';

export const surfaces = {
  frame: { slot: 'wall', graph: 'concrete_plain', roughness: 0.91, metallic: 0 },
  core: { slot: 'wall', graph: 'concrete_panel', roughness: 0.96, metallic: 0 },
  foundation: { slot: 'foundation', graph: 'stone_granite', roughness: 0.94, metallic: 0 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.86, metallic: 0.12 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.69, metallic: 0.2 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.29, metallic: 0.1 },
};
const color = {
  white: rgb('cfd1c8'),
  structure: rgb('c1c2b7'),
  core: rgb('b1b5af'),
  roof: rgb('9ea49f'),
  glass: rgb('6891a5'),
  deep: rgb('385866'),
  brighter: rgb('7ba0ad'),
  trim: rgb('828b87'),
  step: rgb('9e9c93'),
};
function face(out, surface, points, tint) {
  out.addQuad(
    surface,
    'palette:#ffffff',
    points,
    normalFor(...points),
    points.map(([x, y, z]) => [x + z, y]),
    tint,
  );
}
function glazing(out, detail) {
  const x0 = -33.4,
    x1 = 27.9,
    y0 = 4.0,
    y1 = 34.8,
    z = 20.0;
  if (!detail) {
    B(out, 'glass', (x0 + x1) / 2, y0, z - 0.15, x1 - x0, y1 - y0, 0.56, color.glass);
    return;
  }
  const bays = detail === 2 ? 20 : 10;
  const wide = (x1 - x0) / bays;
  for (let i = 0; i < bays; i++) {
    const a = x0 + i * wide,
      b = a + wide - 0.12;
    for (let level = 0; level < 8; level++) {
      const y = y0 + level * 3.81;
      const tint = level === 0 ? color.deep : (i + level) % 5 === 0 ? color.brighter : color.glass;
      face(
        out,
        'glass',
        [
          [a, y, z],
          [b, y, z],
          [b, y + 3.69, z],
          [a, y + 3.69, z],
        ],
        tint,
      );
    }
    beam(out, 'trim', [a, y0, z + 0.02], [a, y1, z + 0.02], 0.1, 0.12, color.trim);
  }
  for (let level = 0; level <= 8; level++) {
    const yy = y0 + level * 3.81;
    B(out, 'trim', (x0 + x1) / 2, yy, z + 0.07, x1 - x0 + 0.2, 0.13, 0.12, color.trim);
  }
}
function build(out, detail) {
  B(out, 'foundation', 0, 0, 1, 89, 0.76, 49, color.step);
  B(out, 'core', -0.4, 0.74, -7.8, 75.4, 35.28, 45.9, color.core);
  B(out, 'core', 33.58, 0.8, -6.2, 15.4, 39.5, 38.05, color.structure);
  B(out, 'core', -35.5, 0.73, 0.8, 9.2, 35.65, 42.6, color.white);
  B(out, 'glass', -2.0, 0.8, 15.2, 67.2, 34.0, 9.5, color.deep);
  glazing(out, detail);
  B(out, 'glass', -42.2, 4, -3.5, 1.6, 29.5, 30.5, color.glass);
  B(out, 'roof', -4.6, 35.0, 10.1, 77, 1.12, 21.9, color.roof);
  B(out, 'frame', -5.2, 33.86, 20.45, 67.4, 1.0, 0.55, color.white);
  B(out, 'roof', 31.08, 40.3, -7, 19.2, 0.62, 39.2, color.roof);
  B(out, 'frame', -14.6, 8.3, 28.1, 37.7, 1.1, 20.8, color.white);
  B(out, 'foundation', -14.6, 0, 26.1, 33.9, 0.62, 17.1, color.step);
  for (const x of [-30.1, -19.8, -9.5, 0.8]) {
    beam(out, 'frame', [x, 0.6, 36.6], [x + 0.55, 8.35, 34.75], 0.86, 0.91, color.structure);
  }
  for (let i = 0; i < (detail ? 6 : 3); i++) {
    const total = detail ? 6 : 3;
    B(
      out,
      'foundation',
      -14.6,
      0,
      37.9 - i * (2.8 / total),
      26.1,
      (0.63 * (i + 1)) / total,
      0.49 + 2.8 / total,
      color.step,
    );
  }
  if (detail) {
    for (let level = 0; level < 7; level++) {
      const y = 4.2 + level * 4.15;
      B(out, 'trim', -41.4, y, -3.6, 0.37, 0.18, 31.3, color.trim);
      B(out, 'glass', 7.3, y, -30.76, 39.8, 2.38, 0.25, color.deep);
    }
    if (detail === 2) {
      for (let level = 0; level < 7; level++) {
        const y = 4.2 + level * 4.15;
        for (let x = -12; x < 28; x += 4.65)
          B(out, 'trim', x, y, -30.94, 0.16, 2.4, 0.13, color.trim);
      }
    }
  }
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildMaster = (out) => build(out, 2);
