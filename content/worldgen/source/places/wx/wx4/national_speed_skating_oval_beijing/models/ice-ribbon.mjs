/** The Ice Ribbon stadium with an elliptical glass envelope and cable-net roof. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  profile,
  quad,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.32, metallic: 0.14 },
  ribbon: { graph: 'metal_painted', slot: 'trim', roughness: 0.47, metallic: 0.22 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.82, metallic: 0 },
  base: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.9, metallic: 0 },
};

const tau = 2 * Math.PI;
const tint = (color, amount) => color.map((value) => value * amount);
const glaze = [0.23, 0.36, 0.41];
const metal = [0.86, 0.91, 0.93];
const concrete = [0.53, 0.56, 0.57];
const roof = [0.57, 0.61, 0.64];
const skirt = [0.46, 0.52, 0.54];

function panel(out, slot, points, color) {
  quad(out, slot, points, normalFor(points[0], points[1], points[2]), color);
}

function bandPoint(t, h, offset = 0) {
  const spread = Math.sin(h * Math.PI * 0.63);
  const top = 32.2 + 1.6 * Math.cos(t * 2);
  const flow = 2.3 * Math.sin(3 * t + 0.8) + 1.5 * Math.sin(t - 0.9);
  return [
    (67.2 + 19.5 * spread + offset) * Math.cos(t),
    2 + h * (top - 2) + flow * Math.sin(Math.PI * h),
    (104.8 + 15.1 * spread + offset) * Math.sin(t),
  ];
}

function facade(out, sides, bands, mullions) {
  const step = -tau / sides;
  const glassRows = mullions ? 5 : 2;
  for (let i = 0; i < sides; i++) {
    const a = i * step;
    const b = a + step;
    for (let j = 0; j < glassRows; j++) {
      const p = j / glassRows;
      const q = (j + 1) / glassRows;
      panel(
        out,
        'glass',
        [bandPoint(a, p), bandPoint(b, p), bandPoint(b, q), bandPoint(a, q)],
        tint(glaze, 0.92 + ((i * 13 + j * 17) % 9) * 0.021),
      );
      if (mullions && i % 2 === 0) {
        panel(
          out,
          'ribbon',
          [
            bandPoint(a, p, 0.14),
            bandPoint(a - 0.0018, p, 0.14),
            bandPoint(a - 0.0018, q, 0.14),
            bandPoint(a, q, 0.14),
          ],
          skirt,
        );
      }
    }
    for (let j = 0; j < bands; j++) {
      const center = (j + 0.68) / bands;
      const gauge = Math.min(0.0085, 0.21 / bands);
      const p = center - gauge;
      const q = center + gauge;
      panel(
        out,
        'ribbon',
        [
          bandPoint(a, p, 0.47),
          bandPoint(b, p, 0.47),
          bandPoint(b, q, 0.47),
          bandPoint(a, q, 0.47),
        ],
        tint(metal, 0.92 + (j % 3) * 0.035),
      );
    }
  }
}

function roofPoint(t, r) {
  return [
    62 * r * Math.cos(t),
    26.6 + r * r * (-2.3 * Math.cos(2 * t) + 0.25),
    99 * r * Math.sin(t),
  ];
}

function cableRoof(out, sides, rings) {
  const step = -tau / sides;
  const ref = 'palette:#ffffff';
  for (let i = 0; i < sides; i++) {
    const a = i * step;
    const b = a + step;
    panel(
      out,
      'ribbon',
      [
        bandPoint(a, 0.965, 0.19),
        bandPoint(b, 0.965, 0.19),
        bandPoint(b, 1, 0.2),
        bandPoint(a, 1, 0.2),
      ],
      metal,
    );
    panel(
      out,
      'roof',
      [bandPoint(a, 1, 0.2), bandPoint(b, 1, 0.2), roofPoint(b, 1), roofPoint(a, 1)],
      skirt,
    );
    for (let ring = rings; ring > 1; ring--) {
      const p = ring / rings;
      const q = (ring - 1) / rings;
      panel(
        out,
        'roof',
        [roofPoint(a, p), roofPoint(b, p), roofPoint(b, q), roofPoint(a, q)],
        roof,
      );
    }
    const points = [roofPoint(a, 1 / rings), roofPoint(b, 1 / rings), [0, 26.6, 0]];
    out.addTriangle(
      'roof',
      ref,
      points,
      normalFor(...points),
      [
        [0, 0],
        [1, 0],
        [0, 1],
      ],
      roof,
    );
  }
}

// The West Hall meets the plaza through the first-floor entrance. Keep the apron
// narrow, inside the canopy projection, and fit its lower edge to the retained grade.
const westApron = [
  [-86.0, -0.42, -0.11],
  [-82.0, 0.05, 0.39],
  [-80.0, 0.22, 0.78],
  [-77.0, 0.25, 0.88],
  [-73.0, 0.58, 1.1],
  [-69.2, 1.5, 1.5],
  [-67.8, 1.5, 1.5],
];

function westEntry(out, detail) {
  const paved = [0.5, 0.52, 0.53];
  const halfWidth = 4.5;
  for (let i = 1; i < westApron.length; i++) {
    const [x0, low0, high0] = westApron[i - 1];
    const [x1, low1, high1] = westApron[i];
    const a = [x0, low0, -halfWidth];
    const b = [x0, high0, halfWidth];
    const c = [x1, high1, halfWidth];
    const d = [x1, low1, -halfWidth];
    panel(out, 'base', [a, b, c, d], paved);
    panel(out, 'base', [a, d, [x1, -2.3, -halfWidth], [x0, -2.3, -halfWidth]], paved);
    panel(out, 'base', [c, b, [x0, -2.3, halfWidth], [x1, -2.3, halfWidth]], paved);
  }
  const [toe, toeLow, toeHigh] = westApron[0];
  panel(
    out,
    'base',
    [
      [toe, -2.3, -halfWidth],
      [toe, -2.3, halfWidth],
      [toe, toeHigh, halfWidth],
      [toe, toeLow, -halfWidth],
    ],
    paved,
  );
  const entrance = [0.16, 0.26, 0.33];
  panel(
    out,
    'glass',
    [
      [-69.25, 1.5, -4],
      [-69.25, 1.5, 4],
      [-70.2, 3.92, 4],
      [-70.2, 3.92, -4],
    ],
    entrance,
  );
  if (!detail) return;
  for (const z of [-4, -2, 0, 2, 4]) {
    panel(
      out,
      'ribbon',
      [
        [-69.29, 1.5, z - 0.055],
        [-69.29, 1.5, z + 0.055],
        [-70.24, 3.92, z + 0.055],
        [-70.24, 3.92, z - 0.055],
      ],
      skirt,
    );
  }
}

function venue(out, tier) {
  const master = tier === 'master';
  const district = tier === 'district';
  const sides = master ? 92 : district ? 64 : 32;
  facade(out, sides, master ? 22 : district ? 11 : 6, master);
  cableRoof(out, sides, master ? 5 : 2);
  profile(
    out,
    [
      [-5.75, 69, 107, 'base', concrete],
      [0.5, 69, 107, 'base', concrete],
      [2.2, 67.3, 104.9, 'base', concrete],
    ],
    sides,
  );
  westEntry(out, master || district);
}

export const buildMaster = (out) => venue(out, 'master');
export const buildDistrict = (out) => venue(out, 'district');
export const buildSkyline = (out) => venue(out, 'skyline');
