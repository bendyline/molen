import {
  beam,
  loft,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, tube } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  concrete: { graph: 'concrete_boardformed', slot: 'foundation', roughness: 0.92, metallic: 0 },
  red: { graph: 'metal_painted', slot: 'trim', roughness: 0.72, metallic: 0.02 },
  white: { graph: 'metal_painted', slot: 'wall', roughness: 0.73, metallic: 0.02 },
  iron: { graph: 'metal_painted', slot: 'trim', roughness: 0.67, metallic: 0.15 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.26, metallic: 0.1 },
};

const red = [0.73, 0.24, 0.18];
const white = [0.92, 0.88, 0.77];
const wash = [0.86, 0.82, 0.72];
const iron = [0.25, 0.27, 0.24];
const glazing = [0.28, 0.44, 0.48];
const concrete = [0.66, 0.63, 0.56];

function ring(y, r, sides) {
  return Array.from({ length: sides }, (_, i) => {
    const t = (-2 * Math.PI * (i + 0.5)) / sides;
    return [r * Math.cos(t), y, r * Math.sin(t)];
  });
}

const drum = (out, material, lo, hi, r0, r1, sides, color) =>
  loft(out, material, [ring(lo, r0, sides), ring(hi, r1, sides)], color);

function lighthouse(out, detail) {
  const sides = [12, 20, 28][detail];
  drum(out, 'concrete', 0, 0.72, 4.12, 3.9, 8, concrete);
  drum(out, 'white', 0.72, 1.55, 3.51, 3.51, 8, wash);
  drum(out, 'white', 1.52, 1.91, 2.35, 2.3, sides, white);
  const profile = [
    [1.9, 2.06],
    [5.2, 1.93],
    [8.65, 1.81],
    [12.1, 1.7],
    [15.53, 1.57],
    [18.65, 1.46],
  ];
  for (let i = 0; i + 1 < profile.length; i++) {
    const [y0, r0] = profile[i];
    const [y1, r1] = profile[i + 1];
    drum(out, i % 2 ? 'white' : 'red', y0, y1, r0, r1, sides, i % 2 ? white : red);
  }
  drum(out, 'white', 18.63, 19.03, 1.5, 2.04, sides, white);
  drum(out, 'white', 19.03, 19.24, 2.06, 2.06, sides, wash);
  drum(out, 'white', 19.24, 19.54, 1.38, 1.32, sides, white);
  drum(out, 'glass', 19.54, 21.13, 1.26, 1.23, 10, glazing);
  drum(out, 'white', 21.1, 21.29, 1.37, 1.37, 10, white);
  drum(out, 'white', 21.29, 22.22, 1.37, 0.17, 10, white);
  tube(out, 'iron', [0, 22.16, 0], [0, 22.55, 0], 0.065, iron, 8);
  box(out, 'concrete', [-1.03, 0.94, 3.15], [1.03, 1.36, 10.7], concrete);
  for (const z of [4.6, 8.2]) {
    box(out, 'concrete', [-0.76, 0, z - 0.21], [0.76, 1.02, z + 0.21], concrete);
  }
  if (detail) {
    box(out, 'iron', [-0.4, 1.52, 1.97], [0.4, 3.06, 2.17], iron);
    box(out, 'white', [-0.48, 3.02, 2], [0.48, 3.17, 2.2], white);
    for (const y of [6.59, 10.02, 13.48, 16.75]) {
      const z = 2.09 - y * 0.035;
      box(out, 'white', [-0.23, y, z - 0.04], [0.23, y + 0.68, z + 0.09], white);
      box(out, 'glass', [-0.15, y + 0.12, z + 0.085], [0.15, y + 0.56, z + 0.12], glazing);
    }
    for (const x of [-1, 1]) {
      for (const z of [3.8, 5.9, 8, 10.4]) {
        box(out, 'white', [x - 0.065, 1.32, z - 0.065], [x + 0.065, 2.1, z + 0.065], wash);
      }
      box(out, 'white', [x - 0.042, 2.04, 3.77], [x + 0.042, 2.12, 10.47], white);
    }
  }
  const posts = detail === 2 ? 20 : 10;
  for (let i = 0; i < posts; i++) {
    const p = (angle, radius, y) => [radius * Math.cos(angle), y, radius * Math.sin(angle)];
    const t = (i / posts) * Math.PI * 2;
    const next = ((i + 1) / posts) * Math.PI * 2;
    beam(out, 'white', p(t, 1.97, 19.14), p(t, 1.97, 19.91), 0.052, 0.052, white);
    beam(out, 'white', p(t, 1.97, 19.91), p(next, 1.97, 19.91), 0.057, 0.055, white);
    if (detail && i % (posts / 10) === 0) {
      beam(out, 'white', p(t, 1.27, 19.51), p(t, 1.25, 21.15), 0.085, 0.085, white);
    }
  }
}

export const buildSkyline = (out) => lighthouse(out, 0);
export const buildDistrict = (out) => lighthouse(out, 1);
export const buildMaster = (out) => lighthouse(out, 2);
