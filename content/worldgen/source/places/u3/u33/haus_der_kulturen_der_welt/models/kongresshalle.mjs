/** Reconstruction-era curved roof, terrace and riverfront podium of the Berlin Congress Hall. */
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
};

const pale = [0.76, 0.73, 0.66];
const white = [0.83, 0.82, 0.75];
const underside = [0.65, 0.64, 0.59];
const ash = [0.61, 0.57, 0.5];
const dark = [0.29, 0.33, 0.32];
const glass = [0.47, 0.62, 0.64];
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
    const roofSeat = shellPoint((Math.abs(x) + 2.2) / 46, 0)[1] - 0.39;
    box(out, 'walls', [x - 2.2, deckY, -2.1], [x + 2.2, roofSeat, 2.1], pale);
  }
}

function hall(out, level) {
  const pieces = level === 'master' ? 48 : level === 'district' ? 28 : 16;
  const copper = [0.725, 0.448, 0.292];
  for (let i = 0; i < pieces; i++) {
    const section = (j) => {
      const a = (-2 * Math.PI * j) / pieces;
      const x = Math.cos(a),
        z = Math.sin(a);
      const u = (26.8 * x) / 46;
      const v = (26.8 * z) / shellPoint(u, 1)[2];
      const y = shellPoint(u, v)[1] - 0.42;
      return [
        [25.6 * x, deckY, 25.6 * z],
        [25.6 * x, deckY + 2.85, 25.6 * z],
        [26.8 * x, y, 26.8 * z],
      ];
    };
    const [a, b, c] = section(i),
      [d, e, f] = section(i + 1);
    panel(out, 'glass', [a, d, e, b], glass);
    panel(out, 'walls', [b, e, f, c], copper);
    if (level !== 'skyline') {
      tubePath(out, 'steel', [a, b], 0.065, dark, 5);
      tubePath(out, 'steel', [b, c], 0.068, pale, 5);
    }
  }
}

function approach(out, side) {
  // Ramps of ways 259587878 and 259587880, with the downhill ends fitted to the terrain.
  const x = side < 0 ? -78 : 80;
  const bottom = side < 0 ? -0.54 : -1.92;
  const lo = -27.7,
    hi = -20.8;
  const points = (z) => [
    [45 * side, deckY, z],
    [x, bottom, z],
    [x, -3, z],
    [45 * side, -3, z],
  ];
  const a = points(lo),
    b = points(hi);
  panel(out, 'walls', a, ash);
  panel(out, 'walls', b, ash);
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    panel(out, i === 0 ? 'stone' : 'walls', [a[i], a[j], b[j], b[i]], i === 0 ? pale : ash);
  }
}

function platform(out, level) {
  box(out, 'stone', [-44.9, -5.6, -60.9], [44.9, 0.38, 31.9], ash);
  box(out, 'walls', [-44.9, 0.38, -60.9], [44.9, 3.86, 31.9], ash);
  box(out, 'stone', [-45, 3.86, -61], [45, deckY, 32], pale);
  for (const side of [-1, 1]) approach(out, side);
  const width = level === 'master' ? 2.4 : level === 'district' ? 4 : 9;
  for (const z of [-60.96, 31.96]) {
    for (let x = -28; x + width <= 28; x += width) {
      panel(
        out,
        'glass',
        [
          [x, 0.49, z],
          [x + width - 0.12, 0.49, z],
          [x + width - 0.12, 3.46, z],
          [x, 3.46, z],
        ],
        glass,
      );
      if (level !== 'skyline')
        box(out, 'steel', [x - 0.04, 0.45, z - 0.05], [x + 0.04, 3.5, z + 0.05], dark);
    }
  }
  // Keep the road under the landing open. The lower flight ends within the pool notch.
  const left = -20,
    right = -7.5;
  box(out, 'stone', [left, 4.11, 32], [right, deckY, 46], pale);
  for (const x of [-19.4, -8.1])
    box(out, 'walls', [x - 0.28, -0.6, 43], [x + 0.28, 4.11, 43.56], ash);
  box(out, 'stone', [left, 1.85, 51], [right, 2.43, 55], pale);
  const steps = level === 'master' ? 13 : level === 'district' ? 7 : 3;
  for (let i = 0; i < steps; i++) {
    const t = i / steps,
      u = (i + 1) / steps;
    const y = deckY - (deckY - 2.43) * t;
    box(out, 'stone', [left, y - 1.1, 46 + 5 * t], [right, y, 46 + 5 * u], pale);
    box(out, 'stone', [left, -0.6, 55 + 6 * t], [right, 2.43 * (1 - t), 55 + 6 * u], pale);
  }
  if (level === 'master') {
    for (const x of [left + 0.2, -13.75, right - 0.2]) {
      tubePath(
        out,
        'steel',
        [
          [x, deckY + 1, 32],
          [x, deckY + 1, 46],
          [x, 3.43, 51],
          [x, 3.43, 55],
          [x, 1, 61],
        ],
        0.07,
        dark,
        6,
      );
      for (const [z, y] of [
        [32, deckY],
        [39, deckY],
        [46, deckY],
        [51, 2.43],
        [55, 2.43],
        [60.9, 0.15],
      ]) {
        box(out, 'steel', [x - 0.055, y, z - 0.055], [x + 0.055, y + 1, z + 0.055], dark);
      }
    }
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
