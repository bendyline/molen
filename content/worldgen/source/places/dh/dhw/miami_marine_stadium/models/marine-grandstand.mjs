/** Eight folded concrete roof shells above an open waterside grandstand. */
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  shell: { graph: 'concrete_plain', slot: 'roof', roughness: 0.86, metallic: 0 },
  structure: { graph: 'concrete_plain', slot: 'wall', roughness: 0.91, metallic: 0 },
  base: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.9, metallic: 0 },
  rail: { graph: 'metal_painted', slot: 'trim', roughness: 0.59, metallic: 0.18 },
};
const light = [0.71, 0.69, 0.638],
  sand = [0.592, 0.572, 0.521],
  dark = [0.453, 0.449, 0.408],
  warm = [0.648, 0.611, 0.522],
  metal = [0.373, 0.401, 0.399];
const length = 99.3648,
  half = length / 2,
  bay = length / 8;
const rear = -19.2,
  front = 19.2,
  roofRear = -15.45,
  roofFront = 17.5,
  hinge = roofFront - 19.812;
const tint = (rgb, m) => rgb.map((ch) => ch * m);
const face = (out, slot, vertices, c) =>
  quad(out, slot, vertices, normalFor(...vertices.slice(0, 3)), c);

function shellPoint(index, u, v, thickness = 0) {
  const x = -half + bay * (index + u);
  const fold = 1 - Math.abs(2 * u - 1);
  const z = roofRear + (roofFront - roofRear) * v;
  const y = 12.65 + 1.52 * v + fold * (-1.72 + 4.88 * v) - 0.72 * v * (1 - v) - thickness;
  return [x, y, z];
}

function roof(out, tier) {
  const zs = tier === 'master' ? 9 : tier === 'district' ? 4 : 2;
  const xs = tier === 'master' ? 6 : tier === 'district' ? 4 : 2;
  for (let bay = 0; bay < 8; bay++) {
    for (let i = 0; i < xs; i++)
      for (let j = 0; j < zs; j++) {
        const u = i / xs,
          U = (i + 1) / xs,
          v = j / zs,
          V = (j + 1) / zs;
        const top = [
          shellPoint(bay, u, V),
          shellPoint(bay, U, V),
          shellPoint(bay, U, v),
          shellPoint(bay, u, v),
        ];
        const bottom = top.map(([x, y, z]) => [x, y - 0.133, z]).reverse();
        face(out, 'shell', top, tint(light, 0.91 + ((bay * 3 + i + j) % 5) * 0.025));
        face(out, 'shell', bottom, tint(warm, 0.87 + ((bay * 3 + i + j) % 5) * 0.025));
      }
    for (const v of [0, 1]) {
      for (const [u, U] of [
        [0, 0.5],
        [0.5, 1],
      ]) {
        const a = shellPoint(bay, u, v),
          b = shellPoint(bay, U, v);
        const c = shellPoint(bay, U, v, 0.133),
          d = shellPoint(bay, u, v, 0.133);
        face(out, 'shell', v === 0 ? [a, b, c, d] : [d, c, b, a], light);
      }
    }
  }
}

