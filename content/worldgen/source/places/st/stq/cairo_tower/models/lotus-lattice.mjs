/** Concrete shaft, lozenge lattice and flared lotus observation deck. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  shaft: { graph: 'concrete_plain', slot: 'wall', metallic: 0, roughness: 0.89 },
  lattice: { graph: 'concrete_plain', slot: 'trim', metallic: 0, roughness: 0.77 },
  plinth: { graph: 'concrete_plain', slot: 'foundation', metallic: 0, roughness: 0.86 },
  cap: { graph: 'metal_painted', slot: 'roof', metallic: 0.23, roughness: 0.55 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'observation window bands',
    slot: 'window',
    metallic: 0.14,
    roughness: 0.25,
  },
};
const tau = 2 * Math.PI;
const warm = [0.72, 0.64, 0.52];
const shadow = [0.34, 0.3, 0.25];
const base = [0.51, 0.48, 0.42];
const shaft = [0.54, 0.46, 0.37];
const window = [0.12, 0.16, 0.16];
const metal = [0.62, 0.57, 0.52];
const outer = [
  [1.8, 8.8],
  [8, 8.3],
  [45, 7.3],
  [100, 6.6],
  [134, 6.7],
  [143, 7.5],
  [153, 9.8],
  [160, 10.4],
];
const vary = (color, factor) => color.map((v) => v * factor);
function radius(y) {
  for (let i = 1; i < outer.length; i++) {
    const [y0, r0] = outer[i - 1],
      [y1, r1] = outer[i];
    if (y <= y1) return r0 + (r1 - r0) * Math.max(0, (y - y0) / (y1 - y0));
  }
  return outer.at(-1)[1];
}
function point(a, y, r) {
  return [r * Math.sin(a), y, r * Math.cos(a)];
}
function plate(out, surface, points, color) {
  quad(out, surface, points, normalFor(...points.slice(0, 3)), color);
}
function ring(out, surface, y0, r0, y1, r1, sides, color) {
  for (let i = 0; i < sides; i++) {
    const a = (i * tau) / sides,
      b = ((i + 1) * tau) / sides;
    plate(
      out,
      surface,
      [point(a, y0, r0), point(b, y0, r0), point(b, y1, r1), point(a, y1, r1)],
      vary(color, 0.96 + 0.018 * (i % 5)),
    );
  }
}
function deck(out, surface, y, r, sides, color) {
  for (let i = 0; i < sides; i++) {
    const a = (i * tau) / sides,
      b = ((i + 1) * tau) / sides;
    const points = [[0, y, 0], point(a, y, r), point(b, y, r)];
    out.addTriangle(
      surface,
      'palette:#ffffff',
      points,
      [0, 1, 0],
      [
        [0, 0],
        [1, 0],
        [1, 1],
      ],
      color,
    );
  }
}
function tower(out, sides, cells, rows) {
  // Keep the base inside the mapped tower polygon and clear of adjoining buildings.
  // The lowest ring reaches the retained grade on the west side of the tower.
  ring(out, 'plinth', -3.5, 10.8, 0.5, 10.8, sides, base);
  ring(out, 'plinth', 0.5, 10.8, 0.5, 10.1, sides, base);
  ring(out, 'plinth', 0.5, 10.1, 1.18, 9.85, sides, base);
  ring(out, 'plinth', 1.18, 9.85, 1.18, 9.4, sides, base);
  ring(out, 'plinth', 1.18, 9.4, 1.8, 9.2, sides, base);
  deck(out, 'plinth', 1.8, 9.2, sides, base);
  for (let i = 0; i + 1 < outer.length; i++) {
    const [y0, r0] = outer[i],
      [y1, r1] = outer[i + 1];
    const crownInset = y0 >= 143 ? 1.13 : 0.5;
    ring(
      out,
      y0 >= 143 && y0 < 153 ? 'glass' : 'shaft',
      y0,
      r0 - crownInset,
      y1,
      r1 - crownInset,
      sides,
      y0 >= 143 && y0 < 153 ? window : cells ? shaft : warm,
    );
  }
  ring(out, 'lattice', 158.2, 10.38, 160, 10.44, sides, warm);
  ring(out, 'lattice', 142.1, 7.15, 143.25, 7.6, sides, warm);
  deck(out, 'shaft', 160, 10.3, sides, warm);
  ring(out, 'cap', 160, 2.65, 162.6, 2.04, 12, metal);
  ring(out, 'cap', 162.6, 2.04, 168, 0.82, 12, metal);
  ring(out, 'cap', 168, 0.82, 173, 0.48, 12, metal);
  ring(out, 'cap', 173, 0.48, 187, 0.19, 10, [0.72, 0.71, 0.67]);
  deck(out, 'cap', 187, 0.19, 10, metal);
  if (!cells) return;
  const pitch = tau / cells;
  const yStep = 156.1 / rows;
  for (let j = 0; j < rows; j++) {
    const y0 = 1.8 + j * yStep,
      y1 = 1.8 + (j + 1) * yStep;
    const f = (j % 2) * 0.5;
    for (let i = 0; i < cells; i++) {
      const a = (i + f) * pitch;
      for (const sign of [-1, 1]) {
        const b = a + (sign * pitch) / 2;
        const d = pitch * (cells > 21 ? 0.086 : 0.093);
        const r0 = radius(y0) + 0.1 + sign * 0.012;
        const r1 = radius(y1) + 0.1 + sign * 0.012;
        const color = vary(warm, 0.94 + 0.025 * ((j + i + (sign + 1) / 2) % 5));
        plate(
          out,
          'lattice',
          [point(a - d, y0, r0), point(a + d, y0, r0), point(b + d, y1, r1), point(b - d, y1, r1)],
          color,
        );
        if (cells > 25) {
          plate(
            out,
            'lattice',
            [
              point(a + d, y0, r0),
              point(a + d, y0, r0 - 0.16),
              point(b + d, y1, r1 - 0.16),
              point(b + d, y1, r1),
            ],
            shadow,
          );
        }
      }
    }
  }
}
export const buildSkyline = outward((out) => tower(out, 18, 0, 0));
export const buildDistrict = outward((out) => tower(out, 24, 20, 37), { maxTriangles: 4000 });
export const buildMaster = outward((out) => tower(out, 32, 30, 60), { maxTriangles: 16000, dropUnseen: true });
