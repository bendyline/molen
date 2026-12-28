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

const pale = rgb('9ba2a9'),
  chrome = rgb('858f95'),
  dark = rgb('3f5058');
const glass = rgb('486673'),
  paving = rgb('90948e'),
  seat = rgb('7c7170');
const roofTones = ['a3a9ab', 'a6abad', 'a0a7aa', 'a8aeb0'].map(rgb);
const LED = [rgb('8b9fa8'), rgb('9dabb0'), rgb('a0a6ae'), rgb('b2b7b7')];

// Sections run southeast along the two separate mapped canopy footprints.
// Each station is [distance, center, width, edge height, rise].
const bigRoof = [
  [-85, -49, 59, 31.8, 0.7],
  [-66, -49.5, 59, 30.5, 2.7],
  [-42, -49, 60, 30.2, 3.85],
  [-20, -49, 60, 30.6, 4.3],
  [4, -49, 60, 30.5, 5.3],
  [25, -49, 60, 30.3, 4.2],
  [50, -49, 60, 30.85, 2.5],
  [78, -49, 59, 32, 0.72],
];
const smallRoof = [
  [-42, 19, 66, 25.9, 0.6],
  [-24, 19.5, 66, 25.7, 2.2],
  [0, 19.5, 66, 25.6, 4.2],
  [24, 20, 66, 25.8, 3.9],
  [48, 20, 66, 25.9, 2.4],
  [62, 20, 66, 26.45, 1.1],
  [70, 8, 42, 26.7, 0.6],
  [80, -8, 10, 27, 0.4],
];
function at([z, x, w, h, q], u, top) {
  const center = Math.max(0, 1 - u * u);
  const y = top ? h + q * center : h - 0.24 - (0.34 + q * 0.37) * center;
  return [x - (u * w) / 2, y, z];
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
  const cx = -49,
    cz = 11,
    n = [8, 16, 20, 24][detail];
  const levels = [
    [0, 17.8, 17.8, 0],
    [8.3, 8.0, 8.3, 0.4],
    [14.7, 5.5, 6, -0.45],
    [21.4, 8.9, 8.5, 0.62],
    [30.51, 17.9, 17.8, 1.25],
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
  // Cinema Mountain and its taller service core, northwest of the court.
  loft(
    out,
    'concrete',
    [
      [
        [-12, 0, -66],
        [-12, 0, -21],
        [56, 0, -21],
        [56, 0, -66],
      ],
      [
        [-12, 14, -66],
        [-12, 14, -22],
        [56, 14, -22],
        [56, 14, -66],
      ],
      [
        [-9, 31, -64],
        [-10, 31, -46],
        [51, 31, -44],
        [54, 31, -65],
      ],
    ],
    chrome,
  );
  box(out, 'steel', [32, 0, -82], [45, 29, -65], dark);
  box(out, 'glass', [-11, 0.3, -23.5], [54, 12, -20.5], glass);
  box(out, 'steel', [-11, 11.8, -22.5], [55, 12.7, -20.15], dark);
  // Projection wall facing the stepped audience.
  box(out, 'steel', [-5, 1, -20.6], [44, 21, -19.8], dark);
  box(out, 'roof', [-4.5, 2.7, -19.85], [43.5, 20.5, -19.65], pale);
  const count = [6, 9, 12, 16][detail];
  for (let i = 0; i < count; i++) {
    const z = 10 + (i * 49) / count,
      y = 0.28 + ((i + 1) * 10) / count;
    const x0 = -6 - (i * 12) / count,
      x1 = 44 + (i * 3) / count;
    box(out, 'paving', [x0, 0, z], [x1, y, z + 49 / count], paving);
    if (detail > 0)
      box(out, 'steel', [x0 + 0.9, y, z + 0.4], [x1 - 0.9, y + 0.22, z + 49 / count - 0.22], seat);
  }
  loft(
    out,
    'concrete',
    [0, 10.6].map((y) => [
      [-23, y, 58.98],
      [-47, y, 92],
      [49, y, 92],
      [49, y, 58.98],
    ]),
    chrome,
  );
  box(out, 'glass', [-37, 1, 91.6], [47, 9.67, 92.15], glass);
  if (detail > 0)
    for (let x = -36; x < 47; x += 4.5)
      box(out, 'steel', [x - 0.11, 1, 91.97], [x + 0.11, 9.8, 92.35], pale);
}

function build(out, detail) {
  box(out, 'paving', [-78, -0.7, -82], [56, 0.055, 0], paving);
  box(out, 'paving', [-78, -0.68, 0], [53, 0.045, 78], paving);
  box(out, 'paving', [-48, -0.65, 78], [49, 0.04, 92], paving);
  rooms(out, detail);
  for (const x of [-9, 48]) beam(out, 'steel', [x, 0, 55], [x, 26.48, 55], 0.92, 1.1, chrome);
  doubleCone(out, detail);
  canopy(out, bigRoof, detail);
  canopy(out, smallRoof, detail);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
