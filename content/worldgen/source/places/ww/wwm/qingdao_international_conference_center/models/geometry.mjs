/** Long marina pavilion, layered eaves and two rooftop panel arrays. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import {
  beam,
  chamferedRectangle,
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
export const surfaces = {
  base: { slot: 'foundation', graph: 'stone_granite', roughness: 0.87, metallic: 0 },
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.82, metallic: 0 },
  roof: { slot: 'roof', graph: 'metal_stainless_beadblasted', roughness: 0.58, metallic: 0.15 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.63, metallic: 0.22 },
  glass: {
    slot: 'window',
    localRef: 'palette:#637b86',
    name: 'Continuous harbor glazing',
    roughness: 0.32,
    metallic: 0.18,
  },
  solar: {
    slot: 'roof',
    localRef: 'palette:#5b6a77',
    name: 'Rooftop panel arrays',
    roughness: 0.4,
    metallic: 0.22,
  },
  door: {
    slot: 'door',
    localRef: 'palette:#445452',
    name: 'Terrace entrances',
    roughness: 0.58,
    metallic: 0.15,
  },
};
const base = [0.58, 0.57, 0.52],
  light = [0.77, 0.76, 0.69],
  silver = [0.72, 0.75, 0.73],
  shade = [0.52, 0.56, 0.55];
const blue = [
  [0.25, 0.37, 0.43],
  [0.28, 0.4, 0.45],
  [0.31, 0.45, 0.49],
  [0.29, 0.41, 0.45],
];
function face(out, s, p, c) {
  quad(out, s, p, normalFor(...p.slice(0, 3)), c);
}
function mass(out, x, y, z, w, d, top, slot, c) {
  loft(
    out,
    slot,
    [chamferedRectangle(x, y, z, w, d, 3.4), chamferedRectangle(x, top, z, w, d, 3.4)],
    c,
  );
}
function overhang(out, cx, cz, w, d, y, tier) {
  const profile = (x, z) => y + 1.6 * (x / w) * (x / w) + 2.66 * (z / d) * (z / d);
  const nx = tier === 2 ? 24 : tier === 1 ? 14 : 8,
    nz = tier === 2 ? 12 : 6;
  const at = (i, j, dy = 0) => {
    const x = (i / nx - 0.5) * w,
      z = (j / nz - 0.5) * d;
    return [cx + x, profile(x, z) + dy, cz + z];
  };
  for (let i = 0; i < nx; i++) {
    for (let j = 0; j < nz; j++) {
      face(
        out,
        'roof',
        [at(i, j), at(i, j + 1), at(i + 1, j + 1), at(i + 1, j)],
        i % 5 === 0 ? silver : light,
      );
      if (tier !== 0)
        face(
          out,
          'roof',
          [at(i, j, -1.21), at(i + 1, j, -1.21), at(i + 1, j + 1, -1.21), at(i, j + 1, -1.21)],
          shade,
        );
    }
    for (const j of [0, nz]) {
      const p = [at(i, j, -1.29), at(i + 1, j, -1.29), at(i + 1, j), at(i, j)];
      face(out, 'roof', j === 0 ? p.reverse() : p, light);
    }
  }
  for (const i of [0, nx])
    for (let j = 0; j < nz; j++) {
      const p = [at(i, j, -1.29), at(i, j + 1, -1.29), at(i, j + 1), at(i, j)];
      face(out, 'roof', i === nx ? p.reverse() : p, light);
    }
  const panelY = y + 1.03;
  if (tier === 0) {
    box(
      out,
      'solar',
      [cx - w * 0.28, panelY - 0.5, cz - d * 0.24],
      [cx + w * 0.28, panelY + 0.05, cz + d * 0.24],
      [0.28, 0.34, 0.37],
    );
    return;
  }
  const n = tier === 2 ? 17 : 7,
    nr = tier === 2 ? 12 : 6;
  for (let i = 0; i < n; i++)
    for (let j = 0; j < nr; j++) {
      const x = w * (-0.31 + (i * 0.62) / n),
        z = d * (-0.282 + (j * 0.564) / nr);
      const a = x + (w * 0.62) / n - 0.21,
        b = z + (d * 0.564) / nr - 0.21;
      const p = (x, z) => [cx + x, profile(x, z) + 0.092, cz + z];
      face(out, 'solar', [p(x, z), p(x, b), p(a, b), p(a, z)], blue[(i + j * 3) % blue.length]);
    }
}
function glassWall(out, cx, z, w, low, high, tier, sign) {
  const n = tier === 2 ? 51 : tier === 1 ? 24 : 12;
  for (let i = 0; i < n; i++) {
    const x = cx + w * (-0.5 + i / n),
      y = x + w / n - 0.13;
    const p = [
      [x, low, z],
      [y, low, z],
      [y, high, z],
      [x, high, z],
    ];
    face(out, 'glass', sign > 0 ? p : p.reverse(), blue[(i * 3) % blue.length]);
    if (tier === 2) box(out, 'trim', [x - 0.13, low, z - 0.09], [x + 0.15, high, z + 0.11], shade);
  }
}
function center(out, tier) {
  mass(out, 0, 0, 0, 225, 103, 0.95, 'base', base);
  mass(out, 0, 0.88, -3, 199, 73, 21.7, 'stone', light);
  glassWall(out, 0, 33.62, 194, 2.54, 9.65, tier, 1);
  glassWall(out, 0, 33.6, 194, 11.02, 20.95, tier, 1);
  glassWall(out, 0, -39.62, 194, 3.15, 9.53, tier, -1);
  glassWall(out, 0, -39.63, 194, 10.97, 20.92, tier, -1);
  mass(out, 0, 9.56, -1, 213, 85, 10.75, 'roof', light);
  mass(out, 0, 1.86, 39.0, 205, 15.65, 2.55, 'base', base);
  mass(out, 0, 9.73, 38.5, 203.4, 12.5, 10.75, 'roof', light);
  mass(out, -53, 21.5, -0.1, 94, 60, 24.3, 'stone', shade);
  mass(out, 55, 21.5, -1.2, 95, 59, 24.3, 'stone', shade);
  overhang(out, -54, -0.8, 111.5, 88.3, 26.55, tier);
  overhang(out, 53, -0.85, 110.5, 87.8, 26.55, tier);
  const markers = tier === 2 ? 17 : tier === 1 ? 11 : 6;
  for (let i = 0; i < markers; i++) {
    const x = -95 + (190 * i) / (markers - 1);
    const n = tier === 0 ? 0.72 : 0.52;
    box(out, 'stone', [x - n, 0.95, 38.54], [x + n, 21.8, 39.54], light);
    if (tier !== 0) {
      beam(out, 'stone', [x, 16.46, 39.0], [x - 1.63, 25.49, 39.0], 0.68, 0.83, light);
      beam(out, 'stone', [x, 16.46, 39.0], [x + 1.63, 25.49, 39.0], 0.68, 0.83, light);
    }
  }
  for (const x of [-67, 0, 67]) {
    box(out, 'door', [x - 6.0, 2.55, 33.7], [x + 6.0, 6.98, 33.85], blue[0]);
    if (tier === 2)
      for (let j = 0; j < 6; j++) {
        const w = 35,
          z = 45.8 + j * 0.95,
          y = 2.53 - j * 0.29;
        box(out, 'base', [x - w / 2, 0, z], [x + w / 2, y, z + 1.0], base);
      }
  }
  if (tier === 2)
    for (const y of [7.0, 15.6, 18.25])
      box(out, 'trim', [-96, y, 33.63], [96, y + 0.16, 33.88], shade);
}
export const buildModel = (out) => center(out, 2);
export const buildDistrict = (out) => center(out, 1);
export const buildSkyline = (out) => center(out, 0);
