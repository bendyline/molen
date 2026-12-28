/** Obayashi's water-filled glass canopy and the section of Galaxy Plaza beneath it. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  quad,
  tube,
  tubePath,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  stone: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.88, metallic: 0 },
  steel: { graph: 'metal_painted', slot: 'trim', roughness: 0.48, metallic: 0.15 },
  floor: { graph: 'tile_ceramic', slot: 'roof', roughness: 0.76, metallic: 0 },
  glass: {
    localRef: 'palette:#ffffff',
    slot: 'window',
    roughness: 0.25,
    metallic: 0.08,
    alphaMode: 'BLEND',
    baseColorFactor: [1, 1, 1, 0.57],
    doubleSided: true,
  },
  water: {
    localRef: 'palette:#ffffff',
    slot: 'roof',
    roughness: 0.16,
    metallic: 0.02,
    alphaMode: 'BLEND',
    baseColorFactor: [1, 1, 1, 0.67],
    doubleSided: true,
  },
};
const white = [0.837, 0.856, 0.789];
const steel = [0.526, 0.61, 0.602];
const water = [0.159, 0.536, 0.631];
const glass = [0.392, 0.647, 0.653];
const pavement = [0.626, 0.62, 0.562];
const shadow = [0.361, 0.443, 0.44];
const navy = [0.035, 0.073, 0.208];
const parkGrade = 7.8;
// City of Nagoya's measured 36 × 126 m opening above the Galaxy Plaza floor.
const openingRadiusX = 18;
const openingRadiusZ = 63;
const tau = 2 * Math.PI;
const row = (x, y, z, n) =>
  Array.from({ length: n }, (_, i) => [
    x * Math.sin((i * tau) / n),
    y,
    z * Math.cos((i * tau) / n),
  ]);
const tone = (color, exposure) => color.map((v) => v * exposure);

function panel(out, slot, points, color) {
  quad(out, slot, points, normalFor(...points.slice(0, 3)), color);
}
function annulus(out, slot, inside, outside, color, underside = false) {
  for (let i = 0; i < inside.length; i++) {
    const j = (i + 1) % inside.length;
    const points = [inside[i], outside[i], outside[j], inside[j]];
    panel(out, slot, underside ? points.reverse() : points, color);
  }
}
function wall(out, slot, lo, hi, color) {
  for (let i = 0; i < lo.length; i++) {
    const j = (i + 1) % lo.length;
    panel(out, slot, [lo[i], lo[j], hi[j], hi[i]], color);
  }
}
function fill(out, slot, points, color) {
  out.addConvexPolygon(slot, 'palette:#ffffff', points, [0, 1, 0], (p) => [p[0], p[2]], color);
}

function plaza(out, n, tier) {
  const deck = row(20, parkGrade, 64.5, n);
  const lip = row(openingRadiusX, parkGrade + 0.055, openingRadiusZ, n);
  const floor = row(openingRadiusX - 0.15, 0, openingRadiusZ - 0.15, n);
  fill(out, 'floor', floor, pavement);
  wall(out, 'stone', [...floor].reverse(), [...lip].reverse(), shadow);
  annulus(out, 'floor', lip, deck, pavement);
  wall(out, 'stone', row(20, 0, 64.5, n), deck, pavement);
  if (tier === 'skyline') return;
  const angleStep = tier === 'master' ? 2 : 4;
  for (let i = 1; i < n; i += angleStep) {
    const a = lip[i],
      b = lip[(i + angleStep) % n];
    if (Math.abs(a[2]) > 48) continue;
    const c = a.map((v, k) => (k === 1 ? 0.8 : v * 0.926));
    const d = b.map((v, k) => (k === 1 ? 0.8 : v * 0.926));
    panel(
      out,
      'glass',
      [d, c, [c[0] * 1.019, 5.72, c[2] * 1.014], [d[0] * 1.019, 5.72, d[2] * 1.014]],
      glass,
    );
  }
  tubePath(
    out,
    'steel',
    row(openingRadiusX + 0.1, parkGrade + 0.93, openingRadiusZ + 0.1, n),
    0.09,
    steel,
    4,
    true,
  );
  for (let i = 0; i < n; i += tier === 'master' ? 2 : 4) {
    const [x, y, z] = lip[i];
    tube(out, 'steel', [x, y - 0.04, z], [x, y + 0.9, z], 0.058, steel, 4);
  }
}

// Follow the straight eastern bank and the stair recess in OSM water 6831164152.
// The south stair and lift share that recess. Flight and platform dimensions are estimates.
function rooftop(out, tier) {
  const banks = [
    [-47, -0.8, 0.8], [-44, -4.3, 4.1], [-39, -6.8, 6.7], [-31, -9.1, 9.1],
    [-20, -10.8, 9.1], [0, -12, 9], [16, -11.2, 9], [23.7, -10.1, 8.9],
    [23.7, -10.1, -4.6], [39.3, -7, -4.6], [39.3, -7, 5.6], [44, -4.1, 3.5],
    [47, -0.7, 0.8],
  ];
  const edge = [];
  for (let i = 1; i < banks.length; i++) {
    const [z0, a, b] = banks[i - 1];
    const [z1, c, d] = banks[i];
    if (z1 > z0)
      fill(out, 'water', [[a, 21.48, z0], [c, 21.48, z1], [d, 21.48, z1], [b, 21.48, z0]], water);
  }
  for (const [z, x] of banks) {
    if (edge.at(-1)?.[2] !== z) edge.push([x, 21.5, z]);
  }
  for (const [z, , x] of [...banks].reverse()) edge.push([x, 21.5, z]);
  if (tier !== 'skyline') tubePath(out, 'steel', edge, 0.1, steel, 4, true);
  box(out, 'glass', [-4, 0, 28], [-0.9, 22, 31.2], glass);
  if (tier === 'skyline') return;
  for (const x of [-4, -0.9])
    for (const z of [28, 31.2]) {
      box(out, 'steel', [x - 0.11, 0, z - 0.11], [x + 0.11, 21.99, z + 0.11], steel);
    }
  box(out, 'steel', [1.9, 0, 31.9], [2.5, 21.38, 36.4], shadow);
  if (tier !== 'master') {
    for (let i = 1; i < 7; i++) {
      const y = i * 21.38 / 6;
      box(out, 'steel', [0.1, y - 0.26, 31], [4.3, y, 37.5], navy);
    }
    return;
  }
  for (let i = 0; i < 6; i++) {
    const x = i % 2 === 0 ? 0.95 : 3.45;
    const start = i % 2 === 0 ? 31.5 : 36.8;
    const end = i % 2 === 0 ? 36.8 : 31.5;
    const rise = 21.38 / 6;
    const y = rise * (i + 1);
    box(out, 'steel', [0.1, y - 0.22, end - 0.8], [4.3, y, end + 0.8], steel);
    for (const side of [-1, 1]) {
      const sx = x + side * 0.76;
      tube(out, 'steel', [sx, y - rise + 0.6, start], [sx, Math.min(21.93, y + 0.6), end], 0.072, steel, 5);
      tube(out, 'steel', [sx, y - 0.05, end], [sx, Math.min(21.93, y + 0.6), end], 0.055, steel, 5);
    }
    for (let j = 0; j < 16; j++) {
      const z = start + (end - start) * (j + 0.5) / 16;
      const top = y - rise + rise * (j + 1) / 16;
      box(out, 'steel', [x - 0.79, Math.max(0, top - 0.25), z - 0.17], [x + 0.79, top, z + 0.17], navy);
    }
  }
}

function canopy(out, n, tier) {
  const outRim = row(18, 21.56, 53, n);
  const rimUnderside = row(17.6, 20.6, 52.95, n);
  const glassEdge = row(15.1, 21.39, 47.8, n);

  wall(out, 'steel', rimUnderside, outRim, white);
  annulus(out, 'steel', row(14.45, 20.19, 47.75, n), rimUnderside, tone(white, 0.9), true);
  annulus(out, 'glass', glassEdge, outRim, glass);
  fill(out, 'glass', glassEdge, glass);
  rooftop(out, tier);
  if (tier === 'skyline') {
    wall(out, 'steel', row(17.22, 21.56, 52.5, n), row(17.22, 22, 52.5, n), steel);
  } else {
    tubePath(out, 'steel', row(17.46, 21.9, 52.39, n), 0.1, white, 4, true);
    for (let i = 0; i < n; i += 2) {
      const [x, , z] = outRim[i];
      tube(
        out,
        'steel',
        [x * 0.972, 21.51, z * 0.99],
        [x * 0.972, 21.89, z * 0.99],
        0.052,
        steel,
        4,
      );
    }
    const spacing = tier === 'master' ? 3.1 : 5.4;
    for (let z = -46.5; z <= 47; z += spacing) {
      const half = 15.0 * Math.sqrt(1 - (z / 48) * (z / 48));
      tube(out, 'steel', [-half, 21.21, z], [half, 21.21, z], 0.105, white, 4);
    }
    for (let x = -12.25; x <= 12.5; x += spacing) {
      const halfZ = 47.5 * Math.sqrt(1 - (x / 15.2) * (x / 15.2));
      tube(out, 'steel', [x, 21.14, -halfZ], [x, 21.14, halfZ], 0.081, steel, 4);
    }
  }
  const ring = row(14.6, 18.35, 48, n).map(([x, y, z]) => [
    x, y - 3.7 * Math.sin(Math.PI * z / 55) ** 2, z,
  ]);
  if (tier !== 'skyline') {
    tubePath(out, 'steel', ring, 0.46, white, tier === 'master' ? 8 : 4, true);
    for (let i = 0; i < n; i += tier === 'master' ? 2 : 4) {
      const [x, y, z] = ring[i];
      tube(out, 'steel', [x, y, z], [x * 1.04, 20.85, z * 1.01], 0.19, white, 5);
    }
  }
  for (const x of [-1, 1]) {
    for (const z of [-1, 1]) {
      const cx = x * 11.84;
      const cz = z * 28;
      const foot = [cx, 0, cz];
      tube(out, 'steel', foot, [cx, 13.5, cz], 1.15, navy, tier === 'master' ? 12 : 6);
      tube(out, 'steel', [cx, 13.4, cz], [cx, 20.85, cz], 0.55, white, 6);
    }
  }
}

function oasis(out, tier) {
  const n = tier === 'master' ? 80 : tier === 'district' ? 40 : 24;
  plaza(out, n, tier);
  canopy(out, n, tier);
}

export const buildMaster = outward((out) => oasis(out, 'master'), { open: ['glass', 'water'] });
export const buildDistrict = outward((out) => oasis(out, 'district'), { open: ['glass', 'water'] });
export const buildSkyline = outward((out) => oasis(out, 'skyline'), { maxTriangles: 1000 });
