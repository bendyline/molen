/** Lagos Marina concrete communications tower and rooftop beacon. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import {
  beam,
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.93, metallic: 0 },
  panel: { slot: 'wall', graph: 'concrete_panel', roughness: 0.83, metallic: 0 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.59, metallic: 0.13 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.85, metallic: 0 },
  glass: {
    slot: 'window',
    localRef: 'palette:#6d8080',
    name: 'shaded repetitive office windows',
    roughness: 0.34,
    metallic: 0.11,
  },
  mast: {
    slot: 'trim',
    localRef: 'palette:#a2705f',
    name: 'weathered communications mast paint',
    roughness: 0.71,
    metallic: 0.18,
  },
};
const sand = [0.68, 0.65, 0.57];
const light = [0.74, 0.71, 0.62];
const shade = [0.53, 0.5, 0.45];
const glass = [
  [0.25, 0.31, 0.32],
  [0.31, 0.35, 0.34],
  [0.23, 0.29, 0.29],
];
const gray = [0.47, 0.48, 0.44];
const red = [0.52, 0.26, 0.2];

function face(out, slot, points, color) {
  quad(out, slot, points, normalFor(...points.slice(0, 3)), color);
}

function lobby(out, detail) {
  box(out, 'base', [-26, 0, -36], [28, 0.58, 18.2], shade);
  box(out, 'panel', [-24.5, 0.57, -35.4], [26.9, 6.5, 15.9], sand);
  box(out, 'panel', [-15.1, 0.56, 15.3], [15.1, 5.12, 17.0], light);
  box(out, 'roof', [-24.87, 6.4, -35.83], [27.19, 6.81, 16.34], gray);
  box(out, 'panel', [-22, 6.8, -33], [25.4, 10.83, -15.62], sand);
  box(out, 'roof', [-22.16, 10.82, -33.3], [25.69, 11.11, -15.3], gray);
  if (detail === 'skyline') return;
  const n = detail === 'master' ? 10 : 5;
  for (let i = 0; i < n; i++) {
    const x = -23 + (i * 47) / n;
    const w = 47 / n - 0.5;
    face(
      out,
      'glass',
      [
        [x, 1.37, 15.94],
        [x + w, 1.37, 15.94],
        [x + w, 5.53, 15.94],
        [x, 5.53, 15.94],
      ],
      glass[i % glass.length],
    );
    face(
      out,
      'glass',
      [
        [x + w, 1.37, -35.44],
        [x, 1.37, -35.44],
        [x, 5.33, -35.44],
        [x + w, 5.33, -35.44],
      ],
      glass[(i + 1) % glass.length],
    );
  }
  box(out, 'panel', [-9.83, 4.68, 15.95], [9.83, 5.17, 20.07], light);
  for (const x of [-8.9, 8.9])
    box(out, 'panel', [x - 0.22, 0.48, 19.61], [x + 0.22, 4.68, 20.08], sand);
}

function facade(out, detail) {
  const height = 147.9;
  const y0 = 6.58;
  const x = 15.85,
    z = 10.1;
  box(out, 'panel', [-x, y0, -z], [x, height, z], sand);
  // The long side pairs two window groups around a broad concrete service strip.
  const sides = [
    { span: 2 * x, map: (u, y, d) => [u, y, z + d], split: true },
    { span: 2 * z, map: (u, y, d) => [x + d, y, -u], split: false },
    { span: 2 * x, map: (u, y, d) => [-u, y, -z - d], split: true },
    { span: 2 * z, map: (u, y, d) => [-x - d, y, u], split: false },
  ];
  for (const [side, { span, map, split }] of sides.entries()) {
    const rows = detail === 'master' ? 32 : detail === 'district' ? 16 : 8;
    const bins = split
      ? detail === 'master'
        ? 11
        : detail === 'district'
          ? 7
          : 5
      : detail === 'master'
        ? 7
        : detail === 'district'
          ? 5
          : 3;
    const h = (height - y0 - 4.7) / rows;
    for (let j = 0; j < rows; j++) {
      const y = y0 + 0.57 + j * h;
      for (let i = 0; i < bins; i++) {
        if (split && i === Math.trunc(bins / 2)) continue;
        const unit = (span * 0.92) / bins,
          u = span * -0.46 + i * unit + 0.31,
          v = u + unit - 0.57;
        const t = [
          map(u, y, 0.04),
          map(v, y, 0.04),
          map(v, y + h * 0.54, 0.04),
          map(u, y + h * 0.54, 0.04),
        ];
        face(out, 'glass', t, glass[(j + 2 * i + side) % glass.length]);
        if (detail === 'master' && j % 2 === 0) {
          const middle = (u + v) * 0.5;
          face(
            out,
            'trim',
            [
              map(middle, y, 0.078),
              map(middle + 0.068, y, 0.078),
              map(middle + 0.068, y + h * 0.54, 0.078),
              map(middle, y + h * 0.54, 0.078),
            ],
            gray,
          );
        }
      }
    }
    for (const u of [-span * 0.49, span * 0.47]) {
      face(
        out,
        'panel',
        [
          map(u, y0, 0.13),
          map(u + span * 0.022, y0, 0.13),
          map(u + span * 0.022, height - 0.3, 0.13),
          map(u, height - 0.3, 0.13),
        ],
        light,
      );
    }
  }
  box(out, 'panel', [-x - 0.36, height - 0.45, -z - 0.38], [x + 0.36, height, z + 0.38], light);
  box(out, 'roof', [-x + 0.4, height - 0.07, -z + 0.4], [x - 0.4, height + 0.12, z - 0.4], gray);
  box(out, 'panel', [-x + 0.7, height, -8.92], [-5.7, 150.84, 5.6], shade);
  box(out, 'panel', [0.2, height, -7.83], [7.45, 149.68, -2.15], sand);
}

function equipment(out, detail) {
  const center = [-10.1, -3.55];
  const ring = (y, r) => radialRing(y, r, r, detail === 'skyline' ? 8 : 12, center);
  loft(out, 'mast', [ring(150.6, 0.94), ring(157.3, 0.58), ring(160.3, 0.16)], red);
  loft(out, 'trim', [ring(155.3, 2.14), ring(155.84, 2.14)], gray);
  loft(out, 'trim', [ring(157.31, 1.34), ring(157.61, 1.34)], light);
  if (detail === 'skyline') return;
  for (const [x, z] of [
    [-11.48, -3.55],
    [-8.77, -3.55],
    [-10.1, -4.91],
    [-10.1, -2.19],
  ]) {
    beam(out, 'trim', [x, 155.64, z], [x, 158.65, z], 0.19, 0.19, light);
  }
  box(out, 'trim', [-14.9, 150.65, 3.2], [-14.7, 154.2, 3.4], gray);
  box(out, 'trim', [7.65, 148.02, 5.7], [7.85, 151.8, 5.9], gray);
}

function necom(out, detail) {
  lobby(out, detail);
  facade(out, detail);
  equipment(out, detail);
}
export const buildModel = (out) => necom(out, 'master');
export const buildDistrict = (out) => necom(out, 'district');
export const buildSkyline = (out) => necom(out, 'skyline');
