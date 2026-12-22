/** Holkar's compact pavilion group and the four-sided cricket bowl. */
import {
  beam,
  beamPath,
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.88 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.73 },
  seats: { slot: 'trim', graph: 'metal_painted', roughness: 0.82 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.8 },
  sheet: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.84 },
  grass: {
    slot: 'foundation',
    localRef: 'palette:#748957',
    name: 'Cricket turf and wicket',
    roughness: 0.94,
  },
  glass: {
    slot: 'window',
    localRef: 'palette:#476265',
    name: 'Media and corporate box glazing',
    roughness: 0.4,
  },
};
const concrete = rgb('a8ada2'),
  pale = rgb('bdc1b4'),
  gray = rgb('697976');
const blue = rgb('5d7e9d'),
  yellow = rgb('b59e56'),
  dark = rgb('505b56');
const grass = rgb('768d56'),
  wicket = rgb('a3a474'),
  dirt = rgb('b0a57e');
const fabric = rgb('aeaea4'),
  metal = rgb('87918b'),
  glass = rgb('576e71');

function B(out, slot, x0, x1, z0, z1, y0, y1, color) {
  box(out, slot, [x0, y0, z0], [x1, y1, z1], color);
}
function Q(out, slot, pts, col) {
  quad(out, slot, pts, normalFor(...pts), col);
}

