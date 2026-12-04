/** Main indoor arena at Jinjiang Second Sports Center and its local raised concourse. */
import {
  beam,
  loft,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'metal_painted', metallic: 0.2, roughness: 0.68 },
  trim: { slot: 'trim', graph: 'metal_painted', metallic: 0.27, roughness: 0.64 },
  roof: { slot: 'roof', graph: 'membrane', metallic: 0, roughness: 0.76 },
  glazing: { slot: 'window', localRef: 'palette:#ffffff', metallic: 0.17, roughness: 0.38 },
  base: { slot: 'foundation', graph: 'concrete_plain', metallic: 0, roughness: 0.85 },
};

const rail = rgb('a2aaa8');
const silver = rgb('c7c9c4');
const pale = rgb('d0d0c5');
const cloud = rgb('bfc6c4');
const glass = rgb('64757b');
const stone = rgb('aaa99c');
const grey = rgb('7e8b8e');

const ring = (n, y, sx, sz, x = 0, z = 0) => radialRing(y, sx, sz, n, [x, z]);
const shape = (out, slot, n, stations, tint, cap = true) =>
  loft(
    out,
    slot,
    stations.map(([y, x, z, cx, cz]) => ring(n, y, x, z, cx, cz)),
    tint,
    { cap },
  );

function suite(out, detail) {
  const n = detail.sides;
  shape(
    out,
    'base',
    n,
    [
      [0, 104.1, 80.1, 3, 1.5],
      [0.4, 104.1, 80.1, 3, 1.5],
      [4.2, 102.4, 79.4, 4.4, 0.3],
      [5.75, 97.8, 75.15, 3.6, 0.55],
    ],
    stone,
  );
  shape(
    out,
    'glazing',
    n,
    [
      [4.65, 91.5, 70.3],
      [12.72, 94.9, 72.72],
      [21, 95.8, 73.5],
    ],
    glass,
  );
  const strips = [
    [12.6, 13.69, 94.7, 72.7],
    [17.4, 18.84, 96.4, 74.12],
    [22.25, 24.21, 97.5, 75.0],
    [27.1, 28.82, 95.7, 73.9],
    [30.75, 31.66, 92, 71.05],
  ];
  for (const [i, [y0, y1, sx, sz]] of strips.entries()) {
    const lighten = i % 2 ? pale : silver;
    shape(
      out,
      'wall',
      n,
      [
        [y0, sx - 0.72, sz - 0.6],
        [y0 + 0.31, sx, sz],
        [y1, sx - 0.2, sz - 0.22],
      ],
      lighten,
      false,
    );
    if (detail.rail)
      shape(
        out,
        'trim',
        n,
        [
          [y1 + 0.02, sx - 0.23, sz - 0.26],
          [y1 + 0.15, sx - 0.32, sz - 0.33],
        ],
        rail,
        false,
      );
  }
  shape(
    out,
    'glazing',
    n,
    [
      [19.2, 95.5, 73.25],
      [24.7, 96.32, 74.1],
      [31.04, 91.8, 70.65],
    ],
    grey,
  );
  if (!detail.rail) return;
  for (let i = 0; i < n; i++) {
    const a = (-2 * Math.PI * i) / n;
    const p = (y, x, z) => [x * Math.cos(a), y, z * Math.sin(a)];
    beam(out, 'trim', p(5.72, 91.97, 70.74), p(12.72, 95.1, 72.84), 0.12, 0.11, grey);
    if (detail.rail > 1)
      beam(out, 'trim', p(12.72, 95.1, 72.84), p(21.8, 96.36, 73.77), 0.1, 0.12, grey);
  }
}

function crown(out, detail) {
  const n = detail.sides;
  const contour = [
    [29.7, 92.74, 72.24],
    [32.66, 90.73, 69.8],
    [35.58, 82.38, 62.5],
    [37.85, 68.42, 49.8],
    [39.61, 49.2, 35.94],
    [40.56, 28.6, 19.38],
    [41.22, 8.65, 5.8],
  ];
  const rings = detail.sides <= 16 ? contour.filter((_, i) => [0, 2, 4, 6].includes(i)) : contour;
  shape(out, 'roof', n, rings, silver, false);
  shape(
    out,
    'roof',
    n >= 20 ? 20 : n,
    [
      [40.89, 9.7, 6.3],
      [41.22, 8.65, 5.8],
    ],
    pale,
  );
  if (detail.rail)
    for (const [y, x, z] of contour.slice(2, -1)) {
      shape(
        out,
        'trim',
        n,
        [
          [y - 0.014, x + 0.21, z + 0.2],
          [y + 0.1, x + 0.05, z + 0.06],
        ],
        cloud,
        false,
      );
    }
}

function approach(out, detail) {
  for (const [x, z, edge] of [
    [-18, 74.1, 91.2],
    [45.2, 61.1, 76.0],
  ]) {
    for (let i = 0; i < detail.steps; i++) {
      const t = i / detail.steps;
      box(
        out,
        'base',
        [x - 10.8, 0, z],
        [x + 10.8, 0.24 + 5.59 * t, edge - (edge - z) * 0.89 * t],
        stone,
      );
    }
  }
  if (!detail.rail) return;
  for (const x of [-28.7, -7.2, 34.5, 55.9]) {
    const q = x < 0 ? [80.4, 88.9] : [67.3, 74.5];
    beam(out, 'trim', [x, 5.29, q[0]], [x, 1.88, q[1]], 0.13, 0.11, rail);
  }
}

function build(out, detail) {
  suite(out, detail);
  crown(out, detail);
  approach(out, detail);
}

export const buildSkyline = (out) => build(out, { sides: 15, rail: 0, steps: 2 });
export const buildDistrict = (out) => build(out, { sides: 31, rail: 1, steps: 5 });
export const buildStreet = (out) => build(out, { sides: 64, rail: 2, steps: 10 });
export const buildCloseup = (out) => build(out, { sides: 112, rail: 2, steps: 18 });
