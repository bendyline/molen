/** The Busan cinema's pair of folded roofs above a double cone and open public cinema. */
import {
  beam,
  beamPath,
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  paving: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.88 },
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.67 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.7 },
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.86 },
  glass: {
    slot: 'window',
    localRef: 'palette:#466371',
    name: 'Cine Mountain glazing',
    roughness: 0.45,
  },
};

const pale = rgb('a9afb2'),
  chrome = rgb('858f95'),
  dark = rgb('3f5058');
const glass = rgb('486673'),
  paving = rgb('90948e'),
  seat = rgb('7c5d61');
const roofTones = ['a3a9ab', 'a6abad', 'a0a7aa', 'a8aeb0'].map(rgb);
const LED = [rgb('8b9fa8'), rgb('9dabb0'), rgb('a0a6ae'), rgb('b2b7b7')];

const bigRoof = [
  [-68, 6, 13, 29.7, 0.65],
  [-62, 4, 38, 30.65, 1.7],
  [-49, 0, 58, 30.1, 3.2],
  [-33, -4, 62, 30.65, 4.05],
  [-15, -6, 54, 29.95, 4.7],
  [7, -5, 47, 29.7, 5.05],
  [26, 0, 37, 29.35, 5.25],
  [42, 5, 28, 30.15, 4.2],
  [54, 9, 16, 31.0, 2.45],
  [61, 11, 4, 32.2, 0.48],
];
const smallRoof = [
  [-66, 34, 2, 26.5, 0.55],
  [-53, 38, 20, 26.1, 2.0],
  [-26, 46, 31, 25.5, 4],
  [-5, 49, 35, 25.65, 4.4],
  [22, 51, 32, 26.2, 3.2],
  [41, 51, 26, 26.5, 2.0],
  [55, 49, 3, 27.45, 0.44],
];

function at([x, z, w, h, q], u, top) {
  const center = Math.max(0, 1 - u * u);
  const y = top ? h + q * center : h - 0.24 - (0.34 + q * 0.37) * center;
  return [x, y, z + (u * w) / 2];
}

function surface(out, slot, points, color) {
  quad(out, slot, points, normalFor(points[0], points[1], points[2]), color);
}

function canopy(out, profile, detail) {
  const subdivisions = [3, 5, 7, 10][detail];
  for (let k = 1; k < profile.length; k++) {
    const a = profile[k - 1],
      b = profile[k];
    for (let j = 0; j < subdivisions; j++) {
      const l = (2 * j) / subdivisions - 1,
        r = (2 * (j + 1)) / subdivisions - 1;
      surface(
        out,
        'roof',
        [at(a, l, true), at(a, r, true), at(b, r, true), at(b, l, true)],
        roofTones[k % roofTones.length],
      );
      surface(
        out,
        'steel',
        [at(a, r, false), at(a, l, false), at(b, l, false), at(b, r, false)],
        LED[(j + k) % LED.length],
      );
    }
    for (const side of [-1, 1]) {
      const points = [at(a, side, false), at(b, side, false), at(b, side, true), at(a, side, true)];
      surface(out, 'steel', side > 0 ? points : [...points].reverse(), dark);
      if (detail > 0) beam(out, 'steel', at(a, side, true), at(b, side, true), 0.38, 0.32, pale);
    }
  }
  for (const [p, sign] of [
    [profile[0], -1],
    [profile.at(-1), 1],
  ]) {
    for (let j = 0; j < subdivisions; j++) {
      const l = (2 * j) / subdivisions - 1,
        r = (2 * (j + 1)) / subdivisions - 1;
      const pts = [at(p, l, false), at(p, r, false), at(p, r, true), at(p, l, true)];
      surface(out, 'steel', sign < 0 ? pts : [...pts].reverse(), dark);
    }
  }
  if (detail === 0) return;
  const traces = [0, 4, 7, 9][detail];
  for (let j = 0; j < traces; j++) {
    const u = (2 * (j + 1)) / (traces + 1) - 1;
    const points = profile.map((p, i) => {
      const [x, y, z] = at(p, u + 0.065 * Math.sin(i * 0.74 + u), false);
      return [x, y - 0.07, z];
    });
    beamPath(out, 'steel', points, 0.13, 0.092, j % 3 ? chrome : pale);
  }
}

