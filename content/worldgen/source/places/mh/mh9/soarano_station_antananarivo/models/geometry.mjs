import {
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  body: { graph: 'plaster_lime', slot: 'wall', roughness: 0.9, metallic: 0 },
  stone: { graph: 'stone_limestone', slot: 'trim', roughness: 0.87, metallic: 0 },
  tiles: { graph: 'clay_fired', slot: 'roof', roughness: 0.9, metallic: 0 },
  plinth: { graph: 'stone_sandstone', slot: 'foundation', roughness: 0.89, metallic: 0 },
  metal: { graph: 'metal_painted', slot: 'trim', roughness: 0.69, metallic: 0.29 },
  glass: { localRef: 'palette:#ffffff', slot: 'trim', roughness: 0.43, metallic: 0.14 },
};
const rose = [0.79, 0.57, 0.43];
const white = [0.93, 0.85, 0.71];
const clay = [0.46, 0.28, 0.24];
const plinth = [0.74, 0.64, 0.5];
const iron = [0.31, 0.3, 0.26];
const window = [0.23, 0.29, 0.28];
const footing = -1.72;

function ring(x0, x1, y, z0, z1) {
  return [
    [x0, y, z1],
    [x1, y, z1],
    [x1, y, z0],
    [x0, y, z0],
  ];
}

function opening(out, x, y, face, radius, shoulder, n, detailed) {
  const z = face + Math.sign(face) * 0.035;
  const s = Math.sign(z);
  const rect = [
    [x - radius, y, z],
    [x + radius, y, z],
    [x + radius, y + shoulder, z],
    [x - radius, y + shoulder, z],
  ];
  quad(out, 'glass', s > 0 ? rect : rect.reverse(), [0, 0, s], window);
  const arc = (i, r, depth) => {
    const a = (i * Math.PI) / n;
    return [x + r * Math.cos(a), y + shoulder + r * Math.sin(a), depth];
  };
  for (let i = 0; i < n; i++) {
    const pts = [[x, y + shoulder, z], arc(i, radius, z), arc(i + 1, radius, z)];
    if (s < 0) pts.reverse();
    out.addTriangle(
      'glass',
      'palette:#ffffff',
      pts,
      [0, 0, s],
      [
        [0.5, 0],
        [0, 1],
        [1, 1],
      ],
      window,
    );
    if (detailed) {
      const depth = z + s * 0.024;
      const rim = [
        arc(i, radius, depth),
        arc(i, radius + 0.19, depth),
        arc(i + 1, radius + 0.19, depth),
        arc(i + 1, radius, depth),
      ];
      if (s < 0) rim.reverse();
      quad(out, 'stone', rim, [0, 0, s], white);
    }
  }
  box(
    out,
    'stone',
    [x - radius - 0.18, y - 0.17, z - 0.1],
    [x + radius + 0.18, y - 0.015, z + 0.1],
    white,
  );
  if (detailed) {
    box(
      out,
      'metal',
      [x - 0.044, y, z - 0.035],
      [x + 0.044, y + shoulder + radius - 0.07, z + 0.035],
      iron,
    );
    box(
      out,
      'metal',
      [x - radius, y + shoulder * 0.84, z - 0.03],
      [x + radius, y + shoulder * 0.84 + 0.065, z + 0.03],
      iron,
    );
  }
}

function medallion(out, x, y, z, r, sides, slot, tint) {
  const p = (i) => [
    x + r * Math.cos((2 * Math.PI * i) / sides),
    y + r * Math.sin((2 * Math.PI * i) / sides),
    z,
  ];
  for (let i = 0; i < sides; i++) {
    out.addTriangle(
      slot,
      'palette:#ffffff',
      [[x, y, z], p(i), p(i + 1)],
      [0, 0, 1],
      [
        [0.5, 0.5],
        [0, 0],
        [1, 0],
      ],
      tint,
    );
  }
}

