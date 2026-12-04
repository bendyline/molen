/** Ochre cultural pavilion, raised terrace and pirogue-derived perimeter. */
import {
  beam,
  loft,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
export const surfaces = {
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.89 },
  wall: { slot: 'wall', graph: 'stucco', roughness: 0.81 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.86 },
  frame: { slot: 'trim', graph: 'metal_painted', roughness: 0.66 },
  glass: {
    slot: 'window',
    localRef: 'palette:#5e7a7c',
    name: 'Recessed cultural center glazing',
    roughness: 0.43,
  },
};
const yellow = rgb('c89a4d'),
  pale = rgb('d6a153'),
  gold = rgb('c59749');
const wall = rgb('b17d41'),
  concrete = rgb('b6ae9a'),
  roof = rgb('9a8b78');
const dark = rgb('50686a'),
  glass = rgb('687a77'),
  trim = rgb('93988c');

function edge(x) {
  const ratio = Math.min(1, Math.abs(x) / 32);
  return 12.6 * Math.sqrt(Math.max(0.025, 1 - ratio * ratio));
}

function ring(y, w, d, taper, n) {
  return Array.from({ length: n }, (_, i) => {
    const a = (-2 * Math.PI * i) / n;
    const c = Math.cos(a),
      s = Math.sin(a);
    return [
      w * c,
      y + taper * Math.pow(Math.abs(c), 4),
      d * Math.sign(s) * Math.pow(Math.abs(s), 0.87),
    ];
  });
}

function shell(out, detail) {
  const n = [14, 22, 30, 38][detail];
  loft(out, 'base', [ring(-2, 29.2, 12.2, 0, n), ring(1.71, 31.02, 13.2, 0, n)], concrete);
  loft(out, 'wall', [ring(1.69, 29.35, 11.24, 0, n), ring(4.23, 30.84, 12.15, 0.6, n)], wall);
  loft(out, 'glass', [ring(3.86, 29.25, 11.17, 0.3, n), ring(13.62, 30.07, 11.44, 0.64, n)], glass);
  loft(out, 'wall', [ring(12.84, 30.85, 12.73, 1.16, n), ring(15.6, 32, 13.71, 1.6, n)], yellow);
  loft(out, 'roof', [ring(15.58, 32.08, 13.82, 1.6, n), ring(16.1, 31.71, 13.6, 1.8, n)], roof);

  const step = [6.8, 4.8, 4.1, 3.63][detail];
  for (const side of [-1, 1]) {
    for (let x = -26; x <= 26; x += step) {
      const z = side * edge(x);
      const foot = [x, 1.73, z - 0.11 * side];
      const top = [x * 0.99, 13.93 + 0.75 * Math.pow(Math.abs(x) / 28, 2), z + 0.42 * side];
      beam(out, 'wall', foot, top, 0.68, 0.72, pale);
      if (detail >= 2)
        beam(out, 'wall', [x - 0.45, 12.4, z], [top[0] + 0.08, top[1], top[2]], 0.18, 0.3, gold);
    }
    if (detail >= 1) {
      for (let x = -23; x <= 23; x += 5.45) {
        const z = side * edge(x) * 0.9;
        box(out, 'frame', [x - 0.056, 4.28, z - 0.055], [x + 0.056, 13.45, z + 0.056], trim);
      }
    }
  }
  box(out, 'glass', [-5.36, 1.72, 11.24], [5.35, 7.74, 12.97], dark);
  box(out, 'wall', [-5.88, 7.57, 11.63], [5.87, 8.3, 14.08], yellow);
}

function approach(out, detail) {
  const n = [3, 5, 7, 9][detail];
  for (let i = 0; i < n; i++) {
    const f = i / n;
    box(out, 'base', [-7.46, -0.3, 12.2], [7.37, 0.1 + 1.76 * f, 18.05 - 3.84 * f], concrete);
  }
  const a = [-9.7, 0.42, 18.96],
    b = [-4.51, 1.69, 13.36];
  beam(out, 'base', a, b, 2.86, 0.43, concrete);
  if (detail > 0) {
    for (const z of [-1.29, 1.29]) {
      beam(
        out,
        'frame',
        [a[0] + z, a[1] + 0.72, a[2]],
        [b[0] + z, b[1] + 0.74, b[2]],
        0.08,
        0.08,
        trim,
      );
    }
    for (const z of [0, 0.25, 0.5, 0.75, 1]) {
      const x = a[0] + (b[0] - a[0]) * z,
        y = a[1] + (b[1] - a[1]) * z,
        w = a[2] + (b[2] - a[2]) * z;
      beam(out, 'frame', [x - 1.25, y, w], [x - 1.25, y + 0.76, w], 0.07, 0.07, trim);
    }
  }
}
function build(out, detail) {
  shell(out, detail);
  approach(out, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