function doubleCone(out, detail) {
  const cx = -24,
    cz = -4,
    n = [8, 16, 20, 24][detail];
  const levels = [
    [0.1, 12.2, 11.2, 0],
    [8.3, 8.0, 8.3, 0.4],
    [14.7, 5.5, 6, -0.45],
    [21.4, 8.9, 8.5, 0.62],
    [29.75, 15.9, 13.6, 1.25],
  ];
  const rings = levels.map(([y, rx, rz, x]) => radialRing(y, rx, rz, n, [cx + x, cz]));
  const core = levels.map(([y, rx, rz, x]) => radialRing(y, rx * 0.65, rz * 0.66, n, [cx + x, cz]));
  loft(out, 'glass', core, glass);
  for (let j = 0; j < rings.length; j++) {
    const [y, rx, rz, x] = levels[j];
    loft(out, 'steel', [rings[j], radialRing(y + 0.4, rx, rz, n, [cx + x, cz])], dark, {
      cap: false,
    });
    if (j === 0) continue;
    for (let k = 0; k < n; k++) {
      if (detail === 0 && k % 2) continue;
      const last = rings[j - 1][k],
        a = rings[j][(k + 1) % n],
        b = rings[j][(k + n - 1) % n];
      beam(out, 'steel', last, a, 0.34, 0.31, pale);
      if (detail > 0) beam(out, 'steel', last, b, 0.26, 0.26, chrome);
    }
  }
  const ramp = [];
  const count = [8, 12, 18, 24][detail];
  for (let step = 0; step <= count; step++) {
    const t = step / count,
      a = -0.9 + 3.9 * t;
    ramp.push([cx + (12.7 - 3 * t) * Math.cos(a), 0.5 + 10.2 * t, cz + (12 - 3 * t) * Math.sin(a)]);
  }
  ramp.push([cx - 2.3, 10.7, cz]);
  beamPath(out, 'steel', ramp, 2.25, 0.62, chrome);
}

function rooms(out, detail) {
  const levels = [
    [
      0.06,
      [
        [-50, -68],
        [-48, -31],
        [34, -30],
        [39, -60],
        [25, -74],
      ],
    ],
    [
      13.05,
      [
        [-51, -70],
        [-49, -33],
        [34, -29],
        [42, -58],
        [28, -77],
      ],
    ],
    [
      31.3,
      [
        [-39, -70],
        [-44, -39],
        [31, -29],
        [41, -54],
        [24, -75],
      ],
    ],
    [
      35.8,
      [
        [-35, -69],
        [-43, -47],
        [30, -38],
        [33, -54],
        [24, -72],
      ],
    ],
  ];
  loft(
    out,
    'concrete',
    levels.map(([y, points]) => points.map(([x, z]) => [x, y, z])),
    pale,
  );
  box(out, 'glass', [-43, 2, -34], [26, 13, -30.62], glass);
  box(out, 'steel', [-41, 12.82, -31.08], [25, 13.55, -29.88], dark);
  box(out, 'concrete', [-39, 0, 59.8], [46, 9.4, 68], chrome);
  box(out, 'glass', [-33, 1.85, 67.82], [39, 7.65, 68.14], glass);
  box(out, 'steel', [-26, 3.8, 22.5], [16, 17.2, 23.2], dark);
  const count = [6, 9, 12, 16][detail];
  for (let i = 0; i < count; i++) {
    const z = 30 + i * (30 / count),
      y = 0.24 + ((i + 1) * 8.7) / count;
    const width = 21.5 + (i / count) * 8.5;
    box(out, 'paving', [-width, 0.037, z], [width, y, z + 30 / count], paving);
    if (detail > 0)
      box(
        out,
        'steel',
        [-width + 1.4, y, z + 0.42],
        [width - 1.4, y + 0.23, z + 30 / count - 0.25],
        seat,
      );
  }
  if (detail > 0) {
    for (let x = -41; x < 27; x += 5.1)
      box(out, 'steel', [x - 0.12, 1.9, -31.09], [x + 0.12, 12.8, -30.18], dark);
    for (let x = -32; x < 39; x += 4.5)
      box(out, 'steel', [x - 0.105, 1.85, 68.11], [x + 0.105, 7.68, 68.29], chrome);
  }
}

function build(out, detail) {
  box(out, 'paving', [-56, -0.7, -72], [46, 0.055, -30], paving);
  box(out, 'paving', [-55, -0.44, -30], [46, 0.045, 67], paving);
  rooms(out, detail);
  for (const [x, z, top] of [
    [-26.0, 55.0, 24.0],
    [34.5, 54.1, 25.0],
  ]) {
    beam(out, 'steel', [x, 0.07, z], [x, top, z], 0.92, 1.1, chrome);
  }
  doubleCone(out, detail);
  canopy(out, bigRoof, detail);
  canopy(out, smallRoof, detail);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
