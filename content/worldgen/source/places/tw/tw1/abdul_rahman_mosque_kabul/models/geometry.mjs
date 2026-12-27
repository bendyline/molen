/** Kabul's ochre stone congregational mosque with a large central dome and tall minarets. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import {
  beamPath,
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
export const surfaces = {
  base: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.88, metallic: 0 },
  wall: { slot: 'wall', graph: 'stone_sandstone', roughness: 0.84, metallic: 0 },
  trim: { slot: 'trim', graph: 'stone_limestone', roughness: 0.78, metallic: 0 },
  roof: { slot: 'roof', graph: 'plaster_tadelakt', roughness: 0.75, metallic: 0.04 },
  glass: {
    slot: 'window',
    localRef: 'palette:#71746a',
    name: 'Inset prayer hall panes',
    roughness: 0.39,
    metallic: 0.15,
  },
  door: {
    slot: 'door',
    localRef: 'palette:#504234',
    name: 'Mosque entrance',
    roughness: 0.68,
    metallic: 0,
  },
  finial: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.62, metallic: 0.25 },
};
const sand = [0.89, 0.54, 0.32],
  pale = [0.84, 0.75, 0.59],
  dusky = [0.64, 0.5, 0.37],
  stone = [0.6, 0.53, 0.44],
  dark = [0.31, 0.31, 0.25],
  gold = [0.58, 0.43, 0.22];
const domeColors = [
  [0.87, 0.53, 0.32],
  [0.94, 0.63, 0.38],
  [0.87, 0.54, 0.35],
  [0.95, 0.6, 0.41],
];
function face(out, s, p, c) {
  quad(out, s, p, normalFor(...p.slice(0, 3)), c);
}
function location(side, u, y, z) {
  if (side === 0) return [u, y, z];
  if (side === 1) return [z, y, -u];
  if (side === 2) return [-u, y, -z];
  return [-z, y, u];
}
function arch(out, side, x, y, z, w, spring, rise, tier, frame, slot = 'glass', color = dark) {
  const n = tier === 2 ? 12 : tier === 1 ? 6 : 4;
  const height = (t) => spring + rise * (1 - Math.pow(Math.abs(t), 1.55));
  const p = (u, h, offset = 0) => location(side, x + u * w, y + h, z + offset);
  for (let i = 0; i < n; i++) {
    const a = -1 + (i * 2) / n,
      b = a + 2 / n;
    face(out, slot, [p(a, 0), p(b, 0), p(b, height(b)), p(a, height(a))], color);
  }
  if (frame === 0) return;
  const peak = Array.from({ length: n + 1 }, (_, i) => {
    const t = -1 + (i * 2) / n;
    return p(t, height(t), 0.13);
  });
  beamPath(out, 'trim', [p(-1, 0, 0.13), ...peak, p(1, 0, 0.13)], frame, frame * 0.63, pale);
}
const ring = (x, z, y, r, n) => radialRing(y, r, r, n, [x, z]);
function dome(out, x, z, y, rise, r, n, tier, main = false) {
  const design =
    tier === 0 || (tier === 1 && !main)
      ? [
          [0, 0.88],
          [0.19, 1],
          [0.68, 0.79],
          [0.98, 0.14],
          [1, 0.035],
        ]
      : [
          [0, 0.88],
          [0.12, 0.97],
          [0.28, 1],
          [0.48, 0.94],
          [0.68, 0.79],
          [0.84, 0.56],
          [0.94, 0.31],
          [0.99, 0.1],
          [1, 0.035],
        ];
  const rings = design.map(([h, d]) => ring(x, z, y + h * rise, r * d, n));
  for (let j = 1; j < rings.length; j++)
    for (let i = 0; i < n; i++) {
      const k = (i + 1) % n;
      face(
        out,
        'roof',
        [rings[j - 1][i], rings[j - 1][k], rings[j][k], rings[j][i]],
        domeColors[Math.floor(i / (main ? 3 : 2)) % domeColors.length],
      );
    }
  loft(
    out,
    'finial',
    [ring(x, z, y + rise - 0.01, r * 0.065, 6), ring(x, z, y + rise + 0.1 * r, r * 0.027, 6)],
    gold,
  );
}
function tower(out, x, z, tier) {
  const n = tier === 2 ? 16 : tier === 1 ? 12 : 8;
  const shaft =
    tier === 0
      ? [
          [0, 2.35],
          [11, 1.9],
          [34.2, 1.24],
          [36, 1.64],
          [36.6, 1.1],
          [46.3, 0.68],
        ]
      : [
          [0, 2.45],
          [2.2, 2.38],
          [10.6, 1.98],
          [11.2, 2.05],
          [12, 1.72],
          [22.1, 1.55],
          [22.8, 1.7],
          [23.5, 1.4],
          [34.2, 1.24],
          [34.64, 1.72],
          [35.83, 1.72],
          [36.6, 1.1],
          [45.52, 0.86],
          [46.3, 0.68],
        ];
  loft(
    out,
    'wall',
    shaft.map(([y, r]) => ring(x, z, y, r, n)),
    sand,
  );
  if (tier !== 0)
    for (const [y, r] of [
      [11.26, 2.06],
      [22.3, 1.68],
      [34.63, 1.78],
      [35.76, 1.79],
      [44.83, 0.89],
    ])
      loft(out, 'trim', [ring(x, z, y, r, n), ring(x, z, y + 0.34, r, n)], pale);
  loft(
    out,
    'roof',
    [
      [46.2, 0.71],
      [49.42, 0.87],
      [50.46, 1.31],
      [51.52, 0.48],
    ].map(([y, r]) => ring(x, z, y, r, n)),
    dusky,
  );
  loft(out, 'finial', [ring(x, z, 51.45, 0.15, n), ring(x, z, 52.75, 0.056, n)], gold);
}
// OSM way 251882493 defines a long hall to the southwest and a lower
// entrance block to the northeast. Keep each shoulder and the side porches.
function mosque(out, tier) {
  const detail = tier > 0;
  const wall = (a, b, c, d, height) => {
    box(out, 'base', [a - 0.24, 0, b - 0.22], [c + 0.24, 1.03, d + 0.22], stone);
    box(out, 'wall', [a, 1, b], [c, height, d], sand);
    if (detail)
      box(
        out,
        'trim',
        [a - 0.16, height - 0.51, b - 0.15],
        [c + 0.16, height + 0.04, d + 0.15],
        pale,
      );
  };
  wall(-15.7, 5.4, 19.1, 37.9, 17.1);
  wall(-20.9, -35.95, 20.95, 6.1, 12.25);
  wall(-23.4, -9.4, -20.7, 5.64, 13.26);
  wall(20.72, -13, 25.88, 6.2, 13.34);
  wall(-4.8, -40.4, 5.52, -35.8, 14.47);
  wall(-6.3, 37.5, 9.6, 39.55, 16.95);
  // A pale band, dark drum apertures and radiating facets separate the dome from the hall.
  const n = [12, 20, 36][tier];
  const x = 1.68,
    z = 21.84;
  loft(out, 'wall', [ring(x, z, 17.04, 14.45, n), ring(x, z, 20.24, 14.08, n)], dusky);
  if (detail) {
    loft(out, 'trim', [ring(x, z, 19.83, 14.45, n), ring(x, z, 20.41, 14.4, n)], pale);
    for (let i = 0; i < n; i++) {
      const p = (k, y) => [
        x + 14.55 * Math.cos((k * 2 * Math.PI) / n),
        y,
        z - 14.55 * Math.sin((k * 2 * Math.PI) / n),
      ];
      face(
        out,
        'glass',
        [p(i + 0.23, 17.21), p(i + 0.77, 17.21), p(i + 0.77, 19.67), p(i + 0.23, 19.67)],
        dark,
      );
    }
  }
  dome(out, x, z, 20.26, 13.56, 14.16, n, tier, true);
  loft(
    out,
    'finial',
    [ring(x, z, 33.39, 1.13, 8), ring(x, z, 34.3, 1.59, 8), ring(x, z, 35.44, 0.72, 8)],
    gold,
  );
  for (const x of [-18.1, 18.3]) {
    tower(out, x, 2.12, tier);
    box(out, 'wall', [x - 2.68, 11.48, -0.59], [x + 2.68, 18.42, 4.83], sand);
    if (detail) box(out, 'trim', [x - 2.87, 17.8, -0.79], [x + 2.87, 18.52, 5.03], pale);
  }
  if (!detail) return;
  // The lower roofline is estimated from the open oblique view.
  for (const x of [-15.5, 0, 15.5]) {
    for (const z of [-25.6, -10.2]) {
      loft(out, 'wall', [ring(x, z, 12.1, 4, 10), ring(x, z, 13, 4, 10)], dusky);
      dome(out, x, z, 12.94, 3.85, 4.1, tier === 2 ? 14 : 7, tier);
    }
  }
  if (tier === 2)
    for (const x of [-9, -4.5, 0, 4.5, 9]) dome(out, x, -33.5, 12.2, 2.3, 2, 10, tier);
  for (const [side, faceZ, offset] of [
    [1, 19.14, -1],
    [3, 15.74, 1],
  ]) {
    for (const u of [10.2, 15.98, 21.76, 27.54, 33.32]) {
      arch(out, side, offset * u, 2.1, faceZ, 1.48, 6.58, 2.67, tier, tier === 2 ? 0.18 : 0);
      if (tier === 2) arch(out, side, offset * u, 12.1, faceZ, 1.13, 1.91, 1.63, tier, 0);
    }
  }
  for (const [side, faceZ, offset] of [
    [1, 21, 1],
    [3, 20.95, -1],
  ]) {
    for (const u of [15.86, 21.57, 27.28, 32.99])
      arch(out, side, offset * u, 2.08, faceZ, 1.78, 5.31, 2.48, tier, tier === 2 ? 0.18 : 0);
  }
  for (const u of [-11, 14.2]) {
    arch(out, 0, u, 2.1, 37.97, 1.84, 7.03, 2.36, tier, 0.17);
    if (tier === 2)
      for (const dx of [-3.25, 3.25])
        box(out, 'trim', [u + dx - 0.31, 1.09, 37.87], [u + dx + 0.31, 16.9, 38.27], pale);
  }
  box(out, 'trim', [-6.53, 13.72, 39.45], [9.83, 15.53, 39.83], dusky);
  beamPath(
    out,
    'trim',
    [
      [-5, 1.1, 39.71],
      [1.65, 6.54, 39.71],
      [8.3, 1.1, 39.71],
    ],
    0.36,
    0.29,
    pale,
  );
  arch(out, 2, -0.35, 1.14, 40.44, 3.28, 6.8, 3.51, tier, 0.32, 'door');
  for (const u of [-17, -9.5, 9.5, 17])
    arch(out, 2, u, 2.1, 36.01, 1.95, 4.6, 2.33, tier, tier === 2 ? 0.21 : 0);
  for (let i = 0; i < 4; i++)
    box(
      out,
      'base',
      [-3.82 - i * 0.27, 0, -40.77 - i * 0.39],
      [4.53 + i * 0.27, 1.05 - i * 0.25, -40.33 - i * 0.39],
      stone,
    );
  for (const [side, faceZ, offset] of [
    [1, 25.94, 1],
    [3, 23.46, -1],
  ]) {
    for (const j of [-4, 0, 4])
      arch(
        out,
        side,
        offset * (j + 2.1),
        1.31,
        faceZ,
        1.31,
        5.1,
        2.36,
        tier,
        tier === 2 ? 0.19 : 0,
        j === 0 ? 'door' : 'glass',
      );
  }
}
export const buildModel = (out) => mosque(out, 2);
export const buildDistrict = (out) => mosque(out, 1);
export const buildSkyline = (out) => mosque(out, 0);
