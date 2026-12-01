/** The modern CSO Ada halls, with two air-formed shells joined by a prism. */
import {
  beam,
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  shell: { slot: 'wall', graph: 'concrete_plain', roughness: 0.78 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.68 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.69 },
  glass: {
    slot: 'window',
    localRef: 'palette:#687d82',
    name: 'Angled lobby glass and circular windows',
    roughness: 0.45,
  },
};
const pearl = rgb('d6d4cb'),
  warm = rgb('c5c4ba'),
  trim = rgb('aeb7b6');
const steel = rgb('8c999c'),
  paleGlass = rgb('71858b'),
  glass = rgb('5b7178'),
  dark = rgb('485c64');
function face(out, slot, p, color) {
  quad(out, slot, p, normalFor(...p), color);
}
function shell(out, x, z, available, rx, rz, cy, ry, detail, color) {
  const count = [16, 26, 40, 52][detail];
  const steps = [7, 11, 16, 22][detail];
  const start = Math.asin((-0.15 - cy) / ry);
  const rings = Array.from({ length: steps + 1 }, (_, i) => {
    const t = start + ((1.561 - start) * i) / steps;
    const r = Math.cos(t);
    return radialRing(Math.min(available, cy + ry * Math.sin(t)), rx * r, rz * r, count, [x, z]);
  });
  loft(out, 'shell', rings, color);
}
function porthole(out, x, y, z, direction, r, detail) {
  const n = detail === 1 ? 12 : 20;
  const center = [x, y, z];
  const loops = Array.from({ length: n + 1 }, (_, i) => {
    const a = (Math.PI * 2 * i) / n;
    return [x + direction * r * Math.cos(a), y + r * Math.sin(a), z];
  });
  for (let i = 0; i < n; i++) {
    const p = [center, loops[i], loops[i + 1]];
    out.addTriangle(
      'glass',
      'palette:#ffffff',
      p,
      normalFor(...p),
      [
        [0.5, 0.5],
        [0, 0],
        [1, 0],
      ],
      dark,
    );
    beam(out, 'trim', loops[i], loops[i + 1], 0.1, 0.09, trim);
  }
}
function prism(out, detail) {
  const rows = [
    [-44, 18, 7.4],
    [-32, 14.5, 11.5],
    [21, 14.1, 8.8],
    [42, 12.3, 4.5],
  ];
  const top = ([z, w, y], s) => [w * s, y, z];
  const base = ([z, w], s) => [w * s, 0.7, z];
  for (let i = 0; i < rows.length - 1; i++) {
    const a = rows[i],
      b = rows[i + 1];
    const pair = [top(a, -1), top(b, -1), top(b, 1), top(a, 1)];
    face(out, 'roof', pair, steel);
    for (const side of [-1, 1]) {
      const points = [base(a, side), base(b, side), top(b, side), top(a, side)];
      face(out, 'glass', side === -1 ? points : [...points].reverse(), glass);
      beam(out, 'trim', top(a, side), top(b, side), 0.3, 0.31, trim);
      if (!detail) continue;
      const n = [0, 6, 11, 17][detail];
      for (let j = 0; j <= n; j++) {
        const f = j / n;
        const p = points[0].map((v, k) => v + (points[1][k] - v) * f);
        const q = points[3].map((v, k) => v + (points[2][k] - v) * f);
        p[0] += side * 0.07;
        q[0] += side * 0.07;
        beam(out, 'trim', p, q, 0.13, 0.1, trim);
      }
    }
  }
  for (const j of [0, rows.length - 1]) {
    const row = rows[j],
      z = row[0];
    const points = [base(row, -1), base(row, 1), top(row, 1), top(row, -1)];
    face(out, 'glass', j === 0 ? [...points].reverse() : points, paleGlass);
    if (detail) {
      const n = [0, 7, 13, 21][detail],
        sign = j === 0 ? -1 : 1;
      for (let i = 0; i <= n; i++) {
        const x = -row[1] + (2 * row[1] * i) / n;
        beam(
          out,
          'trim',
          [x, 0.63, z + sign * 0.11],
          [x, row[2], z + sign * 0.11],
          0.13,
          0.12,
          trim,
        );
      }
      for (const y of [1.5, 3.4]) {
        beam(
          out,
          'trim',
          [-row[1], y, z + sign * 0.11],
          [row[1], y, z + sign * 0.11],
          0.12,
          0.12,
          trim,
        );
      }
    }
  }
  box(out, 'shell', [-16, -0.27, -43.7], [16, 0.7, 42.65], warm);
}
function concert(out, detail) {
  shell(out, 37, 12, 18, 28.5, 21.5, 2.5, 15.5, detail, pearl);
  shell(out, -23, 17, 16.2, 15.1, 15.3, 4.2, 12, detail, warm);
  prism(out, detail);
  if (detail) {
    porthole(out, 37, 8.88, 31.78, 1, 1.55, detail);
    porthole(out, -23, 8.66, 31.74, 1, 1.24, detail);
    box(out, 'trim', [-15.4, 0.4, 41.98], [15.4, 0.64, 43.1], trim);
  }
}
export const buildSkyline = (out) => concert(out, 0);
export const buildDistrict = (out) => concert(out, 1);
export const buildStreet = (out) => concert(out, 2);
export const buildCloseup = (out) => concert(out, 3);
