/** Reconstruction-era curved roof, terrace and front water basin of the Berlin Congress Hall. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  quad,
  tubePath,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  stone: { graph: 'stone_travertine', slot: 'foundation', roughness: 0.88, metallic: 0 },
  shell: { graph: 'concrete_plain', slot: 'roof', roughness: 0.8, metallic: 0 },
  walls: { graph: 'concrete_boardformed', slot: 'wall', roughness: 0.91, metallic: 0 },
  steel: { graph: 'metal_painted', slot: 'trim', roughness: 0.59, metallic: 0.18 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'terrace-glazing',
    slot: 'window',
    alphaMode: 'BLEND',
    doubleSided: true,
    baseColorFactor: [0.49, 0.62, 0.64, 0.77],
    roughness: 0.22,
    metallic: 0.03,
  },
  water: {
    localRef: 'palette:#fefefe',
    name: 'basin-water',
    slot: 'window',
    roughness: 0.25,
    metallic: 0.11,
  },
};

const pale = [0.76, 0.73, 0.66];
const white = [0.83, 0.82, 0.75];
const underside = [0.65, 0.64, 0.59];
const ash = [0.61, 0.57, 0.5];
const dark = [0.29, 0.33, 0.32];
const glass = [0.47, 0.62, 0.64];
const wet = [0.35, 0.5, 0.51];
const deckY = 4.65;

function panel(out, slot, p, color) {
  quad(out, slot, p, normalFor(p[0], p[1], p[2]), color);
}

function shellPoint(u, v) {
  const span = 1 - u * u;
  const halfWidth = 30.5 * (0.06 + 0.94 * Math.sqrt(span));
  const arch = 6.3 + 13.5 * span + 5.7 * v * v * span + 0.56 * v * span;
  return [46 * u, arch, halfWidth * v];
}

function roof(out, level) {
  const along = level === 'master' ? 30 : level === 'district' ? 20 : 10;
  const across = level === 'master' ? 14 : level === 'district' ? 8 : 4;
  const top = (u, v) => shellPoint(u, v);
  const bottom = (u, v) => top(u, v).map((value, axis) => (axis === 1 ? value - 0.54 : value));
  for (let i = 0; i < along; i++)
    for (let j = 0; j < across; j++) {
      const u = -1 + (2 * i) / along;
      const u1 = -1 + (2 * (i + 1)) / along;
      const v = -1 + (2 * j) / across;
      const v1 = -1 + (2 * (j + 1)) / across;
      panel(out, 'shell', [top(u, v1), top(u1, v1), top(u1, v), top(u, v)], white);
      panel(out, 'shell', [bottom(u, v), bottom(u1, v), bottom(u1, v1), bottom(u, v1)], underside);
    }
  for (const side of [-1, 1]) {
    const points = Array.from({ length: along + 1 }, (_, i) => top(-1 + (2 * i) / along, side));
    if (level === 'master') tubePath(out, 'shell', points, 0.61, [0.9, 0.88, 0.8], 6);
    else
      for (let i = 0; i < along; i++) {
        const a = points[i];
        const b = points[i + 1];
        panel(out, 'shell', [a, b, [b[0], b[1] - 0.61, b[2]], [a[0], a[1] - 0.61, a[2]]], white);
      }
  }
  for (const sign of [-1, 1]) {
    const x = sign * 39;
    const roofSeat = shellPoint((Math.abs(x) + 2.2) / 46, 0)[1] - 0.56;
    box(out, 'walls', [x - 2.2, deckY, -2.1], [x + 2.2, roofSeat, 2.1], pale);
  }
}

function hall(out, level) {
  const pieces = level === 'master' ? 40 : level === 'district' ? 24 : 14;
  for (let i = 0; i < pieces; i++) {
    const a = (-2 * Math.PI * i) / pieces;
    const b = (-2 * Math.PI * (i + 1)) / pieces;
    const position = (angle, y, rx, rz) => [rx * Math.cos(angle), y, rz * Math.sin(angle)];
    const bottomA = position(a, deckY, 31.8, 20.5);
    const bottomB = position(b, deckY, 31.8, 20.5);
    const bandA = position(a, deckY + 3.05, 31.8, 20.5);
    const bandB = position(b, deckY + 3.05, 31.8, 20.5);
    panel(out, 'glass', [bottomA, bottomB, bandB, bandA], glass);
    const upperA = position(a, 14.7, 24.8, 15.5);
    const upperB = position(b, 14.7, 24.8, 15.5);
    panel(out, 'walls', [bandA, bandB, upperB, upperA], pale);
    if (level !== 'skyline') tubePath(out, 'steel', [bottomA, bandA], 0.055, dark, 5);
  }
}

function platform(out, level) {
  box(out, 'stone', [-46, 0, -43], [46, 0.38, 52], ash);
  box(out, 'walls', [-45.6, 0.38, -43], [45.6, 3.86, 43], ash);
  box(out, 'stone', [-46, 3.86, -43], [46, deckY, 45], pale);
  const width = level === 'master' ? 2.4 : level === 'district' ? 4 : 9.0;
  for (const z of [-43.055, 43.055]) {
    for (let x = -38; x + width <= 39; x += width) {
      panel(
        out,
        'glass',
        [
          [x, 0.49, z],
          [x + width - 0.12, 0.49, z],
          [x + width - 0.12, 3.36, z],
          [x, 3.36, z],
        ],
        glass,
      );
      if (level !== 'skyline')
        box(out, 'steel', [x - 0.04, 0.45, z - 0.05], [x + 0.04, 3.39, z + 0.05], dark);
    }
  }
  const steps = level === 'master' ? 24 : level === 'district' ? 12 : 5;
  for (let i = 0; i < steps; i++) {
    const a = 44.8 + (19.2 * i) / steps;
    const b = 44.8 + (19.2 * (i + 1)) / steps;
    box(out, 'stone', [-8.1, 0, a], [8.1, deckY * (1 - i / steps), b], pale);
  }
  for (const sign of [-1, 1]) {
    const x0 = sign < 0 ? -35.8 : 8.32;
    const x1 = sign < 0 ? -8.32 : 35.8;
    box(out, 'stone', [x0, 0, 46], [x1, 0.12, 79], pale);
    panel(
      out,
      'water',
      [
        [x0 + 0.45, 0.132, 78.55],
        [x1 - 0.45, 0.132, 78.55],
        [x1 - 0.45, 0.132, 46.45],
        [x0 + 0.45, 0.132, 46.45],
      ],
      wet,
    );
  }
  box(out, 'stone', [-8.1, 0, 64], [8.1, 0.13, 81], pale);
  if (level === 'master')
    for (const x of [-42, 42]) {
      tubePath(
        out,
        'steel',
        [
          [x, 5.62, -39],
          [x, 5.62, 42],
        ],
        0.06,
        dark,
        5,
      );
      for (let z = -39; z <= 42; z += 9)
        box(out, 'steel', [x - 0.055, deckY, z - 0.055], [x + 0.055, 5.62, z + 0.055], dark);
    }
}

function hallExterior(out, level) {
  platform(out, level);
  hall(out, level);
  roof(out, level);
}

export const buildMaster = outward((out) => hallExterior(out, 'master'), { open: ['glass'] });
export const buildDistrict = outward((out) => hallExterior(out, 'district'), { open: ['glass'] });
export const buildSkyline = outward((out) => hallExterior(out, 'skyline'), { open: ['glass'] });
