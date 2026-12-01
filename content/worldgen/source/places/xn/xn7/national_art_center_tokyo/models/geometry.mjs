/** Kurokawa's wavy glass lobby, conical entry, and independent gallery block. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import {
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  support: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.91, metallic: 0 },
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.82, metallic: 0 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.51, metallic: 0.16 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.86, metallic: 0 },
  waveGlass: {
    slot: 'window',
    localRef: 'palette:#b8d7c8',
    name: 'green-gray lobby curtain',
    roughness: 0.22,
    metallic: 0.1,
    alphaMode: 'BLEND',
    baseColorFactor: [1, 1, 1, 0.38],
    doubleSided: true,
  },
  coneGlass: {
    slot: 'window',
    localRef: 'palette:#cae1da',
    name: 'entrance lantern glazing',
    roughness: 0.23,
    metallic: 0.08,
    alphaMode: 'BLEND',
    baseColorFactor: [1, 1, 1, 0.26],
    doubleSided: true,
  },
  clerestory: {
    slot: 'window',
    localRef: 'palette:#b6d5da',
    name: 'recessed gallery windows',
    roughness: 0.31,
    metallic: 0.18,
  },
};

const wall = [0.59, 0.61, 0.57];
const roof = [0.46, 0.49, 0.46];
const floor = [0.57, 0.57, 0.53];
const steel = [0.26, 0.35, 0.34];
const trim = [0.44, 0.52, 0.49];
const glass = [0.48, 0.68, 0.64];
const glassColor = [0.61, 0.75, 0.68];
const darkGlass = [0.22, 0.32, 0.32];
const cone = [0.68, 0.66, 0.59];
const uv3 = [
  [0, 0],
  [1, 0],
  [1, 1],
];
const controls = [9, 21, 32, 29, 17, 23, 37, 33, 17, 8];
const span = 130;
const wingSouth = 7.4;
const eaveHeight = 22.1;
const entranceCenter = [46, 28.6];

function inEntrancePassage([x, , z]) {
  return Math.hypot(x - entranceCenter[0], z - entranceCenter[1]) < 5.5;
}

function curvedZ(t) {
  const index = t * (controls.length - 1);
  const k = Math.floor(index);
  const f = index - k;
  const p = controls[Math.max(0, k - 1)];
  const a = controls[k];
  const b = controls[Math.min(controls.length - 1, k + 1)];
  const q = controls[Math.min(controls.length - 1, k + 2)];
  const slope0 = (b - p) / 2;
  const slope1 = (q - a) / 2;
  return (
    ((2 * (a - b) + slope0 + slope1) * f + (3 * (b - a) - 2 * slope0 - slope1)) * f * f +
    slope0 * f +
    a
  );
}

function wallPoint(t, h, displacement = 0) {
  const x = (t - 0.5) * span;
  const y = 0.62 + (eaveHeight - 0.62) * h;
  const wave = curvedZ(t) - wingSouth;
  const z = wingSouth + wave * (1 + 0.042 * Math.sin(Math.PI * h) - 0.19 * h * h) + displacement;
  return [x, y, z];
}

function strip(out, slot, corners, color, reverse = false) {
  const [a, b, c, d] = reverse ? [...corners].reverse() : corners;
  out.addTriangle(slot, '', [a, b, c], normalFor(a, b, c), uv3, color);
  out.addTriangle(slot, '', [a, c, d], normalFor(a, c, d), uv3, color);
}

function galleryWing(out, detail) {
  box(out, 'support', [-65, 0, -52.5], [65, 0.63, wingSouth], floor);
  box(out, 'concrete', [-65, 0.63, -52.5], [65, 24, wingSouth], wall);
  box(out, 'roof', [-65.3, 24, -52.72], [65.3, 24.6, wingSouth + 0.18], roof);
  box(out, 'concrete', [-57, 24.59, -44.6], [51, 29, -0.2], wall);
  box(out, 'roof', [-57.2, 29, -44.78], [51.16, 29.38, -0.02], roof);
  box(out, 'roof', [-31.2, 29.38, -36.2], [20.8, 31.6, -25.6], roof);
  if (detail === 'skyline') return;
  const rows = [2.2, 6.8, 11.4, 17.3];
  const bays = detail === 'master' ? 16 : 8;
  for (let i = 0; i < bays; i++) {
    const x = -57 + (114 * i) / bays;
    const width = 114 / bays - 0.31;
    for (const y of rows) {
      const widths = detail === 'master' ? [0.76 * width, 0.1 * width] : [0.81 * width];
      for (const [part, w] of widths.entries()) {
        const x0 = x + part * width * 0.79;
        strip(
          out,
          'clerestory',
          [
            [x0, y, -52.53],
            [x0 + w, y, -52.53],
            [x0 + w, y + 1.7, -52.53],
            [x0, y + 1.7, -52.53],
          ],
          darkGlass,
          true,
        );
      }
    }
  }
  for (const y of [8.8, 15.5, 23.2]) {
    box(out, 'metal', [-65.15, y, -52.71], [65.15, y + 0.25, -52.45], trim);
  }
}

function lobby(out, detail) {
  const segments = detail === 'master' ? 65 : detail === 'district' ? 34 : 20;
  const windowRows = detail === 'master' ? 9 : detail === 'district' ? 5 : 3;
  for (let i = 0; i < segments; i++) {
    const a = i / segments;
    const b = (i + 1) / segments;
    const outer0 = wallPoint(a, 0);
    const outer1 = wallPoint(b, 0);
    const edge0 = wallPoint(a, 1);
    const edge1 = wallPoint(b, 1);
    strip(
      out,
      'support',
      [
        [outer0[0], 0, wingSouth],
        [outer0[0], 0, outer0[2]],
        [outer1[0], 0, outer1[2]],
        [outer1[0], 0, wingSouth],
      ],
      floor,
    );
    strip(
      out,
      'support',
      [[outer0[0], 0, outer0[2]], [outer1[0], 0, outer1[2]], outer1, outer0],
      floor,
    );
    strip(
      out,
      'support',
      [[outer0[0], 0.62, wingSouth], outer0, outer1, [outer1[0], 0.62, wingSouth]],
      floor,
    );
    strip(
      out,
      'roof',
      [[edge0[0], eaveHeight, wingSouth], edge0, edge1, [edge1[0], eaveHeight, wingSouth]],
      roof,
    );
    strip(
      out,
      'metal',
      [edge0, edge1, [edge1[0], edge1[1] + 0.3, edge1[2]], [edge0[0], edge0[1] + 0.3, edge0[2]]],
      steel,
    );
    for (let row = 0; row < windowRows; row++) {
      const from = row / windowRows;
      const to = (row + 1) / windowRows;
      const tint = (i + row) % 7 === 0 ? glassColor : glass;
      const p = wallPoint(a, from);
      const q = wallPoint(b, from);
      const r = wallPoint(b, to);
      const s = wallPoint(a, to);
      if (
        detail !== 'skyline' &&
        to <= 0.23 &&
        inEntrancePassage(wallPoint((a + b) / 2, (from + to) / 2))
      )
        continue;
      strip(out, 'waveGlass', [p, q, r, s], tint);
      const sill = [
        wallPoint(a, from, 0.035),
        wallPoint(b, from, 0.035),
        [q[0], q[1] + 0.09, q[2] + 0.035],
        [p[0], p[1] + 0.09, p[2] + 0.035],
      ];
      quad(out, 'metal', sill, normalFor(...sill.slice(0, 3)), trim);
      if (detail === 'skyline') continue;
      const frameWidth = detail === 'master' ? 0.073 : 0.1;
      const left = [
        [p[0], p[1], p[2] + 0.067],
        [p[0] + frameWidth, p[1], p[2] + 0.067],
        [s[0] + frameWidth, s[1], s[2] + 0.067],
        [s[0], s[1], s[2] + 0.067],
      ];
      quad(out, 'metal', left, normalFor(...left.slice(0, 3)), steel);
    }
  }
  for (const t of [0, 1]) {
    const p = wallPoint(t, 0);
    const q = wallPoint(t, 1);
    const points = [[p[0], 0.62, wingSouth], p, q, [p[0], eaveHeight, wingSouth]];
    strip(out, 'waveGlass', points, glass, t === 0);
  }
}

function lantern(out, detail) {
  const facets = detail === 'master' ? 24 : detail === 'district' ? 16 : 10;
  const center = entranceCenter;
  const shells = [
    [0.6, 7.7],
    [3.2, 7.5],
    [9.3, 5.76],
    [14.15, 4.2],
  ];
  const rim = (y, r) => radialRing(y, r, r, facets, center, Math.PI / 2);
  for (let i = 0; i < shells.length - 1; i++) {
    const bottom = rim(...shells[i]);
    const top = rim(...shells[i + 1]);
    const opening = i === 0 ? Math.ceil(facets / 12) : 0;
    for (let k = opening; k < facets - opening; k++) {
      const next = (k + 1) % facets;
      const q = [bottom[k], bottom[next], top[next], top[k]];
      strip(out, 'coneGlass', q, glassColor);
      if (detail === 'skyline') continue;
      // Flat bars run with the cone generators instead of slicing across the glazing.
      const interpolate = (a, b, t) => a.map((value, j) => value + (b[j] - value) * t);
      const expand = ([x, y, z]) => [
        center[0] + (x - center[0]) * 1.009,
        y,
        center[1] + (z - center[1]) * 1.009,
      ];
      const frame = [
        expand(q[0]),
        expand(interpolate(q[0], q[1], 0.042)),
        expand(interpolate(q[3], q[2], 0.042)),
        expand(q[3]),
      ];
      strip(out, 'metal', frame, trim);
    }
  }
  loft(out, 'metal', [rim(14.15, 4.27), rim(14.56, 4.18)], trim);
  if (detail !== 'skyline') {
    box(out, 'support', [41.8, 0, 34.8], [50.2, 0.65, 37.9], floor);
  }
}

function visibleInterior(out, detail) {
  const facets = detail === 'master' ? 24 : detail === 'district' ? 15 : 9;
  for (const [x, z, y, diameter] of [
    [17.5, 20.3, 16.8, 16],
    [-32, 19.1, 10.4, 12.4],
  ]) {
    const ring = (h, r) => radialRing(h, r, r, facets, [x, z]);
    loft(out, 'concrete', [ring(0.62, 2.45), ring(y, diameter / 2)], cone);
    loft(out, 'metal', [ring(y, diameter / 2 + 0.17), ring(y + 0.31, diameter / 2 + 0.14)], trim);
  }
}

export function buildModel(out, detail = 'master') {
  galleryWing(out, detail);
  lobby(out, detail);
  visibleInterior(out, detail);
  lantern(out, detail);
}
export const buildSkyline = (out) => buildModel(out, 'skyline');
export const buildDistrict = (out) => buildModel(out, 'district');
