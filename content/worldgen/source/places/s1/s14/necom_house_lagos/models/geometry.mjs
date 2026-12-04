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
  box(out, 'base', [-20.52, -12.1, -8.854], [20.55, 0.18, 8.68], shade);
  box(out, 'panel', [-20.31, 0.12, -8.83], [20.42, 6.59, 8.27], sand);
  box(out, 'roof', [-20.43, 6.37, -8.85], [20.53, 6.8, 8.42], gray);

  box(out, 'base', [-20.43, -12.1, -53.46], [20.52, -9.08, -8.886], shade);
  box(out, 'panel', [-20.34, -9.1, -53.36], [20.44, -1.36, -21.2], sand);
  box(out, 'roof', [-20.47, -1.42, -53.55], [20.58, -1.03, -21.08], gray);
  box(out, 'panel', [-20.34, -9.1, -21.23], [20.44, 1.91, -8.883], sand);
  box(out, 'roof', [-20.47, 1.87, -21.25], [20.58, 2.26, -8.881], gray);
  box(out, 'base', [-20.43, -12.1, -65.02], [-6.20, -9.08, -53.23], shade);
  box(out, 'panel', [-20.34, -9.1, -64.96], [-6.29, -1.37, -53.12], sand);
  box(out, 'roof', [-20.47, -1.42, -65.05], [-6.19, -1.03, -53.07], gray);
  box(out, 'base', [-14.55, -0.1, 8.23], [-7.97, 0.24, 8.72], light);
  box(out, 'base', [-14.55, -0.1, 7.83], [-7.97, 0.42, 8.32], light);

  if (detail === 'skyline') return;
  const bays = detail === 'master' ? 12 : detail === 'street' ? 9 : 6;
  for (let i = 0; i < bays; i++) {
    const x = -19.46 + (i * 38.6) / bays;
    const width = 38.6 / bays - 0.48;
    face(out, 'glass', [
      [x, 0.53, 8.30], [x + width, 0.53, 8.30],
      [x + width, 5.4, 8.30], [x, 5.4, 8.30],
    ], glass[i % glass.length]);
    const z = -52.6 + (i * 42.2) / bays;
    const depth = 42.2 / bays - 0.46;
    for (const edge of [-20.38, 20.48]) {
      const window = [
        [edge, -7.94, z], [edge, -7.94, z + depth],
        [edge, -3.85, z + depth], [edge, -3.85, z],
      ];
      face(out, 'glass', edge < 0 ? window : window.toReversed(), glass[(i + 1) % glass.length]);
    }
  }
  box(out, 'panel', [-15.2, 4.67, 8.18], [-7.32, 5.08, 8.75], light);
  for (const x of [-14.83, -7.66]) {
    box(out, 'panel', [x - 0.16, 0.22, 8.48], [x + 0.16, 4.67, 8.72], sand);
  }
}

function facade(out, detail) {
  const height = 147.9;
  const y0 = 6.58;
  const x = 20.20,
    z = 8.37;
  box(out, 'panel', [-x, y0, -z], [x, height, z], sand);
  // The long side pairs two window groups around a broad concrete service strip.
  const sides = [
    { span: 2 * x, map: (u, y, d) => [u, y, z + d], split: true },
    { span: 2 * z, map: (u, y, d) => [x + d, y, -u], split: false },
    { span: 2 * x, map: (u, y, d) => [-u, y, -z - d], split: true },
    { span: 2 * z, map: (u, y, d) => [-x - d, y, u], split: false },
  ];
  const [rows, wideBays, narrowBays] = {
    master: [32, 11, 7],
    street: [24, 9, 6],
    district: [16, 7, 5],
    skyline: [8, 5, 3],
  }[detail];
  for (const [side, { span, map, split }] of sides.entries()) {
    const bins = split ? wideBays : narrowBays;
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
  box(out, 'panel', [-x + 0.72, height, -7.16], [-7.6, 150.84, 4.8], shade);
  box(out, 'panel', [2.07, height, -3.45], [7.88, 150.7, 2.86], sand);
}

function equipment(out, detail) {
  const center = [5.1, -0.22];
  const ring = (y, r) => radialRing(y, r, r, detail === 'skyline' ? 8 : 12, center);
  loft(out, 'mast', [ring(150.6, 0.94), ring(157.3, 0.58), ring(160.3, 0.16)], red);
  loft(out, 'trim', [ring(155.3, 2.14), ring(155.84, 2.14)], gray);
  loft(out, 'trim', [ring(157.31, 1.34), ring(157.61, 1.34)], light);
  if (detail === 'skyline') return;
  for (const [x, z] of [
    [3.72, -0.22],
    [6.43, -0.22],
    [5.10, -1.58],
    [5.10, 1.14],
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
export const buildStreet = (out) => necom(out, 'street');
export const buildDistrict = (out) => necom(out, 'district');
export const buildSkyline = (out) => necom(out, 'skyline');
