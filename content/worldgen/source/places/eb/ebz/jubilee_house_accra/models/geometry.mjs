/** Public exterior of the Asante stool-inspired Jubilee House. */
import {
  beam,
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.81 },
  lattice: { slot: 'trim', graph: 'metal_perforated_square', roughness: 0.68, metallic: 0.16 },
  gold: { slot: 'trim', graph: 'metal_painted', roughness: 0.59, metallic: 0.2 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.72 },
  glazing: {
    slot: 'window',
    localRef: 'palette:#637e78',
    name: 'Dark atrium glazing',
    roughness: 0.38,
  },
};
const white = rgb('d8d8cd'),
  warm = rgb('c8c1a8'),
  gold = rgb('b39662');
const yellow = rgb('c6ac75'),
  shade = rgb('807355'),
  glass = rgb('758a82');
const dark = rgb('536861'),
  trim = rgb('a9a295');
const roofHeight = (x) => 24.62 + 6.38 * Math.pow(x / 53.4, 2);
function canopy(out, detail) {
  const n = [8, 14, 22, 32][detail];
  function edge(x, end, offset) {
    const cross = 1 - Math.pow(x / 53.4, 2);
    return [x, roofHeight(x) + offset, end * (25.02 + 9.5 * cross) + (end === 1 ? 2.6 : -1.5)];
  }
  function face(slot, p, tint) {
    quad(out, slot, p, normalFor(...p), tint);
  }
  for (let i = 0; i < n; i++) {
    const a = -53.4 + (106.8 * i) / n,
      b = -53.4 + (106.8 * (i + 1)) / n;
    face(
      'roof',
      [edge(a, -1, 0), edge(a, 1, 0), edge(b, 1, 0), edge(b, -1, 0)],
      i % 7 === 0 ? warm : white,
    );
    face(
      'roof',
      [edge(a, 1, -1.12), edge(a, -1, -1.12), edge(b, -1, -1.12), edge(b, 1, -1.12)],
      warm,
    );
    for (const side of [-1, 1]) {
      const p = [edge(a, side, -1.09), edge(b, side, -1.09), edge(b, side, 0), edge(a, side, 0)];
      face('concrete', side === 1 ? p : [...p].reverse(), white);
      if (detail > 1)
        beam(out, 'gold', edge(a, side, -0.89), edge(b, side, -0.89), 0.089, 0.147, trim);
    }
  }
  for (const end of [-1, 1]) {
    const x = end * 53.4;
    const p = [edge(x, 1, -1.12), edge(x, -1, -1.12), edge(x, -1, 0), edge(x, 1, 0)];
    face('concrete', end === 1 ? p : [...p].reverse(), white);
  }
}
function support(out, sx, sz, detail) {
  const sections = [
    [0.2, 26.7, 13.1, 9.44, 9.61],
    [2.2, 26.2, 13.1, 9.19, 9.35],
    [6.1, 25.8, 13.75, 8.62, 9.76],
    [10.25, 26.3, 14.3, 9.56, 10.8],
    [14.2, 27.5, 14.95, 11.38, 12.02],
    [18.19, 28.72, 15.35, 14.02, 13.33],
    [21.38, 30.92, 15.64, 16.14, 14.7],
    [24.1, 32.34, 15.85, 18.41, 15.45],
    [30.65, 34.41, 15.82, 16.03, 13.11],
  ];
  const levels = detail === 0 ? sections.filter((_, i) => [0, 2, 4, 6, 8].includes(i)) : sections;
  const sides = [8, 14, 20, 28][detail];
  const scaleRings = (offset = 0) =>
    levels.map(([y, cx, cz, rx, rz]) =>
      radialRing(y, rx + offset, rz + offset, sides, [sx * cx, sz * cz], Math.PI / 8).map(
        ([x, yy, z]) => [x, Math.min(yy, roofHeight(x) - 0.77), z],
      ),
    );
  loft(out, 'lattice', scaleRings(), sx === sz ? gold : yellow);
  if (!detail) return;
  const n = [0, 8, 12, 18][detail];
  const parametric = levels.map(([y, cx, cz, rx, rz]) => [
    [sx * cx, y, sz * cz],
    [rx + 0.082, rz + 0.082],
  ]);
  function follow(angle, i) {
    const [[x, y, z], [rx, rz]] = parametric[i];
    const px = x + rx * Math.cos(angle);
    return [px, Math.min(y, roofHeight(px) - 0.76), z + rz * Math.sin(angle)];
  }
  for (let edge = 0; edge < n; edge++) {
    const theta = (2 * Math.PI * edge) / n;
    if (detail === 1) {
      const from = follow(theta, 1),
        middle = follow(theta, 4),
        top = follow(theta, 8);
      beam(out, 'gold', from, middle, 0.11, 0.09, yellow);
      beam(out, 'gold', middle, top, 0.11, 0.09, yellow);
    } else {
      for (let i = 1; i < levels.length; i++)
        beam(
          out,
          'gold',
          follow(theta, i - 1),
          follow(theta, i),
          0.083,
          0.104,
          i % 3 === 1 ? gold : yellow,
        );
    }
  }
  const rows = detail === 1 ? [2, 6] : [1, 2, 3, 4, 5, 6, 7];
  const around = [0, 12, 18, 28][detail];
  for (const row of rows) {
    for (let edge = 0; edge < around; edge++) {
      const a = (2 * Math.PI * edge) / around,
        b = (2 * Math.PI * (edge + 1)) / around;
      const A = follow(a, row),
        B = follow(b, row);
      beam(out, 'gold', A, B, 0.106, 0.086, row % 2 ? shade : yellow);
    }
  }
}
function frontage(out, detail) {
  box(out, 'concrete', [-70, -0.34, -34], [70, 1.15, 32], warm);
  box(out, 'glazing', [-18.8, 0.9, -18.7], [18.8, 23.91, 18.7], dark);
  if (detail) {
    const panels = [0, 7, 13, 17][detail];
    for (const sign of [-1, 1]) {
      const z = sign * 18.72;
      for (let i = 0; i < panels; i++) {
        const x = -18.4 + (i * 36.8) / panels;
        box(
          out,
          'glazing',
          [x + 0.038, 2.2, z - 0.035],
          [x + 36.8 / panels - 0.04, 22.9, z + 0.034],
          i % 4 === 0 ? dark : glass,
        );
        box(out, 'gold', [x - 0.046, 2.17, z - 0.07], [x + 0.046, 22.93, z + 0.07], trim);
      }
      for (const y of [4.7, 9.41, 14.04, 18.66, 22.96])
        box(out, 'gold', [-18.5, y - 0.035, z - 0.06], [18.5, y + 0.035, z + 0.06], warm);
    }
  }
  for (const sign of [-1, 1]) {
    const x = sign * 55.7;
    box(out, 'concrete', [x - 13.25, 0.7, -29.35], [x + 13.25, 7.95, 19.45], warm);
    box(out, 'roof', [x - 13.66, 7.76, -29.68], [x + 13.66, 8.35, 19.82], white);
    box(out, 'glazing', [x - 12.98, 2.04, 19.42], [x + 12.98, 6.52, 19.54], dark);
    if (detail) {
      const cols = [0, 7, 10, 14][detail];
      for (let i = 0; i < cols; i++) {
        const px = x - 12.25 + i * (24.5 / (cols - 1));
        box(out, 'concrete', [px - 0.14, 1.75, 19.41], [px + 0.14, 6.76, 19.65], white);
      }
    }
  }
  box(out, 'concrete', [-21.6, 0.22, 30.76], [21.6, 0.53, 34.2], warm);
  box(out, 'concrete', [-18.7, 0.52, 30.63], [18.7, 0.84, 33.19], white);
}
function house(out, detail) {
  frontage(out, detail);
  for (const x of [-1, 1]) for (const z of [-1, 1]) support(out, x, z, detail);
  canopy(out, detail);
}
export const buildSkyline = (out) => house(out, 0);
export const buildDistrict = (out) => house(out, 1);
export const buildStreet = (out) => house(out, 2);
export const buildCloseup = (out) => house(out, 3);
