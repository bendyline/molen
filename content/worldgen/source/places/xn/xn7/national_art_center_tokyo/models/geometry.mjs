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
    localRef: 'palette:#688c91',
    name: 'green-gray lobby curtain',
    roughness: 0.22,
    metallic: 0.1,
    alphaMode: 'BLEND',
    baseColorFactor: [1, 1, 1, 0.56],
    doubleSided: true,
  },
  coneGlass: {
    slot: 'window',
    localRef: 'palette:#91aeb7',
    name: 'entrance lantern glazing',
    roughness: 0.23,
    metallic: 0.08,
    alphaMode: 'BLEND',
    baseColorFactor: [1, 1, 1, 0.58],
    doubleSided: true,
  },
  vestibuleGlass: {
    slot: 'window',
    localRef: 'palette:#395558',
    name: 'shaded entrance vestibule glazing',
    roughness: 0.28,
    metallic: 0.08,
    alphaMode: 'BLEND',
    baseColorFactor: [1, 1, 1, 0.86],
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
const steel = [0.171, 0.238, 0.22];
const trim = [0.255, 0.329, 0.314];
const glass = [0.134, 0.302, 0.27];
const glassColor = [0.19, 0.33, 0.323];
const darkGlass = [0.22, 0.32, 0.32];
const cone = [0.68, 0.66, 0.59];
const uv3 = [
  [0, 0],
  [1, 0],
  [1, 1],
];
// The southern curve follows the occupied building outline, with the round canopy fitted separately.
const controls = [7.4, 8.3, 17.2, 28.4, 24.5, 26.9, 36.5, 35.5, 26.4, 24.4, 23.6, 13.2, 8];
const span = 156;
const west = -86;
const floorLevel = 0.25;
const wingSouth = 4.7;
const eaveHeight = 22.1;
const entranceCenter = [44.5, 34];

function curvedZ(t) {
  const index = t * (controls.length - 1);
  const k = Math.min(controls.length - 2, Math.floor(index));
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
  const x = west + t * span;
  const y = floorLevel + (eaveHeight - floorLevel) * h;
  const wave = curvedZ(t) - wingSouth;
  const z = wingSouth + wave * (1 + 0.042 * Math.sin(Math.PI * h) - 0.19 * h * h) + displacement;
  return [x, y, z];
}

function lobbyFooting(x) {
  const grade = [
    [-86, -8],
    [-74, -5.6],
    [-61, -5.9],
    [-50, -5.2],
    [-38, -0.95],
    [-25, -1.05],
    [-14, -2.2],
    [1, -2],
    [13, -0.75],
    [70, -0.65],
  ];
  const next = grade.findIndex(([station]) => station >= x);
  if (next <= 0) return grade[next < 0 ? grade.length - 1 : 0][1];
  const [start, from] = grade[next - 1];
  const [end, to] = grade[next];
  return from + (to - from) * ((x - start) / (end - start));
}

function strip(out, slot, corners, color, reverse = false) {
  const [a, b, c, d] = reverse ? [...corners].reverse() : corners;
  out.addTriangle(slot, '', [a, b, c], normalFor(a, b, c), uv3, color);
  out.addTriangle(slot, '', [a, c, d], normalFor(a, c, d), uv3, color);
}

function galleryWing(out, detail) {
  box(out, 'support', [-69.3, -0.95, -80.8], [69.3, floorLevel, wingSouth], floor);
  box(out, 'concrete', [-65, floorLevel, -55.3], [65, 24, wingSouth], wall);
  box(out, 'roof', [-65.3, 24, -55.52], [65.3, 24.6, wingSouth + 0.18], roof);
  box(out, 'concrete', [-57, 24.59, -47.4], [51, 29, -2.9], wall);
  box(out, 'roof', [-57.2, 29, -47.58], [51.16, 29.38, -2.72], roof);
  box(out, 'roof', [-31.2, 29.38, -39], [20.8, 31.6, -28.4], roof);
  for (const x of [-67.5, -25, 23, 66.5]) {
    box(out, 'concrete', [x, floorLevel, -79.1], [x + 0.8, 1.55, -55.3], wall);
  }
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
            [x0, y, -55.33],
            [x0 + w, y, -55.33],
            [x0 + w, y + 1.7, -55.33],
            [x0, y + 1.7, -55.33],
          ],
          darkGlass,
          true,
        );
      }
    }
  }
  for (const y of [8.8, 15.5, 23.2]) {
    box(out, 'metal', [-65.15, y, -55.51], [65.15, y + 0.25, -55.25], trim);
  }
}

