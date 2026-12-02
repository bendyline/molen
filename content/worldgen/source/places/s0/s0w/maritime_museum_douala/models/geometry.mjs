/** Ship-stern shell, wrapped balconies and contrasting uprights in Bonanjo. */
import {
  beam,
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.86 },
  wall: { slot: 'wall', graph: 'stucco', roughness: 0.78 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.67 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.61 },
  glass: {
    slot: 'window',
    localRef: 'palette:#58757d',
    name: 'Museum ribbon glazing',
    roughness: 0.36,
  },
};
const ivory = rgb('d9d9cf'),
  cream = rgb('c3c5ba'),
  trim = rgb('a8aaa2');
const glass = rgb('587581'),
  dark = rgb('475b62'),
  roof = rgb('565d5d');
const red = rgb('a24e42'),
  blue = rgb('4b7483'),
  paleBlue = rgb('77959a');

function ring(row, n) {
  const [rx, rz, y, shift] = row;
  return Array.from({ length: n }, (_, i) => {
    const a = (-2 * Math.PI * i) / n;
    const c = Math.cos(a),
      s = Math.sin(a);
    return [
      Math.sign(c) * Math.pow(Math.abs(c), 0.66) * rx,
      y,
      Math.sign(s) * Math.pow(Math.abs(s), 0.63) * rz + shift,
    ];
  });
}
function deck(out, rows, slot, color, n) {
  loft(
    out,
    slot,
    rows.map((row) => ring(row, n)),
    color,
  );
}
function rail(out, y, w, d, shift, detail) {
  const n = [8, 11, 17, 20][detail];
  const points = ring([w, d, y, shift], n * 2).slice(n);
  for (let j = 1; j < points.length; j++) {
    const a = points[j - 1],
      b = points[j];
    beam(out, 'trim', a, b, 0.054, 0.058, trim);
    if (detail > 0) beam(out, 'trim', [a[0], a[1] - 0.67, a[2]], a, 0.054, 0.059, trim);
  }
}

function stern(out, detail) {
  const n = [12, 20, 30, 40][detail];
  deck(
    out,
    [
      [8, 7.29, -1.75, -1.02],
      [8.3, 7.56, 0.48, -1.02],
    ],
    'base',
    cream,
    n,
  );
  deck(
    out,
    [
      [7.25, 6.6, 0.44, -0.66],
      [7.75, 7.03, 4.2, -0.67],
    ],
    'wall',
    ivory,
    n,
  );
  deck(
    out,
    [
      [7.01, 6.5, 4.14, -0.52],
      [7.1, 6.56, 8.22, -0.5],
    ],
    'glass',
    glass,
    n,
  );
  deck(
    out,
    [
      [6.7, 6.3, 8.17, -0.46],
      [6.7, 6.3, 12.82, -0.46],
    ],
    'glass',
    paleBlue,
    n,
  );
  deck(
    out,
    [
      [8.18, 7.95, 4.04, -0.59],
      [8.22, 8.07, 4.66, -0.53],
    ],
    'wall',
    ivory,
    n,
  );
  deck(
    out,
    [
      [8.4, 8.17, 8.02, -0.52],
      [8.46, 8.24, 8.74, -0.41],
    ],
    'wall',
    ivory,
    n,
  );
  deck(
    out,
    [
      [7.27, 6.9, 12.55, -0.5],
      [7.32, 6.91, 13.24, -0.52],
    ],
    'wall',
    ivory,
    n,
  );

  box(out, 'wall', [-7.01, -0.68, 1.28], [-4.56, 12.37, 7.08], red);
  box(out, 'wall', [-6.92, 12.34, 1.32], [-4.62, 12.84, 7], red);
  box(out, 'glass', [0.9, 8.72, 5.9], [2.07, 13.72, 7.41], blue);
  box(out, 'glass', [-2.75, 0.5, 5.47], [0.7, 3.58, 6.9], dark);
  box(out, 'wall', [-6.66, 12.33, -3.45], [6.33, 14.28, 3.46], ivory);
  deck(
    out,
    [
      [8.33, 6.92, 13.61, -0.7],
      [8.22, 6.79, 14.57, -0.75],
      [6.7, 5.51, 15.7, -0.84],
    ],
    'roof',
    roof,
    n,
  );

  const portholes =
    detail === 0
      ? []
      : [
          [2.48, 0.67],
          [5.22, 0.49],
          [7.86, 0.45],
          [10.48, 0.39],
        ];
  for (const [y, r] of portholes) {
    const x = -6.03;
    const count = [0, 8, 12, 14][detail];
    const p = (z, radius) =>
      radialRing(0, radius, radius, count).map(([dx, , dy]) => [x + dx, y + dy, z]);
    loft(out, 'trim', [p(7.089, r * 1.05), p(7.2, r * 1.05)], trim);
    loft(out, 'glass', [p(7.195, r), p(7.225, r)], dark);
  }
  rail(out, 5.37, 8.19, 8.06, -0.54, detail);
  if (detail > 0) rail(out, 9.45, 8.42, 8.2, -0.42, detail);
  for (const x of [-3.51, -0.61, 2.4]) {
    box(out, 'base', [x - 0.15, 0.35, 5.95], [x + 0.15, 4.0, 6.27], ivory);
  }
  if (detail >= 2) {
    for (const x of [-3.7, -2.4, -1.0, 0.43, 2.58, 3.8]) {
      box(out, 'trim', [x - 0.035, 4.66, 6.12], [x + 0.035, 8.0, 6.2], cream);
    }
  }
}
// The rounded terraces occupy the bulge in W322262590, ahead of the lower wing.
function fittedStern(out) {
  const align = ([x, y, z]) => [5.8 + 0.9 * x, y, 2.7 + 0.87 * z];
  const face = (method, slot, ref, points, uv, color) => {
    const fitted = points.map(align);
    out[method](slot, ref, fitted, normalFor(fitted[0], fitted[1], fitted[2]), uv, color);
  };
  return {
    addTriangle(slot, ref, points, _normal, uv, color) {
      face('addTriangle', slot, ref, points, uv, color);
    },
    addQuad(slot, ref, points, _normal, uv, color) {
      face('addQuad', slot, ref, points, uv, color);
    },
    addConvexPolygon(slot, ref, points, _normal, uv, color) {
      face('addConvexPolygon', slot, ref, points, uv, color);
    },
  };
}

function sideWing(out, detail) {
  box(out, 'base', [-14.35,-1.75,-4.70], [4.2,0.45,4.72], cream);
  box(out, 'wall', [-14.16,0.35,-4.58], [4.0,8.62,4.58], ivory);
  box(out, 'roof', [-14.23,8.60,-4.66], [4.18,8.91,4.68], roof);
  box(out, 'wall', [-14.19,4.27,-4.6], [3.8,4.55,4.65], cream);
  for (const x of [-11.24,-7.83,-4.43]) {
    box(out, 'glass', [x - 1.32,5.44,4.58], [x + 1.32,7.06,4.65], glass);
    if (detail) {
      box(out, 'glass', [x - 1.29,1.92,4.57], [x + 1.29,3.45,4.64], dark);
      box(out, 'trim', [x - 0.03,5.43,4.64], [x + 0.03,7.08,4.68], cream);
    }
  }
}

function build(out, detail) {
  stern(fittedStern(out),detail);
  sideWing(out,detail);
  // Keep the two short treads on the building side of the mapped street drain.
  box(out, 'base', [3.12,-1.75,8.31], [6.62,0.22,9.03], cream);
  box(out, 'base', [3.12,-1.75,9.03], [6.62,-0.02,9.36], trim);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
