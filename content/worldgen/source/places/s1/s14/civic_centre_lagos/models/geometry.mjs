/** Victoria Island's waterfront event hall, with flared floors and the flying steel truss. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import {
  beam,
  beamPath,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.93, metallic: 0 },
  stone: { slot: 'wall', graph: 'concrete_panel', roughness: 0.83, metallic: 0 },
  fin: { slot: 'wall', graph: 'concrete_boardformed', roughness: 0.87, metallic: 0 },
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.5, metallic: 0.14 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.86, metallic: 0 },
  glass: {
    slot: 'window',
    localRef: 'palette:#759399',
    name: 'lagoon-facing glazed strips',
    roughness: 0.3,
    metallic: 0.15,
  },
};
const cream = [0.76, 0.69, 0.55];
const stone = [0.61, 0.57, 0.49];
const sun = [0.82, 0.76, 0.63];
const shade = [0.46, 0.44, 0.39];
const metal = [0.71, 0.75, 0.72];
const glazing = [0.27, 0.36, 0.38];
const steps = [
  { y: 0.3, h: 4.72, w: 30.45, d: 17.0 },
  { y: 4.98, h: 5.03, w: 32.68, d: 19.82 },
  { y: 9.98, h: 5.03, w: 37.0, d: 23.54 },
  { y: 14.98, h: 4.22, w: 40.45, d: 27.88 },
];
const details = {
  master: { windows: 13, fins: 8, truss: 20 },
  street: { windows: 10, fins: 6, truss: 16 },
  district: { windows: 7, fins: 5, truss: 13 },
  skyline: { windows: 4, fins: 3, truss: 8 },
};

function face(out, slot, points, color) {
  quad(out, slot, points, normalFor(...points.slice(0, 3)), color);
}

function levels(out, detail) {
  box(out, 'base', [-15.29, -1.6, -8.48], [15.42, 0.12, 8.67], shade);
  const windowCount = details[detail].windows;
  for (const [i, { y, h, w, d }] of steps.entries()) {
    if (i === 0) {
      box(out, 'stone', [-w / 2, y, -d / 2], [-6.8, y + h, d / 2], cream);
      box(out, 'stone', [-1.18, y, -d / 2], [w / 2, y + h, d / 2], cream);
      box(out, 'stone', [-6.8, y, -7.63], [-1.18, y + h, d / 2], cream);
    } else {
      box(out, 'stone', [-w / 2, y, -d / 2], [w / 2, y + h, d / 2], i === 3 ? sun : cream);
    }
    box(
      out,
      'fin',
      [-w / 2 - 0.26, y + h - 0.45, -d / 2 - 0.22],
      [w / 2 + 0.26, y + h - 0.2, d / 2 + 0.22],
      stone,
    );
    if (detail === 'skyline' && i < 2) continue;
    const z = d / 2 + 0.06;
    const lower = y + (i === 3 ? 0.82 : 0.66);
    const high = lower + (i === 3 ? 2.82 : Math.min(3.45, h - 0.75));
    const span = w * (i === 3 ? 0.65 : 0.85);
    for (let j = 0; j < windowCount; j++) {
      const x = -span * 0.5 + (j * span) / windowCount;
      const width = span / windowCount - (i === 3 ? 0.83 : 0.42);
      for (const sign of [-1, 1]) {
        if (i === 0 && sign < 0 && x < -1.18 && x + width > -6.8) continue;
        const points = [
          [x, lower, sign * z],
          [x + width, lower, sign * z],
          [x + width, high, sign * z],
          [x, high, sign * z],
        ];
        face(out, 'glass', sign < 0 ? points.reverse() : points, glazing);
      }
    }
  }
  box(out, 'roof', [-19.95, 19.11, -13.62], [19.95, 19.52, 13.62], shade);
  box(out, 'stone', [-10.5, 19.45, -5.18], [10.83, 20.61, 4.8], cream);
  box(out, 'roof', [-10.63, 20.57, -5.29], [10.98, 20.8, 4.93], stone);
  box(out, 'base', [-6.8, 0.11, -8.56], [-1.18, 0.28, -8.04], stone);
  box(out, 'base', [-6.8, 0.25, -8.16], [-1.18, 0.44, -7.61], stone);
  if (detail === 'skyline') return;
  box(out, 'glass', [-6.1, 0.42, -7.675], [-1.86, 3.91, -7.63], glazing);
  box(out, 'steel', [-6.91, 4.06, -8.66], [-1.05, 4.36, -7.61], metal);
  for (const x of [-6.03, -4.0, -1.96]) {
    box(out, 'steel', [x - 0.06, 0.43, -7.72], [x + 0.06, 3.91, -7.648], metal);
  }
}

function bracing(out, detail) {
  for (const side of [-1, 1]) {
    for (const z of [-5.3, 5.3]) {
      beam(out, 'fin', [side * 14.2, 0.42, z], [side * 19.54, 18.72, z], 1.37, 1.2, sun);
      beam(out, 'steel', [side * 19.32, 18.61, z], [side * 19.88, 20.59, z], 0.62, 0.72, metal);
    }
    const fins = details[detail].fins;
    for (let i = 0; i < fins; i++) {
      const x = -15.75 + (i * 31.5) / (fins - 1);
      const foot = x * 0.8;
      if (side < 0 && foot > -7.45 && foot < -0.52) continue;
      beam(
        out,
        'fin',
        [foot, 0.37, side * 8.1],
        [x, 18.36, side * 13.79],
        0.76,
        0.81,
        i % 2 === 0 ? sun : stone,
      );
    }
  }
}

function roofTruss(out, detail) {
  const count = details[detail].truss;
  const point = (i, z, offset = 0) => {
    const t = (2 * i - count) / count;
    return [t * 19.91, 20.48 + 7.94 * (1 - t * t) + offset, z];
  };
  for (const z of [-5.3, 5.3]) {
    beamPath(
      out,
      'steel',
      Array.from({ length: count + 1 }, (_, i) => point(i, z)),
      0.31,
      0.35,
      metal,
    );
  }
  beamPath(
    out,
    'steel',
    Array.from({ length: count + 1 }, (_, i) => point(i, 0, 1.24)),
    0.29,
    0.31,
    metal,
  );
  for (const i of [0, count]) {
    for (const z of [-5.3, 5.3])
      beam(out, 'steel', point(i, z), point(i, 0, 1.24), 0.21, 0.23, metal);
  }
  if (detail === 'skyline') return;
  for (let i = 0; i < count; i++) {
    const z = i % 2 === 0 ? -5.3 : 5.3;
    beam(out, 'steel', point(i, z), point(i + 1, 0, 1.24), 0.13, 0.14, metal);
    beam(out, 'steel', point(i, -z), point(i + 1, 0, 1.24), 0.13, 0.14, metal);
    const p = point(i, z);
    beam(out, 'steel', p, point(i + 1, -z), 0.11, 0.12, metal);
  }
}

function civic(out, detail) {
  levels(out, detail);
  bracing(out, detail);
  roofTruss(out, detail);
}
export const buildModel = (out) => civic(out, 'master');
export const buildStreet = (out) => civic(out, 'street');
export const buildDistrict = (out) => civic(out, 'district');
export const buildSkyline = (out) => civic(out, 'skyline');
