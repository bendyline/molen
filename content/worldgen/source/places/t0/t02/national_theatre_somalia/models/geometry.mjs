import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  wall: { graph: 'plaster_lime', slot: 'wall', roughness: 0.89, metallic: 0 },
  base: { graph: 'stone_limestone', slot: 'foundation', roughness: 0.93, metallic: 0 },
  canopy: { graph: 'metal_painted', slot: 'roof', roughness: 0.71, metallic: 0.14 },
  trim: { graph: 'concrete_plain', slot: 'trim', roughness: 0.84, metallic: 0 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'blue-grey theatre glazing',
    slot: 'window',
    roughness: 0.27,
    metallic: 0.19,
  },
};
const blush = [0.73, 0.54, 0.46],
  soft = [0.82, 0.69, 0.61],
  ivory = [0.83, 0.8, 0.71],
  sand = [0.6, 0.55, 0.44],
  ochre = [0.69, 0.49, 0.17];
const blue = [0.16, 0.31, 0.4],
  deep = [0.17, 0.25, 0.31],
  cap = [0.36, 0.46, 0.54];
const frontage = (x, depth) => 21.9 + depth * (1 - Math.pow(x / 35, 2));

function panel(out, slot, points, intent, color) {
  const n = normalFor(...points.slice(0, 3));
  const ordered =
    n.reduce((sum, v, i) => sum + v * intent[i], 0) > 0 ? points : points.toReversed();
  quad(out, slot, ordered, normalFor(...ordered.slice(0, 3)), color);
}

function band(out, slot, x0, x1, y0, y1, depth, color, offset = 0) {
  const z0 = frontage(x0, depth) + offset,
    z1 = frontage(x1, depth) + offset;
  panel(
    out,
    slot,
    [
      [x0, y0, z0],
      [x1, y0, z1],
      [x1, y1, z1],
      [x0, y1, z0],
    ],
    [0, 0, 1],
    color,
  );
}

function theatre(out, detail) {
  box(out, 'base', [-36.8, 0, -22.2], [36.8, 0.62, 30.4], sand);
  box(out, 'wall', [-35, 0.61, -19.2], [35, 22.1, 21.9], blush);
  box(out, 'wall', [-25.4, 0.62, -24.7], [25.1, 18.2, -18.6], soft);
  box(out, 'canopy', [-35.4, 22.1, -19.4], [35.4, 22.96, 22.25], ivory);
  box(out, 'trim', [-32.8, 18.5, -24.8], [32.8, 19.15, -22], ivory);
  const segments = detail > 1 ? 48 : detail === 1 ? 24 : 12;
  for (let i = 0; i < segments; i++) {
    const a = -35 + (70 * i) / segments,
      b = -35 + (70 * (i + 1)) / segments;
    const za = frontage(a, 8.5),
      zb = frontage(b, 8.5);
    if (i !== 0 && i !== segments - 1)
      panel(
        out,
        'canopy',
        [
          [a, 22.93, 21.88],
          [b, 22.93, 21.88],
          [b, 22.93, zb],
          [a, 22.93, za],
        ],
        [0, 1, 0],
        ivory,
      );
    const span = i % 6;
    band(out, 'wall', a, b, 9.7, 10.86, 8.46, ivory);
    band(out, 'glass', a, b, 10.86, 19.07, 8.43, span % 3 === 1 ? blue : deep);
    band(out, 'wall', a, b, 19.07, 22.69, 8.5, span % 2 ? soft : blush);
    band(out, 'trim', a, b, 22.69, 22.97, 8.56, ivory);
    if (detail > 0 && i > 0 && i < segments - 1) {
      band(out, 'trim', a - 0.08, a + 0.08, 10.74, 19.12, 8.52, ivory, 0.027);
      if (detail > 1) band(out, 'glass', a + 0.36, b - 0.24, 15.07, 15.21, 8.53, blue, 0.031);
    }
  }
  for (const x of [-29.2, -21.2, -13.2, 13.2, 21.2, 29.2]) {
    const z = frontage(x, 8.4) - 1.43;
    tube(out, 'trim', [x, 0.63, z], [x, 10.58, z], 0.4, ochre, detail ? 8 : 4);
  }
  box(out, 'glass', [-17.4, 1.3, 21.94], [17.4, 8.7, 22.52], deep);
  box(out, 'trim', [-19.85, 6.8, 22.63], [19.85, 7.12, 31.88], ivory);
  box(out, 'canopy', [-20.2, 7.1, 22.01], [20.2, 7.8, 32.24], blue);
  box(out, 'trim', [-19.82, 7.8, 22.17], [19.82, 8.05, 32.35], ivory);
  for (const x of [-16.1, 16.1])
    box(out, 'trim', [x - 0.31, 0.62, 30.37], [x + 0.31, 7.22, 31.06], ivory);
  for (let k = 0; k < 4; k++)
    box(
      out,
      'base',
      [-20 + k * 0.44, 0, 27.8],
      [20 - k * 0.44, 0.16 + k * 0.15, 35.45 - k * 0.91],
      sand,
    );
  if (detail > 1)
    for (const x of [-15, -10, -5, 0, 5, 10, 15])
      box(out, 'trim', [x - 0.07, 1.32, 22.54], [x + 0.07, 6.79, 22.63], cap);
}

export const buildSkyline = (out) => theatre(out, 0);
export const buildDistrict = (out) => theatre(out, 1);
export const buildMaster = (out) => theatre(out, 2);