function lobby(out, detail) {
  const segments = detail === 'master' ? 76 : detail === 'district' ? 35 : 20;
  const windowRows = detail === 'master' ? 23 : detail === 'district' ? 11 : 3;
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
        [outer0[0], lobbyFooting(outer0[0]), outer0[2]],
        [outer1[0], lobbyFooting(outer1[0]), outer1[2]],
        outer1,
        outer0,
      ],
      floor,
    );
    strip(
      out,
      'support',
      [[outer0[0], floorLevel, wingSouth], outer0, outer1, [outer1[0], floorLevel, wingSouth]],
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
        p[1] < 3.24 &&
        Math.abs((p[0] + q[0]) / 2 - entranceCenter[0]) < 3.05
      )
        continue;
      strip(out, 'waveGlass', [p, q, r, s], tint);
      const sill = [
        wallPoint(a, from, 0.035),
        wallPoint(b, from, 0.035),
        [q[0], q[1] + 0.17, q[2] + 0.035],
        [p[0], p[1] + 0.17, p[2] + 0.035],
      ];
      quad(out, 'metal', sill, normalFor(...sill.slice(0, 3)), trim);
      if (detail === 'skyline') continue;
      const frameWidth = detail === 'master' ? 0.17 : 0.22;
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
    const points = [[p[0], floorLevel, wingSouth], p, q, [p[0], eaveHeight, wingSouth]];
    strip(out, 'waveGlass', points, glass, t === 0);
    strip(
      out,
      'support',
      [
        [p[0], lobbyFooting(p[0]), wingSouth],
        [p[0], lobbyFooting(p[0]), p[2]],
        p,
        [p[0], floorLevel, wingSouth],
      ],
      floor,
      t === 0,
    );
  }
}

function lantern(out, detail) {
  const facets = detail === 'master' ? 24 : detail === 'district' ? 16 : 10;
  const center = entranceCenter;
  const shells = [
    [0.12, 4.25],
    [3.1, 4.25],
    [4.8, 4.3],
    [7.5, 3.65],
    [11.2, 2.02],
    [16.5, 0.12],
  ];
  const rim = (y, r) => radialRing(y, r, r, facets, center, Math.PI / 2);
  for (let i = 0; i < shells.length - 1; i++) {
    const bottom = rim(...shells[i]);
    const top = rim(...shells[i + 1]);
    for (let k = 0; k < facets; k++) {
      if (i === 0 && Math.abs(Math.cos(((k + 0.5) / facets) * Math.PI * 2)) > 0.85) continue;
      const next = (k + 1) % facets;
      const q = [bottom[k], bottom[next], top[next], top[k]];
      strip(out, i === 0 ? 'vestibuleGlass' : 'coneGlass', q, i === 0 ? darkGlass : glassColor);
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
  loft(out, 'metal', [rim(3.07, 4.22), rim(4.44, 9.35), rim(4.68, 9.36), rim(4.97, 4.35)], trim);
  loft(out, 'metal', [rim(16.35, 0.14), rim(16.57, 0.05)], trim);
  const [x, z] = center;
  box(out, 'support', [x - 2.95, -0.55, z - 11.3], [x + 2.95, floorLevel, z + 4.7], floor);
  box(out, 'metal', [x - 2.98, 3.1, z - 11.2], [x + 2.98, 3.23, z - 7.4], trim);
  if (detail !== 'skyline') {
    for (const side of [-1, 1]) {
      const edge = x + side * 2.95;
      box(
        out,
        'coneGlass',
        [edge - 0.035, floorLevel, z - 10.8],
        [edge + 0.035, 3.11, z - 2.8],
        glassColor,
      );
    }
  }
}

function visibleInterior(out, detail) {
  const facets = detail === 'master' ? 24 : detail === 'district' ? 15 : 9;
  for (const [x, z, y, diameter] of [
    [0, 16.5, 16.8, 16],
    [-44, 14.4, 10.4, 12.4],
  ]) {
    const ring = (h, r) => radialRing(h, r, r, facets, [x, z]);
    loft(out, 'concrete', [ring(floorLevel, 2.45), ring(y, diameter / 2)], cone);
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
