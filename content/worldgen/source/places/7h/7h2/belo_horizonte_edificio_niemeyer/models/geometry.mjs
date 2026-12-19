/** Praça da Liberdade's wavy residential tower, with continuous pale brises. */
import {
  beam,
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  white: { slot: 'wall', graph: 'concrete_plain', roughness: 0.83 },
  deck: { slot: 'wall', graph: 'concrete_plain', roughness: 0.88 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.68 },
  glass: {
    slot: 'window',
    localRef: 'palette:#64787b',
    name: 'Recessed residential glass',
    roughness: 0.46,
  },
};
const white = rgb('dedcd1'),
  ivory = rgb('cecfc4'),
  deck = rgb('b7b8ae'),
  dark = rgb('566568');
const glass = rgb('667879'),
  shadow = rgb('74817e'),
  trim = rgb('a8aeaa');
function ring(y, scale, steps, center = [0, 0]) {
  return Array.from({ length: steps }, (_, i) => {
    const a = (-i * 2 * Math.PI) / steps;
    const r =
      1 +
      0.16 * Math.cos(3 * a - 0.95) +
      0.075 * Math.cos(5 * a + 1.1) -
      0.058 * Math.cos(2 * a + 1);
    return [
      center[0] + Math.cos(a) * 16.95 * r * scale,
      y,
      center[1] + Math.sin(a) * 14.7 * r * scale,
    ];
  });
}
function ribbon(out, y, h, scale, n, slot, c) {
  loft(out, slot, [ring(y, scale, n), ring(y + h, scale, n)], c, { cap: false });
}
function terrace(out, y, scale, n) {
  const outer = ring(y, scale, n),
    inner = ring(y, 0.83, n);
  for (let i = 0; i < n; i++) {
    const k = (i + 1) % n;
    const points = [outer[i], outer[k], inner[k], inner[i]];
    quad(out, 'deck', points, normalFor(...points), deck);
  }
}
function core(out, detail) {
  const n = [12, 26, 44, 58][detail];
  loft(out, 'white', [ring(-0.11, 0.96, n), ring(0.23, 0.96, n)], deck);
  box(out, 'deck', [-4.5, 0.18, -4.1], [4.3, 4.75, 2.7], deck);
  ribbon(out, 4.16, 36.96, 0.84, n, 'glass', glass);
  const top = ring(42.3, 0.96, n);
  loft(out, 'white', [ring(40.89, 0.89, n), ring(41.46, 1.0, n), ring(42.12, 1.0, n), top], white);
  for (let j = 0; j < 11; j++) {
    const y = 4.05 + j * 3.32;
    if (detail === 0) {
      ribbon(out, y, 0.78, 1, n, 'white', white);
      terrace(out, y + 0.31, 1, n);
      continue;
    }
    ribbon(out, y, 0.26, 1, n, 'white', white);
    ribbon(out, y + 0.27, detail === 0 ? 0.49 : 0.56, 0.996, n, 'white', ivory);
    terrace(out, y + 0.31, 1, n);
    if (!detail) continue;
    const back = ring(y + 0.82, 0.846, n),
      ahead = ring(y + 3.03, 0.846, n);
    const stride = detail === 1 ? 3 : detail === 2 ? 2 : 1;
    for (let i = 0; i < n; i += stride) {
      const a = back[i],
        b = ahead[i];
      beam(out, 'trim', a, b, 0.105, 0.094, i % 4 === 0 ? trim : shadow);
    }
    if (detail > 1) {
      const rail = ring(y + 0.97, 0.972, n);
      for (let i = 0; i < n; i += 2)
        beam(out, 'trim', rail[i], rail[(i + 2) % n], 0.077, 0.071, trim);
    }
    if (detail === 3) {
      const around = ring(y + 0.84, 0.981, n);
      for (let i = j % 2; i < n; i += 3) {
        const [x, h, z] = around[i];
        beam(out, 'trim', [x, h, z], [x, h + 0.16, z], 0.067, 0.071, trim);
      }
    }
  }
  const supports = [
    [-10, 0],
    [-6.8, 6.2],
    [0, 8.8],
    [8.5, 5.9],
    [10.8, -1.2],
    [6.5, -7.2],
    [-1.6, -8.5],
    [-8.5, -5.7],
  ];
  for (const [x, z] of supports) {
    loft(
      out,
      'white',
      [
        radialRing(0.18, 0.52, 0.52, detail ? 12 : 8, [x, z]),
        radialRing(4.38, 0.42, 0.42, detail ? 12 : 8, [x, z]),
      ],
      ivory,
    );
  }
  if (detail > 0) box(out, 'glass', [-1.58, 0.24, 2.65], [2.1, 3.08, 2.77], dark);
}
export const buildSkyline = outward((out) => core(out, 0), { maxTriangles: 1000 });
export const buildDistrict = outward((out) => core(out, 1), { maxTriangles: 4000 });
export const buildStreet = outward((out) => core(out, 2));
export const buildCloseup = outward((out) => core(out, 3));
