/** Folded metal concert hall, ascending public terraces and diagonal screen. */
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'concrete_plain', roughness: 0.78 },
  metal: { slot: 'trim', graph: 'metal_painted', metallic: 0.38, roughness: 0.48 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.81 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Dark recessed concert-hall glazing',
    roughness: 0.35,
    metallic: 0.31,
  },
};
const stone = rgb('969a97');
const gray = rgb('8a9495');
const grayBlue = rgb('67797d');
const slate = rgb('6e7a7c');
const silver = rgb('c0c7c5');
const pale = rgb('d0d4cf');
const dark = rgb('344954');
const curvedTints = ['acb7b7', 'cbd1ce', '9ba9ac', 'bdc6c6', 'aebdbd'].map(rgb);

function triangle(out, slot, a, b, c, color) {
  out.addTriangle(
    slot,
    'palette:#ffffff',
    [a, b, c],
    normalFor(a, b, c),
    [
      [0, 0],
      [1, 0],
      [1, 1],
    ],
    color,
  );
}
function quad(out, slot, a, b, c, d, color) {
  triangle(out, slot, a, b, c, color);
  triangle(out, slot, a, c, d, color);
}
function lerp(a, b, u) {
  return a.map((v, i) => v + (b[i] - v) * u);
}
function panelBand(out, a, b, c, d, count, index) {
  for (let i = 0; i < count; i++) {
    const p = lerp(a, b, i / count),
      q = lerp(a, b, (i + 1) / count);
    const r = lerp(d, c, (i + 1) / count),
      s = lerp(d, c, i / count);
    triangle(out, 'metal', p, q, r, curvedTints[(i + index) % 5]);
    triangle(out, 'metal', p, r, s, curvedTints[(i * 3 + index + 1) % 5]);
  }
}
function block(out, ring, lower, detail, shade, index) {
  const c = ring.reduce((p, q) => p.map((v, i) => v + q[i] / ring.length), [0, 0, 0]);
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i],
      b = ring[(i + 1) % ring.length];
    const v = [a[0], lower, a[2]],
      w = [b[0], lower, b[2]];
    triangle(out, 'roof', c, b, a, shade);
    panelBand(out, v, w, b, a, detail ? [1, 3, 7, 10][detail] : 1, index + i);
  }
}

function belt(out, line, detail, base, i) {
  for (let j = 0; j < line.length - 1; j++) {
    const [x, y, z, width] = line[j],
      [a, b, c, w] = line[j + 1];
    const inner = [x, y - 0.15, z - width],
      outside = [x, y, z],
      inner2 = [a, b - 0.25, c - w],
      outside2 = [a, b, c];
    quad(out, 'roof', inner, outside, outside2, inner2, i % 2 ? pale : silver);
    panelBand(
      out,
      [x, Math.max(base, y - 8.3), z],
      [a, Math.max(base, b - 8.3), c],
      outside2,
      outside,
      [1, 3, 8, 14][detail],
      i + j,
    );
    if (detail) beam(out, 'metal', [x, y + 0.14, z], [a, b + 0.14, c], 0.34, 0.21, gray);
  }
}

function screen(out, detail) {
  const spine = [
    [-70, 27, -13],
    [-47, 35, -8],
    [-16, 42, -4],
    [17, 48, 1],
    [49, 52, 7],
    [71, 42, 11],
  ];
  for (let i = 0; i < spine.length - 1; i++) {
    const a = spine[i],
      b = spine[i + 1];
    const a0 = [a[0], a[1] - 12.5, a[2]],
      b0 = [b[0], b[1] - 12.5, b[2]];
    const back = (p) => [p[0] + 0.9, p[1] - 0.22, p[2] - 3.14];
    panelBand(out, a0, b0, b, a, [2, 5, 9, 13][detail], i);
    quad(out, 'metal', back(a0), back(a), back(b), back(b0), slate);
    quad(out, 'metal', a, b, back(b), back(a), pale);
    if (detail) beam(out, 'metal', a0, b0, 0.36, 0.4, grayBlue);
    if (detail > 1)
      beam(out, 'metal', [a[0], Math.max(5, a[1] - 22), a[2] - 3.2], back(a0), 0.7, 0.55, grayBlue);
  }
  beam(out, 'metal', [42.1, 16.45, 5.2], [49.5, 40.6, 5.2], 3.45, 2.6, slate);
  beam(out, 'metal', [62.4, 14.2, 7.8], [70.8, 30.8, 9.6], 3.45, 2.6, slate);
  for (const index of [0, spine.length - 1]) {
    const [x, y, z] = spine[index];
    quad(
      out,
      'metal',
      [x, y - 12.5, z],
      [x, y, z],
      [x + 0.9, y - 0.22, z - 3.14],
      [x + 0.9, y - 12.72, z - 3.14],
      gray,
    );
  }
}

