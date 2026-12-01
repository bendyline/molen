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
  { y: 0.59, h: 5.35, w: 35, d: 25 },
  { y: 5.91, h: 5.5, w: 40.5, d: 29 },
  { y: 11.39, h: 5.4, w: 47.2, d: 35 },
  { y: 16.77, h: 6.4, w: 54.4, d: 38.9 },
];

function face(out, slot, points, color) {
  quad(out, slot, points, normalFor(...points.slice(0, 3)), color);
}

function levels(out, detail) {
  box(out, 'base', [-31.5, 0, -24.7], [33.1, 0.61, 22.8], shade);
  box(out, 'base', [-35.5, 0, -23], [35.5, 0.46, 27.4], stone);
  box(out, 'stone', [-28.5, 0.4, -22.3], [28.5, 0.79, 26.3], stone);
  const windowCount = detail === 'master' ? 13 : detail === 'district' ? 7 : 4;
  for (const [i, { y, h, w, d }] of steps.entries()) {
    box(out, 'stone', [-w / 2, y, -d / 2], [w / 2, y + h, d / 2], i === 3 ? sun : cream);
    box(
      out,
      'fin',
      [-w / 2 - 0.26, y + h - 0.45, -d / 2 - 0.28],
      [w / 2 + 0.26, y + h - 0.2, d / 2 + 0.29],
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
  box(out, 'roof', [-26.3, 23.11, -18.78], [26.3, 23.71, 18.79], shade);
  box(out, 'stone', [-16, 23.7, -7.9], [17.2, 25.89, 6.5], cream);
  box(out, 'roof', [-16.2, 25.88, -8.05], [17.35, 26.22, 6.68], stone);
  if (detail === 'skyline') return;
  for (let i = 0; i < 5; i++) {
    const x = -17 + i * 7;
    box(out, 'fin', [x, 1.1, 11.9], [x + 0.42, 5.66, 14.4], sun);
  }
  for (const y of [0.93, 1.62])
    beam(out, 'steel', [-24.9, y, 25.89], [25.1, y, 25.89], 0.065, 0.065, metal);
  const posts = detail === 'master' ? 15 : 7;
  for (let i = 0; i < posts; i++) {
    const x = -24.9 + (i * 50) / (posts - 1);
    beam(out, 'steel', [x, 0.77, 25.89], [x, 1.75, 25.89], 0.063, 0.071, metal);
  }
}

function bracing(out, detail) {
  for (const side of [-1, 1]) {
    for (const z of [-5.3, 5.3]) {
      beam(out, 'fin', [side * 18.6, 0.64, z], [side * 29.42, 23.2, z], 2.85, 2.12, sun);
      beam(out, 'steel', [side * 29.29, 22.9, z], [side * 29.8, 25.6, z], 1.16, 1.17, metal);
    }
    const fins = detail === 'master' ? 8 : detail === 'district' ? 5 : 3;
    for (let i = 0; i < fins; i++) {
      const x = -19.4 + (i * 38.8) / (fins - 1);
      beam(
        out,
        'fin',
        [x * 0.8, 0.81, side * 12.6],
        [x, 21.8, side * 19.85],
        0.76,
        0.81,
        i % 2 === 0 ? sun : stone,
      );
    }
  }
}

function roofTruss(out, detail) {
  const count = { master: 20, district: 13, skyline: 8 }[detail];
  const point = (i, z, offset = 0) => {
    const t = (2 * i - count) / count;
    return [t * 29.8, 25.1 + 10.7 * (1 - t * t) + offset, z];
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
    Array.from({ length: count + 1 }, (_, i) => point(i, 0, 1.62)),
    0.29,
    0.31,
    metal,
  );
  for (const i of [0, count]) {
    for (const z of [-5.3, 5.3])
      beam(out, 'steel', point(i, z), point(i, 0, 1.62), 0.21, 0.23, metal);
  }
  if (detail === 'skyline') return;
  for (let i = 0; i < count; i++) {
    const z = i % 2 === 0 ? -5.3 : 5.3;
    beam(out, 'steel', point(i, z), point(i + 1, 0, 1.62), 0.13, 0.14, metal);
    beam(out, 'steel', point(i, -z), point(i + 1, 0, 1.62), 0.13, 0.14, metal);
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
export const buildDistrict = (out) => civic(out, 'district');
export const buildSkyline = (out) => civic(out, 'skyline');
