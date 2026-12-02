import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  red: { graph: 'metal_standing_seam', slot: 'roof', roughness: 0.69, metallic: 0.25 },
  cream: { graph: 'concrete_panel', slot: 'wall', roughness: 0.86, metallic: 0 },
  roof: { graph: 'concrete_plain', slot: 'roof', roughness: 0.92, metallic: 0 },
  base: { graph: 'stone_granite', slot: 'foundation', roughness: 0.9, metallic: 0 },
  fascia: { graph: 'metal_painted', slot: 'trim', roughness: 0.64, metallic: 0.22 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.24, metallic: 0.22 },
};
const red = [0.58, 0.2, 0.18];
const darkRed = [0.44, 0.13, 0.15];
const lightRed = [0.68, 0.27, 0.23];
const cream = [0.82, 0.77, 0.64];
const apron = [0.68, 0.63, 0.53];
const dark = [0.21, 0.23, 0.23];
const glass = [0.16, 0.29, 0.28];
const gray = [0.48, 0.45, 0.4];

// Exterior survey outline from retained OpenStreetMap W232724407 in local metres.
const roofOutline = [
  [-25.59, 40.79],
  [-22.3, 43.77],
  [-17.76, 46.43],
  [-12.59, 48.31],
  [-6.32, 49.88],
  [1.35, 49.72],
  [6.52, 48.47],
  [10.28, 46.43],
  [16.08, 47.05],
  [23.59, 45.81],
  [29.24, 42.82],
  [33.46, 38.44],
  [35.82, 33.74],
  [37.23, 29.98],
  [38.18, 26.38],
  [42.29, 22.83],
  [45.35, 19.21],
  [47.29, 14.86],
  [48.89, 9.55],
  [49.13, 3.75],
  [48.74, -0.52],
  [47.69, -4.63],
  [45.12, -8.94],
  [45.19, -13.32],
  [44.3, -18.56],
  [43, -23.39],
  [41.28, -27.27],
  [38.45, -31.05],
  [34.55, -35.11],
  [29.52, -37.8],
  [26.94, -38.73],
  [24.51, -39.6],
  [21.43, -41.9],
  [18.78, -44.73],
  [15.79, -46.25],
  [12.09, -47.7],
  [8.3, -48.59],
  [4.76, -49.15],
  [0.65, -49.15],
  [-3.93, -48.1],
  [-7.4, -46.98],
  [-9.98, -45.53],
  [-12.07, -43.44],
  [-15.13, -43.59],
  [-19.64, -42.87],
  [-23.99, -41.67],
  [-26.26, -40.83],
  [-28.19, -39.73],
  [-29.83, -38.77],
  [-31.6, -37.54],
  [-33.29, -35.86],
  [-34.44, -34.3],
  [-35.99, -31.59],
  [-37.93, -28.13],
  [-39.2, -25.57],
  [-40.02, -23.62],
  [-43.02, -20.27],
  [-46.35, -16.09],
  [-48.54, -11.71],
  [-49.96, -5.91],
  [-50.15, -0.97],
  [-49.11, 3.6],
  [-47.11, 8.64],
  [-45.4, 11.11],
  [-43.4, 12.45],
  [-43.54, 13.94],
  [-43.54, 16.32],
  [-43.29, 18.85],
  [-42.8, 21.2],
  [-42.06, 23.48],
  [-41.12, 26.07],
  [-39.54, 28.88],
  [-36.93, 33.25],
  [-32.66, 37.9],
  [-28.75, 40.1],
];

function loftRows(out, slot, a, b, color) {
  for (let i = 0; i < a.length; i++) {
    const j = (i + 1) % a.length;
    const p = [a[i], a[j], b[j], b[i]];
    quad(out, slot, p, normalFor(...p.slice(0, 3)), color);
  }
}

