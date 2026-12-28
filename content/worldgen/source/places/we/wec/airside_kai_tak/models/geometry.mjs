/** AIRSIDE at Kai Tak. Coordinates are metres east and south of the
 * mapped site center, rounded from OSM 1212412229 and its building parts.
 * OpenStreetMap contributors, ODbL 1.0. See reference-rights/sources.json. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
export const surfaces = {
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.92, metallic: 0 },
  wall: { slot: 'wall', graph: 'concrete_panel', roughness: 0.85, metallic: 0 },
  trim: { slot: 'trim', graph: 'metal_stainless_beadblasted', roughness: 0.55, metallic: 0.21 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.87, metallic: 0 },
  terrace: {
    slot: 'roof',
    localRef: 'palette:#6e8054',
    name: 'planted roof terraces',
    roughness: 0.93,
    metallic: 0,
  },
  glass: {
    slot: 'window',
    localRef: 'palette:#557683',
    name: 'folded glazing',
    roughness: 0.27,
    metallic: 0.18,
  },
};

const glass = [
  [0.096, 0.18, 0.285],
  [0.104, 0.207, 0.315],
  [0.125, 0.23, 0.34],
  [0.138, 0.24, 0.355],
];
const edge = [0.55, 0.59, 0.61],
  dark = [0.035, 0.065, 0.1];
const podium = [
  [2, 78],
  [-5, 71],
  [15, 55],
  [9, 49],
  [-15, 54],
  [-36, 31],
  [-52, 20],
  [-73, 4],
  [-53, -13],
  [-46, -17],
  [-27, -44],
  [-16, -58],
  [-8, -59],
  [8, -66],
  [42, -80],
  [63, -30],
  [70, -9],
  [73, 8],
  [30, 55],
];
const retail = [
  [-15, 54],
  [-32, 32],
  [-28, 28],
  [-36, 31],
  [-52, 20],
  [-63, -5],
  [-53, -13],
  [-46, -9],
  [-46, -17],
  [-16, -58],
  [-8, -59],
  [8, -66],
  [42, -80],
  [63, -30],
  [46, -23],
  [49, -15],
  [61, -20],
  [70, -9],
  [42, 20],
  [20, 43],
  [14, 29],
  [7, 32],
  [9, 35],
];
const west = [
  [-48, -14],
  [-27, -44],
  [-16, -58],
  [-4, -31],
  [-29, -6],
];
const office = [
  [42, -80],
  [33, -77],
  [8, -66],
  [-8, -59],
  [13, -9],
  [46, -23],
  [63, -30],
];
const shoulder = [
  [14, -10],
  [46, -23],
  [49, -15],
  [61, -20],
  [70, -9],
  [35, 27],
  [20, 43],
  [8, 14],
  [4, 4],
  [18, -2],
];
const low = [
  [35, 27],
  [8, 14],
  [4, 4],
  [49, -15],
  [61, -20],
  [70, -9],
];
function volume(out, detail, plan, base, height, roof, slots) {
  const ring =
    plan.reduce((sum, [x, z], i) => {
      const [u, v] = plan[(i + 1) % plan.length];
      return sum + x * v - z * u;
    }, 0) > 0
      ? [...plan].reverse()
      : plan;
  const ix = earcut(ring.flat());
  for (let i = 0; i < ix.length; i += 3) {
    const points = ix.slice(i, i + 3).map((k) => ring[k]);
    const [[a, b], [c, d], [e, f]] = points;
    if ((c - a) * (f - b) > (d - b) * (e - a)) points.reverse();
    out.addTriangle(
      roof,
      'palette:#ffffff',
      points.map(([x, z]) => [x, height, z]),
      [0, 1, 0],
      points,
      roof === 'terrace' ? [0.19, 0.27, 0.135] : [0.38, 0.42, 0.46],
    );
  }
  for (let j = 0; j < ring.length; j++) {
    const [x, z] = ring[j],
      [u, v] = ring[(j + 1) % ring.length],
      dx = u - x,
      dz = v - z,
      length = Math.hypot(dx, dz);
    const normal = [-dz / length, 0, dx / length],
      P = (t, y, g = 0) => [x + dx * t + g * normal[0], y, z + dz * t + g * normal[2]];
    function band(slot, lo, hi, tint, left = 0, right = 1) {
      out.addQuad(
        slot,
        'palette:#ffffff',
        [P(left, lo), P(right, lo), P(right, hi), P(left, hi)],
        normal,
        [
          [0, lo],
          [length, lo],
          [length, hi],
          [0, hi],
        ],
        tint,
      );
    }
    const wall = slots === 'retail' && dx > 0 && z > 0 ? 'wall' : 'glass';
    if (detail === 0) {
      band(wall, base, height, glass[j % 4]);
      continue;
    }
    const sill = base + (base < 0 ? 1.05 : 0.28);
    band(base < 0 ? 'base' : 'trim', base, sill, edge);
    if (base < 0 && z > 0 && length > 50) {
      // The southeast doors face the station plaza. The recess is four equal bays.
      band('glass', sill, 4.8, glass[1], 0, 0.44);
      band('glass', sill, 4.8, glass[0], 0.64, 1);
      band('glass', sill, 4.8, dark, 0.44, 0.64);
      band('trim', 4.8, 5.15, edge);
      band('glass', 5.15, height, glass[1]);
      for (let k = 0; k <= 4; k++)
        beam(
          out,
          'trim',
          P(0.44 + 0.05 * k, 0, 0.06),
          P(0.44 + 0.05 * k, 4.8, 0.06),
          0.17,
          0.2,
          edge,
        );
      beam(out, 'trim', P(0.42, 5, 0.55), P(0.66, 5, 0.55), 0.4, 1.35, dark);
      continue;
    }
    const n = detail === 1 ? 1 : Math.max(1, Math.round(length / (slots === 'office' ? 3.3 : 4)));
    const floors = detail === 2 && slots === 'office' ? Math.round((height - sill) / 4.25) : 1;
    const levels = Array.from(
      { length: floors },
      (_, i) => sill + ((height - sill) * (i + 1)) / floors,
    );
    let lo = sill;
    for (let f = 0; f < floors; f++) {
      const hi = levels[f],
        lip = f === floors - 1 ? 0.49 : 0.17;
      for (let k = 0; k < n; k++) band(wall, lo, hi - lip, glass[(j + k) % 4], k / n, (k + 1) / n);
      band('trim', hi - lip, hi, f === floors - 1 ? edge : dark);
      lo = hi;
    }
    if (detail === 2 || (slots === 'office' && detail === 1)) {
      const fins = Math.max(
        1,
        Math.round(length / (detail === 1 ? 7 : slots === 'office' ? 2 : 3.8)),
      );
      for (let k = 0; k < fins; k++)
        beam(out, 'trim', P(k / fins, sill, 0.025), P(k / fins, height, 0.025), 0.115, 0.125, edge);
    }
  }
}
function build(out, detail) {
  volume(out, detail, podium, -0.625, 10, 'roof', 'retail');
  volume(out, detail, retail, 10, 31, 'terrace', 'retail');
  volume(out, detail, west, 31, 35, 'roof', 'retail');
  volume(out, detail, office, 31, 213, 'roof', 'office');
  volume(out, detail, shoulder, 31, 83, 'terrace', 'low');
  volume(out, detail, low, 83, 93, 'roof', 'low');
}
export const buildModel = (out) => build(out, 2);
export const buildDistrict = (out) => build(out, 1);
export const buildSkyline = (out) => build(out, 0);