function structure(out, tier) {
  for (let i = 0; i < 8; i++) {
    const x = -half + bay * (i + 0.5);
    box(out, 'base', [x - 1.48, 0, -10.8], [x + 1.48, 1.26, -6.9], tint(dark, 1.14));
    beam(
      out,
      'structure',
      [x, 0.71, -8.8],
      [x, 11.54, hinge],
      1.47,
      1.56,
      tint(sand, 0.96 + (i % 3) * 0.04),
    );
    for (const side of [-1, 1]) {
      const x1 = x + side * bay * 0.493;
      beam(
        out,
        'structure',
        [x, 1.28, -8.83],
        [x1, 12.45, roofRear + 0.49],
        1.14,
        1.29,
        tint(sand, 0.96),
      );
    }
    if (tier !== 'skyline')
      beam(out, 'structure', [x, 2.26, front - 8.4], [x, 7.21, -9.8], 1.31, 1.41, tint(dark, 1.1));
    for (const z of [10.35, 16.65]) {
      box(
        out,
        'base',
        [x - 0.67, 0, z - 0.61],
        [x + 0.67, 2.5 - (z - 10.35) * 0.21, z + 0.61],
        tint(dark, 0.97),
      );
    }
  }
  box(out, 'base', [-half, 0, rear], [half, 0.68, 7.9], tint(sand, 0.94));
  box(out, 'base', [-half + 0.25, 0.24, 6.72], [half - 0.25, 1.35, 8.32], tint(dark, 0.93));
  box(out, 'base', [-half + 0.21, 6.92, -14.9], [half - 0.21, 7.46, -10.8], tint(dark, 1.12));
  if (tier === 'skyline') return;
  for (const x of [-half + 4, -18.5, 17.9, half - 3.95]) {
    for (let j = 0; j < 10; j++) {
      const z = -17.9 + j * 0.66,
        y = 0.4 + j * 0.51;
      box(
        out,
        'base',
        [x - 2.55, y - 0.29, z],
        [x + 2.55, y, z + 0.69],
        tint(sand, 0.94 + (j % 4) * 0.04),
      );
    }
  }
}

function stands(out, tier) {
  const rows = tier === 'master' ? 25 : tier === 'district' ? 17 : 6;
  const sections = tier === 'skyline' ? 4 : 8;
  const step = (front - 3.3 - -12.2) / rows;
  for (let j = 0; j < rows; j++) {
    const a = -12.2 + j * step,
      b = a + step;
    const y0 = 7.67 - (6.15 * j) / rows,
      y1 = 7.67 - (6.15 * (j + 1)) / rows;
    for (let i = 0; i < sections; i++) {
      const lane = length / sections;
      const x0 = -half + i * lane + (tier === 'skyline' ? 0.06 : 0.61);
      const x1 = -half + (i + 1) * lane - (tier === 'skyline' ? 0.06 : 0.5);
      const color = tint(j % 3 === 1 ? warm : sand, 0.91 + ((i * 7 + j * 3) % 9) * 0.02);
      face(
        out,
        'base',
        [
          [x0, y0, b],
          [x1, y0, b],
          [x1, y0, a],
          [x0, y0, a],
        ],
        color,
      );
      face(
        out,
        'base',
        [
          [x0, y1, b],
          [x1, y1, b],
          [x1, y0, b],
          [x0, y0, b],
        ],
        tint(color, 0.86),
      );
      if (tier !== 'master' || (2 * i + j) % 5 > 1) continue;
      const width = x1 - x0;
      const seats = 6;
      for (let k = 0; k < seats; k++) {
        const x = x0 + (width * (k + 0.34)) / seats;
        const color = [0.37 + (j % 6) * 0.025, 0.31 + (i % 4) * 0.037, 0.23 + (k % 4) * 0.043];
        box(out, 'rail', [x, y0, b - 0.47], [x + 0.34, y0 + 0.16, b - 0.21], color);
      }
    }
  }
  box(out, 'base', [-half, 1.49, front - 3.35], [half, 1.81, front], warm);
  for (const edge of [-half + 0.13, half - 0.13]) {
    beam(out, 'rail', [edge, 8.75, -12.2], [edge, 2.52, front - 3.3], 0.102, 0.13, metal);
  }
  if (tier === 'skyline') return;
  for (let i = 0; i <= 9; i++) {
    const x = -half + (i * length) / 9;
    box(out, 'rail', [x - 0.035, 1.82, front - 0.15], [x + 0.035, 2.8, front - 0.07], metal);
    if (i === 9) continue;
    box(out, 'rail', [x, 2.74, front - 0.13], [x + length / 9, 2.81, front - 0.08], metal);
  }
}

function marine(out, tier) {
  structure(out, tier);
  stands(out, tier);
  roof(out, tier);
}
export const buildMaster = outward((out) => marine(out, 'master'));
export const buildDistrict = outward((out) => marine(out, 'district'));
export const buildSkyline = outward((out) => marine(out, 'skyline'), { maxTriangles: 1000 });
