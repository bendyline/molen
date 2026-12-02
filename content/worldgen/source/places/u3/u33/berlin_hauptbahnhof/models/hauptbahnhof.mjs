/** Six-track glass shed and transverse entrance between Berlin Hauptbahnhof's office bridges. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  quad,
  tubePath,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  stone: { graph: 'concrete_panel', slot: 'foundation', roughness: 0.92, metallic: 0 },
  steel: { graph: 'metal_painted', slot: 'trim', roughness: 0.49, metallic: 0.19 },
  cap: { graph: 'membrane', slot: 'roof', roughness: 0.82, metallic: 0 },
  rail: { graph: 'metal_stainless_beadblasted', slot: 'trim', roughness: 0.46, metallic: 0.22 },
  office: {
    localRef: 'palette:#ffffff',
    name: 'office-curtain-wall',
    slot: 'window',
    baseColorFactor: [0.45, 0.56, 0.59, 0.79],
    alphaMode: 'BLEND',
    doubleSided: true,
    roughness: 0.24,
    metallic: 0.1,
  },
  canopy: {
    localRef: 'palette:#fefefe',
    name: 'station-roof-glass',
    slot: 'window',
    baseColorFactor: [0.51, 0.66, 0.7, 0.54],
    alphaMode: 'BLEND',
    doubleSided: true,
    roughness: 0.24,
    metallic: 0.05,
  },
};

const concrete = [0.66, 0.65, 0.61];
const dark = [0.19, 0.22, 0.23];
const silver = [0.48, 0.53, 0.55];
const windows = [0.59, 0.68, 0.7];
const glazing = [0.49, 0.65, 0.69];
const solar = [0.23, 0.36, 0.46];

function panel(out, slot, p, color) {
  quad(out, slot, p, normalFor(p[0], p[1], p[2]), color);
}

function frame(out, a, b, thickness, color, sides = 4) {
  tubePath(out, 'steel', [a, b], thickness, color, sides);
}

function barrel(out, profile, length, level, northSouth) {
  const along =
    level === 'master'
      ? northSouth
        ? 18
        : 28
      : level === 'district'
        ? northSouth
          ? 5
          : 8
        : northSouth
          ? 4
          : 6;
  const across = level === 'master' ? 14 : 6;
  const point = (p, q) => profile((p * length) / 2, q * Math.PI);
  for (let i = 0; i < along; i++) {
    const a = -1 + (2 * i) / along;
    const a1 = -1 + (2 * (i + 1)) / along;
    for (let j = 0; j < across; j++) {
      const q = j / across;
      const q1 = (j + 1) / across;
      const p = [point(a, q), point(a1, q), point(a1, q1), point(a, q1)];
      const color = !northSouth && j >= 3 && j <= 5 && i % 4 !== 0 ? solar : glazing;
      panel(out, 'canopy', p, color);
    }
    if (level === 'skyline') continue;
    const rib = Array.from({ length: across + 1 }, (_, index) => point(a, index / across));
    tubePath(out, 'steel', rib, northSouth ? 0.15 : 0.17, silver, 4);
    if (level === 'master' && i % 2 === 0) {
      const postA = point(a, 0);
      roofSupport(out, postA, northSouth);
      const postB = point(a, 1);
      roofSupport(out, postB, northSouth);
    }
  }
  if (level === 'skyline') return;
  for (let i = 0; i <= across; i += level === 'master' ? 1 : 2) {
    frame(out, point(-1, i / across), point(1, i / across), 0.085, dark);
  }
}

function roofSupport(out, top, northSouth) {
  if (northSouth) return;
  const [x, y, z] = top;
  box(out, 'steel', [x - 0.19, 7.65, z - 0.19], [x + 0.19, y, z + 0.19], silver);
}

function frontScreen(out, level) {
  const panels = level === 'master' ? 12 : level === 'district' ? 6 : 2;
  const radius = 20;
  for (const z of [-79.8, 79.8]) {
    for (let i = 0; i < panels; i++) {
      const a = -radius + (2 * radius * i) / panels;
      const b = -radius + (2 * radius * (i + 1)) / panels;
      const top = (x) => 30.1 + 8.9 * Math.sqrt(Math.max(0, 1 - (x / radius) * (x / radius)));
      panel(
        out,
        'canopy',
        [
          [a, 4.0, z],
          [b, 4.0, z],
          [b, top(b), z],
          [a, top(a), z],
        ],
        windows,
      );
      if (level !== 'skyline') frame(out, [a, 4.02, z], [a, top(a), z], 0.12, silver);
    }
    if (level !== 'skyline')
      for (let y = 8; y <= 29; y += 4.3) frame(out, [-20, y, z], [20, y, z], 0.092, dark);
  }
}

function bridge(out, level, center) {
  const left = center - 9.5;
  const right = center + 9.5;
  box(out, 'cap', [left, 44.7, -63], [right, 46, 63], dark);
  for (const side of [-1, 1]) {
    const inner = 43.5 * side;
    const end = 63 * side;
    const z0 = Math.min(inner, end);
    const z1 = Math.max(inner, end);
    box(out, 'stone', [left, 0, z0], [right, 5.0, z1], concrete);
    box(out, 'office', [left, 5, z0], [right, 44.7, z1], windows);
  }
  box(out, 'office', [left, 32.9, -43.5], [right, 44.7, 43.5], windows);
  for (const x of [left - 0.18, right + 0.18]) {
    const spacing = level === 'master' ? 6.3 : level === 'district' ? 12.6 : 21;
    const members = level === 'master' ? 0.15 : 0.21;
    for (let z = -63; z <= 63 + 0.00001; z += spacing) {
      const terminal = Math.abs(z) >= 43.4;
      frame(out, [x, terminal ? 4.95 : 32.94, z], [x, 45.8, z], members, silver);
    }
    if (level === 'skyline') continue;
    for (let y = 33.15; y < 45.5; y += level === 'master' ? 2.8 : 5.6)
      frame(out, [x, y, -63], [x, y, 63], 0.1, dark);
    for (const side of [-1, 1])
      for (let y = 8.45; y <= 30; y += level === 'master' ? 3.4 : 6.8)
        frame(out, [x, y, side * 43.5], [x, y, side * 63], 0.1, dark);
    for (const z of level === 'master' ? [-42, -21, 0, 21] : [-42, 0])
      frame(out, [x, 32.95, z], [x, 45.65, z + 21], 0.16, silver);
    for (const z of [-63, 43.5]) frame(out, [x, 5.05, z], [x, 32.76, z + 19.5], 0.22, silver);
  }
}

function platform(out, level) {
  box(out, 'stone', [-52, 0, -75.7], [52, 3.95, 75.7], concrete);
  box(out, 'stone', [-160.5, 5.82, -32.85], [160.5, 7.28, 32.85], concrete);
  const pierCount = level === 'master' ? 7 : level === 'district' ? 5 : 3;
  for (const side of [-1, 1])
    for (let i = 0; i < pierCount; i++) {
      const x = side * (58 + (87 * i) / (pierCount - 1));
      for (const z of [-26, 26])
        box(out, 'stone', [x - 1.16, 0, z - 2.7], [x + 1.16, 5.82, z + 2.7], concrete);
    }
  for (const sign of [-1, 1]) {
    const steps = level === 'master' ? 18 : level === 'district' ? 9 : 4;
    const end = sign * 75.7;
    for (let i = 0; i < steps; i++) {
      const z0 = end + (sign * 8 * i) / steps;
      const z1 = end + (sign * 8 * (i + 1)) / steps;
      box(
        out,
        'stone',
        [-18, 0, Math.min(z0, z1)],
        [18, 3.95 * (1 - i / steps), Math.max(z0, z1)],
        concrete,
      );
    }
  }
  if (level === 'skyline') return;
  for (const z of [-23.5, -14.1, -4.7, 4.7, 14.1, 23.5]) {
    box(out, 'cap', [-160.4, 7.29, z - 1.18], [160.4, 7.42, z + 1.18], dark);
    for (const side of [-1, 1])
      box(
        out,
        'rail',
        [-160.4, 7.42, z + side * 0.72 - 0.046],
        [160.4, 7.57, z + side * 0.72 + 0.046],
        silver,
      );
  }
  for (const z of [-30.45, -18.8, 0, 18.8, 30.45])
    box(out, 'stone', [-156, 7.28, z - 1.2], [156, 7.58, z + 1.2], concrete);
}

function mainStation(out, level) {
  platform(out, level);
  barrel(out, (x, t) => [x, 10.8 + 11.2 * Math.sin(t), 33 * Math.cos(t)], 321, level, false);
  barrel(out, (z, t) => [20 * Math.cos(t), 30.1 + 8.9 * Math.sin(t), z], 160, level, true);
  frontScreen(out, level);
  for (const x of [-29.5, 29.5]) bridge(out, level, x);
}

export const buildMaster = (out) => mainStation(out, 'master');
export const buildDistrict = (out) => mainStation(out, 'district');
export const buildSkyline = (out) => mainStation(out, 'skyline');
