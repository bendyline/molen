/** The Shinkō museum's oval concrete landform, eroded slots and terraced roof. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  strata: { graph: 'concrete_plain', slot: 'wall', metallic: 0, roughness: 0.85 },
  sill: { graph: 'concrete_plain', slot: 'foundation', metallic: 0, roughness: 0.91 },
  recess: { graph: 'concrete_plain', slot: 'trim', metallic: 0, roughness: 0.89 },
  roof: { graph: 'membrane', slot: 'roof', metallic: 0, roughness: 0.9 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'glazing inside erosion slots',
    slot: 'window',
    metallic: 0.13,
    roughness: 0.26,
  },
  plant: {
    localRef: 'palette:#ffffff',
    name: 'planted roof terraces',
    slot: 'roof',
    metallic: 0,
    roughness: 0.98,
  },
};
const tau = 2 * Math.PI;
const rock = [0.51, 0.51, 0.46],
  pale = [0.64, 0.62, 0.54],
  ground = [0.52, 0.5, 0.44],
  shade = [0.25, 0.27, 0.24];
const glass = [0.13, 0.23, 0.26],
  green = [0.26, 0.38, 0.21],
  roof = [0.39, 0.41, 0.36];
const tint = (c, x) => c.map((v) => v * x);
const mix = (a, b, s) => a.map((v, i) => v + (b[i] - v) * s);
const rows = [
  [0, 0.89, 0, 0, 0],
  [0.85, 0.9, 0, 0, 0],
  [2.1, 0.98, -0.3, 0, 0.23],
  [4.2, 1.013, -0.5, -0.65, 0.64],
  [6.35, 0.96, -0.95, -0.7, 0.83],
  [7.6, 1.032, -1.3, -1.2, 1.1],
  [8.52, 1.041, -1.25, -1.8, 1.02],
  [10.34, 0.977, -1.4, -2.3, 1.4],
  [12.3, 0.945, -1.8, -2.8, 1.72],
  [13.6, 0.928, -2.1, -3.8, 1.65],
  [15.2, 0.815, -2.8, -4.5, 1.5],
  [15.7, 0.757, -3.1, -5.1, 1.42],
  [17.6, 0.729, -3.8, -5.7, 1.42],
  [18.88, 0.651, -4.5, -6.15, 1.17],
  [19.8, 0.572, -4.7, -6.25, 1.03],
  [21.83, 0.554, -4.9, -6.3, 0.56],
  [22.29, 0.511, -5.15, -6.4, 0.18],
];
function point(a, [y, r, x, z, m]) {
  const c = Math.cos(a),
    s = Math.sin(a);
  const crease = Math.max(0, Math.cos(a - 2.16));
  const plan =
    1 +
    0.102 * Math.sin(3 * a - 0.61) +
    0.045 * Math.sin(5 * a + 0.5) -
    (0.13 * Math.pow(crease, 6) * Math.max(0, y - 4)) / 18;
  const harbor = Math.max(0, s);
  const opening = 1 - (0.116 * harbor * Math.max(0, y - 8)) / 14;
  const crag = m * (1.12 * Math.cos(2 * a + 0.65) + 0.69 * Math.sin(3 * a + 0.34) - 0.38 * harbor);
  return [x + r * opening * plan * 34.0 * c, y + crag, z + r * opening * plan * 25.1 * s];
}
function panel(out, slot, points, intent, color) {
  const n = normalFor(...points.slice(0, 3));
  const ordered = n.reduce((d, v, i) => d + v * intent[i], 0) >= 0 ? points : [...points].reverse();
  if (ordered.length === 3)
    out.addTriangle(
      slot,
      'palette:#ffffff',
      ordered,
      normalFor(...ordered),
      [
        [0, 0],
        [1, 0],
        [1, 1],
      ],
      color,
    );
  else quad(out, slot, ordered, normalFor(...ordered.slice(0, 3)), color);
}
function easedHole(out, corners, normal, factor, depth) {
  const center = corners.reduce((sum, p) => sum.map((v, i) => v + p[i] / 4), [0, 0, 0]);
  const inner = corners.map((p, i) => mix(center, p, factor + (i % 2) * 0.11));
  const back = inner.map(([x, y, z]) => [x - depth * normal[0], y, z - depth * normal[2]]);
  for (let i = 0; i < 4; i++) {
    const k = (i + 1) % 4;
    panel(out, 'strata', [corners[i], corners[k], inner[k], inner[i]], normal, rock);
    const inward = normalFor(inner[i], inner[k], back[k]);
    panel(out, 'recess', [inner[i], inner[k], back[k], back[i]], inward, shade);
  }
  panel(out, 'glass', back, normal, glass);
}
function strata(out, count, detail) {
  for (let i = 0; i < count; i++) {
    const a = (i * tau) / count,
      b = ((i + 1) * tau) / count,
      m = (a + b) / 2;
    const radial = [Math.cos(m), 0, Math.sin(m)];
    for (let j = 0; j + 1 < rows.length; j++) {
      const rowA = rows[j],
        rowB = rows[j + 1];
      const c = [point(a, rowA), point(b, rowA), point(b, rowB), point(a, rowB)];
      const lowWindow =
        (j === 2 && m > 0.65 && m < 1.78) ||
        (j === 3 && m > 0.82 && m < 1.54) ||
        (j === 4 && m > 1.24 && m < 1.58);
      const slit = j === 7 && Math.cos(m) < -0.22 && Math.sin(m) > 0.29;
      const terrace = (j === 10 && m > 0.3 && m < 1.72) || (j === 13 && m > 1.0 && m < 2.9);
      if (lowWindow || slit) {
        easedHole(out, c, radial, slit ? 0.59 : 0.83, slit ? 1.05 : 1.83);
        continue;
      }
      if (terrace) {
        panel(out, 'plant', c, [0, 1, 0], tint(green, 0.84 + 0.09 * (i % 4)));
        continue;
      }
      const light = tint(j % 3 === 0 ? pale : rock, 0.92 + 0.034 * ((i * 3 + j * 7) % 6));
      panel(out, j === 0 ? 'sill' : 'strata', c, radial, light);
      if (detail && j > 1 && j < 15 && j % 2 === 0) {
        const layered = (p0, p1, t) => mix(p0, p1, t).map((v, k) => v + radial[k] * 0.055);
        panel(
          out,
          'recess',
          [
            layered(c[0], c[3], 0.62),
            layered(c[1], c[2], 0.62),
            layered(c[1], c[2], 0.72),
            layered(c[0], c[3], 0.72),
          ],
          radial,
          tint(shade, 1.3 + (i % 3) * 0.16),
        );
      }
    }
    panel(
      out,
      'roof',
      [[-5.15, 22.9, -6.4], point(a, rows.at(-1)), point(b, rows.at(-1))],
      [0, 1, 0],
      tint(roof, 0.93 + 0.03 * (i % 5)),
    );
  }
  box(out, 'sill', [-29.6, 0, 12.8], [26.8, 0.17, 26.1], ground);
}
export const buildSkyline = (out) => strata(out, 16, false);
export const buildDistrict = (out) => strata(out, 44, true);
export const buildMaster = (out) => strata(out, 82, true);
