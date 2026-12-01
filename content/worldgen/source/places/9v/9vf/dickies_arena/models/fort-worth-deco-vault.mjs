/** Vaulted Dickies Arena with buff Deco trim, glazed arches and brick terraces. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  brick: { graph: 'brick_flemish', slot: 'wall', metallic: 0, roughness: 0.94 },
  stone: { graph: 'concrete_plain', slot: 'trim', metallic: 0, roughness: 0.86 },
  roof: { graph: 'metal_painted', slot: 'roof', metallic: 0.26, roughness: 0.64 },
  grade: { graph: 'concrete_plain', slot: 'foundation', metallic: 0, roughness: 0.9 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'arena bronze-frame entry glazing',
    slot: 'window',
    metallic: 0.21,
    roughness: 0.27,
  },
};
const brick = [0.58, 0.38, 0.29],
  rust = [0.49, 0.31, 0.24],
  cream = [0.73, 0.68, 0.56];
const roof = [0.48, 0.53, 0.5],
  steel = [0.56, 0.59, 0.53],
  glass = [0.19, 0.29, 0.32],
  pavement = [0.54, 0.54, 0.48];
const tint = (v, k) => v.map((x) => x * k);
const baseX = 47.244,
  baseZ = 65.532;
const shape = (t, z) => [baseX * t, 23.15 + 15.9 * (1 - t * t) - (2.25 * z * z) / (57 * 57), z];
function surface(out, key, points, dir, color) {
  const n = normalFor(...points.slice(0, 3));
  const p = n.reduce((sum, x, i) => sum + x * dir[i], 0) >= 0 ? points : [...points].reverse();
  quad(out, key, p, normalFor(...p.slice(0, 3)), color);
}
function vault(out, tier) {
  const n = [8, 22, 42][tier],
    rows = [4, 10, 24][tier];
  const down = ([x, y, z]) => [x, y - 0.56, z];
  for (let i = 0; i < n; i++) {
    const a = -1 + (2 * i) / n,
      b = -1 + (2 * (i + 1)) / n;
    for (let j = 0; j < rows; j++) {
      const z = -57 + (114 * j) / rows,
        w = -57 + (114 * (j + 1)) / rows;
      const points = [shape(a, z), shape(b, z), shape(b, w), shape(a, w)];
      surface(out, 'roof', points, [0, 1, 0], tint(roof, 0.92 + 0.045 * (i % 4)));
      if (j === 0)
        surface(
          out,
          'stone',
          [points[0], points[1], down(points[1]), down(points[0])],
          [0, 0, -1],
          steel,
        );
      if (j === rows - 1)
        surface(
          out,
          'stone',
          [points[3], points[2], down(points[2]), down(points[3])],
          [0, 0, 1],
          steel,
        );
      if (i === 0)
        surface(
          out,
          'stone',
          [points[0], points[3], down(points[3]), down(points[0])],
          [-1, 0, 0],
          steel,
        );
      if (i === n - 1)
        surface(
          out,
          'stone',
          [points[1], points[2], down(points[2]), down(points[1])],
          [1, 0, 0],
          steel,
        );
    }
    for (const z of [-57, 57]) {
      const sn = Math.sign(z),
        p = shape(a, z),
        q = shape(b, z);
      const foot = ([x, , w]) => [x, 20.21, w];
      surface(out, 'brick', [foot(p), foot(q), q, p], [0, 0, sn], tint(brick, 1.06));
      const top = Math.min(p[1], q[1]) - 0.13;
      if (tier > 0 && top > 21.04) {
        const x = (p[0] + q[0]) / 2,
          w = 0.14;
        box(out, 'stone', [x - w, 21.0, z - 0.32], [x + w, top, z + 0.32], tint(cream, 0.94));
      }
    }
  }
  if (tier > 0) box(out, 'roof', [-0.52, 38.77, -14.7], [0.52, 39.24, 14.7], steel);
}
function entrance(out, sign, tier) {
  const n = [8, 18, 34][tier],
    z = sign * baseZ;
  const frame = (t, w, h, d) => [w * Math.cos(t), 10.42 + h * Math.sin(t), z + d * sign];
  const fill = (x, y, d = 0) => [x, y, z + d * sign];
  for (let i = 0; i < n; i++) {
    const a = (i * Math.PI) / n,
      b = ((i + 1) * Math.PI) / n;
    const g0 = frame(a, 8.78, 7.9, 0.04),
      g1 = frame(b, 8.78, 7.9, 0.04);
    const f0 = frame(a, 9.76, 8.65, 0.3),
      f1 = frame(b, 9.76, 8.65, 0.3);
    surface(
      out,
      'glass',
      [fill(g0[0], 2.26, 0.04), fill(g1[0], 2.26, 0.04), g1, g0],
      [0, 0, sign],
      tint(glass, 0.87 + 0.03 * (i % 6)),
    );
    surface(out, 'stone', [g0, g1, f1, f0], [0, 0, sign], tint(cream, 0.92 + 0.04 * (i % 4)));
    surface(
      out,
      'brick',
      [f0, f1, fill(f1[0], 20.42, -0.08), fill(f0[0], 20.42, -0.08)],
      [0, 0, sign],
      brick,
    );
  }
  for (const x of [-11.16, 11.16]) {
    box(out, 'brick', [x - 1.61, 0, z - 2.65], [x + 1.61, 22.8, z - 0.01], brick);
    box(out, 'stone', [x - 1.78, 21.52, z - 2.91], [x + 1.78, 22.19, z + 0.12], cream);
    box(out, 'stone', [x - 1.05, 22.19, z - 2.42], [x + 1.05, 23.08, z + 0.03], cream);
  }
  if (tier === 0) return;
  for (let i = 0; i < 9; i++) {
    const x = -8.13 + (16.26 * i) / 8;
    const y = 10.42 + 7.9 * Math.sqrt(1 - (x * x) / (8.78 * 8.78)) - 0.22;
    box(out, 'roof', [x - 0.08, 2.31, z - 0.17], [x + 0.08, y, z + 0.17], steel);
  }
  box(out, 'roof', [-8.77, 9.96, z - 0.1], [8.77, 10.18, z + 0.14], steel);
  box(out, 'stone', [-9.58, 19.83, z - 0.28], [9.58, 20.64, z + 0.39], cream);
}
function masonry(out, tier) {
  box(out, 'grade', [-baseX, 0, -baseZ], [baseX, 0.78, baseZ], pavement);
  box(out, 'brick', [-45.17, 0.78, -62.93], [45.17, 20.61, 62.93], brick);
  box(out, 'stone', [-46.5, 19.9, -63.1], [46.5, 21.8, 63.1], cream);
  box(out, 'stone', [-46.2, 3.16, -63.45], [46.2, 3.88, 63.45], tint(cream, 0.98));
  box(out, 'brick', [-baseX, 0.78, -39.4], [-43.2, 14.5, 41.9], rust);
  box(out, 'brick', [42.8, 0.78, -39.4], [baseX, 14.5, 41.9], rust);
  box(out, 'grade', [-47.0, 0, -45.9], [-42.9, 1.38, 46.4], pavement);
  const bases = tier === 0 ? [-38, -22, 22, 38] : [-39, -32, -24, -16, 16, 24, 32, 39];
  for (const x of bases) {
    const h = 17.05 + 2.4 * (Math.abs(x) > 33 ? 1 : 0);
    for (const sign of [-1, 1]) {
      const z = 63.15 * sign;
      box(out, 'brick', [x - 1.32, 0.78, z - 1.12], [x + 1.32, h, z + 1.12], rust);
      box(out, 'stone', [x - 1.48, h - 0.52, z - 1.26], [x + 1.48, h + 0.24, z + 1.26], cream);
      if (tier > 0)
        box(out, 'stone', [x - 0.93, h + 0.24, z - 0.74], [x + 0.93, h + 0.96, z + 0.74], cream);
      const X = x - 2.03;
      box(out, 'glass', [X - 0.52, 6.22, z - 0.14], [X + 0.52, 12.97, z + 0.16], glass);
    }
  }
  if (tier === 0) return;
  for (const x of [-46.4, 46.4])
    for (const z of [-32.1, -21.2, -10.3, 0.57, 11.48, 22.39, 33.3]) {
      box(out, 'stone', [x - 0.33, 0.76, z - 0.56], [x + 0.33, 15.19, z + 0.56], cream);
      box(out, 'glass', [x - 0.42, 4.13, z + 1.55], [x + 0.42, 9.69, z + 3.84], glass);
    }
}
function build(out, tier) {
  masonry(out, tier);
  vault(out, tier);
  entrance(out, -1, tier);
  entrance(out, 1, tier);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildMaster = (out) => build(out, 2);