function station(out, detail) {
  box(out, 'plinth', [-26.84, footing, -10.36], [26.84, 0.48, 8.04], plinth);
  box(out, 'body', [-26.84, 0.48, -10.36], [26.84, 8.86, 8.04], rose);
  box(out, 'plinth', [-3.36, footing, 8.04], [3.56, 0.48, 10.36], plinth);
  box(out, 'body', [-3.36, 0.48, 8.04], [3.56, 11.29, 10.36], rose);
  box(out, 'stone', [-27.14, 8.32, -10.58], [27.14, 8.86, 8.38], white);
  for (const [x0, x1] of [
    [-26.84, -3.57],
    [3.57, 26.84],
  ]) {
    loft(
      out,
      'tiles',
      [
        ring(x0 - 0.28, x1 + 0.38, 8.86, -10.66, 8.43),
        ring(x0 + 4.15, x1 - 4.15, 13.02, -1.71, -0.35),
      ],
      clay,
    );
  }
  loft(
    out,
    'tiles',
    [ring(-4.25, 4.27, 8.87, -10.64, 9.75), ring(-1.02, 1.16, 13.2, -3.48, 6.53)],
    clay,
  );
  loft(
    out,
    'stone',
    [ring(-3.57, 3.77, 10.97, 8.3, 10.42), ring(-3.57, 3.77, 11.32, 8.3, 10.42)],
    white,
  );
  loft(
    out,
    'body',
    [ring(-3.57, 3.77, 11.29, 8.3, 10.37), ring(-2.13, 2.42, 13.57, 8.7, 10.37)],
    rose,
  );
  loft(
    out,
    'stone',
    [ring(-3.58, 3.77, 13.57, 8.7, 10.58), ring(-2.25, 2.53, 13.95, 8.8, 10.52)],
    white,
  );
  box(out, 'stone', [-1.18, 13.95, 9.25], [1.37, 14.59, 10.46], white);
  box(out, 'stone', [-0.35, 14.59, 9.67], [0.53, 15.49, 10.12], white);
  const clockSides = [10, 14, 20, 28][detail];
  medallion(out, 0.11, 12.19, 10.4, 1.06, clockSides, 'metal', iron);
  medallion(out, 0.11, 12.19, 10.42, 0.88, clockSides, 'stone', white);
  if (detail > 0) {
    box(out, 'metal', [0.06, 12.18, 10.434], [0.16, 12.81, 10.465], iron);
    box(out, 'metal', [0.11, 12.14, 10.434], [0.53, 12.25, 10.465], iron);
  }

  const n = [5, 8, 10, 12][detail];
  for (const x of [-24, -18.67, -13.34, -8.01, 8.19, 13.52, 18.85, 24.18]) {
    opening(out, x, 1.35, 8.04, 1.35, 2.86, n, detail >= 2);
    if (detail > 0) opening(out, x, 1.78, -10.36, 1.18, 2.45, n, false);
  }
  opening(out, 0.1, 0.48, 10.36, 2.27, 3.7, n, detail > 0);
  for (const x of [-26.4, -5.7, 5.7, 26.4]) {
    box(out, 'stone', [x - 0.31, 0.49, 8.03], [x + 0.31, 8.32, 8.19], white);
    if (detail === 3) {
      for (const y of [1.12, 2.93, 4.74, 6.55]) {
        box(out, 'stone', [x - 0.37, y, 8.15], [x + 0.37, y + 0.23, 8.25], white);
      }
    }
  }
  box(out, 'stone', [-7.12, -0.66, 10.3], [7.12, 0.26, 11.25], plinth);
  if (detail > 0) {
    box(out, 'stone', [-26.64, 6.43, 8.05], [26.64, 6.61, 8.2], white);
  }
}

export const buildSkyline = (out) => station(out, 0);
export const buildDistrict = (out) => station(out, 1);
export const buildStreet = (out) => station(out, 2);
export const buildMaster = (out) => station(out, 3);
