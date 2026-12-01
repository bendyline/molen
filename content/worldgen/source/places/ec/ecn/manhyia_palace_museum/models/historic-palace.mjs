/** Historic Manhyia residence, with arch-lined upper veranda and red-brown shutters. */
import {
  beam,
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
export const surfaces = {
  wall: { graph: 'plaster_lime', slot: 'wall', roughness: 0.87, metallic: 0 },
  ground: { graph: 'stone_ashlar', slot: 'foundation', roughness: 0.9, metallic: 0 },
  roof: { graph: 'metal_corrugated', slot: 'roof', roughness: 0.74, metallic: 0.08 },
  trim: { graph: 'wood_painted_lap', slot: 'trim', roughness: 0.78, metallic: 0 },
  window: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.27, metallic: 0.08 },
};
const plaster = [0.789, 0.663, 0.437],
  cream = [0.847, 0.79, 0.63],
  red = [0.337, 0.151, 0.109],
  roof = [0.374, 0.18, 0.124],
  glass = [0.155, 0.199, 0.172],
  ground = [0.604, 0.538, 0.437];
const tint = (rgb, k) => rgb.map((v) => v * k);
const face = (out, slot, p, c) => quad(out, slot, p, normalFor(...p.slice(0, 3)), c);

function hip(out, x, z, w, d, y, h, tier) {
  const ring = (cy, a, b) => [
    [x - a, cy, z + b],
    [x + a, cy, z + b],
    [x + a, cy, z - b],
    [x - a, cy, z - b],
  ];
  const low = ring(y, w, d),
    high = ring(y + h, w - d * 0.7, 0.32);
  loft(out, 'roof', [low, high], roof);
  const n = tier === 'master' ? 42 : tier === 'district' ? 14 : 0;
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) / n;
    for (const s of [-1, 1])
      beam(
        out,
        'roof',
        [x + w * (2 * u - 1), y + 0.04, z + s * d],
        [x + (w - d * 0.7) * (2 * u - 1), y + h + 0.05, z + s * 0.32],
        0.058,
        0.066,
        tint(roof, 0.91 + 0.04 * (i % 3)),
      );
  }
}
function pane(out, x, y, z, sign, tier) {
  const outer = z + sign * 0.12;
  if (tier === 'skyline') {
    const glassZ = outer + sign * 0.02;
    const leaf = [
      [x - 0.96, y, outer],
      [x + 0.96, y, outer],
      [x + 0.96, y + 2.04, outer],
      [x - 0.96, y + 2.04, outer],
    ];
    const pane = [
      [x - 0.46, y + 0.15, glassZ],
      [x + 0.46, y + 0.15, glassZ],
      [x + 0.46, y + 1.9, glassZ],
      [x - 0.46, y + 1.9, glassZ],
    ];
    face(out, 'trim', sign > 0 ? leaf : leaf.reverse(), red);
    face(out, 'window', sign > 0 ? pane : pane.reverse(), glass);
    return;
  }
  box(out, 'trim', [x - 0.96, y, outer - 0.079], [x + 0.96, y + 2.04, outer + 0.079], red);
  box(
    out,
    'window',
    [x - 0.53, y + 0.13, outer - 0.085],
    [x + 0.57, y + 1.9, outer + 0.085],
    glass,
  );
  for (const side of [-1, 1]) {
    const a = x + side * 0.75;
    box(
      out,
      'trim',
      [a - 0.23, y + 0.02, outer - 0.109],
      [a + 0.23, y + 2, outer + 0.109],
      tint(red, 1.1),
    );
    if (tier !== 'master') continue;
    for (let j = 1; j < 11; j++) {
      const iy = y + 0.17 * j;
      box(
        out,
        'trim',
        [a - 0.208, iy, outer - 0.131],
        [a + 0.208, iy + 0.033, outer + 0.131],
        tint(red, 0.74),
      );
    }
  }
  box(out, 'wall', [x - 1.1, y - 0.08, outer - 0.22], [x + 1.1, y + 0.03, outer + 0.22], cream);
}
function arches(out, tier) {
  box(out, 'wall', [-6.5, 0.49, 6.8], [6.5, 0.88, 10.86], cream);
  box(out, 'wall', [-6.7, 4.1, 6.7], [6.7, 4.56, 10.8], cream);
  box(out, 'wall', [-6.7, 7.67, 6.65], [6.7, 8.21, 10.88], cream);
  for (const x of [-6.3, -2.1, 2.1, 6.3]) {
    tube(
      out,
      'trim',
      [x, 0.86, 10.38],
      [x, 4.1, 10.38],
      0.33,
      tint(red, 1.02),
      tier === 'master' ? 13 : 7,
    );
    box(out, 'wall', [x - 0.39, 0.88, 9.99], [x + 0.39, 1.05, 10.77], cream);
    box(out, 'wall', [x - 0.38, 3.91, 10], [x + 0.38, 4.09, 10.76], cream);
    box(out, 'wall', [x - 0.25, 4.54, 10.18], [x + 0.25, 7.68, 10.69], cream);
  }
  for (const cx of [-4.2, 0, 4.2]) {
    const n = tier === 'master' ? 16 : tier === 'district' ? 10 : 5;
    for (let i = 0; i < n; i++) {
      const pt = (t, z, high) => [
        cx - 1.9 * Math.cos(Math.PI * t),
        high ? 7.71 : 6.42 + 1.15 * Math.sin(Math.PI * t),
        z,
      ];
      const a = i / n,
        b = (i + 1) / n;
      for (const z of [10.22, 10.69]) {
        const p = [pt(a, z, false), pt(b, z, false), pt(b, z, true), pt(a, z, true)];
        face(out, 'wall', z > 10.4 ? p : p.reverse(), cream);
      }
      face(
        out,
        'wall',
        [pt(a, 10.22, false), pt(b, 10.22, false), pt(b, 10.69, false), pt(a, 10.69, false)],
        tint(cream, 0.88),
      );
    }
    box(out, 'wall', [cx - 1.89, 5.25, 10.21], [cx + 1.89, 5.4, 10.71], cream);
    const bal = tier === 'master' ? 10 : tier === 'district' ? 7 : 4;
    for (let i = 1; i < bal; i++) {
      const x = cx - 1.9 + (3.8 * i) / bal;
      box(out, 'wall', [x - 0.073, 4.55, 10.3], [x + 0.073, 5.25, 10.58], cream);
    }
  }
  for (const x of [-3.3, 0, 3.3]) {
    box(out, 'trim', [x - 0.85, 0.87, 6.76], [x + 0.85, 3.28, 7.08], red);
    box(out, 'window', [x - 0.72, 0.94, 7.09], [x + 0.72, 3.17, 7.14], glass);
  }
  box(out, 'trim', [-6.81, 8.21, 6.57], [6.81, 8.55, 11.01], red);
  hip(out, 0, 8.9, 7.03, 2.71, 8.55, 1.54, 'skyline');
}
function build(out, tier) {
  box(out, 'ground', [-17, 0, -11.8], [17, 0.42, 13.3], ground);
  box(out, 'wall', [-16.2, 0.42, -7.4], [16.2, 8.12, 6.85], plaster);
  box(out, 'wall', [-16.35, 3.91, -7.51], [16.35, 4.19, 6.96], tint(cream, 0.98));
  box(out, 'trim', [-16.6, 7.84, -7.72], [16.6, 8.21, 7.12], red);
  hip(out, 0, -0.27, 17.25, 8.22, 8.21, 4.09, tier);
  box(out, 'wall', [-7.2, 0.43, -10.9], [6.7, 5.3, -7.2], tint(plaster, 0.89));
  hip(out, -0.25, -9.18, 7.55, 2.41, 5.29, 1.39, 'skyline');
  for (const s of [-1, 1])
    for (const y of [1.24, 5.02]) {
      for (const x of [-13.7, -10, -7.31, 7.31, 10, 13.7])
        pane(out, x, y, s > 0 ? 6.85 : -7.41, s, tier);
    }
  for (let i = 0; i < 4; i++)
    box(
      out,
      'ground',
      [-5.5, 0.42, 10.8 + 0.43 * i],
      [5.5, 0.88 - 0.106 * i, 11.23 + 0.43 * i],
      tint(ground, 0.97 + 0.02 * i),
    );
  arches(out, tier);
}
export const buildMaster = (out) => build(out, 'master');
export const buildDistrict = (out) => build(out, 'district');
export const buildSkyline = (out) => build(out, 'skyline');
