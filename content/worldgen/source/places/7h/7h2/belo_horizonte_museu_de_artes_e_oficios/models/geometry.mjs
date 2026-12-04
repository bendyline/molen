/** The restored Central station and its lower Oeste de Minas museum companion. */
import {
  beam,
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  base: { slot: 'wall', graph: 'stone_granite', roughness: 0.9 },
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.83 },
  trim: { slot: 'trim', graph: 'stone_limestone', roughness: 0.79 },
  roof: { slot: 'roof', graph: 'tile_flat', roughness: 0.82 },
  metal: { slot: 'roof', graph: 'metal_painted', roughness: 0.72 },
  glass: {
    slot: 'window',
    localRef: 'palette:#5d5851',
    name: 'Arched station windows and doors',
    roughness: 0.52,
  },
};
const footing = rgb('93998f'),
  sill = rgb('babbb1'),
  yellow = rgb('d2b984'),
  pale = rgb('d4c9ae');
const warm = rgb('c2ad85'),
  roof = rgb('9e725e'),
  olive = rgb('74817b'),
  dark = rgb('565d58');
const ochre = rgb('b5a179'),
  stone = rgb('b0ac9b'),
  cream = rgb('e0d6bd');
function arched(out, x, y, z, width, h, detail, sign = 1) {
  const n = detail > 1 ? 9 : 5,
    r = width / 2,
    spring = y + h - r;
  const poly = [
    [x - r, y, z],
    [x + r, y, z],
  ];
  for (let i = 0; i <= n; i++) {
    const t = (Math.PI * i) / n;
    poly.push([x + r * Math.cos(t), spring + r * Math.sin(t), z]);
  }
  const ring = sign === 1 ? poly : [...poly].reverse();
  out.addConvexPolygon('glass', 'palette:#ffffff', ring, [0, 0, sign], ([u, v]) => [u, v], dark);
  if (detail < 2) return;
  for (let j = 0; j < poly.length - 1; j++) {
    beam(out, 'trim', poly[j], poly[j + 1], 0.13, 0.16, pale);
  }
  for (const s of [-1, 1])
    beam(out, 'trim', [x + s * r, y, z], [x + s * r, spring, z], 0.15, 0.15, pale);
  if (detail > 1) {
    beam(
      out,
      'metal',
      [x, y, z + sign * 0.065],
      [x, y + h - 0.08, z + sign * 0.065],
      0.08,
      0.091,
      olive,
    );
    beam(
      out,
      'metal',
      [x - r, spring, z + sign * 0.055],
      [x + r, spring, z + sign * 0.055],
      0.079,
      0.091,
      olive,
    );
  }
}
function hippedRoof(out, x, z, y, w, d, h) {
  const ring = (u, a, b) => [
    [x - a, u, z - b],
    [x - a, u, z + b],
    [x + a, u, z + b],
    [x + a, u, z - b],
  ];
  loft(out, 'roof', [ring(y, w, d), ring(y + h, w * 0.65, d * 0.19)], roof);
}
function parapet(out, center, z, a, y, detail) {
  box(out, 'trim', [center - a, y, z - 0.08], [center + a, y + 0.23, z + 0.33], pale);
  box(out, 'trim', [center - a, y + 0.96, z - 0.07], [center + a, y + 1.17, z + 0.38], pale);
  const count = detail ? [0, 7, 12, 23][detail] : 4;
  for (let i = 0; i < count; i++) {
    const x = center - a + (2 * a * (i + 0.5)) / count;
    box(out, 'trim', [x - 0.074, y + 0.16, z - 0.045], [x + 0.074, y + 1.02, z + 0.26], pale);
  }
}
function mainShell(out, detail) {
  box(out, 'base', [-50.7, -0.18, -17.3], [50.7, 6.15, 15.3], footing);
  box(out, 'wall', [-49.5, 5.93, -17], [49.5, 12.22, 14.85], yellow);
  box(out, 'trim', [-50.62, 5.79, -17.7], [50.62, 6.24, 15.49], pale);
  box(out, 'trim', [-50.6, 11.7, -17.61], [50.6, 12.44, 15.58], pale);
  hippedRoof(out, 0, -1, 12.24, 49.66, 16.65, 2.35);
  const mainBays = detail
    ? [-45, -37.5, -29, -20.5, -12.4, 0, 12.4, 20.5, 29, 37.5, 45]
    : [-44, -34, -23, -12, 0, 12, 23, 34, 44];
  for (const x of mainBays) {
    const ordered = Math.abs(x) > 7;
    const z = ordered ? 15.325 : 17.49;
    arched(out, x, 0.96, z, ordered ? 3.05 : 5.55, ordered ? 4.47 : 5.05, detail);
    arched(out, x, 7.32, z, ordered ? 2.76 : 4.12, 3.86, detail);
    if (detail && ordered) {
      box(out, 'trim', [x - 2.45, 6.24, 14.83], [x - 2.14, 11.58, 15.44], pale);
      box(out, 'trim', [x + 2.13, 6.24, 14.83], [x + 2.44, 11.58, 15.44], pale);
    }
  }
  for (const x of [-40.5, 40.5]) {
    box(out, 'wall', [x - 8.8, 6.27, 13.81], [x + 8.8, 13.46, 15.22], warm);
    box(out, 'trim', [x - 9.08, 12.62, 13.91], [x + 9.08, 13.68, 15.61], pale);
    hippedRoof(out, x, 1.6, 13.11, 8.92, 13.47, 1.42);
  }
  parapet(out, -26.3, 15.2, 12.8, 12.35, detail);
  parapet(out, 26.3, 15.2, 12.8, 12.35, detail);
}
function clockPavilion(out, detail) {
  box(out, 'base', [-9.85, 0.04, 13.58], [9.83, 6.15, 17.31], footing);
  box(out, 'wall', [-9.6, 5.95, 12.88], [9.6, 13.44, 17.38], yellow);
  box(out, 'trim', [-10.05, 12.85, 12.47], [10.0, 13.54, 17.72], cream);
  box(out, 'wall', [-4.11, 13.11, 9.6], [4.11, 18.05, 17.01], yellow);
  box(out, 'trim', [-4.63, 17.69, 9.27], [4.63, 18.37, 17.38], cream);
  const rings = ([y, rx, rz]) => radialRing(y, rx, rz, detail ? 16 : 10, [0, 13.03]);
  loft(
    out,
    'metal',
    [
      [18.34, 3.96, 3.05],
      [19.07, 3.24, 2.61],
      [20.03, 2.1, 1.74],
      [20.8, 0.49, 0.49],
      [21.6, 0.12, 0.12],
    ].map(rings),
    olive,
  );
  for (const x of [-7.4, 7.4]) {
    box(out, 'trim', [x - 0.35, 0.24, 16.89], [x + 0.35, 12.99, 17.66], cream);
    box(out, 'trim', [x - 0.6, 12.21, 16.67], [x + 0.6, 12.72, 17.8], pale);
  }
  if (detail) {
    const n = detail === 1 ? 12 : 24;
    const disc = (r, z) =>
      Array.from({ length: n }, (_, i) => {
        const t = (2 * Math.PI * i) / n;
        return [r * Math.cos(t), 15.9 + r * Math.sin(t), z];
      });
    out.addConvexPolygon(
      'trim',
      'palette:#ffffff',
      disc(1.24, 17.22),
      [0, 0, 1],
      ([x, y]) => [x, y],
      cream,
    );
    const border = disc(1.26, 17.28);
    for (let i = 0; i < n; i++) {
      beam(out, 'metal', border[i], border[(i + 1) % n], 0.12, 0.11, olive);
    }
    beam(out, 'metal', [0, 15.9, 17.3], [-0.46, 16.49, 17.3], 0.095, 0.08, dark);
    beam(out, 'metal', [0, 15.9, 17.3], [0.59, 15.68, 17.3], 0.095, 0.08, dark);
    for (let i = 0; i < 4; i++) {
      box(
        out,
        'base',
        [-10.5, -0.14, 17.1 + i * 0.41],
        [10.5, 0.63 - i * 0.17, 18.23 + i * 0.51],
        stone,
      );
    }
  }
}
function companion(out, detail) {
  const x = 18,
    z = -64;
  box(out, 'base', [x - 26.1, -0.14, z - 10.8], [x + 26.1, 1.13, z + 10.8], footing);
  box(out, 'wall', [x - 25.55, 1.03, z - 10.33], [x + 25.55, 8.7, z + 10.33], warm);
  box(out, 'trim', [x - 26.13, 8.38, z - 10.9], [x + 26.13, 9.12, z + 10.95], pale);
  hippedRoof(out, x, z, 8.93, 26.26, 10.88, 3.3);
  box(out, 'wall', [x - 6.1, 1.02, z + 9.1], [x + 6.1, 10.83, z + 11.33], yellow);
  box(out, 'trim', [x - 6.43, 10.49, z + 8.82], [x + 6.43, 11.04, z + 11.66], pale);
  hippedRoof(out, x, z + 8.55, 10.92, 6.55, 3.25, 1.52);
  for (const j of [-20.5, -13.7, -6.6, 0, 6.6, 13.7, 20.5]) {
    arched(out, x + j, 1.69, z + (j === 0 ? 11.37 : 10.36), j === 0 ? 3.25 : 2.62, 4.55, detail);
    if (detail) arched(out, x + j, 5.11, z - 10.4, 2.18, 2.68, detail, -1);
  }
}
function station(out, detail) {
  mainShell(out, detail);
  clockPavilion(out, detail);
  companion(out, detail);
}
export const buildSkyline = (out) => station(out, 0);
export const buildDistrict = (out) => station(out, 1);
export const buildStreet = (out) => station(out, 2);
export const buildCloseup = (out) => station(out, 3);