function circularRows(out, detail) {
  const step = [4, 2, 1][detail];
  const outline = roofOutline.filter((_, i) => i % step === 0);
  const row = (radius, y, flare = 0) =>
    outline.map(([x, z]) => {
      const theta = Math.atan2(z, x);
      return [x * radius, y + flare * Math.cos(8 * theta + 1.71), z * radius];
    });
  const base = row(0.87, 0);
  const portalSill = row(0.87, 0.88);
  const portalTop = row(0.91, 7.85);
  loftRows(out, 'base', base, portalSill, gray);
  loftRows(out, 'glass', portalSill, portalTop, glass);
  loftRows(out, 'fascia', portalTop, row(0.96, 9.93), dark);
  const lowerEdge = row(0.99, 10.88, 0.34);
  loftRows(out, 'cream', row(0.96, 9.93), lowerEdge, cream);
  loftRows(out, 'red', lowerEdge, row(1, 13.42, 0.43), red);
  loftRows(out, 'red', row(1, 13.42, 0.43), row(0.8, 16.79, 0.66), lightRed);
  loftRows(out, 'fascia', row(0.8, 16.79, 0.66), row(0.78, 17.62, 0.54), dark);
  loftRows(out, 'red', row(0.78, 17.62, 0.54), row(0.81, 20.15, 0.53), darkRed);
  loftRows(out, 'red', row(0.81, 20.15, 0.53), row(0.65, 23.71, 0.66), lightRed);
  loftRows(out, 'cream', row(0.65, 23.71, 0.66), row(0.61, 24.39, 0.61), cream);
  loftRows(out, 'red', row(0.61, 24.39, 0.61), row(0.6, 27.28, 0.62), red);
  const crown = row(0.58, 27.38);
  const inner = row(0.39, 24.4);
  loftRows(out, 'roof', crown, inner, apron);
  const center = [0, 24.39, 0];
  for (let i = 0; i < inner.length; i++) {
    const p = [center, inner[i], inner[(i + 1) % inner.length]];
    out.addTriangle(
      'roof',
      'palette:#ffffff',
      p,
      normalFor(...p),
      [
        [0.5, 0.5],
        [0, 0],
        [1, 0],
      ],
      gray,
    );
  }
  if (detail > 0)
    for (let i = 0; i < base.length; i++) {
      const a = portalSill[i];
      const b = portalTop[i];
      beam(
        out,
        'fascia',
        [a[0] * 1.008, a[1], a[2] * 1.008],
        [b[0] * 1.008, b[1], b[2] * 1.008],
        0.16,
        0.15,
        dark,
      );
    }
}

function approach(out, detail) {
  const stepCount = detail === 0 ? 4 : 10;
  for (let i = 0; i < stepCount; i++) {
    const u = i / stepCount;
    box(
      out,
      'base',
      [-9.9 + u * 2.1, 0.248 * i, -59.5 + 11.01 * u],
      [20.3 - u * 2.1, 0.248 * (i + 1), -41.8],
      gray,
    );
  }
  box(out, 'fascia', [-9.48, 6.58, -51.09], [20.18, 7.31, -40.62], dark);
  if (detail > 0) {
    for (const x of [-8.1, 18.84])
      beam(out, 'fascia', [x, 1.92, -47.8], [x, 6.73, -47.8], 0.39, 0.44, dark);
  }
}

function upperCourt(out, detail) {
  const sides = [14, 22, 36][detail];
  const row = (r, y) =>
    Array.from({ length: sides }, (_, i) => {
      const a = (-2 * Math.PI * i) / sides;
      return [r * Math.cos(a), y, r * Math.sin(a)];
    });
  const steps = [
    [25, 25.9],
    [25.01, 28],
    [24.61, 28],
    [24.61, 27.39],
    [23.58, 27.39],
    [23.58, 26.74],
    [22.56, 26.74],
    [22.56, 26.09],
    [21.14, 26.09],
    [21.14, 25.45],
    [20.02, 25.45],
    [20.02, 24.41],
  ];
  for (let i = 1; i < steps.length; i++)
    loftRows(
      out,
      i < 3 ? 'cream' : 'roof',
      row(...steps[i - 1]),
      row(...steps[i]),
      i < 3 ? cream : apron,
    );
}

function build(out, detail) {
  circularRows(out, detail);
  approach(out, detail);
  upperCourt(out, detail);
}
export const buildMaster = (out) => build(out, 2);
export const buildDistrict = (out) => build(out, 1);
export const buildSkyline = (out) => build(out, 0);
