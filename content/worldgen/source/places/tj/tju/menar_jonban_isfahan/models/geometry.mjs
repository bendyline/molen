import {
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  brick: { graph: 'brick', slot: 'wall', roughness: 0.83 },
  stone: { graph: 'stone_limestone', slot: 'foundation', roughness: 0.87 },
  decorative: { graph: 'stone_limestone', slot: 'trim', roughness: 0.81 },
  crown: { graph: 'brick', slot: 'roof', roughness: 0.84 },
};
const brick = rgb('b69a70');
const wall = rgb('c4ac86');
const recess = rgb('725e51');
const stone = rgb('a9967e');
const blue = rgb('506b71');
const turquoise = rgb('5d9391');
const cornice = rgb('aa8d67');

function surface(out, slot, points, referenceNormal, color) {
  if (normalFor(...points.slice(0, 3)).reduce((sum, n, i) => sum + n * referenceNormal[i], 0) < 0)
    points = [...points].reverse();
  quad(out, slot, points, normalFor(...points.slice(0, 3)), color);
}

function arch(out, x, half, spring, rise, z, depth, top, detail) {
  const n = detail === 0 ? 7 : detail === 1 ? 11 : 21;
  const point = (i, z) => {
    const fraction = i / n;
    const horizontal = fraction * 2 - 1;
    const height = spring + rise * (1 - Math.pow(Math.abs(horizontal), 1.55));
    return [x + half * horizontal, height, z];
  };
  for (let i = 0; i < n; i++) {
    const a = point(i, z),
      b = point(i + 1, z);
    const aBack = point(i, z - depth),
      bBack = point(i + 1, z - depth);
    surface(out, 'brick', [a, b, [b[0], top, z], [a[0], top, z]], [0, 0, 1], brick);
    surface(out, 'brick', [a, aBack, bBack, b], [0, -1, 0], recess);
    if (detail > 0) {
      const dz = 0.018,
        dy = detail > 1 ? 0.18 : 0.12;
      surface(
        out,
        'decorative',
        [
          [a[0], a[1], z + dz],
          [b[0], b[1], z + dz],
          [b[0], b[1] + dy, z + dz],
          [a[0], a[1] + dy, z + dz],
        ],
        [0, 0, 1],
        cornice,
      );
    }
  }
}

function tower(out, x, z, detail) {
  const count = detail === 0 ? 8 : detail === 1 ? 12 : 24;
  const outer = (height, r) => radialRing(height, r, r, count, [x, z]);
  loft(
    out,
    'brick',
    [
      outer(9.7, 0.69),
      outer(10.19, 0.68),
      outer(10.41, 0.61),
      outer(15.41, 0.52),
      outer(15.73, 0.68),
      outer(16.0, 0.68),
    ],
    brick,
  );
  if (detail > 0) {
    for (const h of [10.92, 13.18, 15.39])
      loft(
        out,
        'decorative',
        [outer(h, 0.642 - (h - 11) * 0.022), outer(h + 0.095, 0.642 - (h - 11) * 0.022)],
        blue,
      );
    if (detail > 1) {
      for (let i = 0; i < 12; i++) {
        const a = (Math.PI * 2 * i) / 12,
          co = Math.cos(a),
          si = Math.sin(a);
        const at = (r, y, side = 0) => [x + co * r - si * side, y, z + si * r + co * side];
        for (const h of [11.38, 12.23, 13.52, 14.22]) {
          const r = 0.643 - (h - 11) * 0.023;
          const diamond = [at(r, h - 0.15), at(r, h, 0.118), at(r, h + 0.15), at(r, h, -0.118)];
          surface(out, 'decorative', diamond, [co, 0, si], i % 3 === 0 ? turquoise : blue);
        }
      }
    }
  }
  const skirt = outer(16.0, 0.7);
  const pillars = detail === 0 ? 4 : 8;
  for (let i = 0; i < pillars; i++) {
    const a = (Math.PI * 2 * i) / pillars;
    const px = x + Math.cos(a) * 0.526,
      pz = z + Math.sin(a) * 0.526;
    box(out, 'brick', [px - 0.083, 15.96, pz - 0.083], [px + 0.083, 16.97, pz + 0.083], wall);
  }
  loft(
    out,
    'crown',
    [outer(16.95, 0.68), outer(17.07, 0.69), outer(17.25, 0.53), outer(17.5, 0.042)],
    brick,
  );
  if (detail > 1) loft(out, 'decorative', [skirt, outer(16.12, 0.7)], cornice);
}

function build(out, detail) {
  box(out, 'stone', [-7.61, -1.95, -8.27], [7.61, 0.35, 8.27], stone);
  box(out, 'stone', [-2.2, -0.67, 8.22], [2.2, 0.24, 8.72], stone);
  box(out, 'stone', [-2.2, -0.67, 8.72], [2.2, 0.12, 9.24], stone);
  box(out, 'brick', [-7.55, 0.35, -8.12], [-4.89, 5.23, 8.00], wall);
  box(out, 'brick', [4.89, 0.35, -8.12], [7.55, 5.23, 8.00], wall);
  box(out, 'brick', [-4.9, 0.35, -8.12], [4.9, 6.58, -1.8], wall);
  box(out, 'brick', [-6.99, 0.35, -1.9], [-2.76, 9.76, 8.04], brick);
  box(out, 'brick', [2.76, 0.35, -1.9], [7.24, 9.76, 8.04], brick);
  box(out, 'brick', [-2.79, 9.32, -1.9], [2.79, 9.76, 8.04], brick);
  box(out, 'brick', [-2.79, 0.35, -1.91], [2.79, 9.32, -1.36], recess);
  arch(out, 0, 2.76, 4.78, 4.02, 8.036, 9.411, 9.34, detail);
  box(out, 'decorative', [-7.08, 9.72, -1.95], [7.35, 9.99, 8.15], wall);
  if (detail > 0) {
    for (const x of [-4.3, 4.3]) {
      box(out, 'decorative', [x - 0.17, 0.36, 8.04], [x + 0.17, 9.59, 8.10], cornice);
      box(out, 'decorative', [x - 0.37, 4.47, 8.052], [x + 0.37, 8.45, 8.094], wall);
    }
    for (const x of [-6.43, 6.43]) {
      const points = [
        [x - 0.77, 1.39, 8.06],
        [x + 0.77, 1.39, 8.06],
        [x + 0.77, 3.36, 8.06],
        [x, 4.36, 8.06],
        [x - 0.77, 3.36, 8.06],
      ];
      out.addConvexPolygon(
        'brick',
        'palette:#ffffff',
        points,
        [0, 0, 1],
        (p) => [p[0], p[1]],
        recess,
      );
    }
  }
  tower(out, -5.99, 6.59, detail);
  tower(out, 6.48, 6.72, detail);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
