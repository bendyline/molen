/** Concrete campus gateway with brick infill, open centre and planted teaching terraces. */
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.88 },
  brick: { slot: 'wall', graph: 'brick_flemish', roughness: 0.89 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.86 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.58, metallic: 0.21 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Blue-gray shaded university glazing',
    roughness: 0.35,
    metallic: 0.21,
  },
  plant: {
    slot: 'trim',
    localRef: 'palette:#82985e',
    name: 'Terrace and courtyard planting',
    roughness: 0.96,
  },
};
const concrete = rgb('c8c3b1'),
  mid = rgb('ada995'),
  trim = rgb('a5afaa'),
  brick = rgb('ae795c');
const gray = rgb('a5a192'),
  dark = rgb('4e6363'),
  blue = rgb('6d8b8b'),
  roof = rgb('afae9f');
const track = rgb('987c66'),
  green = rgb('768b68'),
  leaf = ['697c50', '788951', '82935c', '6c8a61'].map(rgb);
function tri(out, slot, a, b, c, tint) {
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
    tint,
  );
}
function quad(out, slot, a, b, c, d, tint) {
  tri(out, slot, a, b, c, tint);
  tri(out, slot, a, c, d, tint);
}
function terrace(out, x0, x1, y, z0, z1, detail) {
  box(out, 'concrete', [x0, y - 0.46, z0], [x1, y + 0.03, z1], concrete);
  box(out, 'plant', [x0 + 0.62, y + 0.03, z1 - 1.45], [x1 - 0.65, y + 0.14, z1 - 0.27], green);
  if (detail) {
    for (let i = 0; i < (detail === 3 ? 5 : 3); i++) {
      const count = detail === 3 ? 5 : 3;
      const x = x0 + 1.2 + ((x1 - x0 - 2.4) * i) / (count - 1);
      box(
        out,
        'plant',
        [x - 0.43, y + 0.13, z1 - 1.32],
        [x + 0.45, y + 0.86, z1 - 0.58],
        leaf[i % 4],
      );
    }
    beam(out, 'trim', [x0, y + 1.02, z1 - 0.16], [x1, y + 1.03, z1 - 0.16], 0.11, 0.12, trim);
  }
}
function frame(out, detail) {
  box(out, 'concrete', [-48.4, -0.4, -18.3], [48.4, 0.35, 19.4], mid);
  const floors = [0.4, 5.5, 10.55, 15.65, 20.75, 25.6];
  const supports = [-47.75, -38.1, -28, -18, -8, 8, 18, 28, 38.1, 47.75];
  for (let i = 0; i < supports.length; i++) {
    const x = supports[i],
      h = i === 4 || i === 5 ? 25.6 : 27.96;
    for (const z of [-17.5, 17.52]) {
      const start = z > 0 && (i === 4 || i === 5) ? 5.48 : 0.34;
      box(out, 'concrete', [x - 0.54, start, z - 0.51], [x + 0.54, h, z + 0.51], concrete);
    }
  }
  for (let f = 1; f < floors.length; f++) {
    const y = floors[f];
    const opening = f === 1 ? 6.8 : f === 2 ? 10.5 : f === 3 ? 13 : 15.4;
    box(out, 'concrete', [-48.45, y - 0.56, -18.1], [-opening, y, 18.1], concrete);
    box(out, 'concrete', [opening, y - 0.56, -18.1], [48.42, y, 18.1], concrete);
    box(
      out,
      'concrete',
      [-opening - 0.05, y - 0.53, -18.08],
      [opening + 0.05, y, -13.34],
      concrete,
    );
    if (f <= 3)
      box(
        out,
        'concrete',
        [-opening - 0.05, y - 0.49, 12.75],
        [opening + 0.05, y, 17.98],
        concrete,
      );
    if (detail) {
      box(out, 'trim', [-opening, y + 0.27, -13.34], [opening, y + 0.68, -13.16], trim);
      if (f < 4) box(out, 'trim', [-opening, y + 0.29, 12.77], [opening, y + 0.69, 12.92], trim);
    }
    for (const sign of [-1, 1]) {
      const solidZ = sign > 0 ? 10.7 : 13.06;
      for (let bay = 0; bay < 4; bay++) {
        const xa = sign * (19.2 + 7.12 * bay),
          xb = sign * (24.8 + 7.12 * bay);
        const rim = floors[f - 1] + 0.57;
        const open = (bay + f + (sign > 0 ? 1 : 2)) % 3 === 0;
        const lo = Math.min(xa, xb),
          hi = Math.max(xa, xb);
        if (!detail) {
          const material = open ? 'glass' : 'brick';
          const tint = open ? blue : brick;
          quad(
            out,
            material,
            [lo, rim, solidZ],
            [hi, rim, solidZ],
            [hi, y - 0.58, solidZ],
            [lo, y - 0.58, solidZ],
            tint,
          );
          quad(
            out,
            material,
            [hi, rim, -solidZ],
            [lo, rim, -solidZ],
            [lo, y - 0.58, -solidZ],
            [hi, y - 0.58, -solidZ],
            tint,
          );
          continue;
        }
        if (!open) box(out, 'brick', [lo, rim, -solidZ], [hi, y - 0.58, solidZ], brick);
        box(
          out,
          'glass',
          [lo + 0.26, rim + 0.35, solidZ - 0.05],
          [hi - 0.21, y - 0.62, solidZ + 0.17],
          open ? blue : dark,
        );
        if (detail >= 2)
          beam(
            out,
            'trim',
            [(lo + hi) / 2, rim + 0.31, solidZ + 0.18],
            [(lo + hi) / 2, y - 0.61, solidZ + 0.18],
            0.12,
            0.14,
            trim,
          );
      }
    }
  }
  for (let f = 1; f <= 4; f++) {
    const y = floors[f],
      x = 8.1 + 2.56 * f;
    terrace(out, -x - 9.8, -x, y, -11.5 + f * 2.62, 5.97 + f * 1.6, detail);
    terrace(out, x, x + 9.8, y, -11.5 + f * 2.62, 5.97 + f * 1.6, detail);
  }
  for (const x of [-46.8, 46.8])
    box(out, 'concrete', [x - 0.5, 27.47, -18], [x + 0.5, 28, 18], concrete);
}
function roofSports(out, detail) {
  const n = [8, 14, 22, 28][detail];
  box(out, 'roof', [-47.8, 25.61, -17.92], [-16.2, 25.75, 17.91], roof);
  box(out, 'roof', [16.2, 25.61, -17.92], [47.8, 25.75, 17.91], roof);
  box(out, 'roof', [-16.22, 25.61, -17.91], [16.24, 25.74, -13.06], roof);
  box(out, 'roof', [17.86, 25.76, -10.82], [41.97, 25.82, 11.83], green);
  box(out, 'roof', [-16.24, 25.6, 12.01], [16.24, 25.74, 17.92], roof);
  for (const side of [-1, 1]) {
    const z = side * 13.45;
    quad(
      out,
      'roof',
      [-32.72, 25.85, z - 0.81],
      [-32.72, 25.85, z + 0.81],
      [32.72, 25.85, z + 0.81],
      [32.72, 25.85, z - 0.81],
      track,
    );
    const xc = side * 32.72;
    const point = (angle, radius) => [
      xc + side * radius * Math.cos(angle),
      25.85,
      radius * Math.sin(angle),
    ];
    for (let i = 0; i < n; i++) {
      const a = Math.PI * (i / n - 0.5);
      const b = Math.PI * ((i + 1) / n - 0.5);
      const q = [point(a, 14.26), point(a, 12.64), point(b, 12.64), point(b, 14.26)];
      if (side > 0) quad(out, 'roof', ...q, track);
      else quad(out, 'roof', ...q.reverse(), track);
    }
    if (detail)
      beam(out, 'trim', [-46, 26.61, side * 15.26], [46, 26.61, side * 15.26], 0.12, 0.11, trim);
  }
  if (detail)
    for (const z of [-7.4, 0, 7.4])
      beam(out, 'trim', [19.2, 25.88, z], [40.3, 25.88, z], 0.08, 0.05, concrete);
}
function courts(out, detail) {
  box(out, 'plant', [-7.14, 0.36, -12.6], [6.8, 0.48, 4.05], green);
  if (detail)
    for (let i = 0; i < detail * 3; i++) {
      const x = -5.5 + 4.85 * (i % 3),
        z = -11.1 + 3.4 * Math.floor(i / 3),
        h = 1.5 + 0.83 * (i % 4);
      beam(out, 'trim', [x, 0.44, z], [x, h, z], 0.19, 0.19, gray);
      box(out, 'plant', [x - 0.7, h - 0.2, z - 0.65], [x + 0.7, h + 0.75, z + 0.67], leaf[i % 4]);
    }
  const n = [3, 6, 10, 14][detail];
  for (let i = 0; i < n; i++) {
    const z = -1.89 + (13.92 * i) / n;
    box(
      out,
      'concrete',
      [-6.05, 0.35, z - 0.7],
      [6.12, 0.42 + 2.8 * (1 - i / n), z + 13.92 / n - 0.67],
      mid,
    );
  }
}
function centre(out, detail) {
  frame(out, detail);
  roofSports(out, detail);
  courts(out, detail);
}
export const buildSkyline = (out) => centre(out, 0);
export const buildDistrict = (out) => centre(out, 1);
export const buildStreet = (out) => centre(out, 2);
export const buildCloseup = (out) => centre(out, 3);
