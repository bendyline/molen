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
const lawn = [0.293, 0.443, 0.246];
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
  const deck = row(32.5, parkGrade, 64.5, n);
  const lip = row(openingRadiusX, parkGrade, openingRadiusZ, n);
  const floor = row(openingRadiusX - 0.15, 0, openingRadiusZ - 0.15, n);
  fill(out, 'floor', floor, pavement);
  wall(out, 'stone', [...floor].reverse(), [...lip].reverse(), shadow);
  annulus(out, 'floor', lip, deck, pavement);
  wall(out, 'stone', row(32.5, 0, 64.5, n), deck, pavement);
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
  for (const x of [-1, 1]) {
    box(
      out,
      'floor',
      [x * 28.8 - 1.2, parkGrade, -24],
      [x * 28.8 + 1.2, parkGrade + 0.16, 23.5],
      lawn,
    );
  }
}

function canopy(out, n, tier) {
  const outRim = row(18, 21.56, 53, n);
  const rimUnderside = row(17.6, 20.6, 52.95, n);
  const glassEdge = row(15.1, 21.39, 47.8, n);
  const poolEdge = row(13.1, 21.42, 42, n);
  const deepEdge = row(11.95, 21.32, 41.1, n);
  wall(out, 'steel', rimUnderside, outRim, white);
  annulus(out, 'steel', row(14.45, 20.19, 47.75, n), rimUnderside, tone(white, 0.9), true);
  annulus(out, 'glass', glassEdge, outRim, glass);
  annulus(out, 'steel', poolEdge, glassEdge, tone(white, 0.97));
  wall(out, 'steel', deepEdge, poolEdge, steel);
  fill(out, 'water', deepEdge, water);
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
  for (const x of [-1, 1]) {
    for (const z of [-1, 1]) {
      const cx = x * 13.3;
      const cz = z * 28.2;
      const start = [cx, 0.22, cz],
        top = [x * 12.5, 20.98, z * 28.9];
      box(out, 'stone', [cx - 0.7, 0, cz - 0.7], [cx + 0.7, 0.28, cz + 0.7], pavement);
      tubePath(out, 'steel', [start, [x * 11.2, 10.25, z * 26.8], top], 0.57, white, 6);
      tube(out, 'steel', [x * 11.25, 14, z * 27.14], [x * 13.66, 20.98, z * 23.8], 0.25, white, 5);
    }
  }
  box(out, 'glass', [13.89, 0, -4.1], [16.44, 21.92, -0.9], glass);
  for (const x of [13.85, 16.48])
    box(out, 'steel', [x - 0.076, 0, -4.21], [x + 0.076, 22, -0.79], steel);
}

function oasis(out, tier) {
  const n = tier === 'master' ? 80 : tier === 'district' ? 44 : 24;
  plaza(out, n, tier);
  canopy(out, n, tier);
}

export const buildMaster = outward((out) => oasis(out, 'master'), { open: ['glass', 'water'] });
export const buildDistrict = outward((out) => oasis(out, 'district'), { open: ['glass', 'water'] });
export const buildSkyline = outward((out) => oasis(out, 'skyline'), { open: ['glass', 'water'], maxTriangles: 1000 });
