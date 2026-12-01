/** The curved Madureira performance hall, blue lobby and low flanking annexes. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import {
  beamPath,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.94, metallic: 0 },
  wall: { slot: 'wall', graph: 'concrete_panel', roughness: 0.82, metallic: 0 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.8, metallic: 0 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.58, metallic: 0.14 },
  blue: {
    slot: 'wall',
    localRef: 'palette:#4c779b',
    name: 'blue entrance panels',
    roughness: 0.82,
    metallic: 0,
  },
  shade: {
    slot: 'window',
    localRef: 'palette:#536468',
    name: 'shadowed open stage and foyer',
    roughness: 0.68,
    metallic: 0,
  },
  planted: {
    slot: 'foundation',
    localRef: 'palette:#698357',
    name: 'terrace planters',
    roughness: 0.95,
    metallic: 0,
  },
};
const gray = [0.55, 0.55, 0.52];
const white = [0.73, 0.74, 0.68];
const pale = [0.66, 0.68, 0.64];
const navy = [0.24, 0.39, 0.54];
const skyBlue = [0.26, 0.48, 0.65];
const dark = [0.17, 0.21, 0.23];
const growth = [0.33, 0.4, 0.27];

function face(out, slot, p, c, reverse = false) {
  const q = reverse ? [...p].reverse() : p;
  quad(out, slot, q, normalFor(...q.slice(0, 3)), c);
}

function footing(out, detail) {
  box(out, 'base', [-31.9, 0, -22.9], [31.9, 0.46, 27.4], gray);
  box(out, 'base', [-23.6, 0.43, 19.1], [23.6, 0.87, 26.7], gray);
  box(out, 'base', [-17.8, 0.42, 25.8], [17.8, 0.445, 31.4], pale);
  const steps = detail === 'master' ? 5 : detail === 'district' ? 4 : 2;
  for (let i = 0; i < steps; i++) {
    const rise = 0.43 + (0.52 * i) / steps;
    const rear = 30.8 - (1.91 * i) / steps;
    box(out, 'base', [-12.2, 0.4, 25.62], [12.2, rise + 0.085, rear], pale);
  }
  if (detail === 'skyline') return;
  for (const x of [-27.5, 20.1]) {
    box(out, 'wall', [x, 0.44, 23.5], [x + 7.25, 0.94, 28.8], gray);
    box(out, 'planted', [x + 0.3, 0.93, 23.81], [x + 6.95, 0.99, 28.52], growth);
  }
}

function dome(x, z) {
  return 6.83 + 6.6 * (1 - (x / 24.7) * (x / 24.7)) + 0.55 * Math.cos((z / 21) * Math.PI * 0.55);
}

function cover(out, detail) {
  const n = { master: 44, district: 22, skyline: 10 }[detail];
  const z0 = -20.5,
    z1 = 20.43;
  for (let i = 0; i < n; i++) {
    const x0 = -24.7 + (49.4 * i) / n,
      x1 = -24.7 + (49.4 * (i + 1)) / n;
    const point = (x, z) => [x, dome(x, z), z];
    const a = point(x0, z0),
      b = point(x0, z1),
      c = point(x1, z1),
      d = point(x1, z0);
    face(out, 'roof', [a, b, c, d], white);
    const down = ([x, y, z]) => [x, y - 0.39, z];
    face(out, 'trim', [down(b), down(c), c, b], pale);
    face(out, 'trim', [down(d), down(a), a, d], pale);
    if (detail !== 'skyline') face(out, 'roof', [a, b, c, d].map(down), pale, true);
    const top0 = [x0, dome(x0, 19.67) - 0.54, 19.67];
    const top1 = [x1, dome(x1, 19.67) - 0.54, 19.67];
    face(
      out,
      i / n > 0.19 && i / n < 0.81 ? 'blue' : 'wall',
      [[x0, 5.45, 19.67], [x1, 5.45, 19.67], top1, top0],
      i % 5 === 0 ? skyBlue : navy,
    );
    const end0 = [x0, dome(x0, -19.71) - 0.45, -19.71];
    const end1 = [x1, dome(x1, -19.71) - 0.45, -19.71];
    face(out, 'wall', [[x0, 2.08, -19.71], end0, end1, [x1, 2.08, -19.71]], pale);
  }
  if (detail === 'skyline') return;
  for (const z of [-13, -4.4, 4.2, 12.8, 18.1]) {
    const points = Array.from({ length: 17 }, (_, i) => {
      const x = -24.57 + i * (49.14 / 16);
      return [x, dome(x, z) + 0.11, z];
    });
    beamPath(out, 'trim', points, 0.08, 0.13, pale);
  }
}

function theatre(out, detail) {
  box(out, 'wall', [-23.4, 0.44, -19.72], [23.4, 5.61, 19.6], gray);
  box(out, 'wall', [-23.65, 4.92, -19.75], [-23.31, 7.33, 19.7], gray);
  box(out, 'wall', [23.31, 4.92, -19.75], [23.65, 7.33, 19.7], gray);
  box(out, 'blue', [-17, 0.61, 19.45], [-9.63, 5.45, 20.63], navy);
  box(out, 'blue', [9.63, 0.61, 19.45], [17, 5.45, 20.63], navy);
  box(out, 'blue', [-9.63, 4.75, 19.45], [9.63, 5.45, 20.63], navy);
  box(out, 'shade', [-9.63, 0.69, 19.62], [9.63, 4.75, 19.71], dark);
  box(out, 'trim', [-12.1, 4.75, 20.31], [12.1, 5.06, 22.05], pale);
  for (const side of [-1, 1]) {
    const x = side * 27;
    box(out, 'wall', [x - 4.35, 0.45, -13.2], [x + 4.35, 3.88, 14.8], pale);
    box(out, 'roof', [x - 4.68, 3.82, -13.55], [x + 4.68, 4.18, 15.12], white);
    if (detail === 'skyline') continue;
    box(out, 'blue', [x - 3.9, 0.73, 14.8], [x + 3.9, 3.27, 14.93], navy);
    box(out, 'shade', [x - 2.8, 0.72, 14.9], [x + 2.0, 2.89, 15.04], dark);
  }
  if (detail === 'skyline') return;
  for (const x of [-9.65, -4.8, 0, 4.8, 9.65])
    box(out, 'trim', [x - 0.072, 0.69, 19.72], [x + 0.072, 4.81, 19.82], pale);
  const n = detail === 'master' ? 7 : 4;
  for (const s of [-1, 1])
    for (let i = 0; i < n; i++) {
      const x = s * 23.47;
      const z = -17.7 + (i * 34) / n;
      box(out, 'shade', [x - 0.065, 1.18, z], [x + 0.065, 4.27, z + (34 / n) * 0.48], dark);
    }
}

function arena(out, detail) {
  footing(out, detail);
  theatre(out, detail);
  cover(out, detail);
}
export const buildModel = (out) => arena(out, 'master');
export const buildDistrict = (out) => arena(out, 'district');
export const buildSkyline = (out) => arena(out, 'skyline');