function outfield(out, detail) {
  const n = [14, 22, 30, 42][detail];
  loft(out, 'grass', [radialRing(-0.3, 64.5, 64.7, n), radialRing(0.082, 64.5, 64.7, n)], grass);
  loft(
    out,
    'base',
    [radialRing(0.11, 64.52, 64.71, n).reverse(), radialRing(0.11, 66.8, 67.6, n).reverse()],
    dirt,
    { cap: false },
  );
  const rows = detail > 0 ? 9 : 3;
  for (let i = 0; i < rows; i++) {
    const x = -12.15 + (i * 24.3) / rows;
    B(out, 'grass', x, x + 24.3 / rows, -10.1, 10.1, 0.092, 0.111, i % 2 ? wicket : dirt);
  }
  if (detail > 0) {
    const rim = radialRing(0.145, 64.02, 64.21, n);
    beamPath(out, 'grass', rim, 0.095, 0.025, pale, true);
    for (const z of [-8.2, 8.2]) {
      beam(out, 'grass', [-1.53, 0.167, z], [1.53, 0.167, z], 0.092, 0.018, pale);
      if (detail > 1)
        for (const x of [-0.12, 0, 0.12])
          beam(out, 'metal', [x, 0.14, z], [x, 0.86, z], 0.03, 0.03, wicket);
    }
  }
}
function seating(out, detail) {
  const n = [14, 22, 30, 42][detail],
    rows = [4, 7, 12, 15][detail];
  for (let row = 0; row < rows; row++) {
    const a = row / rows,
      b = (row + 1) / rows;
    const y = 0.14 + 11.7 * a;
    const inside = radialRing(y, 66.77 + 19.79 * a, 67.57 + 19.61 * a, n);
    const edge = radialRing(y, 66.77 + 19.79 * b, 67.57 + 19.61 * b, n);
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      const walk = i % 7 === 0 || row % 6 === 0;
      const slot = walk ? 'base' : 'seats';
      const color = walk ? concrete : Math.floor(i / (n / 8)) % 3 === 0 ? yellow : blue;
      Q(out, slot, [inside[j], inside[i], edge[i], edge[j]], color);
      const high = (p) => [p[0], p[1] + 11.7 / rows, p[2]];
      Q(out, 'base', [edge[j], edge[i], high(edge[i]), high(edge[j])], row % 2 ? pale : concrete);
    }
  }
  loft(
    out,
    'base',
    [
      radialRing(0, 84.79, 85.58, n),
      radialRing(7.0, 86.67, 87.08, n),
      radialRing(12.14, 86.86, 87.53, n),
    ],
    concrete,
    { cap: false },
  );
  const pieces = [1, 4, 6, 8][detail];
  for (const side of [-1, 1]) {
    const edge = (angle, x, z, y) => [side * x * Math.cos(angle), y, z * Math.sin(angle)];
    const angle = (i) => -0.44 + (0.88 * i) / pieces;
    for (let i = 0; i < pieces; i++) {
      const a = angle(i),
        b = angle(i + 1);
      const points = [
        edge(a, 77, 77.7, 13.8),
        edge(b, 77, 77.7, 13.8),
        edge(b, 87.02, 87.26, 13.01),
        edge(a, 87.02, 87.26, 13.01),
      ];
      Q(out, 'sheet', side > 0 ? points : [...points].reverse(), metal);
    }
    for (const a of [-0.426, -0.282, -0.14, 0, 0.14, 0.282, 0.426]) {
      beam(
        out,
        'metal',
        edge(a, 86.65, 87.07, 11.96),
        edge(a, 86.89, 87.2, 13.05),
        0.159,
        0.167,
        gray,
      );
    }
  }
}
function pavilion(out, s, detail) {
  const south = s > 0,
    width = south ? 66.7 : 47.85,
    baseH = south ? 14.1 : 11.9,
    h = south ? 21.15 : 18.68;
  const bounds = (a, b) => (s > 0 ? [a, b] : [-b, -a]);
  const [z0, z1] = bounds(south ? 71.7 : 73.28, south ? 91.2 : 89.3);
  B(out, 'base', -width / 2, width / 2, z0, z1, 0.09, baseH, concrete);
  const [f0, f1] = bounds(69.95, 84.85);
  B(out, 'base', -width * 0.47, width * 0.47, f0, f1, baseH - 0.39, h, pale);
  const [gl0, gl1] = bounds(69.8, 70.03);
  for (const y of south ? [14.91, 17.79] : [13.37, 15.91]) {
    B(out, 'glass', -width * 0.42, width * 0.42, gl0, gl1, y, y + 1.64, glass);
    if (detail > 0)
      for (let x = -width * 0.4; x < width * 0.41; x += 4.2)
        B(out, 'metal', x - 0.092, x + 0.092, gl0 - 0.026, gl1 + 0.026, y - 0.03, y + 1.66, gray);
  }
  const sections = [3, 5, 7, 11][detail];
  for (let i = 0; i < sections; i++) {
    const x = -width * 0.53 + (i * width * 1.06) / sections,
      b = -width * 0.53 + ((i + 1) * width * 1.06) / sections;
    const lift = (y) => 0.38 * Math.cos(y * 0.21);
    const points = [
      [x, h + 2.24 + lift(x), s * 65.64],
      [x, h + 1.07, s * 91.35],
      [b, h + 1.07, s * 91.35],
      [b, h + 2.24 + lift(b), s * 65.64],
    ];
    const face = s > 0 ? points : [...points].reverse();
    Q(out, 'roof', face, fabric);
    Q(
      out,
      'roof',
      [...face].reverse().map(([x, y, z]) => [x, y - 0.22, z]),
      fabric,
    );
  }
  for (const t of [-0.43, -0.18, 0.18, 0.43]) {
    const x = width * t;
    beam(out, 'metal', [x, h - 0.2, s * 88.69], [x, h + 1.16, s * 88.69], 0.22, 0.24, gray);
    if (detail > 0)
      beam(out, 'metal', [x, h + 1.13, s * 88.4], [x, h + 1.94, s * 67.49], 0.19, 0.2, gray);
  }
}
function lights(out, detail) {
  for (const x of [-77.0, 77.0])
    for (const z of [-45, 0, 45]) {
      B(out, 'base', x - 1.2, x + 1.2, z - 1.2, z + 1.2, -0.33, 0.72, concrete);
      beam(out, 'metal', [x, 0.5, z], [x, 37.58, z], 0.53, 0.47, gray);
      B(out, 'metal', x - 1.64, x + 1.64, z - 0.32, z + 0.32, 36.42, 38.4, metal);
      if (detail > 0)
        for (const u of [-1.13, -0.38, 0.38, 1.13])
          B(out, 'metal', x + u - 0.17, x + u + 0.17, z - 0.37, z - 0.31, 36.89, 37.98, pale);
    }
}
function build(out, detail) {
  outfield(out, detail);
  seating(out, detail);
  for (const s of [-1, 1]) pavilion(out, s, detail);
  lights(out, detail);
}
export const buildSkyline = outward((out) => build(out, 0), { maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1));
export const buildStreet = outward((out) => build(out, 2));
export const buildCloseup = outward((out) => build(out, 3));
