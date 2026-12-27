/** Tower and observation head, including the adjoining visitor podium. */
import {
  lathe,
  outwardRing,
  extrude,
  fbox,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { center, radius, minY } from './site-outline.mjs';

export const surfaces = {
  shaft: { slot: 'wall', graph: 'concrete_boardformed', roughness: 0.91 },
  plinth: { slot: 'foundation', graph: 'stone_granite', roughness: 0.93 },
  cladding: { slot: 'trim', graph: 'metal_standing_seam', metallic: 0.11, roughness: 0.78 },
  steel: { slot: 'trim', graph: 'metal_painted', metallic: 0.16, roughness: 0.68 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.43, metallic: 0.22 },
};
const concrete = rgb('d1cfc6');
const ribs = rgb('bdbbb3');
const shade = rgb('a6a5a1');
const stone = rgb('989083');
const silver = rgb('d1d1bd');
const lowerSilver = rgb('b8bcaf');
const zincShadow = rgb('889088');
const steel = rgb('abaeaa');
const darkSteel = rgb('737a73');
const windowTone = [rgb('506677'), rgb('425967'), rgb('61737d'), rgb('596f7d')];
const aerialWhite = rgb('d6d2c5');
const aerialRed = rgb('9d5945');
const angle = Math.PI / 8;
const sizes = (layers) => layers.map(([y, r]) => [y, r, r]);
const polar = (r, i, n = 8) => {
  const a = angle + (i * 2 * Math.PI) / n;
  return [center[0] + r * Math.cos(a), center[1] + r * Math.sin(a)];
};
const P = ([x, z], y) => [x, y, z];
const collar = (out, slot, profile, n, color, { capTop = true } = {}) =>
  lathe(out, slot, center, sizes(profile), n, color, { rotation: angle, capTop });

function shaft(out, tier) {
  const outline = [
    [minY, radius],
    [3.2, 8.1],
    [8.1, 7.88],
    [12.62, 7.33],
    [19.8, 6.37],
    [31.4, 5.69],
    [59.6, 5.2],
    [98, 4.83],
    [117.3, 4.77],
    [130.0, 4.74],
  ];
  const profile = tier === 0 ? outline.filter((_, i) => [0, 2, 4, 5, 7, 9].includes(i)) : outline;
  collar(out, 'shaft', profile, 8, concrete);
  collar(
    out,
    'plinth',
    [
      [minY, radius + 0.045],
      [0.7, radius + 0.045],
      [1.03, radius - 0.015],
    ],
    8,
    stone,
  );
  collar(
    out,
    'shaft',
    [
      [9.35, 7.77],
      [10.2, 7.77],
      [10.46, 7.6],
    ],
    8,
    shade,
    { capTop: false },
  );
  if (tier === 0) return;
  for (let i = 0; i < 8; i++) {
    const radii =
      tier === 1
        ? [
            [12.1, 7.44],
            [31.5, 5.73],
            [90.1, 4.98],
            [121, 4.89],
          ]
        : [
            [12.1, 7.44],
            [19.8, 6.44],
            [31.5, 5.75],
            [59.6, 5.27],
            [98, 4.9],
            [121, 4.88],
          ];
    const points = radii.map(([y, r]) => P(polar(r, i), y));
    for (let j = 1; j < points.length; j++)
      beam(
        out,
        'shaft',
        points[j - 1],
        points[j],
        tier === 3 ? 0.238 : 0.209,
        0.18,
        j < 2 ? shade : ribs,
      );
  }
  if (tier >= 2) {
    for (const y of [16, 28, 42, 56, 70, 84, 98, 112]) {
      const r =
        y < 28
          ? 7.44 - (y - 12.1) * 0.095
          : y < 56
            ? 5.84 - (y - 28) * 0.0208
            : 5.26 - (y - 56) * 0.0091;
      collar(
        out,
        'shaft',
        [
          [y - 0.055, r],
          [y + 0.055, r],
        ],
        8,
        shade,
        { capTop: false },
      );
    }
  }
}

function saucer(out, tier) {
  collar(
    out,
    'cladding',
    [
      [116.6, 4.81],
      [119, 5.05],
      [123.08, 6.92],
      [126.69, 10.65],
      [130.3, 16.58],
      [131.93, 17.14],
    ],
    8,
    lowerSilver,
    { capTop: false },
  );
  collar(
    out,
    'cladding',
    [
      [130.94, 17.04],
      [132.11, 17.16],
      [132.47, 16.65],
    ],
    8,
    silver,
    { capTop: false },
  );
  if (tier <= 1)
    collar(
      out,
      'glass',
      [
        [132.35, 16.43],
        [137.86, 16.08],
      ],
      8,
      windowTone[1],
      { capTop: false },
    );
  collar(
    out,
    'cladding',
    [
      [137.37, 16.29],
      [138.44, 16.51],
      [139.35, 15.78],
    ],
    8,
    silver,
    { capTop: false },
  );
  if (tier <= 1)
    collar(
      out,
      'glass',
      [
        [139.17, 15.53],
        [143.88, 15.72],
      ],
      8,
      windowTone[0],
      { capTop: false },
    );
  collar(
    out,
    'cladding',
    [
      [143.74, 15.94],
      [144.33, 16.41],
      [145.22, 16.36],
      [146.22, 15.32],
    ],
    8,
    silver,
    { capTop: false },
  );
  if (tier <= 1)
    collar(
      out,
      'glass',
      [
        [145.93, 15.18],
        [149.18, 14.08],
      ],
      8,
      windowTone[2],
      { capTop: false },
    );
  collar(
    out,
    'cladding',
    [
      [148.98, 14.31],
      [150.64, 14.19],
      [151.56, 12.46],
      [152.45, 9.7],
      [153.0, 6.44],
    ],
    8,
    silver,
  );
  if (tier === 0) return;
  for (let i = 0; i < 8; i++) {
    const a = polar(6.1, i),
      b = polar(16.65, i),
      m = polar(10.9, i);
    beam(out, 'steel', P(a, 120.7), P(b, 130.0), 0.61, 0.61, darkSteel);
    if (tier >= 2) {
      const A = P(polar(6.75, i + 0.38), 124.17),
        B = P(polar(16.61, i - 0.29), 130.2);
      beam(out, 'steel', A, P(m, 128.99), 0.32, 0.38, steel);
      beam(out, 'steel', P(m, 128.99), B, 0.32, 0.38, steel);
      if (tier >= 3) {
        const C = P(polar(11.45, i - 0.19), 126.6);
        beam(out, 'steel', A, C, 0.18, 0.18, darkSteel);
        beam(out, 'steel', C, P(b, 130.0), 0.2, 0.18, darkSteel);
      }
    }
  }
  const bands = [
    { lo: 132.35, hi: 137.86, r0: 16.43, r1: 16.08 },
    { lo: 139.17, hi: 143.88, r0: 15.53, r1: 15.72 },
    { lo: 145.93, hi: 149.18, r0: 15.18, r1: 14.08 },
  ];
  for (const [j, band] of bands.entries()) {
    for (let i = 0; i < 8; i++) {
      const width = tier === 1 ? 1 : tier === 2 ? 4 : 7;
      const F0 = wallFace(polar(band.r0, i + 1), polar(band.r0, i));
      const F1 = wallFace(polar(band.r1, i + 1), polar(band.r1, i));
      for (let step = 0; step < width; step++) {
        const t = step / width;
        const a = F0.P(t * F0.length, band.lo, 0.18),
          b = F1.P(t * F1.length, band.hi, 0.19);
        if (tier === 1) {
          const c = F0.P(t * F0.length + 0.18, band.lo, 0.18),
            d = F1.P(t * F1.length + 0.18, band.hi, 0.19);
          quad4(out, 'steel', a, c, d, b, steel);
        } else
          beam(
            out,
            'steel',
            a,
            b,
            step === 0 ? 0.44 : 0.15,
            step === 0 ? 0.34 : 0.12,
            step === 0 ? silver : steel,
          );
      }
      if (tier >= 2) {
        const faceW = F0.length;
        for (let k = 0; k < width; k++) {
          const u0 = (k * faceW) / width,
            u1 = ((k + 1) * faceW) / width;
          const t0 = u0 / faceW,
            t1 = u1 / faceW;
          const a = F0.P(u0, band.lo),
            b = F0.P(u1, band.lo);
          const c = F1.P(t1 * F1.length, band.hi),
            d = F1.P(t0 * F1.length, band.hi);
          quad4(out, 'glass', a, b, c, d, windowTone[(i + j + k) % 4]);
          if (tier === 3) {
            const mx = (u0 + u1) / 2;
            const q = F0.P(mx, band.lo + 0.27, 0.105),
              Q = F1.P((mx / faceW) * F1.length, band.hi - 0.48, 0.1);
            beam(out, 'steel', q, Q, 0.051, 0.05, darkSteel);
          }
        }
      }
    }
  }
}
function antenna(out, tier) {
  const mast = [
    [152.85, 3.17],
    [156.55, 2.66],
    [163.5, 2.25],
    [170.3, 1.96],
    [177.4, 1.67],
    [183.8, 1.37],
    [190.1, 1.05],
    [195.6, 0.72],
    [200.0, 0.44],
    [201.972, 0.19],
  ];
  collar(
    out,
    'cladding',
    [
      [152.5, 3.68],
      [154.25, 3.68],
      [154.83, 2.73],
    ],
    8,
    zincShadow,
    { capTop: false },
  );
  if (tier <= 1) {
    for (let i = 1; i < mast.length; i++)
      collar(out, 'steel', mast.slice(i - 1, i + 1), 6, i % 3 === 2 ? aerialRed : aerialWhite, {
        capTop: i === mast.length - 1,
      });
    if (tier === 0) return;
  } else {
    const sections = tier === 2 ? 4 : 5;
    const p = (r, i, y) => P(polar(r, i, sections), y);
    for (let i = 1; i < mast.length; i++) {
      const [y0, r0] = mast[i - 1],
        [y1, r1] = mast[i];
      const color = i % 3 === 2 ? aerialRed : aerialWhite;
      for (let j = 0; j < sections; j++) {
        const A = p(r0, j, y0),
          B = p(r0, j + 1, y0),
          C = p(r1, j + 1, y1),
          D = p(r1, j, y1);
        beam(out, 'steel', A, D, 0.23, 0.22, color);
        beam(out, 'steel', A, B, 0.17, 0.18, color);
        beam(out, 'steel', A, C, 0.18, 0.16, color);
        if (tier === 3) beam(out, 'steel', B, D, 0.143, 0.13, color);
      }
    }
    collar(
      out,
      'steel',
      [
        [198.62, 0.24],
        [202, 0.17],
      ],
      6,
      aerialRed,
    );
  }
  const rails =
    tier === 3
      ? [
          [160.1, 2.5],
          [170.2, 2.19],
          [182.3, 1.63],
          [191.2, 1.02],
        ]
      : [
          [160.1, 2.5],
          [182.3, 1.63],
        ];
  for (const [y, r] of rails) {
    collar(
      out,
      'steel',
      [
        [y - 0.16, r - 0.014],
        [y + 0.155, r],
      ],
      8,
      aerialWhite,
    );
    if (tier >= 3) {
      for (let i = 0; i < 4; i++) {
        const a = polar(r + 0.12, i, 4),
          b = polar(r + 0.12, i + 1, 4);
        beam(out, 'steel', P(a, y + 0.17), P(a, y + 1.0), 0.085, 0.08, darkSteel);
        beam(out, 'steel', P(a, y + 1.0), P(b, y + 1.0), 0.085, 0.08, darkSteel);
      }
    }
  }
  if (tier === 3) {
    const mastPane = polar(0.96, 1, 4);
    for (const y of [166.9, 173.2, 179.8, 186.0, 192.7]) {
      const b = polar(1.46, 1, 4);
      beam(out, 'steel', P(mastPane, y), P(b, y), 0.081, 0.077, aerialWhite);
    }
  }
}
// OpenStreetMap way 670838626 v3, transformed into the local tower frame.
// Use two generic storeys and recessed glazing on the longer visitor wings.
const podiumRing = outwardRing([
  [103.158, 43.956],
  [92.666, 68.624],
  [106.492, 92.685],
  [74.165, 111.124],
  [26.329, 36.244],
  [-25.978, 6.231],
  [-27.356, 4.708],
  [-28.117, 2.643],
  [-27.632, -1.108],
  [-24.148, -5.691],
  [-31.7, -10.26],
  [-14.571, -39.763],
  [37.567, -8.941],
  [44.641, -20.933],
  [57.338, -13.853],
]);
function podium(out, tier) {
  extrude(out, 'shaft', podiumRing, -2.53, 5.17, concrete, { top: false });
  const indices = earcut(podiumRing.flat());
  for (let i = 0; i < indices.length; i += 3) {
    const [a, b, c] = indices.slice(i, i + 3).map((index) => podiumRing[index]);
    const triangle =
      (b[0] - a[0]) * (c[1] - a[1]) > (b[1] - a[1]) * (c[0] - a[0]) ? [a, c, b] : [a, b, c];
    out.addTriangle(
      'cladding',
      'palette:#ffffff',
      triangle.map((p) => P(p, 5.17)),
      [0, 1, 0],
      triangle,
      lowerSilver,
    );
  }
  if (tier === 0) return;
  for (const [i, a] of podiumRing.entries()) {
    const wall = wallFace(a, podiumRing[(i + 1) % podiumRing.length]);
    const width = wall.length;
    if (width < 6) continue;
    for (const y of [-0.72, 2.62]) {
      fbox(out, 'glass', wall, 0.42, width - 0.42, y, y + 1.9, -0.08, 0.07, windowTone[i % 4]);
      if (tier < 2) continue;
      const n = Math.round(width / 4.5);
      for (let k = 1; k < n; k++) {
        const u = (k * width) / n;
        fbox(out, 'steel', wall, u - 0.09, u + 0.09, y - 0.06, y + 1.96, 0.035, 0.16, silver);
      }
    }
  }
}
function build(out, tier) {
  podium(out, tier);
  shaft(out, tier);
  saucer(out, tier);
  antenna(out, tier);
}
export function buildSkyline(out) {
  build(out, 0);
}
export function buildDistrict(out) {
  build(out, 1);
}
export function buildStreet(out) {
  build(out, 2);
}
export function buildMaster(out) {
  build(out, 3);
}