function hall(out, detail) {
  block(
    out,
    [
      [-83, 0.55, -20],
      [-53, 0.55, -49],
      [50, 0.55, -49],
      [80, 0.55, -26],
      [78, 0.55, 20],
      [47, 0.55, 51],
      [-55, 0.55, 55],
      [-84, 0.55, 29],
    ],
    -0.42,
    0,
    stone,
    2,
  );
  block(
    out,
    [
      [-77, 6, -16],
      [-49, 14, -46],
      [45, 18, -45],
      [74, 15, -17],
      [73, 11, 22],
      [43, 12, 40],
      [-49, 16, 43],
      [-71, 12, 24],
    ],
    0.18,
    detail,
    gray,
    0,
  );
  block(
    out,
    [
      [-72, 16, -9],
      [-53, 24, -34],
      [28, 34, -41],
      [63, 26, -26],
      [58, 23, 7],
      [26, 32, 28],
      [-43, 21, 31],
      [-67, 19, 20],
    ],
    4.8,
    detail,
    silver,
    1,
  );
  block(
    out,
    [
      [-55, 24, -13],
      [-38, 30, -28],
      [24, 37, -36],
      [51, 32, -16],
      [35, 31, 5],
      [4, 32, 19],
      [-37, 29, 14],
    ],
    12.1,
    detail,
    pale,
    4,
  );
  box(out, 'glass', [-32, 0.32, 40.64], [37, 10.24, 43.64], dark);
  box(out, 'metal', [-31, 9.69, 34], [39, 10.36, 49.3], silver);
  const steps = [6, 12, 18, 23][detail];
  for (let i = 0; i < steps; i++) {
    const u = i / steps;
    const a = 57 - 18 * u,
      b = 57 - (18 * (i + 1)) / steps;
    box(out, 'wall', [-21 + 8 * u, 0.13, b], [22 + 6 * u, 0.2 + 5.15 * u, a], stone);
  }
  if (detail)
    for (let i = 0; i < (detail === 3 ? 16 : 8); i++) {
      const x = -27 + (60 * i) / (detail === 3 ? 15 : 7);
      beam(out, 'metal', [x, 0.38, 43.75], [x, 9.81, 43.75], 0.15, 0.16, gray);
    }
  belt(
    out,
    [
      [-79, 5, 25, 12],
      [-61, 13, 39, 15],
      [-28, 19, 32, 14],
      [9, 24, 25, 17],
      [41, 22, 42, 14],
      [68, 15, 26, 9],
    ],
    detail,
    0.2,
    0,
  );
  belt(
    out,
    [
      [-75, 12, -4, 9],
      [-55, 19, 12, 13],
      [-12, 31, 22, 14],
      [27, 30, 9, 13],
      [65, 22, 16, 11],
    ],
    detail,
    5.5,
    1,
  );
  belt(
    out,
    [
      [-54, 21, -14, 10],
      [-22, 31, -2, 12],
      [16, 36, -6, 15],
      [50, 34, -16, 12],
    ],
    detail,
    13,
    2,
  );
  screen(out, detail);
}

export const buildSkyline = (out) => hall(out, 0);
export const buildDistrict = (out) => hall(out, 1);
export const buildStreet = (out) => hall(out, 2);
export const buildCloseup = (out) => hall(out, 3);
