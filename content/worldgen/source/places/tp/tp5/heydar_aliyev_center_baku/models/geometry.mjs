import {
  beam,
  beamPath,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.89 },
  shell: { slot: 'roof', graph: 'plaster_lime', roughness: 0.8 },
  frame: { slot: 'trim', graph: 'metal_painted', roughness: 0.76 },
  glass: {
    slot: 'window',
    localRef: 'palette:#687d7e',
    name: 'Glazing beneath the plaza folds',
    roughness: 0.54,
  },
};
const concrete = rgb('babdb0'),
  ivory = rgb('d2d5ca'),
  offwhite = rgb('cdd1c4'),
  shade = rgb('6b8081'),
  seam = rgb('c1c9bc'),
  mullion = rgb('929d96');
const sections = [
  { z: -60, left: -53, right: 57, h: [0.78, 7, 13, 30, 42, 28, 1.2] },
  { z: -44, left: -86, right: 68, h: [0.69, 9, 25, 57, 62, 35, 0.87] },
  { z: -19, left: -95, right: 81, h: [0.62, 11, 30, 62, 70, 42, 0.79] },
  { z: 8, left: -97, right: 78, h: [0.57, 13, 27, 57, 66, 40, 0.79] },
  { z: 33, left: -94, right: 76, h: [0.65, 13, 19, 42, 53, 36, 0.72] },
  { z: 52, left: -83, right: 74, h: [0.69, 11, 13, 24, 45, 33, 0.62] },
  { z: 61, left: -74, right: 67, h: [0.62, 4, 8, 16, 30, 24, 0.65] },
];
function interpolate(seq, x) {
  const i = Math.min(seq.length - 2, Math.floor(x));
  const t = x - i,
    a = seq[Math.max(0, i - 1)],
    b = seq[i],
    c = seq[i + 1],
    d = seq[Math.min(seq.length - 1, i + 2)];
  const q =
    0.5 *
    (2 * b +
      (-a + c) * t +
      (2 * a - 5 * b + 4 * c - d) * t * t +
      (-a + 3 * b - 3 * c + d) * t * t * t);
  return Math.max(Math.min(b, c), Math.min(Math.max(b, c), q));
}
function point(u, v) {
  const index = v * (sections.length - 1);
  const left = interpolate(
      sections.map((s) => s.left),
      index,
    ),
    right = interpolate(
      sections.map((s) => s.right),
      index,
    );
  const x = left + (right - left) * u;
  const y = interpolate(
    sections.map((s) => interpolate(s.h, u * 6)),
    index,
  );
  const z =
    interpolate(
      sections.map((s) => s.z),
      index,
    ) +
    (9 * Math.sin(2 * Math.PI * u) - 7 * Math.sin(Math.PI * u)) * v * v;
  return [x, y, z];
}
function triangle(out, slot, a, b, c, tint) {
  out.addTriangle(
    slot,
    'palette:#ffffff',
    [a, b, c],
    normalFor(a, b, c),
    [
      [0, 0],
      [1, 0],
      [0, 1],
    ],
    tint,
  );
}
function panel(out, slot, pts, tint) {
  quad(out, slot, pts, normalFor(pts[0], pts[1], pts[2]), tint);
}
function shell(out, detail) {
  const side = [12, 18, 30, 42][detail],
    span = [12, 18, 24, 36][detail];
  const grid = Array.from({ length: span + 1 }, (_, i) =>
    Array.from({ length: side + 1 }, (_, j) => point(j / side, i / span)),
  );
  for (let i = 0; i < span; i++) {
    for (let j = 0; j < side; j++) {
      const a = grid[i][j],
        b = grid[i + 1][j],
        c = grid[i + 1][j + 1],
        d = grid[i][j + 1];
      const tint = (i + j) % 7 === 0 ? offwhite : ivory;
      triangle(out, 'shell', a, b, d, tint);
      triangle(out, 'shell', b, c, d, tint);
    }
  }
  const low = ([x, , z]) => [x, 0.49, z];
  for (const near of [false, true]) {
    const boundary = near ? grid.at(-1) : grid[0];
    for (let j = 0; j < side; j++) {
      const a = boundary[j],
        b = boundary[j + 1];
      const points = near ? [low(a), low(b), b, a] : [low(b), low(a), a, b];
      panel(out, 'glass', points, shade);
      if (detail || j % 4 === 0) beam(out, 'frame', low(a), a, 0.16, 0.16, mullion);
    }
    if (detail) beamPath(out, 'frame', boundary, 0.22, 0.23, seam);
  }
  for (const right of [false, true]) {
    const boundary = grid.map((row) => (right ? row.at(-1) : row[0]));
    for (let i = 0; i < span; i++) {
      const a = boundary[i],
        b = boundary[i + 1];
      const points = right ? [low(b), low(a), a, b] : [low(a), low(b), b, a];
      panel(out, 'shell', points, offwhite);
    }
  }
  if (detail > 1)
    for (let j = 3; j < side - 2; j += 3) {
      const path = grid.map((row) => [row[j][0], row[j][1] + 0.047, row[j][2]]);
      beamPath(out, 'frame', path, 0.066, 0.089, seam);
    }
}
function build(out, detail) {
  box(out, 'base', [-98, -0.42, -61], [82, 0.47, 64], concrete);
  shell(out, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
