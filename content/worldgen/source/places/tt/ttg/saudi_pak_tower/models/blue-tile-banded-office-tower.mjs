/** Pale Blue Area shaft and the original-looking deep blue geometric facade bands. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  base: { graph: 'concrete_plain', slot: 'foundation', metallic: 0, roughness: 0.9 },
  wall: { graph: 'stone_limestone', slot: 'wall', metallic: 0, roughness: 0.85 },
  roof: { graph: 'concrete_plain', slot: 'roof', metallic: 0, roughness: 0.8 },
  trim: { graph: 'metal_painted', slot: 'trim', metallic: 0.3, roughness: 0.58 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'deep narrow office glazing',
    slot: 'window',
    metallic: 0.25,
    roughness: 0.37,
  },
  mosaic: {
    localRef: 'palette:#ffffff',
    name: 'blue and gold glazed geometric tiles',
    slot: 'trim',
    metallic: 0.12,
    roughness: 0.47,
  },
};
const limestone = [0.78, 0.74, 0.65],
  pale = [0.85, 0.81, 0.72],
  silt = [0.7, 0.66, 0.58];
const tile = [0.25, 0.43, 0.54],
  teal = [0.31, 0.52, 0.56],
  gold = [0.72, 0.55, 0.32];
const shade = [0.29, 0.34, 0.35],
  oxide = [0.52, 0.48, 0.41],
  ground = [0.64, 0.63, 0.58];
const axes = [
  [0, 1],
  [1, 0],
  [0, -1],
  [-1, 0],
];
const tint = (c, f) => c.map((v) => v * f);
function surface(out, slot, pts, dir, color) {
  const n = normalFor(...pts.slice(0, 3));
  const p = n.reduce((sum, v, i) => sum + v * dir[i], 0) >= 0 ? pts : [...pts].reverse();
  if (p.length === 3)
    out.addTriangle(
      slot,
      'palette:#ffffff',
      p,
      normalFor(...p),
      [
        [0, 0],
        [1, 0],
        [1, 1],
      ],
      color,
    );
  else quad(out, slot, p, normalFor(...p.slice(0, 3)), color);
}
const rotate = (d, x, y, z) => [d[1] * x + d[0] * z, y, d[1] * z - d[0] * x];
function panel(out, key, d, z, a, b, height, top, color) {
  const pts = [
    [a, height],
    [b, height],
    [b, top],
    [a, top],
  ].map(([x, y]) => rotate(d, x, y, z));
  surface(out, key, pts, [d[0], 0, d[1]], color);
}
function band(out, d, z, x, w, base, top, tier) {
  panel(out, 'mosaic', d, z, x - w, x + w, base, top, tile);
  panel(out, 'mosaic', d, z + 0.01, x - w, x - w + 0.15, base, top, gold);
  panel(out, 'mosaic', d, z + 0.01, x + w - 0.15, x + w, base, top, gold);
  if (tier === 0) return;
  const rows = tier === 1 ? 8 : 18,
    step = (top - base) / rows;
  const direction = [d[0], 0, d[1]];
  const p = (u, v) => rotate(d, x + u, v, z + 0.023);
  for (let i = 0; i < rows; i++) {
    const y = base + (i + 0.5) * step;
    const ax = w * 0.67,
      ay = step * 0.32;
    const diamonds = [[p(-ax, y), p(0, y - ay), p(ax, y), p(0, y + ay)]];
    surface(out, 'mosaic', diamonds[0], direction, i % 3 === 0 ? gold : teal);
    if (tier === 2) {
      const ax2 = ax * 0.42,
        ay2 = ay * 0.48;
      const inner = [[p(-ax2, y), p(0, y - ay2), p(ax2, y), p(0, y + ay2)]];
      surface(
        out,
        'mosaic',
        inner[0].map((v) =>
          v.map((n, k) => n + (k === 0 ? d[0] * 0.006 : k === 2 ? d[1] * 0.006 : 0)),
        ),
        direction,
        tile,
      );
    }
  }
}
function tower(out, tier) {
  const blocks = [
    [1.28, 40.84, 12.8, 10.95, limestone],
    [40.82, 45.8, 12.35, 10.51, pale],
    [45.77, 69.64, 11.73, 10.22, limestone],
    [69.59, 70.22, 12.05, 10.57, pale],
  ];
  for (const [lo, hi, w, d, c] of blocks) box(out, 'wall', [-w, lo, -d], [w, hi, d], c);
  box(out, 'roof', [-11.99, 70.2, -10.51], [11.99, 70.55, 10.51], silt);
  box(out, 'roof', [-8.95, 70.47, -6.88], [8.95, 72, 6.88], silt);
  for (const [idx, d] of axes.entries()) {
    for (const [low, high, rad, offset] of [
      [4.3, 40.64, idx % 2 === 0 ? 10.97 : 12.84, 0],
      [45.88, 69.49, idx % 2 === 0 ? 10.25 : 11.76, 1],
    ]) {
      const count = offset === 0 ? 8 : 7;
      for (let i = 0; i < count; i++) {
        const center =
          (i + 0.5) * ((idx % 2 === 0 ? 19.2 : 17.3) / count) - (idx % 2 === 0 ? 9.6 : 8.65);
        if (Math.abs(center) < (idx % 2 === 1 ? 1.52 : 2.06)) continue;
        const half = tier === 0 ? 0.2 : 0.28;
        panel(out, 'glass', d, rad, center - half, center + half, low, high, shade);
        if (tier > 0) {
          panel(out, 'wall', d, rad + 0.075, center + half, center + half + 0.18, low, high, pale);
          const count = tier === 2 ? 11 : 5;
          for (let j = 0; j < count; j++) {
            const y = low + ((j + 0.65) * (high - low)) / count;
            panel(out, 'wall', d, rad + 0.045, center - half, center + half, y, y + 0.16, oxide);
          }
        }
      }
      const bWidth = idx % 2 === 0 ? 1.54 : 0.79;
      const b1 = offset === 0 ? 22.88 : high,
        b0 = offset === 0 ? 10.9 : low;
      band(out, d, rad + 0.1, 0, bWidth, b0, b1, tier);
      if (tier > 0 && idx % 2 === 0)
        for (const x of [-2.07, 2.07]) {
          panel(out, 'wall', d, rad + 0.14, x - 0.21, x + 0.21, b0 - 0.18, b1 + 0.13, pale);
        }
    }
  }
}
function approach(out, tier) {
  box(out, 'base', [-17.7, 0, -15.32], [17.7, 0.65, 17.2], ground);
  box(out, 'wall', [-14.7, 0.65, -12.7], [14.7, 4.78, 12.82], silt);
  box(out, 'roof', [-15.1, 4.78, -13.1], [15.1, 5.2, 13.12], pale);
  box(out, 'glass', [-9.72, 0.67, 12.81], [9.72, 4.41, 12.99], shade);
  box(out, 'roof', [-10.7, 4.25, 11.64], [10.7, 4.62, 16.12], pale);
  for (const x of [-9.12, 9.12])
    box(out, 'wall', [x - 0.36, 0.65, 15.21], [x + 0.36, 4.27, 15.91], limestone);
  if (tier > 0)
    for (const x of [-7.9, -5.24, -2.53, 0.0, 2.53, 5.24, 7.9]) {
      box(out, 'trim', [x - 0.054, 0.65, 12.93], [x + 0.054, 4.39, 13.05], oxide);
    }
}
function build(out, tier) {
  approach(out, tier);
  tower(out, tier);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildMaster = (out) => build(out, 2);
