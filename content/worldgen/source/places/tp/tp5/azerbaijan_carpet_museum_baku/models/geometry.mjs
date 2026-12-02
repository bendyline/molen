import {
  beam,
  beamPath,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.9 },
  shell: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.76 },
  motif: { slot: 'trim', graph: 'metal_painted', roughness: 0.83 },
  glass: {
    slot: 'window',
    localRef: 'palette:#6d8a89',
    name: 'Continuous museum glazing',
    roughness: 0.53,
  },
};
const stone = rgb('aeaca1'),
  cream = rgb('c0ba9f'),
  pale = rgb('c0b99b'),
  gray = rgb('9faaa4'),
  gold = rgb('b59b60'),
  warm = rgb('a88f5b'),
  glaze = rgb('71898a'),
  frame = rgb('82908b');
const section = [
  [0.81, -10.8],
  [4.8, -10.65],
  [9.15, -9.57],
  [12.6, -6.9],
  [15.9, -3.82],
  [17.94, -0.36],
  [18.5, 3.39],
  [17.82, 7.38],
  [15.77, 9.93],
  [12.85, 10.86],
  [10.25, 10.05],
  [8.64, 8.11],
  [8.77, 6.05],
  [10.27, 4.87],
  [11.38, 5.52],
];
function profile(x, i, outset = 0) {
  const [y, z] = section[i];
  const scaledX = x * (0.974 + 0.025 * Math.sin(i * 0.174));
  const radialY = y - 10.6;
  const scale = Math.hypot(radialY, z) || 1;
  return [scaledX, y * 0.971 + (outset * radialY) / scale, z + (outset * z) / scale];
}
function face(out, slot, points, tint) {
  quad(out, slot, points, normalFor(points[0], points[1], points[2]), tint);
}
function glazing(out, detail) {
  box(out, 'base', [-60.625, -0.45, -11.15], [60.625, 0.64, 11.15], stone);
  box(out, 'glass', [-58.12, 0.52, -9.4], [58.12, 9.76, 6.11], glaze);
  for (const side of [-1, 1]) {
    box(out, 'glass', [side * 58.18 - 0.13, 0.7, -7.11], [side * 58.18 + 0.13, 14.05, 5.1], glaze);
    box(out, 'motif', [side * 58.2 - 0.16, 0.65, -1.28], [side * 58.2 + 0.16, 3.85, 2.21], frame);
  }
  if (detail)
    for (let i = 1; i < (detail > 1 ? 28 : 14); i++) {
      const x = -57.9 + (115.8 * i) / (detail > 1 ? 28 : 14);
      beam(out, 'motif', [x, 0.55, 6.15], [x, 9.58, 6.15], 0.17, 0.19, frame);
    }
}
function cover(out, detail) {
  for (let i = 0; i < section.length - 1; i++) {
    face(
      out,
      'shell',
      [profile(-60.25, i + 1), profile(60.25, i + 1), profile(60.25, i), profile(-60.25, i)],
      i % 4 === 0 ? cream : gray,
    );
    face(
      out,
      'shell',
      [
        profile(-59.75, i, -0.25),
        profile(59.75, i, -0.25),
        profile(59.75, i + 1, -0.25),
        profile(-59.75, i + 1, -0.25),
      ],
      pale,
    );
  }
  for (const side of [-1, 1]) {
    for (const x of [side * 60.32, side * 57.42])
      beamPath(
        out,
        'motif',
        section.map((_, i) => profile(x, i, 0.18)),
        0.73,
        0.6,
        gold,
      );
  }
  const stripes = detail > 1 ? 17 : detail ? 12 : 6;
  for (let i = 0; i <= stripes; i++) {
    const x = -54.2 + (108.4 * i) / stripes;
    if (detail > 1 || (detail && i % 2 === 0))
      beamPath(
        out,
        'motif',
        [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((r) => profile(x, r, 0.13)),
        0.19,
        0.15,
        warm,
      );
    if (detail || i % 3 === 0)
      for (const j of detail ? [3, 6, 9] : [9]) {
        const points = [
          profile(x - 2.25, j, 0.17),
          profile(x, j - 1, 0.17),
          profile(x + 2.25, j, 0.17),
          profile(x, j + 1, 0.17),
          profile(x - 2.25, j, 0.17),
        ];
        for (let e = 0; e < 4; e++) beam(out, 'motif', points[e], points[e + 1], 0.23, 0.18, gold);
      }
  }
}
function build(out, detail) {
  glazing(out, detail);
  cover(out, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
