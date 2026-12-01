/** Tigris-facing bank podium and twisting light ribs over the curved tower glazing. */
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'concrete_plain', roughness: 0.88 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.84 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.61, metallic: 0.19 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Blue-green high-rise curtain wall',
    roughness: 0.42,
    metallic: 0.25,
  },
};
const white = rgb('d2ccba'),
  pale = rgb('d8d2c1'),
  chalk = rgb('ded8c8'),
  stone = rgb('aaa695');
const dark = rgb('4b605d'),
  edge = rgb('a5a99a'),
  gray = rgb('7e8882');
const blue = ['617f80', '688889', '72908e', '658483', '6b8683', '597475'].map(rgb);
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
function surface(side, u, t, offset = 0) {
  const halfX = 21.6 + 7.6 * Math.sin(Math.PI * t) - 0.42 * t;
  const halfZ = 19.5 + 5.9 * Math.sin(Math.PI * t) - 0.51 * t;
  const across = 2 * u - 1,
    bow = 1.35 * (1 - across * across);
  const [x, z] = [
    [halfX * across, halfZ + bow + offset],
    [halfX + bow + offset, -halfZ * across],
    [-halfX * across, -halfZ - bow - offset],
    [-halfX - bow - offset, halfZ * across],
  ][side];
  const turn = 0.12 * Math.sin(Math.PI * t * 1.45) - 0.08 * t,
    c = Math.cos(turn),
    s = Math.sin(turn);
  return [
    x * c + z * s + 1.4 * t * t,
    14.6 + 155.4 * t,
    -x * s + z * c + 0.82 * Math.sin(Math.PI * t),
  ];
}
function glassTower(out, detail) {
  const rows = [6, 15, 26, 37][detail],
    cols = [2, 4, 7, 9][detail];
  for (let side = 0; side < 4; side++) {
    for (let j = 0; j < rows; j++) {
      const low = j / rows,
        high = (j + 1) / rows;
      for (let i = 0; i < cols; i++) {
        const a = i / cols,
          b = (i + 1) / cols;
        const tint = blue[(i * 3 + (j % 9 === 0 ? 2 : 0) + side) % 6];
        quad(
          out,
          'glass',
          surface(side, a, low),
          surface(side, b, low),
          surface(side, b, high),
          surface(side, a, high),
          tint,
        );
      }
    }
    const n = [3, 5, 7, 10][detail];
    for (let i = 0; i < n; i++) {
      const u = i / n,
        v = (i + 1) / n;
      tri(out, 'roof', [1.4, 170, 0], surface(side, u, 1), surface(side, v, 1), gray);
      if (detail)
        beam(
          out,
          'trim',
          surface(side, u, 0.972, 0.17),
          surface(side, v, 0.972, 0.17),
          0.16,
          0.24,
          edge,
        );
    }
  }
}
function lattice(out, detail) {
  const ribs = [4, 6, 8, 10][detail],
    steps = [2, 6, 10, 14][detail];
  for (let side = 0; side < 4; side++) {
    for (let i = 0; i < ribs; i++) {
      const start = (i + 0.24) / (ribs - 0.52);
      const flip = i % 2 ? 1 : -1;
      const path = (t) =>
        Math.max(
          0.015,
          Math.min(
            0.985,
            start +
              flip * (0.073 * Math.sin(Math.PI * t) + 0.024 * t) +
              0.031 * Math.sin(2 * Math.PI * t + side * 0.45),
          ),
        );
      const main = (t) => surface(side, path(t), t, 0.84);
      for (let j = 0; j < steps; j++) {
        const lower = j / steps,
          upper = (j + 1) / steps;
        const w = 2.05 - 0.81 * lower + (i % 3 === 0 ? 0.29 : 0);
        beam(
          out,
          'wall',
          main(lower),
          main(upper),
          w,
          0.97 - 0.31 * lower,
          j % 4 === 0 ? chalk : white,
        );
      }
      if (i === ribs - 1 || i % 2 !== 0) continue;
      const samples = [1, 3, 5, 7][detail];
      for (const band of [
        [0.07, 0.61, 1],
        [0.56, 0.982, -1],
      ]) {
        const [startT, endT, direction] = band;
        const point = (u) => {
          const t = startT + (endT - startT) * u;
          const curve = 0.145 * Math.pow(direction === 1 ? 1 - u : u, 1.08);
          return surface(side, Math.max(0.018, Math.min(0.984, path(t) + curve)), t, 0.86);
        };
        for (let j = 0; j < samples; j++) {
          const a = j / samples,
            b = (j + 1) / samples;
          beam(out, 'wall', point(a), point(b), 1.51 - a * 0.38, 0.71, side % 2 ? pale : chalk);
        }
      }
    }
  }
}
function podium(out, detail) {
  box(out, 'wall', [-50.2, -0.46, -34.3], [51.9, 0.52, 45.21], stone);
  box(out, 'wall', [-47.1, 0.48, -30.12], [48.6, 7.26, 31.23], white);
  box(out, 'glass', [-42.8, 1.72, 29.6], [44.6, 7.01, 33.09], dark);
  box(out, 'wall', [-50.23, 7.06, -31.43], [51.89, 8.73, 34.11], pale);
  box(out, 'wall', [-32.5, 8.37, -23.43], [33.57, 14.8, 24.43], pale);
  box(out, 'wall', [-41.13, 0.45, -30.15], [-27.41, 12.08, 17.5], white);
  box(out, 'glass', [-22.9, 8.8, 24.38], [23.8, 14.41, 25.23], blue[4]);
  box(out, 'wall', [-22.93, 14.01, 24.2], [24.82, 14.78, 29.7], white);
  const n = [8, 14, 20, 28][detail];
  const loc = (r, t) => [
    23.43 + r * Math.cos(t),
    8.77 + 0.57 * Math.sin(Math.PI * t),
    26 + 8.61 * Math.sin(t),
  ];
  for (let i = 0; i < n; i++) {
    const a = (Math.PI * i) / n,
      b = (Math.PI * (i + 1)) / n;
    quad(
      out,
      'glass',
      loc(18.62, a),
      loc(18.62, b),
      [loc(18.62, b)[0], 11.14, loc(18.62, b)[2]],
      [loc(18.62, a)[0], 11.14, loc(18.62, a)[2]],
      blue[(i + 2) % 6],
    );
    if (detail)
      beam(
        out,
        'trim',
        loc(18.62, a),
        [loc(18.62, a)[0], 11.12, loc(18.62, a)[2]],
        0.13,
        0.18,
        edge,
      );
  }
  const bays = [4, 8, 13, 17][detail];
  for (let k = 0; k < bays; k++) {
    const x = -42.61 + (85.18 * k) / (bays - 1);
    beam(out, 'wall', [x, 0.54, 32.1], [x, 7.1, 32.19], 0.71, 0.77, white);
    if (detail) beam(out, 'trim', [x, 8.46, 34], [x, 9.31, 34], 0.11, 0.12, edge);
  }
  for (let k = 0; k < (detail >= 2 ? 8 : 4); k++) {
    const n = detail >= 2 ? 8 : 4,
      z = 44.2 - (11.2 * k) / n;
    box(out, 'wall', [-24.3, 0.47, z - 11.2 / n], [14.34, 0.55 + (1.14 * k) / n, z], stone);
  }
}
function tower(out, detail) {
  podium(out, detail);
  glassTower(out, detail);
  lattice(out, detail);
}
export const buildSkyline = (out) => tower(out, 0);
export const buildDistrict = (out) => tower(out, 1);
export const buildStreet = (out) => tower(out, 2);
export const buildCloseup = (out) => tower(out, 3);
