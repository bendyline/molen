/** CerModern, with reused railway sheds, a curved link and an open work yard. */
import {
  beam,
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.91 },
  wall: { slot: 'wall', graph: 'concrete_plain', roughness: 0.84 },
  brick: { slot: 'wall', graph: 'brick_flemish', roughness: 0.88 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.8 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.72 },
  glass: {
    slot: 'window',
    localRef: 'palette:#657577',
    name: 'Curved link and shed windows',
    roughness: 0.44,
  },
};
const masonry = rgb('a59d86'),
  tan = rgb('b4ac96'),
  lime = rgb('bdb6a4'),
  brick = rgb('98715a');
const roof = rgb('737e7e'),
  steel = rgb('838c88'),
  trim = rgb('a8afaa'),
  dark = rgb('515f60'),
  glass = rgb('697f81');
function face(out, slot, p, c) {
  quad(out, slot, p, normalFor(...p), c);
}
function barn(out, cx, width, z0, z1, height, detail) {
  const l = cx - width / 2,
    r = cx + width / 2,
    e = height - 3.15;
  const end = (z) => [
    [l, -0.15, z],
    [r, -0.15, z],
    [r, e, z],
    [cx, height - 0.29, z],
    [l, e, z],
  ];
  loft(out, 'stone', [end(z0), end(z1)], masonry);
  for (const side of [-1, 1]) {
    const edge = cx + (width / 2 + 0.65) * side;
    const points = [
      [edge, e + 0.02, z0 - 0.8],
      [cx, height, z0 - 0.8],
      [cx, height, z1 + 0.8],
      [edge, e + 0.02, z1 + 0.8],
    ];
    face(out, 'roof', side === -1 ? [...points].reverse() : points, roof);
    if (detail) {
      beam(
        out,
        'trim',
        [edge, e + 0.05, z0 - 0.82],
        [edge, e + 0.05, z1 + 0.82],
        0.17,
        0.18,
        steel,
      );
      const n = [0, 7, 13, 23][detail];
      for (let i = 1; i < n; i++) {
        const z = z0 + ((z1 - z0) * i) / n;
        beam(out, 'roof', [edge, e + 0.07, z], [cx, height + 0.03, z], 0.1, 0.11, steel);
      }
    }
  }
  const w = width * 0.25;
  for (const [z, dir] of [
    [z0, -1],
    [z1, 1],
  ]) {
    box(out, 'brick', [cx - w - 1, 0.42, z - 0.11], [cx + w + 1, 6.57, z + 0.11], brick);
    box(out, 'glass', [cx - w, 0.64, z - 0.14], [cx + w, 6.24, z + 0.14], dark);
    box(out, 'stone', [l, 0.25, z - 0.17], [r, 0.57, z + 0.17], lime);
    if (detail) {
      for (const fraction of [-1, -0.55, 0, 0.55, 1]) {
        const x = cx + w * fraction;
        beam(out, 'trim', [x, 0.64, z + dir * 0.17], [x, 6.24, z + dir * 0.17], 0.14, 0.12, trim);
      }
      for (const y of [2.31, 4.6, 6.2]) {
        beam(
          out,
          'trim',
          [cx - w, y, z + dir * 0.16],
          [cx + w, y, z + dir * 0.16],
          0.11,
          0.13,
          trim,
        );
      }
    }
  }
  if (detail) {
    for (const sign of [-1, 1]) {
      const x = cx + (sign * width) / 2;
      const n = [0, 5, 10, 14][detail];
      for (let i = 0; i < n; i++) {
        const z = z0 + 3.6 + ((z1 - z0 - 7.2) * i) / n;
        box(out, 'stone', [x - 0.19, -0.07, z - 0.25], [x + 0.21, e - 0.26, z + 0.25], tan);
        box(out, 'glass', [x - 0.042, e - 2.82, z + 1.05], [x + 0.045, e - 0.69, z + 2.94], glass);
      }
    }
  }
}
function curvedLink(out, detail) {
  const n = [6, 11, 18, 27][detail];
  const at = (x, dy = 0) => {
    const u = x / 21.7;
    return [x, dy, 1.8 - 6.9 * u * u];
  };
  for (let i = 0; i < n; i++) {
    const x = -21.7 + (43.4 * i) / n,
      end = x + 43.4 / n;
    const a = at(x, 0.4),
      b = at(end, 0.4),
      c = at(end, 6.15),
      d = at(x, 6.15);
    face(out, 'glass', [a, b, c, d], i % 4 === 0 ? glass : dark);
    face(out, 'roof', [d, c, [c[0], 6.3, -15.4], [d[0], 6.3, -15.4]], roof);
    if (!detail) continue;
    beam(out, 'trim', [a[0], a[1], a[2] + 0.09], [d[0], d[1], d[2] + 0.09], 0.13, 0.11, trim);
    for (const y of [2.46, 4.13, 6.06]) {
      beam(out, 'trim', [a[0], y, a[2] + 0.11], [b[0], y, b[2] + 0.11], 0.12, 0.1, steel);
    }
  }
  box(out, 'wall', [-21.9, -0.19, -15.3], [21.9, 0.42, -3.1], tan);
}
function lowGallery(out, detail) {
  box(out, 'wall', [26, -0.16, -42], [49.8, 6.84, 21.3], tan);
  box(out, 'roof', [25.35, 6.78, -42.56], [50.52, 7.52, 22], roof);
  box(out, 'glass', [25.83, 1.21, -36.7], [26.02, 5.61, 15.74], dark);
  if (detail) {
    const n = [0, 8, 13, 18][detail];
    for (let i = 0; i < n; i++) {
      const z = -35.6 + (51.5 * i) / n;
      box(out, 'trim', [25.68, 1.17, z - 0.095], [25.95, 5.69, z + 0.095], trim);
    }
  }
}
function arts(out, detail) {
  barn(out, -39.2, 18.5, -41, 32.1, 11.9, detail);
  barn(out, -19.68, 19.2, -42, 34.6, 12.48, detail);
  barn(out, 0.03, 17.6, -41.5, -10, 10.19, detail);
  lowGallery(out, detail);
  curvedLink(out, detail);
  box(out, 'wall', [8.76, -0.12, -41.55], [26, 6.08, -17.52], tan);
  box(out, 'roof', [8.52, 6, -42.12], [26.2, 6.56, -16.96], roof);
  if (detail > 1) {
    for (const z of [11, 14, 17, 20, 23, 26]) {
      box(out, 'stone', [-7, -0.02, z], [23.8, 0.045, z + 0.054], lime);
    }
    for (const x of [-39.2, -19.68]) {
      beam(out, 'trim', [x - 8.06, 7.62, 33], [x, 11.2, 33], 0.16, 0.13, steel);
      beam(out, 'trim', [x, 11.2, 33], [x + 8.06, 7.62, 33], 0.16, 0.13, steel);
    }
  }
}
export const buildSkyline = (out) => arts(out, 0);
export const buildDistrict = (out) => arts(out, 1);
export const buildStreet = (out) => arts(out, 2);
export const buildCloseup = (out) => arts(out, 3);
