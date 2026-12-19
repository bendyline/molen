/** Interconnected research cells with faceted roof ridges and open shaded courts. */
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'concrete_plain', roughness: 0.86 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.79 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.48, metallic: 0.27 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Recessed shaded research glazing',
    roughness: 0.42,
    metallic: 0.24,
  },
  plant: {
    slot: 'trim',
    localRef: 'palette:#859267',
    name: 'Simplified courtyard vegetation',
    roughness: 0.89,
  },
};
const white = ['e2dfd2', 'd8d7ca', 'd4d3c5', 'e6e2d7', 'd8d9ce', 'dcd9cb'].map(rgb);
const sand = rgb('c1b39b'),
  pale = rgb('dfdac9'),
  gray = rgb('a7aca0'),
  dark = rgb('486268'),
  blue = rgb('6d878a'),
  green = rgb('879368');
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
function mix(a, b, t) {
  return a.map((v, i) => v + (b[i] - v) * t);
}

const cells = [
  [-1, -2, 17, 3],
  [0, -2, 18, 0],
  [1, -2, 16, 1],
  [-2, -1, 19, 0],
  [-1, -1, 19, 1],
  [0, -1, 21, 2],
  [1, -1, 17, 3],
  [2, -1, 16, 0],
  [-3, 0, 13, 1],
  [-2, 0, 17, 1],
  [-1, 0, 19, 3],
  [1, 0, 20, 1],
  [2, 0, 18, 2],
  [3, 0, 14, 0],
  [-3, 1, 12, 0],
  [-2, 1, 18, 3],
  [1, 1, 18, 0],
  [2, 1, 14, 1],
  [-3, 2, 10, 2],
  [-2, 2, 12, 0],
  [1, 2, 13, 1],
];
const unit = 27;
function center([q, r]) {
  return [Math.sqrt(3) * unit * (q + r / 2), 1.5 * unit * r];
}
function ringPoint(x, z, r, h, j) {
  const a = Math.PI / 6 + (j * Math.PI) / 3;
  return [x + r * Math.cos(a), h, z + r * Math.sin(a)];
}
function prism(out, cell, index, detail) {
  const [x, z] = center(cell),
    [q, r, h, kind] = cell;
  const connect = unit - 0.15;
  const low = Array.from({ length: 6 }, (_, i) => ringPoint(x, z, connect - 2, 0.3, i));
  const high = Array.from({ length: 6 }, (_, i) =>
    ringPoint(x, z, connect, h + ((i + q + 12) % 3) * 1.4 - 0.8, i),
  );
  for (let j = 0; j < 6; j++) {
    const k = (j + 1) % 6,
      a = low[j],
      b = low[k],
      c = high[k],
      d = high[j];
    const local = (s, t) => mix(mix(a, b, s), mix(d, c, s), t);
    quad(out, 'wall', a, d, c, b, white[(j + index) % 6]);
    const adjacent = (j + kind) % 3 === 0;
    if (detail && (adjacent || detail >= 2)) {
      const no = normalFor(a, d, c);
      const shift = (p) => p.map((v, l) => v + no[l] * 0.17);
      const n = [0, 2, 4, 5][detail];
      for (let h = 0; h < n; h++) {
        if ((h + j + index) % 5 === 4) continue;
        const s = 0.11 + (0.78 * h) / n,
          t = 0.11 + (0.78 * (h + 0.86)) / n;
        quad(
          out,
          'glass',
          shift(local(s, 0.16)),
          shift(local(s, 0.61)),
          shift(local(t, 0.61)),
          shift(local(t, 0.16)),
          h % 2 ? blue : dark,
        );
      }
    }
  }
  const point = [x + (kind - 1.5) * 3.08, Math.min(26, h + 5), z + (kind % 2 === 0 ? 4.7 : -7.3)];
  if (kind === 0 || kind === 2) {
    for (let j = 0; j < 6; j++)
      tri(out, 'roof', point, high[(j + 1) % 6], high[j], white[(j + index + 1) % 6]);
  } else {
    const neck = Array.from({ length: 6 }, (_, i) =>
      ringPoint(
        x + 2.7,
        z - 1.1,
        kind === 1 ? 9.6 : 12.1,
        h + 0.52 + 2.68 * Math.sin(((i + index) * Math.PI) / 3),
        i,
      ),
    );
    for (let j = 0; j < 6; j++) {
      const k = (j + 1) % 6;
      quad(out, 'roof', high[j], neck[j], neck[k], high[k], white[(j + index + 3) % 6]);
      const e = [neck[j][0], 0.57, neck[j][2]],
        f = [neck[k][0], 0.57, neck[k][2]];
      quad(out, 'wall', e, f, neck[k], neck[j], white[(j + index) % 6]);
      if (detail) {
        const no = normalFor(e, f, neck[k]);
        const nudge = (p) => p.map((v, i) => v + no[i] * 0.15);
        quad(
          out,
          'glass',
          nudge(mix(e, neck[j], 0.12)),
          nudge(mix(f, neck[k], 0.12)),
          nudge(mix(f, neck[k], 0.44)),
          nudge(mix(e, neck[j], 0.44)),
          dark,
        );
      }
    }
    if (detail) box(out, 'plant', [x - 2.6, 0.53, z - 4.42], [x + 6.2, 0.74, z + 2.8], green);
  }
  if (detail >= 2 && index % 3 !== 2) {
    const lowX = x - 6.7,
      highX = x + 6.7,
      lowZ = z - 10.9;
    box(out, 'glass', [lowX, h + 0.3, lowZ], [highX, h + 3.5, lowZ + 2.25], dark);
    const b = [lowX - 0.48, h + 3.55, lowZ - 0.45],
      c = [highX + 0.48, h + 3.55, lowZ - 0.45],
      d = [highX + 1.5, h + 4.95, lowZ + 3],
      e = [lowX - 1.5, h + 4.95, lowZ + 3];
    quad(out, 'roof', b, e, d, c, white[4]);
  }
}
function court(out, detail) {
  box(out, 'wall', [-44.2, -0.38, -51.8], [40.8, 0.31, 77.1], sand);
  box(out, 'wall', [-137.5, -0.24, -72.7], [154, 0.21, -69.9], sand);
  for (let i = 0; i < (detail >= 2 ? 7 : 4); i++) {
    const z = -20.24 + i * (detail >= 2 ? 12.8 : 24.15),
      x = (i % 2 === 0 ? -1 : 1) * 12.4;
    const a = [x - 12, 9.38, z + 1.8],
      b = [x + 2.82, 10.36, z - 10.4],
      c = [x + 14.85, 9.11, z - 2.64],
      d = [x + 3.45, 9.4, z + 9.83];
    quad(out, 'roof', a, d, c, b, white[i % 6]);
    quad(
      out,
      'roof',
      [a[0], a[1] - 0.28, a[2]],
      [b[0], b[1] - 0.28, b[2]],
      [c[0], c[1] - 0.28, c[2]],
      [d[0], d[1] - 0.28, d[2]],
      pale,
    );
    const root = [x + 2.32, 0.35, z + 1.7],
      joint = [x + 2.6, 6.18, z + 0.37];
    beam(out, 'metal', root, joint, 0.46, 0.43, gray);
    beam(out, 'metal', joint, mix(a, b, 0.61), 0.23, 0.27, gray);
    beam(out, 'metal', joint, mix(c, d, 0.45), 0.23, 0.27, gray);
    if (detail) box(out, 'plant', [x - 3.72, 0.32, z - 2.6], [x - 1.1, 0.53, z + 5.45], green);
  }
}
function campus(out, detail) {
  for (let i = 0; i < cells.length; i++) prism(out, cells[i], i, detail);
  court(out, detail);
}
export const buildSkyline = outward((out) => campus(out, 0), { maxTriangles: 1000 });
export const buildDistrict = outward((out) => campus(out, 1));
export const buildStreet = outward((out) => campus(out, 2));
export const buildCloseup = outward((out) => campus(out, 3));
