/** Grimshaw's new Pulkovo terminal, with folded golden soffits and prismatic skylights. */
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  beam,
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'concrete_plain', roughness: 0.83 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.72 },
  gold: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.64, metallic: 0.22 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.69 },
  glass: {
    slot: 'window',
    localRef: 'palette:#6c8a95',
    name: 'Landside curtain wall and rooflights',
    roughness: 0.42,
  },
};
const bronze = ['b0996a', 'aa8d60', 'bdab7e', 'a78b64', 'bd9f71'].map(rgb);
const white = rgb('bfc8c8'),
  pale = rgb('d2d4ce'),
  roof = rgb('a7aeb0');
const blue = rgb('6f8690'),
  dark = rgb('566f78'),
  slate = rgb('68818a'),
  wall = rgb('a0aaa8');
function triangle(out, slot, p, c) {
  out.addTriangle(
    slot,
    'palette:#ffffff',
    p,
    normalFor(...p),
    [
      [0, 0],
      [0, 1],
      [1, 0],
    ],
    c,
  );
}
function face(out, slot, p, c) {
  quad(out, slot, p, normalFor(...p), c);
}
function rectangle(x, y, z, sx, sz) {
  return [
    [x - sx, y, z - sz],
    [x - sx, y, z + sz],
    [x + sx, y, z + sz],
    [x + sx, y, z - sz],
  ];
}
function prisms(out, detail) {
  const rows = [-44, 0, 44];
  for (let bay = 0; bay < 12; bay++) {
    const x = -99 + 18 * bay;
    for (const z of rows) {
      const h = z === 0 ? 24.5 : 24.15;
      const ends = [
        [x - 6.86, 20.27, z - 12.67],
        [x + 6.86, 20.27, z - 12.67],
        [x + 6.86, 20.27, z + 12.67],
        [x - 6.86, 20.27, z + 12.67],
      ];
      const peakL = [x - 0.33, h, z - 8.98],
        peakR = [x + 0.34, h, z + 8.98];
      face(out, 'glass', [ends[3], peakR, peakL, ends[0]], bay % 3 ? blue : slate);
      face(out, 'glass', [ends[1], peakL, peakR, ends[2]], bay % 2 ? slate : blue);
      triangle(out, 'roof', [ends[0], peakL, ends[1]], white);
      triangle(out, 'roof', [ends[2], peakR, ends[3]], roof);
      if (detail > 1) {
        beam(out, 'trim', peakL, peakR, 0.12, 0.11, pale);
        const y = 20.79 + (h - 20.27) * 0.4;
        const a = [x - 4.17, y, z - 10.1],
          b = [x - 4.01, y, z + 10.1];
        const c = [x + 4.23, y, z - 10.1],
          d = [x + 4.01, y, z + 10.1];
        beam(out, 'trim', a, b, 0.06, 0.065, pale);
        beam(out, 'trim', c, d, 0.06, 0.065, pale);
      }
    }
  }
}
function foldedEdge(out, detail) {
  const n = detail ? 12 : 8;
  for (const sign of [-1, 1]) {
    for (let i = 0; i < n; i++) {
      const x = -134.8 + (269.6 * i) / n;
      const w = 269.6 / n;
      const a = [x, 18.46, sign * 81.0],
        b = [x + w, 18.46, sign * 81.0];
      const c = [x + w, 17.2, sign * 57.7],
        d = [x, 17.2, sign * 57.7];
      const middle = [x + w * 0.5, 13.27, sign * 62.15];
      const row = [a, b, c, d];
      for (let t = 0; t < 4; t++) {
        const points = [row[t], row[(t + 1) % 4], middle];
        triangle(out, 'gold', sign === 1 ? [...points].reverse() : points, bronze[(i + t) % 5]);
      }
      const edge = [a, [x + w * 0.5, 16.7, sign * 81.18], b];
      triangle(out, 'gold', edge, bronze[i % 5]);
      triangle(out, 'gold', [...edge].reverse(), bronze[i % 5]);
      if (detail) {
        const fx = x + w / 2;
        loft(
          out,
          'wall',
          [
            rectangle(fx, -0.32, sign * 62.2, 0.68, 0.67),
            rectangle(fx, 7.34, sign * 62.2, 0.57, 0.55),
            rectangle(fx, 13.77, sign * 62.2, 0.84, 0.81),
          ],
          white,
        );
        if (detail > 1) {
          beam(
            out,
            'gold',
            [fx, 12.28, sign * 62.22],
            [x + w * 0.78, 16.29, sign * 73.1],
            0.25,
            0.23,
            bronze[i % 5],
          );
          beam(
            out,
            'gold',
            [fx, 12.3, sign * 62.22],
            [x + w * 0.19, 16.6, sign * 71.2],
            0.23,
            0.22,
            bronze[(i + 1) % 5],
          );
        }
      }
    }
  }
}
function terminal(out, detail) {
  box(out, 'wall', [-128, -0.35, -74.49], [128, 0.34, 76.64], wall);
  box(out, 'glass', [-127.2, 0.3, -58.6], [127.2, 18.06, 58.6], dark);
  box(out, 'roof', [-135, 18.34, -81], [135, 20.38, 81], roof);
  box(out, 'gold', [-135, 17.94, -80.98], [135, 18.42, 80.98], bronze[2]);
  box(out, 'gold', [-135.12, 18.19, -81.13], [135.12, 20.18, 81.13], bronze[1]);
  for (const x of [-111.5, 111.5])
    box(out, 'wall', [x - 11.5, 0.28, -56.9], [x + 11.5, 17.8, 57.99], wall);
  if (detail) {
    for (const sign of [-1, 1]) {
      const z = sign * 58.61;
      const strips = [0, 20, 39, 67][detail];
      for (let i = 0; i < strips; i++) {
        const x = -124.9 + (249.8 * i) / strips;
        const width = 249.8 / strips;
        box(
          out,
          'glass',
          [x + 0.07, 2.62, z - 0.06],
          [x + width - 0.07, 16.53, z + 0.06],
          i % 6 === 0 ? dark : i % 5 === 0 ? slate : blue,
        );
        box(out, 'trim', [x - 0.052, 0.57, z - 0.08], [x + 0.052, 16.82, z + 0.1], white);
        if (i % 5 === 2)
          box(out, 'glass', [x + 0.09, 0.5, z - 0.15], [x + width - 0.09, 3.87, z + 0.15], slate);
      }
      for (const y of [4.59, 8.58, 12.6, 16.66])
        box(out, 'trim', [-125.2, y, z - 0.09], [125.2, y + 0.095, z + 0.09], white);
      const end = sign * 127.21;
      const n = [0, 9, 15, 24][detail];
      for (let i = 0; i < n; i++) {
        const newZ = -57.95 + (115.9 * i) / n;
        box(
          out,
          'trim',
          [end - 0.065, 0.52, newZ - 0.049],
          [end + 0.065, 16.85, newZ + 0.05],
          white,
        );
      }
    }
  }
  foldedEdge(out, detail);
  prisms(out, detail);
}
export const buildSkyline = layered(outward((out) => terminal(out, 0), { maxTriangles: 1000 }));
export const buildDistrict = layered(outward((out) => terminal(out, 1), { maxTriangles: 4000 }));
export const buildStreet = layered(outward((out) => terminal(out, 2), { maxTriangles: 16000 }));
export const buildCloseup = layered(outward((out) => terminal(out, 3), { maxTriangles: 64000 }));
