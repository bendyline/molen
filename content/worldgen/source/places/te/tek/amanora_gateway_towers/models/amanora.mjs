/** Amanora Gateway Tower 100. See the source bundle for open controls and estimates. */
import { loft } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'concrete_plain', metallic: 0, roughness: 0.83 },
  glazing: { slot: 'window', localRef: 'palette:#ffffff', metallic: 0.19, roughness: 0.35 },
  metal: { slot: 'trim', graph: 'metal_painted', metallic: 0.23, roughness: 0.55 },
  base: { slot: 'foundation', graph: 'stone_granite', metallic: 0, roughness: 0.87 },
  roof: { slot: 'roof', graph: 'membrane', metallic: 0, roughness: 0.85 },
};

const concrete = rgb('c0c1b5');
const accent = rgb('a6aca6');
const white = rgb('c8c9bd');
const slate = rgb('687982');
const glass = ['546f76', '608083', '628083', '526a73', '678389'].map(rgb);
const paving = rgb('a5a69b');
// Way 675214085 extends south (+X) in steps. These rounded end
// stations follow its building parts, normalized to the published height.
const ends = [
  [1, 65],
  [3, 61],
  [5, 56],
  [8, 35],
  [11, 18],
  [15, 2],
  [18, -12],
  [21, -20],
  [25, -27],
  [30, -36],
  [35, -41],
];
function southEnd(k) {
  for (let i = 1; i < ends.length; i++) {
    const [l, x] = ends[i - 1],
      [r, y] = ends[i];
    if (k <= r) return x + ((y - x) * (k - l)) / (r - l);
  }
  return ends.at(-1)[1];
}

// Clip the approximate podium a few metres inside both service roads.
// Let the western face taper with the split corner of the tall end.
function rim(end, y, inset = 0) {
  const a = -59 + inset,
    b = end - inset,
    z = -11 + inset,
    west = Math.min(13, 10 + (end + 41) * 0.17) - inset;
  return [
    [b - 4, y, west],
    [b, y, west - 5],
    [b, y, z + 2],
    [b - 3, y, z],
    [a + 2, y, z],
    [a, y, z + 2],
    [a, y, 6 - inset],
    [a + 7, y, west],
  ];
}
function build(out, detail) {
  const floors = 44,
    n = detail || floors;
  loft(out, 'base', [rim(66, -2), rim(66, 2.5)], paving);
  loft(out, 'wall', [rim(65.9, 2.45, 0.1), rim(65.9, 3.71, 0.1)], concrete);
  for (let i = 0; i < n; i++) {
    const f = i / (n - 1),
      x = southEnd(1 + 34 * f);
    const lo = 3.6 + (140 * i) / n,
      hi = 3.6 + (140 * (i + 1)) / n;
    const slab = detail === 9 ? 1.65 : detail === 23 ? 0.96 : 0.5;
    const coat = glass[i % glass.length];
    loft(out, 'glazing', [rim(x, lo - 0.03, 1.3), rim(x, hi - slab + 0.04, 1.3)], coat);
    loft(out, 'wall', [rim(x, hi - slab, 0.05), rim(x, hi)], i % 4 === 0 ? accent : white);
    if (detail === 9) continue;
    // Light balcony lips, a dark top rail and setback window bays.
    if (detail !== 23)
      loft(out, 'metal', [rim(x, hi - 0.04, 0.34), rim(x, hi + 0.38, 0.34)], slate, { cap: false });
    if (detail === 0) {
      for (let q = -55; q < x - 4; q += 3.8)
        box(out, 'metal', [q, lo, -9.84], [q + 0.103, hi - slab, -9.58], slate);
      const west = rim(x, lo, 1.3)[0][2];
      for (let q = -50; q < x - 6; q += 3.8)
        box(out, 'metal', [q, lo, west - 0.05], [q + 0.12, hi - slab, west + 0.09], slate);
    }
  }
  // Small roof enclosure and flat cap, estimated from the top footprint.
  box(out, 'wall', [-55, 143.55, -7], [-46, 146.7, 5], concrete);
  box(out, 'metal', [-55.5, 146.6, -7.5], [-45.5, 147.3, 5.5], slate);
  box(out, 'roof', [-56, 147.28, -8], [-45, 148, 6], white);
}
export const buildSkyline = (out) => build(out, 9);
export const buildDistrict = (out) => build(out, 23);
export const buildStreet = (out) => build(out, 44);
export const buildCloseup = (out) => build(out, 0);
