/** The slim Porta Volta gables and diagonal concrete frames. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import {
  beamPath,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
export const surfaces = {
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.89, metallic: 0 },
  concrete: { slot: 'wall', graph: 'concrete_panel', roughness: 0.8, metallic: 0 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.62, metallic: 0.16 },
  roof: { slot: 'roof', graph: 'metal_stainless_beadblasted', roughness: 0.62, metallic: 0.14 },
  glass: {
    slot: 'window',
    localRef: 'palette:#6c8083',
    name: 'Porta Volta curtain wall',
    roughness: 0.33,
    metallic: 0.14,
  },
  door: {
    slot: 'door',
    localRef: 'palette:#525e59',
    name: 'Viale Pasubio entries',
    roughness: 0.63,
    metallic: 0.12,
  },
};
const stone = [0.65, 0.64, 0.59],
  dark = [0.34, 0.39, 0.4],
  concrete = [0.66, 0.66, 0.61],
  lighter = [0.75, 0.74, 0.67];
const glass = [
  [0.29, 0.38, 0.4],
  [0.32, 0.42, 0.43],
  [0.34, 0.45, 0.46],
  [0.36, 0.46, 0.46],
];
function face(out, s, p, c) {
  quad(out, s, p, normalFor(...p.slice(0, 3)), c);
}
function building(out, a, b, tier) {
  const half = 10.56,
    eave = 19.35,
    high = 31.82;
  const outer = (x) => [
    [x, 0.75, -half],
    [x, eave, -half],
    [x, high, 0],
    [x, eave, half],
    [x, 0.75, half],
  ];
  const frame = (x) => [
    [x - 2.0, 0.64, -half - 0.18],
    [x + 0.4, eave, -half - 0.23],
    [x + 0.62, high, 0],
    [x + 0.4, eave, half + 0.23],
    [x - 2.0, 0.64, half + 0.18],
  ];
  const n = Math.round((b - a) / (tier === 2 ? 3.63 : tier === 1 ? 5.8 : 15.3));
  const step = (b - a) / n;
  box(out, 'base', [a, 0, -half - 0.63], [b, 0.74, half + 0.63], stone);
  for (let k = 0; k < n; k++) {
    const x = a + k * step,
      z = x + step;
    const left = outer(x),
      right = outer(z);
    for (let faceIndex = 0; faceIndex < 4; faceIndex++) {
      const p = [left[faceIndex], right[faceIndex], right[faceIndex + 1], left[faceIndex + 1]];
      face(out, 'glass', p.reverse(), glass[(k * 3 + faceIndex) % glass.length]);
    }
    if (tier === 2)
      for (const side of [-1, 1]) {
        for (const y of [5.2, 9.45, 13.69, 17.85]) {
          const zz = side * (half + 0.025);
          const p = [
            [x, y, zz],
            [z, y, zz],
            [z, y + 0.22, zz],
            [x, y + 0.22, zz],
          ];
          face(out, 'trim', side === 1 ? p : p.reverse(), dark);
        }
      }
  }
  for (let k = 0; k <= n; k++) {
    const x = a + k * step;
    beamPath(out, 'concrete', frame(x), tier === 0 ? 0.47 : 0.41, 0.62, k % 2 ? concrete : lighter);
  }
  for (const [x, start] of [
    [a, true],
    [b, false],
  ]) {
    const side = start ? -1 : 1,
      z = side * 0.07 + x;
    const p = outer(z);
    const end = start ? p : [...p].reverse();
    out.addConvexPolygon(
      'glass',
      'palette:#ffffff',
      end,
      [side, 0, 0],
      (p) => [p[2], p[1]],
      glass[1],
    );
    if (tier !== 0)
      for (const y of [5.2, 9.45, 13.69, 17.85]) {
        const a = half - 0.28;
        box(out, 'trim', [z - 0.09, y, -a], [z + 0.09, y + 0.28, a], dark);
      }
  }
  if (tier !== 0) {
    for (const x of [a + (b - a) * 0.23, b - (b - a) * 0.19]) {
      box(out, 'door', [x - 2.5, 0.73, half + 0.03], [x + 2.5, 4.64, half + 0.17], dark);
      box(out, 'concrete', [x - 3.2, 4.49, half + 0.01], [x + 3.2, 4.69, half + 0.99], concrete);
    }
  }
}
function complex(out, tier) {
  box(out, 'base', [-97, 0, -15.9], [97, 0.28, 14.5], stone);
  building(out, -94, 32.3, tier);
  building(out, 38.8, 94, tier);
}
export const buildModel = (out) => complex(out, 2);
export const buildDistrict = (out) => complex(out, 1);
export const buildSkyline = (out) => complex(out, 0);
