import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  base: { graph: 'concrete_panel', slot: 'foundation', roughness: 0.88, metallic: 0 },
  wall: { graph: 'metal_stainless_beadblasted', slot: 'wall', roughness: 0.6, metallic: 0.34 },
  shell: { graph: 'metal_standing_seam', slot: 'roof', roughness: 0.6, metallic: 0.34 },
  trim: { graph: 'metal_stainless', slot: 'trim', roughness: 0.52, metallic: 0.32 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'blue-gray lobby and clerestory glass',
    slot: 'window',
    roughness: 0.34,
    metallic: 0.11,
  },
};

const paving = [0.67, 0.64, 0.58];
const silver = [0.76, 0.78, 0.75];
const pale = [0.86, 0.87, 0.84];
const gray = [0.56, 0.61, 0.61];
const blue = [0.22, 0.34, 0.38];
const highGlass = [0.31, 0.41, 0.42];
const layers = [
  { center: 0, rx: 82.0, rz: 44.4, y: 0 },
  { center: 0, rx: 86.4, rz: 47.8, y: 5.1, slot: 'base', tint: paving },
  { center: 0, rx: 86.5, rz: 47.9, y: 10.2, slot: 'glass', tint: blue },
  { center: 0, rx: 90.7, rz: 49.4, y: 23, wing: 7, slot: 'wall', tint: silver },
  { center: 0, rx: 93.5, rz: 52.0, y: 25.5, wing: 7, slot: 'trim', tint: pale },
  { center: 1, rx: 91.7, rz: 50.2, y: 26.7, wing: 7, slot: 'shell', tint: pale },
  { center: 6, rx: 82.1, rz: 45.0, y: 27.0, wing: 8, slot: 'shell', tint: silver },
  { center: 6, rx: 79.6, rz: 42.7, y: 27.3, wing: 8.9, slot: 'glass', tint: highGlass },
  { center: 8, rx: 75.2, rz: 40.6, y: 28.5, wing: 8.9, slot: 'trim', tint: pale },
  { center: 12, rx: 65.0, rz: 34.7, y: 30.5, wing: 8.3, slot: 'shell', tint: silver },
  { center: 17, rx: 46.2, rz: 26.9, y: 34.4, wing: 5, slot: 'shell', tint: pale },
  { center: 22, rx: 28.0, rz: 17.8, y: 36.8, wing: 2.4, slot: 'shell', tint: pale },
];

function ringPoint(ring, theta) {
  const x = Math.cos(theta);
  return [
    ring.center + ring.rx * x,
    ring.y + (ring.wing ?? 0) * (0.5 + 0.5 * x),
    ring.rz * Math.sin(theta) * (1 + 0.045 * x),
  ];
}

function panel(out, slot, points, outward, color) {
  const normal = normalFor(...points.slice(0, 3));
  const order =
    normal.reduce((sum, n, i) => sum + n * outward[i], 0) > 0 ? points : points.toReversed();
  quad(out, slot, order, normalFor(...order.slice(0, 3)), color);
}

function shells(out, sides) {
  const angle = (i) => (i * 2 * Math.PI) / sides;
  for (let k = 1; k < layers.length; k++) {
    const low = layers[k - 1],
      high = layers[k];
    for (let i = 0; i < sides; i++) {
      const a = angle(i),
        b = angle(i + 1),
        mid = (a + b) / 2;
      const outward = [Math.cos(mid), 0, Math.sin(mid)];
      const points = [ringPoint(low, a), ringPoint(high, a), ringPoint(high, b), ringPoint(low, b)];
      panel(out, high.slot, points, outward, high.tint);
    }
  }
  for (let i = 0; i < sides; i++) {
    const low = [ringPoint(layers[0], angle(i)), ringPoint(layers[0], angle(i + 1)), [0, 0, 0]];
    const top = [
      ringPoint(layers.at(-1), angle(i + 1)),
      ringPoint(layers.at(-1), angle(i)),
      [22, 40, 0],
    ];
    out.addTriangle(
      'base',
      'palette:#ffffff',
      low,
      normalFor(...low),
      [
        [0, 1],
        [1, 1],
        [0.5, 0],
      ],
      paving,
    );
    out.addTriangle(
      'shell',
      'palette:#ffffff',
      top,
      normalFor(...top),
      [
        [0, 1],
        [1, 1],
        [0.5, 0],
      ],
      pale,
    );
  }
}

function highFin(out, angle, radius, detail) {
  const foot = ringPoint(layers[2], angle);
  const head = ringPoint(layers[3], angle);
  const move = (point, k) => [
    point[0] + k * Math.cos(angle),
    point[1],
    point[2] + k * Math.sin(angle),
  ];
  tube(out, 'trim', move(foot, 0.18), move(head, 0.2), radius, detail > 1 ? silver : gray, 4);
}

function architecture(out, detail) {
  shells(out, [28, 48, 76][detail]);
  for (let i = 0; i < 6; i++) {
    const lower = i * 0.85;
    box(
      out,
      'base',
      [-27 + i * 0.42, lower, 37.1],
      [29 - i * 0.42, lower + 0.85, 51.9 - i * 0.75],
      paving,
    );
  }
  if (!detail) return;
  const count = detail > 1 ? 104 : 48;
  for (let i = 0; i < count; i++)
    highFin(out, (i * 2 * Math.PI) / count, detail > 1 ? 0.15 : 0.24, detail);
  for (const x of [-17.4, -8.7, 0, 8.7, 17.4]) {
    const point = Math.asin(Math.min(0.99, x / layers[2].rx));
    const z = ringPoint(layers[2], Math.PI / 2 - point)[2];
    box(out, 'glass', [x - 2.8, 5.29, z - 0.31], [x + 2.8, 9.47, z + 0.17], blue);
    if (detail > 1) box(out, 'trim', [x - 0.09, 5.3, z + 0.16], [x + 0.09, 9.5, z + 0.26], silver);
  }
}

export const buildSkyline = outward((out) => architecture(out, 0));
export const buildDistrict = outward((out) => architecture(out, 1));
export const buildMaster = outward((out) => architecture(out, 2));
